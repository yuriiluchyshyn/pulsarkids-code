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
import com.pulsarkids.api.model.Lang;
import com.pulsarkids.api.model.billing.PlanChosen;
import com.pulsarkids.api.service.i18n.Messages;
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
 * automation «Новий план» sends it (`BrevoLetters`). Invoices and receipts are Stripe's own letters, not this one.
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
    List<String> features = plan.features().getOrDefault(lang, List.of());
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

  private String say(MailText text, Lang lang, Object... holes) {
    return messages.text(text.getKey(), lang, holes);
  }
}
