/**
 * Google Analytics 4 on the site — for parents, never in the game (the game's events reach
 * Google from our API: `game/src/core/app/analytics`). Like the Meta pixel it waits for
 * `../consent.ts` to allow it, and only then is Google's script fetched; until then events
 * wait here, and a «no» drops them.
 *
 * Configured for counting and nothing else: no Google signals, no ad personalisation.
 */
import type { AnalyticsEventName, AnalyticsParams, Tracker } from '@pulsar/analytics';
import { GA_MEASUREMENT_ID } from '../../consent.ts';

type Gtag = (...args: unknown[]) => void;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: Gtag;
    [disable: `ga-disable-${string}`]: boolean | undefined;
  }
}

/** Google Analytics' own cookies on pulsarkids.com. */
const GA_COOKIE = /^_ga(_|$)/;
/** Events kept while the visitor has not answered yet. */
const MAX_WAITING = 30;

let state: 'waiting' | 'on' | 'off' = 'waiting';
const waiting: [AnalyticsEventName, AnalyticsParams][] = [];

function loadScript(): Gtag {
  if (window.gtag) return window.gtag;
  window.dataLayer = window.dataLayer ?? [];
  // Google's snippet: `gtag` pushes its own `arguments` object.
  window.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments);
  };
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_MEASUREMENT_ID)}`;
  document.head.appendChild(script);
  return window.gtag;
}

/** Counting allowed: Google's script is fetched and what waited is sent. */
export function startGoogleAnalytics(): void {
  if (!GA_MEASUREMENT_ID || state === 'on') return;
  state = 'on';
  window[`ga-disable-${GA_MEASUREMENT_ID}`] = false;
  const gtag = loadScript();
  gtag('js', new Date());
  gtag('config', GA_MEASUREMENT_ID, { allow_google_signals: false, allow_ad_personalization_signals: false });
  for (const [event, params] of waiting.splice(0)) gtag('event', event, params);
}

/** Counting refused or withdrawn: nothing more is sent, and Google's cookies are removed. */
export function stopGoogleAnalytics(): void {
  state = 'off';
  waiting.length = 0;
  if (!GA_MEASUREMENT_ID) return;
  window[`ga-disable-${GA_MEASUREMENT_ID}`] = true;
  const host = window.location.hostname.split('.').slice(-2).join('.');
  for (const cookie of document.cookie.split(';')) {
    const name = cookie.split('=')[0].trim();
    if (!GA_COOKIE.test(name)) continue;
    for (const domain of ['', `; domain=.${host}`]) document.cookie = `${name}=; max-age=0; path=/${domain}`;
  }
}

export function googleAnalytics(): Tracker {
  return {
    name: 'google-analytics',
    track(event, params) {
      if (!GA_MEASUREMENT_ID || state === 'off') return;
      if (state === 'on') window.gtag?.('event', event, params);
      else if (waiting.length < MAX_WAITING) waiting.push([event, params]);
    },
  };
}
