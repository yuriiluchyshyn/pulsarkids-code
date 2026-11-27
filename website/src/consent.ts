/**
 * When the Meta pixel may count a visitor (`scripts/consent.ts` asks, `scripts/pixel.ts` counts).
 * Pure: no browser in here, so the rules are tested as they are.
 *
 * Where the GDPR (and its British and Swiss twins) applies, an advertising cookie needs a «yes»
 * before it is set — so the page asks first. Elsewhere (the USA, Canada, Ukraine…) the pixel counts
 * unless the visitor says no: the footer's «cookie settings», or the browser's Global Privacy
 * Control, which several US state laws make a «no» by itself. A visitor whose country is unknown
 * is asked first.
 */

/** The Meta pixel of pulsarkids.com (Events Manager → «Pulsar Kids — pulsarkids.com»). Public: it is in every page that loads it. */
export const META_PIXEL_ID = '1622060529422703';

/**
 * Google Analytics 4 of pulsarkids.com — the web stream's measurement id (G-…, Admin → Data streams).
 * Public like the pixel's. Empty: no Google Analytics on the site. Asked by the same question as the
 * pixel, and loaded only when it allows (`scripts/analytics/google.ts`).
 */
export const GA_MEASUREMENT_ID = 'G-F5BL2J4FQP';

export {
  CONSENT_KEY,
  CONSENT_PREFS_KEY,
  allowedBy,
  asksFirst,
  pixelAllowed,
  readPrefs,
  type ConsentChoice,
  type ConsentPrefs,
} from '@pulsar/platform';
