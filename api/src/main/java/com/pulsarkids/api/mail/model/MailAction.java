package com.pulsarkids.api.mail.model;

import com.pulsarkids.api.model.Wire;

/**
 * What the owner asks of `POST /api/admin/mail`: a digest of an account mailed to the owner to look at, a failed
 * letter tried again, an answer written in «Пошта», or a conversation marked as read.
 */
public enum MailAction implements Wire {
  PREVIEW,
  RETRY,
  ANSWER,
  READ;

  @Override
  public String wire() {
    return name().toLowerCase();
  }
}
