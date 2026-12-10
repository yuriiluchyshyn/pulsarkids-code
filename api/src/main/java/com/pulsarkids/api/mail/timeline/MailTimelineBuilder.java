package com.pulsarkids.api.mail.timeline;

import com.pulsarkids.api.mail.timeline.brevo.BrevoPages;
import com.pulsarkids.api.mail.model.MailScenario;
import com.pulsarkids.api.mail.model.MailSwitch;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Collection;
import java.util.Comparator;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;

/**
 * Builds an account's `MailTimeline` out of its `TimelineFacts`: each source (`MailTimelineSources.ALL`, in order — the
 * history first, so the planners see what already went) puts its points, then the timeline is sorted, cut at
 * `until`, and every family template of Brevo is listed with its newest point.
 * <pre>MailTimelineBuilder.of(facts).from(MailTimelineSources.ALL).build()</pre>
 */
public final class MailTimelineBuilder {
  private final TimelineFacts facts;
  private final List<MailTimelineItem> items = new ArrayList<>();
  private final Map<MailScenario, Instant> next = new EnumMap<>(MailScenario.class);

  private MailTimelineBuilder(TimelineFacts facts) {
    this.facts = facts;
  }

  public static MailTimelineBuilder of(TimelineFacts facts) {
    return new MailTimelineBuilder(facts);
  }

  /** Lets each source put its points, in the order given. */
  public MailTimelineBuilder from(Collection<? extends MailTimelineSource> sources) {
    for (MailTimelineSource source : sources) source.add(facts, this);
    return this;
  }

  public MailTimelineBuilder add(MailTimelineItem item) {
    items.add(item);
    return this;
  }

  /** When the scenario's next letter is expected, also beyond `until` (the first one said wins). */
  public MailTimelineBuilder next(MailScenario scenario, Instant at) {
    next.merge(scenario, at, (was, now) -> was.isBefore(now) ? was : now);
    return this;
  }

  /** The points put so far: a later source reads what an earlier one put. */
  public List<MailTimelineItem> items() {
    return List.copyOf(items);
  }

  public MailTimeline build() {
    List<MailTimelineItem> line = items.stream()
        .filter((one) -> one.at() != null && (one.status() != TimelineStatus.PLANNED || !one.at().isAfter(facts.until())))
        .sorted(Comparator.comparing(MailTimelineItem::at)).toList();
    for (MailTimelineItem one : line) if (one.status() == TimelineStatus.PLANNED) next(one.scenario(), one.at());
    List<MailTimeline.Template> templates = new ArrayList<>();
    facts.templates().forEach((name, id) -> {
      MailScenario scenario = MailScenario.of(name);
      if (!scenario.isFamily()) return;
      // The newest letter that went (or failed), else the first planned one.
      MailTimelineItem went = null;
      MailTimelineItem planned = null;
      for (MailTimelineItem one : line) {
        if (!name.equals(one.name())) continue;
        if (one.status() != TimelineStatus.PLANNED) went = one;
        else if (planned == null) planned = one;
      }
      MailTimelineItem newest = went != null ? went : planned;
      templates.add(new MailTimeline.Template(name, scenario, BrevoPages.template(id), newest == null ? null : newest.status(), newest == null ? null : newest.at()));
    });
    templates.sort(Comparator.comparing((MailTimeline.Template t) -> t.scenario().ordinal()).thenComparing(MailTimeline.Template::name));
    List<MailTimeline.Subscription> subscriptions = new ArrayList<>();
    for (MailSwitch mailing : MailSwitch.values()) subscriptions.add(new MailTimeline.Subscription(mailing, mailing.getList().getTitle(), facts.subscriptions().contains(mailing)));
    return new MailTimeline(facts.now(), facts.until(), BrevoPages.contact(facts.contactId()), line, templates, next, subscriptions);
  }
}
