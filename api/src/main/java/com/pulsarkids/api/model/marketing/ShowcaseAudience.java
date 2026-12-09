package com.pulsarkids.api.model.marketing;

import com.pulsarkids.api.model.Wire;
import com.pulsarkids.api.model.plans.Access;
import com.pulsarkids.api.model.plans.PlanTier;

/**
 * Who a storefront of the showcase is for (`/admin/showcase`, `core/marketing/Showcase`): the public site, an account with no
 * plan or on Basic, an account with any paid plan (a gift too). The server tells which from the session.
 */
public enum ShowcaseAudience implements Wire {
  SITE,
  NEWCOMERS,
  MEMBERS;

  @Override
  public String wire() {
    return name().toLowerCase();
  }

  /** An account's audience by what it has: nothing, the free plan or Basic — newcomers (Family is offered); Family or Max — members. */
  public static ShowcaseAudience of(Access access) {
    return access == null || access.tier().compareTo(PlanTier.FAMILY) < 0 ? NEWCOMERS : MEMBERS;
  }
}
