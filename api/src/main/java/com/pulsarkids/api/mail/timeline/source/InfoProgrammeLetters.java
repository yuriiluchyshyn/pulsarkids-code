package com.pulsarkids.api.mail.timeline.source;

import com.pulsarkids.api.mail.timeline.MailTimelineBuilder;
import com.pulsarkids.api.mail.timeline.MailTimelineItem;
import com.pulsarkids.api.mail.timeline.MailTimelineSource;
import com.pulsarkids.api.mail.timeline.TimelineFacts;
import com.pulsarkids.api.mail.timeline.TimelineMark;
import com.pulsarkids.api.mail.timeline.brevo.BrevoPages;
import com.pulsarkids.api.mail.core.Programmes;
import com.pulsarkids.api.mail.model.programmes.InfoProgramme;
import com.pulsarkids.api.mail.model.MailScenario;
import java.util.Set;

/**
 * START_PROGRAM and RETURN_PROGRAM: the letters `Programmes.forecast` says will go if nobody plays — the very rules
 * `mail/service/programmes/ProgrammeLetters` sends by. A play moves the family's quiet time, so the planned letters move with it.
 */
public final class InfoProgrammeLetters implements MailTimelineSource {
  @Override
  public Set<MailScenario> scenarios() {
    return Set.of(MailScenario.START_PROGRAM, MailScenario.RETURN_PROGRAM);
  }

  @Override
  public void add(TimelineFacts facts, MailTimelineBuilder timeline) {
    if (facts.family() == null) return;
    for (Programmes.Planned letter : Programmes.forecast(facts.family(), facts.topics().getOrDefault(InfoProgramme.START, Set.of()),
        facts.topics().getOrDefault(InfoProgramme.RETURN, Set.of()), facts.now(), facts.until())) {
      MailScenario scenario = letter.programme() == InfoProgramme.START ? MailScenario.START_PROGRAM : MailScenario.RETURN_PROGRAM;
      timeline.add(MailTimelineItem.planned(scenario.name(), scenario, letter.at(), false, BrevoPages.templates(), TimelineMark.RANDOM_TOPIC));
    }
  }
}
