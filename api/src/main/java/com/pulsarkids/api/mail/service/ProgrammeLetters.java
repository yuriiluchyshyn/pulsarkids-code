package com.pulsarkids.api.mail.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.pulsarkids.api.core.child.Activity;
import com.pulsarkids.api.core.brevo.Brevo;
import com.pulsarkids.api.core.perks.EngagementPerks;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.data.child.Child;
import com.pulsarkids.api.data.child.ChildFact;
import com.pulsarkids.api.data.account.Parent;
import com.pulsarkids.api.data.child.ScreenTimeRow;
import com.pulsarkids.api.data.speech.TaskQuality;
import com.pulsarkids.api.data.child.ChildFactRepository;
import com.pulsarkids.api.data.child.ChildRepository;
import com.pulsarkids.api.data.account.ParentRepository;
import com.pulsarkids.api.data.child.ScreenTimeRepository;
import com.pulsarkids.api.data.speech.TaskQualityRepository;
import com.pulsarkids.api.mail.core.Digest;
import com.pulsarkids.api.mail.core.Discover;
import com.pulsarkids.api.mail.core.Engagement;
import com.pulsarkids.api.mail.core.MailLinks;
import com.pulsarkids.api.mail.core.Programmes;
import com.pulsarkids.api.mail.model.BrevoAttribute;
import com.pulsarkids.api.mail.model.BrevoList;
import com.pulsarkids.api.mail.model.EngagementStep;
import com.pulsarkids.api.mail.model.InfoProgramme;
import com.pulsarkids.api.mail.model.MailTemplate;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.model.Lang;
import com.pulsarkids.api.model.plans.PlanTier;
import com.pulsarkids.api.service.marketing.MarketingService;
import com.pulsarkids.api.service.schema.SchemaService;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.format.DateTimeParseException;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.random.RandomGenerator;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;

/**
 * The information programmes (docs/specs/features/info-programmes.feature, rules in `mail/core/Programmes`): a pass every
 * ten minutes (`asyncjobs/MailJobs`) sends families whose children do not play one letter of START_PROGRAM or
 * RETURN_PROGRAM. The topics are the templates active in Brevo; what a family got, when, and on how many days its
 * children played live only on its contact (`BrevoAttribute`), never in our database. A family on a paid plan gets
 * neither programme: PLAN_RHYTHM writes to it (`RhythmLetters`). Brevo out of reach — an error in the log, the
 * letters wait for the next pass. Off until the owner switches it on (row `programmes` of `wk_settings`).
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class ProgrammeLetters {
  public static final String SETTING = "programmes";
  /** At most this many letters a pass: Brevo's free plan sends 300 a day, every letter of ours together. */
  static final int PER_PASS = 25;
  /** The templates are read again after this long: a new one in Brevo joins its programme within it. */
  static final Duration TEMPLATES_FOR = Duration.ofHours(1);
  /** The template's button: the cabinet, with where the visit came from. */
  static final String BUTTON_URL = "BUTTON_URL";
  private static final String ATTRIBUTES = "attributes";
  private static final String LIST_IDS = "listIds";
  private static final String BLOCKED = "emailBlacklisted";
  private static final String NAME = "name";
  private static final String ACTIVE = "isActive";
  private static final String ALL_WEEKS = "";

  private final ParentRepository parents;
  private final ChildRepository children;
  private final ScreenTimeRepository screenTime;
  private final TaskQualityRepository quality;
  private final ChildFactRepository facts;
  private final EngagementPerks perks;
  private final BrevoLists lists;
  private final MailSender sender;
  private final MarketingService settings;
  private final EngagementService engagement;
  private final SchemaService schema;
  private final TransactionTemplate tx;
  private final RandomGenerator random = RandomGenerator.getDefault();

  private volatile Map<InfoProgramme, Set<String>> pools;
  private volatile Instant poolsAt;

  /** Whether the owner switched the programmes on. */
  public boolean on() {
    schema.ensure();
    return Json.at(settings.setting(SETTING), Fields.ENABLED).asBoolean(false);
  }

  public boolean switchTo(boolean on) {
    ObjectNode value = Json.object().put(Fields.ENABLED, on);
    settings.setSetting(SETTING, value);
    return on;
  }

  /** The topics of each programme as Brevo has them now: every active template named with the programme's prefix. */
  public Map<InfoProgramme, Set<String>> topics(boolean fresh, Instant now) {
    if (!fresh && pools != null && poolsAt != null && now.isBefore(poolsAt.plus(TEMPLATES_FOR))) return pools;
    List<Programmes.Template> templates = Brevo.templates().stream()
        .map((one) -> new Programmes.Template(one.path(NAME).asText(null), one.path(ACTIVE).asBoolean(false))).toList();
    Map<InfoProgramme, Set<String>> out = Programmes.pools(templates);
    pools = out;
    poolsAt = now;
    return out;
  }

  /** For tests: the templates are read anew. */
  public void forget() {
    pools = null;
    poolsAt = null;
  }

  /** One pass; answers how many letters went. */
  public int pass(Instant now) {
    if (!Brevo.on() || !on()) return 0;
    Map<InfoProgramme, Set<String>> topics;
    Map<String, JsonNode> contacts;
    try {
      topics = topics(false, now);
      contacts = Brevo.contacts(lists.id(BrevoList.OFFERS));
    } catch (RuntimeException err) {
      log.error("[programmes] Brevo out of reach, the letters wait: {}", err.getMessage());
      return 0;
    }
    Engagement.Programme programme = engagement.programme();
    Map<Integer, PlanTier> tiers = perks.tiers();
    int sent = 0;
    for (Parent parent : tx.execute((status) -> parents.findAll())) {
      if (parent.getEmail() == null) continue;
      JsonNode contact = contacts.get(parent.getEmail().toLowerCase(Locale.ROOT));
      boolean offers = contact != null && !contact.path(BLOCKED).asBoolean(false);
      if (!Programmes.wanted(true, offers, parent.isConfirmed(), parent.isDisabled(), Engagement.consented(EngagementService.accountOf(parent, true)))) continue;
      try {
        // Every pass counts the days with play of every family, the letters' cap aside: a day missed is never seen again.
        Engagement.Account account = EngagementService.accountOf(parent, true);
        Instant lastPlay = lastPlayOf(parent.getId());
        int playDays = countPlayDays(parent, contact.path(ATTRIBUTES), lastPlay, account.zone());
        if (sent >= PER_PASS || !Programmes.free(tiers.get(parent.getId()))) continue;
        if (tell(parent, contact, account, lastPlay, playDays, topics, programme, now)) sent++;
      } catch (RuntimeException err) {
        log.error("[programmes] account {}: {}", parent.getId(), err.getMessage());
      }
    }
    return sent;
  }

  private boolean tell(Parent parent, JsonNode contact, Engagement.Account account, Instant lastPlay, int playDays,
      Map<InfoProgramme, Set<String>> topics, Engagement.Programme programme, Instant now) {
    ZoneId zone = account.zone();
    JsonNode attrs = contact.path(ATTRIBUTES);
    Programmes.Family family = new Programmes.Family(true, account.createdAt(), lastPlay, playDays, zone,
        instant(attrs, BrevoAttribute.START_PROGRAM_AT), Programmes.topics(text(attrs, BrevoAttribute.START_PROGRAM_SENT)),
        instant(attrs, BrevoAttribute.RETURN_PROGRAM_AT), returnHad(attrs),
        engagementTime(contact, account, programme));
    Programmes.Letter letter = Programmes.decide(family, topics.get(InfoProgramme.START), topics.get(InfoProgramme.RETURN), now, random);
    if (letter == null) return false;
    InfoProgramme which = letter.programme();
    Lang lang = Digest.langOf(parent.getLang(), parent.getCountry());
    Map<String, String> variables = Map.of(
        BUTTON_URL, MailLinks.programme(which, letter.topic()),
        MailTemplate.MANAGE_URL, MailLinks.manage(parent.getId()),
        MailTemplate.LANG, lang.wire());
    sender.sendWithOwnSubject(which.getKind(), parent.getEmail(), letter.template(), variables, letter.template(),
        MailOutbox.oneClickHeaders(MailLinks.oneClick(parent.getId(), which.getKind())));
    Set<String> got = new LinkedHashSet<>(which == InfoProgramme.START ? family.startSent() : Programmes.topics(text(attrs, BrevoAttribute.RETURN_PROGRAM_SENT)));
    got.add(letter.topic());
    Map<String, Object> keep = new LinkedHashMap<>();
    keep.put(which.getSent().name(), Programmes.keep(got));
    keep.put(which.getAt().name(), now.toString());
    try {
      Brevo.saveContact(parent.getEmail(), keep, List.of(), List.of());
    } catch (RuntimeException err) {
      // The letter went; without this mark the family could get the same topic again, so the owner must see it.
      log.error("[programmes] account {}: {} went, but Brevo did not keep it: {}", parent.getId(), letter.template(), err.getMessage());
    }
    return true;
  }

  /**
   * What the rules know of the family now, read only — nothing is counted back into Brevo (the timeline of letters,
   * `MailTimelineService`). `contact` — Brevo's contact, null when there is none; `wanted` — `Programmes.wanted`.
   */
  Programmes.Family familyOf(Parent parent, JsonNode contact, boolean wanted, Engagement.Programme programme) {
    Engagement.Account account = EngagementService.accountOf(parent, true);
    ZoneId zone = account.zone();
    JsonNode attrs = contact == null ? Json.object() : contact.path(ATTRIBUTES);
    Instant lastPlay = lastPlayOf(parent.getId());
    int days = attrs.path(BrevoAttribute.PLAY_DAYS.name()).asInt(0);
    LocalDate lastDay = day(text(attrs, BrevoAttribute.PLAY_LAST_DAY));
    int counted = lastPlay == null || lastDay == null ? days : Programmes.playDaysAfter(days, lastDay, lastPlay, zone);
    int seen = seenPlayDays(parent.getId(), zone);
    int playDays = Math.max(counted, lastPlay == null ? seen : Math.max(seen, 1));
    return new Programmes.Family(wanted, account.createdAt(), lastPlay, playDays, zone,
        instant(attrs, BrevoAttribute.START_PROGRAM_AT), Programmes.topics(text(attrs, BrevoAttribute.START_PROGRAM_SENT)),
        instant(attrs, BrevoAttribute.RETURN_PROGRAM_AT), returnHad(attrs),
        contact == null ? null : engagementTime(contact, account, programme));
  }

  /** When a child of the account last played; null — never. */
  Instant lastPlayOf(Integer parentId) {
    Long last = null;
    for (Child kid : tx.execute((status) -> children.findByParentIdOrderBySortIndexAscCreatedAtAsc(parentId))) {
      ScreenTimeRow row = tx.execute((status) -> screenTime.findById(kid.getId()).orElse(null));
      if (row == null) continue;
      Long at = Activity.lastPlayedAt(row.getLastHeartbeatAt(), row.getLastSessionEndedAt());
      if (at != null && (last == null || at > last)) last = at;
    }
    return last == null ? null : Instant.ofEpochMilli(last);
  }

  /**
   * On how many days the children played: the contact's count, one more when the last play fell on a later day, and
   * never fewer than our database shows (`seenPlayDays`) — so a count begun late or from a lower guess catches up.
   * A change is kept on the contact.
   */
  private int countPlayDays(Parent parent, JsonNode attrs, Instant lastPlay, ZoneId zone) {
    String lastDayText = text(attrs, BrevoAttribute.PLAY_LAST_DAY);
    LocalDate lastDay = day(lastDayText);
    int days = attrs.path(BrevoAttribute.PLAY_DAYS.name()).asInt(0);
    if (lastPlay == null) return days;
    int counted = lastDay == null ? days : Programmes.playDaysAfter(days, lastDay, lastPlay, zone);
    int after = Math.max(counted, Math.max(seenPlayDays(parent.getId(), zone), 1));
    LocalDate playDay = lastPlay.atZone(zone).toLocalDate();
    if (after != attrs.path(BrevoAttribute.PLAY_DAYS.name()).asInt(-1) || !playDay.toString().equals(lastDayText)) {
      Map<String, Object> keep = new LinkedHashMap<>();
      keep.put(BrevoAttribute.PLAY_DAYS.name(), after);
      keep.put(BrevoAttribute.PLAY_LAST_DAY.name(), playDay.toString());
      Brevo.saveContact(parent.getEmail(), keep, List.of(), List.of());
    }
    return after;
  }

  /** The days with play our database shows (`Programmes.seenPlayDays`): the weeks with tasks and the days facts were told. */
  int seenPlayDays(Integer parentId, ZoneId zone) {
    return tx.execute((status) -> {
      List<Child> kids = children.findByParentIdOrderBySortIndexAscCreatedAtAsc(parentId);
      Set<String> weeks = new HashSet<>();
      for (Child kid : kids) for (TaskQuality row : quality.since(kid.getId(), ALL_WEEKS)) weeks.add(row.getId().weekKey());
      Set<LocalDate> told = new HashSet<>();
      if (!kids.isEmpty()) {
        for (ChildFact fact : facts.of(kids.stream().map(Child::getId).toList())) {
          if (fact.getToldAt() != null) told.add(fact.getToldAt().atZone(zone).toLocalDate());
        }
      }
      return Programmes.seenPlayDays(weeks, told, zone);
    });
  }

  /**
   * When the family's engagement letters come each day, or null when it is in none of their lists: Brevo's automations
   * wait whole days from the moment the family joined the first list — the programme's start, or its last switching on.
   */
  Instant engagementTime(JsonNode contact, Engagement.Account account, Engagement.Programme programme) {
    Set<Long> in = new HashSet<>();
    contact.path(LIST_IDS).forEach((id) -> in.add(id.asLong()));
    boolean waiting = false;
    for (EngagementStep step : EngagementStep.values()) waiting |= in.contains(lists.id(BrevoList.of(step)));
    if (!waiting) return null;
    Instant began = Engagement.began(account);
    if (programme.since() != null && (began == null || programme.since().isAfter(began))) began = programme.since();
    return began;
  }

  /** The topics of RETURN_PROGRAM the family had: its own letters and those DISCOVER told it about (`Discover.returnHad`). */
  private static Set<String> returnHad(JsonNode attrs) {
    Set<String> out = Programmes.topics(text(attrs, BrevoAttribute.RETURN_PROGRAM_SENT));
    out.addAll(Discover.returnHad(Programmes.topics(text(attrs, BrevoAttribute.DISCOVER_SENT))));
    return out;
  }

  private static String text(JsonNode attrs, BrevoAttribute name) {
    JsonNode value = attrs.get(name.name());
    return value == null || value.isNull() || value.asText().isBlank() ? null : value.asText();
  }

  private static Instant instant(JsonNode attrs, BrevoAttribute name) {
    String value = text(attrs, name);
    try {
      return value == null ? null : Instant.parse(value);
    } catch (DateTimeParseException err) {
      return null;
    }
  }

  private static LocalDate day(String value) {
    try {
      return value == null ? null : LocalDate.parse(value.length() > 10 ? value.substring(0, 10) : value);
    } catch (DateTimeParseException err) {
      return null;
    }
  }
}
