/**
 * The owner's promo code a parent came with — `?promo=CODE` of a partner's link
 * (`parents.…/parent-login?promo=OLENA_FREE`, or the old `/register?promo=…`), or
 * typed on the sign-in page. Kept on the device past the trip to Auth0 (like the
 * offer and the source) and sent with the sign-in (`POST /api/auth/login { promo }`),
 * which takes it for an account that has none (backend `promo/`). Dropped once a
 * sign-in has carried it.
 */
const KEY = 'pulsar-promo-v1';
const PARAM = 'promo';
/** A code older than this is not sent: the parent came back another day. */
const KEEP_MS = 7 * 24 * 60 * 60_000;
const CODE = /^[A-Za-z0-9_-]{3,40}$/;

export const cleanPromo = (code: string | null | undefined): string | null => {
  const clean = (code ?? '').trim().toUpperCase();
  return CODE.test(clean) ? clean : null;
};

export function keepPromo(code: string | null): void {
  try {
    if (code) localStorage.setItem(KEY, JSON.stringify({ code, at: Date.now() }));
    else localStorage.removeItem(KEY);
  } catch {
    /* storage off: the code is lost */
  }
}

/** Called once at start-up, before anything strips the query string. */
export function rememberPromo(): void {
  const code = cleanPromo(new URLSearchParams(window.location.search).get(PARAM));
  if (code) keepPromo(code);
}

/** The code waiting to be sent, or null. */
export function pendingPromo(): string | null {
  try {
    const kept = JSON.parse(localStorage.getItem(KEY) ?? 'null') as { code?: string; at?: number } | null;
    if (!kept?.code || !kept.at || Date.now() - kept.at > KEEP_MS) return null;
    return cleanPromo(kept.code);
  } catch {
    return null;
  }
}

export const dropPromo = (): void => keepPromo(null);
