import type { AnalyticsEventName, AnalyticsParams, Tracker } from '@pulsar/analytics';
import { AnalyticsEvent, AnalyticsParam } from '@pulsar/analytics';
import { campaignTold, untoldCampaign } from '@/core/app/attribution';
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
  // Off a browser (the catalogue built in Node imports the game's modules): nothing to send from.
  if (typeof window === 'undefined') return { name: 'google-analytics (api relay, off)', track() {} };
  const queue: Pending[] = [];
  let timer: number | undefined;
  let sessionId = '';
  let touched = false;
  /** This page load has put the tab's source in the queue (it is forgotten only once it has left). */
  let campaignQueued = false;

  const later = () => {
    timer ??= window.setTimeout(() => flush(), FLUSH_DELAY_MS);
  };

  const flush = (leaving = false) => {
    window.clearTimeout(timer);
    timer = undefined;
    while (touched && queue.length) {
      const events = queue.splice(0, MAX_BATCH);
      if (events.some((event) => event.name === AnalyticsEvent.CampaignDetails)) campaignTold();
      const body = JSON.stringify({ client: deviceId(), session: sessionId, events });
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
      // The source this tab was opened with goes first, once, so the session is credited to it (task 5 of the funnel).
      const campaign = campaignQueued ? undefined : untoldCampaign();
      if (campaign) {
        campaignQueued = true;
        queue.push({ name: AnalyticsEvent.CampaignDetails, params: campaignParams(campaign), at });
      }
      queue.push({ name, params, at });
      if (!touched) return;
      if (queue.length >= MAX_BATCH) flush();
      else later();
    },
  };
}

/** A link's labels as GA4's `campaign_details` reads them. */
function campaignParams({ source, medium, campaign }: { source: string; medium?: string; campaign?: string }): AnalyticsParams {
  return {
    [AnalyticsParam.Source]: source,
    ...(medium ? { [AnalyticsParam.Medium]: medium } : {}),
    ...(campaign ? { [AnalyticsParam.Campaign]: campaign } : {}),
  };
}
