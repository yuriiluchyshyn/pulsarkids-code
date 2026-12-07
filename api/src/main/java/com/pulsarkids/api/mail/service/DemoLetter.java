package com.pulsarkids.api.mail.service;

import com.pulsarkids.api.core.EngagementPerks;
import com.pulsarkids.api.core.Plural;
import com.pulsarkids.api.data.entity.Parent;
import com.pulsarkids.api.mail.core.MailHtml;
import com.pulsarkids.api.mail.core.MailLinks;
import com.pulsarkids.api.mail.model.MailKind;
import com.pulsarkids.api.mail.model.MailText;
import com.pulsarkids.api.model.Lang;
import com.pulsarkids.api.service.DemoService;
import com.pulsarkids.api.service.Messages;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Service;

/**
 * «Ви почали демо» — the one letter a demo account gets (`email-demo-access.feature`): the way into the parents' area
 * first, how the demo goes (every game for its first week, then the free plan's), three tasks, Family with its own
 * button, and «it was not you? ignore it». Sent at once; a refusal is only written down — the demo goes on without it.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class DemoLetter {
  /** The template's alias in Resend, by language (`pulsar-kids-mail-templates/resend/demo-started.<lang>.html`). */
  private static final String TEMPLATE = "demo-started-";
  private static final String EMAIL = "USER_EMAIL";
  private static final String CABINET_URL = "CABINET_URL";
  private static final String UPGRADE_URL = "UPGRADE_URL";
  private static final String TRIAL_BADGE = "TRIAL_BADGE";
  private static final String UPGRADE_BUTTON = "UPGRADE_BUTTON";

  private final MailSender sender;
  private final Messages messages;
  private final EngagementPerks perks;

  @EventListener
  public void begun(DemoService.DemoBegun demo) {
    send(demo.parent(), demo.lang());
  }

  public void send(Parent parent, Lang lang) {
    if (!MailOutbox.sendingOn()) return;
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
      sender.sendTemplate(MailKind.DEMO, parent.getEmail(), TEMPLATE + lang.wire(),
          Map.of(EMAIL, MailHtml.escape(parent.getEmail()), CABINET_URL, cabinet, UPGRADE_URL, upgrade, TRIAL_BADGE, MailHtml.escape(badge), UPGRADE_BUTTON, MailHtml.escape(button)),
          messages.text(MailText.DEMO_SUBJECT.getKey(), lang), messages.text(MailText.DEMO_TEXT.getKey(), lang, parent.getEmail(), cabinet, upgrade, button));
    } catch (RuntimeException err) {
      log.error("[mail] demo letter to account {} not sent: {}", parent.getId(), err.getMessage());
    }
  }

  /** A text with a number, in the form the number takes. */
  private String count(MailText text, Lang lang, int n) {
    return messages.text(Plural.key(text.getKey(), lang, n), lang, String.valueOf(n));
  }
}
