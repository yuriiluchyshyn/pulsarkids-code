package com.pulsarkids.api.mail.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.pulsarkids.api.core.EngagementPerks;
import com.pulsarkids.api.core.Json;
import com.pulsarkids.api.core.Plural;
import com.pulsarkids.api.data.entity.Child;
import com.pulsarkids.api.data.entity.ChildStats;
import com.pulsarkids.api.data.entity.Parent;
import com.pulsarkids.api.data.repo.ChildRepository;
import com.pulsarkids.api.data.repo.ChildStatsRepository;
import com.pulsarkids.api.data.repo.ParentRepository;
import com.pulsarkids.api.mail.MailFields;
import com.pulsarkids.api.mail.core.Digest;
import com.pulsarkids.api.mail.core.Engagement;
import com.pulsarkids.api.mail.core.MailHtml;
import com.pulsarkids.api.mail.core.MailLinks;
import com.pulsarkids.api.mail.data.MailEntry;
import com.pulsarkids.api.mail.data.MailEntryRepository;
import com.pulsarkids.api.mail.model.EngagementAction;
import com.pulsarkids.api.mail.model.EngagementBlock;
import com.pulsarkids.api.mail.model.EngagementStep;
import com.pulsarkids.api.mail.model.MailDirection;
import com.pulsarkids.api.mail.model.MailStatus;
import com.pulsarkids.api.mail.model.MailText;
import com.pulsarkids.api.model.ApiError;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.model.HttpError;
import com.pulsarkids.api.model.Lang;
import com.pulsarkids.api.service.MarketingService;
import com.pulsarkids.api.service.Messages;
import com.pulsarkids.api.service.SchemaService;
import java.time.Instant;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;

/**
 * The engagement programme (docs/specs/features/engagement-letters.feature): four evening letters to a family on the free
 * plan. When and to whom — `mail/core/Engagement`; what went — the journal (`wk_mail_log`); the switch for everyone — the
 * row `engagement` of `wk_settings`; plans, numbers and personal codes — `core/EngagementPerks`. Resend sends each letter
 * from its template, at once.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class EngagementService {
  public static final String SETTING = "engagement";
  private static final String SINCE = "since";
  private static final String DAY = "d MMMM";
  private static final List<String> KINDS = Arrays.stream(EngagementStep.values()).map((step) -> step.getKind().wire()).toList();

  private final ParentRepository parents;
  private final ChildRepository children;
  private final ChildStatsRepository stats;
  private final MailEntryRepository journal;
  private final MailSender sender;
  private final Messages messages;
  private final SchemaService schema;
  private final MarketingService settings;
  private final EngagementPerks perks;
  private final TransactionTemplate tx;
  /** Letters that went though the journal could not record them: they are not sent twice. */
  private final Set<String> unrecorded = ConcurrentHashMap.newKeySet();

  /** The programme as the owner set it; off until they switch it on. */
  public Engagement.Programme programme() {
    schema.ensure();
    JsonNode kept = settings.setting(SETTING);
    String since = Json.text(Json.at(kept, SINCE));
    return new Engagement.Programme(Json.at(kept, Fields.ENABLED).asBoolean(false), since == null ? null : Instant.parse(since));
  }

  /** On or off for everyone; `now` — when it was switched on. */
  public Engagement.Programme switchTo(boolean on, Instant now) {
    Engagement.Programme was = programme();
    if (was.on() == on) return was;
    Instant since = on ? now : was.since();
    ObjectNode value = Json.object().put(Fields.ENABLED, on);
    if (since != null) value.put(SINCE, since.toString());
    settings.setSetting(SETTING, value);
    return new Engagement.Programme(on, since);
  }

  static Engagement.Account accountOf(Parent parent) {
    return new Engagement.Account(parent.getCreatedAt(), parent.getCountry(), Engagement.zoneOf(parent.getTimeZone(), parent.getCountry()),
        parent.isOfferEmails(), parent.isDisabled(), parent.getOfferConsentAt(), parent.getFunnelStartedAt(), parent.getFunnelStoppedAt());
  }

  private List<Engagement.Sent> sentOf(int parentId) {
    return journal.findByParentIdAndKindInOrderByCreatedAtAsc(parentId, KINDS).stream()
        .map((entry) -> new Engagement.Sent(EngagementStep.of(entry.getKind()), entry.getCreatedAt(), MailStatus.SENT.wire().equals(entry.getStatus())))
        .toList();
  }

  /** The state of an account: why nothing goes, or what is planned. */
  private record State(Engagement.Account account, EngagementBlock block, List<Engagement.Planned> planned) {}

  private State stateOf(Engagement.Programme programme, Parent parent, Instant now) {
    Engagement.Account account = accountOf(parent);
    List<Engagement.Sent> sent = sentOf(parent.getId());
    List<Engagement.Planned> planned = Engagement.plan(programme, account, sent, now);
    EngagementBlock block = Engagement.blocked(programme, account);
    if (block == null && planned.isEmpty()) block = EngagementBlock.DONE;
    if (block == null && !perks.free(parent.getId())) block = EngagementBlock.PAID_PLAN;
    if (block == null && Engagement.givenUp(account, sent, planned.get(0).step())) block = EngagementBlock.FAILED;
    return new State(account, block, block == null ? planned : List.of());
  }

  /** One pass of the scheduler; answers how many letters went. */
  public synchronized int pass(Instant now) {
    Engagement.Programme programme = programme();
    if (!programme.on()) return 0;
    int sent = 0;
    for (Parent parent : tx.execute((status) -> parents.findAll())) {
      try {
        // Cheap first: the evening, the switches — the plan is asked of Stripe only for a letter that would go now.
        if (!Engagement.evening(now, accountOf(parent).zone()) || Engagement.blocked(programme, accountOf(parent)) != null) continue;
        State state = stateOf(programme, parent, now);
        if (state.block() != null || !Engagement.due(state.planned().get(0), now, state.account().zone())) continue;
        if (send(parent, state.planned().get(0).step(), now)) sent++;
      } catch (RuntimeException err) {
        log.error("[engagement] account {}: {}", parent.getId(), err.getMessage());
      }
    }
    return sent;
  }

  /** Whether a letter of the programme goes (or went) to the account this evening: the other letters wait for the next one. */
  public boolean thisEvening(Parent parent, Instant now) {
    Engagement.Programme programme = programme();
    if (!programme.on() || Engagement.blocked(programme, accountOf(parent)) != null) return false;
    ZoneId zone = accountOf(parent).zone();
    var today = now.atZone(zone).toLocalDate();
    if (sentOf(parent.getId()).stream().anyMatch((one) -> one.ok() && one.at().atZone(zone).toLocalDate().equals(today))) return true;
    State state = stateOf(programme, parent, now);
    return state.block() == null && state.planned().get(0).at().atZone(zone).toLocalDate().equals(today);
  }

  // ---------------------------------------------------------------------------
  // The letter
  // ---------------------------------------------------------------------------

  /** The variables of the letters' templates; each template takes only its own (`pulsar-kids-mail-templates/resend/templates.json`). */
  private static final String TITLE = "TITLE";
  private static final String INTRO = "INTRO";
  private static final String PLAN = "PLAN";
  private static final String CHILDREN = "CHILDREN";
  private static final String GAMES = "GAMES";
  private static final String CODE_LABEL = "CODE_LABEL";
  private static final String CODE = "CODE";
  private static final String CODE_LINE = "CODE_LINE";
  private static final String CODE_NOTE = "CODE_NOTE";
  private static final String OFFER_BADGE = "OFFER_BADGE";
  private static final String OFFER = "OFFER";
  private static final String BUTTON = "BUTTON";
  private static final String BUTTON_URL = "BUTTON_URL";
  private static final String MANAGE_URL = "MANAGE_URL";
  private static final String BADGE_JOIN = " · ";

  /** A letter: its subject, the words for its template (in the template's order) and the address of its button. */
  private record Made(String subject, Map<String, String> words, String url, String cancel) {
    /** The letter's text twin, kept in the journal. */
    String text() {
      List<String> parts = new ArrayList<>();
      words.forEach((name, value) -> {
        if (!value.isEmpty() && !TITLE.equals(name) && !BUTTON.equals(name)) parts.add(value);
      });
      parts.add(cancel);
      return String.join("\n\n", parts);
    }
  }

  /** The template of a step's letter in Resend, without its language (`pulsar-kids-mail-templates/resend/<name>.<lang>.html`). */
  private static String templateOf(EngagementStep step) {
    return switch (step) {
      case DAY_0 -> "engagement-day-zero-";
      case DAY_1 -> "engagement-day-one-";
      case DAY_3 -> "engagement-day-three-";
      case DAY_7 -> "engagement-day-seven-";
    };
  }

  private boolean send(Parent parent, EngagementStep step, Instant now) {
    String once = parent.getId() + ":" + step + ":" + parent.getFunnelStartedAt();
    if (unrecorded.contains(once)) return false;
    Lang lang = Digest.langOf(parent.getLang(), parent.getCountry());
    Made made = compose(parent, step, lang, now);
    if (made == null) return false;
    Map<String, String> variables = new LinkedHashMap<>();
    made.words().forEach((name, value) -> variables.put(name, MailHtml.escape(value)));
    variables.put(BUTTON_URL, made.url());
    variables.put(MANAGE_URL, MailLinks.manage(parent.getId()));
    sender.sendTemplate(step.getKind(), parent.getEmail(), templateOf(step) + lang.wire(), variables, made.subject(), made.text(),
        MailOutbox.oneClickHeaders(MailLinks.oneClick(parent.getId(), com.pulsarkids.api.mail.model.MailKind.OFFERS)), null);
    if (sentOf(parent.getId()).stream().noneMatch((one) -> one.ok() && one.step() == step)) unrecorded.add(once);
    return true;
  }

  private String say(MailText text, Lang lang, Object... holes) {
    return messages.text(text.getKey(), lang, Arrays.stream(holes).map(String::valueOf).toArray());
  }

  /** A text with a number in it, in the form the number asks for. */
  private String count(MailText text, Lang lang, int n) {
    return messages.text(Plural.key(text.getKey(), lang, n), lang, String.valueOf(n));
  }

  private static String day(Instant until, ZoneId zone, Lang lang) {
    return DateTimeFormatter.ofPattern(DAY, lang.locale()).format(until.minusSeconds(1).atZone(zone));
  }

  private int tasksOf(int parentId) {
    List<String> ids = children.findByParentIdOrderBySortIndexAscCreatedAtAsc(parentId).stream().map(Child::getId).toList();
    return stats.findAllById(ids).stream().mapToInt(ChildStats::getTasksCompleted).sum();
  }

  /** The offer of every letter: its badge and its words — the trial, then the first month or the campaign. */
  private record Offer(String badge, String text) {}

  private Offer offerOf(EngagementPerks.Facts facts, boolean campaign, Lang lang) {
    List<String> badge = new ArrayList<>();
    List<String> text = new ArrayList<>();
    if (facts.trialDays() > 0) {
      badge.add(count(MailText.ENGAGEMENT_BADGE_TRIAL, lang, facts.trialDays()));
      text.add(count(MailText.ENGAGEMENT_OFFER_TRIAL, lang, facts.trialDays()));
    }
    if (campaign) {
      badge.add(say(MailText.ENGAGEMENT_BADGE_CAMPAIGN, lang));
      text.add(say(MailText.ENGAGEMENT_CAMPAIGN, lang));
    } else if (facts.monthPercent() > 0) {
      badge.add(say(MailText.ENGAGEMENT_BADGE_MONTH, lang, facts.monthPercent()));
      text.add(say(MailText.ENGAGEMENT_MONTH, lang, facts.monthPercent()));
    }
    if (badge.isEmpty()) badge.add(say(MailText.ENGAGEMENT_BADGE_PLAN, lang));
    return new Offer(String.join(BADGE_JOIN, badge), String.join(" ", text));
  }

  /** Null — the plans or the code could not be had now: the next pass tries again. */
  private Made compose(Parent parent, EngagementStep step, Lang lang, Instant now) {
    EngagementPerks.Facts facts = perks.facts(lang, parent.getCountry());
    if (facts == null) return null;
    ZoneId zone = accountOf(parent).zone();
    boolean campaign = perks.campaign();
    EngagementPerks.Code code = null;
    if (step == EngagementStep.DAY_1 && !campaign) {
      code = perks.code(parent.getId(), lang, Engagement.codeUntil(now, zone));
      if (code == null) return null;
    }
    if (step == EngagementStep.DAY_3 && !campaign) {
      code = perks.lastCode(parent.getId());
      if (code != null && !code.active()) code = null;
    }
    Offer offer = offerOf(facts, campaign, lang);
    String until = code == null || code.until() == null ? "" : day(code.until(), zone, lang);
    String url = MailLinks.family(step.wire(), code == null ? null : code.code(), facts.children());
    String button = say(code != null ? MailText.ENGAGEMENT_BUTTON_CODE : step == EngagementStep.DAY_0 ? MailText.ENGAGEMENT_BUTTON_TRY : MailText.ENGAGEMENT_BUTTON, lang);
    String cancel = say(MailText.ENGAGEMENT_CANCEL, lang);
    String childrenRow = count(MailText.ENGAGEMENT_CHILDREN, lang, facts.children());
    String gamesRow = count(MailText.ENGAGEMENT_GAMES, lang, facts.games());
    Map<String, String> words = new LinkedHashMap<>();
    String subject;
    switch (step) {
      case DAY_0 -> {
        subject = say(MailText.ENGAGEMENT_0_SUBJECT, lang);
        words.put(TITLE, subject);
        words.put(INTRO, progressOf(parent, lang));
        words.put(PLAN, say(MailText.ENGAGEMENT_0_PLAN, lang, facts.freeMinutes(), count(MailText.ENGAGEMENT_FREE_GAMES, lang, facts.freeGames())));
        words.put(CHILDREN, childrenRow);
        words.put(GAMES, gamesRow);
        words.put(OFFER_BADGE, offer.badge());
        words.put(OFFER, offer.text());
      }
      case DAY_1 -> {
        subject = say(code == null ? MailText.ENGAGEMENT_1_SUBJECT_CAMPAIGN : MailText.ENGAGEMENT_1_SUBJECT, lang);
        words.put(TITLE, code == null ? subject : say(MailText.ENGAGEMENT_1_TITLE, lang));
        if (code == null) {
          words.put(CODE_LABEL, say(MailText.ENGAGEMENT_CAMPAIGN_LABEL, lang));
          words.put(CODE, say(MailText.ENGAGEMENT_CAMPAIGN_BIG, lang));
          words.put(CODE_LINE, say(MailText.ENGAGEMENT_CAMPAIGN_LINE, lang));
          words.put(CODE_NOTE, say(MailText.ENGAGEMENT_CAMPAIGN_NOTE, lang));
        } else {
          words.put(CODE_LABEL, say(MailText.ENGAGEMENT_CODE_LABEL, lang));
          words.put(CODE, code.code());
          words.put(CODE_LINE, say(MailText.ENGAGEMENT_CODE_LINE, lang, until));
          words.put(CODE_NOTE, say(MailText.ENGAGEMENT_CODE_NOTE, lang));
        }
        words.put(CHILDREN, childrenRow);
        words.put(GAMES, gamesRow);
        if (code == null) {
          words.put(OFFER_BADGE, offer.badge());
          words.put(OFFER, offer.text());
        } else {
          // The code is for the year; the month keeps its own discount, said beside it.
          words.put(OFFER_BADGE, say(MailText.ENGAGEMENT_BADGE_CODE, lang));
          List<String> monthly = new ArrayList<>();
          if (facts.monthPercent() > 0) monthly.add(say(MailText.ENGAGEMENT_MONTHLY, lang) + " " + say(MailText.ENGAGEMENT_MONTH, lang, facts.monthPercent()));
          if (facts.trialDays() > 0) monthly.add(count(MailText.ENGAGEMENT_OFFER_TRIAL, lang, facts.trialDays()));
          words.put(OFFER, String.join(" ", monthly));
        }
      }
      case DAY_3 -> {
        subject = say(MailText.ENGAGEMENT_3_SUBJECT, lang);
        words.put(TITLE, subject);
        words.put(OFFER_BADGE, code == null ? offer.badge() : say(MailText.ENGAGEMENT_BADGE_REMINDER, lang, code.code()));
        words.put(OFFER, code == null ? offer.text() : say(MailText.ENGAGEMENT_CODE_REMINDER, lang, code.code(), until));
      }
      case DAY_7 -> {
        subject = say(MailText.ENGAGEMENT_7_SUBJECT, lang);
        words.put(TITLE, say(MailText.ENGAGEMENT_7_TITLE, lang));
        words.put(INTRO, progressOf(parent, lang));
        words.put(PLAN, say(MailText.ENGAGEMENT_7_PLAN, lang, facts.freeMinutes()));
        words.put(CHILDREN, childrenRow);
        words.put(OFFER_BADGE, offer.badge());
        words.put(OFFER, offer.text());
      }
      default -> throw new IllegalStateException(step.name());
    }
    words.put(BUTTON, button);
    return new Made(subject, words, url, cancel);
  }

  private String progressOf(Parent parent, Lang lang) {
    int tasks = tasksOf(parent.getId());
    return tasks > 0 ? say(MailText.ENGAGEMENT_PROGRESS, lang, tasks) : say(MailText.ENGAGEMENT_NO_PROGRESS, lang);
  }

  // ---------------------------------------------------------------------------
  // The owner
  // ---------------------------------------------------------------------------

  private Parent parentOf(int parentId) {
    schema.ensure();
    Parent parent = tx.execute((status) -> parents.findById(parentId).orElse(null));
    if (parent == null) throw new HttpError(ApiError.ACCOUNT_NOT_FOUND);
    return parent;
  }

  /** Begins anew, stops, goes on or sends a letter now; a family that refused, must be asked first or pays is never written to. */
  public synchronized Map<String, Object> act(int parentId, EngagementAction action, EngagementStep step, Instant now) {
    Parent parent = parentOf(parentId);
    if (action != EngagementAction.STOP) {
      Engagement.Account account = accountOf(parent);
      EngagementBlock block = Engagement.blocked(new Engagement.Programme(true, null), account);
      if (block == EngagementBlock.STOPPED) block = null;
      if (block == null && !perks.free(parentId)) block = EngagementBlock.PAID_PLAN;
      if (block != null) throw new HttpError(ApiError.ENGAGEMENT_BLOCKED);
    }
    switch (action) {
      case START -> keep(parentId, now, null);
      case RESUME -> keep(parentId, parent.getFunnelStartedAt(), null);
      case STOP -> keep(parentId, parent.getFunnelStartedAt(), now);
      case SEND -> {
        if (step == null) throw new HttpError(ApiError.INVALID_REQUEST);
        boolean sent;
        try {
          sent = send(parent, step, now);
        } catch (RuntimeException err) {
          log.error("[engagement] account {}: {}", parentId, err.getMessage());
          throw new HttpError(ApiError.MAIL_FAILED);
        }
        if (!sent) throw new HttpError(ApiError.MAIL_FAILED);
      }
    }
    return timeline(parentId, now);
  }

  private void keep(int parentId, Instant startedAt, Instant stoppedAt) {
    tx.executeWithoutResult((status) -> parents.findById(parentId).ifPresent((parent) -> {
      parent.setFunnelStartedAt(startedAt);
      parent.setFunnelStoppedAt(stoppedAt);
      parents.save(parent);
    }));
  }

  /** Every letter of the account, oldest first, what is planned, or why nothing is. */
  public Map<String, Object> timeline(int parentId, Instant now) {
    Parent parent = parentOf(parentId);
    Engagement.Programme programme = programme();
    State state = stateOf(programme, parent, now);
    List<Map<String, Object>> letters = journal.findByParentIdAndDirectionOrderByCreatedAtAsc(parentId, MailDirection.OUT.wire()).stream().map(EngagementService::view).toList();
    EngagementPerks.Code code = perks.lastCode(parentId);
    return Json.map(
        MailFields.PROGRAMME, programme.on(),
        MailFields.TIME_ZONE, state.account().zone().getId(),
        MailFields.CONSENT, Json.map(Fields.AT, Json.iso(parent.getOfferConsentAt()), MailFields.EXISTING, state.account().existing(), MailFields.NEEDED, Engagement.consentNeeded(parent.getCountry())),
        MailFields.STARTED_AT, Json.iso(parent.getFunnelStartedAt()),
        MailFields.STOPPED_AT, Json.iso(parent.getFunnelStoppedAt()),
        MailFields.LETTERS, letters,
        MailFields.PLANNED, state.planned().stream().map((one) -> Json.map(MailFields.STEP, one.step().wire(), Fields.AT, Json.iso(one.at()))).toList(),
        MailFields.BLOCK, state.block() == null ? null : state.block().wire(),
        MailFields.CODE, code == null ? null : Json.map(Fields.CODE, code.code(), MailFields.UNTIL, Json.iso(code.until()), Fields.ACTIVE, code.active()));
  }

  private static Map<String, Object> view(MailEntry entry) {
    EngagementStep step = EngagementStep.of(entry.getKind());
    return Json.map(
        MailFields.ID, entry.getId(),
        MailFields.KIND, entry.getKind(),
        MailFields.STEP, step == null ? null : step.wire(),
        MailFields.SUBJECT, entry.getSubject(),
        MailFields.STATUS, entry.getStatus(),
        MailFields.ERROR, entry.getError(),
        MailFields.CREATED_AT, Json.iso(entry.getCreatedAt()));
  }

  /** Why the account gets no letters of the programme, or null — for the list of the mailing. The plan is not asked here. */
  public EngagementBlock blockOf(Engagement.Programme programme, Parent parent) {
    return Engagement.blocked(new Engagement.Programme(true, programme.since()), accountOf(parent));
  }
}
