package com.pulsarkids.api.model.billing;

import com.pulsarkids.api.model.Wire;

/**
 * What a promotion code of Stripe gives, read off its coupon (`SubscriptionService.rewardOf`): Family for ever with
 * nothing to pay (`lifetime_free` — a coupon 100 % off for ever), a checkout with nothing to pay (100 % for a while),
 * more days of trial (the code's metadata `trial_days`), or a percentage off. The codes are made in Stripe alone.
 */
public enum PromoReward implements Wire {
  LIFETIME_FREE,
  ZERO_PRICE_CHECKOUT,
  PERCENT_DISCOUNT,
  EXTENDED_TRIAL;

  @Override
  public String wire() {
    return name().toLowerCase();
  }
}
