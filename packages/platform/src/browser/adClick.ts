import { cleanFbclid } from '../consent.ts';
import { readConsent } from './consent.ts';

/**
 * A click on a Meta ad (`fbclid`), kept on the device for a week. The site and the game share one origin, so a click
 * kept on the site (an ad that leads to the site's demo window) is the game's too: the cabinet of the demo account
 * tells Meta of it (`game/src/core/app/adClick.ts`, `AdConsentBar`).
 */
export const AD_CLICK_KEY = 'pulsar-ad-click-v1';
export const AD_CLICK_LIFE_MS = 7 * 24 * 60 * 60 * 1000;

export interface AdClick {
  fbclid: string;
  at: number;
  /** Whether the rules let it go to Meta; null — not decided yet (the country is not known yet). */
  allowed: boolean | null;
}

/** The kept click, or null when there is none or it is older than a week. */
export function readAdClick(): AdClick | null {
  try {
    const value = JSON.parse(localStorage.getItem(AD_CLICK_KEY) ?? 'null') as AdClick | null;
    if (!value || !cleanFbclid(value.fbclid) || typeof value.at !== 'number' || Date.now() - value.at > AD_CLICK_LIFE_MS) return null;
    return value;
  } catch {
    return null;
  }
}

export function writeAdClick(click: AdClick | null): void {
  try {
    if (click) localStorage.setItem(AD_CLICK_KEY, JSON.stringify(click));
    else localStorage.removeItem(AD_CLICK_KEY);
  } catch {
    /* private mode: the click is not counted */
  }
}

/** Keeps the `fbclid` of the page's address, unless the visitor said «no» to marketing cookies. */
export function rememberAdClick(search: string = typeof window === 'undefined' ? '' : window.location.search): void {
  const fbclid = cleanFbclid(new URLSearchParams(search).get('fbclid'));
  if (!fbclid) return;
  const chosen = readConsent();
  if (chosen && !chosen.marketing) return;
  writeAdClick({ fbclid, at: Date.now(), allowed: chosen ? true : null });
}
