/**
 * When the Meta pixel (and Google Analytics) may count a visitor — the rules the public site's cookie question and
 * the parents' login (an arrival from an ad) both follow. Pure: no browser in here.
 *
 * Where the GDPR (and its British and Swiss twins) applies, an advertising cookie needs a «yes» before it is set —
 * so the page asks first. Elsewhere (the USA, Canada, Ukraine…) the pixel counts unless the visitor says no: the
 * site footer's «cookie settings», or the browser's Global Privacy Control. A visitor whose country is unknown is
 * asked first. The choice is kept in local storage of the one origin the site and the game share.
 */

/** Where the choice is kept (local storage; the site and the game share the origin). */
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

/** `fbclid`, the id Meta adds to an ad's link: letters, digits, `_` and `-`. */
const FBCLID = /^[A-Za-z0-9_-]{8,500}$/;

/** A clean `fbclid` of a link, or null. */
export const cleanFbclid = (value: string | null | undefined): string | null => (value && FBCLID.test(value) ? value : null);

/** The `_fbc` value Meta's pixel would write for a click on an ad at `atMs`: `fb.1.<ms>.<fbclid>`. */
export const fbcOfClick = (fbclid: string, atMs: number): string => `fb.1.${Math.floor(atMs)}.${fbclid}`;
