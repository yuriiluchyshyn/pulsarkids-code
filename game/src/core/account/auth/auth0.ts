import { portalUrl } from '@/core/app/portal';

/**
 * Auth0 settings for the parent login. Both values are public (they identify
 * the tenant and the application, they are not secrets). While either is
 * missing the parent login stays email-only, exactly as before Auth0.
 */
export const AUTH0_DOMAIN = (import.meta.env.VITE_AUTH0_DOMAIN ?? '')
  .trim()
  .replace(/^https?:\/\//, '')
  .replace(/\/+$/, '');
export const AUTH0_CLIENT_ID = (import.meta.env.VITE_AUTH0_CLIENT_ID ?? '').trim();

export const auth0Enabled = Boolean(AUTH0_DOMAIN && AUTH0_CLIENT_ID);

/**
 * Where Auth0 sends the parent back after signing in: the parents' portal's
 * sign-in (`https://pulsarkids.com/parents/parent-login`; on a developer's
 * machine `…/parent-login`). This exact URL must be listed in the Auth0
 * application's Allowed Callback URLs.
 */
export function auth0ReturnUrl(): string {
  return new URL(portalUrl('parent', '/parent-login'), window.location.origin).href;
}

/**
 * Ends the Auth0 session too. Without it the parent login — which goes to
 * Auth0 by itself — would sign the same parent straight back in; on a tablet
 * shared with a child that is no sign-out at all.
 *
 * Each goes back to their own login: a child's sign-out to the child login
 * (`to: 'kid'`), a parent's sign-out and «Sign in with another email» to the
 * parent login (`to: 'parent'`) — with the Auth0 session gone, it opens Auth0's
 * form at once (the owner, 2026-11-24).
 * Both URLs must be listed in the Auth0 application's Allowed Logout URLs
 * (`scripts/auth0/app-urls.sh`).
 */
export function auth0Logout(to: 'kid' | 'parent' = 'kid'): void {
  leaving = true;
  const returnTo = to === 'parent' ? auth0ReturnUrl() : new URL(portalUrl('kid', '/login'), window.location.origin).href;
  const params = new URLSearchParams({ client_id: AUTH0_CLIENT_ID, returnTo });
  window.location.assign(`https://${AUTH0_DOMAIN}/v2/logout?${params}`);
}

/**
 * Asks Auth0 to email the parent a link for setting a new password. Auth0
 * answers the same whether or not the address has a password account (a
 * parent who signs in with Google has none), so this only fails when the
 * request itself does not get through.
 */
export async function auth0SendPasswordReset(email: string): Promise<boolean> {
  try {
    const res = await fetch(`https://${AUTH0_DOMAIN}/dbconnections/change_password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ client_id: AUTH0_CLIENT_ID, email, connection: 'Username-Password-Authentication' }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

let leaving = false;

/**
 * True once the page is on its way to the Auth0 logout. Clearing our session
 * shows the parent login for a moment, and it must not start a sign-in then:
 * that navigation would overtake the logout and sign the parent back in.
 */
export function auth0LoggingOut(): boolean {
  return leaving;
}
