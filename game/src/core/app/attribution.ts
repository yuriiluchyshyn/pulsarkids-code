/**
 * Where the visitor came from: the `utm_*` labels of the link that brought them
 * (an ad, a profile link, a video description). The public site passes them on
 * to the portals; here they are remembered on the device — past the trip to
 * Auth0 and back — and sent along when a parent account is created, so the
 * admin's «Джерела» page can tell which channel brings families.
 *
 * How a source is written in a link and kept on the device is agreed with the
 * site in `@pulsar/platform`.
 */
import { sourceOfQuery, type SignupSource } from '@pulsar/platform';
import { readSource, saveSource } from '@pulsar/platform/browser';
import { adClickFbc } from './adClick';

export type { SignupSource };

/** Called once at start-up, before anything strips the query string. */
export function rememberSource(): void {
  const found = sourceOfQuery(window.location.search);
  if (!found) return;
  saveSource(found);
  try {
    sessionStorage.setItem(CAMPAIGN_KEY, JSON.stringify(found));
  } catch {
    /* private mode: the session goes uncredited */
  }
}

/**
 * The source of the link that opened this tab, until Google Analytics has been told it (`campaign_details` — GA4's own
 * event that gives a session its source). Kept in the tab (`sessionStorage`), so it survives the trip to Auth0 and back
 * and stays with the session it began; a later visit with no labels is told nothing — never an old source.
 */
const CAMPAIGN_KEY = 'pulsar-analytics-campaign-v1';

export function untoldCampaign(): SignupSource | undefined {
  try {
    const raw = sessionStorage.getItem(CAMPAIGN_KEY);
    return raw ? (JSON.parse(raw) as SignupSource) : undefined;
  } catch {
    return undefined;
  }
}

export function campaignTold(): void {
  try {
    sessionStorage.removeItem(CAMPAIGN_KEY);
  } catch {
    /* nothing kept */
  }
}

export const signupSource = (): SignupSource | undefined => readSource();

/** The Meta pixel's ids the public site left on the root domain (`_fbp`, `_fbc`), as `POST /api/auth/login` takes them. */
export interface MetaIds {
  fbp?: string;
  fbc?: string;
}

/**
 * The pixel's cookies, if the site set them — or, for a parent who came from an ad straight to the sign-up, the
 * `_fbc` of that click (`adClick.ts`). The game runs no pixel: the parents' sign-in only passes these on, and the
 * API tells Meta of a NEW account with them (`api/…/core/MetaConversions`). Both exist only where the visitor's
 * cookie choice allows, so nothing allowed — nothing is sent.
 */
export function metaIds(): MetaIds | undefined {
  if (typeof document === 'undefined') return undefined;
  const ids: MetaIds = {};
  for (const part of document.cookie.split(';')) {
    const [name, ...rest] = part.trim().split('=');
    const value = decodeURIComponent(rest.join('='));
    if (name === '_fbp') ids.fbp = value;
    if (name === '_fbc') ids.fbc = value;
  }
  if (!ids.fbc) ids.fbc = adClickFbc();
  return ids.fbp || ids.fbc ? ids : undefined;
}
