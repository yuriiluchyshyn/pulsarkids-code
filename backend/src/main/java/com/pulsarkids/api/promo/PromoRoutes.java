package com.pulsarkids.api.promo;

import lombok.AccessLevel;
import lombok.NoArgsConstructor;

/** The addresses of the promo module (`Docs/architecture/promo-codes.md`). */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class PromoRoutes {
  /** Public: is this code one that can be taken now, and what does it give (the sign-in page's banner). */
  public static final String CHECK = "/api/promo";
  public static final String ADMIN = "/api/admin/promocodes";
}
