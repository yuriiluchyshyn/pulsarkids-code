package com.pulsarkids.api.mail.timeline.source;

import com.pulsarkids.api.mail.timeline.MailTimelineBuilder;
import com.pulsarkids.api.mail.timeline.MailTimelineItem;
import com.pulsarkids.api.mail.timeline.MailTimelineSource;
import com.pulsarkids.api.mail.timeline.TimelineFacts;
import com.pulsarkids.api.mail.core.Inactive;
import com.pulsarkids.api.mail.model.MailScenario;
import com.pulsarkids.api.mail.model.MailTemplate;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.Set;

/** The warning to an account nobody opens: `Inactive.WARN_MONTHS` after it was last seen, while the owner keeps it on. */
public final class InactiveWarning implements MailTimelineSource {
  @Override
  public Set<MailScenario> scenarios() {
    return Set.of(MailScenario.INACTIVE);
  }

  @Override
  public void add(TimelineFacts facts, MailTimelineBuilder timeline) {
    if (!facts.inactiveOn() || facts.lastSeen() == null || facts.disabled()) return;
    Instant at = facts.lastSeen().atZone(ZoneOffset.UTC).plusMonths(Inactive.WARN_MONTHS).toInstant();
    if (at.isBefore(facts.now())) return;
    timeline.next(MailScenario.INACTIVE, at);
    String name = MailTemplate.INACTIVE.getBrevoName();
    timeline.add(MailTimelineItem.planned(name, MailScenario.INACTIVE, at, true, facts.templateUrl(name), null));
  }
}
