package com.pulsarkids.api.mail.timeline.source;

import com.pulsarkids.api.mail.timeline.MailTimelineBuilder;
import com.pulsarkids.api.mail.timeline.MailTimelineSource;
import com.pulsarkids.api.mail.timeline.TimelineFacts;
import com.pulsarkids.api.mail.model.MailScenario;
import java.util.Set;

/**
 * The letters that only follow an event, so nothing can say when: the demo begun, a closed game touched, a plan
 * bought, the terms changed, a withdrawal, the owner's answer. They plan nothing; when they went, `BrevoHistory`
 * shows them, and the card lists their templates with the scenario's condition. A new scenario of this kind joins here.
 */
public final class EventLetters implements MailTimelineSource {
  @Override
  public Set<MailScenario> scenarios() {
    return Set.of(MailScenario.DEMO, MailScenario.LOCKED_GAMES, MailScenario.PLAN_WELCOME, MailScenario.NOTICE,
        MailScenario.WITHDRAWAL, MailScenario.OWNER_ANSWER, MailScenario.NO_CHILD_REMINDER, MailScenario.CHILD_NO_FIRST_GAME,
        MailScenario.NEWS);
  }

  @Override
  public void add(TimelineFacts facts, MailTimelineBuilder timeline) {
    // nothing to plan
  }
}
