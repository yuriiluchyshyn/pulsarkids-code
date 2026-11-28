/**
 * Keeps the click on a Meta ad that brought a parent to the sign-up with their Auth0 account, so the sign-up is
 * credited to the ad wherever the address is confirmed (docs/specs/features/ad-click-attribution.feature).
 *
 * The game sends the click as `ext-fbc` (`fb.1.<ms>.<fbclid>`, what Meta's pixel writes as `_fbc`) with the way to
 * Auth0, and only when the visitor has not said «no» to ad cookies (`game/src/core/app/adClick.ts`). It is kept as
 * `app_metadata.fbc` — at the registration, and at the first sign-in (a Google sign-up has no registration of ours) —
 * and handed back in the ID token as a claim at every sign-in while it is a week old at most; then it is erased.
 * The game decides from there whether Meta may hear of it (the visitor's country, the cabinet's consent bar).
 * Bound by scripts/auth0/emails.sh to pre-user-registration and post-login.
 */
const FBC = /^fb\.1\.(\d{10,13})\.[A-Za-z0-9_-]{8,500}$/;
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;
/** The ID token's claim the game reads (`AD_CLICK_CLAIM` in game/src/pages/auth/Auth0Login.tsx). */
const CLAIM = 'https://pulsarkids.com/fbc';

/** A clean click no older than a week, or null. */
function fresh(value, now) {
  const match = typeof value === 'string' ? FBC.exec(value) : null;
  if (!match) return null;
  const at = Number(match[1].length === 10 ? match[1] + '000' : match[1]);
  return now - at <= WEEK_MS && at <= now + 60_000 ? value : null;
}

function asked(event) {
  const query = (event.request && event.request.query) || {};
  return query['ext-fbc'];
}

exports.onExecutePreUserRegistration = async (event, api) => {
  const fbc = fresh(asked(event), Date.now());
  if (fbc) api.user.setAppMetadata('fbc', fbc);
};

exports.onExecutePostLogin = async (event, api) => {
  const now = Date.now();
  const kept = (event.user.app_metadata || {}).fbc;
  let fbc = fresh(kept, now);
  // The first sign-in of a new account (a Google sign-up, or a registration whose own trigger saw no click).
  const first = !event.stats || event.stats.logins_count <= 1;
  if (!fbc && first) {
    fbc = fresh(asked(event), now);
    if (fbc) api.user.setAppMetadata('fbc', fbc);
  }
  // Older than a week (or spoiled): nothing more to credit — gone from the account.
  if (kept && !fbc) api.user.setAppMetadata('fbc', null);
  if (fbc) api.idToken.setCustomClaim(CLAIM, fbc);
};

// For the tests (scripts/auth0/actions/remember-ad-click.test.mjs); Auth0 reads only the two handlers.
exports.fresh = fresh;
