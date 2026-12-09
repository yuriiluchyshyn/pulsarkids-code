package com.pulsarkids.api.model.plans;

import lombok.AccessLevel;
import lombok.NoArgsConstructor;

/**
 * The JSON fields of the plans' rights. Like `model/Fields` (which keeps the names several domains share), they are the contract with the
 * clients: the value of a constant never changes, whatever the constant is called.
 */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class PlanFields {
  public static final String ALL_COUNT = "all";
  public static final String TOPICS = "topics";
  public static final String CHILDREN_INCLUDED = "childrenIncluded";
  public static final String DAILY_MINUTES = "dailyMinutes";
  public static final String ON_SITE = "onSite";
  public static final String ON_PAYWALL = "onPaywall";
  public static final String FAMILY_GOALS = "familyGoals";
  public static final String CUSTOM_THEMES = "customThemes";
  public static final String START_LEVEL = "startLevel";
  public static final String CHOSEN = "chosen";
}
