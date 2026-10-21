import { cleanParams, type AnalyticsEventName, type AnalyticsParams } from './events.ts';

/**
 * One place events go to — Google Analytics, a console in development, anything
 * added later. A tracker never throws into the page: whatever goes wrong in it
 * is its own business.
 */
export interface Tracker {
  readonly name: string;
  track(event: AnalyticsEventName, params: AnalyticsParams): void;
}

export interface Analytics {
  /** Plug the trackers in; what was counted before is handed to them now. */
  install(trackers: readonly Tracker[]): void;
  /** Count an event; details not on the list are dropped. */
  track(event: AnalyticsEventName, params?: AnalyticsParams): void;
}

/** Events counted before the trackers were plugged in — at most this many are kept for them. */
const MAX_WAITING = 50;

/**
 * The hub between the code that counts and the trackers that report: the code
 * calls `track` wherever something happens and never knows who listens.
 * `context` adds what every event carries (the portal, the trial flag).
 */
export function createAnalytics(context: () => AnalyticsParams = () => ({})): Analytics {
  let trackers: readonly Tracker[] | null = null;
  const waiting: [AnalyticsEventName, AnalyticsParams][] = [];

  const send = (event: AnalyticsEventName, params: AnalyticsParams) => {
    for (const tracker of trackers ?? []) {
      try {
        tracker.track(event, params);
      } catch {
        /* a tracker that fails must not take the page down with it */
      }
    }
  };

  return {
    install(list) {
      trackers = list;
      for (const [event, params] of waiting.splice(0)) send(event, params);
    },
    track(event, params = {}) {
      let full: AnalyticsParams;
      try {
        full = cleanParams({ ...context(), ...params });
      } catch {
        full = cleanParams(params);
      }
      if (trackers) send(event, full);
      else if (waiting.length < MAX_WAITING) waiting.push([event, full]);
    },
  };
}
