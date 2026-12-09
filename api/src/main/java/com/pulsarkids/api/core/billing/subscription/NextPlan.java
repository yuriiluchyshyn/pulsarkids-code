package com.pulsarkids.api.core.billing.subscription;

import com.pulsarkids.api.model.plans.PlanTier;
import java.time.Instant;
import java.util.List;

/** The lower plan a family goes down to when its paid period (or its trial) ends, and the children deleted that day. */
public record NextPlan(PlanTier tier, String planId, String period, Instant at, List<String> childrenToRemove) {}
