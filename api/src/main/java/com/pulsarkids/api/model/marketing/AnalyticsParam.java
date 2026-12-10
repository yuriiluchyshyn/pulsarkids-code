package com.pulsarkids.api.model.marketing;

import com.pulsarkids.api.model.Wire;
import lombok.Getter;
import lombok.RequiredArgsConstructor;
import lombok.experimental.Accessors;

/**
 * The details an event may carry to Google Analytics — the same list as
 * `AnalyticsParam` of `packages/analytics/src/events.ts`. None of them names a
 * person; a detail not here is dropped, so nothing else can slip through.
 */
@Getter
@Accessors(fluent = true)
@RequiredArgsConstructor
public enum AnalyticsParam implements Wire {
  LANG("lang"),
  PORTAL("portal"),
  TRIAL("trial"),
  VIA("via"),
  LINK("link"),
  GALAXY("galaxy"),
  GAME("game"),
  PAGE_PATH("page_path"),
  LABEL("label"),
  TARGET("target"),
  SECTION("section"),
  PERCENT("percent"),
  /** How a parent account was made: `auth0`, `email`. */
  METHOD("method"),
  /** How many children the account has now. */
  CHILDREN("children"),
  /** A step of the child's wizard: 1, 2, 3, `done`. */
  STEP("step"),
  /** A plan's kind: `basic`, `family`. */
  PLAN("plan"),
  /** A plan's period: `month`, `year`. */
  PERIOD("period"),
  /** Why the plans were opened (`mustChoose`, `upgrade`…). */
  REASON("reason"),
  CURRENCY("currency"),
  VALUE("value"),
  /** A campaign's labels (`utm_source`, `utm_medium`, `utm_campaign` or the owner's `?l=`). */
  SOURCE("source"),
  MEDIUM("medium"),
  CAMPAIGN("campaign");

  private final String wire;
}
