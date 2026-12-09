package com.pulsarkids.api.core.billing.subscription;

import com.stripe.model.Customer;
import com.stripe.model.Subscription;
import java.util.List;
import java.util.Map;

/**
 * Every customer and every subscription not ended of a side of Stripe, read at once for the admin page and kept a
 * minute. The ended ones are left out: they only pile up (the sandbox's tests, every cancellation) and give nothing.
 */
public record Directory(Map<String, Customer> customers, Map<String, List<Subscription>> subscriptions, long at) {}
