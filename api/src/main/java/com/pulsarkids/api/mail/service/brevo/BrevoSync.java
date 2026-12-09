package com.pulsarkids.api.mail.service.brevo;

import static com.pulsarkids.api.mail.service.brevo.BrevoSyncWords.LANG;

import com.fasterxml.jackson.databind.JsonNode;
import com.pulsarkids.api.core.account.Emails;
import com.pulsarkids.api.core.brevo.AttributeType;
import com.pulsarkids.api.core.brevo.Brevo;
import com.pulsarkids.api.core.brevo.BrevoContacts;
import com.pulsarkids.api.core.brevo.BrevoMessages;
import com.pulsarkids.api.core.perks.EngagementPerks;
import com.pulsarkids.api.data.account.Parent;
import com.pulsarkids.api.data.account.ParentRepository;
import com.pulsarkids.api.mail.model.MailSwitch;
import com.pulsarkids.api.mail.model.brevo.BrevoAttribute;
import com.pulsarkids.api.mail.model.brevo.BrevoList;
import com.pulsarkids.api.mail.model.engagement.EngagementStep;
import com.pulsarkids.api.mail.service.engagement.EngagementService;
import com.pulsarkids.api.mail.service.subscriptions.MailSwitches;
import com.pulsarkids.api.model.Lang;
import com.pulsarkids.api.model.plans.PlanTier;
import com.pulsarkids.api.service.demo.DemoService;
import java.time.Instant;
import java.util.ArrayList;
import java.util.EnumMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.Collection;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.ObjectProvider;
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
 * and deletes the contacts of accounts that are gone. A begun demo is pushed at once. Off unless `Brevo.on()`. A
 * contact's facts — `BrevoContactFacts`; where it is in the engagement letters — `BrevoEngagementJournal`.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class BrevoSync {
  /** The event a begun demo sends Brevo: an automation may start with it. */
  public static final String DEMO_STARTED = "demo_started";

  private final ParentRepository parents;
  private final EngagementPerks perks;
  /** The programme's list and letters; asked lazily, the programme itself asks this service for the admin. */
  private final ObjectProvider<EngagementService> engagement;
  /** The programme's list and letters; asked lazily, the programme itself asks this service for the admin. */
  private final TransactionTemplate tx;
  private final BrevoLists lists;
  private final MailSwitches switches;
  private final BrevoContactFacts contactFacts;
  private final BrevoEngagementJournal engagementJournal;

  /** The contact attributes Brevo has; the engagement letters' ones are made as they first come. */
  private final Set<String> attributes = ConcurrentHashMap.newKeySet();

  private volatile boolean ready;

  /** What was last pushed of each account: a contact whose facts are the same is not sent again. */
  private final Map<Integer, String> pushed = new ConcurrentHashMap<>();

  /** Makes the attributes, the folder and the lists Brevo lacks; once per run of the service. */
  private synchronized void prepare() {
    if (ready) return;
    attributes.clear();
    attributes.addAll(BrevoContacts.attributes());
    for (BrevoAttribute one : BrevoAttribute.values()) if (!attributes.contains(one.name())) {
      BrevoContacts.createAttribute(one.name(), one.getType());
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
    if (push(parent, contactFacts.tierOf(parent, null), null)) {
      try {
        BrevoMessages.track(parent.getEmail(), DEMO_STARTED, Map.of(LANG, lang.wire()));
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
    Map<String, JsonNode> known = BrevoContacts.contacts(lists.id(BrevoList.FAMILIES));
    Map<Integer, EngagementStep> before = engagementJournal.sentBefore(null);
    int sent = 0;
    Set<String> ours = new HashSet<>();
    for (Parent parent : all) {
      if (parent.getEmail() == null) continue;
      String email = parent.getEmail().toLowerCase(Locale.ROOT);
      ours.add(email);
      if (push(parent, contactFacts.tierOf(parent, tiers), BrevoEngagementJournal.carried(engagementJournal.contactOf(known.get(email)), before.get(parent.getId())))) sent++;
    }
    for (String email : known.keySet()) {
      if (ours.contains(email)) continue;
      try {
        BrevoContacts.deleteContact(email);
      } catch (RuntimeException err) {
        log.error("[brevo] contact of a deleted account not deleted: {}", err.getMessage());
      }
    }
    pushed.keySet().retainAll(all.stream().map(Parent::getId).toList());
    return sent;
  }

  /**
   * Sends one account's contact when its facts changed since the last push; false — nothing went (unchanged or
   * refused). `contact` — what Brevo has of it (null — ask Brevo).
   */
  private boolean push(Parent parent, PlanTier tier, EngagementService.Contact contact) {
    try {
      prepare();
      EngagementService.Contact there = contact != null ? contact : BrevoEngagementJournal.carried(engagementJournal.contactOf(BrevoContacts.contact(parent.getEmail())), engagementJournal.sentBefore(parent.getId()).get(parent.getId()));
      Map<String, Object> attributes = contactFacts.attributesOf(parent, tier);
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
      ensureAttributes(attributes.keySet());
      BrevoContacts.saveContact(parent.getEmail(), attributes, join, leave);
      if (programme.gaveUp() != null) engagementJournal.gaveUp(parent, programme.gaveUp());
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

  /** Makes, as text, the attributes Brevo lacks of `names`. */
  private void ensureAttributes(Collection<String> names) {
    names.stream().filter((name) -> !attributes.contains(name)).forEach((name) -> {
      BrevoContacts.createAttribute(name, AttributeType.TEXT);
      attributes.add(name);
    });
  }

  /**
   * Writes attributes on a contact (made where Brevo has none) and moves it between lists: what `BrevoLetters` hands
   * an automation. Attributes Brevo lacks are made first, as text.
   */
  public void write(String email, Map<String, Object> attributes, List<Long> join, List<Long> leave) {
    prepare();
    ensureAttributes(attributes.keySet());
    BrevoContacts.saveContact(email, attributes, join, leave);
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
    if (BrevoContacts.contactId(email) == null) {
      attributes.put(BrevoAttribute.MAIL_LANG.name(), lang.wire());
      if (news) join.add(lists.id(BrevoList.NEWS));
    }
    BrevoContacts.saveContact(email, attributes, join, List.of());
  }
}
