package com.pulsarkids.api.referral.model;

import com.pulsarkids.api.model.Wire;

/** What a child sees of a gift of a planet: a silhouette; an invitation on its way; ready to open; standing on the planet. */
public enum GiftState implements Wire {
  LOCKED,
  INVITE_SENT,
  READY,
  PLACED;

  @Override
  public String wire() {
    return name().toLowerCase();
  }
}
