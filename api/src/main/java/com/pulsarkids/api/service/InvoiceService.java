package com.pulsarkids.api.service;

import com.pulsarkids.api.core.Billing;
import com.pulsarkids.api.core.Seen;
import com.pulsarkids.api.mail.model.MailKind;
import com.pulsarkids.api.mail.service.MailSender;
import com.pulsarkids.api.model.Lang;
import com.pulsarkids.api.model.Text;
import com.pulsarkids.api.model.Wire;
import com.stripe.model.Invoice;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

/**
 * The letter of every payment. Stripe makes an invoice for each charge of a subscription (its number, its PDF, its
 * page) and keeps it — nothing of it is kept here; when it is paid (`invoice.paid`) the family gets a letter with its
 * links, in the language of the page they paid on — unless the owner switched those letters off (`/admin/settings`,
 * `invoice_emails`). An invoice of nothing (Basic, a gift, the start of a trial) has no letter. Stripe may send the
 * same event again: an invoice is mailed once (`Seen`, in memory).
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class InvoiceService {
  private static final int REMEMBERED = 10_000;

  private final MarketingService marketing;
  private final Messages messages;
  private final MailSender mailer;
  private final Seen mailed = new Seen(REMEMBERED);

  /** What became of a paid invoice: a payment at all, and whether a letter went now. */
  public record Outcome(boolean kept, boolean mailed) {}

  public Outcome paid(Invoice invoice) {
    Long amount = invoice.getAmountPaid();
    if (amount == null || amount <= 0 || invoice.getId() == null) return new Outcome(false, false);
    String to = invoice.getCustomerEmail();
    if (!marketing.invoiceEmailsOn() || to == null || to.isBlank() || !mailed.first(invoice.getId())) return new Outcome(true, false);
    Lang lang = langOf(invoice);
    String number = invoice.getNumber() == null ? "" : invoice.getNumber();
    try {
      mailer.send(MailSender.Outgoing.toFamily(MailKind.INVOICE, to,
          messages.of(Text.MAIL_INVOICE_SUBJECT, lang, number),
          messages.of(Text.MAIL_INVOICE_BODY, lang, Billing.formatAmount(amount, invoice.getCurrency(), lang), number, nullToDash(invoice.getHostedInvoiceUrl()), nullToDash(invoice.getInvoicePdf()))));
      return new Outcome(true, true);
    } catch (Exception err) {
      // Not sent: when Stripe sends the event again, the letter is tried again.
      mailed.forget(invoice.getId());
      log.error("[billing] invoice {} not mailed: {}", invoice.getId(), err.getMessage());
      return new Outcome(true, false);
    }
  }

  /** The language of the page the family paid on — kept with the subscription (`BillingService.META_LANG`). */
  static Lang langOf(Invoice invoice) {
    Map<String, String> meta = invoice.getParent() == null || invoice.getParent().getSubscriptionDetails() == null ? null : invoice.getParent().getSubscriptionDetails().getMetadata();
    Lang lang = meta == null ? null : Wire.of(Lang.class, meta.get(BillingService.META_LANG));
    return lang == null ? Lang.FALLBACK : lang;
  }

  private static String nullToDash(String value) {
    return value == null || value.isBlank() ? "—" : value;
  }
}
