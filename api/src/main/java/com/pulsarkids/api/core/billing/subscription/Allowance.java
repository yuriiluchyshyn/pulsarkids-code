package com.pulsarkids.api.core.billing.subscription;

import com.pulsarkids.api.core.child.ScreenTime;
import com.pulsarkids.api.core.plans.PlanRights;
import com.pulsarkids.api.model.Defaults;
import java.time.Instant;

/**
 * What an account's plan lets it do. No plan chosen and Basic are the same: one child, no family goals of the
 * parents' own, no setting of the screen time (the plan's `dailyMinutes` a day, with the default session and break),
 * no weekly letter. Family — and a gift of it — sets goals and screen time and has as many children as its places;
 * with the paid mode off nothing is limited.
 *
 * @param children   child profiles allowed; null — any number
 * @param goals      the parents may set goals for the path
 * @param screenTime the parents may set the screen time (and top the tank up)
 * @param dailyMinutes the day's play when they may not
 * @param progress   the parents are shown the children's progress — the weekly letter (Family only)
 * @param demoFullGamesUntil a demo not yet confirmed, in its first week: until when it plays by Basic's rights; else null
 */
public record Allowance(Integer children, boolean goals, boolean screenTime, int dailyMinutes, boolean progress, PlanRights rights, Instant demoFullGamesUntil) {
  public static final Allowance UNLIMITED= new Allowance(null, true, true, 0, true, null, null);

  /** Every theme, and moving a game's starting step (no rights — nothing is limited). */
  public boolean themes() {
    return rights == null || rights.customThemes();
  }

  public boolean startLevel() {
    return rights == null || rights.startLevel();
  }

  public boolean open(String gameId) {
    return rights == null || gameId == null || rights.open(gameId);
  }

  /** The limits a child plays by: the parents' own, or — where they may not set them — the plan's. */
  public ScreenTime.Limits limits(ScreenTime.Limits own) {
    return screenTime ? own : new ScreenTime.Limits(Math.min(Defaults.SESSION_MINUTES, dailyMinutes), Defaults.COOLDOWN_MINUTES, dailyMinutes);
  }
}
