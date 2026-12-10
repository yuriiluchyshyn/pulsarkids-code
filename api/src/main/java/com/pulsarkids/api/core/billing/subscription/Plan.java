package com.pulsarkids.api.core.billing.subscription;

import com.pulsarkids.api.model.billing.AfterCancel;
import com.pulsarkids.api.model.billing.BillingMode;
import com.pulsarkids.api.model.billing.GiftSource;
import com.pulsarkids.api.model.plans.Access;
import java.time.Instant;
import java.util.List;

/**
 * What a customer has in Stripe now: its current subscription (Basic or Family; null — none), and what it gives.
 * `children` — the places of Family (the included and the paid-for ones); `gift` — why Family costs nothing
 * (a coupon 100 % off), with the code it came with.
 */
/**
 * …`afterCancel` — a Family set to end with its period: what comes after it (`AfterCancel`; null — not set to end,
 * or set to end before 2026-11-26), and `childrenToRemove` — the ids of the children deleted when it ends (down to Basic).
 */
public record Plan(BillingMode mode, String customerId, String subscriptionId, Access access, String planId, String period, String region,
    Integer children, String status, Instant trialEnd, Instant periodEnd, boolean cancelAtPeriodEnd, GiftSource gift, String giftCode,
    boolean retentionTaken, AfterCancel afterCancel, List<String> childrenToRemove, Instant startedAt, Instant giftUntil, boolean byOwner,
    Discounted discount, NextPlan next) {
  public static Plan none(BillingMode mode, String customerId, boolean hadOne) {
    return new Plan(mode, customerId, null, hadOne ? Access.FREE : Access.NONE, null, null, null, null, null, null, null, false, null, null, false, null, List.of(), null, null, false, null, null);
  }
  /** A plan over the free one: Basic, Family or Max. */
  public boolean held() {
    return access == Access.BASIC || access == Access.FAMILY || access == Access.MAX;
  }

  /** A plan the family pays for (in trial too). */
  public boolean paying() {
    return access == Access.BASIC || access == Access.FAMILY;
  }
}
