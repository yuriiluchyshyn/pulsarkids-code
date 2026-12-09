package com.pulsarkids.api.mail.timeline.source;

import com.pulsarkids.api.mail.timeline.MailTimelineBuilder;
import com.pulsarkids.api.mail.timeline.MailTimelineItem;
import com.pulsarkids.api.mail.timeline.MailTimelineSource;
import com.pulsarkids.api.mail.timeline.TimelineFacts;
import com.pulsarkids.api.mail.core.Digest;
import com.pulsarkids.api.mail.model.brevo.BrevoList;
import com.pulsarkids.api.mail.model.MailScenario;
import com.pulsarkids.api.mail.model.MailTemplate;
import java.time.Instant;
import java.time.LocalDate;
import java.time.temporal.TemporalAdjusters;
import java.util.Set;

/** The weekly report: every Friday at 18:30 where the family is (`Digest.DAY`, `Digest.AT`), while it will go (`TimelineFacts.digest`). */
public final class WeeklyReport implements MailTimelineSource {
  @Override
  public Set<MailScenario> scenarios() {
    return Set.of(MailScenario.WEEKLY_REPORT);
  }

  @Override
  public void add(TimelineFacts facts, MailTimelineBuilder timeline) {
    if (!facts.digest()) return;
    String name = MailTemplate.DIGEST.getBrevoName();
    String url = facts.automationUrl(BrevoList.WEEK.getTitle(), name);
    LocalDate day = facts.now().atZone(facts.zone()).toLocalDate().with(TemporalAdjusters.nextOrSame(Digest.DAY));
    for (;; day = day.plusWeeks(1)) {
      Instant at = day.atTime(Digest.AT).atZone(facts.zone()).toInstant();
      if (at.isAfter(facts.until())) break;
      if (at.isBefore(facts.now())) continue;
      timeline.add(MailTimelineItem.planned(name, MailScenario.WEEKLY_REPORT, at, false, url, null));
    }
  }
}
