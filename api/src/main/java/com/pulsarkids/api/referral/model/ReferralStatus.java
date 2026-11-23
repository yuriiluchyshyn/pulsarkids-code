package com.pulsarkids.api.referral.model;

import com.pulsarkids.api.model.Wire;

/** Where an invitation is: sent; its link opened; the invited family signed up and made a child's profile (the gift is ready); the gift opened; or replaced by a newer invitation for the same gift. */
public enum ReferralStatus implements Wire {
  SENT,
  CLICKED,
  COMPLETED,
  CLAIMED,
  EXPIRED;

  @Override
  public String wire() {
    return name().toLowerCase();
  }
}
