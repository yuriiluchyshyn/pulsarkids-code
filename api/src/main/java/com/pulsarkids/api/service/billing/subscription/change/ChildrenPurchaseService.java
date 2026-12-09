package com.pulsarkids.api.service.billing.subscription.change;

import com.pulsarkids.api.core.billing.CatalogProducts;
import com.pulsarkids.api.core.billing.subscription.ChildrenAdded;
import com.pulsarkids.api.core.billing.subscription.ChildrenQuote;
import com.pulsarkids.api.service.billing.subscription.CurrentPlanService;
import com.pulsarkids.api.core.billing.subscription.ItemChange;
import com.pulsarkids.api.core.billing.subscription.ItemChanges;
import com.pulsarkids.api.core.billing.subscription.Plan;
import com.pulsarkids.api.service.billing.stripe.PlanCache;
import com.pulsarkids.api.service.billing.catalog.CatalogService;
import static com.pulsarkids.api.core.billing.subscription.SubscriptionMeta.EXPAND_LATEST_INVOICE;
import static com.pulsarkids.api.core.billing.subscription.SubscriptionMeta.TRIALING;

import com.pulsarkids.api.core.billing.Catalog;
import com.pulsarkids.api.model.ApiError;
import com.pulsarkids.api.model.HttpError;
import com.pulsarkids.api.model.Lang;
import com.pulsarkids.api.model.Wire;
import com.pulsarkids.api.model.billing.BillingPeriod;
import com.pulsarkids.api.service.billing.stripe.BillingService;
import com.stripe.exception.CardException;
import com.stripe.exception.StripeException;
import com.stripe.model.Invoice;
import com.stripe.model.InvoiceLineItem;
import com.stripe.model.Subscription;
import com.stripe.param.InvoiceCreatePreviewParams;
import com.stripe.param.SubscriptionUpdateParams;
import java.time.Instant;
import java.util.List;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

/**
 * Adding children to Family: what is due now is shown first, and charged when the parent approves that very amount.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class ChildrenPurchaseService {
  /** How long the moment a quote was worked out at may be used for the charge. */
  private static final long PRORATION_DATE_TTL_SECONDS = 30 * 60;

  private final BillingService billing;
  private final CatalogService catalogs;
  private final CurrentPlanService currentPlans;
  private final PlanCache cache;

  private record Quoted(ChildrenQuote quote, Subscription subscription, List<ItemChange> changes, Plan plan) {}

  private Quoted quote(int parentId, int add, Long givenDate) throws StripeException {
    Plan plan = currentPlans.familyOrFail(parentId);
    if (plan.cancelAtPeriodEnd()) throw new HttpError(ApiError.NO_SUBSCRIPTION);
    if (plan.next() != null) throw new HttpError(ApiError.PLAN_CHANGING);
    if (add < 1) throw new HttpError(ApiError.INVALID_CHILDREN);
    Subscription subscription = billing.client().v1().subscriptions().retrieve(plan.subscriptionId());
    Catalog.View view = catalogs.catalog();
    int now = plan.children() == null ? CatalogProducts.childrenIncluded(view, plan.planId()) : plan.children();
    Catalog.OrderResult result = Catalog.order(view, plan.planId(), plan.region(), Wire.of(BillingPeriod.class, plan.period()), now + add);
    if (result.refusal() == Catalog.Refusal.BAD_CHILDREN) throw new HttpError(ApiError.INVALID_CHILDREN);
    if (result.order() == null) throw new HttpError(ApiError.INVALID_PLAN);
    List<ItemChange> changes = ItemChanges.itemChanges(subscription, view, result.order());

    long date = givenDate != null ? givenDate : Instant.now().getEpochSecond();
    InvoiceCreatePreviewParams.SubscriptionDetails.Builder details = InvoiceCreatePreviewParams.SubscriptionDetails.builder()
        .setProrationBehavior(InvoiceCreatePreviewParams.SubscriptionDetails.ProrationBehavior.ALWAYS_INVOICE)
        .setProrationDate(date);
    for (ItemChange change : changes) details.addItem(ItemChanges.previewItem(change));
    Invoice preview = billing.client().v1().invoices().createPreview(InvoiceCreatePreviewParams.builder()
        .setCustomer(subscription.getCustomer())
        .setSubscription(subscription.getId())
        .setSubscriptionDetails(details.build())
        .build());

    boolean trialing = TRIALING.equals(subscription.getStatus());
    long amount = 0;
    if (!trialing && preview.getLines() != null) {
      // Only the prorations are due now; the lines of the next renewal wait for it.
      for (InvoiceLineItem line : preview.getLines().getData()) {
        if (!isProration(line)) continue;
        long due = line.getAmount() == null ? 0 : line.getAmount();
        if (line.getDiscountAmounts() != null) for (InvoiceLineItem.DiscountAmount discount : line.getDiscountAmounts()) due -= discount.getAmount() == null ? 0 : discount.getAmount();
        if (line.getTaxes() != null) for (InvoiceLineItem.Tax tax : line.getTaxes()) if ("exclusive".equals(tax.getTaxBehavior()) && tax.getAmount() != null) due += tax.getAmount();
        amount += due;
      }
    }
    Instant next = trialing ? plan.trialEnd() : plan.periodEnd();
    return new Quoted(new ChildrenQuote(add, now, now + add, Math.max(0, amount), preview.getCurrency(), date, trialing, next), subscription, changes, plan);
  }

  private static boolean isProration(InvoiceLineItem line) {
    return line.getParent() != null && line.getParent().getSubscriptionItemDetails() != null && Boolean.TRUE.equals(line.getParent().getSubscriptionItemDetails().getProration());
  }

  /** What adding `add` children would cost now (nothing is charged or changed). */
  public ChildrenQuote quoteChildren(int parentId, int add) throws StripeException {
    return quote(parentId, add, null).quote();
  }

  /**
   * The parent approved: the children are added and the amount shown is charged by Stripe at once (an invoice of the
   * prorations, paid with the card on the subscription). If the amount is no longer what was shown, or the card is
   * declined, nothing changes. The parent gets a letter about it.
   */
  public ChildrenAdded addChildren(int parentId, int add, long prorationDate, long shownAmount, Lang lang) throws StripeException {
    long now = Instant.now().getEpochSecond();
    if (prorationDate > now + 60 || prorationDate < now - PRORATION_DATE_TTL_SECONDS) throw new HttpError(ApiError.PRICE_CHANGED);
    Quoted quoted = quote(parentId, add, prorationDate);
    if (quoted.quote().amount() != shownAmount) throw new HttpError(ApiError.PRICE_CHANGED);

    SubscriptionUpdateParams.Builder update = SubscriptionUpdateParams.builder()
        .setProrationBehavior(SubscriptionUpdateParams.ProrationBehavior.ALWAYS_INVOICE)
        .setProrationDate(prorationDate)
        // A payment that does not go through leaves the subscription as it was.
        .setPaymentBehavior(SubscriptionUpdateParams.PaymentBehavior.ERROR_IF_INCOMPLETE)
        .addExpand(EXPAND_LATEST_INVOICE);
    for (ItemChange change : quoted.changes()) update.addItem(ItemChanges.updateItem(change));
    Subscription updated;
    try {
      updated = billing.client().v1().subscriptions().update(quoted.subscription().getId(), update.build());
    } catch (CardException err) {
      log.warn("[billing] children not added for account {}: {}", parentId, err.getMessage());
      throw new HttpError(ApiError.PAYMENT_FAILED);
    } catch (StripeException err) {
      if (err.getCode() != null && err.getCode().startsWith("subscription_payment_intent")) throw new HttpError(ApiError.PAYMENT_FAILED);
      throw err;
    }
    cache.forget(quoted.plan().customerId());
    Invoice invoice = updated.getLatestInvoiceObject();
    long charged = quoted.quote().trialing() || invoice == null || invoice.getAmountPaid() == null ? 0 : invoice.getAmountPaid();
    return new ChildrenAdded(charged, quoted.quote().currency());
  }
}
