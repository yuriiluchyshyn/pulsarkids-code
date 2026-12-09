package com.pulsarkids.api.mail.timeline;

import com.pulsarkids.api.mail.timeline.brevo.BrevoEvent;
import com.pulsarkids.api.mail.timeline.brevo.BrevoPages;
import com.pulsarkids.api.mail.core.Discover;
import com.pulsarkids.api.mail.core.Programmes;
import com.pulsarkids.api.mail.model.engagement.EngagementBlock;
import com.pulsarkids.api.mail.model.engagement.EngagementStatus;
import com.pulsarkids.api.mail.model.programmes.InfoProgramme;
import com.pulsarkids.api.mail.model.MailSwitch;
import java.time.Instant;
import java.time.ZoneId;
import java.util.List;
import java.util.Map;
import java.util.Set;
import lombok.Builder;

/**
 * Everything the timeline's sources know of one account, gathered once by `mail/service/timeline/MailTimelineService` from
 * Brevo, Stripe and our database; the sources read nothing else. `until` — how far ahead letters are planned.
 *
 * @param templateNames every Brevo template by id, the automations' copies too (a sent letter carries its copy's id)
 * @param templates every active template by name, our own (oldest) id
 * @param automations Brevo's automations by name
 * @param family what the information programmes know of the family (`wanted` false — none of their letters go)
 * @param topics the topics of each programme active in Brevo
 * @param discover what DISCOVER knows of the family (`wanted` false — none of its letters go); null — not read
 * @param discoverTopics the topics of DISCOVER active in Brevo
 * @param rhythm what PLAN_RHYTHM knows of the family (`wanted` false — none of its letters go); null — not read
 * @param rhythmTopics the games of PLAN_RHYTHM active in Brevo
 * @param engagementBlock why no engagement letter goes; null — nothing in the way
 * @param free on the free plan (or paying is off): only then the engagement letters go
 * @param engagementBegan when the family's engagement programme began (its sign-up, confirmation or consent, or the programme's switching on)
 * @param digest the weekly report will go (subscribed, confirmed, a plan that shows progress)
 * @param inactiveOn the owner switched the letters to accounts nobody opens on
 */
@Builder(toBuilder = true)
public record TimelineFacts(
    Instant now, Instant until, ZoneId zone, Long contactId,
    List<BrevoEvent> events, List<Instant> unsubscribed, List<Instant> unsubscribedByAdmin,
    Instant subscriptionsChangedAt, String subscriptionsChange,
    Map<Long, String> templateNames, Map<String, Long> templates, Map<String, Long> automations,
    Set<MailSwitch> subscriptions,
    Programmes.Family family, Map<InfoProgramme, Set<String>> topics, Discover.Family discover, Set<String> discoverTopics,
    com.pulsarkids.api.mail.core.Rhythm.Family rhythm, Set<String> rhythmTopics,
    EngagementBlock engagementBlock, boolean free, EngagementStatus engagementStatus, Instant engagementBegan,
    boolean digest, boolean confirmed, boolean disabled,
    boolean inactiveOn, Instant lastSeen) {

  public TimelineFacts {
    events = events == null ? List.of() : events;
    unsubscribed = unsubscribed == null ? List.of() : unsubscribed;
    unsubscribedByAdmin = unsubscribedByAdmin == null ? List.of() : unsubscribedByAdmin;
    templateNames = templateNames == null ? Map.of() : templateNames;
    templates = templates == null ? Map.of() : templates;
    automations = automations == null ? Map.of() : automations;
    subscriptions = subscriptions == null ? Set.of() : subscriptions;
    topics = topics == null ? Map.of() : topics;
    discoverTopics = discoverTopics == null ? Set.of() : discoverTopics;
    rhythmTopics = rhythmTopics == null ? Set.of() : rhythmTopics;
  }

  /** The page of an active template in Brevo, or the list of templates when there is none of the name. */
  public String templateUrl(String name) {
    return BrevoPages.template(templates.get(name));
  }

  /** The page of an automation in Brevo, or of the template when there is no automation of the name. */
  public String automationUrl(String automation, String template) {
    Long id = automations.get(automation);
    return id != null ? BrevoPages.automation(id) : templateUrl(template);
  }
}
