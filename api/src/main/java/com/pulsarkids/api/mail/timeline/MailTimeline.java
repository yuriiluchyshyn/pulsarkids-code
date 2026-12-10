package com.pulsarkids.api.mail.timeline;

import com.pulsarkids.api.mail.model.MailScenario;
import com.pulsarkids.api.mail.model.MailSwitch;
import java.time.Instant;
import java.util.List;
import java.util.Map;

/**
 * An account's letters on one line of time: what went, what failed, what is planned until `until`, and the marks of
 * its subscriptions (`items`, oldest first); every family template of Brevo with its last state (`templates` — the
 * ones that only follow an event too); when each scenario's next letter is expected beyond the line (`next`); and
 * which mailings the family is in (`subscriptions`).
 */
public record MailTimeline(Instant now, Instant until, String contactUrl, List<MailTimelineItem> items,
    List<Template> templates, Map<MailScenario, Instant> next, List<Subscription> subscriptions) {

  /** A template of Brevo as the account sees it: `state` — its newest point on the timeline, null — none. */
  public record Template(String name, MailScenario scenario, String url, TimelineStatus state, Instant at) {}

  /** A mailing and whether the family is in it. */
  public record Subscription(MailSwitch mailing, String title, boolean on) {}
}
