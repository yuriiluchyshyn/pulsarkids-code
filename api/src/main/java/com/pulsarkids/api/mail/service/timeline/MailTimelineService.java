package com.pulsarkids.api.mail.service.timeline;

import com.fasterxml.jackson.databind.JsonNode;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.core.brevo.Brevo;
import com.pulsarkids.api.core.brevo.BrevoContacts;
import com.pulsarkids.api.core.brevo.BrevoReports;
import com.pulsarkids.api.core.brevo.BrevoTemplates;
import com.pulsarkids.api.core.perks.EngagementPerks;
import com.pulsarkids.api.core.perks.PlanPerks;
import com.pulsarkids.api.data.account.Parent;
import com.pulsarkids.api.data.account.ParentRepository;
import com.pulsarkids.api.mail.core.Discover;
import com.pulsarkids.api.mail.core.Engagement;
import com.pulsarkids.api.mail.core.Programmes;
import com.pulsarkids.api.mail.core.Rhythm;
import com.pulsarkids.api.mail.model.MailSwitch;
import com.pulsarkids.api.mail.model.brevo.BrevoAttribute;
import com.pulsarkids.api.mail.model.engagement.EngagementStatus;
import com.pulsarkids.api.mail.service.engagement.EngagementLetter;
import com.pulsarkids.api.mail.service.engagement.EngagementProgramme;
import com.pulsarkids.api.mail.service.programmes.DiscoverLetters;
import com.pulsarkids.api.mail.service.programmes.InactiveService;
import com.pulsarkids.api.mail.service.programmes.ProgrammeLetters;
import com.pulsarkids.api.mail.service.programmes.RhythmLetters;
import com.pulsarkids.api.mail.service.subscriptions.MailSwitches;
import com.pulsarkids.api.mail.timeline.MailTimeline;
import com.pulsarkids.api.mail.timeline.MailTimelineBuilder;
import com.pulsarkids.api.mail.timeline.MailTimelineSources;
import com.pulsarkids.api.mail.timeline.TimelineFacts;
import com.pulsarkids.api.mail.timeline.brevo.BrevoEvent;
import com.pulsarkids.api.model.Wire;
import com.pulsarkids.api.model.plans.PlanTier;
import com.pulsarkids.api.service.billing.stripe.BillingService;
import com.pulsarkids.api.service.marketing.settings.SettingsService;
import com.pulsarkids.api.service.plans.PlansService;
import java.time.Duration;
import java.time.Instant;
import java.time.OffsetDateTime;
import java.time.format.DateTimeParseException;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.function.Supplier;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;

/**
 * An account's timeline of letters for the admin (docs/specs/features/admin-mail-timeline.feature): gathers what Brevo,
 * Stripe and our database know of the family once (`TimelineFacts`) and lets `MailTimelineBuilder` with every source of
 * `MailTimelineSources` lay it out. Nothing is kept: each look reads anew. Brevo off or out of reach — an error in the
 * log and `Unavailable`, never an empty line.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class MailTimelineService {
  /** How far ahead letters are planned. */
  public static final Duration AHEAD = Duration.ofDays(90);
  private static final String ID = "id";
  private static final String NAME = "name";
  private static final String ACTIVE = "isActive";
  private static final String ATTRIBUTES = "attributes";
  private static final String BLOCKED = "emailBlacklisted";
  private static final String EVENT_TIME = "eventTime";

  private final ParentRepository parents;
  private final ProgrammeLetters programmes;
  private final EngagementProgramme engagementProgramme;
  private final InactiveService inactive;
  private final MailSwitches switches;
  private final EngagementPerks engagementPerks;
  private final PlanPerks planPerks;
  private final DiscoverLetters discover;
  private final RhythmLetters rhythm;
  private final BillingService billing;
  private final SettingsService siteSettings;
  private final PlansService plansService;
  private final TransactionTemplate tx;

  /** Brevo could not be read. */
  public static final class Unavailable extends RuntimeException {
    public Unavailable(String why) {
      super("mail_timeline_unavailable: " + why);
    }
  }

  /** The account's timeline; null — no such account. */
  public MailTimeline of(int parentId, Instant now) {
    Parent parent = tx.execute((status) -> parents.findById(parentId).orElse(null));
    if (parent == null || parent.getEmail() == null) return null;
    if (!Brevo.on()) throw unavailable(parentId, "Brevo is off (BREVO_API_KEY, BREVO_SYNC=on)");
    String email = parent.getEmail();
    JsonNode contact = fromBrevo(parentId, () -> BrevoContacts.contact(email));
    List<JsonNode> history = fromBrevo(parentId, () -> BrevoReports.history(email));
    List<JsonNode> templates = fromBrevo(parentId, BrevoTemplates::templates);
    List<JsonNode> workflows = fromBrevo(parentId, BrevoReports::workflows);
    Set<MailSwitch> subscriptions = fromBrevo(parentId, () -> switches.of(parent));
    return MailTimelineBuilder.of(facts(parent, contact, history, templates, workflows, subscriptions, now)).from(MailTimelineSources.ALL).build();
  }

  /** Reads Brevo; a failure is logged and becomes `Unavailable`. */
  public static <T> T fromBrevo(int parentId, Supplier<T> read) {
    try {
      return read.get();
    } catch (Unavailable err) {
      throw err;
    } catch (RuntimeException err) {
      throw unavailable(parentId, err.getMessage());
    }
  }

  private static Unavailable unavailable(int parentId, String why) {
    log.error("[mail] timeline of account {}: Brevo unavailable — {}", parentId, why);
    return new Unavailable(why);
  }

  private TimelineFacts facts(Parent parent, JsonNode contact, List<JsonNode> history, List<JsonNode> templates, List<JsonNode> workflows,
      Set<MailSwitch> subscriptions, Instant now) {
    JsonNode attrs = contact == null ? Json.object() : contact.path(ATTRIBUTES);
    Map<Long, String> names = new HashMap<>();
    Map<String, Long> active = new HashMap<>();
    for (JsonNode one : templates) {
      long id = one.path(ID).asLong();
      String name = Json.text(one.get(NAME));
      if (name == null) continue;
      names.put(id, name);
      if (one.path(ACTIVE).asBoolean(false)) active.merge(name, id, Math::min);
    }
    Map<String, Long> automations = new HashMap<>();
    for (JsonNode one : workflows) if (one.hasNonNull(NAME)) automations.put(one.get(NAME).asText(), one.path(ID).asLong());

    boolean offers = subscriptions.contains(MailSwitch.OFFERS) && (contact == null || !contact.path(BLOCKED).asBoolean(false));
    Engagement.Account account = EngagementLetter.accountOf(parent, offers);
    Engagement.Programme programme = engagementProgramme.programme();
    boolean paying = billing.configured() && siteSettings.paidModeOn();
    boolean free = !paying || engagementPerks.free(parent.getId());
    // A paid family gets no START_PROGRAM or RETURN_PROGRAM (`Programmes.free`): PLAN_RHYTHM writes to it instead.
    boolean wanted = free && Programmes.wanted(programmes.on(), offers, parent.isConfirmed(), parent.isDisabled(), Engagement.consented(account));
    Programmes.Family family = programmes.familyOf(parent, contact, wanted, programme);
    Instant began = Engagement.began(account);
    if (programme.since() != null && (began == null || programme.since().isAfter(began))) began = programme.since();

    Instant seen = parent.getLastSeenAt() == null || parent.getLastSeenAt().isBefore(parent.getCreatedAt()) ? parent.getCreatedAt() : parent.getLastSeenAt();
    return TimelineFacts.builder()
        .now(now).until(now.plus(AHEAD)).zone(account.zone())
        .contactId(contact == null || !contact.has(ID) ? null : contact.get(ID).asLong())
        .events(events(history))
        .unsubscribed(times(contact, "userUnsubscription")).unsubscribedByAdmin(times(contact, "adminUnsubscription"))
        .subscriptionsChangedAt(instant(Json.text(attrs.get(BrevoAttribute.SUBSCRIPTIONS_CHANGED_AT.name()))))
        .subscriptionsChange(Json.text(attrs.get(BrevoAttribute.SUBSCRIPTIONS_CHANGE.name())))
        .templateNames(names).templates(active).automations(automations)
        .subscriptions(subscriptions)
        .family(family).topics(fromBrevo(parent.getId(), () -> programmes.topics(false, now)))
        .discover(discoverOf(parent, contact, offers, !free, account, programme, now))
        .discoverTopics(fromBrevo(parent.getId(), () -> discover.topics(false, now)))
        .rhythm(free ? null : rhythmOf(parent, contact, offers, account, now))
        .rhythmTopics(free ? Set.of() : fromBrevo(parent.getId(), () -> rhythm.topics(false, now)))
        .engagementBlock(Engagement.blocked(programme, account))
        .free(free)
        .engagementStatus(Wire.of(EngagementStatus.class, Json.text(attrs.get(BrevoAttribute.ENGAGEMENT_LETTER_STATUS.name()))))
        .engagementBegan(began)
        .digest(subscriptions.contains(MailSwitch.DIGEST) && parent.isConfirmed() && !parent.isDisabled() && planPerks.progress(parent.getId()))
        .confirmed(parent.isConfirmed()).disabled(parent.isDisabled())
        .inactiveOn(inactive.programme().on()).lastSeen(seen)
        .build();
  }

  /** What DISCOVER knows of the family, the other letters of its last week taken from our journal. */
  private Discover.Family discoverOf(Parent parent, JsonNode contact, boolean offers, boolean paid, Engagement.Account account, Engagement.Programme programme, Instant now) {
    boolean wanted = Programmes.wanted(discover.on(), offers, parent.isConfirmed(), parent.isDisabled(), Engagement.consented(account));
    List<List<Instant>> letters = discover.lettersOf(parent.getId(), now);
    return discover.familyOf(parent, contact, wanted, paid, programme, letters.get(0), letters.get(1));
  }

  /** What PLAN_RHYTHM knows of a paid family, the other letters of its last week taken from our journal; nothing is written. */
  private Rhythm.Family rhythmOf(Parent parent, JsonNode contact, boolean offers, Engagement.Account account, Instant now) {
    boolean wanted = Programmes.wanted(rhythm.on(), offers, parent.isConfirmed(), parent.isDisabled(), Engagement.consented(account));
    List<List<Instant>> letters = rhythm.lettersOf(parent.getId(), now);
    PlanTier tier = engagementPerks.tiers().get(parent.getId());
    return rhythm.familyOf(parent, contact, wanted, engagementPerks.renewals().get(parent.getId()), tier == null ? null : plansService.all().get(tier),
        letters.get(0), letters.get(1), now, false);
  }

  private static List<BrevoEvent> events(List<JsonNode> history) {
    List<BrevoEvent> out = new ArrayList<>();
    for (JsonNode one : history) {
      out.add(new BrevoEvent(Json.text(one.get("event")), instant(Json.text(one.get("date"))), Json.text(one.get("subject")),
          one.hasNonNull("templateId") ? one.get("templateId").asLong() : null, Json.text(one.get("messageId")), Json.text(one.get("reason"))));
    }
    return out;
  }

  /** The times of the contact's unsubscriptions of a kind (`userUnsubscription`, `adminUnsubscription`). */
  private static List<Instant> times(JsonNode contact, String kind) {
    List<Instant> out = new ArrayList<>();
    if (contact == null) return out;
    for (JsonNode one : contact.path("statistics").path("unsubscriptions").path(kind)) {
      Instant at = instant(Json.text(one.get(EVENT_TIME)));
      if (at != null) out.add(at);
    }
    return out;
  }

  /** An instant as Brevo writes one: with an offset (`2026-12-07T19:42:10.000+01:00`) or in UTC. */
  static Instant instant(String text) {
    if (text == null || text.isBlank()) return null;
    try {
      return OffsetDateTime.parse(text).toInstant();
    } catch (DateTimeParseException err) {
      try {
        return Instant.parse(text);
      } catch (DateTimeParseException again) {
        return null;
      }
    }
  }
}
