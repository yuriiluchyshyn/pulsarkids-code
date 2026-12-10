package com.pulsarkids.api.mail.timeline;

import com.pulsarkids.api.mail.model.MailScenario;
import java.time.Instant;

/**
 * One point of an account's timeline of letters. `name` — the Brevo template (a planned letter of an information
 * programme: its scenario's keyword, the topic is picked when it goes; a mark: empty); `approximate` — a planned time
 * the rules can only estimate (Brevo's automations wait from when the contact joined their list); `url` — where it
 * opens in Brevo; `detail` — the subject of a sent letter, Brevo's reason of a failure, or what a mark changed.
 */
public record MailTimelineItem(String id, String name, MailScenario scenario, TimelineStatus status, Instant at,
    boolean approximate, String url, String detail, TimelineMark note) {

  public static MailTimelineItem planned(String name, MailScenario scenario, Instant at, boolean approximate, String url, TimelineMark note) {
    return new MailTimelineItem(TimelineStatus.PLANNED.wire() + ':' + scenario.name() + ':' + at.toEpochMilli(), name, scenario, TimelineStatus.PLANNED, at, approximate, url, null, note);
  }

  public static MailTimelineItem mark(TimelineMark mark, Instant at, String url, String detail) {
    return new MailTimelineItem(TimelineStatus.MARK.wire() + ':' + mark.wire() + ':' + at.toEpochMilli(), "", MailScenario.BREVO, TimelineStatus.MARK, at, false, url, detail, mark);
  }
}
