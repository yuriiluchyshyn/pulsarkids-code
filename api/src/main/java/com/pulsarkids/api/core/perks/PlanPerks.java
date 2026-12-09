package com.pulsarkids.api.core.perks;

/**
 * What an account's plan gives, asked by a module that must not know billing (the weekly digest of `mail`).
 * Answered by `service/billing/SubscriptionService` from the same rules as everything else of the plan (`allowanceOf`).
 */
public interface PlanPerks {
  /**
   * Whether the plan shows the children's progress — the weekly letter about it. Family, a gift, a founder, and
   * everyone while the paid mode is off; never Basic or no plan.
   */
  boolean progress(int parentId);

  /** Whether a game is open in the account's plan. */
  boolean open(int parentId, String gameId);
}
