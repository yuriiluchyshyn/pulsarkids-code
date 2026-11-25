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

/** Where the choice is kept (local storage, this site only). */
export const CONSENT_KEY = 'pulsar-consent-v1';

export type ConsentChoice = 'granted' | 'denied';

/** The EU, the rest of the EEA, the United Kingdom and Switzerland: opt-in before any advertising cookie. */
const ASK_FIRST = new Set(
  [
    'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IE', 'IT', 'LV', 'LT', 'LU', 'MT', 'NL', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE',
    'IS', 'LI', 'NO',
    'GB', 'CH',
  ],
);

/** Whether a visitor from this country (ISO alpha-2, or null when unknown) is asked before the pixel. */
export const asksFirst = (country: string | null | undefined): boolean => !country || ASK_FIRST.has(country.toUpperCase());

/**
 * Whether the pixel may count: what the visitor chose wins; with no choice — no in an ask-first
 * country or under Global Privacy Control, yes elsewhere.
 */
export function pixelAllowed(choice: ConsentChoice | null, country: string | null | undefined, gpc: boolean): boolean {
  if (choice) return choice === 'granted';
  return !gpc && !asksFirst(country);
}

/**
 * The two kinds of counting a visitor may choose apart in «Manage preferences» (`[SPEC] Legal docs and cookie
 * banner`, 24.11.2026): `analytics` — Google Analytics, `marketing` — the Meta pixel. The essential storage (the
 * sign-in, the language) needs no question.
 */
export interface ConsentPrefs {
  analytics: boolean;
  marketing: boolean;
}

/** Where the choice by kind is kept (local storage). A choice kept under `CONSENT_KEY` before it still holds. */
export const CONSENT_PREFS_KEY = 'pulsar-consent-v2';

/** A kept value read back: the choice by kind, the old single answer, or nothing usable. */
export function readPrefs(prefs: string | null, legacy: string | null): ConsentPrefs | null {
  try {
    const value = prefs ? (JSON.parse(prefs) as Partial<ConsentPrefs>) : null;
    if (value && typeof value.analytics === 'boolean' && typeof value.marketing === 'boolean') return { analytics: value.analytics, marketing: value.marketing };
  } catch {
    /* a broken value is no choice */
  }
  if (legacy === 'granted' || legacy === 'denied') return { analytics: legacy === 'granted', marketing: legacy === 'granted' };
  return null;
}

/**
 * What may count: what the visitor chose wins, kind by kind; with no choice — both, outside the ask-first countries
 * and without Global Privacy Control (which several US state laws make a «no» by itself); neither otherwise.
 */
export function allowedBy(chosen: ConsentPrefs | null, country: string | null | undefined, gpc: boolean): ConsentPrefs {
  if (chosen) return chosen;
  const on = pixelAllowed(null, country, gpc);
  return { analytics: on, marketing: on };
}
