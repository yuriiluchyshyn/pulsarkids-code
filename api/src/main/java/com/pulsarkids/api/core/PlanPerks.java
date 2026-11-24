package com.pulsarkids.api.core;

/**
 * What an account's plan gives, asked by a module that must not know billing (the weekly digest of `mail`).
 * Answered by `service/SubscriptionService` from the same rules as everything else of the plan (`allowanceOf`).
 */
public interface PlanPerks {
  /**
   * Whether the plan shows the children's progress — the weekly letter about it. Family, a gift, a founder, and
   * everyone while the paid mode is off; never Basic or no plan (the owner, 2026-11-24).
   */
  boolean progress(int parentId);
}
