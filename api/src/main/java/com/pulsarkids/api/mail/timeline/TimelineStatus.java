package com.pulsarkids.api.mail.timeline;

import com.pulsarkids.api.model.Wire;

/** What a point of an account's timeline of letters is. */
public enum TimelineStatus implements Wire {
  /** Brevo took the letter and nothing says it failed (delivered, opened, clicked or still on its way). */
  SENT,
  /** Brevo could not deliver it: bounced, blocked, invalid address, error. */
  FAILED,
  /** The rules will send it then if nothing changes (a child plays, a plan is bought, the family unsubscribes). */
  PLANNED,
  /** Not a letter: something the family did about its subscriptions (`TimelineMark`). */
  MARK;

  @Override
  public String wire() {
    return name().toLowerCase();
  }
}
