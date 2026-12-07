package com.pulsarkids.api.mail.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.pulsarkids.api.core.Billing;
import com.pulsarkids.api.core.Brevo;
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
import com.pulsarkids.api.mail.model.MailAnswer;
import com.pulsarkids.api.mail.model.MailDirection;
import com.pulsarkids.api.mail.model.MailStatus;
import com.pulsarkids.api.mail.model.MailText;
import com.pulsarkids.api.model.ApiError;
import com.pulsarkids.api.model.BillingPeriod;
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
import java.util.EnumMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;

/**
 * The engagement programme (docs/specs/features/engagement-letters.feature): five letters to a family on the free
 * plan, each in two wordings: for a family that plays and for one that has not begun. When and to whom — `mail/core/Engagement`; what went — the journal (`wk_mail_log`); the switch for everyone — the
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
  private final BrevoSync brevo;
  private final TransactionTemplate tx;
  /** Letters that went though the journal could not record them: they are not sent twice. */
  private final Set<String> unrecorded = ConcurrentHashMap.newKeySet();

  /** The programme as the owner set it; off until they switch it on. */
  public Engagement.Programme programme() {
    schema.ensure();
    JsonNode kept = settings.setting(SETTING);
    String since = Json.text(Json.at(kept, SINCE));
    return new Engagement.Programme(Json.at(kept, Fields.ENABLED).asBoolean(false), since == null ? null : Instant.parse(since), Json.at(kept, MailFields.EU_DISCOUNTS).asBoolean(false));
  }

  /** On or off for everyone; `now` — when it was switched on. */
  public Engagement.Programme switchTo(boolean on, Instant now) {
    Engagement.Programme was = programme();
    if (was.on() == on) return was;
    return keep(new Engagement.Programme(on, on ? now : was.since(), was.euDiscounts()));
  }

  /** Whether the letters offer discounts to families in the EU. */
  public Engagement.Programme discountsInEu(boolean on) {
    Engagement.Programme was = programme();
    return keep(new Engagement.Programme(was.on(), was.since(), on));
  }

  private Engagement.Programme keep(Engagement.Programme programme) {
    ObjectNode value = Json.object().put(Fields.ENABLED, programme.on()).put(MailFields.EU_DISCOUNTS, programme.euDiscounts());
    if (programme.since() != null) value.put(SINCE, programme.since().toString());
    settings.setSetting(SETTING, value);
    return programme;
  }

  static Engagement.Account accountOf(Parent parent) {
    // A demo is outside the programme; a confirmed demo begins it from the day it was confirmed.
    Instant start = parent.getConfirmedAt() != null && parent.getCreatedAt() != null && parent.getConfirmedAt().isAfter(parent.getCreatedAt()) ? parent.getConfirmedAt() : parent.getCreatedAt();
    return new Engagement.Account(start, parent.getCountry(), Engagement.zoneOf(parent.getTimeZone(), parent.getCountry()),
        parent.isOfferEmails(), parent.isDisabled() || !parent.isConfirmed(), parent.getOfferConsentAt(), parent.getFunnelStartedAt(), parent.getFunnelStoppedAt());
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
        // Cheap first: the switches, the moment — the plan is asked of Stripe only for a letter that would go now.
        Engagement.Account account = accountOf(parent);
        if (Engagement.blocked(programme, account) != null) continue;
        List<Engagement.Planned> planned = Engagement.plan(programme, account, sentOf(parent.getId()), now);
        if (planned.isEmpty() || !Engagement.due(planned.get(0), now, account.zone())) continue;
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
  private static final String INTRO = "INTRO";
  private static final String PLAN = "PLAN";
  private static final String GAMES = "GAMES";
  private static final String CHILDREN = "CHILDREN";
  private static final String ASK = "ASK";
  private static final String NOTE = "NOTE";
  private static final String TITLE_OF = "_TITLE";
  private static final String PRICE_OF = "_PRICE";
  private static final String FOR_OF = "_FOR";
  private static final String WAS_OF = "_WAS";
  private static final String PERSONAL = "PERSONAL";
  private static final String LOWEST_OF = "_LOWEST";
  private static final String THEN_OF = "_THEN";
  private static final String URL_OF = "_URL";
  private static final String CODE_OF = "_CODE";
  private static final String ANSWER_OF = "ANSWER_";
  private static final String BUTTON_URL = "BUTTON_URL";
  private static final String PLAY_URL = "PLAY_URL";
  private static final String MANAGE_URL = "MANAGE_URL";
  private static final String SPACE = " ";
  private static final int MONTHS = 12;
  /** «about 47 a month»: from this many minor units on, the sum is said without its small change. */
  private static final long ROUND_FROM = 2000;
  private static final long WHOLE = 100;

  /** A letter: its template without the language, its subject, its words and its addresses. */
  private record Made(String template, String subject, Map<String, String> words, Map<String, String> urls) {
    /** The letter's text twin, kept in the journal. */
    String text() {
      return words.values().stream().filter((word) -> !word.isEmpty()).collect(Collectors.joining("\n\n"));
    }
  }

  /** The template of a step's letter in Resend, without its language (`pulsar-kids-mail-templates/resend/<name>.<lang>.html`). */
  private static String templateOf(EngagementStep step, boolean played) {
    return switch (step) {
      case DAY_0 -> "engagement-day-zero-";
      case DAY_1 -> played ? ONE_PLAYED : ONE_NEW;
      case DAY_3 -> played ? THREE_PLAYED : THREE_NEW;
      case DAY_7 -> played ? SEVEN_PLAYED : SEVEN_NEW;
      case DAY_14 -> played ? FOURTEEN_PLAYED : FOURTEEN_NEW;
    };
  }

  private static final String ONE_PLAYED = "engagement-day-one-played-";
  private static final String ONE_NEW = "engagement-day-one-new-";
  private static final String THREE_PLAYED = "engagement-day-three-played-";
  private static final String THREE_NEW = "engagement-day-three-new-";
  private static final String SEVEN_PLAYED = "engagement-day-seven-played-";
  private static final String SEVEN_NEW = "engagement-day-seven-new-";
  private static final String FOURTEEN_PLAYED = "engagement-day-fourteen-played-";
  private static final String FOURTEEN_NEW = "engagement-day-fourteen-new-";

  /** The question a letter asks, or null: the families' answers are `MailAnswers`. */
  static MailText question(EngagementStep step) {
    return switch (step) {
      case DAY_3 -> MailText.ENGAGEMENT_3_ASK;
      case DAY_14 -> MailText.ENGAGEMENT_14_ASK;
      default -> null;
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
    variables.putAll(made.urls());
    variables.put(MANAGE_URL, MailLinks.manage(parent.getId()));
    sender.sendTemplate(step.getKind(), parent.getEmail(), made.template() + lang.wire(), variables, made.subject(), made.text(),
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

  /** What the letters of days 7 and 14 offer: both periods of Family, and how they are said. */
  private enum Terms {
    /** A season's campaign is on: no codes, its terms are at the payment. */
    CAMPAIGN,
    /** The usual prices, no codes. */
    PLAIN,
    /** Personal codes, the discount in per cent. */
    PERCENT,
    /** Personal codes as a price with the lowest one of 30 days beside it. */
    LOWEST
  }

  private record Offer(Terms terms, Map<BillingPeriod, EngagementPerks.Price> prices, Map<BillingPeriod, EngagementPerks.Code> codes, Instant until) {}

  /** Null — the prices or the codes could not be had now. */
  private Offer offerOf(Parent parent, Lang lang, Instant now, ZoneId zone) {
    Map<BillingPeriod, EngagementPerks.Price> prices = perks.prices(parent.getCountry());
    if (prices == null) return null;
    if (perks.campaign()) return new Offer(Terms.CAMPAIGN, prices, Map.of(), null);
    boolean lowest = Engagement.lowestPriceShown(parent.getCountry());
    // A code that asks no less than anyone pays is no discount.
    boolean cheaper = prices.values().stream().allMatch((price) -> price.withCode() < price.lowest());
    if (!cheaper || (lowest && !programme().euDiscounts())) return new Offer(Terms.PLAIN, prices, Map.of(), null);
    Map<BillingPeriod, EngagementPerks.Code> codes = new EnumMap<>(BillingPeriod.class);
    Instant until = null;
    for (BillingPeriod period : BillingPeriod.values()) {
      EngagementPerks.Code code = perks.code(parent.getId(), lang, period, Engagement.codeUntil(now, zone));
      if (code == null) return null;
      codes.put(period, code);
      if (code.until() != null && (until == null || code.until().isBefore(until))) until = code.until();
    }
    return new Offer(lowest ? Terms.LOWEST : Terms.PERCENT, prices, codes, until);
  }

  private String money(long amount, EngagementPerks.Price price, Lang lang) {
    String sum = Billing.formatAmount(amount, price.currency(), lang);
    return price.taxIncluded() ? sum : say(MailText.ENGAGEMENT_TAX, lang, sum);
  }

  /** A twelfth of a year's sum: without its small change when the sum is large enough. */
  private static String aMonth(long year, String currency, Lang lang) {
    long month = Math.round((double) year / MONTHS);
    if (month < ROUND_FROM) return Billing.formatAmount(month, currency, lang);
    return Billing.formatAmount(Math.round((double) month / WHOLE) * WHOLE, currency, lang).replaceFirst("[.,]00(?=\\D|$)", "");
  }

  private void offer(Offer offer, Lang lang, EngagementStep step, int children, Map<String, String> words, Map<String, String> urls) {
    for (BillingPeriod period : BillingPeriod.values()) {
      boolean year = period == BillingPeriod.YEAR;
      EngagementPerks.Price price = offer.prices().get(period);
      boolean reduced = offer.terms() == Terms.PERCENT || offer.terms() == Terms.LOWEST;
      boolean campaign = offer.terms() == Terms.CAMPAIGN;
      MailText spell = reduced ? (year ? MailText.ENGAGEMENT_YEAR_FIRST : MailText.ENGAGEMENT_MONTH_FIRST)
          : (year ? MailText.ENGAGEMENT_YEAR_PLAIN : MailText.ENGAGEMENT_MONTH_PLAIN);
      String name = period.name();
      words.put(name + TITLE_OF, offer.terms() == Terms.PERCENT ? say(year ? MailText.ENGAGEMENT_YEAR_TITLE_PERCENT : MailText.ENGAGEMENT_MONTH_TITLE_PERCENT, lang, price.percent())
          : say(year ? MailText.ENGAGEMENT_YEAR_TITLE : MailText.ENGAGEMENT_MONTH_TITLE, lang));
      words.put(name + PRICE_OF, campaign ? "" : money(reduced ? price.withCode() : price.full(), price, lang));
      // Struck through beside the sum: in the EU the lowest price of 30 days (Directive 98/6/EC art. 6a), elsewhere the usual one.
      words.put(name + WAS_OF, reduced ? money(offer.terms() == Terms.LOWEST ? price.lowest() : price.full(), price, lang) : "");
      words.put(name + FOR_OF, say(campaign ? MailText.ENGAGEMENT_CAMPAIGN : spell, lang));
      words.put(name + LOWEST_OF, offer.terms() == Terms.LOWEST ? say(MailText.ENGAGEMENT_LOWEST, lang, money(price.lowest(), price, lang)) : "");
      words.put(name + THEN_OF, reduced ? thenOf(price, year, lang) : "");
      EngagementPerks.Code code = offer.codes().get(period);
      words.put(name + CODE_OF, code == null ? "" : code.code());
      urls.put(name + URL_OF, MailLinks.family(step.wire(), period, code == null ? null : code.code(), children));
    }
  }

  /** Under a reduced price: what it makes a month (a year's), and the usual price after it. */
  private String thenOf(EngagementPerks.Price price, boolean year, Lang lang) {
    String full = money(price.full(), price, lang);
    return year ? say(MailText.ENGAGEMENT_YEAR_THEN, lang, aMonth(price.withCode(), price.currency(), lang), full) : say(MailText.ENGAGEMENT_MONTH_THEN, lang, full);
  }

  /** Under the offer: the free days, until when it is good, how to cancel. */
  private String noteOf(Offer offer, EngagementPerks.Facts facts, ZoneId zone, Lang lang) {
    List<String> out = new ArrayList<>();
    if (facts.trialDays() > 0) out.add(count(MailText.ENGAGEMENT_NOTE_TRIAL, lang, facts.trialDays()));
    if (offer.until() != null) out.add(say(MailText.ENGAGEMENT_NOTE_UNTIL, lang, day(offer.until(), zone, lang)));
    out.add(say(MailText.ENGAGEMENT_NOTE_CANCEL, lang));
    return String.join(SPACE, out);
  }

  private void question(Parent parent, EngagementStep step, Lang lang, Map<String, String> words, Map<String, String> urls) {
    words.put(ASK, say(question(step), lang));
    for (MailAnswer answer : MailAnswer.of(step)) urls.put(ANSWER_OF + answer.name(), MailLinks.answer(parent.getId(), answer, lang));
  }

  /** Null — the plans, the prices or the codes could not be had now: the next pass tries again. */
  private Made compose(Parent parent, EngagementStep step, Lang lang, Instant now) {
    EngagementPerks.Facts facts = perks.facts(lang, parent.getCountry());
    if (facts == null) return null;
    ZoneId zone = accountOf(parent).zone();
    int tasks = tasksOf(parent.getId());
    boolean played = tasks > 0;
    Map<String, String> words = new LinkedHashMap<>();
    Map<String, String> urls = new LinkedHashMap<>();
    String subject;
    String freePlan = say(MailText.ENGAGEMENT_FREE_PLAN, lang, count(MailText.ENGAGEMENT_FREE_GAMES, lang, facts.freeGames()), facts.freeMinutes());
    String games = count(MailText.ENGAGEMENT_GAMES, lang, facts.games());
    Offer offer = null;
    if (step == EngagementStep.DAY_7 || step == EngagementStep.DAY_14) {
      offer = offerOf(parent, lang, now, zone);
      if (offer == null) return null;
    }
    boolean percent = offer != null && offer.terms() == Terms.PERCENT;
    boolean plain = offer != null && offer.codes().isEmpty();
    switch (step) {
      case DAY_0 -> {
        subject = say(MailText.ENGAGEMENT_0_SUBJECT, lang);
        words.put(PLAN, freePlan);
        urls.put(BUTTON_URL, MailLinks.play(step.wire()));
      }
      case DAY_1 -> {
        subject = say(played ? MailText.ENGAGEMENT_1_PLAYED_SUBJECT : MailText.ENGAGEMENT_1_NEW_SUBJECT, lang);
        if (played) words.put(INTRO, count(MailText.ENGAGEMENT_PROGRESS, lang, tasks));
        urls.put(BUTTON_URL, MailLinks.play(step.wire()));
      }
      case DAY_3 -> {
        subject = say(played ? MailText.ENGAGEMENT_3_PLAYED_SUBJECT : MailText.ENGAGEMENT_3_NEW_SUBJECT, lang);
        if (played) {
          words.put(GAMES, games);
          words.put(CHILDREN, count(MailText.ENGAGEMENT_CHILDREN, lang, facts.children()));
        } else question(parent, step, lang, words, urls);
        urls.put(BUTTON_URL, MailLinks.play(step.wire()));
      }
      case DAY_7 -> {
        if (played) {
          subject = percent ? say(MailText.ENGAGEMENT_7_PLAYED_SUBJECT, lang, offer.prices().get(BillingPeriod.MONTH).percent(), offer.prices().get(BillingPeriod.YEAR).percent())
              : say(MailText.ENGAGEMENT_7_PLAYED_SUBJECT_PLAIN, lang);
          words.put(INTRO, say(plain ? MailText.ENGAGEMENT_7_PLAYED_INTRO_PLAIN : MailText.ENGAGEMENT_7_PLAYED_INTRO, lang, count(MailText.ENGAGEMENT_PROGRESS_WEEK, lang, tasks), games));
        } else {
          boolean trial = facts.trialDays() > 0;
          subject = trial ? count(MailText.ENGAGEMENT_7_NEW_SUBJECT, lang, facts.trialDays()) : say(MailText.ENGAGEMENT_7_NEW_SUBJECT_PLAIN, lang);
          words.put(INTRO, trial ? count(MailText.ENGAGEMENT_7_NEW_INTRO, lang, facts.trialDays()) : say(MailText.ENGAGEMENT_7_NEW_INTRO_PLAIN, lang));
          urls.put(PLAY_URL, MailLinks.play(step.wire()));
        }
        if (offer.terms() == Terms.CAMPAIGN) subject = say(MailText.ENGAGEMENT_SUBJECT_CAMPAIGN, lang);
      }
      case DAY_14 -> {
        String until = offer.until() == null ? "" : day(offer.until(), zone, lang);
        if (played) {
          subject = percent ? say(MailText.ENGAGEMENT_14_PLAYED_SUBJECT, lang, until)
              : plain ? say(MailText.ENGAGEMENT_14_PLAYED_SUBJECT_PLAIN, lang) : say(MailText.ENGAGEMENT_14_PLAYED_SUBJECT_EU, lang, until);
          question(parent, step, lang, words, urls);
        } else {
          subject = say(percent ? MailText.ENGAGEMENT_14_NEW_SUBJECT : MailText.ENGAGEMENT_14_NEW_SUBJECT_PLAIN, lang);
          words.put(PLAN, freePlan);
        }
      }
      default -> throw new IllegalStateException(step.name());
    }
    if (offer == null) {
      String from = step == EngagementStep.DAY_3 && !played ? MailLinks.SURVEY : step.wire();
      for (BillingPeriod period : BillingPeriod.values()) urls.put(period.name() + URL_OF, MailLinks.family(from, period, null, facts.children()));
    } else {
      offer(offer, lang, step, facts.children(), words, urls);
      words.put(PERSONAL, offer.codes().isEmpty() ? "" : say(MailText.ENGAGEMENT_PERSONAL, lang));
      words.put(NOTE, noteOf(offer, facts, zone, lang));
    }
    return new Made(templateOf(step, played), subject, words, urls);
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
    List<Map<String, Object>> codes = perks.lastCodes(parentId).entrySet().stream().map((one) -> Json.map(
        Fields.PERIOD, one.getKey().wire(), Fields.CODE, one.getValue().code(), MailFields.UNTIL, Json.iso(one.getValue().until()), Fields.ACTIVE, one.getValue().active())).toList();
    return Json.map(
        MailFields.PROGRAMME, programme.on(),
        MailFields.TIME_ZONE, state.account().zone().getId(),
        MailFields.CONSENT, Json.map(Fields.AT, Json.iso(parent.getOfferConsentAt()), MailFields.BASIS, parent.getOfferConsentBasis(), MailFields.EXISTING, state.account().existing(), MailFields.NEEDED, Engagement.consentNeeded(parent.getCountry())),
        MailFields.STARTED_AT, Json.iso(parent.getFunnelStartedAt()),
        MailFields.STOPPED_AT, Json.iso(parent.getFunnelStoppedAt()),
        MailFields.LETTERS, letters,
        MailFields.PLANNED, state.planned().stream().map((one) -> Json.map(MailFields.STEP, one.step().wire(), Fields.AT, Json.iso(one.at()))).toList(),
        MailFields.BLOCK, state.block() == null ? null : state.block().wire(),
        MailFields.CODES, codes,
        MailFields.BREVO, brevoOf(parent));
  }

  /** The order Brevo's states of a letter come in: a letter shows the furthest it got. */
  private static final List<String> STATES = List.of("requests", "deferred", "delivered", "opened", "clicks");

  /** The family's contact in Brevo for «Листи»; null while Brevo is off. Brevo out of reach is said in `failure`. */
  private Map<String, Object> brevoOf(Parent parent) {
    if (!Brevo.on()) return null;
    BrevoSync.Failure failure = brevo.failureOf(parent.getId());
    Map<String, Object> out = Json.map(
        MailFields.CONTACT, brevo.contactPage(parent.getEmail()),
        MailFields.FAILURE, failure == null ? null : Json.map(MailFields.ERROR, failure.error(), Fields.AT, Json.iso(failure.at())));
    List<Map<String, Object>> letters = new ArrayList<>();
    try {
      Map<String, List<Brevo.Happening>> byLetter = new LinkedHashMap<>();
      for (Brevo.Happening one : Brevo.history(parent.getEmail())) {
        byLetter.computeIfAbsent(one.messageId() == null ? one.at() : one.messageId(), (key) -> new ArrayList<>()).add(one);
      }
      for (List<Brevo.Happening> one : byLetter.values()) {
        Brevo.Happening first = one.get(one.size() - 1);
        Brevo.Happening furthest = one.stream().filter((h) -> !STATES.contains(h.event())).findFirst()
            .orElse(one.stream().max(java.util.Comparator.comparingInt((h) -> STATES.indexOf(h.event()))).orElse(first));
        letters.add(Json.map(MailFields.SUBJECT, first.subject(), Fields.AT, first.at(), MailFields.STATE, furthest.event(), MailFields.ERROR, furthest.reason()));
      }
    } catch (RuntimeException err) {
      out.put(MailFields.FAILURE, Json.map(MailFields.ERROR, err.getMessage(), Fields.AT, Json.iso(Instant.now())));
    }
    out.put(MailFields.HISTORY, letters);
    return out;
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
    return Engagement.blocked(new Engagement.Programme(true, programme.since(), programme.euDiscounts()), accountOf(parent));
  }
}
