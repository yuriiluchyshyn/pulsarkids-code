package com.pulsarkids.api.mail.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.pulsarkids.api.core.brevo.Brevo;
import com.pulsarkids.api.core.perks.EngagementPerks;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.service.i18n.Messages;
import com.pulsarkids.api.core.perks.PlanPerks;
import com.pulsarkids.api.core.plans.PlanRights;
import com.pulsarkids.api.data.child.Child;
import com.pulsarkids.api.data.child.ChildJournal;
import com.pulsarkids.api.data.child.ChildProgress;
import com.pulsarkids.api.data.child.ChildSettings;
import com.pulsarkids.api.data.account.Parent;
import com.pulsarkids.api.data.speech.TaskQuality;
import com.pulsarkids.api.data.child.ChildJournalRepository;
import com.pulsarkids.api.data.child.ChildProgressRepository;
import com.pulsarkids.api.data.child.ChildRepository;
import com.pulsarkids.api.data.child.ChildSettingsRepository;
import com.pulsarkids.api.data.child.MilestoneRepository;
import com.pulsarkids.api.data.account.ParentRepository;
import com.pulsarkids.api.data.child.QuickAccessRepository;
import com.pulsarkids.api.data.speech.TaskQualityRepository;
import com.pulsarkids.api.mail.core.Digest;
import com.pulsarkids.api.mail.core.Discover;
import com.pulsarkids.api.mail.core.Engagement;
import com.pulsarkids.api.mail.core.MailLinks;
import com.pulsarkids.api.mail.core.Programmes;
import com.pulsarkids.api.mail.data.MailEntryRepository;
import com.pulsarkids.api.mail.model.BrevoAttribute;
import com.pulsarkids.api.mail.model.BrevoList;
import com.pulsarkids.api.mail.model.MailKind;
import com.pulsarkids.api.mail.model.MailTemplate;
import com.pulsarkids.api.mail.model.MailText;
import com.pulsarkids.api.model.Defaults;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.model.Lang;
import com.pulsarkids.api.model.plans.PlanTier;
import com.pulsarkids.api.model.child.QuickAudience;
import com.pulsarkids.api.model.child.QuickChoice;
import com.pulsarkids.api.service.marketing.MarketingService;
import com.pulsarkids.api.service.plans.PlansService;
import com.pulsarkids.api.service.schema.SchemaService;
import java.time.Duration;
import java.time.Instant;
import java.time.format.DateTimeParseException;
import java.util.ArrayList;
import java.util.EnumSet;
import java.util.HashMap;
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
 * The programme DISCOVER (docs/specs/features/discover-programme.feature, rules in `mail/core/Discover`): a pass every
 * ten minutes (`asyncjobs/MailJobs`) sends families whose children play one letter about what they have not tried
 * yet (a paid family hears of no galaxy here: PLAN_RHYTHM tells it about games), at most one in `Discover.PAUSE`, apart from every other letter of tips and offers. The topics are the templates
 * `DISCOVER-…` active in Brevo; what a family got lives only on its contact (`DISCOVER_SENT`, `DISCOVER_AT`). What it
 * has tried is read from our database. Off until the owner switches it on (row `discover` of `wk_settings`).
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class DiscoverLetters {
  public static final String SETTING = "discover";
  /** At most this many letters a pass: Brevo's free plan sends 300 a day, every letter of ours together. */
  static final int PER_PASS = 25;
  /** The template's line about the plan that has what the letter tells about; empty when the family's plan has it. */
  static final String PLAN_NOTE = "PLAN_NOTE";
  private static final String ATTRIBUTES = "attributes";
  private static final String LIST_IDS = "listIds";
  private static final String BLOCKED = "emailBlacklisted";
  private static final String NAME = "name";
  private static final String ACTIVE = "isActive";
  private static final String ALL_WEEKS = "";
  private static final String WEATHER = "observation:weather";
  private static final char GAME_MARK = ':';
  /** Letters that keep DISCOVER `Discover.GAP` away: tips, offers, welcome, closed games, the demo. */
  private static final Set<MailKind> OTHERS = EnumSet.of(MailKind.START_PROGRAM, MailKind.RETURN_PROGRAM, MailKind.DISCOVER, MailKind.PLAN_RHYTHM, MailKind.OFFERS,
      MailKind.MARKETING, MailKind.PLAN_WELCOME, MailKind.LOCKED_GAMES, MailKind.DEMO, MailKind.ENGAGEMENT_0, MailKind.ENGAGEMENT_1,
      MailKind.ENGAGEMENT_3, MailKind.ENGAGEMENT_7, MailKind.ENGAGEMENT_14);
  /** Those of them that count towards `Discover.PER_WEEK`: tips and offers. */
  private static final Set<MailKind> TIPS = EnumSet.of(MailKind.START_PROGRAM, MailKind.RETURN_PROGRAM, MailKind.DISCOVER, MailKind.PLAN_RHYTHM, MailKind.OFFERS,
      MailKind.MARKETING, MailKind.ENGAGEMENT_0, MailKind.ENGAGEMENT_1, MailKind.ENGAGEMENT_3, MailKind.ENGAGEMENT_7, MailKind.ENGAGEMENT_14);
  private static final Map<PlanTier, MailText> NOTES = Map.of(PlanTier.BASIC, MailText.DISCOVER_PLAN_BASIC, PlanTier.FAMILY, MailText.DISCOVER_PLAN_FAMILY,
      PlanTier.MAX, MailText.DISCOVER_PLAN_MAX);
  private static final Duration TEMPLATES_FOR = Duration.ofHours(1);

  private final ParentRepository parents;
  private final ChildRepository children;
  private final ChildSettingsRepository childSettings;
  private final ChildJournalRepository journals;
  private final ChildProgressRepository progress;
  private final MilestoneRepository milestones;
  private final QuickAccessRepository quickAccess;
  private final TaskQualityRepository quality;
  private final MailEntryRepository journal;
  private final BrevoLists lists;
  private final MailSender sender;
  private final MarketingService settings;
  private final EngagementService engagement;
  private final ProgrammeLetters programmes;
  private final EngagementPerks perks;
  private final PlanPerks planPerks;
  private final PlansService plans;
  private final Messages messages;
  private final SchemaService schema;
  private final TransactionTemplate tx;
  private final RandomGenerator random = RandomGenerator.getDefault();

  private volatile Set<String> pool;
  private volatile Instant poolAt;

  /** Whether the owner switched the programme on. */
  public boolean on() {
    schema.ensure();
    return Json.at(settings.setting(SETTING), Fields.ENABLED).asBoolean(false);
  }

  public boolean switchTo(boolean on) {
    ObjectNode value = Json.object().put(Fields.ENABLED, on);
    settings.setSetting(SETTING, value);
    return on;
  }

  /** The topics as Brevo has them now: every active template `DISCOVER-…`. */
  public Set<String> topics(boolean fresh, Instant now) {
    if (!fresh && pool != null && poolAt != null && now.isBefore(poolAt.plus(TEMPLATES_FOR))) return pool;
    Set<String> out = Discover.pool(Brevo.templates().stream()
        .map((one) -> new Programmes.Template(one.path(NAME).asText(null), one.path(ACTIVE).asBoolean(false))).toList());
    pool = out;
    poolAt = now;
    return out;
  }

  /** For tests: the templates are read anew. */
  public void forget() {
    pool = null;
    poolAt = null;
  }

  /** One pass; answers how many letters went. */
  public int pass(Instant now) {
    if (!Brevo.on() || !on()) return 0;
    Set<String> topics;
    Map<String, JsonNode> contacts;
    try {
      topics = topics(false, now);
      contacts = Brevo.contacts(lists.id(BrevoList.OFFERS));
    } catch (RuntimeException err) {
      log.error("[discover] Brevo out of reach, the letters wait: {}", err.getMessage());
      return 0;
    }
    if (topics.isEmpty()) return 0;
    Engagement.Programme programme = engagement.programme();
    Map<Integer, List<Instant>> others = new HashMap<>();
    Map<Integer, List<Instant>> tips = new HashMap<>();
    lettersSince(now.minus(Duration.ofDays(7)), others, tips);
    Map<Integer, PlanTier> tiers = perks.tiers();
    Map<PlanTier, PlanRights> rights = plans.all();
    int sent = 0;
    for (Parent parent : tx.execute((status) -> parents.findAll())) {
      if (sent >= PER_PASS) break;
      if (parent.getEmail() == null) continue;
      JsonNode contact = contacts.get(parent.getEmail().toLowerCase(Locale.ROOT));
      boolean offers = contact != null && !contact.path(BLOCKED).asBoolean(false);
      if (!Programmes.wanted(true, offers, parent.isConfirmed(), parent.isDisabled(), Engagement.consented(EngagementService.accountOf(parent, true)))) continue;
      try {
        PlanTier tier = tiers.getOrDefault(parent.getId(), PlanTier.FREE);
        Discover.Family family = familyOf(parent, contact, true, !Programmes.free(tier), programme, others.getOrDefault(parent.getId(), List.of()), tips.getOrDefault(parent.getId(), List.of()));
        Discover.Letter letter = Discover.decide(family, topics, now, random);
        if (letter == null) continue;
        send(parent, family, letter, tier, rights, now);
        sent++;
      } catch (RuntimeException err) {
        log.error("[discover] account {}: {}", parent.getId(), err.getMessage());
      }
    }
    return sent;
  }

  private void send(Parent parent, Discover.Family family, Discover.Letter letter, PlanTier tier, Map<PlanTier, PlanRights> rights, Instant now) {
    Lang lang = Digest.langOf(parent.getLang(), parent.getCountry());
    PlanTier note = Discover.planFor(letter.topic(), tier, rights);
    Map<String, String> variables = Map.of(
        ProgrammeLetters.BUTTON_URL, MailLinks.discover(letter.topic()),
        MailTemplate.MANAGE_URL, MailLinks.manage(parent.getId()),
        PLAN_NOTE, note == null ? "" : messages.text(NOTES.get(note).getKey(), lang),
        MailTemplate.LANG, lang.wire());
    sender.sendWithOwnSubject(MailKind.DISCOVER, parent.getEmail(), letter.template(), variables, letter.template(),
        MailOutbox.oneClickHeaders(MailLinks.oneClick(parent.getId(), MailKind.DISCOVER)));
    Set<String> got = new LinkedHashSet<>(family.discoverSent());
    got.add(letter.topic());
    Map<String, Object> keep = new LinkedHashMap<>();
    keep.put(BrevoAttribute.DISCOVER_SENT.name(), Programmes.keep(got));
    keep.put(BrevoAttribute.DISCOVER_AT.name(), now.toString());
    try {
      Brevo.saveContact(parent.getEmail(), keep, List.of(), List.of());
    } catch (RuntimeException err) {
      // The letter went; without this mark the family could get the same topic again, so the owner must see it.
      log.error("[discover] account {}: {} went, but Brevo did not keep it: {}", parent.getId(), letter.template(), err.getMessage());
    }
  }

  /** When the letters of `OTHERS` / `TIPS` went to each account since `since` (our journal). */
  private void lettersSince(Instant since, Map<Integer, List<Instant>> others, Map<Integer, List<Instant>> tips) {
    List<String> kinds = OTHERS.stream().map(MailKind::wire).toList();
    for (Object[] row : tx.execute((status) -> journal.sentSince(kinds, since))) {
      Integer parentId = (Integer) row[0];
      Instant at = (Instant) row[2];
      others.computeIfAbsent(parentId, (key) -> new ArrayList<>()).add(at);
      if (TIPS.stream().anyMatch((kind) -> kind.wire().equals(row[1]))) tips.computeIfAbsent(parentId, (key) -> new ArrayList<>()).add(at);
    }
  }

  /**
   * What the rules know of the family now (also the timeline of letters, `MailTimelineService`); nothing is written.
   * `paid` — it is on a paid plan: no topic about a galaxy (`Discover.Family.paid`).
   */
  Discover.Family familyOf(Parent parent, JsonNode contact, boolean wanted, boolean paid, Engagement.Programme programme, List<Instant> others, List<Instant> tips) {
    Engagement.Account account = EngagementService.accountOf(parent, true);
    JsonNode attrs = contact == null ? Json.object() : contact.path(ATTRIBUTES);
    boolean inEngagement = contact != null && programmes.engagementTime(contact, account, programme) != null;
    Instant began = null;
    if (Engagement.blocked(programme, account) == null) {
      began = Engagement.began(account);
      if (programme.since() != null && (began == null || programme.since().isAfter(began))) began = programme.since();
    }
    return new Discover.Family(wanted, paid, account.zone(), programmes.lastPlayOf(parent.getId()),
        instant(text(attrs, BrevoAttribute.DISCOVER_AT)), Programmes.topics(text(attrs, BrevoAttribute.DISCOVER_SENT)),
        Programmes.topics(text(attrs, BrevoAttribute.RETURN_PROGRAM_SENT)), inEngagement, began, others, tips,
        Discover.untried(usageOf(parent)));
  }

  /** When each kind of other letter went to one account in the last week (the timeline asks for one account). */
  List<List<Instant>> lettersOf(int parentId, Instant now) {
    Map<Integer, List<Instant>> others = new HashMap<>();
    Map<Integer, List<Instant>> tips = new HashMap<>();
    lettersSince(now.minus(Duration.ofDays(7)), others, tips);
    return List.of(others.getOrDefault(parentId, List.of()), tips.getOrDefault(parentId, List.of()));
  }

  /** What the family has used: its children, their goals, settings, journal, games, the quick access and its plan. */
  Discover.Usage usageOf(Parent parent) {
    return tx.execute((status) -> {
      List<Child> kids = children.findByParentIdOrderBySortIndexAscCreatedAtAsc(parent.getId());
      List<String> ids = kids.stream().map(Child::getId).toList();
      boolean limits = false;
      boolean companion = false;
      boolean voice = false;
      boolean weather = false;
      Set<String> galaxies = new HashSet<>();
      for (Child kid : kids) {
        ChildSettings one = childSettings.findById(kid.getId()).orElse(null);
        if (one != null) {
          limits |= one.getSessionDurationMin() != Defaults.SESSION_MINUTES || one.getCooldownMin() != Defaults.COOLDOWN_MINUTES
              || one.getMaxDailyMin() != Defaults.MAX_DAILY_MINUTES;
          companion |= !Defaults.COMPANION_SPEED.equals(one.getCompanionSpeed()) || !Defaults.GAME_MODE.equals(one.getGameMode());
          voice |= one.getVoice() != null && one.getVoice().isObject() && !one.getVoice().isEmpty();
        }
        ChildJournal notes = journals.findById(kid.getId()).orElse(null);
        weather |= notes != null && notes.getJournals() != null && notes.getJournals().path(WEATHER).isObject() && !notes.getJournals().path(WEATHER).isEmpty();
        for (TaskQuality row : quality.since(kid.getId(), ALL_WEEKS)) galaxies.add(galaxyOf(row.getId().gameId()));
      }
      if (!ids.isEmpty()) for (ChildProgress row : progress.findOf(ids)) galaxies.add(galaxyOf(row.getId().moduleId()));
      boolean goal = !ids.isEmpty() && !milestones.findOf(ids).isEmpty();
      boolean quick = quickAccess.existsByParentIdAndAudienceAndChoice(parent.getId(), QuickAudience.KID.wire(), QuickChoice.ADDED.wire());
      boolean theme = kids.stream().anyMatch((kid) -> kid.getThemeId() != null);
      return new Discover.Usage(goal, kids.size(), limits, weather, quick, theme, planPerks.progress(parent.getId()), companion, voice, galaxies);
    });
  }

  private static String galaxyOf(String gameId) {
    int cut = gameId == null ? -1 : gameId.indexOf(GAME_MARK);
    return cut < 0 ? gameId : gameId.substring(0, cut);
  }

  private static String text(JsonNode attrs, BrevoAttribute name) {
    JsonNode value = attrs.get(name.name());
    return value == null || value.isNull() || value.asText().isBlank() ? null : value.asText();
  }

  private static Instant instant(String value) {
    try {
      return value == null ? null : Instant.parse(value);
    } catch (DateTimeParseException err) {
      return null;
    }
  }
}
