package com.pulsarkids.api.referral.model;

import com.pulsarkids.api.model.Wire;

/** What an invitation gives: today a gift of the planet; the type is kept so a discount for the parents can come later without changing the core. */
public enum RewardType implements Wire {
  PLANET_LANDMARK_UNLOCK;

  @Override
  public String wire() {
    return name().toLowerCase();
  }
}
