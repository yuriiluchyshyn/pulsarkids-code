package com.pulsarkids.api.core.billing.subscription;

import java.time.Instant;

/**
 * A discount on a paid Family that is not a gift (Black Friday's first month, the year's start discount, the one taken
 * to stay): how much, and from which day the plan costs its full price again (null — the discount lasts for ever).
 * The parent sees «now … , from <day> …» instead of a price that will not be charged.
 */
public record Discounted(Double percentOff, Long amountOff, String currency, Instant fullFrom) {}
