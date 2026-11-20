package com.pulsarkids.api.referral;

import lombok.AccessLevel;
import lombok.NoArgsConstructor;

/** The addresses of the referral module (`Docs/architecture/referrals.md`). */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class ReferralRoutes {
  /** A child's gifts (the game) — `GET`; `…/send`, `…/claim` — `POST`. */
  public static final String PLAY = "/api/v1/play/referrals";
  public static final String SEND = "/send";
  public static final String CLAIM = "/claim";
  /** Public: what an invitation link says (the sign-in page's banner). */
  public static final String INVITE = "/api/referrals/invite";
  public static final String ADMIN = "/api/admin/referrals";
}
