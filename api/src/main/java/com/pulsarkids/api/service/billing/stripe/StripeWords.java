package com.pulsarkids.api.service.billing.stripe;

import lombok.AccessLevel;
import lombok.NoArgsConstructor;

/**
 * Our metadata on Stripe's objects that more than one part of billing reads.
 */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class StripeWords {
  /** The language of the page the family paid on — the one its invoices are mailed in. */
  public static final String META_LANG = "lang";
}
