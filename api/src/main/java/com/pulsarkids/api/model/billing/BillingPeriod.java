package com.pulsarkids.api.model.billing;

import com.pulsarkids.api.model.Wire;

/** How often a plan is paid for — Stripe's `recurring.interval` of a price. */
public enum BillingPeriod implements Wire {
  MONTH,
  YEAR;

  @Override
  public String wire() {
    return name().toLowerCase();
  }
}
