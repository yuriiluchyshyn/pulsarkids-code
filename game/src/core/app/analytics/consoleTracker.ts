import type { Tracker } from '@pulsar/analytics';

/** Every event in the browser's console — for a developer, to see what is counted and with what. */
export function consoleTracker(): Tracker {
  return {
    name: 'console',
    track: (event, params) => console.debug('[analytics]', event, params),
  };
}
