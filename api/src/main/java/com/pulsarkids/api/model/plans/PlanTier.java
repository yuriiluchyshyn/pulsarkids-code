package com.pulsarkids.api.model.plans;

import com.pulsarkids.api.model.Wire;

/**
 * Which plan of Pulsar Kids: the `metadata.tier` of its product in Stripe and the id of its row in `wk_plans`. Whether it
 * is paid, its name, texts and prices are Stripe's; what it opens in the game is the row's (`core/plans/PlanRights`).
 */
public enum PlanTier implements Wire {
  FREE,
  BASIC,
  FAMILY,
  MAX;

  @Override
  public String wire() {
    return name().toLowerCase();
  }
}
