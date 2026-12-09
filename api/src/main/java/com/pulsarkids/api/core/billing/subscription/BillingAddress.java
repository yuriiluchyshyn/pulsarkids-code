package com.pulsarkids.api.core.billing.subscription;



/** A billing address as the cabinet sends it (Stripe's own Address Element made it); `country` — ISO 3166-1 alpha-2. */
public record BillingAddress(String name, String line1, String line2, String city, String state, String postalCode, String country) {}
