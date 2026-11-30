package com.pulsarkids.api.mail.model;

import com.pulsarkids.api.model.Wire;

/** What the owner does with the engagement programme of an account. */
public enum EngagementAction implements Wire {
  /** From the first letter. */
  START,
  STOP,
  /** On from where it was stopped. */
  RESUME,
  /** One letter now, whatever the hour. */
  SEND;

  @Override
  public String wire() {
    return name().toLowerCase();
  }
}
