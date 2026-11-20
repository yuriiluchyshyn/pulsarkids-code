package com.pulsarkids.api.model;

/**
 * Where a gift of Family came from: the owner (admin panel), a Stripe promotion code of a coupon free for ever, or
 * one of the owner's own lifetime VIP promo codes (`promo/`, `vip:<promo code id>` — for ever, on both sides of Stripe).
 */
public enum GiftSource implements Wire {
  ADMIN,
  PROMO,
  VIP;

  @Override
  public String wire() {
    return name().toLowerCase();
  }
}
