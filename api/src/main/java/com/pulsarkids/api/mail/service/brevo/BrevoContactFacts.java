package com.pulsarkids.api.mail.service.brevo;

import static com.pulsarkids.api.mail.service.brevo.BrevoSyncWords.LANG;
import static com.pulsarkids.api.mail.service.brevo.BrevoSyncWords.NONE;

import com.pulsarkids.api.core.perks.EngagementPerks;
import com.pulsarkids.api.data.account.Parent;
import com.pulsarkids.api.data.child.profile.Child;
import com.pulsarkids.api.data.child.profile.ChildRepository;
import com.pulsarkids.api.data.child.progress.ChildStats;
import com.pulsarkids.api.data.child.progress.ChildStatsRepository;
import com.pulsarkids.api.mail.core.Digest;
import com.pulsarkids.api.mail.core.MailLinks;
import com.pulsarkids.api.mail.model.MailTemplate;
import com.pulsarkids.api.mail.model.brevo.BrevoAttribute;
import com.pulsarkids.api.model.plans.PlanTier;
import com.pulsarkids.api.service.billing.subscription.allowance.DemoTerms;
import java.time.Instant;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

/**
 * The facts of a family Brevo's templates read: its language, country, account, plan, days and whether a child has
 * played.
 */
@Component
@RequiredArgsConstructor
class BrevoContactFacts {
  private static final String DEMO = "demo";
  private static final String CONFIRMED = "confirmed";
  private static final DateTimeFormatter DAY = DateTimeFormatter.ofPattern("yyyy-MM-dd").withZone(ZoneOffset.UTC);

  private final ChildRepository children;
  private final ChildStatsRepository stats;
  private final EngagementPerks perks;
  private final DemoTerms demoTerms;

  PlanTier tierOf(Parent parent, Map<Integer, PlanTier> tiers) {
    Map<Integer, PlanTier> known = tiers == null ? perks.tiers() : tiers;
    if (known.isEmpty()) return null;
    return known.getOrDefault(parent.getId(), PlanTier.FREE);
  }

  Map<String, Object> attributesOf(Parent parent, PlanTier tier) {
    Map<String, Object> out = new LinkedHashMap<>();
    boolean demo = !parent.isConfirmed();
    out.put(BrevoAttribute.LANG.name(), parent.getLang() == null ? NONE : parent.getLang());
    out.put(BrevoAttribute.MAIL_LANG.name(), Digest.langOf(parent.getLang(), parent.getCountry()).wire());
    out.put(BrevoAttribute.COUNTRY.name(), parent.getCountry() == null ? NONE : parent.getCountry());
    out.put(BrevoAttribute.ACCOUNT.name(), demo ? DEMO : CONFIRMED);
    if (tier != null) out.put(BrevoAttribute.PLAN.name(), tier.wire());
    day(out, BrevoAttribute.CREATED_AT, parent.getCreatedAt());
    day(out, BrevoAttribute.CONFIRMED_AT, parent.getConfirmedAt());
    day(out, BrevoAttribute.DEMO_UNTIL, demoTerms.weekEnd(parent));
    out.put(BrevoAttribute.DEMO_URL.name(), demo ? MailLinks.demo(parent.getId()) : NONE);
    out.put(BrevoAttribute.PLAYED.name(), played(parent.getId()));
    // Every letter carries the way to its settings; the automations' letters read it from the contact.
    out.put(MailTemplate.MANAGE_URL, MailLinks.manage(parent.getId()));
    return out;
  }

  private static void day(Map<String, Object> out, BrevoAttribute attribute, Instant at) {
    if (at != null) out.put(attribute.name(), DAY.format(at));
  }

  private boolean played(int parentId) {
    List<String> ids = children.findByParentIdOrderBySortIndexAscCreatedAtAsc(parentId).stream().map(Child::getId).toList();
    return !ids.isEmpty() && stats.findAllById(ids).stream().mapToInt(ChildStats::getTasksCompleted).sum() > 0;
  }
}
