package com.pulsarkids.api.core.billing.subscription;



/** What a checkout began with: Stripe's session for the page, or — for a code that is free for ever — Family at once and no payment at all. */
/** `intro` — the plan's start discount is on the session (the page then shows no field for a code). */
public record Begun(String sessionId, String clientSecret, boolean gift, boolean intro) {}
