/**
 * A friend's invitation a visitor came with — `?ref=tok_…` of the link in an invitation («Подарунки друзів»,
 * backend `referral/`). Kept on the device past the trip to Auth0, like the promo code, and sent with the sign-in
 * (`POST /api/auth/login { ref }`), which counts it for a NEW account. Dropped once a sign-in has carried it.
 */
const KEY = 'pulsar-ref-v1';
const PARAM = 'ref';
const KEEP_MS = 14 * 24 * 60 * 60_000;
const TOKEN = /^tok_[A-Za-z0-9_-]{8,40}$/;

export const cleanRef = (ref: string | null | undefined): string | null => {
  const clean = (ref ?? '').trim();
  return TOKEN.test(clean) ? clean : null;
};

/** The invitation of this page's address, or null. */
export const refOfAddress = (): string | null => cleanRef(new URLSearchParams(window.location.search).get(PARAM));

/** Called once at start-up, before anything strips the query string. */
export function rememberRef(): void {
  const ref = refOfAddress();
  if (!ref) return;
  try {
    localStorage.setItem(KEY, JSON.stringify({ ref, at: Date.now() }));
  } catch {
    /* storage off */
  }
}

export function pendingRef(): string | null {
  try {
    const kept = JSON.parse(localStorage.getItem(KEY) ?? 'null') as { ref?: string; at?: number } | null;
    if (!kept?.ref || !kept.at || Date.now() - kept.at > KEEP_MS) return null;
    return cleanRef(kept.ref);
  } catch {
    return null;
  }
}

export function dropRef(): void {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* nothing kept */
  }
}
