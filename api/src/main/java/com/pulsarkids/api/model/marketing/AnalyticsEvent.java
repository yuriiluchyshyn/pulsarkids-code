package com.pulsarkids.api.model.marketing;

import com.pulsarkids.api.model.Wire;
import lombok.Getter;
import lombok.RequiredArgsConstructor;
import lombok.experimental.Accessors;

/**
 * The events the game may report to Google Analytics (`POST /api/events`) —
 * the same list as `AnalyticsEvent` of `packages/analytics/src/events.ts`.
 * A name not here is dropped.
 */
@Getter
@Accessors(fluent = true)
@RequiredArgsConstructor
public enum AnalyticsEvent implements Wire {
  SITE_VISIT("site_visit"),
  TRIAL_CLICK("trial_click"),
  TRIAL_START("trial_start"),
  SHEET_PRINT("sheet_print"),
  SITE_CLICK("site_click"),
  SCROLL_DEPTH("scroll_depth"),
  SECTION_VIEW("section_view"),
  TRIAL_END("trial_end"),
  TRIAL_SIGNUP("trial_signup"),
  PARENT_OPEN("parent_open"),
  CHILD_OPEN("child_open"),
  GALAXY_SELECT("galaxy_select"),
  GAME_SELECT("game_select"),
  WORLD_OPEN("world_open"),
  PAGE_VIEW("page_view"),
  SIGN_UP("sign_up"),
  CHILD_CREATED("child_created"),
  /** The child's wizard opened (`reason`: auto, link, add). */
  CHILD_WIZARD_OPEN("child_wizard_open"),
  /** The child's wizard reached a step (`step`: 2, 3, done). */
  CHILD_WIZARD_STEP("child_wizard_step"),
  /** «Налаштувати пізніше» on a step of the child's wizard (`step`). */
  CHILD_WIZARD_LATER("child_wizard_later"),
  /** A child's first game was started for them (`game`, `via`: wizard, email). */
  FIRST_GAME_LAUNCH("first_game_launch"),
  FIRST_TASK("first_task"),
  DAILY_LIMIT_REACHED("daily_limit_reached"),
  PAYWALL_VIEW("paywall_view"),
  PLAN_CHOOSE("plan_choose"),
  BEGIN_CHECKOUT("begin_checkout"),
  /** Where the session came from (`source`, `medium`, `campaign`) — GA4's own event that sets a session's traffic source. */
  CAMPAIGN_DETAILS("campaign_details");

  private final String wire;
}
