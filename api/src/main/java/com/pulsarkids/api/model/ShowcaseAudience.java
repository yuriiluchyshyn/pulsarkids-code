package com.pulsarkids.api.model;

/**
 * Who a storefront of the showcase is for (`/admin/showcase`, `core/Showcase`): the public site, an account with no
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

  /** An account's audience by what it has: nothing or the free plan — newcomers; any paid plan — members. */
  public static ShowcaseAudience of(Access access) {
    return access == Access.NONE || access == Access.FREE || access == null ? NEWCOMERS : MEMBERS;
  }
}
