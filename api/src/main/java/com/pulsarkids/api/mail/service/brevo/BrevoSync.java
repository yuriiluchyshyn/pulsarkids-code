package com.pulsarkids.api.mail.service.brevo;

import com.pulsarkids.api.mail.service.engagement.EngagementService;
import com.pulsarkids.api.mail.service.subscriptions.MailSwitches;
import com.fasterxml.jackson.databind.JsonNode;
import com.pulsarkids.api.core.account.Emails;
import com.pulsarkids.api.core.brevo.Brevo;
import com.pulsarkids.api.core.perks.EngagementPerks;
import com.pulsarkids.api.data.account.Parent;
import com.pulsarkids.api.data.account.ParentRepository;
import com.pulsarkids.api.data.child.profile.Child;
import com.pulsarkids.api.data.child.profile.ChildRepository;
import com.pulsarkids.api.data.child.progress.ChildStats;
import com.pulsarkids.api.data.child.progress.ChildStatsRepository;
import com.pulsarkids.api.mail.core.Digest;
import com.pulsarkids.api.mail.core.MailLinks;
import com.pulsarkids.api.mail.data.MailEntryRepository;
import com.pulsarkids.api.mail.model.brevo.BrevoAttribute;
import com.pulsarkids.api.mail.model.brevo.BrevoList;
import com.pulsarkids.api.mail.model.engagement.EngagementStatus;
import com.pulsarkids.api.mail.model.engagement.EngagementStep;
import com.pulsarkids.api.mail.model.MailDirection;
import com.pulsarkids.api.mail.model.MailStatus;
import com.pulsarkids.api.mail.model.MailSwitch;
import com.pulsarkids.api.mail.model.MailTemplate;
import com.pulsarkids.api.model.Lang;
import com.pulsarkids.api.model.Wire;
import com.pulsarkids.api.model.plans.PlanTier;
import com.pulsarkids.api.service.billing.subscription.allowance.PlanAllowanceService;
import com.pulsarkids.api.service.demo.DemoService;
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
 * read. The lists of the kinds of letters (`MailSwitch`) are the family's subscriptions and live in Brevo
 * (`MailSwitches`): a push puts them in only when it makes the contact, and takes them away from a disabled account.
 * Our side pushes, Brevo pulls nothing: a pass every ten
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
  private static final DateTimeFormatter DAY = DateTimeFormatter.ofPattern("yyyy-MM-dd").withZone(ZoneOffset.UTC);

  private final ParentRepository parents;
  private final ChildRepository children;
  private final ChildStatsRepository stats;
  private final EngagementPerks perks;
  /** The programme's list and letters; asked lazily, the programme itself asks this service for the admin. */
  private final org.springframework.beans.factory.ObjectProvider<EngagementService> engagement;
  private final TransactionTemplate tx;
  private final BrevoLists lists;
  private final MailSwitches switches;
  private final MailEntryRepository journal;

  /** The contact attributes Brevo has; the engagement letters' ones are made as they first come. */
  private final Set<String> attributes = ConcurrentHashMap.newKeySet();
  private volatile boolean ready;
  /** What was last pushed of each account: a contact whose facts are the same is not sent again. */
  private final Map<Integer, String> pushed = new ConcurrentHashMap<>();

  /** Makes the attributes, the folder and the lists Brevo lacks; once per run of the service. */
  private synchronized void prepare() {
    if (ready) return;
    attributes.clear();
    attributes.addAll(Brevo.attributes());
    for (BrevoAttribute one : BrevoAttribute.values()) if (!attributes.contains(one.name())) {
      Brevo.createAttribute(one.name(), one.getType());
      attributes.add(one.name());
    }
    lists.id(BrevoList.FAMILIES);
    ready = true;
  }

  /** For tests: Brevo is set up anew on the next push and every contact is sent again. */
  public synchronized void forget() {
    ready = false;
    lists.forget();
    switches.forget();
    pushed.clear();
    attributes.clear();
  }

  @EventListener
  public void begun(DemoService.DemoBegun demo) {
    if (!Brevo.on()) return;
    Lang lang = demo.lang();
    Parent parent = parents.findById(demo.parent().getId()).orElse(demo.parent());
    if (push(parent, tierOf(parent, null), null)) {
      try {
        Brevo.track(parent.getEmail(), DEMO_STARTED, Map.of(LANG, lang.wire()));
      } catch (RuntimeException err) {
        fail(parent.getId(), err);
      }
    }
  }

  /** One pass: every changed account is pushed, every contact of an account that is gone is deleted. Answers how many were pushed. */
  public int pass() {
    prepare();
    List<Parent> all = tx.execute((status) -> parents.findAll());
    Map<Integer, PlanTier> tiers = perks.tiers();
    // Every family's contact as Brevo has it: where it is in the engagement letters is kept there only.
    Map<String, JsonNode> known = Brevo.contacts(lists.id(BrevoList.FAMILIES));
    Map<Integer, EngagementStep> before = sentBefore(null);
    int sent = 0;
    Set<String> ours = new HashSet<>();
    for (Parent parent : all) {
      if (parent.getEmail() == null) continue;
      String email = parent.getEmail().toLowerCase(Locale.ROOT);
      ours.add(email);
      if (push(parent, tierOf(parent, tiers), carried(contactOf(known.get(email)), before.get(parent.getId())))) sent++;
    }
    for (String email : known.keySet()) {
      if (ours.contains(email)) continue;
      try {
        Brevo.deleteContact(email);
      } catch (RuntimeException err) {
        log.error("[brevo] contact of a deleted account not deleted: {}", err.getMessage());
      }
    }
    pushed.keySet().retainAll(all.stream().map(Parent::getId).toList());
    return sent;
  }

  /** Where a contact Brevo has is in the engagement letters: its status and its engagement list. */
  private EngagementService.Contact contactOf(JsonNode contact) {
    if (contact == null) return EngagementService.Contact.NONE;
    EngagementStatus status = Wire.of(EngagementStatus.class, contact.path("attributes").get(BrevoAttribute.ENGAGEMENT_LETTER_STATUS.name()));
    Set<Long> in = new HashSet<>();
    contact.path("listIds").forEach((id) -> in.add(id.asLong()));
    EngagementStep list = null;
    for (EngagementStep step : EngagementStep.values()) if (in.contains(lists.id(BrevoList.of(step)))) list = step;
    int tries = contact.path("attributes").path(BrevoAttribute.ENGAGEMENT_CODE_TRIES.name()).asInt(0);
    return new EngagementService.Contact(status, list, tries);
  }

  /**
   * The engagement letters the server itself sent before Brevo's automations took them over: they stand in the journal
   * (`wk_mail_log`, kinds `engagement_N`), and Brevo has no status for those families. The last one per account (all
   * accounts, or just `parent`); a migration — no letter of the programme enters the journal any more.
   */
  private Map<Integer, EngagementStep> sentBefore(Integer parent) {
    List<String> kinds = java.util.Arrays.stream(EngagementStep.values()).map((step) -> step.getKind().wire()).toList();
    List<Object[]> rows = parent == null ? journal.sentOf(kinds)
        : journal.findByParentIdAndKindInOrderByCreatedAtAsc(parent, kinds).stream()
            .filter((e) -> MailStatus.SENT.wire().equals(e.getStatus()) && MailDirection.OUT.wire().equals(e.getDirection()))
            .map((e) -> new Object[] {e.getParentId(), e.getKind()}).toList();
    Map<Integer, EngagementStep> last = new java.util.HashMap<>();
    for (Object[] row : rows) {
      Integer id = (Integer) row[0];
      EngagementStep step = EngagementStep.of((String) row[1]);
      if (step != null && (last.get(id) == null || step.ordinal() > last.get(id).ordinal())) last.put(id, step);
    }
    return last;
  }

  /** Why a letter of the programme was given up, as the journal («Пошта») shows it. */
  static final String NO_CODES = "no_promo_codes: Stripe gave no personal codes after " + (EngagementService.CODE_RETRIES + 1)
      + " tries; to try again, set ENGAGEMENT_LETTER_STATUS of the contact in Brevo to day_7_code_needed";

  /** The letter `step` is given up for want of codes: a failed row in the journal, so the owner sees it in «Пошта». */
  private void gaveUp(Parent parent, EngagementStep step) {
    try {
      tx.executeWithoutResult((status) -> {
        com.pulsarkids.api.mail.data.MailEntry entry = new com.pulsarkids.api.mail.data.MailEntry();
        entry.setDirection(MailDirection.OUT.wire());
        entry.setKind(step.getKind().wire());
        entry.setAddress(parent.getEmail().toLowerCase(Locale.ROOT));
        entry.setParentId(parent.getId());
        entry.setSubject(BrevoList.of(step).getTitle());
        entry.setStatus(MailStatus.FAILED.wire());
        entry.setError(NO_CODES);
        journal.save(entry);
      });
    } catch (RuntimeException err) {
      log.error("[engagement] account {}: the given-up letter of {} is not in the journal: {}", parent.getId(), step.wire(), err.getMessage());
    }
  }

  /** A contact with no status and no list whose last letter the server sent before the switch: it goes on after that letter. */
  private static EngagementService.Contact carried(EngagementService.Contact contact, EngagementStep before) {
    if (before == null || contact.status() != null || contact.list() != null) return contact;
    return new EngagementService.Contact(EngagementStatus.sent(before), null);
  }

  /**
   * Sends one account's contact when its facts changed since the last push; false — nothing went (unchanged or
   * refused). `contact` — what Brevo has of it (null — ask Brevo).
   */
  private boolean push(Parent parent, PlanTier tier, EngagementService.Contact contact) {
    try {
      prepare();
      EngagementService.Contact there = contact != null ? contact : carried(contactOf(Brevo.contact(parent.getEmail())), sentBefore(parent.getId()).get(parent.getId()));
      Map<String, Object> attributes = attributesOf(parent, tier);
      List<Long> join = new ArrayList<>();
      List<Long> leave = new ArrayList<>();
      join.add(lists.id(BrevoList.FAMILIES));
      // The kinds' lists are Brevo's: put in only with a contact Brevo lacks, taken away from a disabled account.
      Map<MailSwitch, Boolean> kinds = new EnumMap<>(MailSwitch.class);
      if (parent.isDisabled()) {
        for (MailSwitch kind : MailSwitch.values()) kinds.put(kind, false);
      } else if (!switches.knows(parent)) {
        Set<MailSwitch> seed = switches.seed(parent);
        for (MailSwitch kind : MailSwitch.values()) kinds.put(kind, seed.contains(kind));
      }
      kinds.forEach((kind, on) -> (on ? join : leave).add(lists.id(kind.getList())));
      EngagementService.ForBrevo programme = engagement.getObject().forBrevo(parent, tier == null || tier == PlanTier.FREE, there, Instant.now());
      attributes.putAll(programme.attributes());
      // One engagement list at most: joining it starts that letter's automation, so a list the contact is in is not joined again.
      for (EngagementStep step : EngagementStep.values()) {
        if (step == programme.list()) {
          if (step != there.list()) join.add(lists.id(BrevoList.of(step)));
        } else {
          leave.add(lists.id(BrevoList.of(step)));
        }
      }
      String print = attributes + "|" + join + "|" + leave;
      if (print.equals(pushed.get(parent.getId()))) return false;
      for (String name : attributes.keySet()) if (!this.attributes.contains(name)) {
        Brevo.createAttribute(name, Brevo.AttributeType.TEXT);
        this.attributes.add(name);
      }
      Brevo.saveContact(parent.getEmail(), attributes, join, leave);
      if (programme.gaveUp() != null) gaveUp(parent, programme.gaveUp());
      switches.learned(parent.getEmail(), kinds);
      pushed.put(parent.getId(), print);
      return true;
    } catch (RuntimeException err) {
      fail(parent.getId(), err);
      return false;
    }
  }

  private void fail(int parentId, RuntimeException err) {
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
    out.put(BrevoAttribute.MAIL_LANG.name(), Digest.langOf(parent.getLang(), parent.getCountry()).wire());
    out.put(BrevoAttribute.COUNTRY.name(), parent.getCountry() == null ? NONE : parent.getCountry());
    out.put(BrevoAttribute.ACCOUNT.name(), demo ? DEMO : CONFIRMED);
    if (tier != null) out.put(BrevoAttribute.PLAN.name(), tier.wire());
    day(out, BrevoAttribute.CREATED_AT, parent.getCreatedAt());
    day(out, BrevoAttribute.CONFIRMED_AT, parent.getConfirmedAt());
    day(out, BrevoAttribute.DEMO_UNTIL, PlanAllowanceService.demoWeekEnd(parent));
    out.put(BrevoAttribute.DEMO_URL.name(), demo ? MailLinks.demo(parent.getId()) : NONE);
    out.put(BrevoAttribute.PLAYED.name(), played(parent.getId()));
    // Every letter carries the way to its settings; the automations' letters read it from the contact.
    out.put(MailTemplate.MANAGE_URL, MailLinks.manage(parent.getId()));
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
   * Brevo's webhook: the family unsubscribed in one of Brevo's letters. Brevo itself now blocks news and offers (its
   * blocklist is what `MailSwitches` reads); here only the proof of consent to offers is withdrawn. The report, closed games and the letters of the service keep going.
   */
  public boolean unsubscribed(String email) {
    if (email == null || email.isBlank()) return false;
    switches.blocked(email);
    Boolean done = tx.execute((status) -> parents.findByMailbox(Emails.key(email), email).map((parent) -> {
      parent.setOfferConsentAt(null);
      parent.setOfferConsentBasis(null);
      parents.save(parent);
      return true;
    }).orElse(false));
    return Boolean.TRUE.equals(done);
  }

  /**
   * Writes attributes on a contact (made where Brevo has none) and moves it between lists: what `BrevoLetters` hands
   * an automation. Attributes Brevo lacks are made first, as text.
   */
  public void write(String email, Map<String, Object> attributes, List<Long> join, List<Long> leave) {
    prepare();
    for (String name : attributes.keySet()) if (!this.attributes.contains(name)) {
      Brevo.createAttribute(name, Brevo.AttributeType.TEXT);
      this.attributes.add(name);
    }
    Brevo.saveContact(email, attributes, join, leave);
  }

  /**
   * An address left on the site to print the worksheets: a contact in «Аркуші», and in «Новини» unless the visitor
   * ticked «no news». A contact Brevo already has (a family) keeps its language and its own choice of news. Brevo is the
   * only place the address is kept: a refusal is thrown to the caller, which logs it.
   */
  public void sheetLead(String email, Lang lang, boolean news) {
    if (!Brevo.on()) throw new IllegalStateException("brevo_off");
    prepare();
    List<Long> join = new ArrayList<>(List.of(lists.id(BrevoList.SHEETS)));
    Map<String, Object> attributes = new LinkedHashMap<>();
    if (Brevo.contactId(email) == null) {
      attributes.put(BrevoAttribute.MAIL_LANG.name(), lang.wire());
      if (news) join.add(lists.id(BrevoList.NEWS));
    }
    Brevo.saveContact(email, attributes, join, List.of());
  }
}
