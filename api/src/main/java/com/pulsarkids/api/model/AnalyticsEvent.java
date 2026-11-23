package com.pulsarkids.api.model;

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
  PAGE_VIEW("page_view");

  private final String wire;
}
