import type { AnalyticsEventName, AnalyticsParams, Tracker } from '@pulsar/analytics';
import { deviceId } from '@/core/app/device';

/** Where the events go: our API, which forwards them to Google Analytics. */
const PATH = '/api/events';
/** A session of Google Analytics: ends after half an hour with nothing counted. */
const SESSION_KEY = 'pulsar-analytics-session-v1';
const SESSION_IDLE_MS = 30 * 60_000;
/** Events are sent together, a moment after the last one. */
const FLUSH_DELAY_MS = 1500;
/** The most one request carries (the API takes no more). */
const MAX_BATCH = 20;
/** What only a person does. A script that opens pages in a real browser runs our code too, but touches nothing. */
const GESTURES = ['pointerdown', 'keydown', 'touchstart'] as const;

interface Pending {
  name: AnalyticsEventName;
  params: AnalyticsParams;
  at: number;
}

/** The session this tab is in — an id made of the time it began, as Google Analytics' own is. */
function session(now: number): string {
  try {
    const saved = JSON.parse(sessionStorage.getItem(SESSION_KEY) ?? 'null') as { id: string; last: number } | null;
    const id = saved && now - saved.last < SESSION_IDLE_MS ? saved.id : String(Math.floor(now / 1000));
    sessionStorage.setItem(SESSION_KEY, JSON.stringify({ id, last: now }));
    return id;
  } catch {
    return String(Math.floor(now / 1000));
  }
}

/**
 * Google Analytics 4 by way of our own API: the browser talks only to
 * `api.pulsarkids.com`, never to Google. The device is known by its own
 * random id (`device.ts`), which the API hashes before Google sees it.
 * Nothing leaves until the first gesture: a page opened and left untouched is
 * not counted (`../docs/architecture/website-code-implementation/analytics.md`).
 */
export function apiRelay(base: string): Tracker {
  const queue: Pending[] = [];
  let timer: number | undefined;
  let sessionId = '';
  let touched = false;

  const later = () => {
    timer ??= window.setTimeout(() => flush(), FLUSH_DELAY_MS);
  };

  const flush = (leaving = false) => {
    window.clearTimeout(timer);
    timer = undefined;
    while (touched && queue.length) {
      const body = JSON.stringify({ client: deviceId(), session: sessionId, events: queue.splice(0, MAX_BATCH) });
      // Plain text: a page that is closing may still send it (`sendBeacon`), and the API reads it as JSON all the same.
      if (leaving && navigator.sendBeacon?.(base + PATH, new Blob([body], { type: 'text/plain' }))) continue;
      void fetch(base + PATH, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body, keepalive: true }).catch(() => {
        /* offline, or the API is down: the game goes on uncounted */
      });
    }
  };

  const touch = () => {
    touched = true;
    GESTURES.forEach((gesture) => window.removeEventListener(gesture, touch, true));
    if (queue.length) later();
  };
  GESTURES.forEach((gesture) => window.addEventListener(gesture, touch, { capture: true, passive: true }));

  window.addEventListener('pagehide', () => flush(true));
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flush(true);
  });

  return {
    name: 'google-analytics (api relay)',
    track(name, params) {
      const at = Date.now();
      sessionId = session(at);
      queue.push({ name, params, at });
      if (!touched) return;
      if (queue.length >= MAX_BATCH) flush();
      else later();
    },
  };
}
