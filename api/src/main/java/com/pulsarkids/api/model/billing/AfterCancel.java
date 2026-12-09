package com.pulsarkids.api.model.billing;

import com.pulsarkids.api.model.Wire;

/**
 * What a family is left with when it cancels Family (`then` of `PUT /api/billing/subscription { cancel: true }`,
 * the owner 2026-11-26): `FREE` — it went down to Basic, which begins at once (the children Basic has no room for were
 * removed before); `NONE` — it cancelled the plan: no plan at all, and every child of the account is deleted.
 */
public enum AfterCancel implements Wire {
  FREE,
  NONE;

  @Override
  public String wire() {
    return name().toLowerCase();
  }
}
