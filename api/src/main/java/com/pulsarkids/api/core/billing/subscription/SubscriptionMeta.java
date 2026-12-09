package com.pulsarkids.api.core.billing.subscription;


import java.util.Set;
import lombok.AccessLevel;
import lombok.NoArgsConstructor;

/**
 * Stripe's words several parts of billing share: the metadata of our customers and subscriptions, statuses,
 * expansions.
 */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class SubscriptionMeta {
  public static final String META_PARENT = "parent_id";
  /** The code of the link the parent came by (`?offer=`), and the partner's code (`?promo=`) — on the Stripe customer. */
  public static final String META_SIGNUP_OFFER = "signup_offer";
  public static final String META_SIGNUP_PROMO = "signup_promo";
  /** On a subscription: the discount to stay it was given (`retention_coupon_<period>`) — offered once per subscription. */
  public static final String META_RETENTION = "retention_coupon";
  /**
   * On a plan set to end: what comes after it (`AfterCancel`). Always the free plan now; `none` is on subscriptions set
   * to end before there were four plans.
   */
  public static final String META_AFTER_CANCEL = "after_cancel";
  /** On a Family set to end on its way to Basic: the ids of the children Basic has no room for, deleted when it ends. */
  public static final String META_REMOVE_CHILDREN = "remove_children";
  /**
   * On the phase of a schedule that begins when a family goes down to a lower plan (`moveDown`), so on the subscription
   * from that day on: which plan it is, and the ids of the children deleted then.
   */
  public static final String META_MOVED = "moved_plan";
  public static final String META_MOVED_REMOVE = "moved_remove_children";
  /** The coupon of the founders: Family for nothing, for ever. */
  public static final String FOUNDER_COUPON = "FOUNDER_100_FOREVER";
  /** A renewal that was not paid: the subscription waits for its invoice. */
  public static final Set<String> OVERDUE = Set.of("past_due", "unpaid");
  public static final String TRIALING = "trialing";
  /**
   * The owner's free months of the plan the family has (`giveMonths`): how many, and until when what the family itself
   * paid for (or its own trial) lasted — ISO. They hold while the subscription is in the trial the gift made of them.
   */
  public static final String META_FREE_MONTHS = "gift_free_months";
  public static final String META_FREE_FROM = "gift_free_from";
  /** A subscription that charges no more, or never began. */
  public static final Set<String> ENDED = Set.of("canceled", "incomplete_expired", "incomplete");
  public static final String SCHEDULE_ACTIVE = "active";
  public static final String EXPAND_LATEST_INVOICE = "latest_invoice";
  /** How many subscriptions of one customer are read — a family has one or two, a few ended ones at most. */
  public static final long SUBSCRIPTIONS_READ = 20;
  /** Stripe has no such object any more (`No such …`). */
  public static final String GONE = "gone";
  public static final String DELETED = "deleted";
  public static final String ACTIVE = "active";
  /** On a subscription the owner set from the admin panel — a founder put on the free plan is not made a founder again. */
  public static final String META_SET_BY = "set_by";
}
