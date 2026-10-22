import type { ScreenTimeState, TimeControl } from '@/core/child/store/useGameStore';

/**
 * Time away from the game gives the tank back, little by little — the same rule
 * as the server's `ScreenTime.refillIfRested`: a rest as long as the parents'
 * cooldown returns a whole session, half of it — half a session. What comes
 * back moves to the day's total, so the daily cap still counts every minute.
 *
 * The server decides (it answers on every `/session/*` call and on load); this
 * keeps the gauge honest in between, so a child who left a game half-played
 * sees the tank filling up on the hub and not only after opening the next game.
 */

/** A gap this short is the same play going on, not a rest (the server's `HEARTBEAT_MAX_GAP_MS`). */
export const REST_MIN_MS = 90_000;

/** The screen time with whatever the time away has given back by `now`. */
export function refillIfRested(
  timeControl: TimeControl,
  screenTime: ScreenTimeState,
  now: number,
): ScreenTimeState {
  const { sessionStartedAt, restFromAt, sessionElapsedMs } = screenTime;
  // Play is going on, or there is nothing to give back.
  if (sessionStartedAt != null || restFromAt == null || !(sessionElapsedMs > 0)) return screenTime;
  const rested = now - restFromAt;
  if (rested <= REST_MIN_MS) return screenTime;

  const sessionMs = Math.max(1, timeControl.sessionDurationMinutes) * 60_000;
  const cooldownMs = Math.max(0, timeControl.cooldownMinutes) * 60_000;
  const back = cooldownMs > 0 ? Math.min(sessionElapsedMs, (rested * sessionMs) / cooldownMs) : sessionElapsedMs;
  return {
    ...screenTime,
    minutesUsedToday: screenTime.minutesUsedToday + back / 60_000,
    sessionElapsedMs: sessionElapsedMs - back,
    // Counted: the rest that is left is measured from here.
    restFromAt: now,
  };
}
