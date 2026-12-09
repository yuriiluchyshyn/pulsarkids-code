package com.pulsarkids.api.mail.model.programmes;

import com.pulsarkids.api.model.Wire;

/** Where an account nobody opens stands (docs/specs/features/inactive-accounts.feature). */
public enum InactiveState implements Wire {
  /** Opened lately enough. */
  ACTIVE,
  /** The letter is to be sent. */
  WARN,
  /** The letter waits in the outbox. */
  QUEUED,
  /** Told; its day has not come. */
  WARNED,
  /** Its day has come. */
  DELETE,
  /** The letter was refused or came back: the owner decides. */
  UNDELIVERED;

  @Override
  public String wire() {
    return name().toLowerCase();
  }
}
