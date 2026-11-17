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

export type { SignupSource };

/** Called once at start-up, before anything strips the query string. */
export function rememberSource(): void {
  const found = sourceOfQuery(window.location.search);
  if (found) saveSource(found);
}

export const signupSource = (): SignupSource | undefined => readSource();

/** The Meta pixel's ids the public site left on the root domain (`_fbp`, `_fbc`), as `POST /api/auth/login` takes them. */
export interface MetaIds {
  fbp?: string;
  fbc?: string;
}

/**
 * The pixel's cookies, if the site set them. The game runs no pixel: the parents' sign-in only passes these on, and
 * the API tells Meta of a NEW account with them (`backend/…/core/MetaConversions`). The site sets them only where
 * the visitor allowed the pixel and deletes them on a «no», so no cookies — nothing is sent.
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
  return ids.fbp || ids.fbc ? ids : undefined;
}
