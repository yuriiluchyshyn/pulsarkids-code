package com.pulsarkids.api.mail.service.letters;

import com.pulsarkids.api.mail.service.brevo.BrevoLetters;
import com.pulsarkids.api.data.account.Parent;
import com.pulsarkids.api.data.account.ParentRepository;
import com.pulsarkids.api.mail.core.Digest;
import com.pulsarkids.api.mail.core.MailHtml;
import com.pulsarkids.api.mail.core.MailLinks;
import com.pulsarkids.api.mail.data.MailEntryRepository;
import com.pulsarkids.api.mail.model.MailDirection;
import com.pulsarkids.api.mail.model.MailKind;
import com.pulsarkids.api.mail.model.MailStatus;
import com.pulsarkids.api.mail.model.MailTemplate;
import com.pulsarkids.api.mail.model.MailText;
import com.pulsarkids.api.common.i18n.Plural;
import com.pulsarkids.api.core.plans.PlanGames;
import com.pulsarkids.api.core.plans.PlanLines;
import com.pulsarkids.api.core.plans.PlanRights;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.model.Lang;
import com.pulsarkids.api.model.plans.PlanFields;
import com.pulsarkids.api.model.billing.PlanChosen;
import com.pulsarkids.api.service.i18n.Messages;
import com.pulsarkids.api.service.marketing.settings.AvailabilityService;
import com.pulsarkids.api.service.plans.PlansService;
import java.time.Duration;
import java.time.Instant;
import java.time.format.DateTimeFormatter;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import java.util.stream.Stream;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;

/**
 * «Вітаємо з планом» (`docs/specs/features/plan-welcome-letter.feature`): a plan bought or changed — what it opens,
 * line by line as its card on the prices page (Stripe's catalogue), and its trial's last day if it has one. Brevo's
 * automation «Новий план» sends it (`BrevoLetters`). The lines are said as the card says them (`PlanLines.said`): a line of
 * a right the plan lacks is left out, `{kids}`, `{open_games}`… become the plan's own numbers. Invoices and receipts are Stripe's own letters, not this one.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class PlanWelcomeLetter {
  private static final String TITLE = "TITLE";
  private static final String INTRO = "INTRO";
  private static final String FEATURES = "FEATURES";
  private static final String TRIAL = "TRIAL";
  private static final String CABINET_URL = "CABINET_URL";
  private static final String DAY = "d MMMM yyyy";
  private static final String LINE = "\n";
  /** A greeting of the same plan within these days is not sent again (Stripe repeats events, the API restarts). */
  private static final Duration AGAIN_AFTER = Duration.ofDays(30);

  private final ParentRepository parents;
  private final Messages messages;
  private final BrevoLetters letters;
  private final MailEntryRepository journal;
  private final TransactionTemplate tx;
  private final PlansService plans;
  private final AvailabilityService availability;

  @EventListener
  public void chosen(PlanChosen plan) {
    Parent parent = tx.execute((status) -> parents.findById(plan.parentId()).orElse(null));
    if (parent == null || parent.getEmail() == null || parent.isDisabled()) return;
    BrevoLetters.Letter letter = letterOf(parent, plan);
    boolean greeted = Boolean.TRUE.equals(tx.execute((status) -> journal.existsByParentIdAndKindAndSubjectAndStatusAndDirectionAndCreatedAtAfter(
        parent.getId(), MailKind.PLAN_WELCOME.wire(), letter.subject(), MailStatus.SENT.wire(), MailDirection.OUT.wire(), Instant.now().minus(AGAIN_AFTER))));
    if (greeted) {
      log.info("[mail] account {} was already greeted with this plan: no second letter", parent.getId());
      return;
    }
    letters.hand(letter);
  }

  BrevoLetters.Letter letterOf(Parent parent, PlanChosen plan) {
    Lang lang = Digest.langOf(parent.getLang(), parent.getCountry());
    String name = plan.names().getOrDefault(lang, plan.tier().wire());
    List<String> features = featuresOf(parent, plan, lang);
    String trial = plan.trialEnd() == null ? ""
        : say(MailText.PLAN_WELCOME_TRIAL, lang, DateTimeFormatter.ofPattern(DAY, lang.locale()).format(plan.trialEnd().atZone(Digest.zoneOf(parent.getTimeZone()))));
    Map<String, String> variables = new LinkedHashMap<>();
    variables.put(TITLE, MailHtml.escape(say(MailText.PLAN_WELCOME_TITLE, lang, name)));
    variables.put(INTRO, MailHtml.escape(say(MailText.PLAN_WELCOME_INTRO, lang, name)));
    variables.put(FEATURES, MailHtml.escape(String.join(LINE, features)));
    variables.put(TRIAL, MailHtml.escape(trial));
    variables.put(CABINET_URL, MailLinks.cabinet());
    String subject = say(MailText.PLAN_WELCOME_SUBJECT, lang, name);
    String text = Stream.of(say(MailText.PLAN_WELCOME_INTRO, lang, name), String.join(LINE, features), trial, MailLinks.cabinet())
        .filter((part) -> !part.isEmpty()).collect(Collectors.joining(LINE + LINE));
    return new BrevoLetters.Letter(MailKind.PLAN_WELCOME, MailTemplate.PLAN_WELCOME, parent.getEmail(), variables, subject, text);
  }

  /** The plan's lines in `lang`, as its card on the prices page says them to this family's country. */
  private List<String> featuresOf(Parent parent, PlanChosen plan, Lang lang) {
    List<String> raw = plan.features().getOrDefault(lang, List.of());
    PlanRights rights = plan.tier() == null ? null : plans.of(plan.tier());
    if (rights == null) return PlanLines.said(raw, null, Map.of());
    Map<String, String> words = new java.util.HashMap<>();
    if (!rights.unlimitedChildren()) words.put(PlanLines.KIDS, count(MailText.PLAN_WELCOME_KIDS, lang, rights.childrenIncluded()));
    if (rights.dailyMinutes() != null) words.put(PlanLines.MINUTES, count(MailText.PLAN_WELCOME_MINUTES, lang, rights.dailyMinutes()));
    if (PlanGames.counts(rights, availability.availabilityOf(parent.getCountry())).get(lang.wire()) instanceof Map<?, ?> games) {
      int open = ((Number) games.get(Fields.OPEN_COUNT)).intValue();
      int all = ((Number) games.get(PlanFields.ALL_COUNT)).intValue();
      String shown = count(MailText.PLAN_WELCOME_GAMES, lang, open);
      words.put(PlanLines.GAMES, shown);
      words.put(PlanLines.OPEN_GAMES, open < all ? say(MailText.PLAN_WELCOME_GAMES_SOME, lang, shown, String.valueOf(all)) : say(MailText.PLAN_WELCOME_GAMES_ALL, lang, shown));
      words.put(PlanLines.TOPICS, count(MailText.PLAN_WELCOME_TOPICS, lang, ((Number) games.get(PlanFields.TOPICS)).intValue()));
    }
    return PlanLines.said(raw, rights, words);
  }

  /** «3 дитини», «15 minut»: the number in the form its language asks for. */
  private String count(MailText text, Lang lang, int n) {
    return messages.text(Plural.key(text.getKey(), lang, n), lang, String.valueOf(n));
  }

  private String say(MailText text, Lang lang, Object... holes) {
    return messages.text(text.getKey(), lang, holes);
  }
}
