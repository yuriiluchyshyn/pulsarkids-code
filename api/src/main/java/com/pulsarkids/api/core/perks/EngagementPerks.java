package com.pulsarkids.api.core.perks;

import com.pulsarkids.api.model.billing.BillingPeriod;
import com.pulsarkids.api.model.Lang;
import com.pulsarkids.api.model.plans.PlanTier;
import java.time.Instant;
import java.util.Map;

/** What the engagement letters ask of plans and paying, for a module that must not know billing. Answered by `service/billing/perks/EngagementPerksService`. */
public interface EngagementPerks {
  /** Whether the account is on the free plan; false where paying is off or Stripe could not be asked. */
  boolean free(int parentId);

  /** Every account's plan, by its id; empty — paying is off or Stripe is out of reach. */
  Map<Integer, PlanTier> tiers();

  /**
   * When each paid plan charges next, by account id: the trial's end or the period's; none for a gift or a plan set to
   * end. Empty — paying is off or Stripe is out of reach.
   */
  Map<Integer, Instant> renewals();

  /** Whether a plan has the weekly report. */
  boolean report(PlanTier tier);

  /** Whether the showcase runs a campaign now: then no personal code is made, nor taken. */
  boolean campaign();

  /** A family's personal code for a period of Family; `until` — null for a code Stripe no longer takes. */
  record Code(String code, Instant until, boolean active) {}

  /** The account's code of the period that still works, else a new one good until `until`; null — Stripe could not be asked. */
  Code code(int parentId, Lang lang, BillingPeriod period, Instant until);

  /** The account's last personal code of each period, working or not; empty — none was made or Stripe could not be asked. */
  Map<BillingPeriod, Code> lastCodes(int parentId);

  /** The numbers of the letters, from the plans themselves. */
  record Facts(int freeMinutes, int freeGames, int games, int children, int trialDays) {}

  /**
   * What a period of Family costs, in minor units: `full` — as always, `withCode` — the first payment with a personal code
   * of `percent`, `lowest` — the first payment anyone gets now, with the everyday start discount and no code.
   */
  record Price(long full, long withCode, long lowest, int percent, String currency, boolean taxIncluded) {}

  /** Both periods of Family where the family is; null — the catalogue or a coupon could not be read, or a period is not on offer. */
  Map<BillingPeriod, Price> prices(String country);

  /** Null — the catalogue could not be read. */
  Facts facts(Lang lang, String country);
}
