package com.pulsarkids.api.model.billing;

import com.pulsarkids.api.model.Wire;

/**
 * Why a family gives up Family — the first question of cancelling in the cabinet. The names
 * are Stripe's own reasons of a cancellation (`cancellation_details.feedback`), so Stripe's reports group them; we
 * keep nothing of it in our database.
 */
public enum CancelReason implements Wire {
  TOO_EXPENSIVE,
  UNUSED,
  MISSING_FEATURES,
  TOO_COMPLEX,
  SWITCHED_SERVICE,
  OTHER;

  @Override
  public String wire() {
    return name().toLowerCase();
  }
}
