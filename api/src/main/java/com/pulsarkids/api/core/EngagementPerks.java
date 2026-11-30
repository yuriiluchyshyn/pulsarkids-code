package com.pulsarkids.api.core;

import com.pulsarkids.api.model.Lang;
import com.pulsarkids.api.model.PlanTier;
import java.time.Instant;
import java.util.Map;

/** What the engagement letters ask of plans and paying, for a module that must not know billing. Answered by `service/EngagementPerksService`. */
public interface EngagementPerks {
  /** Whether the account is on the free plan; false where paying is off or Stripe could not be asked. */
  boolean free(int parentId);

  /** Every account's plan, by its id; empty — paying is off or Stripe is out of reach. */
  Map<Integer, PlanTier> tiers();

  /** Whether a plan has the weekly report. */
  boolean report(PlanTier tier);

  /** Whether the showcase runs a campaign now: then no personal code is made, nor taken. */
  boolean campaign();

  /** A family's personal code of −20 % for the first year; `until` — null for a code Stripe no longer takes. */
  record Code(String code, Instant until, boolean active) {}

  /** The account's code that still works, else a new one good until `until`; null — Stripe could not be asked. */
  Code code(int parentId, Lang lang, Instant until);

  /** The account's last personal code, working or not; null — none was made or Stripe could not be asked. */
  Code lastCode(int parentId);

  /** The numbers of the letters, from the plans themselves. `monthPercent` — off the first month with no code, 0 — none. */
  record Facts(int freeMinutes, int freeGames, int games, int children, int trialDays, int monthPercent) {}

  /** Null — the catalogue could not be read. */
  Facts facts(Lang lang, String country);
}
