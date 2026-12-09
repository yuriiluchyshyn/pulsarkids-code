package com.pulsarkids.api.service.perks;

import com.pulsarkids.api.data.account.Parent;

/** Whether a family wants the weekly report — kept by the mail module in Brevo (`mail/service/subscriptions/MailSwitches`). */
public interface DigestWanted {
  /** From what was last read, never waiting on Brevo: a game's request asks it. */
  boolean digest(Parent parent);
}
