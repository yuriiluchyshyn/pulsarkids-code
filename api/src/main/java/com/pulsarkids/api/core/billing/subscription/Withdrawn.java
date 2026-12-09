package com.pulsarkids.api.core.billing.subscription;

import java.time.Instant;

/** What a withdrawal came to: what was given back (minor units; 0 — nothing was paid, a trial), and when it was received. */
public record Withdrawn(long refunded, String currency, Instant at, String planId, String period, Instant startedAt) {}
