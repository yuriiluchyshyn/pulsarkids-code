package com.pulsarkids.api.service.billing.stripe;

import com.pulsarkids.api.core.billing.subscription.Directory;
import com.pulsarkids.api.core.billing.subscription.PaymentSchedule;
import com.pulsarkids.api.core.billing.subscription.Plan;
import com.pulsarkids.api.core.billing.subscription.PlanOf;
import com.pulsarkids.api.service.billing.catalog.CatalogService;
import static com.pulsarkids.api.core.billing.subscription.SubscriptionMeta.ACTIVE;
import static com.pulsarkids.api.core.billing.subscription.SubscriptionMeta.SUBSCRIPTIONS_READ;
import static com.pulsarkids.api.core.billing.subscription.SubscriptionMeta.TRIALING;

import com.pulsarkids.api.core.plans.Plans;
import com.pulsarkids.api.model.billing.BillingMode;
import com.stripe.exception.StripeException;
import com.stripe.model.Coupon;
import com.stripe.model.Customer;
import com.stripe.model.Discount;
import com.stripe.model.Invoice;
import com.stripe.model.Subscription;
import com.stripe.param.CustomerListParams;
import com.stripe.param.InvoiceCreatePreviewParams;
import com.stripe.param.SubscriptionListParams;
import java.time.Instant;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

/**
 * What Stripe said of each customer, kept for a minute (a webhook or a change made here drops it sooner): the plan,
 * the next payments, and the owner's list of every customer.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class PlanCache {
  private static final long PAGE = 100;
  /** How long the admin's list of every customer and subscription is trusted. */
  private static final long DIRECTORY_TTL_MS = 60_000;
  /** How long what Stripe said of a customer is trusted (a webhook drops it sooner). */
  private static final long PLAN_TTL_MS = 60_000;
  private static final String EXPAND_SCHEDULE = "data.schedule";
  private static final String EXPAND_DISCOUNT_CODE = "data.discounts.promotion_code";
  private static final String EXPAND_DISCOUNT_COUPON = "data.discounts.source.coupon";

  private final BillingService billing;
  private final CatalogService catalogs;
  private final StripeCustomers customers;

  private record Kept(Plan plan, long at) {}

  private final Map<String, Kept> plans = new ConcurrentHashMap<>();

  /** The next payments of each customer's Family, read with its plan and dropped with it. */
  private final Map<String, PaymentSchedule.Payments> payments = new ConcurrentHashMap<>();

  static String key(BillingMode mode, String customerId) {
    return mode.wire() + ":" + customerId;
  }

  /** The next payments of a plan's subscription, read with the plan; null — none known. */
  public PaymentSchedule.Payments nextPayments(Plan plan) {
    return payments.get(key(plan.mode(), plan.customerId()));
  }

  /** What was kept of a customer is dropped: Stripe told that something changed, or a change was just made here. */
  public void forget(String customerId) {
    if (customerId == null) return;
    for (BillingMode mode : BillingMode.values()) {
      plans.remove(key(mode, customerId));
      payments.remove(key(mode, customerId));
    }
    directories.clear();
  }

  public Plan read(int parentId) throws StripeException {
    BillingMode mode = billing.mode();
    String customer = customers.customerOf(parentId, mode);
    if (customer == null) return Plan.none(mode, null, false);
    Kept kept = plans.get(key(mode, customer));
    if (kept != null && System.currentTimeMillis() - kept.at() < PLAN_TTL_MS) return kept.plan();
    Plan read = read(mode, customer);
    plans.put(key(mode, customer), new Kept(read, System.currentTimeMillis()));
    return read;
  }

  /** The last thing Stripe said of the account, however old — for when Stripe cannot be asked. */
  public Plan lastKnown(int parentId) {
    BillingMode mode = billing.mode();
    String customer = customers.customerOf(parentId, mode);
    Kept kept = customer == null ? null : plans.get(key(mode, customer));
    return kept == null ? null : kept.plan();
  }

  public Plan read(BillingMode mode, String customerId) throws StripeException {
    List<Subscription> subscriptions = billing.client(mode).v1().subscriptions().list(SubscriptionListParams.builder()
        .setCustomer(customerId)
        .setStatus(SubscriptionListParams.Status.ALL)
        .setLimit(SUBSCRIPTIONS_READ)
        .addExpand(EXPAND_DISCOUNT_COUPON)
        .addExpand(EXPAND_DISCOUNT_CODE)
        .addExpand(EXPAND_SCHEDULE)
        .build()).getData();
    Plan plan = PlanOf.planOf(mode, customerId, subscriptions, catalogs.catalog(mode));
    PaymentSchedule.Payments next = paymentsOf(mode, plan, subscriptions);
    if (next == null) payments.remove(key(mode, customerId));
    else payments.put(key(mode, customerId), next);
    return plan;
  }

  /**
   * What a paid Family will charge next and after that — Stripe's preview of its next invoice (trial, free weeks a
   * code gave, every discount counted) and the price after it. Null for a gift, a plan set to end or one not paid; a
   * preview Stripe refuses leaves the plan without it rather than failing.
   */
  private PaymentSchedule.Payments paymentsOf(BillingMode mode, Plan plan, List<Subscription> subscriptions) {
    if (!plan.paying() || plan.cancelAtPeriodEnd() || plan.next() != null || plan.subscriptionId() == null) return null;
    if (!TRIALING.equals(plan.status()) && !ACTIVE.equals(plan.status())) return null;
    Instant next = TRIALING.equals(plan.status()) && plan.trialEnd() != null ? plan.trialEnd() : plan.periodEnd();
    if (next == null) return null;
    Subscription current = subscriptions.stream().filter((s) -> plan.subscriptionId().equals(s.getId())).findFirst().orElse(null);
    if (current == null) return null;
    try {
      Invoice preview = billing.client(mode).v1().invoices().createPreview(InvoiceCreatePreviewParams.builder()
          .setCustomer(plan.customerId())
          .setSubscription(plan.subscriptionId())
          .build());
      long discounted = 0;
      if (preview.getTotalDiscountAmounts() != null) for (Invoice.TotalDiscountAmount off : preview.getTotalDiscountAmounts()) discounted += off.getAmount() == null ? 0 : off.getAmount();
      List<Discount> discounts = new ArrayList<>();
      for (Discount discount : current.getDiscountObjects() == null ? List.<Discount>of() : current.getDiscountObjects()) {
        Coupon coupon = discount.getSource() == null ? null : discount.getSource().getCouponObject();
        if (coupon != null && !Plans.fullDiscount(coupon.getPercentOff())) discounts.add(discount);
      }
      return PaymentSchedule.of(next, plan.period(), preview.getSubtotal() == null ? 0 : preview.getSubtotal(), discounted,
          preview.getTotal() == null ? 0 : preview.getTotal(), preview.getCurrency(), discounts);
    } catch (StripeException err) {
      log.warn("[billing] next payments of {} not previewed: {}", plan.subscriptionId(), err.getMessage());
      return null;
    }
  }

  private final Map<BillingMode, Directory> directories = new ConcurrentHashMap<>();

  public Directory directory(BillingMode mode) throws StripeException {
    Directory kept = directories.get(mode);
    if (kept != null && System.currentTimeMillis() - kept.at() < DIRECTORY_TTL_MS) return kept;
    Map<String, Customer> customers = new HashMap<>();
    for (Customer customer : billing.client(mode).v1().customers().list(CustomerListParams.builder().setLimit(PAGE).build()).autoPagingIterable()) {
      customers.put(customer.getId(), customer);
    }
    Map<String, List<Subscription>> subscriptions = new HashMap<>();
    for (Subscription subscription : billing.client(mode).v1().subscriptions().list(SubscriptionListParams.builder()
        .setLimit(PAGE).addExpand(EXPAND_DISCOUNT_COUPON).addExpand(EXPAND_DISCOUNT_CODE).build()).autoPagingIterable()) {
      subscriptions.computeIfAbsent(subscription.getCustomer(), (id) -> new ArrayList<>()).add(subscription);
    }
    Directory read = new Directory(customers, subscriptions, System.currentTimeMillis());
    directories.put(mode, read);
    return read;
  }

  /** Customers known to have had a subscription — once true it stays so. */
  private final Set<String> knownToHaveHad = ConcurrentHashMap.newKeySet();

  /** Whether a customer with no subscription now had one before (then it is on the free plan, not yet to choose). */
  public boolean hadOne(BillingMode mode, String customerId) throws StripeException {
    String key = key(mode, customerId);
    if (knownToHaveHad.contains(key)) return true;
    boolean had = !billing.client(mode).v1().subscriptions().list(SubscriptionListParams.builder()
        .setCustomer(customerId).setStatus(SubscriptionListParams.Status.ALL).setLimit(1L).build()).getData().isEmpty();
    if (had) knownToHaveHad.add(key);
    return had;
  }
}
