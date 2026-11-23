package com.pulsarkids.api.model;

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
  PERCENT("percent");

  private final String wire;
}
