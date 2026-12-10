package com.pulsarkids.api.service.billing.subscription.change;

import com.pulsarkids.api.core.billing.CatalogCoupons;
import com.pulsarkids.api.core.billing.CatalogProducts;
import com.pulsarkids.api.service.billing.subscription.CurrentPlanService;
import com.pulsarkids.api.core.billing.subscription.ItemChange;
import com.pulsarkids.api.core.billing.subscription.ItemChanges;
import com.pulsarkids.api.core.billing.subscription.Plan;
import com.pulsarkids.api.service.billing.stripe.PlanCache;
import com.pulsarkids.api.service.billing.stripe.Schedules;
import com.pulsarkids.api.service.billing.catalog.CatalogService;
import static com.pulsarkids.api.core.billing.subscription.SubscriptionMeta.META_MOVED;
import static com.pulsarkids.api.core.billing.subscription.SubscriptionMeta.META_MOVED_REMOVE;
import static com.pulsarkids.api.core.billing.subscription.SubscriptionMeta.META_PARENT;
import static com.pulsarkids.api.core.billing.subscription.SubscriptionMeta.OVERDUE;

import com.pulsarkids.api.core.billing.Catalog;
import com.pulsarkids.api.data.child.profile.ChildRepository;
import com.pulsarkids.api.model.ApiError;
import com.pulsarkids.api.model.HttpError;
import com.pulsarkids.api.model.Wire;
import com.pulsarkids.api.model.billing.BillingPeriod;
import com.pulsarkids.api.model.plans.Access;
import com.pulsarkids.api.model.plans.PlanTier;
import com.pulsarkids.api.service.billing.stripe.BillingService;
import com.pulsarkids.api.service.marketing.showcase.ShowcaseService;
import com.pulsarkids.api.service.plans.PlansService;
import com.stripe.exception.StripeException;
import com.stripe.model.Discount;
import com.stripe.model.Subscription;
import com.stripe.model.SubscriptionSchedule;
import com.stripe.param.SubscriptionScheduleCreateParams;
import com.stripe.param.SubscriptionScheduleUpdateParams;
import com.stripe.param.SubscriptionUpdateParams;
import java.time.Duration;
import java.util.List;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;

/**
 * A paid plan changed: more or fewer children, another period, or down to a lower plan at the end of the period paid
 * for.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class PlanChangeService {
  private final ChildRepository childProfiles;
  private final BillingService billing;
  private final CatalogService catalogs;
  private final TransactionTemplate tx;
  private final ShowcaseService showcase;
  private final PlansService planRights;
  private final CurrentPlanService currentPlans;
  private final PlanCache cache;
  private final Schedules schedules;

  /** Change the paid plan: how many children, or the period. Stripe prorates. */
  public void change(int parentId, Integer children, BillingPeriod period) throws StripeException {
    Plan plan = currentPlans.familyOrFail(parentId);
    if (plan.next() != null) throw new HttpError(ApiError.PLAN_CHANGING);
    Subscription subscription = billing.client().v1().subscriptions().retrieve(plan.subscriptionId());
    Catalog.View view = catalogs.catalog();
    BillingPeriod nextPeriod = period != null ? period : Wire.of(BillingPeriod.class, plan.period());
    int nextChildren = children != null ? children : plan.children() == null ? CatalogProducts.childrenIncluded(view, plan.planId()) : plan.children();
    // A place in the plan cannot be given up while a child's profile is in it: the profile goes first.
    if (children != null && nextChildren < tx.execute((status) -> childProfiles.countByParentId(parentId))) throw new HttpError(ApiError.CHILDREN_IN_USE);
    Catalog.OrderResult result = Catalog.order(view, plan.planId(), plan.region(), nextPeriod, nextChildren);
    if (result.refusal() == Catalog.Refusal.BAD_CHILDREN) throw new HttpError(ApiError.INVALID_CHILDREN);
    if (result.order() == null) throw new HttpError(ApiError.INVALID_PLAN);
    SubscriptionUpdateParams.Builder update = SubscriptionUpdateParams.builder().setProrationBehavior(SubscriptionUpdateParams.ProrationBehavior.CREATE_PRORATIONS);
    for (ItemChange change : ItemChanges.itemChanges(subscription, view, result.order())) update.addItem(ItemChanges.updateItem(change));
    // Another period: as the showcase offers it to an account with a paid plan (`members`) — switched off is refused,
    // its coupon (the everyday or the season's) is added to the discounts the subscription already has.
    if (period != null && !period.wire().equals(plan.period())) {
      boolean family = CatalogProducts.tierOf(view, plan.planId()) == PlanTier.FAMILY;
      com.pulsarkids.api.model.billing.OfferChoice choice = !family ? com.pulsarkids.api.model.billing.OfferChoice.STANDARD : showcase.active().of(com.pulsarkids.api.model.marketing.ShowcaseAudience.MEMBERS).of(period);
      if (choice == com.pulsarkids.api.model.billing.OfferChoice.OFF) throw new HttpError(ApiError.PERIOD_UNAVAILABLE);
      String coupon = CatalogCoupons.offerCouponId(view, plan.planId(), period, choice);
      if (coupon != null) {
        for (String discount : subscription.getDiscounts() == null ? List.<String>of() : subscription.getDiscounts()) {
          update.addDiscount(SubscriptionUpdateParams.Discount.builder().setDiscount(discount).build());
        }
        update.addDiscount(SubscriptionUpdateParams.Discount.builder().setCoupon(coupon).build());
      }
    }
    billing.client().v1().subscriptions().update(subscription.getId(), update.build());
    cache.forget(plan.customerId());
  }

/**
   * Family goes down to Basic when its paid period (or its trial) ends: until then all is as it is and nothing is charged,
   * that day Stripe's schedule of the subscription puts Basic's price in its place and charges it, and the webhook deletes
   * the children Basic has no room for (`movedBy`). A discount of Family's does not go to Basic. Chosen anew — the choice
   * before it is replaced. Refused: not on Family, set to end, a renewal not paid, more children left than there is room.
   */
  public void moveDown(int parentId, BillingPeriod period, List<String> childrenToRemove) throws StripeException {
    Plan plan = currentPlans.familyOrFail(parentId);
    if (plan.access() != Access.FAMILY || plan.cancelAtPeriodEnd()) throw new HttpError(ApiError.NO_SUBSCRIPTION);
    if (OVERDUE.contains(plan.status())) throw new HttpError(ApiError.PAYMENT_OVERDUE);
    Catalog.View view = catalogs.catalog();
    String basic = CatalogProducts.planId(view, PlanTier.BASIC);
    Catalog.Order order = basic == null ? null : Catalog.order(view, basic, plan.region(), period, CatalogProducts.childrenIncluded(view, basic)).order();
    if (order == null) throw new HttpError(ApiError.INVALID_PLAN);
    long left = tx.execute((status) -> childProfiles.countByParentId(parentId)) - childrenToRemove.stream().distinct().count();
    if (!planRights.of(PlanTier.BASIC).unlimitedChildren() && left > order.children()) throw new HttpError(ApiError.CHILDREN_IN_USE);
    schedules.unschedule(plan);
    var client = billing.client();
    SubscriptionSchedule schedule = client.v1().subscriptionSchedules().create(SubscriptionScheduleCreateParams.builder().setFromSubscription(plan.subscriptionId()).build());
    try {
      SubscriptionSchedule.Phase now = schedule.getPhases().stream()
          .filter((phase) -> phase.getStartDate().equals(schedule.getCurrentPhase().getStartDate())).findFirst().orElseThrow();
      client.v1().subscriptionSchedules().update(schedule.getId(), SubscriptionScheduleUpdateParams.builder()
          .setEndBehavior(SubscriptionScheduleUpdateParams.EndBehavior.RELEASE)
          .setProrationBehavior(SubscriptionScheduleUpdateParams.ProrationBehavior.NONE)
          .addPhase(Schedules.same(now))
          .addPhase(SubscriptionScheduleUpdateParams.Phase.builder()
              .addItem(SubscriptionScheduleUpdateParams.Phase.Item.builder().setPrice(order.planPriceId()).setQuantity(1L).build())
              .setDuration(SubscriptionScheduleUpdateParams.Phase.Duration.builder()
                  .setInterval(period == BillingPeriod.YEAR ? SubscriptionScheduleUpdateParams.Phase.Duration.Interval.YEAR : SubscriptionScheduleUpdateParams.Phase.Duration.Interval.MONTH)
                  .setIntervalCount(1L)
                  .build())
              // Basic's own period begins that day: without this Stripe keeps Family's and does not charge for Basic.
              .setBillingCycleAnchor(SubscriptionScheduleUpdateParams.Phase.BillingCycleAnchor.PHASE_START)
              .setProrationBehavior(SubscriptionScheduleUpdateParams.Phase.ProrationBehavior.NONE)
              .setDiscounts(com.stripe.param.common.EmptyParam.EMPTY)
              .putMetadata(META_PARENT, String.valueOf(parentId))
              .putMetadata(META_MOVED, PlanTier.BASIC.wire())
              .putMetadata(META_MOVED_REMOVE, String.join(",", childrenToRemove))
              .build())
          .build());
    } catch (StripeException err) {
      schedules.release(billing.mode(), schedule.getId());
      throw err;
    } finally {
      cache.forget(plan.customerId());
    }
    log.info("[billing] account {} goes down to Basic ({}) with the end of its period", parentId, period.wire());
  }
}
