package com.pulsarkids.api.mail.timeline.source;

import com.pulsarkids.api.mail.timeline.MailTimelineBuilder;
import com.pulsarkids.api.mail.timeline.MailTimelineItem;
import com.pulsarkids.api.mail.timeline.MailTimelineSource;
import com.pulsarkids.api.mail.timeline.TimelineFacts;
import com.pulsarkids.api.mail.timeline.TimelineStatus;
import com.pulsarkids.api.mail.model.brevo.BrevoList;
import com.pulsarkids.api.mail.model.engagement.EngagementStatus;
import com.pulsarkids.api.mail.model.engagement.EngagementStep;
import com.pulsarkids.api.mail.model.MailScenario;
import com.pulsarkids.api.mail.model.MailTemplate;
import java.time.Duration;
import java.time.Instant;
import java.util.Set;

/**
 * The engagement letters still to come: from the family's stage in Brevo (`ENGAGEMENT_LETTER_STATUS`) and the time its
 * last engagement letter went, each next one a whole number of days later (`EngagementStep.gapDays`, the waits of
 * scripts/brevo-workflow.mjs; day 0 — 15 minutes after the programme began). Estimates: Brevo's automations count from
 * when the contact joined their list. None while something stops them (`EngagementBlock`), a plan is paid, or the series is over.
 */
public final class EngagementLetters implements MailTimelineSource {
  /** Day 0 goes this long after the family joins its list. */
  static final Duration FIRST = Duration.ofMinutes(15);

  @Override
  public Set<MailScenario> scenarios() {
    return Set.of(MailScenario.ENGAGEMENT);
  }

  /** The template of a step's letter. */
  static MailTemplate templateOf(EngagementStep step) {
    BrevoList list = BrevoList.of(step);
    for (MailTemplate one : MailTemplate.values()) if (one.getList() == list) return one;
    throw new IllegalStateException("no template of " + step);
  }

  private static EngagementStep stepOf(String template) {
    MailTemplate known = MailTemplate.of(template);
    if (known == null) return null;
    for (EngagementStep step : EngagementStep.values()) if (templateOf(step) == known) return step;
    return null;
  }

  @Override
  public void add(TimelineFacts facts, MailTimelineBuilder timeline) {
    EngagementStatus status = facts.engagementStatus();
    if (facts.engagementBlock() != null || !facts.free() || status != null && (status.gaveUp() || status.getNext() == null)) return;
    EngagementStep next = status == null ? EngagementStep.DAY_0 : status.getNext();
    // The newest engagement letter that went: the next ones count from it.
    EngagementStep lastStep = null;
    Instant lastAt = null;
    for (MailTimelineItem one : timeline.items()) {
      EngagementStep step = one.status() == TimelineStatus.SENT ? stepOf(one.name()) : null;
      if (step != null && (lastAt == null || one.at().isAfter(lastAt))) {
        lastStep = step;
        lastAt = one.at();
      }
    }
    if (lastStep != null && lastStep.ordinal() >= next.ordinal()) {
      if (lastStep.ordinal() + 1 >= EngagementStep.values().length) return;
      next = EngagementStep.values()[lastStep.ordinal() + 1];
    }
    Instant at = lastAt;
    for (EngagementStep step : EngagementStep.values()) {
      if (step.ordinal() < next.ordinal()) continue;
      if (at == null) at = step == EngagementStep.DAY_0 && facts.engagementBegan() != null ? facts.engagementBegan().plus(FIRST) : facts.now();
      else at = at.plus(Duration.ofDays(step.getGapDays()));
      if (at.isBefore(facts.now())) at = facts.now();
      MailTemplate template = templateOf(step);
      timeline.add(MailTimelineItem.planned(template.getBrevoName(), MailScenario.ENGAGEMENT, at, true,
          facts.automationUrl(BrevoList.of(step).getTitle(), template.getBrevoName()), null));
    }
  }
}
