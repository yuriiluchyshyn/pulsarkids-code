package com.pulsarkids.api.service.billing.stripe;

import com.pulsarkids.api.core.billing.CatalogPrices;
import com.pulsarkids.api.core.billing.CatalogProducts;
import static com.pulsarkids.api.core.billing.subscription.SubscriptionMeta.ACTIVE;
import static com.pulsarkids.api.core.billing.subscription.SubscriptionMeta.ENDED;
import static com.pulsarkids.api.core.billing.subscription.SubscriptionMeta.META_PARENT;
import static com.pulsarkids.api.core.billing.subscription.SubscriptionMeta.SUBSCRIPTIONS_READ;

import com.pulsarkids.api.core.billing.Catalog;
import com.pulsarkids.api.core.billing.subscription.PlanOf;
import com.pulsarkids.api.core.billing.subscription.Remainder;
import com.pulsarkids.api.model.ApiError;
import com.pulsarkids.api.model.HttpError;
import com.pulsarkids.api.model.Lang;
import com.pulsarkids.api.model.billing.BillingMode;
import com.pulsarkids.api.model.billing.BillingPeriod;
import com.pulsarkids.api.model.plans.PlanTier;
import com.pulsarkids.api.service.billing.catalog.CatalogService;
import com.stripe.exception.InvalidRequestException;
import com.stripe.exception.StripeException;
import com.stripe.model.Discount;
import com.stripe.model.Invoice;
import com.stripe.model.Subscription;
import com.stripe.param.InvoiceListParams;
import com.stripe.param.SubscriptionCancelParams;
import com.stripe.param.SubscriptionCreateParams;
import com.stripe.param.SubscriptionListParams;
import java.time.Instant;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

/**
 * Makes and ends subscriptions in Stripe: a plan's price of nothing, a gifted Family, and the end of every other
 * subscription of a customer (what was paid and not used goes back to its balance).
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class StripeSubscriptions {
  private static final String CREDIT_KEY = "gift-remainder-";

  private final BillingService billing;
  private final CatalogService catalogs;
  private final PlanCache cache;
  private final StripeCustomers customers;

  /** A subscription of a plan's price of nothing (the free plan, Max); null — Stripe has no such price. */
  public Subscription makeZero(int parentId, String email, String country, Lang lang, PlanTier tier, Map<String, String> meta) throws StripeException {
    BillingMode mode = billing.mode();
    Catalog.View view = catalogs.catalog(mode);
    Catalog.Price zero = CatalogPrices.zeroPrice(view, tier, PlanOf.regionOf(view, country));
    if (zero == null) {
      log.error("[billing] the {} plan has no price of nothing in Stripe ({}): run scripts/stripe-setup.mjs", tier.wire(), mode.wire());
      return null;
    }
    String customer = customers.ensureCustomer(parentId, email, lang, mode);
    Subscription made = billing.client(mode).v1().subscriptions().create(SubscriptionCreateParams.builder()
        .setCustomer(customer)
        .addItem(SubscriptionCreateParams.Item.builder().setPrice(zero.id()).setQuantity(1L).build())
        .putMetadata(META_PARENT, String.valueOf(parentId))
        .putMetadata(StripeWords.META_LANG, lang.wire())
        .putAllMetadata(meta)
        .build());
    cache.forget(customer);
    return made;
  }

  /** Family for nothing by a code of a coupon free for ever, in the region of the parent's country, yearly, the children the plan includes. */
  public void freeSubscription(int parentId, String email, String country, String promotionCodeId, Lang lang) throws StripeException {
    Catalog.View view = catalogs.catalog();
    String planId = CatalogProducts.paidPlanId(view);
    Catalog.OrderResult result = planId == null ? null : Catalog.order(view, planId, PlanOf.regionOf(view, country), BillingPeriod.YEAR, CatalogProducts.childrenIncluded(view, planId));
    if (result == null || result.order() == null) throw new HttpError(ApiError.INVALID_PLAN);
    freeSubscription(parentId, email, result.order(), promotionCodeId, lang);
  }

  /**
   * Family for nothing, for ever, by a promotion code of a coupon 100 % off for ever: a subscription made straight in
   * Stripe with the code as its discount — no Checkout, no card (nothing is ever due), no trial. Stripe redeems the
   * code: its `times_redeemed` grows and a code of `max_redemptions` is spent there (the owner's codes `FREE-…` are one
   * family each). Stripe refusing the code (spent meanwhile, archived) is `offer_inactive`, as everywhere. The Basic
   * subscription it replaces ends.
   */
  public void freeSubscription(int parentId, String email, Catalog.Order order, String promotionCodeId, Lang lang) throws StripeException {
    BillingMode mode = billing.mode();
    String customer = customers.ensureCustomer(parentId, email, lang, mode);
    SubscriptionCreateParams.Builder params = SubscriptionCreateParams.builder()
        .setCustomer(customer)
        .addItem(SubscriptionCreateParams.Item.builder().setPrice(order.planPriceId()).setQuantity(1L).build())
        .addDiscount(SubscriptionCreateParams.Discount.builder().setPromotionCode(promotionCodeId).build())
        .putMetadata(META_PARENT, String.valueOf(parentId))
        .putMetadata(StripeWords.META_LANG, lang.wire());
    if (order.extraChildren() > 0) params.addItem(SubscriptionCreateParams.Item.builder().setPrice(order.extraPriceId()).setQuantity((long) order.extraChildren()).build());
    Subscription made;
    try {
      made = billing.client(mode).v1().subscriptions().create(params.build());
    } catch (InvalidRequestException err) {
      log.info("[billing] promotion code {} refused by Stripe for account {}: {}", promotionCodeId, parentId, err.getMessage());
      throw new HttpError(ApiError.OFFER_INACTIVE);
    }
    endOthers(mode, customer, made.getId());
  }

  /** Every other subscription of the customer that is still on ends — Basic once Family begins. */
  public void endOthers(BillingMode mode, String customerId, String keep) throws StripeException {
    for (Subscription other : billing.client(mode).v1().subscriptions().list(SubscriptionListParams.builder().setCustomer(customerId).setLimit(SUBSCRIPTIONS_READ).build()).getData()) {
      if (other.getId().equals(keep) || ENDED.contains(other.getStatus())) continue;
      // A paid plan replaced by another: what is left of it goes to the customer's balance, for its next invoice.
      boolean paid = PlanOf.paidItem(other, catalogs.catalog(mode)) != null && ACTIVE.equals(other.getStatus());
      if (paid) cancelToBalance(mode, other.getId());
      else if (PlanOf.freeMonths(other)) cancelGifted(mode, other);
      else billing.client(mode).v1().subscriptions().cancel(other.getId());
      log.info("[billing] subscription {} of customer {} ended: {} replaces it", other.getId(), customerId, keep);
    }
    cache.forget(customerId);
  }

  /**
   * A paid subscription ends now, and Stripe puts what is left of it on the customer's balance: the invoice of the
   * remainder is closed at once (by itself Stripe would close it an hour later).
   */
  private void cancelToBalance(BillingMode mode, String subscriptionId) throws StripeException {
    var client = billing.client(mode);
    client.v1().subscriptions().cancel(subscriptionId, SubscriptionCancelParams.builder().setProrate(true).setInvoiceNow(true).build());
    for (Invoice invoice : client.v1().invoices().list(InvoiceListParams.builder().setSubscription(subscriptionId).setStatus(InvoiceListParams.Status.DRAFT).build()).getData()) {
      client.v1().invoices().finalizeInvoice(invoice.getId());
    }
  }

  /**
   * A subscription in the owner's free months ends now. For Stripe it is in a trial, so nothing is left of it; what the
   * family paid for days still ahead, before the gift began, is put on its balance here.
   */
  private void cancelGifted(BillingMode mode, Subscription subscription) throws StripeException {
    var client = billing.client(mode);
    Remainder left = PlanOf.remainderOf(client.v1().invoices().list(InvoiceListParams.builder()
        .setSubscription(subscription.getId()).setStatus(InvoiceListParams.Status.PAID).setLimit(SUBSCRIPTIONS_READ).build()).getData(), Instant.now());
    if (left.amount() > 0) credit(mode, subscription, left);
    client.v1().subscriptions().cancel(subscription.getId());
  }

  /** Once per subscription: two events of one change, or a try again, must not credit it twice. */
  private void credit(BillingMode mode, Subscription subscription, Remainder left) throws StripeException {
    try {
      billing.client(mode).v1().customers().balanceTransactions().create(subscription.getCustomer(), com.stripe.param.CustomerBalanceTransactionCreateParams.builder()
          .setAmount(-left.amount())
          .setCurrency(left.currency())
          .setDescription("Unused paid time of " + subscription.getId())
          .build(),
          com.stripe.net.RequestOptions.builder().setIdempotencyKey(CREDIT_KEY + subscription.getId()).build());
    } catch (com.stripe.exception.IdempotencyException err) {
      return;
    }
    log.info("[billing] {} {} of {} put on the balance of {}", left.amount(), left.currency(), subscription.getId(), subscription.getCustomer());
  }

}
