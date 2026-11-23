/**
 * What the game counts, and where it goes (`../docs/architecture/website-code-implementation/analytics.md`).
 *
 * The code calls `track(AnalyticsEvent.X, { … })` wherever something happens;
 * which trackers hear it is decided in ONE file — `trackers.ts` — and they are
 * plugged in once, at start-up (`installAnalytics()` in `main.tsx`). Events
 * counted before that wait for them.
 *
 * **No tracker of another company runs in the game** — a child plays here.
 * Google Analytics gets the game's events from our own API (`apiRelay.ts` →
 * `POST /api/events` → Google's Measurement Protocol): no Google script, no
 * cookie, no IP address, and only the names and details listed in
 * `@pulsar/analytics`.
 */
import { AnalyticsEvent, AnalyticsParam, createAnalytics, type AnalyticsEventName, type AnalyticsParams } from '@pulsar/analytics';
import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { getPortal } from '@/core/app/portal';
import { useDemo } from '@/core/app/demo';
import { TRACKERS } from './trackers';

export { AnalyticsEvent, AnalyticsParam };

/** What every event of the game carries: which portal, whether it is the trial, the screen's language. */
const analytics = createAnalytics(() => ({
  [AnalyticsParam.Portal]: getPortal(),
  [AnalyticsParam.Trial]: useDemo.getState().active ? 1 : 0,
  [AnalyticsParam.Lang]: document.documentElement.lang,
}));

export function installAnalytics(): void {
  analytics.install(TRACKERS);
}

export function track(event: AnalyticsEventName, params?: AnalyticsParams): void {
  analytics.track(event, params);
}

const counted = new Set<AnalyticsEventName>();

/** Counted once a page load, however often the screen is mounted again (a parent opening the cabinet, a child the hub). */
export function trackOnce(event: AnalyticsEventName, params?: AnalyticsParams): void {
  if (counted.has(event)) return;
  counted.add(event);
  track(event, params);
}

/** Counts an event when a screen is opened. */
export function useTrackOpen(event: AnalyticsEventName, params?: AnalyticsParams, once = false): void {
  useEffect(() => {
    if (once) trackOnce(event, params);
    else track(event, params);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
}

/** Every screen opened, by its path (no query: it can carry a sign-in code on its way back from Auth0). Mounted once, inside the router. */
export function AnalyticsPages(): null {
  const { pathname } = useLocation();
  useEffect(() => {
    track(AnalyticsEvent.PageView, { [AnalyticsParam.PagePath]: pathname });
  }, [pathname]);
  return null;
}
