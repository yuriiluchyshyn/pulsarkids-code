package com.pulsarkids.api.mail.service;

import com.pulsarkids.api.core.Mail;
import com.pulsarkids.api.mail.model.MailKind;
import com.pulsarkids.api.service.BillingLetter;
import java.util.List;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Service;

/**
 * Sends the letters of billing (`BillingLetter`, published by `BillingNoticeService`), in the journal like every
 * other letter (kind `billing`). A letter that cannot go is logged: it never fails Stripe's event.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class BillingLetterSender {
  private final MailSender mailer;

  @EventListener
  public void send(BillingLetter letter) {
    try {
      if (letter.owner()) {
        String owner = Mail.ownerMailbox();
        if (owner.isEmpty()) {
          log.warn("[billing] letter of event {} for the owner, but FEEDBACK_TO is not set", letter.event());
          return;
        }
        mailer.send(new MailSender.Outgoing(MailKind.BILLING, Mail.ownerFrom(), owner, null, letter.subject(), letter.text(), null, null, List.of(), Map.of()));
      } else {
        mailer.send(MailSender.Outgoing.toFamily(MailKind.BILLING, letter.to(), letter.subject(), letter.text()));
      }
    } catch (RuntimeException err) {
      log.error("[billing] letter of event {} not sent: {}", letter.event(), err.getMessage());
    }
  }
}
