package com.pulsarkids.api.referral.model;

import com.pulsarkids.api.model.Wire;

/** How the parents sent the invitation: our email (the outbox), an SMS from their own phone, the copied text, the system's share sheet (a messenger), a QR code shown on the screen. */
public enum ReferralChannel implements Wire {
  EMAIL,
  SMS_NATIVE,
  COPY_LINK,
  MESSENGER_SHARE,
  QR;

  @Override
  public String wire() {
    return name().toLowerCase();
  }
}
