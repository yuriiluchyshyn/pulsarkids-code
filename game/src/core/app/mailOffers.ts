/**
 * The sign-up's «don't want letters» (the site's demo window, `?mailOffers=0|1` on its Google button). Kept in the tab
 * past the trip to Auth0 and sent with the sign-in (`POST /api/auth/login { mailOffers }`), which keeps it only for a
 * NEW account: unticked is the consent to tips and offers, ticked turns them and the news off.
 */
import { MAIL_OFFERS_PARAM } from '@pulsar/platform';

const KEY = 'pulsar-mail-offers-v1';

/** Called once at start-up, before anything strips the query string. */
export function rememberMailOffers(): void {
  const answer = new URLSearchParams(window.location.search).get(MAIL_OFFERS_PARAM);
  if (answer !== '0' && answer !== '1') return;
  try {
    sessionStorage.setItem(KEY, answer);
  } catch {
    /* storage off: the cabinet asks later */
  }
}

/** The kept answer; undefined — the sign-up had no tick. */
export function pendingMailOffers(): boolean | undefined {
  try {
    const kept = sessionStorage.getItem(KEY);
    return kept === null ? undefined : kept === '1';
  } catch {
    return undefined;
  }
}

export function dropMailOffers(): void {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    /* nothing kept */
  }
}
