package com.pulsarkids.api.mail.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.pulsarkids.api.core.brevo.Brevo;
import com.pulsarkids.api.core.perks.EngagementPerks;
import com.pulsarkids.api.core.content.GameIndex;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.core.plans.PlanRights;
import com.pulsarkids.api.common.time.Weeks;
import com.pulsarkids.api.data.child.Child;
import com.pulsarkids.api.data.child.ChildFact;
import com.pulsarkids.api.data.child.ChildProgress;
import com.pulsarkids.api.data.account.Parent;
import com.pulsarkids.api.data.speech.TaskQuality;
import com.pulsarkids.api.data.child.ChildFactRepository;
import com.pulsarkids.api.data.child.ChildProgressRepository;
import com.pulsarkids.api.data.child.ChildRepository;
import com.pulsarkids.api.data.account.ParentRepository;
import com.pulsarkids.api.data.speech.TaskQualityRepository;
import com.pulsarkids.api.mail.core.Digest;
import com.pulsarkids.api.mail.core.Engagement;
import com.pulsarkids.api.mail.core.MailLinks;
import com.pulsarkids.api.mail.core.Programmes;
import com.pulsarkids.api.mail.core.Rhythm;
import com.pulsarkids.api.mail.data.MailEntryRepository;
import com.pulsarkids.api.mail.model.BrevoAttribute;
import com.pulsarkids.api.mail.model.BrevoList;
import com.pulsarkids.api.mail.model.MailKind;
import com.pulsarkids.api.mail.model.MailTemplate;
import com.pulsarkids.api.mail.model.RhythmStage;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.model.Lang;
import com.pulsarkids.api.model.plans.PlanTier;
import com.pulsarkids.api.service.i18n.Messages;
import com.pulsarkids.api.service.marketing.MarketingService;
import com.pulsarkids.api.service.plans.PlansService;
import com.pulsarkids.api.service.schema.SchemaService;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.format.DateTimeParseException;
import java.util.ArrayList;
import java.util.EnumMap;
import java.util.EnumSet;
import java.util.HashMap;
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
 * PLAN_RHYTHM (docs/specs/features/plan-rhythm-programme.feature, rules in `mail/core/Rhythm`): a pass every ten
 * minutes (`asyncjobs/MailJobs`) sends families on a paid plan one letter about a game their children have not played,
 * its first line and subject by how they play now (`RhythmStage`). The games are the templates `PLAN_RHYTHM-…` active
 * in Brevo; the days with play and what went live only on the contact (`PLAY_DAY_LIST`, `PLAN_RHYTHM_SENT`,
 * `PLAN_RHYTHM_STAGES`). Off until the owner switches it on (row `plan_rhythm` of `wk_settings`).
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class RhythmLetters {
  public static final String SETTING = "plan_rhythm";
  static final int PER_PASS = 25;
  static final String HOOK = "HOOK";
  static final String SUBJECT_HOOK = "SUBJECT_HOOK";
  private static final String ATTRIBUTES = "attributes";
  private static final String BLOCKED = "emailBlacklisted";
  private static final String NAME = "name";
  private static final String ACTIVE = "isActive";
  private static final String ALL_WEEKS = "";
  private static final Duration TEMPLATES_FOR = Duration.ofHours(1);
  /** Letters that keep PLAN_RHYTHM `Discover.GAP` away, as DISCOVER counts them. */
  private static final Set<MailKind> OTHERS = EnumSet.of(MailKind.START_PROGRAM, MailKind.RETURN_PROGRAM, MailKind.DISCOVER, MailKind.PLAN_RHYTHM,
      MailKind.OFFERS, MailKind.MARKETING, MailKind.PLAN_WELCOME, MailKind.LOCKED_GAMES, MailKind.DEMO, MailKind.ENGAGEMENT_0, MailKind.ENGAGEMENT_1,
      MailKind.ENGAGEMENT_3, MailKind.ENGAGEMENT_7, MailKind.ENGAGEMENT_14);
  private static final Set<MailKind> TIPS = EnumSet.of(MailKind.START_PROGRAM, MailKind.RETURN_PROGRAM, MailKind.DISCOVER, MailKind.PLAN_RHYTHM,
      MailKind.OFFERS, MailKind.MARKETING, MailKind.ENGAGEMENT_0, MailKind.ENGAGEMENT_1, MailKind.ENGAGEMENT_3, MailKind.ENGAGEMENT_7, MailKind.ENGAGEMENT_14);

  private final ParentRepository parents;
  private final ChildRepository children;
  private final ChildFactRepository facts;
  private final ChildProgressRepository progress;
  private final TaskQualityRepository quality;
  private final MailEntryRepository journal;
  private final BrevoLists lists;
  private final MailSender sender;
  private final MarketingService settings;
  private final ProgrammeLetters programmes;
  private final EngagementPerks perks;
  private final PlansService plans;
  private final Messages messages;
  private final SchemaService schema;
  private final TransactionTemplate tx;
  private final RandomGenerator random = RandomGenerator.getDefault();

  private volatile Set<String> pool;
  private volatile Instant poolAt;

  public boolean on() {
    schema.ensure();
    return Json.at(settings.setting(SETTING), Fields.ENABLED).asBoolean(false);
  }

  public boolean switchTo(boolean on) {
    ObjectNode value = Json.object().put(Fields.ENABLED, on);
    settings.setSetting(SETTING, value);
    return on;
  }

  /** The games as Brevo has them now: every active template `PLAN_RHYTHM-…`. */
  public Set<String> topics(boolean fresh, Instant now) {
    if (!fresh && pool != null && poolAt != null && now.isBefore(poolAt.plus(TEMPLATES_FOR))) return pool;
    Set<String> out = Rhythm.pool(Brevo.templates().stream()
        .map((one) -> new Programmes.Template(one.path(NAME).asText(null), one.path(ACTIVE).asBoolean(false))).toList());
    pool = out;
    poolAt = now;
    return out;
  }

  public void forget() {
    pool = null;
    poolAt = null;
  }

  /** One pass; answers how many letters went. */
  public int pass(Instant now) {
    if (!Brevo.on() || !on()) return 0;
    Set<String> games;
    Map<String, JsonNode> contacts;
    try {
      games = topics(false, now);
      contacts = Brevo.contacts(lists.id(BrevoList.OFFERS));
    } catch (RuntimeException err) {
      log.error("[rhythm] Brevo out of reach, the letters wait: {}", err.getMessage());
      return 0;
    }
    Map<Integer, PlanTier> tiers = perks.tiers();
    if (tiers.isEmpty()) return 0;
    Map<Integer, Instant> renewals = perks.renewals();
    Map<PlanTier, PlanRights> rights = plans.all();
    Map<Integer, List<Instant>> others = new HashMap<>();
    Map<Integer, List<Instant>> tips = new HashMap<>();
    lettersSince(now.minus(Duration.ofDays(7)), others, tips);
    int sent = 0;
    for (Parent parent : tx.execute((status) -> parents.findAll())) {
      if (sent >= PER_PASS) break;
      PlanTier tier = tiers.get(parent.getId());
      if (parent.getEmail() == null || Programmes.free(tier)) continue;
      JsonNode contact = contacts.get(parent.getEmail().toLowerCase(Locale.ROOT));
      boolean offers = contact != null && !contact.path(BLOCKED).asBoolean(false);
      if (!Programmes.wanted(true, offers, parent.isConfirmed(), parent.isDisabled(), Engagement.consented(EngagementService.accountOf(parent, true)))) continue;
      try {
        Rhythm.Family family = familyOf(parent, contact, true, renewals.get(parent.getId()), rights.get(tier),
            others.getOrDefault(parent.getId(), List.of()), tips.getOrDefault(parent.getId(), List.of()), now, true);
        Rhythm.Letter letter = Rhythm.decide(family, games, now, random);
        if (letter == null) continue;
        send(parent, contact, letter, now);
        sent++;
      } catch (RuntimeException err) {
        log.error("[rhythm] account {}: {}", parent.getId(), err.getMessage());
      }
    }
    return sent;
  }

  private void send(Parent parent, JsonNode contact, Rhythm.Letter letter, Instant now) {
    Lang lang = Digest.langOf(parent.getLang(), parent.getCountry());
    int variant = 1 + random.nextInt(RhythmStage.VARIANTS);
    Map<String, String> variables = Map.of(
        ProgrammeLetters.BUTTON_URL, MailLinks.rhythm(letter.stage(), letter.slug()),
        MailTemplate.MANAGE_URL, MailLinks.manage(parent.getId()),
        HOOK, messages.text(letter.stage().hookKey(variant), lang),
        SUBJECT_HOOK, messages.text(letter.stage().subjectKey(variant), lang),
        MailTemplate.LANG, lang.wire());
    sender.sendWithOwnSubject(MailKind.PLAN_RHYTHM, parent.getEmail(), letter.template(), variables, letter.template(),
        MailOutbox.oneClickHeaders(MailLinks.oneClick(parent.getId(), MailKind.PLAN_RHYTHM)));
    JsonNode attrs = contact.path(ATTRIBUTES);
    Map<String, String> told = Rhythm.pairs(text(attrs, BrevoAttribute.PLAN_RHYTHM_SENT));
    told.put(letter.slug(), now.atZone(EngagementService.accountOf(parent, true).zone()).toLocalDate().toString());
    Map<String, String> stages = Rhythm.pairs(text(attrs, BrevoAttribute.PLAN_RHYTHM_STAGES));
    stages.put(letter.stage().wire(), now.toString());
    Map<String, Object> keep = new LinkedHashMap<>();
    keep.put(BrevoAttribute.PLAN_RHYTHM_SENT.name(), Rhythm.keepPairs(told));
    keep.put(BrevoAttribute.PLAN_RHYTHM_STAGES.name(), Rhythm.keepPairs(stages));
    try {
      Brevo.saveContact(parent.getEmail(), keep, List.of(), List.of());
    } catch (RuntimeException err) {
      // The letter went; without this mark the family could get the same game again, so the owner must see it.
      log.error("[rhythm] account {}: {} went, but Brevo did not keep it: {}", parent.getId(), letter.template(), err.getMessage());
    }
  }

  /**
   * What the rules know of the family now. `count` — keep the days with play on the contact (the pass; the timeline
   * of letters only reads). `rights` — its plan's (null — every game counts as open).
   */
  Rhythm.Family familyOf(Parent parent, JsonNode contact, boolean wanted, Instant renewal, PlanRights rights,
      List<Instant> others, List<Instant> tips, Instant now, boolean count) {
    Engagement.Account account = EngagementService.accountOf(parent, true);
    ZoneId zone = account.zone();
    LocalDate today = now.atZone(zone).toLocalDate();
    JsonNode attrs = contact == null ? Json.object() : contact.path(ATTRIBUTES);
    Instant lastPlay = programmes.lastPlayOf(parent.getId());
    String keptText = text(attrs, BrevoAttribute.PLAY_DAY_LIST);
    Set<LocalDate> seen = new LinkedHashSet<>(toldDays(parent.getId(), zone));
    if (lastPlay != null) seen.add(lastPlay.atZone(zone).toLocalDate());
    Set<LocalDate> days = Rhythm.keepDays(Rhythm.days(keptText), seen, today);
    String daysText = Rhythm.keepDaysText(days);
    if (count && contact != null && !daysText.equals(keptText == null ? "" : keptText)) {
      Brevo.saveContact(parent.getEmail(), Map.of(BrevoAttribute.PLAY_DAY_LIST.name(), daysText), List.of(), List.of());
    }
    Map<RhythmStage, Instant> stages = new EnumMap<>(RhythmStage.class);
    Rhythm.pairs(text(attrs, BrevoAttribute.PLAN_RHYTHM_STAGES)).forEach((key, value) -> {
      RhythmStage stage = com.pulsarkids.api.model.Wire.of(RhythmStage.class, key);
      Instant at = instant(value);
      if (stage != null && at != null) stages.put(stage, at);
    });
    Map<String, LocalDate> told = new HashMap<>();
    Rhythm.pairs(text(attrs, BrevoAttribute.PLAN_RHYTHM_SENT)).forEach((key, value) -> {
      LocalDate day = day(value);
      if (day != null) told.put(key, day);
    });
    Set<String> open = null;
    if (rights != null) {
      open = new LinkedHashSet<>();
      for (String game : GameIndex.ids()) if (rights.open(game)) open.add(game);
    }
    return new Rhythm.Family(wanted, zone, account.createdAt(), lastPlay, days, renewal, stages, told, playedGames(parent.getId(), today), open, others, tips);
  }

  /** The days a fact was told to a child (`wk_child_facts`): days with play our database proves. */
  private Set<LocalDate> toldDays(Integer parentId, ZoneId zone) {
    return tx.execute((status) -> {
      List<String> ids = children.findByParentIdOrderBySortIndexAscCreatedAtAsc(parentId).stream().map(Child::getId).toList();
      Set<LocalDate> out = new LinkedHashSet<>();
      if (!ids.isEmpty()) for (ChildFact fact : facts.of(ids)) if (fact.getToldAt() != null) out.add(fact.getToldAt().atZone(zone).toLocalDate());
      return out;
    });
  }

  /** The last day each game was played (`<galaxy>:<game>`): the end of its last week with tasks; a step without tasks — today. */
  private Map<String, LocalDate> playedGames(Integer parentId, LocalDate today) {
    return tx.execute((status) -> {
      Map<String, LocalDate> out = new HashMap<>();
      List<String> ids = children.findByParentIdOrderBySortIndexAscCreatedAtAsc(parentId).stream().map(Child::getId).toList();
      for (String id : ids) {
        for (TaskQuality row : quality.since(id, ALL_WEEKS)) {
          LocalDate day = Weeks.lastDay(row.getId().weekKey());
          if (day == null || day.isAfter(today)) day = today;
          out.merge(row.getId().gameId(), day, (a, b) -> a.isAfter(b) ? a : b);
        }
      }
      if (!ids.isEmpty()) for (ChildProgress row : progress.findOf(ids)) out.putIfAbsent(row.getId().moduleId(), today);
      return out;
    });
  }

  private void lettersSince(Instant since, Map<Integer, List<Instant>> others, Map<Integer, List<Instant>> tips) {
    List<String> kinds = OTHERS.stream().map(MailKind::wire).toList();
    for (Object[] row : tx.execute((status) -> journal.sentSince(kinds, since))) {
      Integer parentId = (Integer) row[0];
      Instant at = (Instant) row[2];
      others.computeIfAbsent(parentId, (key) -> new ArrayList<>()).add(at);
      if (TIPS.stream().anyMatch((kind) -> kind.wire().equals(row[1]))) tips.computeIfAbsent(parentId, (key) -> new ArrayList<>()).add(at);
    }
  }

  /** The other letters of one account's last week (the timeline asks for one account): all, and those that count as tips. */
  List<List<Instant>> lettersOf(int parentId, Instant now) {
    Map<Integer, List<Instant>> others = new HashMap<>();
    Map<Integer, List<Instant>> tips = new HashMap<>();
    lettersSince(now.minus(Duration.ofDays(7)), others, tips);
    return List.of(others.getOrDefault(parentId, List.of()), tips.getOrDefault(parentId, List.of()));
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

  private static LocalDate day(String value) {
    try {
      return value == null ? null : LocalDate.parse(value);
    } catch (DateTimeParseException err) {
      return null;
    }
  }
}
