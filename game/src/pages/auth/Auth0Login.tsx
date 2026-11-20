import { useLang, useT } from '@/core/translator';
import { useEffect, useRef, useState } from 'react';
import { Auth0Provider, useAuth0 } from '@auth0/auth0-react';
import { SIGNUP_PARAM } from '@pulsar/platform';
import { useAuthStore } from '@/core/account/auth/useAuthStore';
import { portalUrl } from '@/core/app/portal';
import { AUTH0_CLIENT_ID, AUTH0_DOMAIN, auth0LoggingOut, auth0Logout, auth0ReturnUrl } from '@/core/account/auth/auth0';
import styles from './LoginPage.module.css';

/** While a parent is confirming their email: how often to look, and for how long (~10 min). */
const RECHECK_MS = 6000;
const RECHECK_LIMIT = 100;

/**
 * «Confirm your email» belongs to one sign-in, not to the device: it is shown
 * only right after Auth0 sent the parent back, and for at most this long
 * after that (a reload in between keeps it). Leaving the page ends it — the
 * next visit, and «Create a parent account» always, starts on Auth0's own
 * sign-in or sign-up form, whatever unconfirmed session Auth0 still holds.
 */
const WAITING_KEY = 'pk.auth0.waitingUntil';
const WAITING_MS = RECHECK_MS * RECHECK_LIMIT;

function waitingUntil(): number {
  try {
    return Number(sessionStorage.getItem(WAITING_KEY)) || 0;
  } catch {
    return 0;
  }
}
function setWaitingUntil(until: number | null): void {
  try {
    if (until) sessionStorage.setItem(WAITING_KEY, String(until));
    else sessionStorage.removeItem(WAITING_KEY);
  } catch {
    /* storage off — the box then simply lasts as long as this page */
  }
}

/**
 * Whether this visit may use the Auth0 session it finds: only when Auth0 has
 * just sent the parent back here (`code` + `state` in the address — read
 * before the SDK strips them), or while a «confirm your email» is still in
 * time. Otherwise that session is a leftover (typically an unconfirmed sign-up)
 * and the parent goes to the form instead.
 */
function freshVisit(): boolean {
  const q = new URLSearchParams(window.location.search);
  if (q.has(SIGNUP_PARAM)) {
    setWaitingUntil(null);
    return false;
  }
  if ((q.has('code') || q.has('error')) && q.has('state')) return true;
  if (waitingUntil() > Date.now()) return true;
  setWaitingUntil(null);
  return false;
}

/**
 * The Auth0 half of the parent login. There is nothing to press: a parent
 * without a session is sent straight to Auth0 Universal Login, and — once
 * Auth0 sends them back — its ID token is exchanged for our own session
 * (`POST /api/auth/login`). When that succeeds the session appears in the
 * store and `LoginPage` moves on to the cabinet.
 *
 * The page only stops to show something when the way is blocked: Auth0
 * reported an error, or we refused the account (unverified email). Going to
 * Auth0 again by itself there would loop.
 *
 * Loaded on demand and mounted only here, so the Auth0 SDK is never part of
 * what a child downloads.
 */
function Auth0Form({ fresh }: { fresh: boolean }) {
  const t = useT();
  const { isLoading, isAuthenticated, error: auth0Error, loginWithRedirect, getIdTokenClaims, getAccessTokenSilently } = useAuth0();
  const loginWithAuth0 = useAuthStore((s) => s.loginWithAuth0);
  const pending = useAuthStore((s) => s.pending);
  const error = useAuthStore((s) => s.error);

  /** The error code of a refused exchange — Auth0 let the parent in, we did not. */
  const [refused, setRefused] = useState<string | null>(null);
  // One exchange per visit (StrictMode runs effects twice).
  const exchanged = useRef(false);

  useEffect(() => {
    if (!fresh || !isAuthenticated || exchanged.current) return;
    exchanged.current = true;
    void (async () => {
      const claims = await getIdTokenClaims();
      setRefused(await loginWithAuth0(claims?.__raw ?? ''));
    })();
  }, [isAuthenticated, getIdTokenClaims, loginWithAuth0]);

  // `replace`, not `assign`: this page only passes the parent on, so «Back»
  // on the Auth0 screen must return to where they came from, not to here
  // (which would send them straight to Auth0 again). `signup` opens Auth0 on
  // its sign-up form — the way in of «Create a parent account» (`?signup=1`).
  const signIn = (signup = false) =>
    void loginWithRedirect({
      authorizationParams: signup ? { screen_hint: 'signup' } : undefined,
      openUrl: (url) => window.location.replace(url),
    });

  // No session we may use and nothing went wrong → off to Auth0. A leftover
  // session (not `fresh`) counts as none: `prompt: 'login'` shows the form.
  const leaving = useRef(false);
  useEffect(() => {
    if (isLoading || (fresh && isAuthenticated) || auth0Error || leaving.current || auth0LoggingOut()) return;
    leaving.current = true;
    signIn(new URLSearchParams(window.location.search).has(SIGNUP_PARAM));
  }, [isLoading, isAuthenticated, auth0Error]); // eslint-disable-line react-hooks/exhaustive-deps

  // Waiting for the parent to confirm their address (the link in the email
  // opens elsewhere): ask Auth0 again, quietly, whenever they come back to this
  // tab and every few seconds while it is in view — the cabinet then opens by
  // itself, with nothing to press and no password to type again.
  const recheck = async (): Promise<'in' | 'refused' | 'no-session'> => {
    let idToken: string;
    try {
      await getAccessTokenSilently({ cacheMode: 'off' });
      idToken = (await getIdTokenClaims())?.__raw ?? '';
    } catch {
      return 'no-session'; // nothing to ask Auth0 with — only signing in again helps
    }
    const code = await loginWithAuth0(idToken);
    setRefused(code);
    return code === null ? 'in' : 'refused';
  };
  const waiting = refused === 'email_not_verified';

  // The waiting box has a deadline (kept across a reload) and ends with the page.
  useEffect(() => {
    if (!waiting) return;
    if (waitingUntil() <= Date.now()) setWaitingUntil(Date.now() + WAITING_MS);
  }, [waiting]);
  useEffect(() => () => setWaitingUntil(null), []);

  useEffect(() => {
    if (!waiting) return;
    let tries = 0;
    let busy = false;
    const tick = async () => {
      if (busy || document.visibilityState !== 'visible' || tries >= RECHECK_LIMIT) return;
      busy = true;
      tries += 1;
      await recheck();
      busy = false;
    };
    const timer = window.setInterval(() => void tick(), RECHECK_MS);
    const onBack = () => void tick();
    document.addEventListener('visibilitychange', onBack);
    window.addEventListener('focus', onBack);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onBack);
      window.removeEventListener('focus', onBack);
    };
  }, [waiting]); // eslint-disable-line react-hooks/exhaustive-deps

  if (refused) {
    return (
      <div className={styles.form}>
        <div className={styles.confirm} role="alert">
          <p>{error}</p>
          {waiting && <p>{t('parentLogin.waitingHint')}</p>}
          <button
            className={styles.submit}
            type="button"
            onClick={() => {
              if (!waiting) return signIn();
              void recheck().then((outcome) => {
                if (outcome === 'no-session') signIn();
              });
            }}
          >
            {waiting ? t('parentLogin.confirmed') : t('common.retry')}
          </button>
          {/* Signs out of Auth0 first, or it would return the same account. */}
          <button className={styles.secondary} type="button" onClick={auth0Logout}>
            {t('parentLogin.otherEmail')}
          </button>
        </div>
      </div>
    );
  }

  if (auth0Error) {
    return (
      <div className={styles.form}>
        <p className={styles.error}>{t('parentLogin.notFinished')}</p>
        <button className={styles.submit} type="button" onClick={() => signIn()}>
          {t('parentLogin.signInOrUp')}
        </button>
      </div>
    );
  }

  return (
    <div className={styles.form}>
      <p className={styles.sub} role="status">
        {isAuthenticated || pending ? t('parentLogin.pending') : t('parentLogin.redirecting')}
      </p>
    </div>
  );
}

/**
 * The language Auth0's Universal Login opens in: the one on the screen, as a
 * two-letter ISO 639-1 code (`en-US` → `en`). A language the tenant has no
 * pack for falls back to the tenant's default on Auth0's side — no error.
 */
export const auth0Locale = (lang: string): string => lang.split('-')[0].toLowerCase() || 'uk';

export function Auth0Login() {
  const lang = useLang();
  // Decided once, before Auth0Provider handles the callback and cleans the address.
  const [fresh] = useState(freshVisit);
  return (
    <Auth0Provider
      domain={AUTH0_DOMAIN}
      clientId={AUTH0_CLIENT_ID}
      // `prompt: 'login'`: the sign-in form every time. Our own session lasts
      // for weeks, so nothing is lost — and a parent who backs out of an
      // unfinished sign-in (the two-factor set-up has no way back) gets the
      // form again, where they can pick another account or register.
      // `ext-return`: where the language links under Auth0's form come back to
      // (`scripts/auth0/login-page.liquid` takes only our own portals).
      authorizationParams={{ redirect_uri: auth0ReturnUrl(), ui_locales: auth0Locale(lang), prompt: 'login', 'ext-return': new URL(portalUrl('parent', ''), window.location.origin).href.replace(/\/+$/, '') }}
    >
      <Auth0Form fresh={fresh} />
    </Auth0Provider>
  );
}
