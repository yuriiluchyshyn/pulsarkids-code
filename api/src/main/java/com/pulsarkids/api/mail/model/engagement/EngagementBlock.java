package com.pulsarkids.api.mail.model.engagement;

import com.pulsarkids.api.model.Wire;

/** Why an account is outside a mailing (the engagement programme's list in Brevo, the report). */
public enum EngagementBlock implements Wire {
  /** The programme is off for everyone. */
  OFF,
  DISABLED,
  /** The parents switched «Поради й пропозиції» off. */
  OPTED_OUT,
  /** The law asks for a consent first and there is none. */
  NO_CONSENT,
  /** Not on the free plan (or Stripe could not be asked). */
  PAID_PLAN,
  /** The plan has no weekly report (the mailing «звіт»). */
  NO_REPORT,
  /** Brevo, which keeps the family's subscriptions, is off or out of reach (`MailSwitches`): not known now. */
  UNKNOWN;

  @Override
  public String wire() {
    return name().toLowerCase();
  }
}
