package com.pulsarkids.api.mail.service.engagement;

import com.pulsarkids.api.mail.service.subscriptions.MailSwitches;
import com.pulsarkids.api.service.marketing.settings.SettingsService;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.pulsarkids.api.core.billing.Billing;
import com.pulsarkids.api.core.brevo.Brevo;
import com.pulsarkids.api.core.perks.EngagementPerks;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.common.i18n.Plural;
import com.pulsarkids.api.data.child.Child;
import com.pulsarkids.api.data.child.ChildStats;
import com.pulsarkids.api.data.account.Parent;
import com.pulsarkids.api.data.child.ChildRepository;
import com.pulsarkids.api.data.child.ChildStatsRepository;
import com.pulsarkids.api.data.account.ParentRepository;
import com.pulsarkids.api.mail.MailFields;
import com.pulsarkids.api.mail.core.Digest;
import com.pulsarkids.api.mail.core.Engagement;
import com.pulsarkids.api.mail.core.MailHtml;
import com.pulsarkids.api.mail.core.MailLinks;
import com.pulsarkids.api.mail.model.brevo.BrevoAttribute;
import com.pulsarkids.api.mail.model.engagement.EngagementStatus;
import com.pulsarkids.api.mail.model.MailSwitch;
import com.pulsarkids.api.mail.model.engagement.EngagementBlock;
import com.pulsarkids.api.mail.model.engagement.EngagementStep;
import com.pulsarkids.api.mail.model.MailAnswer;
import com.pulsarkids.api.mail.model.MailText;
import com.pulsarkids.api.model.billing.BillingPeriod;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.model.Lang;
import com.pulsarkids.api.service.i18n.Messages;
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
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;

/**
 * The engagement programme (docs/specs/features/engagement-letters.feature): five letters to a family on the free
 * plan, each in two wordings: for a family that plays and for one that has not begun. Brevo times and sends them: a
 * chain of automations «Залучення · день N», one a letter, each started by its own list; `forBrevo` decides who may get
 * them, writes each letter's words into the contact and puts a family into the list of its next letter. Where a family
 * is lives only in Brevo (`EngagementStatus`). The server sends none of them itself.
 * The switch for everyone — the row `engagement` of `wk_settings`; plans, numbers and personal codes — `core/perks/EngagementPerks`.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class EngagementService {
  public static final String SETTING = "engagement";
  private static final String SINCE = "since";
  private static final String DAY = "d MMMM";

  private final ParentRepository parents;
  private final ChildRepository children;
  private final ChildStatsRepository stats;
  private final Messages messages;
  private final SettingsService siteSettings;
  private final EngagementPerks perks;
  private final MailSwitches switches;
  private final TransactionTemplate tx;

  /** The programme as the owner set it; off until they switch it on. */
  public Engagement.Programme programme() {
    JsonNode kept = siteSettings.setting(SETTING);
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
    siteSettings.setSetting(SETTING, value);
    return programme;
  }

  /** The account as the programme sees it; offers — whether the family wants offers (`MailSwitches`, Brevo). */
  private Engagement.Account account(Parent parent) {
    return accountOf(parent, switches.on(parent, MailSwitch.OFFERS));
  }

  public static Engagement.Account accountOf(Parent parent, boolean offers) {
    // A demo is outside the programme; a confirmed demo begins it from the day it was confirmed.
    Instant start = parent.getConfirmedAt() != null && parent.getCreatedAt() != null && parent.getConfirmedAt().isAfter(parent.getCreatedAt()) ? parent.getConfirmedAt() : parent.getCreatedAt();
    return new Engagement.Account(start, parent.getCountry(), Engagement.zoneOf(parent.getTimeZone(), parent.getCountry()),
        offers, parent.isDisabled() || !parent.isConfirmed(), parent.getOfferConsentAt());
  }

      // ---------------------------------------------------------------------------
  // The letter
  // ---------------------------------------------------------------------------

  /** The variables of the letters' templates; each template takes only its own (`pulsar-kids-mail-templates/email-templates/templates.json`). */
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
  /** The subject of a letter, as a contact attribute of Brevo: its template's subject reads it. */
  public static final String SUBJECT_VAR = "SUBJECT";
  private static final String SPACE = " ";
  private static final int MONTHS = 12;
  /** «about 47 a month»: from this many minor units on, the sum is said without its small change. */
  private static final long ROUND_FROM = 2000;
  private static final long WHOLE = 100;

  /** A letter of one variant: which of the two, its subject, words and addresses. */
  private record Made(boolean played, String subject, Map<String, String> words, Map<String, String> urls) {}

    /** The question a letter asks, or null: the families' answers are `MailAnswers`. */
  static MailText question(EngagementStep step) {
    return switch (step) {
      case DAY_3 -> MailText.ENGAGEMENT_3_ASK;
      case DAY_14 -> MailText.ENGAGEMENT_14_ASK;
      default -> null;
    };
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

    /** The letter of one variant: `played` — the template of a family that plays, told `tasks` done. */
  private Made compose(Parent parent, EngagementStep step, Lang lang, Instant now, int tasks, boolean played) {
    EngagementPerks.Facts facts = perks.facts(lang, parent.getCountry());
    if (facts == null) return null;
    ZoneId zone = account(parent).zone();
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
    return new Made(played, subject, words, urls);
  }

  // ---------------------------------------------------------------------------
  // Brevo runs the programme
  // ---------------------------------------------------------------------------

  /**
   * What Brevo has of a family's contact: where it is in the letters (`ENGAGEMENT_LETTER_STATUS`, null — not begun) and
   * the engagement list it is in (null — none).
   */
  public record Contact(EngagementStatus status, EngagementStep list, int codeTries) {
    public static final Contact NONE = new Contact(null, null, 0);

    public Contact(EngagementStatus status, EngagementStep list) {
      this(status, list, 0);
    }
  }

  /**
   * What the server gives Brevo: `member` — may get the letters; `list` — the engagement list the contact must be in
   * (null — none: left all of them); `attributes` — the letters' words, and the new status when the server moved it;
   * `gaveUp` — the letter given up on just now for want of codes (null — none): the journal records it.
   */
  public record ForBrevo(boolean member, EngagementStep list, Map<String, Object> attributes, EngagementStep gaveUp) {
    public ForBrevo(boolean member, EngagementStep list, Map<String, Object> attributes) {
      this(member, list, attributes, null);
    }
  }

  /** How many more times the personal codes are tried after the first failure (a pass of `BrevoSync` each, 10 min apart). */
  public static final int CODE_RETRIES = 5;

  /** The variables a step's two templates say differently: they carry the variant in their attribute's name. */
  private static final Set<String> BY_VARIANT = Set.of(SUBJECT_VAR, INTRO, "YEAR" + URL_OF, "MONTH" + URL_OF);

  /**
   * The contact attribute of a template's variable (`scripts/brevo-templates.mjs` names them the same way):
   * `E7_PRICE…`, with `_P` / `_N` for what the played / new letters of a step say differently; `MANAGE_URL` is one for all.
   */
  public static String attributeOf(EngagementStep step, Boolean played, String variable) {
    if (MANAGE_URL.equals(variable)) return MANAGE_URL;
    String base = "E" + step.name().substring(step.name().indexOf('_') + 1) + "_" + variable;
    if (played == null || !BY_VARIANT.contains(variable)) return base;
    return base + (played ? "_P" : "_N");
  }

  /**
   * Who belongs in the engagement letters and where (`docs/specs/features/engagement-letters.feature`): Brevo's chain of
   * automations times and sends them (scripts/brevo-workflow.mjs); the server decides who may get them
   * (`Engagement.blocked`, the free plan), writes their words into the contact and puts a family into the list of its
   * next letter when it is in none — a new one into day 0's, one that came back (the programme on again, a plan given
   * up) into the one after its status. The letters of days 7 and 14 carry personal codes from Stripe: they are made and
   * written only when one of those letters is next; without them the family is held (`DAY_7_NO_CODE`, an error in the
   * log) and tried again on the next passes, `CODE_RETRIES` times; then the letter is given up (`DAY_7_CODE_FAILED`, a
   * failed row in the journal).
   */
  public ForBrevo forBrevo(Parent parent, boolean free, Contact contact, Instant now) {
    Engagement.Programme programme = programme();
    Engagement.Account account = account(parent);
    Map<String, Object> out = new LinkedHashMap<>();
    if (!free || Engagement.blocked(programme, account) != null) return new ForBrevo(false, null, out);
    Lang lang = Digest.langOf(parent.getLang(), parent.getCountry());
    int tasks = tasksOf(parent.getId());
    for (EngagementStep step : List.of(EngagementStep.DAY_0, EngagementStep.DAY_1, EngagementStep.DAY_3)) words(out, parent, step, lang, now, tasks);
    out.put(MANAGE_URL, MailLinks.manage(parent.getId()));
    EngagementStatus status = contact.status();
    EngagementStep list = contact.list() != null ? contact.list() : status == null ? EngagementStep.DAY_0 : status.getNext();
    if (list != EngagementStep.DAY_7 && list != EngagementStep.DAY_14) return new ForBrevo(true, list, out);
    if (contact.list() == null && status != null && status.gaveUp()) return new ForBrevo(true, null, out);
    Map<String, Object> offers = new LinkedHashMap<>();
    boolean made = words(offers, parent, EngagementStep.DAY_7, lang, now, tasks) && words(offers, parent, EngagementStep.DAY_14, lang, now, tasks);
    if (made) out.putAll(offers);
    if (contact.list() != null) return new ForBrevo(true, list, out);
    if (!made) {
      int tries = status == EngagementStatus.noCode(list) ? contact.codeTries() + 1 : 1;
      out.put(BrevoAttribute.ENGAGEMENT_CODE_TRIES.name(), tries);
      if (tries > CODE_RETRIES) {
        log.error("[engagement] account {}: no personal codes for the letter of {} after {} tries — the letter is given up", parent.getId(), list.wire(), tries);
        out.put(BrevoAttribute.ENGAGEMENT_LETTER_STATUS.name(), EngagementStatus.failed(list).wire());
        return new ForBrevo(true, null, out, list);
      }
      // The error is logged once, when the family gets held; the retries after it only note themselves.
      if (tries == 1) log.error("[engagement] account {}: no personal codes for the letter of {} — it waits, {} more tries", parent.getId(), list.wire(), CODE_RETRIES);
      else log.info("[engagement] account {}: still no personal codes for the letter of {} (try {})", parent.getId(), list.wire(), tries);
      out.put(BrevoAttribute.ENGAGEMENT_LETTER_STATUS.name(), EngagementStatus.noCode(list).wire());
      return new ForBrevo(true, null, out);
    }
    out.put(BrevoAttribute.ENGAGEMENT_CODE_TRIES.name(), 0);
    out.put(BrevoAttribute.ENGAGEMENT_LETTER_STATUS.name(), EngagementStatus.waiting(list).wire());
    return new ForBrevo(true, list, out);
  }

  /** Writes a step's letters (day 0's one, the others' two): false — they could not be made (Stripe). */
  private boolean words(Map<String, Object> out, Parent parent, EngagementStep step, Lang lang, Instant now, int tasks) {
    if (step == EngagementStep.DAY_0) {
      Made made = compose(parent, step, lang, now, tasks, tasks > 0);
      write(out, step, null, made);
      return made != null;
    }
    Made played = compose(parent, step, lang, now, tasks, true);
    Made fresh = compose(parent, step, lang, now, 0, false);
    write(out, step, true, played);
    write(out, step, false, fresh);
    return played != null && fresh != null;
  }

  private static void write(Map<String, Object> out, EngagementStep step, Boolean played, Made made) {
    if (made == null) return;
    out.put(attributeOf(step, played, SUBJECT_VAR), made.subject());
    made.words().forEach((name, value) -> out.put(attributeOf(step, played, name), MailHtml.escape(value)));
    made.urls().forEach((name, value) -> out.put(attributeOf(step, played, name), value));
  }

  /** Why the account gets no letters of the programme, or null — for the list of the mailing. The plan is not asked here. */
  public EngagementBlock blockOf(Engagement.Programme programme, Parent parent) {
    return Engagement.blocked(new Engagement.Programme(true, programme.since(), programme.euDiscounts()), account(parent));
  }
}
