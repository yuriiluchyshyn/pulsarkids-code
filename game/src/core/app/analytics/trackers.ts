/**
 * THE TRACKERS OF THE GAME — every place the game's events are reported to.
 *
 * To add one: write it as a `Tracker` of `@pulsar/analytics` (a `name` and
 * `track(event, params)`; see `apiRelay.ts` and `consoleTracker.ts`), import it
 * here and put it in the list. Nothing else changes: every `track(…)` in the
 * game reaches it from the next page load.
 *
 * Never add a tracker that loads another company's script into the page: the
 * game is where a child plays (COPPA, the GDPR — `website/tests/consent.test.ts`
 * fails on a Meta pixel here). Send to our API and forward from the server,
 * as `apiRelay` does for Google Analytics.
 */
import type { Tracker } from '@pulsar/analytics';
import { apiRelay } from './apiRelay';
import { consoleTracker } from './consoleTracker';

export const TRACKERS: readonly Tracker[] = [
  // Google Analytics 4, through our API (`POST /api/events`). Without GA_MEASUREMENT_ID
  // and GA_API_SECRET on the API's side the events are dropped there.
  apiRelay((import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '')),
  // On a developer's machine: every event in the browser's console.
  ...(import.meta.env.DEV ? [consoleTracker()] : []),
];
