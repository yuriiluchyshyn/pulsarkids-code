package com.pulsarkids.api.core.billing.subscription;



/** How asking for the discount to stay ended — the caller turns all but `GIVEN` into a refusal. */
public enum Retention { GIVEN, NOT_FAMILY, TAKEN, NONE }
