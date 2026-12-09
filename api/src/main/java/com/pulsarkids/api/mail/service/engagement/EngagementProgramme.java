package com.pulsarkids.api.mail.service.engagement;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.mail.MailFields;
import com.pulsarkids.api.mail.core.Engagement;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.service.marketing.settings.SettingsService;
import java.time.Instant;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

/**
 * The owner's switch of the engagement programme (`wk_settings`): on or off, since when, and whether EU families get
 * the discounts.
 */
@Component
@RequiredArgsConstructor
public class EngagementProgramme {
  public static final String SETTING = "engagement";
  private static final String SINCE = "since";

  private final SettingsService siteSettings;

  /** The programme as the owner set it; off until they switch it on. */
  public Engagement.Programme programme() {
    JsonNode kept = siteSettings.setting(SETTING);
    String since = Json.text(Json.at(kept, SINCE));
    return new Engagement.Programme(Json.at(kept, Fields.ENABLED).asBoolean(false), since == null ? null : Instant.parse(since), Json.at(kept, MailFields.EU_DISCOUNTS).asBoolean(false));
  }

  /** On or off for everyone; `now` — when it was switched on. */
  public Engagement.Programme switchTo(boolean on, Instant now) {
    Engagement.Programme was = programme();
    if (was.on() == on) return was;
    return keep(new Engagement.Programme(on, on ? now : was.since(), was.euDiscounts()));
  }

  /** Whether the letters offer discounts to families in the EU. */
  public Engagement.Programme discountsInEu(boolean on) {
    Engagement.Programme was = programme();
    return keep(new Engagement.Programme(was.on(), was.since(), on));
  }

  private Engagement.Programme keep(Engagement.Programme programme) {
    ObjectNode value = Json.object().put(Fields.ENABLED, programme.on()).put(MailFields.EU_DISCOUNTS, programme.euDiscounts());
    if (programme.since() != null) value.put(SINCE, programme.since().toString());
    siteSettings.setSetting(SETTING, value);
    return programme;
  }
}
