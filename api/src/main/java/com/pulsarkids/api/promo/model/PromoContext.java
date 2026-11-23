package com.pulsarkids.api.promo.model;

import com.pulsarkids.api.model.Wire;

/** When a promo code was taken: as an account was created, or at a later sign-in of an account that had none. */
public enum PromoContext implements Wire {
  REGISTRATION,
  LOGIN;

  @Override
  public String wire() {
    return name().toLowerCase();
  }
}
