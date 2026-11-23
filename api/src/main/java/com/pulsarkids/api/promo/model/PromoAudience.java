package com.pulsarkids.api.promo.model;

import com.pulsarkids.api.model.Wire;

/** Who a promo code is for: a blogger, an expert partner (speech therapists, teachers, children's centres), a blogger's followers, friends and family (team, early testers). */
public enum PromoAudience implements Wire {
  BLOGGER,
  EXPERT_PARTNER,
  SUBSCRIBER_PROMO,
  FRIENDS_FAMILY;

  @Override
  public String wire() {
    return name().toLowerCase();
  }
}
