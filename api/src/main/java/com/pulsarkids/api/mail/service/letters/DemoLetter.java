package com.pulsarkids.api.mail.service.letters;

import com.pulsarkids.api.mail.service.brevo.BrevoLetters;
import com.pulsarkids.api.mail.service.delivery.MailOutbox;
import com.pulsarkids.api.mail.service.delivery.MailSender;
import com.pulsarkids.api.core.perks.EngagementPerks;
import com.pulsarkids.api.common.i18n.Plural;
import com.pulsarkids.api.data.account.Parent;
import com.pulsarkids.api.mail.core.MailHtml;
import com.pulsarkids.api.mail.core.MailLinks;
import com.pulsarkids.api.mail.model.MailKind;
import com.pulsarkids.api.mail.model.MailStatus;
import com.pulsarkids.api.mail.model.MailTemplate;
import com.pulsarkids.api.mail.model.MailText;
import com.pulsarkids.api.model.Lang;
import com.pulsarkids.api.service.demo.DemoService;
import com.pulsarkids.api.service.i18n.Messages;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Service;

/**
 * «Ви почали демо» — the one letter a demo account gets (`email-demo-access.feature`): the way into the parents' area
 * first, how the demo goes (every game for its first week, then the free plan's), three tasks, Family with its own
 * button, and «it was not you? ignore it». Brevo's automation «Лист демо» sends it (`BrevoLetters`) as soon as the
 * demo begins; a refusal is only written down — the demo goes on without it.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class DemoLetter {
  private static final String EMAIL = "USER_EMAIL";
  private static final String CABINET_URL = "CABINET_URL";
  private static final String UPGRADE_URL = "UPGRADE_URL";
  private static final String TRIAL_BADGE = "TRIAL_BADGE";
  private static final String UPGRADE_BUTTON = "UPGRADE_BUTTON";

  private final MailSender sender;
  private final BrevoLetters letters;
  private final Messages messages;
  private final EngagementPerks perks;

  @EventListener
  public void begun(DemoService.DemoBegun demo) {
    send(demo.parent(), demo.lang());
  }

  /** Why a letter was not sent: this instance does not send (`MAIL_SENDING` is not `on`). */
  public static final String SENDING_OFF = "mail_sending_off";

  public void send(Parent parent, Lang lang) {
    if (!MailOutbox.sendingOn()) {
      sender.note(MailKind.DEMO, parent.getEmail(), messages.text(MailText.DEMO_SUBJECT.getKey(), lang), null, null, MailStatus.SKIPPED, SENDING_OFF);
      return;
    }
    try {
      // The button signs the parents in to the demo itself — no sign-in page (`DemoService.resume`).
      String cabinet = MailLinks.demo(parent.getId());
      // The second button: the same way in, with Family's payment open (the code by email comes before it).
      String upgrade = MailLinks.demoFamily(parent.getId());
      // Family's free days as Stripe has them where the family is; none (or the catalogue out of reach) — no word of a trial.
      EngagementPerks.Facts facts = perks.facts(lang, parent.getCountry());
      int trial = facts == null ? 0 : facts.trialDays();
      String badge = trial > 0 ? count(MailText.DEMO_BADGE_TRIAL, lang, trial) : messages.text(MailText.DEMO_BADGE.getKey(), lang);
      String button = trial > 0 ? count(MailText.DEMO_UPGRADE_TRIAL, lang, trial) : messages.text(MailText.DEMO_UPGRADE.getKey(), lang);
      String subject = messages.text(MailText.DEMO_SUBJECT.getKey(), lang);
      String text = messages.text(MailText.DEMO_TEXT.getKey(), lang, parent.getEmail(), cabinet, upgrade, button);
      letters.hand(new BrevoLetters.Letter(MailKind.DEMO, MailTemplate.DEMO_STARTED, parent.getEmail(),
          Map.of(EMAIL, MailHtml.escape(parent.getEmail()), CABINET_URL, cabinet, UPGRADE_URL, upgrade, TRIAL_BADGE, MailHtml.escape(badge), UPGRADE_BUTTON, MailHtml.escape(button)),
          subject, text));
    } catch (RuntimeException err) {
      log.error("[mail] demo letter to account {} not sent: {}", parent.getId(), err.getMessage());
    }
  }

  /** A text with a number, in the form the number takes. */
  private String count(MailText text, Lang lang, int n) {
    return messages.text(Plural.key(text.getKey(), lang, n), lang, String.valueOf(n));
  }
}
