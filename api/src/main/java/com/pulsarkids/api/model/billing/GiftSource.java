package com.pulsarkids.api.model.billing;

import com.pulsarkids.api.model.Wire;

/**
 * Why Family costs a family nothing — read off the coupon of its Stripe subscription (`SubscriptionService.planOf`):
 * a promotion code of a coupon 100 % off (the owner's `FREE-…`, a partner's code), or being a founder — an account
 * made before the paid mode was first switched on, given `FOUNDER_100_FOREVER` once.
 */
public enum GiftSource implements Wire {
  PROMO,
  FOUNDER,
  /** The owner's «Безкоштовно 2 місяці» from the admin panel: a Family in a trial of 2 months, with no card (2026-11-26). */
  MONTHS,
  /** The owner's 1 or 2 free months of the plan the family already has: its next payment is put off (`SubscriptionService.giveMonths`). */
  FREE_MONTHS;

  @Override
  public String wire() {
    return name().toLowerCase();
  }
}
