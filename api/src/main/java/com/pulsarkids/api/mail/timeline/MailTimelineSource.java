package com.pulsarkids.api.mail.timeline;

import com.pulsarkids.api.mail.model.MailScenario;
import java.util.Set;

/**
 * Where one or more scenarios of letters put their points on an account's timeline. Every family scenario
 * (`MailScenario.isFamily`) is answered by exactly one source (`MailTimelineSources`, checked by a test): a new letter or
 * scenario adds its source there — a planner of when it will go, or `EventLetters` when it only follows an event.
 * A source reads `TimelineFacts` only: it never asks Brevo, Stripe or the database itself.
 */
public interface MailTimelineSource {
  /** The scenarios this source answers for. */
  Set<MailScenario> scenarios();

  /** Puts its points on the timeline. */
  void add(TimelineFacts facts, MailTimelineBuilder timeline);
}
