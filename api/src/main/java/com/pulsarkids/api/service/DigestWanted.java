package com.pulsarkids.api.service;

import com.pulsarkids.api.data.entity.Parent;

/** Whether a family wants the weekly report — kept by the mail module in Brevo (`mail/service/MailSwitches`). */
public interface DigestWanted {
  /** From what was last read, never waiting on Brevo: a game's request asks it. */
  boolean digest(Parent parent);
}
