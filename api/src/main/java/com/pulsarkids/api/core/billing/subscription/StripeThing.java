package com.pulsarkids.api.core.billing.subscription;

import static com.pulsarkids.api.core.billing.subscription.SubscriptionMeta.DELETED;
import static com.pulsarkids.api.core.billing.subscription.SubscriptionMeta.ENDED;
import static com.pulsarkids.api.core.billing.subscription.SubscriptionMeta.GONE;


/** A subscription or customer of an account as Stripe holds it NOW; `error` — Stripe could not be asked about it. */
public record StripeThing(String mode, String id, String status, String error) {
  /** Still charging, or still holding the card and the address. */
  public boolean alive() {
    return error == null && !ENDED.contains(status) && !GONE.equals(status) && !DELETED.equals(status);
  }
}
