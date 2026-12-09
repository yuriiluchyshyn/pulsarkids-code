package com.pulsarkids.api.core.billing.subscription;



/** One line of a subscription as it should be after a change: the plan's, or the extra children's (a new one has no `id`). */
public record ItemChange(String id, String price, Long quantity, boolean deleted) {}
