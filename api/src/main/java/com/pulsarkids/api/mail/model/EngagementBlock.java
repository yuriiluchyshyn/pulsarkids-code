package com.pulsarkids.api.mail.model;

import com.pulsarkids.api.model.Wire;

/** Why an account gets no more letters of the engagement programme. */
public enum EngagementBlock implements Wire {
  /** The programme is off for everyone. */
  OFF,
  DISABLED,
  /** The owner stopped it for this account. */
  STOPPED,
  /** The parents switched «Поради й пропозиції» off. */
  OPTED_OUT,
  /** The law asks for a consent first and there is none. */
  NO_CONSENT,
  /** Not on the free plan (or Stripe could not be asked). */
  PAID_PLAN,
  /** The plan has no weekly report (the mailing «звіт»). */
  NO_REPORT,
  /** One letter refused by Resend too many times: the owner sends it again. */
  FAILED,
  /** Every letter went. */
  DONE;

  @Override
  public String wire() {
    return name().toLowerCase();
  }
}
