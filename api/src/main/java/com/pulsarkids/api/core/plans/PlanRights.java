package com.pulsarkids.api.core.plans;

import com.pulsarkids.api.model.plans.PlanFields;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.core.content.GameIndex;
import com.fasterxml.jackson.databind.JsonNode;
import com.pulsarkids.api.model.Defaults;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.model.plans.PlanTier;
import java.util.Map;
import java.util.TreeMap;

/**
 * What a plan opens in the game — a row of `wk_plans`, a column a right. Nothing here depends on a language or a price:
 * those are Stripe's.
 *
 * @param childrenIncluded children before a paid place is added
 * @param dailyMinutes     the day's play of the family; null — the parents set the time
 * @param onSite           shown on the site's page of prices
 * @param onPaywall        shown in the game's window of plans
 * @param timeControl      the parents set the day's limit, the session and the rest
 * @param familyGoals      goals of the parents' own
 * @param progress         the weekly letter and the quality of the child's tasks
 * @param customThemes     every theme, not only the galaxy
 * @param startLevel       the parents move a game's starting step
 * @param games            the owner's own choice, game id → open; a game that is not here stands as the catalogue says
 */
public record PlanRights(PlanTier tier, int childrenIncluded, Integer dailyMinutes, boolean onSite, boolean onPaywall, boolean timeControl,
    boolean familyGoals, boolean progress, boolean customThemes, boolean startLevel, Map<String, Boolean> games) {
  public static final int MAX_CHILDREN = 20;
  private static final int MAX_MINUTES = 24 * 60;
  private static final int FAMILY_CHILDREN = 3;

  /** What a plan gives until the owner changes it. */
  public static PlanRights defaults(PlanTier tier) {
    boolean whole = tier == PlanTier.FAMILY || tier == PlanTier.MAX;
    boolean shown = tier == PlanTier.BASIC || tier == PlanTier.FAMILY;
    return new PlanRights(tier, whole ? FAMILY_CHILDREN : 1, whole ? null : Defaults.FREE_DAILY_MINUTES, shown, shown, whole, whole, whole, whole, whole, Map.of());
  }

  /** Max has room for any number of children; its number in the table says nothing. */
  public boolean unlimitedChildren() {
    return tier == PlanTier.MAX;
  }

  /** Whether a game is open in this plan: the owner's choice, else the catalogue's (`GameIndex`). */
  public boolean open(String gameId) {
    Boolean chosen = games.get(gameId);
    return chosen != null ? chosen : GameIndex.openByDefault(gameId, tier);
  }

  /** These rights with what the admin sent over them; null — something of the wrong kind, nothing is taken. */
  public PlanRights edited(JsonNode body) {
    if (body == null || !body.isObject()) return null;
    int children = childrenIncluded;
    JsonNode rawChildren = Json.at(body, PlanFields.CHILDREN_INCLUDED);
    if (Json.present(rawChildren)) {
      if (!Json.isInt(rawChildren)) return null;
      children = (int) Json.intOf(rawChildren);
      if (children < 1 || children > MAX_CHILDREN) return null;
    }
    Integer minutes = dailyMinutes;
    if (body.has(PlanFields.DAILY_MINUTES)) {
      JsonNode raw = body.get(PlanFields.DAILY_MINUTES);
      if (raw.isNull()) minutes = null;
      else if (!Json.isInt(raw) || Json.intOf(raw) < 1 || Json.intOf(raw) > MAX_MINUTES) return null;
      else minutes = (int) Json.intOf(raw);
    }
    Map<String, Boolean> chosen = new TreeMap<>(games);
    JsonNode rawGames = Json.at(body, Fields.GAMES);
    if (Json.present(rawGames)) {
      if (!rawGames.isObject()) return null;
      for (Map.Entry<String, JsonNode> game : rawGames.properties()) {
        // A game the catalogue does not have is refused; null takes the owner's choice back.
        if (!GameIndex.has(game.getKey())) return null;
        if (game.getValue().isNull()) chosen.remove(game.getKey());
        else if (game.getValue().isBoolean()) chosen.put(game.getKey(), game.getValue().booleanValue());
        else return null;
      }
    }
    Boolean site = flag(body, PlanFields.ON_SITE, onSite);
    Boolean paywall = flag(body, PlanFields.ON_PAYWALL, onPaywall);
    Boolean time = flag(body, Fields.TIME_CONTROL, timeControl);
    Boolean goals = flag(body, PlanFields.FAMILY_GOALS, familyGoals);
    Boolean shown = flag(body, Fields.PROGRESS, progress);
    Boolean themes = flag(body, PlanFields.CUSTOM_THEMES, customThemes);
    Boolean level = flag(body, PlanFields.START_LEVEL, startLevel);
    if (site == null || paywall == null || time == null || goals == null || shown == null || themes == null || level == null) return null;
    // Where the parents do not set the time, the plan has to.
    if (!time && minutes == null) return null;
    return new PlanRights(tier, children, minutes, site, paywall, time, goals, shown, themes, level, Map.copyOf(chosen));
  }

  private static Boolean flag(JsonNode body, String field, boolean now) {
    JsonNode raw = Json.at(body, field);
    if (!Json.present(raw)) return now;
    return raw.isBoolean() ? raw.booleanValue() : null;
  }

  /** The rights as the clients are told them. */
  public Map<String, Object> view() {
    return Json.map(
        Fields.TIER, tier.wire(),
        PlanFields.CHILDREN_INCLUDED, unlimitedChildren() ? null : childrenIncluded,
        PlanFields.DAILY_MINUTES, dailyMinutes,
        PlanFields.ON_SITE, onSite,
        PlanFields.ON_PAYWALL, onPaywall,
        Fields.TIME_CONTROL, timeControl,
        PlanFields.FAMILY_GOALS, familyGoals,
        Fields.PROGRESS, progress,
        PlanFields.CUSTOM_THEMES, customThemes,
        PlanFields.START_LEVEL, startLevel);
  }
}
