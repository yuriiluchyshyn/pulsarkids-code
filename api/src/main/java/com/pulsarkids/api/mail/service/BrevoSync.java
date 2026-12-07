package com.pulsarkids.api.mail.service;

import com.pulsarkids.api.core.Brevo;
import com.pulsarkids.api.core.Emails;
import com.pulsarkids.api.core.EngagementPerks;
import com.pulsarkids.api.data.entity.Child;
import com.pulsarkids.api.data.entity.ChildStats;
import com.pulsarkids.api.data.entity.Parent;
import com.pulsarkids.api.data.repo.ChildRepository;
import com.pulsarkids.api.data.repo.ChildStatsRepository;
import com.pulsarkids.api.data.repo.ParentRepository;
import com.pulsarkids.api.mail.core.MailLinks;
import com.pulsarkids.api.mail.model.BrevoAttribute;
import com.pulsarkids.api.mail.model.BrevoList;
import com.pulsarkids.api.model.Lang;
import com.pulsarkids.api.model.PlanTier;
import com.pulsarkids.api.service.DemoService;
import com.pulsarkids.api.service.SchemaService;
import com.pulsarkids.api.service.SubscriptionService;
import java.time.Instant;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.EnumMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;

/**
 * Keeps every family as a contact of Brevo (`docs/specs/features/brevo-letters.feature`), so the owner builds letters,
 * their schedule and their history in Brevo itself: the contact's attributes (`BrevoAttribute`) are what its templates
 * read, its lists (`BrevoList`) are the parents' switches. Our side pushes, Brevo pulls nothing: a pass every ten
 * minutes (`asyncjobs/BrevoSyncJob`) sends each contact whose facts changed (a refusal is tried again on the next pass and shown in the admin),
 * and deletes the contacts of accounts that are gone. A begun demo is pushed at once. Off unless `Brevo.on()`.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class BrevoSync {
  /** The event a begun demo sends Brevo: an automation may start with it. */
  public static final String DEMO_STARTED = "demo_started";
  private static final String LANG = "lang";
  private static final String DEMO = "demo";
  private static final String CONFIRMED = "confirmed";
  private static final String NONE = "";
  private static final String CONTACT_PAGE = "https://app.brevo.com/contact/index/";
  private static final DateTimeFormatter DAY = DateTimeFormatter.ofPattern("yyyy-MM-dd").withZone(ZoneOffset.UTC);

  private final ParentRepository parents;
  private final ChildRepository children;
  private final ChildStatsRepository stats;
  private final EngagementPerks perks;
  private final SchemaService schema;
  private final TransactionTemplate tx;

  /** Why the last push of an account failed, and when; gone once a push succeeds. */
  public record Failure(String error, Instant at) {}

  private final Map<BrevoList, Long> lists = new EnumMap<>(BrevoList.class);
  private volatile boolean ready;
  /** What was last pushed of each account: a contact whose facts are the same is not sent again. */
  private final Map<Integer, String> pushed = new ConcurrentHashMap<>();
  private final Map<Integer, Failure> failures = new ConcurrentHashMap<>();

  /** Makes the attributes, the folder and the lists Brevo lacks; once per run of the service. */
  private synchronized void prepare() {
    if (ready) return;
    Set<String> have = new HashSet<>(Brevo.attributes());
    for (BrevoAttribute one : BrevoAttribute.values()) if (!have.contains(one.name())) Brevo.createAttribute(one.name(), one.getType());
    long folder = Brevo.folder(BrevoList.FOLDER);
    for (BrevoList one : BrevoList.values()) lists.put(one, Brevo.list(one.getTitle(), folder));
    ready = true;
  }

  /** For tests: Brevo is set up anew on the next push and every contact is sent again. */
  public synchronized void forget() {
    ready = false;
    lists.clear();
    pushed.clear();
    failures.clear();
  }

  @EventListener
  public void begun(DemoService.DemoBegun demo) {
    if (!Brevo.on()) return;
    Lang lang = demo.lang();
    Parent parent = parents.findById(demo.parent().getId()).orElse(demo.parent());
    if (push(parent, tierOf(parent, null))) {
      try {
        Brevo.track(parent.getEmail(), DEMO_STARTED, Map.of(LANG, lang.wire()));
      } catch (RuntimeException err) {
        fail(parent.getId(), err);
      }
    }
  }

  /** One pass: every changed account is pushed, every contact of an account that is gone is deleted. Answers how many were pushed. */
  public int pass() {
    schema.ensure();
    prepare();
    List<Parent> all = tx.execute((status) -> parents.findAll());
    Map<Integer, PlanTier> tiers = perks.tiers();
    int sent = 0;
    Set<String> ours = new HashSet<>();
    for (Parent parent : all) {
      if (parent.getEmail() == null) continue;
      ours.add(parent.getEmail().toLowerCase(Locale.ROOT));
      if (push(parent, tierOf(parent, tiers))) sent++;
    }
    for (String email : Brevo.listed(lists.get(BrevoList.FAMILIES))) {
      if (email == null || ours.contains(email.toLowerCase(Locale.ROOT))) continue;
      try {
        Brevo.deleteContact(email);
      } catch (RuntimeException err) {
        log.error("[brevo] contact of a deleted account not deleted: {}", err.getMessage());
      }
    }
    pushed.keySet().retainAll(all.stream().map(Parent::getId).toList());
    return sent;
  }

  /** Sends one account's contact when its facts changed since the last push; false — nothing went (unchanged or refused). */
  private boolean push(Parent parent, PlanTier tier) {
    try {
      prepare();
      Map<String, Object> attributes = attributesOf(parent, tier);
      List<Long> join = new ArrayList<>();
      List<Long> leave = new ArrayList<>();
      join.add(lists.get(BrevoList.FAMILIES));
      boolean live = !parent.isDisabled();
      (live && parent.isOfferEmails() ? join : leave).add(lists.get(BrevoList.OFFERS));
      (live && parent.isMarketingEmails() ? join : leave).add(lists.get(BrevoList.NEWS));
      (live && parent.isDigestEmails() ? join : leave).add(lists.get(BrevoList.DIGEST));
      String print = attributes + "|" + join;
      if (print.equals(pushed.get(parent.getId()))) return false;
      Brevo.saveContact(parent.getEmail(), attributes, join, leave);
      pushed.put(parent.getId(), print);
      failures.remove(parent.getId());
      return true;
    } catch (RuntimeException err) {
      fail(parent.getId(), err);
      return false;
    }
  }

  private void fail(int parentId, RuntimeException err) {
    failures.put(parentId, new Failure(err.getMessage(), Instant.now()));
    log.error("[brevo] account {}: {}", parentId, err.getMessage());
  }

  private PlanTier tierOf(Parent parent, Map<Integer, PlanTier> tiers) {
    Map<Integer, PlanTier> known = tiers == null ? perks.tiers() : tiers;
    if (known.isEmpty()) return null;
    return known.getOrDefault(parent.getId(), PlanTier.FREE);
  }

  private Map<String, Object> attributesOf(Parent parent, PlanTier tier) {
    Map<String, Object> out = new LinkedHashMap<>();
    boolean demo = !parent.isConfirmed();
    out.put(BrevoAttribute.LANG.name(), parent.getLang() == null ? NONE : parent.getLang());
    out.put(BrevoAttribute.COUNTRY.name(), parent.getCountry() == null ? NONE : parent.getCountry());
    out.put(BrevoAttribute.ACCOUNT.name(), demo ? DEMO : CONFIRMED);
    if (tier != null) out.put(BrevoAttribute.PLAN.name(), tier.wire());
    day(out, BrevoAttribute.CREATED_AT, parent.getCreatedAt());
    day(out, BrevoAttribute.CONFIRMED_AT, parent.getConfirmedAt());
    day(out, BrevoAttribute.DEMO_UNTIL, SubscriptionService.demoWeekEnd(parent));
    out.put(BrevoAttribute.DEMO_URL.name(), demo ? MailLinks.demo(parent.getId()) : NONE);
    out.put(BrevoAttribute.PLAYED.name(), played(parent.getId()));
    return out;
  }

  private static void day(Map<String, Object> out, BrevoAttribute attribute, Instant at) {
    if (at != null) out.put(attribute.name(), DAY.format(at));
  }

  private boolean played(int parentId) {
    List<String> ids = children.findByParentIdOrderBySortIndexAscCreatedAtAsc(parentId).stream().map(Child::getId).toList();
    return !ids.isEmpty() && stats.findAllById(ids).stream().mapToInt(ChildStats::getTasksCompleted).sum() > 0;
  }

  /**
   * Brevo's webhook: the family unsubscribed in one of Brevo's letters — advice and news are switched off here too.
   * The letters of the service (the demo, deletion, the terms) keep going: they answer to no switch.
   */
  public boolean unsubscribed(String email) {
    if (email == null || email.isBlank()) return false;
    Boolean done = tx.execute((status) -> parents.findByMailbox(Emails.key(email), email).map((parent) -> {
      parent.setOfferEmails(false);
      parent.setMarketingEmails(false);
      parents.save(parent);
      return true;
    }).orElse(false));
    return Boolean.TRUE.equals(done);
  }

  /** The last refusal of Brevo for this account, or null. */
  public Failure failureOf(int parentId) {
    return failures.get(parentId);
  }

  /** The page of the family's contact in Brevo, or null (Brevo off, no contact yet, out of reach). */
  public String contactPage(String email) {
    if (!Brevo.on() || email == null) return null;
    try {
      Long id = Brevo.contactId(email);
      return id == null ? null : CONTACT_PAGE + id;
    } catch (RuntimeException err) {
      return null;
    }
  }
}
