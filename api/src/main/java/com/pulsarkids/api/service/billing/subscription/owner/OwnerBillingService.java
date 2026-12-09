package com.pulsarkids.api.service.billing.subscription.owner;

import com.pulsarkids.api.model.billing.BillingFields;
import com.pulsarkids.api.core.billing.subscription.PlanSet;
import com.pulsarkids.api.core.billing.subscription.Directory;
import com.pulsarkids.api.core.billing.subscription.Plan;
import com.pulsarkids.api.service.billing.stripe.PlanCache;
import com.pulsarkids.api.core.billing.subscription.PlanOf;
import com.pulsarkids.api.service.billing.stripe.StripeCustomers;
import com.pulsarkids.api.service.billing.stripe.StripeSubscriptions;
import com.pulsarkids.api.service.billing.subscription.cancel.CancellationService;
import com.pulsarkids.api.service.billing.catalog.CatalogService;
import static com.pulsarkids.api.core.billing.subscription.SubscriptionMeta.META_FREE_FROM;
import static com.pulsarkids.api.core.billing.subscription.SubscriptionMeta.META_FREE_MONTHS;
import static com.pulsarkids.api.core.billing.subscription.SubscriptionMeta.META_PARENT;
import static com.pulsarkids.api.core.billing.subscription.SubscriptionMeta.META_SET_BY;
import static com.pulsarkids.api.core.billing.subscription.SubscriptionMeta.META_SIGNUP_OFFER;
import static com.pulsarkids.api.core.billing.subscription.SubscriptionMeta.META_SIGNUP_PROMO;
import static com.pulsarkids.api.core.billing.subscription.SubscriptionMeta.OVERDUE;
import static com.pulsarkids.api.core.billing.subscription.SubscriptionMeta.TRIALING;

import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.core.account.Consoles;
import com.pulsarkids.api.core.billing.Catalog;
import com.pulsarkids.api.data.account.Parent;
import com.pulsarkids.api.data.account.ParentRepository;
import com.pulsarkids.api.model.ApiError;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.model.HttpError;
import com.pulsarkids.api.model.Lang;
import com.pulsarkids.api.model.Wire;
import com.pulsarkids.api.model.billing.AfterCancel;
import com.pulsarkids.api.model.billing.BillingMode;
import com.pulsarkids.api.model.billing.GiftSource;
import com.pulsarkids.api.model.plans.Access;
import com.pulsarkids.api.model.plans.PlanTier;
import com.pulsarkids.api.service.billing.stripe.BillingService;
import com.stripe.exception.StripeException;
import com.stripe.model.Customer;
import com.stripe.model.Subscription;
import com.stripe.param.SubscriptionUpdateParams;
import java.time.Instant;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;

/** The owner's side of billing: every account's plan, the plan set by hand, and free months given. */
@Slf4j
@Service
@RequiredArgsConstructor
public class OwnerBillingService {
  /** How many months the owner may give at once. */
  private static final Set<Integer> GIFT_MONTHS = Set.of(1, 2);
  private static final String OWNER = "owner";

  private final ParentRepository parents;
  private final BillingService billing;
  private final CatalogService catalogs;
  private final TransactionTemplate tx;
  private final CancellationService cancellations;
  private final PlanCache cache;
  private final StripeCustomers customers;
  private final StripeSubscriptions stripeSubscriptions;

  /**
   * Every account's plan on the chosen side of Stripe for the admin page, by parent id — and the codes it came with
   * (the customer's metadata). Stripe out of reach: nothing (the page says no plan).
   */
  public Map<Integer, Map<String, Object>> adminViews() {
    Map<Integer, Map<String, Object>> out = new HashMap<>();
    BillingMode mode = billing.mode();
    if (!billing.configured(mode)) return out;
    try {
      Directory directory = cache.directory(mode);
      Catalog.View view = catalogs.catalog(mode);
      for (Parent parent : tx.execute((status) -> parents.findAll())) {
        String customerId = customers.customerOf(parent, mode);
        if (customerId == null) continue;
        List<Subscription> current = directory.subscriptions().getOrDefault(customerId, List.of());
        Plan plan = current.isEmpty() ? Plan.none(mode, customerId, cache.hadOne(mode, customerId)) : PlanOf.planOf(mode, customerId, current, view);
        Customer customer = directory.customers().get(customerId);
        Map<String, String> meta = customer == null || customer.getMetadata() == null ? Map.of() : customer.getMetadata();
        out.put(parent.getId(), Json.map(
            BillingFields.ACCESS, plan.access().wire(),
            Fields.STATUS, plan.status(),
            Fields.PERIOD, plan.period(),
            Fields.CHILDREN, plan.access() == Access.MAX ? null : plan.children(),
            BillingFields.PERIOD_END, Json.iso(plan.periodEnd()),
            BillingFields.TRIAL_END, Json.iso(plan.trialEnd()),
            BillingFields.CANCEL_AT_PERIOD_END, plan.cancelAtPeriodEnd(),
            BillingFields.GIFT, plan.gift() == null ? null : plan.gift().wire(),
            BillingFields.GIFT_CODE, plan.giftCode(),
            BillingFields.GIFT_UNTIL, Json.iso(plan.giftUntil()),
            Fields.OFFER, meta.get(META_SIGNUP_OFFER),
            BillingFields.PROMO_CODE, meta.get(META_SIGNUP_PROMO),
            BillingFields.STRIPE_CUSTOMER_ID, customerId));
      }
    } catch (StripeException err) {
      log.error("[billing] the admin's plans not read from Stripe ({}): {}", mode.wire(), err.getMessage());
    }
    return out;
  }

  /**
   * How many subscriptions charge money on a side of Stripe (Family in trial, paid or retried, and not a gift) —
   * Stripe goes on charging them whatever the paid mode, and whichever side the owner chose. -1 — Stripe not asked.
   */
  public long chargingSubscriptions(BillingMode mode) {
    if (!billing.configured(mode)) return 0;
    try {
      Directory directory = cache.directory(mode);
      Catalog.View view = catalogs.catalog(mode);
      return directory.subscriptions().entrySet().stream()
          .map((entry) -> PlanOf.planOf(mode, entry.getKey(), entry.getValue(), view))
          .filter(Plan::paying)
          .count();
    } catch (StripeException err) {
      log.error("[billing] subscriptions not counted ({}): {}", mode.wire(), err.getMessage());
      return -1;
    }
  }

  /** The account's page in Stripe's dashboard on the chosen side (`Consoles.stripeCustomer`); null — no customer there. */
  public String stripeDashboardPage(int parentId) {
    BillingMode mode = billing.mode();
    String customer = customers.customerOf(parentId, mode);
    return customer == null ? null : Consoles.stripeCustomer(billing.accountId(mode), mode == BillingMode.TEST, customer);
  }

  /**
   * The owner puts an account on the free plan or on Max. A family that pays is left alone until the owner says it was
   * told (`told`); then the free plan begins when its period ends, Max at once (what is left goes to its balance). Basic and Family are bought by the family itself.
   */
  public PlanSet setPlan(int parentId, PlanTier tier, boolean told) throws StripeException {
    if (tier != PlanTier.FREE && tier != PlanTier.MAX) return PlanSet.NO_PLAN;
    Parent parent = tx.execute((status) -> parents.findById(parentId).orElse(null));
    if (parent == null) return PlanSet.NO_ACCOUNT;
    Plan plan = cache.read(parentId);
    if (plan.paying() && !told) return PlanSet.NOTICE_REQUIRED;
    // Down to the free plan as the family itself would go: with the end of the period paid for, nothing deleted.
    if (plan.paying() && tier == PlanTier.FREE) {
      if (!plan.cancelAtPeriodEnd()) cancellations.cancelAtPeriodEnd(parentId, null, null, AfterCancel.FREE, List.of());
      return PlanSet.SET;
    }
    if (plan.access().tier() == tier && plan.subscriptionId() != null) return PlanSet.SET;
    Lang lang = Wire.of(Lang.class, parent.getLang());
    Subscription made = stripeSubscriptions.makeZero(parentId, parent.getEmail(), parent.getCountry(), lang == null ? Lang.FALLBACK : lang, tier, Map.of(META_SET_BY, OWNER));
    if (made == null) return PlanSet.NO_PLAN;
    stripeSubscriptions.endOthers(billing.mode(), made.getCustomer(), made.getId());
    log.info("[billing] the owner put account {} on {} ({})", parentId, tier.wire(), made.getId());
    return PlanSet.SET;
  }

  /**
   * The owner gives 1 or 2 free months of the plan the account pays for: they come after the time already paid for (or
   * after its trial), and the next payment is that much later. A trial's end moved by Stripe — nothing is charged or
   * prorated, the plan, the children and the discounts stay. Refused: no paid plan, one that ends or moves down, a
   * renewal not paid, free months not over yet.
   */
  public void giveMonths(int parentId, int months) throws StripeException {
    if (!GIFT_MONTHS.contains(months)) throw new HttpError(ApiError.INVALID_GIFT);
    if (!Boolean.TRUE.equals(tx.execute((status) -> parents.existsById(parentId)))) throw new HttpError(ApiError.PARENT_NOT_FOUND);
    BillingMode mode = billing.mode();
    // Asked anew: the dates kept in memory may be of before a payment.
    cache.forget(customers.customerOf(parentId, mode));
    Plan plan = cache.read(parentId);
    // An unpaid renewal Stripe has given up on reads as the free plan already.
    if (plan.status() != null && OVERDUE.contains(plan.status())) throw new HttpError(ApiError.GIFT_NOT_PAID);
    if (!plan.paying() || plan.subscriptionId() == null) throw new HttpError(ApiError.GIFT_NO_PLAN);
    if (plan.cancelAtPeriodEnd() || plan.next() != null) throw new HttpError(ApiError.GIFT_PLAN_ENDS);
    if (plan.gift() == GiftSource.FREE_MONTHS) throw new HttpError(ApiError.GIFT_ALREADY);
    Instant from = TRIALING.equals(plan.status()) && plan.trialEnd() != null ? plan.trialEnd() : plan.periodEnd();
    if (from == null) throw new HttpError(ApiError.GIFT_NO_PLAN);
    Instant until = from.atZone(java.time.ZoneOffset.UTC).plusMonths(months).toInstant();
    billing.client(mode).v1().subscriptions().update(plan.subscriptionId(), SubscriptionUpdateParams.builder()
        .setTrialEnd(until.getEpochSecond())
        .setProrationBehavior(SubscriptionUpdateParams.ProrationBehavior.NONE)
        .putMetadata(META_FREE_MONTHS, String.valueOf(months))
        .putMetadata(META_FREE_FROM, from.toString())
        .putMetadata(META_PARENT, String.valueOf(parentId))
        .build());
    cache.forget(plan.customerId());
    log.info("[billing] the owner gave account {} {} free month(s) of {}: paid next on {}", parentId, months, plan.access().wire(), until);
  }
}
