package com.pulsarkids.api.model.plans;

import com.pulsarkids.api.model.Wire;

/**
 * What an account has now: nothing chosen yet, the free plan, Basic or Family paid (in trial or active), or Max — the
 * plan the owner gives, and every Family with a coupon 100 % off.
 */
public enum Access implements Wire {
  NONE,
  FREE,
  BASIC,
  FAMILY,
  MAX;

  /** The plan whose rights hold; nothing chosen is the free plan. */
  public PlanTier tier() {
    return switch (this) {
      case NONE, FREE -> PlanTier.FREE;
      case BASIC -> PlanTier.BASIC;
      case FAMILY -> PlanTier.FAMILY;
      case MAX -> PlanTier.MAX;
    };
  }

  @Override
  public String wire() {
    return name().toLowerCase();
  }
}
