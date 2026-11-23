package com.pulsarkids.api.promo.model;

import com.pulsarkids.api.model.Wire;

/** What a promo code gives: Family for ever with no paywall (`lifetime_vip`), or — once paying is on — a checkout with nothing to pay, a percentage off, or more days of trial. The last three go through the Stripe promotion code the promo code names (`offer_code`); with no paid mode they only tell where the account came from. */
public enum PromoReward implements Wire {
  LIFETIME_VIP,
  ZERO_PRICE_CHECKOUT,
  PERCENT_DISCOUNT,
  EXTENDED_TRIAL;

  @Override
  public String wire() {
    return name().toLowerCase();
  }
}
