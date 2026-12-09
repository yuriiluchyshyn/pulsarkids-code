package com.pulsarkids.api.service.billing.subscription.cancel;

import com.pulsarkids.api.core.billing.CatalogCoupons;
import com.pulsarkids.api.core.billing.subscription.Retention;
import com.pulsarkids.api.core.billing.subscription.Withdrawn;
import com.pulsarkids.api.service.billing.subscription.CurrentPlanService;
import com.pulsarkids.api.core.billing.subscription.Plan;
import com.pulsarkids.api.service.billing.stripe.PlanCache;
import com.pulsarkids.api.core.billing.subscription.PlanOf;
import com.pulsarkids.api.service.billing.stripe.Schedules;
import com.pulsarkids.api.service.billing.catalog.CatalogService;
import static com.pulsarkids.api.core.billing.subscription.SubscriptionMeta.META_AFTER_CANCEL;
import static com.pulsarkids.api.core.billing.subscription.SubscriptionMeta.META_FREE_FROM;
import static com.pulsarkids.api.core.billing.subscription.SubscriptionMeta.META_PARENT;
import static com.pulsarkids.api.core.billing.subscription.SubscriptionMeta.META_REMOVE_CHILDREN;
import static com.pulsarkids.api.core.billing.subscription.SubscriptionMeta.META_RETENTION;

import com.pulsarkids.api.core.billing.Catalog;
import com.pulsarkids.api.model.ApiError;
import com.pulsarkids.api.model.HttpError;
import com.pulsarkids.api.model.Wire;
import com.pulsarkids.api.model.billing.AfterCancel;
import com.pulsarkids.api.model.billing.BillingPeriod;
import com.pulsarkids.api.model.billing.CancelReason;
import com.pulsarkids.api.model.plans.Access;
import com.pulsarkids.api.service.billing.stripe.BillingService;
import com.stripe.exception.StripeException;
import com.stripe.model.Coupon;
import com.stripe.model.Discount;
import com.stripe.model.Invoice;
import com.stripe.model.InvoicePayment;
import com.stripe.model.Subscription;
import com.stripe.param.InvoiceListParams;
import com.stripe.param.InvoicePaymentListParams;
import com.stripe.param.RefundCreateParams;
import com.stripe.param.SubscriptionCancelParams;
import com.stripe.param.SubscriptionUpdateParams;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

/**
 * A plan ended by the family: at the end of the period, with a discount to stay offered once, or withdrawn from in the
 * first 14 days (EU 2011/83, art. 9 and 11a).
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class CancellationService {
  /** On a Family withdrawn from: when (ISO) — Stripe keeps it, as the account itself is erased. */
  static final String META_WITHDRAWN_AT = "withdrawn_at";
  /** What Stripe keeps of what a family wrote when cancelling. */
  private static final int COMMENT_MAX = 500;

  private final BillingService billing;
  private final CatalogService catalogs;
  private final CurrentPlanService currentPlans;
  private final PlanCache cache;
  private final Schedules schedules;

/** How long the right of withdrawal lasts from the start of Family. */
  static final java.time.Duration WITHDRAWAL_PERIOD = java.time.Duration.ofDays(14);

  /**
   * Family is set to end with its paid period: it works as it is until then, nothing more is charged, and Stripe is told why (`cancellation_details`). A
   * trial ends at its end, with nothing charged. What comes after is written on the subscription, for when it ends
   * (`endedBy`, the webhook): `FREE` — Basic (a customer that had a subscription falls back to it, `planOf`), and the
   * children Basic has no room for (`childrenToRemove`) are deleted; `NONE` — no plan at all, and every child is
   * deleted. «Відновити підписку» (`setCancel(false)`) takes it all back.
   */
  public boolean cancelAtPeriodEnd(int parentId, CancelReason reason, String comment, AfterCancel then, List<String> childrenToRemove) throws StripeException {
    Plan plan = currentPlans.familyOrFail(parentId);
    // A gift is not cancelled here (nothing is paid for it): the caller refuses.
    if (plan.access() == Access.MAX) return false;
    SubscriptionUpdateParams.CancellationDetails.Builder why = SubscriptionUpdateParams.CancellationDetails.builder();
    if (reason != null) why.setFeedback(SubscriptionUpdateParams.CancellationDetails.Feedback.valueOf(reason.name()));
    String said = comment == null ? null : comment.strip();
    if (said != null && !said.isEmpty()) why.setComment(said.length() > COMMENT_MAX ? said.substring(0, COMMENT_MAX) : said);
    var client = billing.client();
    schedules.unschedule(plan);
    client.v1().subscriptions().update(plan.subscriptionId(), SubscriptionUpdateParams.builder()
        .setCancelAtPeriodEnd(true)
        .setCancellationDetails(why.build())
        .putMetadata(META_AFTER_CANCEL, then.wire())
        .putMetadata(META_PARENT, String.valueOf(parentId))
        .putMetadata(META_REMOVE_CHILDREN, then == AfterCancel.FREE ? String.join(",", childrenToRemove) : "")
        .build());
    cache.forget(plan.customerId());
    log.info("[billing] account {} set Family to end with its period ({}), then {}", parentId, reason == null ? "no reason" : reason.wire(), then.wire());
    return true;
  }

  /** Until when the family may withdraw from its Family; null — it may not (no paid Family, a gift, 14 days are over). */
  public static Instant withdrawUntil(Plan plan) {
    if (!plan.paying() || plan.startedAt() == null) return null;
    Instant until = plan.startedAt().plus(WITHDRAWAL_PERIOD);
    return Instant.now().isBefore(until) ? until : null;
  }

  /**
   * The family withdraws from the contract: Family ends at once, and what it paid comes back less the share of the days
   * the service already ran (the terms, §8; Directive 2011/83, art. 14(3)) — a Stripe refund of each paid invoice for
   * the part of its time still ahead; Stripe sends the letter about the refund. Nothing paid (a trial) — nothing
   * refunded. 409 `withdrawal_closed` past the 14 days or for a gift; 409 `no_subscription` without Family.
   */
  public Withdrawn withdraw(int parentId) throws StripeException {
    Plan plan = currentPlans.familyOrFail(parentId);
    if (withdrawUntil(plan) == null) throw new HttpError(ApiError.WITHDRAWAL_CLOSED);
    var client = billing.client();
    Instant now = Instant.now();
    long end = plan.periodEnd() == null ? now.getEpochSecond() : plan.periodEnd().getEpochSecond();
    // Free months given by the owner are no part of what was paid for.
    Subscription held = client.v1().subscriptions().retrieve(plan.subscriptionId());
    if (PlanOf.freeMonths(held) && held.getMetadata().get(META_FREE_FROM) != null) end = Instant.parse(held.getMetadata().get(META_FREE_FROM)).getEpochSecond();
    long refunded = 0;
    String currency = null;
    for (Invoice invoice : client.v1().invoices().list(InvoiceListParams.builder()
        .setSubscription(plan.subscriptionId()).setStatus(InvoiceListParams.Status.PAID).setLimit(20L).build()).getData()) {
      long paid = invoice.getAmountPaid() == null ? 0 : invoice.getAmountPaid();
      if (paid <= 0) continue;
      // The share of the time this invoice paid for that is still ahead.
      long from = invoice.getCreated() == null ? now.getEpochSecond() : invoice.getCreated();
      double ahead = Math.max(0, Math.min(1, (double) (end - now.getEpochSecond()) / Math.max(1, end - from)));
      long amount = Math.min(paid, Math.round(paid * ahead));
      if (amount <= 0) continue;
      for (InvoicePayment payment : client.v1().invoicePayments().list(InvoicePaymentListParams.builder().setInvoice(invoice.getId()).build()).getData()) {
        if (!"paid".equals(payment.getStatus()) || payment.getPayment() == null) continue;
        RefundCreateParams.Builder refund = RefundCreateParams.builder()
            .setAmount(amount)
            .putMetadata(META_PARENT, String.valueOf(parentId))
            .putMetadata("reason", "withdrawal");
        if (payment.getPayment().getPaymentIntent() != null) refund.setPaymentIntent(payment.getPayment().getPaymentIntent());
        else if (payment.getPayment().getCharge() != null) refund.setCharge(payment.getPayment().getCharge());
        else continue;
        client.v1().refunds().create(refund.build());
        refunded += amount;
        currency = invoice.getCurrency();
        break;
      }
    }
    schedules.unschedule(plan);
    client.v1().subscriptions().update(plan.subscriptionId(), SubscriptionUpdateParams.builder()
        .putMetadata(META_WITHDRAWN_AT, now.toString())
        .putMetadata(META_PARENT, String.valueOf(parentId))
        .build());
    client.v1().subscriptions().cancel(plan.subscriptionId(), SubscriptionCancelParams.builder()
        .setProrate(false)
        .setInvoiceNow(false)
        .setCancellationDetails(SubscriptionCancelParams.CancellationDetails.builder().setComment("withdrawal from the contract").build())
        .build());
    cache.forget(plan.customerId());
    log.info("[billing] account {} withdrew from Family: {} {} refunded", parentId, refunded, currency == null ? "" : currency);
    return new Withdrawn(refunded, currency, now, plan.planId(), plan.period(), plan.startedAt());
  }

  /**
   * The family stays and takes the discount offered instead of cancelling: the plan's `retention_coupon_<period>` on
   * its next invoice (a coupon `once`), at most once per subscription. Discounts the subscription already has stay.
   */
  public Retention takeRetention(int parentId) throws StripeException {
    Plan plan = currentPlans.familyOrFail(parentId);
    if (plan.access() == Access.MAX || plan.cancelAtPeriodEnd() || plan.next() != null) return Retention.NOT_FAMILY;
    if (plan.retentionTaken()) return Retention.TAKEN;
    Catalog.Coupon coupon = CatalogCoupons.retentionOf(catalogs.catalog(), plan.planId(), Wire.of(BillingPeriod.class, plan.period()));
    if (coupon == null) return Retention.NONE;
    Subscription subscription = billing.client().v1().subscriptions().retrieve(plan.subscriptionId());
    SubscriptionUpdateParams.Builder update = SubscriptionUpdateParams.builder().putMetadata(META_RETENTION, coupon.id());
    for (String discount : subscription.getDiscounts() == null ? List.<String>of() : subscription.getDiscounts()) {
      update.addDiscount(SubscriptionUpdateParams.Discount.builder().setDiscount(discount).build());
    }
    update.addDiscount(SubscriptionUpdateParams.Discount.builder().setCoupon(coupon.id()).build());
    billing.client().v1().subscriptions().update(subscription.getId(), update.build());
    cache.forget(plan.customerId());
    log.info("[billing] account {} stays with {}", parentId, coupon.id());
    return Retention.GIVEN;
  }

  /**
   * «Відновити підписку»: keep a Family that was set to end with its period — it renews again, and what it was to
   * leave behind (no plan, the children to delete) is forgotten. A lower plan chosen for the end of the period
   * (`moveDown`) is forgotten too.
   */
  public void setCancel(int parentId, boolean cancel) throws StripeException {
    Plan plan = currentPlans.familyOrFail(parentId);
    schedules.unschedule(plan);
    SubscriptionUpdateParams.Builder update = SubscriptionUpdateParams.builder().setCancelAtPeriodEnd(cancel);
    // An empty value takes a key off Stripe's metadata.
    if (!cancel) update.putMetadata(META_AFTER_CANCEL, "").putMetadata(META_REMOVE_CHILDREN, "");
    billing.client().v1().subscriptions().update(plan.subscriptionId(), update.build());
    cache.forget(plan.customerId());
  }
}
