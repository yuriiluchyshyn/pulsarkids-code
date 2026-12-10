package com.pulsarkids.api.mail.model;

import com.pulsarkids.api.model.Wire;

/**
 * Where a letter is: waiting, handed to Brevo, given up on after its tries, not sent because the parent switched it
 * off — or, in the journal, received.
 */
public enum MailStatus implements Wire {
  PENDING,
  SENT,
  FAILED,
  SKIPPED,
  RECEIVED;

  @Override
  public String wire() {
    return name().toLowerCase();
  }
}
