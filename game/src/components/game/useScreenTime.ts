import { useCallback, useEffect, useRef, useState } from 'react';
import { AnalyticsEvent, AnalyticsParam, track } from '@/core/app/analytics';
import { api, type SessionView } from '@/core/account/api/client';
import { useAuthStore } from '@/core/account/auth/useAuthStore';
import { useLimits } from '@/core/account/billing/useLimits';
import { useDemo } from '@/core/app/demo';
import { useGameStore } from '@/core/child/store/useGameStore';
import { computeScreenTime } from '@/core/child/time/screenTime';

/**
 * Non-aggressive screen-time engine (Tech Spec v2.1 FR-TIME, PRD v4.0 §2.2).
 *
 * The SERVER owns the play-time budget: entering a game calls
 * `POST /api/v1/session/start`, a heartbeat `PUT /api/v1/session/heartbeat`
 * goes out every 30 s while the child plays, and leaving sends a final "pause"
 * beat. Clearing storage, reloading or logging in elsewhere therefore cannot
 * refill the tank. The store keeps a local mirror purely to animate the themed
 * "fuel" gauge between beats — there is never a visible countdown (AC-2).
 */
export interface ScreenTimeStatus {
  /** Remaining session fuel, 0..100, recomputed every second. */
  fuelPct: number;
  /** True the moment the tank hits empty (session or daily limit reached). */
  depleted: boolean;
  /** True while the rest cooldown is still counting down. */
  inCooldown: boolean;
  /** Seconds left until the transport can be refuelled (play resumes). */
  cooldownRemainingSec: number;
  /** Convenience: play is allowed right now (not resting). */
  ready: boolean;
  /**
   * The server has answered for this visit (or could not be reached), so the
   * gauge is current. Before that the local mirror may be stale — yesterday's
   * empty tank, a rest that has since ended — and must not lock anything.
   */
  synced: boolean;
  /** Tell the server the session is over (after the bedtime hand-off). */
  endSession: () => void;
}

/**
 * The child whose gauge the server has already confirmed in this page load —
 * remembered across game screens, so «Ще раз!» on an empty tank is stopped at
 * the very next screen and not one tap later.
 */
let syncedChild: string | null = null;

const TICK_MS = 1000;
const HEARTBEAT_MS = 30_000;
/** How often a child who is resting asks the server whether the rest is still on. */
const REST_POLL_MS = 15_000;

export function useScreenTime(active: boolean, gameId?: string): ScreenTimeStatus {
  const timeControl = useGameStore((s) => s.settings.timeControl);
  const screenTime = useGameStore((s) => s.screenTime);
  const startPlaySession = useGameStore((s) => s.startPlaySession);
  const pausePlaySession = useGameStore((s) => s.pausePlaySession);
  const enterCooldown = useGameStore((s) => s.enterCooldown);
  const childId = useGameStore((s) => s.activeChildId);
  // The trial game's guest has no play time on the server, even on a signed-in device.
  const signedIn = useAuthStore((s) => s.token);
  /** The day's limit, not the session, is what is running out (for counting `daily_limit_reached`). */
  const dailyLimitedRef = useRef(false);
  const trial = useDemo((s) => s.active);
  const token = trial ? null : signedIn;

  const [now, setNow] = useState(() => Date.now());
  const [synced, setSynced] = useState(() => childId !== null && syncedChild === childId);
  // Whether a play segment is currently open (visible tab, inside a game).
  const runningRef = useRef(false);

  const apply = useCallback(
    (view: SessionView) => {
      if (!childId) return;
      // The server pauses the children when there are more of them than the plan has room for: the game says so at once.
      if (view.blocked) {
        const known = useLimits.getState().limits;
        useLimits.getState().set({ ...known, children: known?.children ?? null, profiles: known?.profiles ?? 0, openClock: known?.openClock ?? false, blocked: true });
      }
      useGameStore.getState().applyServerScreenTime(childId, view, runningRef.current);
    },
    [childId],
  );

  // Count time ONLY while the child is actively in a game and the tab is
  // visible. A network hiccup never blocks play: the local clock keeps the
  // gauge honest until the next beat gets through.
  useEffect(() => {
    if (!active || !token || !childId) return;
    let alive = true;
    const guarded = (view: SessionView) => {
      if (alive) apply(view);
    };

    const resume = () => {
      runningRef.current = true;
      startPlaySession();
      api
        .sessionStart(token, childId, gameId)
        .then(guarded)
        .catch(() => {})
        .finally(() => {
          syncedChild = childId;
          if (alive) setSynced(true);
        });
    };
    const pause = (keepalive = false) => {
      if (!runningRef.current) return;
      runningRef.current = false;
      pausePlaySession();
      api.sessionHeartbeat(token, childId, 'pause', keepalive).then(guarded).catch(() => {});
    };

    if (!document.hidden) resume();
    const beat = window.setInterval(() => {
      if (runningRef.current) api.sessionHeartbeat(token, childId).then(guarded).catch(() => {});
    }, HEARTBEAT_MS);

    const onVisibility = () => (document.hidden ? pause() : resume());
    const onPageHide = () => pause(true);
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pagehide', onPageHide);
    return () => {
      window.clearInterval(beat);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pagehide', onPageHide);
      pause();
      alive = false;
    };
  }, [active, token, childId, gameId, apply, startPlaySession, pausePlaySession]);

  const endSession = useCallback(() => {
    runningRef.current = false;
    if (dailyLimitedRef.current && childId) dailyLimitReached(childId);
    enterCooldown();
    if (token && childId) api.sessionHeartbeat(token, childId, 'depleted').then(apply).catch(() => {});
  }, [token, childId, enterCooldown, apply]);

  // Re-evaluate fuel / cooldown once a second.
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), TICK_MS);
    return () => window.clearInterval(id);
  }, []);

  const { fuelPct, inCooldown, cooldownRemainingSec, sessionActive, dailyLimited } = computeScreenTime(
    timeControl,
    screenTime,
    now,
  );

  dailyLimitedRef.current = dailyLimited;

  // Only "depleted" while actively playing a live session that just ran dry.
  const depleted = active && !inCooldown && sessionActive && fuelPct <= 0;

  // While the child waits out a rest, ask the server now and then. The rest can
  // be lifted from the parents' cabinet (or end on the server's clock); nothing
  // else would tell this screen, and it would keep the child waiting. A 'pause'
  // beat, not a play one: it never counts time.
  const waiting = active && inCooldown;
  useEffect(() => {
    if (!waiting || !token || !childId) return;
    let alive = true;
    const id = window.setInterval(() => {
      api
        .sessionHeartbeat(token, childId, 'pause')
        .then((view) => {
          if (alive) apply(view);
        })
        .catch(() => {});
    }, REST_POLL_MS);
    return () => {
      alive = false;
      window.clearInterval(id);
    };
  }, [waiting, token, childId, apply]);

  return { fuelPct, depleted, inCooldown, cooldownRemainingSec, ready: !inCooldown, synced, endSession };
}

/**
 * The day's limit ran out — the moment parents decide whether to pay (the funnel's `daily_limit_reached`). Counted
 * once a day for each child on this device; `plan` from the limits the save told (Basic's clock runs while the child's
 * account is open).
 */
function dailyLimitReached(childId: string): void {
  const key = `pulsar-limit-told-v1:${childId}`;
  const today = new Date().toISOString().slice(0, 10);
  try {
    if (localStorage.getItem(key) === today) return;
    localStorage.setItem(key, today);
  } catch {
    /* private mode: counted, perhaps twice */
  }
  const limits = useLimits.getState().limits;
  track(AnalyticsEvent.DailyLimitReached, limits ? { [AnalyticsParam.Plan]: limits.openClock ? 'basic' : 'family' } : {});
}
