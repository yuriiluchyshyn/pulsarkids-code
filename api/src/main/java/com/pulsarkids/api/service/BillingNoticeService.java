package com.pulsarkids.api.service;

import com.pulsarkids.api.core.Billing;
import com.pulsarkids.api.core.Portals;
import com.pulsarkids.api.core.Seen;
import com.pulsarkids.api.data.entity.Parent;
import com.pulsarkids.api.data.repo.ParentRepository;
import com.pulsarkids.api.model.BillingMode;
import com.pulsarkids.api.model.Lang;
import com.pulsarkids.api.model.Text;
import com.pulsarkids.api.model.Wire;
import com.stripe.exception.StripeException;
import com.stripe.model.Charge;
import com.stripe.model.Dispute;
import com.stripe.model.Event;
import com.stripe.model.Invoice;
import com.stripe.model.Subscription;
import com.stripe.model.SubscriptionItem;
import com.stripe.param.InvoiceCreatePreviewParams;
import java.time.Instant;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.time.format.FormatStyle;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;

/**
 * The letters Stripe's events call for, besides the invoice (`InvoiceService`):
 *
 * - to the family, in the language of the page they paid on: a payment of the subscription did not go through
 *   (`invoice.payment_failed` — what was due, the invoice's page to pay it on, the cabinet to change the card, and
 *   when Stripe tries again or that it will not); the bank asks to confirm a payment (`invoice.payment_action_required`
 *   — 3-D Secure on a renewal); the trial ends in a few days (`customer.subscription.trial_will_end` — when, how much,
 *   and that it can still be cancelled);
 * - to the owner (`FEEDBACK_TO`), in Ukrainian like the admin panel: money was given back (`charge.refunded`), a
 *   family's bank disputes a payment (`charge.dispute.created` — with the day the evidence is due).
 *
 * Stripe may deliver an event again: each one sends its letter once (`Seen`, in memory — nothing of paying is kept in
 * the database; a delivery repeated across a restart may write twice). Everything a letter says
 * is gathered first and the event marked only right before it is sent, so an event that could not be read is
 * answered as not handled and Stripe tries again. The letters themselves are sent by the mail module
 * (`BillingLetter`); one that cannot be sent is logged and never fails the event.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class BillingNoticeService {
  /** Where a family manages the subscription: the cabinet's page of it. */
  static final String SUBSCRIPTION_PATH = "/parent/subscription";
  private static final String DASH = "—";
  private static final String TRIALING = "trialing";
  private static final String YEAR = "year";
  /** A renewal: the only charge made with nobody at the page (a first payment and a top-up for children show their own error). */
  private static final String RENEWAL = "subscription_cycle";
  private static final String DASHBOARD = "https://dashboard.stripe.com/";
  private static final String DASHBOARD_TEST = "test/";
  private static final String DASHBOARD_PAYMENTS = "payments/";

  private static final int REMEMBERED = 10_000;
  private final Seen seen = new Seen(REMEMBERED);
  private final ParentRepository parents;
  private final BillingService billing;
  private final Messages messages;
  /** The mail module sends what is published (`BillingLetter` → `mail/service/BillingLetterSender`). */
  private final ApplicationEventPublisher letters;
  private final TransactionTemplate tx;

  // ---------------------------------------------------------------------------
  // To the family
  // ---------------------------------------------------------------------------

  /** A payment of the subscription did not go through. */
  public void paymentFailed(Event event, Invoice invoice) {
    String to = invoice.getCustomerEmail();
    long due = invoice.getAmountDue() == null ? 0 : invoice.getAmountDue();
    if (due <= 0 || blank(to) || !RENEWAL.equals(invoice.getBillingReason())) return;
    Lang lang = InvoiceService.langOf(invoice);
    String amount = Billing.formatAmount(due, invoice.getCurrency(), lang);
    String pay = orDash(invoice.getHostedInvoiceUrl());
    String subject = messages.of(Text.MAIL_PAYMENT_FAILED_SUBJECT, lang);
    // Stripe names the next attempt; none — it has given up, and the subscription ends as the owner's Dashboard says.
    String body = invoice.getNextPaymentAttempt() != null
        ? messages.of(Text.MAIL_PAYMENT_FAILED_BODY, lang, amount, pay, cabinet(), date(Instant.ofEpochSecond(invoice.getNextPaymentAttempt()), lang))
        : messages.of(Text.MAIL_PAYMENT_FAILED_BODY_LAST, lang, amount, pay, cabinet());
    if (firstTime(event)) toFamily(to, subject, body, event);
  }

  /** The bank wants the payment confirmed (3-D Secure) — on a renewal there is nobody at the page to do it. */
  public void actionRequired(Event event, Invoice invoice) {
    String to = invoice.getCustomerEmail();
    long due = invoice.getAmountDue() == null ? 0 : invoice.getAmountDue();
    if (due <= 0 || blank(to) || blank(invoice.getHostedInvoiceUrl()) || !RENEWAL.equals(invoice.getBillingReason())) return;
    Lang lang = InvoiceService.langOf(invoice);
    String body = messages.of(Text.MAIL_PAYMENT_ACTION_BODY, lang, Billing.formatAmount(due, invoice.getCurrency(), lang), invoice.getHostedInvoiceUrl(), cabinet());
    if (firstTime(event)) toFamily(to, messages.of(Text.MAIL_PAYMENT_ACTION_SUBJECT, lang), body, event);
  }

  /**
   * The trial ends in a few days (Stripe tells three days before): when, what will be charged then — Stripe's own
   * preview of the first invoice, with its discount and tax —, and that it can be cancelled until then. A trial already
   * cancelled gets no letter: nothing will be charged.
   */
  public void trialEnding(Event event, Subscription subscription) throws StripeException {
    if (!TRIALING.equals(subscription.getStatus()) || Boolean.TRUE.equals(subscription.getCancelAtPeriodEnd()) || subscription.getCancelAt() != null) return;
    if (subscription.getTrialEnd() == null) return;
    Map<String, String> meta = subscription.getMetadata() == null ? Map.of() : subscription.getMetadata();
    Integer parentId = whole(meta.get(SubscriptionService.META_PARENT));
    Parent parent = parentId == null ? null : tx.execute((status) -> parents.findById(parentId).orElse(null));
    if (parent == null || blank(parent.getEmail())) return;
    Lang lang = Wire.of(Lang.class, meta.get(BillingService.META_LANG));
    if (lang == null) lang = Lang.FALLBACK;
    BillingMode mode = BillingMode.ofLivemode(subscription.getLivemode());
    if (!billing.configured(mode)) {
      log.warn("[billing] trial of {} ends, but Stripe's {} key is not set: no letter", subscription.getId(), mode.wire());
      return;
    }
    Invoice preview = billing.client(mode).v1().invoices()
        .createPreview(InvoiceCreatePreviewParams.builder().setSubscription(subscription.getId()).build());
    long total = preview.getAmountDue() == null ? 0 : preview.getAmountDue();
    String amount = Billing.formatAmount(total, preview.getCurrency(), lang);
    String per = messages.of(YEAR.equals(intervalOf(subscription)) ? Text.MAIL_BILLING_PER_YEAR : Text.MAIL_BILLING_PER_MONTH, lang);
    String body = messages.of(Text.MAIL_TRIAL_ENDING_BODY, lang, date(Instant.ofEpochSecond(subscription.getTrialEnd()), lang), amount, per, cabinet());
    if (firstTime(event)) toFamily(parent.getEmail(), messages.of(Text.MAIL_TRIAL_ENDING_SUBJECT, lang), body, event);
  }

  // ---------------------------------------------------------------------------
  // To the owner
  // ---------------------------------------------------------------------------

  /** Money was given back — from the Dashboard or after a withdrawal: the owner hears of every refund. */
  public void refunded(Event event, Charge charge) {
    long refunded = charge.getAmountRefunded() == null ? 0 : charge.getAmountRefunded();
    if (refunded <= 0) return;
    String who = orDash(charge.getBillingDetails() == null || blank(charge.getBillingDetails().getEmail()) ? charge.getReceiptEmail() : charge.getBillingDetails().getEmail());
    String body = messages.of(Text.MAIL_OWNER_REFUND_BODY, Lang.DEFAULT, Billing.formatAmount(refunded, charge.getCurrency(), Lang.DEFAULT), who, dashboard(charge.getLivemode(), charge.getPaymentIntent()));
    if (firstTime(event)) toOwner(messages.of(Text.MAIL_OWNER_REFUND_SUBJECT, Lang.DEFAULT, modeWord(charge.getLivemode())), body, event);
  }

  /** A family's bank disputes a payment: the money is held, and the evidence has a day it is due by. */
  public void disputed(Event event, Dispute dispute) {
    String due = dispute.getEvidenceDetails() == null || dispute.getEvidenceDetails().getDueBy() == null ? DASH : date(Instant.ofEpochSecond(dispute.getEvidenceDetails().getDueBy()), Lang.DEFAULT);
    long amount = dispute.getAmount() == null ? 0 : dispute.getAmount();
    String body = messages.of(Text.MAIL_OWNER_DISPUTE_BODY, Lang.DEFAULT, Billing.formatAmount(amount, dispute.getCurrency(), Lang.DEFAULT), orDash(dispute.getReason()), due, dashboard(dispute.getLivemode(), dispute.getPaymentIntent()));
    if (firstTime(event)) toOwner(messages.of(Text.MAIL_OWNER_DISPUTE_SUBJECT, Lang.DEFAULT, modeWord(dispute.getLivemode())), body, event);
  }

  // ---------------------------------------------------------------------------

  /** True the first time this event is seen; a second delivery is false. */
  boolean firstTime(Event event) {
    return seen.first(event.getId());
  }

  private void toFamily(String to, String subject, String body, Event event) {
    letters.publishEvent(BillingLetter.toFamily(to, subject, body, event.getId()));
  }

  private void toOwner(String subject, String body, Event event) {
    letters.publishEvent(BillingLetter.toOwner(subject, body, event.getId()));
  }

  private static String cabinet() {
    return Portals.parents() + SUBSCRIPTION_PATH;
  }

  /** The payment in the owner's Dashboard, on its own side of Stripe. */
  static String dashboard(Boolean livemode, String paymentIntent) {
    if (blank(paymentIntent)) return DASHBOARD;
    return DASHBOARD + (Boolean.TRUE.equals(livemode) ? "" : DASHBOARD_TEST) + DASHBOARD_PAYMENTS + paymentIntent;
  }

  private String modeWord(Boolean livemode) {
    return messages.of(Boolean.TRUE.equals(livemode) ? Text.MAIL_OWNER_MODE_LIVE : Text.MAIL_OWNER_MODE_TEST, Lang.DEFAULT);
  }

  private static String intervalOf(Subscription subscription) {
    if (subscription.getItems() == null) return null;
    for (SubscriptionItem item : subscription.getItems().getData()) {
      if (item.getPrice() != null && item.getPrice().getRecurring() != null) return item.getPrice().getRecurring().getInterval();
    }
    return null;
  }

  private static String date(Instant at, Lang lang) {
    return DateTimeFormatter.ofLocalizedDate(FormatStyle.LONG).withLocale(lang.locale()).withZone(ZoneOffset.UTC).format(at);
  }

  private static boolean blank(String text) {
    return text == null || text.isBlank();
  }

  private static String orDash(String text) {
    return blank(text) ? DASH : text;
  }

  private static Integer whole(String text) {
    try {
      return text == null ? null : Integer.valueOf(text.strip());
    } catch (NumberFormatException err) {
      return null;
    }
  }
}
