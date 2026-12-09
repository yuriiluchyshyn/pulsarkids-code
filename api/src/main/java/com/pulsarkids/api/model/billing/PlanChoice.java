package com.pulsarkids.api.model.billing;

import com.pulsarkids.api.model.Wire;

/** What a parent chose: the free plan, or a paid one (paid through Stripe). */
public enum PlanChoice implements Wire {
  FREE,
  PAID;

  @Override
  public String wire() {
    return name().toLowerCase();
  }
}
