package com.pulsarkids.api.core.billing.subscription;

import com.pulsarkids.api.model.billing.PromoReward;

/** A code as the sign-in page may show it: its text and what it gives; null — Stripe has no such usable code. */
public record CodeView(String code, PromoReward reward) {}
