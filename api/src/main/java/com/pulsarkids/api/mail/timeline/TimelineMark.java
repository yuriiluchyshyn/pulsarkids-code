package com.pulsarkids.api.mail.timeline;

import com.pulsarkids.api.model.Wire;

/** What a point that is no letter says (`TimelineStatus.MARK`), or a note on a letter. */
public enum TimelineMark implements Wire {
  /** The family left every mailing by Brevo's link in a letter. */
  UNSUBSCRIBED,
  /** Brevo (or the owner in it) took the family off the mailings. */
  UNSUBSCRIBED_BY_ADMIN,
  /** The family marked a letter as spam. */
  SPAM,
  /** The family switched mailings on or off (the cabinet, the link «manage» of a letter); only the last change is known. */
  SUBSCRIPTIONS_CHANGED,
  /** A planned letter of an information programme: one of the topics not sent yet, picked at random when it goes. */
  RANDOM_TOPIC,
  /** The next letter of DISCOVER: it goes then if the children keep playing, about something the family has not tried. */
  IF_PLAYING,
  /** The next letter of PLAN_RHYTHM: it goes then if nobody plays meanwhile, about a game the children have not played. */
  IF_QUIET;

  @Override
  public String wire() {
    return name().toLowerCase();
  }
}
