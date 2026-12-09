package com.pulsarkids.api.core.billing.subscription;

import java.time.Instant;

/**
 * What adding `add` children costs now, as Stripe works it out: the extra children's price for the days left of the
 * period, tax included where it is added on top. `prorationDate` fixes the moment the days are counted from — the
 * same date is given to Stripe again when the parent approves, so what was shown is what is charged. A trial
 * charges nothing now: the children are in the first charge after it.
 */
public record ChildrenQuote(int add, int children, int childrenAfter, long amount, String currency, long prorationDate, boolean trialing, Instant nextCharge) {}
