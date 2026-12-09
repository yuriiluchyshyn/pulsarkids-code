package com.pulsarkids.api.core.billing;


import lombok.AccessLevel;
import lombok.NoArgsConstructor;

/**
 * Stripe's words several parts of billing share: the metadata of our customers and subscriptions, statuses,
 * expansions.
 */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class CatalogWords {
  static final String KIND = "kind";
  static final String TIER = "tier";
  static final String NAME = "name_";
  static final String RETENTION_COUPON = "retention_coupon_";
}
