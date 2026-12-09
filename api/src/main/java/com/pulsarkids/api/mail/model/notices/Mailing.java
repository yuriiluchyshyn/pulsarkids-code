package com.pulsarkids.api.mail.model.notices;

import com.pulsarkids.api.model.Wire;

/** The mailings of «Пошта» → «Розсилки»: the weekly report, the engagement programme, the weekly news (not written yet). */
public enum Mailing implements Wire {
  DIGEST,
  ENGAGEMENT,
  NEWS;

  @Override
  public String wire() {
    return name().toLowerCase();
  }
}
