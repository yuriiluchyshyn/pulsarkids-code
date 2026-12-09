package com.pulsarkids.api.mail.model.programmes;

import com.pulsarkids.api.core.plans.PlanRights;
import java.util.Arrays;
import java.util.function.Predicate;
import lombok.Getter;
import lombok.RequiredArgsConstructor;

/**
 * The personal topics of DISCOVER (docs/specs/features/discover-programme.feature): each goes only to a family that has
 * not tried what it tells about (`mail/core/Discover.untried`). A template `DISCOVER-<slug>` with a slug that is none of
 * these is a general topic: it goes to anyone once the personal ones are gone. `returnTwin` — the topic of
 * RETURN_PROGRAM about the same thing: a family that got one of the pair never gets the other. `right` — what of a plan
 * the thing needs; a family whose plan lacks it still gets the letter, with a note on the plan that has it. `galaxy` —
 * a topic about one galaxy: it goes while no child has played a game of it (`<galaxy>:<game>`).
 */
@Getter
@RequiredArgsConstructor
public enum DiscoverTopic {
  FAMILY_GOALS("family-goals", "first-family-goal", PlanRights::familyGoals, null),
  SECOND_CHILD("second-child", "several-children", (rights) -> rights.unlimitedChildren() || rights.childrenIncluded() > 1, null),
  SCREEN_LIMITS("screen-limits", "screen-time", PlanRights::timeControl, null),
  WEATHER_DIARY("weather-diary", null, null, null),
  QUICK_ACCESS("quick-access", null, null, null),
  CHILD_THEME("child-theme", "themes", PlanRights::customThemes, null),
  WEEKLY_REPORT("weekly-report", "friday-report", PlanRights::progress, null),
  COMPANION_SPEED("companion-speed", "companion-rollback", null, null),
  VOICE_CHOICE("voice-choice", "separate-languages", null, null),
  GALAXY_MATH("galaxy-math", "real-life-math", null, "math"),
  GALAXY_GEOGRAPHY("galaxy-geography", "world-in-hand", null, "geography"),
  GALAXY_LANGUAGE("galaxy-language", "reading-and-words", null, "language"),
  GALAXY_LOGIC("galaxy-logic", "logic", null, "logic"),
  GALAXY_ASTRONOMY("galaxy-astronomy", "space", null, "astronomy"),
  GALAXY_HISTORY("galaxy-history", "history", null, "history"),
  GALAXY_ECOLOGY("galaxy-ecology", null, null, "ecology"),
  GALAXY_NATURE("galaxy-nature", null, null, "nature"),
  GALAXY_ART("galaxy-art", "art-and-nature", null, "art");

  private final String slug;
  private final String returnTwin;
  private final Predicate<PlanRights> right;
  private final String galaxy;

  /** Whether a plan has what the topic tells about (a topic that needs nothing — always). */
  public boolean in(PlanRights rights) {
    return right == null || rights != null && right.test(rights);
  }

  /** The personal topic of a slug, or null — a general one. */
  public static DiscoverTopic of(String slug) {
    return Arrays.stream(values()).filter((one) -> one.slug.equals(slug)).findFirst().orElse(null);
  }

  /** The personal topic whose twin in RETURN_PROGRAM is `returnSlug`, or null. */
  public static DiscoverTopic ofReturn(String returnSlug) {
    return Arrays.stream(values()).filter((one) -> returnSlug.equals(one.returnTwin)).findFirst().orElse(null);
  }
}
