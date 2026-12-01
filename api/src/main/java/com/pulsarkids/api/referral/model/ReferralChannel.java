package com.pulsarkids.api.referral.model;

import com.pulsarkids.api.model.Wire;

/**
 * How the family sent the invitation: an SMS from its own phone, the copied text, the system's share sheet (a
 * messenger), a QR code shown on the screen. Rows made before 2026-12-02 may also say `email`.
 */
public enum ReferralChannel implements Wire {
  SMS_NATIVE,
  COPY_LINK,
  MESSENGER_SHARE,
  QR;

  @Override
  public String wire() {
    return name().toLowerCase();
  }
}
