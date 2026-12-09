package com.pulsarkids.api.model.billing;

import com.pulsarkids.api.model.Wire;

/** Which side of Stripe a key opens: the sandbox / test mode, or real money. */
public enum BillingMode implements Wire {
  TEST,
  LIVE;

  /** The side a Stripe object belongs to, by its `livemode`. */
  public static BillingMode ofLivemode(Boolean livemode) {
    return Boolean.TRUE.equals(livemode) ? LIVE : TEST;
  }

  @Override
  public String wire() {
    return name().toLowerCase();
  }
}
