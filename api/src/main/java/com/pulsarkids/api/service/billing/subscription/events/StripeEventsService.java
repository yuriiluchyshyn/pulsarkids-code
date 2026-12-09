package com.pulsarkids.api.service.billing.subscription.events;

import com.pulsarkids.api.core.billing.CatalogProducts;
import com.pulsarkids.api.core.billing.subscription.Ended;
import com.pulsarkids.api.core.billing.subscription.PaidFamily;
import com.pulsarkids.api.service.billing.stripe.PlanCache;
import com.pulsarkids.api.core.billing.subscription.PlanOf;
import com.pulsarkids.api.service.billing.stripe.Schedules;
import com.pulsarkids.api.service.billing.stripe.StripeCustomers;
import com.pulsarkids.api.service.billing.stripe.StripeSubscriptions;
import com.pulsarkids.api.service.billing.catalog.CatalogService;
import static com.pulsarkids.api.core.billing.subscription.SubscriptionMeta.ACTIVE;
import static com.pulsarkids.api.core.billing.subscription.SubscriptionMeta.META_AFTER_CANCEL;
import static com.pulsarkids.api.core.billing.subscription.SubscriptionMeta.META_MOVED;
import static com.pulsarkids.api.core.billing.subscription.SubscriptionMeta.META_MOVED_REMOVE;
import static com.pulsarkids.api.core.billing.subscription.SubscriptionMeta.META_PARENT;
import static com.pulsarkids.api.core.billing.subscription.SubscriptionMeta.META_REMOVE_CHILDREN;
import static com.pulsarkids.api.core.billing.subscription.SubscriptionMeta.TRIALING;

import com.pulsarkids.api.common.text.Parse;
import com.pulsarkids.api.core.plans.Plans;
import com.pulsarkids.api.data.account.ParentRepository;
import com.pulsarkids.api.data.child.profile.ChildRepository;
import com.pulsarkids.api.model.Wire;
import com.pulsarkids.api.model.billing.AfterCancel;
import com.pulsarkids.api.model.billing.BillingMode;
import com.pulsarkids.api.model.billing.PlanChosen;
import com.pulsarkids.api.model.plans.PlanTier;
import com.pulsarkids.api.service.billing.stripe.BillingService;
import com.pulsarkids.api.service.plans.PlansService;
import com.stripe.exception.StripeException;
import com.stripe.model.Coupon;
import com.stripe.model.Discount;
import com.stripe.model.Subscription;
import com.stripe.model.SubscriptionItem;
import com.stripe.model.checkout.Session;
import com.stripe.param.SubscriptionRetrieveParams;
import java.util.List;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;

/** What Stripe's webhooks tell about a subscription, read for the letters and the caches. */
@Slf4j
@Service
@RequiredArgsConstructor
public class StripeEventsService {
  private static final String EXPAND_ONE_DISCOUNT_COUPON = "discounts.source.coupon";

  private final ParentRepository parents;
  private final ChildRepository childProfiles;
  private final BillingService billing;
  private final CatalogService catalogs;
  private final TransactionTemplate tx;
  private final PlansService planRights;
  private final PlanCache cache;
  private final Schedules schedules;
  private final StripeCustomers customers;
  private final StripeSubscriptions stripeSubscriptions;

  /**
   * A subscription that ended after being set to end with its period (2026-11-26): what it was set to leave behind,
   * read from its metadata — or null (one that ended otherwise: unpaid, by the owner, set to end before that day).
   * Only when its customer is the very customer this database keeps for that account on that side of Stripe: the
   * sandbox sends its events to dev as well, and an account's number alone names another family there.
   */
  public Ended endedBy(Subscription subscription) {
    if (subscription == null || !"canceled".equals(subscription.getStatus()) || subscription.getMetadata() == null) return null;
    Map<String, String> meta = subscription.getMetadata();
    AfterCancel then = Wire.of(AfterCancel.class, meta.get(META_AFTER_CANCEL));
    Integer parent = Parse.integer(meta.get(META_PARENT));
    if (then == null || parent == null) return null;
    BillingMode mode = Boolean.TRUE.equals(subscription.getLivemode()) ? BillingMode.LIVE : BillingMode.TEST;
    String customer = customers.customerOf(parent, mode);
    if (customer == null || !customer.equals(subscription.getCustomer())) {
      log.warn("[billing] subscription {} ended for account {}, whose customer here is not {}: nothing deleted", subscription.getId(), parent, subscription.getCustomer());
      return null;
    }
    return new Ended(parent, then, PlanOf.idsOf(meta.get(META_REMOVE_CHILDREN)));
  }

  /**
   * A subscription that has just gone down to the lower plan chosen for it (`moveDown`): the children to delete now —
   * never more than the plan has no room for, should the family have changed meanwhile —, or null. Its schedule has done
   * its work and lets the subscription go, so this is read once.
   */
  public Ended movedBy(Subscription subscription) throws StripeException {
    if (subscription == null || subscription.getSchedule() == null || subscription.getMetadata() == null) return null;
    PlanTier moved = Wire.of(PlanTier.class, subscription.getMetadata().get(META_MOVED));
    Integer parent = Parse.integer(subscription.getMetadata().get(META_PARENT));
    if (moved == null || parent == null) return null;
    BillingMode mode = Boolean.TRUE.equals(subscription.getLivemode()) ? BillingMode.LIVE : BillingMode.TEST;
    String customer = customers.customerOf(parent, mode);
    if (customer == null || !customer.equals(subscription.getCustomer())) {
      log.warn("[billing] subscription {} moved for account {}, whose customer here is not {}: nothing deleted", subscription.getId(), parent, subscription.getCustomer());
      return null;
    }
    SubscriptionItem held = PlanOf.heldItem(subscription, catalogs.catalog(mode));
    if (held == null || CatalogProducts.tierOf(catalogs.catalog(mode), held.getPrice().getProduct()) != moved) return null;
    long over = 0;
    if (!planRights.of(moved).unlimitedChildren()) {
      over = tx.execute((status) -> childProfiles.countByParentId(parent)) - CatalogProducts.childrenIncluded(catalogs.catalog(mode), held.getPrice().getProduct());
    }
    List<String> own = PlanOf.idsOf(subscription.getMetadata().get(META_MOVED_REMOVE)).stream()
        .filter((id) -> Boolean.TRUE.equals(tx.execute((status) -> childProfiles.existsByIdAndParentId(id, parent)))).toList();
    return new Ended(parent, AfterCancel.FREE, own.subList(0, (int) Math.min(own.size(), Math.max(0, over))));
  }

  /** The schedule of a subscription that moved has nothing more to do: the subscription goes on by itself. */
  public void settled(Subscription subscription) throws StripeException {
    schedules.release(Boolean.TRUE.equals(subscription.getLivemode()) ? BillingMode.LIVE : BillingMode.TEST, subscription.getSchedule());
    cache.forget(subscription.getCustomer());
  }

  /**
   * A live Family the family pays for — not Basic, not a gift (a coupon 100 % off: a founder's or a code's; the owner's
   * months) — or null. Read for the funnel's events from Stripe's webhook (`trial_started`, `subscription_cancelled`);
   * the webhook's copy carries no coupons, so Stripe is asked for them.
   */
  public PaidFamily paidFamily(Subscription event) throws StripeException {
    if (event == null || !Boolean.TRUE.equals(event.getLivemode()) || event.getMetadata() == null || PlanOf.giftMonths(event)) return null;
    Integer parent = Parse.integer(event.getMetadata().get(META_PARENT));
    if (parent == null) return null;
    SubscriptionItem item = PlanOf.paidItem(event, catalogs.catalog(BillingMode.LIVE));
    if (item == null) return null;
    Subscription full = billing.client(BillingMode.LIVE).v1().subscriptions().retrieve(event.getId(),
        SubscriptionRetrieveParams.builder().addExpand(EXPAND_ONE_DISCOUNT_COUPON).build());
    for (Discount discount : full.getDiscountObjects() == null ? List.<Discount>of() : full.getDiscountObjects()) {
      Coupon coupon = discount.getSource() == null ? null : discount.getSource().getCouponObject();
      if (coupon != null && Plans.fullDiscount(coupon.getPercentOff())) return null;
    }
    String period = item.getPrice().getRecurring() == null ? null : item.getPrice().getRecurring().getInterval();
    Subscription.CancellationDetails why = event.getCancellationDetails();
    String reason = why == null ? null : why.getFeedback() != null ? why.getFeedback() : why.getReason();
    return new PaidFamily(parent, period, reason);
  }

  /**
   * The plan a subscription has just begun or moved to (`PlanChosen`), or null: it is active or in its trial, and it
   * was made now (`created`), its first payment went through (`status` was incomplete), or its plan is another one
   * (`items` with another plan's product — more children on the same plan are no new plan), and its customer is the
   * one this database keeps for that account (the sandbox sends its events to every database). `previous` — Stripe's
   * `previous_attributes` of the event.
   */
  public PlanChosen chosen(Subscription subscription, Map<String, Object> previous, boolean created) throws StripeException {
    String status = subscription.getStatus();
    if (!ACTIVE.equals(status) && !TRIALING.equals(status)) return null;
    BillingMode mode = BillingMode.ofLivemode(subscription.getLivemode());
    return PlanOf.chosenIn(subscription, previous, created, catalogs.catalog(mode), (parent) -> customers.customerOf(parent, mode));
  }

/** A checkout was completed: the customer is the account's, and the Basic subscription Family replaces ends. */
  public void checkoutCompleted(Session session) throws StripeException {
    Integer parentId = Parse.integer(session.getClientReferenceId());
    if (parentId == null || session.getSubscription() == null || session.getCustomer() == null) return;
    BillingMode mode = BillingMode.ofLivemode(session.getLivemode());
    if (customers.customerOf(parentId, mode) == null && Boolean.TRUE.equals(tx.execute((status) -> parents.existsById(parentId)))) customers.keepCustomer(parentId, mode, session.getCustomer());
    stripeSubscriptions.endOthers(mode, session.getCustomer(), session.getSubscription());
  }

  /** A subscription was made, changed or ended: what was kept of its customer is dropped, and Stripe is asked anew. */
  public void sync(Subscription subscription) {
    cache.forget(subscription.getCustomer());
  }
}
