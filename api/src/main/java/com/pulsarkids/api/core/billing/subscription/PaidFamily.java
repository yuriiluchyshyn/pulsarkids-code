package com.pulsarkids.api.core.billing.subscription;



/** A Family a family pays for, as the funnel's server events count it: whose, which period, why it ended (if it did). */
public record PaidFamily(int parentId, String period, String reason) {}
