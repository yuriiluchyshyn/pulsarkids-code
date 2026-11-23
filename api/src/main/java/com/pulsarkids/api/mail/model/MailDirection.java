package com.pulsarkids.api.mail.model;

import com.pulsarkids.api.model.Wire;

/** Which way a letter of the journal went: ours, out; or received, in. */
public enum MailDirection implements Wire {
  OUT,
  IN;

  @Override
  public String wire() {
    return name().toLowerCase();
  }
}
