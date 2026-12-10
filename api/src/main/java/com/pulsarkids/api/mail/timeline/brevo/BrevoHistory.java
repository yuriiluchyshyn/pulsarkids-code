package com.pulsarkids.api.mail.timeline.brevo;

import com.pulsarkids.api.mail.timeline.MailTimelineBuilder;
import com.pulsarkids.api.mail.timeline.MailTimelineItem;
import com.pulsarkids.api.mail.timeline.MailTimelineSource;
import com.pulsarkids.api.mail.timeline.TimelineFacts;
import com.pulsarkids.api.mail.timeline.TimelineMark;
import com.pulsarkids.api.mail.timeline.TimelineStatus;
import com.pulsarkids.api.mail.model.MailScenario;
import java.time.Instant;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;

/**
 * What already happened, as Brevo keeps it: every letter of its log for the address (ours, its automations', its own)
 * — sent or failed — and the marks of the subscriptions (unsubscribed, spam, a change of mailings). Answers for no
 * scenario of its own: every scenario's letters that went come from here.
 */
public final class BrevoHistory implements MailTimelineSource {
  /** Brevo's events that mean the letter did not reach the family. */
  private static final Set<String> FAILURES = Set.of("hardBounces", "softBounces", "blocked", "invalid", "error");
  /** Brevo's events that mean it did. */
  private static final Set<String> REACHED = Set.of("delivered", "opened", "uniqueOpened", "clicks", "loadedByProxy");
  private static final String UNSUBSCRIBED = "unsubscribed";
  private static final String SPAM = "spam";
  private static final String SENT_ID = "sent:";

  @Override
  public Set<MailScenario> scenarios() {
    return Set.of();
  }

  /** One letter's events together. */
  private static final class Letter {
    private Instant at;
    private String subject;
    private Long templateId;
    private boolean failed;
    private boolean reached;
    private String reason;
  }

  @Override
  public void add(TimelineFacts facts, MailTimelineBuilder timeline) {
    Map<String, Letter> letters = new LinkedHashMap<>();
    List<MailTimelineItem> marks = new ArrayList<>();
    String contact = BrevoPages.contact(facts.contactId());
    for (BrevoEvent event : facts.events()) {
      if (event.at() == null) continue;
      if (UNSUBSCRIBED.equals(event.event())) marks.add(MailTimelineItem.mark(TimelineMark.UNSUBSCRIBED, event.at(), contact, event.subject()));
      if (SPAM.equals(event.event())) marks.add(MailTimelineItem.mark(TimelineMark.SPAM, event.at(), contact, event.subject()));
      String key = event.messageId() != null ? event.messageId() : event.subject() + '@' + event.at();
      Letter letter = letters.computeIfAbsent(key, (k) -> new Letter());
      if (letter.at == null || event.at().isBefore(letter.at)) letter.at = event.at();
      if (letter.subject == null) letter.subject = event.subject();
      if (letter.templateId == null) letter.templateId = event.templateId();
      if (FAILURES.contains(event.event())) {
        letter.failed = true;
        if (letter.reason == null) letter.reason = event.reason() != null ? event.reason() : event.event();
      }
      if (REACHED.contains(event.event())) letter.reached = true;
    }
    letters.forEach((key, letter) -> {
      String template = letter.templateId == null ? null : facts.templateNames().get(letter.templateId);
      MailScenario scenario = MailScenario.of(template);
      String name = template != null ? template : letter.subject;
      String url = template != null ? facts.templateUrl(template) : contact;
      if (template != null && !facts.templates().containsKey(template)) url = BrevoPages.template(letter.templateId);
      boolean failed = letter.failed && !letter.reached;
      timeline.add(new MailTimelineItem(SENT_ID + key, name, scenario, failed ? TimelineStatus.FAILED : TimelineStatus.SENT, letter.at, false, url,
          failed ? letter.reason : letter.subject, null));
    });
    marks.forEach(timeline::add);
    for (Instant at : facts.unsubscribed()) timeline.add(MailTimelineItem.mark(TimelineMark.UNSUBSCRIBED, at, contact, null));
    for (Instant at : facts.unsubscribedByAdmin()) timeline.add(MailTimelineItem.mark(TimelineMark.UNSUBSCRIBED_BY_ADMIN, at, contact, null));
    if (facts.subscriptionsChangedAt() != null) {
      timeline.add(MailTimelineItem.mark(TimelineMark.SUBSCRIPTIONS_CHANGED, facts.subscriptionsChangedAt(), contact, facts.subscriptionsChange()));
    }
  }
}
