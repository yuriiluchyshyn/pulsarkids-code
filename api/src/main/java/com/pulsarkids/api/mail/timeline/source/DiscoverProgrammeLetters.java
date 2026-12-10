package com.pulsarkids.api.mail.timeline.source;

import com.pulsarkids.api.mail.timeline.MailTimelineBuilder;
import com.pulsarkids.api.mail.timeline.MailTimelineItem;
import com.pulsarkids.api.mail.timeline.MailTimelineSource;
import com.pulsarkids.api.mail.timeline.TimelineFacts;
import com.pulsarkids.api.mail.timeline.TimelineMark;
import com.pulsarkids.api.mail.timeline.brevo.BrevoPages;
import com.pulsarkids.api.mail.core.Discover;
import com.pulsarkids.api.mail.model.MailScenario;
import java.time.Instant;
import java.util.Set;

/**
 * DISCOVER: the next letter `Discover.next` says will go if the children keep playing — the very rules
 * `mail/service/programmes/DiscoverLetters` sends by. One letter only: after it the family's play decides the next.
 */
public final class DiscoverProgrammeLetters implements MailTimelineSource {
  @Override
  public Set<MailScenario> scenarios() {
    return Set.of(MailScenario.DISCOVER);
  }

  @Override
  public void add(TimelineFacts facts, MailTimelineBuilder timeline) {
    if (facts.discover() == null) return;
    Instant at = Discover.next(facts.discover(), facts.discoverTopics(), facts.now(), facts.until());
    if (at != null) timeline.add(MailTimelineItem.planned(MailScenario.DISCOVER.name(), MailScenario.DISCOVER, at, false, BrevoPages.templates(), TimelineMark.IF_PLAYING));
  }
}
