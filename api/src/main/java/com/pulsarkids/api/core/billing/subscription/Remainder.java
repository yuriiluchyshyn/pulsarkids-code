package com.pulsarkids.api.core.billing.subscription;



/** What paid invoices still have ahead of a moment, in minor units. */
public record Remainder(long amount, String currency) {}
