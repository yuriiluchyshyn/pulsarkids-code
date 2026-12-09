package com.pulsarkids.api.mail.service.letters;

import com.pulsarkids.api.mail.service.delivery.MailSender;
import com.pulsarkids.api.core.billing.Billing;
import com.pulsarkids.api.mail.model.MailKind;
import com.pulsarkids.api.mail.model.MailTemplate;
import com.pulsarkids.api.model.Lang;
import com.pulsarkids.api.model.Text;
import com.pulsarkids.api.model.billing.WithdrawalReceived;
import com.pulsarkids.api.service.i18n.Messages;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.time.format.FormatStyle;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Service;

/**
 * The receipt of a withdrawal from the contract (EU 2011/83, art. 11a(3)): sent at once, by email (a durable medium),
 * saying what was declared, of which contract, and the date and time it was received. Ours,
 * not Stripe's: Stripe knows only a cancelled subscription and a refund, and sends its own letter about the refund.
 *
 * The letter is a template kept in Brevo (`withdrawal-uk`, `withdrawal-en`, `withdrawal-pl`; their source is
 * `pulsar-kids-mail-templates/email-templates/<lang>/withdrawal.html`, put into Brevo by `scripts/brevo-templates.mjs`); this fills its
 * variables. A letter that did not go is logged for the owner to send by hand — the withdrawal itself still stands.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class WithdrawalLetter {
  private final MailSender sender;
  private final Messages messages;

  @EventListener
  public void received(WithdrawalReceived withdrawal) {
    Lang lang = withdrawal.lang();
    DateTimeFormatter day = DateTimeFormatter.ofLocalizedDate(FormatStyle.LONG).withLocale(lang.locale()).withZone(ZoneOffset.UTC);
    DateTimeFormatter moment = DateTimeFormatter.ofLocalizedDateTime(FormatStyle.LONG, FormatStyle.SHORT).withLocale(lang.locale()).withZone(ZoneOffset.UTC);
    String period = messages.of("year".equals(withdrawal.period()) ? Text.WITHDRAWAL_YEAR : Text.WITHDRAWAL_MONTH, lang);
    String started = withdrawal.startedAt() == null ? "" : day.format(withdrawal.startedAt());
    String contract = messages.of(Text.WITHDRAWAL_CONTRACT, lang, withdrawal.planName(), period, started);
    String at = moment.format(withdrawal.at()) + " UTC";
    String refund = withdrawal.refunded() > 0 && withdrawal.currency() != null
        ? messages.of(Text.WITHDRAWAL_REFUND, lang, Billing.formatAmount(withdrawal.refunded(), withdrawal.currency(), lang))
        : messages.of(Text.WITHDRAWAL_NO_REFUND, lang);
    Map<String, String> variables = Map.of("USER_EMAIL", withdrawal.email(), "CONTRACT", contract, "RECEIVED_AT", at, "REFUND", refund, MailTemplate.LANG, lang.wire());
    try {
      sender.sendTemplate(MailKind.WITHDRAWAL, withdrawal.email(), MailTemplate.WITHDRAWAL.getBrevoName(), variables,
          messages.of(Text.WITHDRAWAL_SUBJECT, lang), messages.of(Text.WITHDRAWAL_JOURNAL, lang, at, contract, withdrawal.email(), refund));
    } catch (RuntimeException err) {
      log.error("[mail] the receipt of a withdrawal by {} ({}, {}) did not go — send it by hand: {}", withdrawal.email(), contract, at, err.getMessage());
    }
  }
}
