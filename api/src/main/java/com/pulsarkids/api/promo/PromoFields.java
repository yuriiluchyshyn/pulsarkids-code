package com.pulsarkids.api.promo;

import lombok.AccessLevel;
import lombok.NoArgsConstructor;

/** The names of the promo module's JSON fields and query parameters. */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class PromoFields {
  public static final String CODE = "code";
  public static final String PROMO = "promo";
  public static final String VALID = "valid";
  public static final String REWARD = "reward";
}
