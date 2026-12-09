package com.pulsarkids.api.mail.timeline.source;

import com.pulsarkids.api.mail.timeline.MailTimelineBuilder;
import com.pulsarkids.api.mail.timeline.MailTimelineItem;
import com.pulsarkids.api.mail.timeline.MailTimelineSource;
import com.pulsarkids.api.mail.timeline.TimelineFacts;
import com.pulsarkids.api.mail.timeline.TimelineMark;
import com.pulsarkids.api.mail.timeline.brevo.BrevoPages;
import com.pulsarkids.api.mail.core.Rhythm;
import com.pulsarkids.api.mail.model.MailScenario;
import java.util.Set;

/**
 * PLAN_RHYTHM: the next letter `Rhythm.next` says will go if nobody plays meanwhile — the very rules
 * `mail/service/programmes/RhythmLetters` sends by. One letter only: after it the family's play decides the next.
 */
public final class RhythmProgrammeLetters implements MailTimelineSource {
  @Override
  public Set<MailScenario> scenarios() {
    return Set.of(MailScenario.PLAN_RHYTHM);
  }

  @Override
  public void add(TimelineFacts facts, MailTimelineBuilder timeline) {
    if (facts.rhythm() == null) return;
    Rhythm.Planned next = Rhythm.next(facts.rhythm(), facts.rhythmTopics(), facts.now(), facts.until());
    if (next != null) {
      timeline.add(MailTimelineItem.planned(MailScenario.PLAN_RHYTHM.name() + " · " + next.stage().wire(), MailScenario.PLAN_RHYTHM, next.at(), false,
          BrevoPages.templates(), TimelineMark.IF_QUIET));
    }
  }
}
