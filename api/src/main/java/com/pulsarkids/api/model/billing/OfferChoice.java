package com.pulsarkids.api.model.billing;

import com.pulsarkids.api.model.Wire;
/**
 * What the showcase offers of one period of Family (`/admin/showcase`, `core/marketing/Showcase`): nothing, the everyday start
 * discount (`intro_coupon_<period>` of the product in Stripe — the first month −30 %), or the season's
 * (`promo_coupon_<period>` — Black Friday's −50 % on the first month, −35 % on the first year). The coupons are Stripe's.
 */
public enum OfferChoice implements Wire {
  OFF,
  /** The period is offered at its full price: no coupon. */
  PLAIN,
  STANDARD,
  PROMO;
  @Override
  public String wire() {
    return name().toLowerCase();
  }
}
