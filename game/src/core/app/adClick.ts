/**
 * An arrival from a Meta ad straight onto the parents' sign-up: the ad's link carries `fbclid`, and the API tells
 * Meta of the new account with it (`_fbc`, Conversions API) — the game itself runs no pixel. Kept on the device for
 * a week, past the trip to Auth0 and the «confirm your email» wait, and used only where the cookie rules allow:
 * a «yes» where the GDPR asks first (asked in the cabinet after the sign-up — `AdConsentBar`, then `reportAdClick`
 * tells the API), no «no» and no Global Privacy Control elsewhere. A «no» forgets the click.
 *
 * The click also goes to Auth0 with the sign-up (`ext-fbc`), which keeps it with the account for a week
 * (`scripts/auth0/actions/remember-ad-click.js`) and hands it back in the ID token: the address is usually confirmed in
 * another browser than the ad's own (Facebook's or Instagram's), and the click comes back there by that way
 * (docs/specs/features/ad-click-attribution.feature).
 */
import { allowedBy, asksFirst, cleanFbclid, fbcOfClick } from '@pulsar/platform';
import { readConsent, storeConsent } from '@pulsar/platform/browser';

const KEY = 'pulsar-ad-click-v1';
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;
const BASE = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '');

interface AdClick {
  fbclid: string;
  at: number;
  /** Whether the rules let it go to Meta; null — not decided yet (the country is not known yet). */
  allowed: boolean | null;
}

declare global {
  interface Navigator {
    globalPrivacyControl?: boolean;
  }
}

const gpc = (): boolean => typeof navigator !== 'undefined' && navigator.globalPrivacyControl === true;

function read(): AdClick | null {
  try {
    const value = JSON.parse(localStorage.getItem(KEY) ?? 'null') as AdClick | null;
    if (!value || !cleanFbclid(value.fbclid) || typeof value.at !== 'number' || Date.now() - value.at > WEEK_MS) return null;
    return value;
  } catch {
    return null;
  }
}

function write(click: AdClick | null): void {
  try {
    if (click) localStorage.setItem(KEY, JSON.stringify(click));
    else localStorage.removeItem(KEY);
  } catch {
    /* private mode: the click is not counted */
  }
}

/** Called once at start-up, before anything strips the query string. */
export function rememberAdClick(): void {
  if (typeof window === 'undefined') return;
  const fbclid = cleanFbclid(new URLSearchParams(window.location.search).get('fbclid'));
  if (!fbclid) return;
  const chosen = readConsent();
  if (chosen && !chosen.marketing) return;
  write({ fbclid, at: Date.now(), allowed: chosen ? true : null });
}

/** A clean `_fbc` (`fb.1.<ms>.<fbclid>`) split back into its click, or null. */
function clickOf(fbc: unknown): { fbclid: string; at: number } | null {
  const match = typeof fbc === 'string' ? /^fb\.1\.(\d{13})\.(.+)$/.exec(fbc) : null;
  const fbclid = cleanFbclid(match?.[2]);
  return match && fbclid ? { fbclid, at: Number(match[1]) } : null;
}

/**
 * The click to send to Auth0 with the sign-up: a kept one the rules have not refused. Undecided goes too — Auth0 only
 * keeps it; whether Meta hears of it is still settled in the cabinet.
 */
export function adClickForAuth0(): string | undefined {
  const click = read();
  if (!click || click.allowed === false || gpc()) return undefined;
  const chosen = readConsent();
  if (chosen && !chosen.marketing) return undefined;
  return fbcOfClick(click.fbclid, click.at);
}

/**
 * The click Auth0 kept with the account (the ID token's claim), taken on a device that has none of its own — the
 * browser the confirmation link opened in. It then waits for the rules as a click of this device would.
 */
export function keepAccountAdClick(fbc: unknown): void {
  if (typeof window === 'undefined' || read() || gpc()) return;
  const click = clickOf(fbc);
  if (!click || Date.now() - click.at > WEEK_MS) return;
  const chosen = readConsent();
  if (chosen && !chosen.marketing) return;
  write({ ...click, allowed: chosen ? true : null });
}

/** Whether the cabinet must still ask about a kept click: kept, undecided, and no choice made since. */
export const adClickToAsk = (): boolean => read()?.allowed === null && !readConsent();

/**
 * A click allowed after the sign-up (a «yes» in the cabinet): the API tells Meta of the new account with it, then the
 * click is forgotten so it is told once.
 */
export async function reportAdClick(send: (fbc: string) => Promise<unknown>): Promise<void> {
  const fbc = adClickFbc();
  if (!fbc) return;
  try {
    await send(fbc);
    write(null);
  } catch {
    /* told next time the cabinet opens */
  }
}

/** Whether a kept click still waits for the rules to say if it may go to Meta (the login page holds Auth0 meanwhile). */
export const adClickUndecided = (): boolean => read()?.allowed === null;

/**
 * Settles whether a kept click may go to Meta: by the visitor's earlier choice, or by their country. Resolves
 * `true` when the visitor must be asked first (an ask-first country, no choice yet) — the login page then holds
 * Auth0 and shows `AdConsent`.
 */
export async function adConsentNeeded(): Promise<boolean> {
  const click = read();
  if (!click || click.allowed !== null) return false;
  const chosen = readConsent();
  if (chosen || gpc()) {
    answerAdConsent(Boolean(chosen?.marketing) && !gpc(), false);
    return false;
  }
  let country: string | null = null;
  try {
    const res = await fetch(`${BASE}/api/health`, { cache: 'no-store' });
    country = ((await res.json()) as { country?: string | null }).country ?? null;
  } catch {
    /* unknown country: asked first */
  }
  if (asksFirst(country)) return true;
  write({ ...click, allowed: allowedBy(null, country, false).marketing });
  return false;
}

/** The visitor's answer; `store` keeps it as their cookie choice, where the site reads it too. */
export function answerAdConsent(yes: boolean, store = true): void {
  if (store) storeConsent({ analytics: yes, marketing: yes });
  const click = read();
  write(yes && click ? { ...click, allowed: true } : null);
}

/** `_fbc` for the sign-in's `meta`, when a click is kept and allowed — and no «no» was said since. */
export function adClickFbc(): string | undefined {
  const click = read();
  if (!click?.allowed) return undefined;
  const chosen = readConsent();
  if (chosen && !chosen.marketing) return undefined;
  return fbcOfClick(click.fbclid, click.at);
}
