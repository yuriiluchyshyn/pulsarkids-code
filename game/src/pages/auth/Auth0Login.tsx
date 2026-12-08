import { useDeviceLang, useLang, useT } from '@/core/translator';
import { isLang } from '@/core/language';
import { useEffect, useRef, useState } from 'react';
import { Auth0Provider, useAuth0 } from '@auth0/auth0-react';
import { LOGIN_HINT_PARAM, OTP_PARAM, SIGNUP_PARAM, GOOGLE_PARAM } from '@pulsar/platform';
import { PASSWORD_NEEDED, useAuthStore } from '@/core/account/auth/useAuthStore';
import { portalUrl } from '@/core/app/portal';
import { adClickForAuth0, keepAccountAdClick } from '@/core/app/adClick';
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

/**
 * `?verified=1` — Auth0's «email confirmed» page sent the parent here
 * (the Auth0 application's Login URI — a template's `resultUrl` is refused on
 * this tenant; see `scripts/auth0/emails/build.mjs`).
 * Then Auth0 is asked WITHOUT `prompt: 'login'`: the session of the sign-up
 * just confirmed comes straight back, and the cabinet opens with no password
 * typed again. With no session in this browser Auth0 shows its form as usual;
 * an address still unconfirmed gets the «confirm your email» box as usual.
 */
const VERIFIED_PARAM = 'verified';
/**
 * Auth0's Passwordless connection of a one-time code by email (`scripts/auth0/emails.sh passwordless`): six digits in a
 * letter in the parent's language, no password. A demo account (`?otp=1&email=…`) is confirmed or entered again by it;
 * its ID token comes with `email_verified: true`, and the API confirms that very account (`AccountService.confirm`).
 */
const OTP_CONNECTION = 'email';
/**
 * The database connection (email + password). After the code by email a parent with no password yet is sent to Auth0's
 * own sign-up form of it, the address filled in: the password is typed there only — never through our pages or API.
 */
const PASSWORD_CONNECTION = 'Username-Password-Authentication';
/** The `sub` of a user of that connection: `email|…`. */
const OTP_USER = 'email|';

/**
 * The address this device last signed in with by the code by email. Auth0 cannot offer the code on its ordinary
 * sign-in (a password form, and no way from it to the code), so a parent with no password would be stuck there:
 * «Увійти» on this device goes straight to the code for this address instead. A sign-in by password or Google
 * forgets it; so does «Інша пошта». Another device: the site's email window leads to the code (`byCode` of the API).
 */
const CODE_EMAIL_KEY = 'pk.auth0.codeEmail';

function codeEmail(): string | null {
  try {
    return localStorage.getItem(CODE_EMAIL_KEY);
  } catch {
    return null;
  }
}
function setCodeEmail(email: string | null): void {
  try {
    if (email) localStorage.setItem(CODE_EMAIL_KEY, email);
    else localStorage.removeItem(CODE_EMAIL_KEY);
  } catch {
    /* storage off — the ordinary sign-in, as before */
  }
}
/** Auth0's Google connection: the demo window's «Увійти через Google» (`?google=1`) goes straight to it. */
const GOOGLE_CONNECTION = 'google-oauth2';
/** The ID token's claim of the sign-up's language (`scripts/auth0/actions/remember-lang.js`, `Fields.LANG_CLAIM` of the API). */
const LANG_CLAIM = 'https://pulsarkids.com/lang';
/** The ID token's claim of a Meta ad's click kept with the account (`scripts/auth0/actions/remember-ad-click.js`). */
const AD_CLICK_CLAIM = 'https://pulsarkids.com/fbc';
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
  if (q.has(SIGNUP_PARAM) || q.has(OTP_PARAM)) {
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
  const pageLang = useLang();
  const { isLoading, isAuthenticated, error: auth0Error, loginWithRedirect, getIdTokenClaims, getAccessTokenSilently } = useAuth0();
  const loginWithAuth0 = useAuthStore((s) => s.loginWithAuth0);
  const pending = useAuthStore((s) => s.pending);
  const error = useAuthStore((s) => s.error);

  /** The error code of a refused exchange — Auth0 let the parent in, we did not. */
  const [refused, setRefused] = useState<string | null>(null);
  // One exchange per visit (StrictMode runs effects twice).
  const exchanged = useRef(false);

  /**
   * The tokens Auth0 handed this page, from the SDK's own memory only — never a
   * hidden frame to Auth0: across sites (localhost) and in Safari that frame is
   * refused, and the SDK then forgets the sign-in, which sent a parent waiting
   * for the email straight back to the form. The access token lets the API ask
   * Auth0 whether the address has been confirmed since (`Auth0.confirmedNow`).
   */
  const tokens = async (): Promise<{ idToken: string; accessToken?: string } | null> => {
    const idToken = (await getIdTokenClaims())?.__raw;
    if (!idToken) return null;
    let accessToken: string | undefined;
    try {
      accessToken = (await getAccessTokenSilently({ cacheMode: 'cache-only' })) || undefined;
    } catch {
      accessToken = undefined;
    }
    return { idToken, accessToken };
  };

  useEffect(() => {
    if (!fresh || !isAuthenticated || exchanged.current) return;
    exchanged.current = true;
    void (async () => {
      // The language the parent signed up in (the Action `remember-lang.js` puts it in the ID token): a device that has
      // chosen none — a phone the confirmation was opened on — takes it, so the login and the cabinet speak it too.
      // Auth0's «email confirmed» button cannot carry it: its address is one for everyone, and the Free plan has no page template.
      const claims = await getIdTokenClaims();
      const signedUpIn = claims?.[LANG_CLAIM];
      if (isLang(signedUpIn) && !useDeviceLang.getState().chosen) useDeviceLang.getState().choose(signedUpIn);
      // The ad's click comes back the same way to a browser that never saw the ad: the cabinet then settles it as its own.
      keepAccountAdClick(claims?.[AD_CLICK_CLAIM]);
      const held = await tokens();
      const code = await loginWithAuth0(held?.idToken ?? '', held?.accessToken);
      // The code proved the address; the way in opens once a password is set on Auth0's sign-up (`setPassword`).
      if (code === PASSWORD_NEEDED && typeof claims?.email === 'string') {
        setCodeEmail(claims.email);
        setPassword(claims.email);
        return;
      }
      setRefused(code);
      if (code === null) {
        const sub = typeof claims?.sub === 'string' ? claims.sub : '';
        setCodeEmail(sub.startsWith(OTP_USER) && typeof claims?.email === 'string' ? claims.email : null);
      }
    })();
  }, [isAuthenticated, getIdTokenClaims, loginWithAuth0]); // eslint-disable-line react-hooks/exhaustive-deps

  // `replace`, not `assign`: this page only passes the parent on, so «Back»
  // on the Auth0 screen must return to where they came from, not to here
  // (which would send them straight to Auth0 again). `signup` opens Auth0 on
  // its sign-up form — the way in of «Create a parent account» (`?signup=1`).
  // `reuse`: no `prompt: 'login'` — an Auth0 session of this browser signs in by itself.
  // `otp`: a demo's address (`?otp=1&email=…`) — straight to Auth0's code by email for it, no choice of a way in;
  // without the address the usual form (password or Google).
  const signIn = (signup = false, reuse = false, otp = false, remembered?: string) => {
    // Auth0 opens in the language of this page; going there is choosing it — so the page that greets the parent on the
    // way back (the «confirm your email» box, the cabinet) speaks it too, not the browser's.
    if (!useDeviceLang.getState().chosen) useDeviceLang.getState().choose(pageLang);
    // `ext-fbc`: the click of a Meta ad that brought them, kept by Auth0 with the new account (`adClick.ts`).
    const fbc = adClickForAuth0();
    // `?email=`: the address of a demo begun on the site — Auth0's form opens with it filled in.
    const hint = remembered ?? new URLSearchParams(window.location.search).get(LOGIN_HINT_PARAM)?.trim();
    // A new account begins with the code by email too (`signup`): the address first, then a password on Auth0's sign-up.
    const code = (otp && Boolean(hint)) || signup;
    const google = new URLSearchParams(window.location.search).has(GOOGLE_PARAM);
    void loginWithRedirect({
      authorizationParams: {
        ...(google ? { connection: GOOGLE_CONNECTION } : code ? { connection: OTP_CONNECTION } : reuse ? { prompt: undefined } : {}),
        ...(fbc ? { 'ext-fbc': fbc } : {}),
        ...(hint ? { login_hint: hint } : {}),
      },
      openUrl: (url) => window.location.replace(url),
    });
  };

  // The step after the code by email: Auth0's sign-up of a password for this very address. Back here, the API counts
  // the new password user as confirmed by the proof of the code (`CodeProofs`), and the cabinet opens.
  const setPassword = (email: string) => {
    void loginWithRedirect({
      authorizationParams: { connection: PASSWORD_CONNECTION, screen_hint: 'signup', login_hint: email },
      openUrl: (url) => window.location.replace(url),
    });
  };

  // No session we may use and nothing went wrong → off to Auth0. A leftover
  // session (not `fresh`) counts as none: `prompt: 'login'` shows the form.
  const leaving = useRef(false);
  // Never while a refusal is shown (the «confirm your email» box waits there): leaving
  // is the parent's own choice, by its buttons.
  useEffect(() => {
    if (isLoading || (fresh && isAuthenticated) || refused || auth0Error || leaving.current || auth0LoggingOut()) return;
    leaving.current = true;
    const q = new URLSearchParams(window.location.search);
    // A plain «Увійти» on a device that signed in by the code: the code again (`CODE_EMAIL_KEY`).
    const remembered = q.has(SIGNUP_PARAM) || q.has(OTP_PARAM) || q.has(VERIFIED_PARAM) || q.has(LOGIN_HINT_PARAM) ? null : codeEmail();
    if (remembered) signIn(false, false, true, remembered);
    else signIn(q.has(SIGNUP_PARAM), q.has(VERIFIED_PARAM), q.has(OTP_PARAM));
  }, [isLoading, isAuthenticated, refused, auth0Error]); // eslint-disable-line react-hooks/exhaustive-deps

  // Waiting for the parent to confirm their address (the link in the email
  // opens elsewhere): ask Auth0 again, quietly, whenever they come back to this
  // tab and every few seconds while it is in view — the cabinet then opens by
  // itself, with nothing to press and no password to type again.
  const recheck = async (): Promise<'in' | 'refused' | 'no-session'> => {
    const held = await tokens();
    if (!held?.accessToken) return 'no-session'; // nothing to ask Auth0 with — only signing in again helps
    const code = await loginWithAuth0(held.idToken, held.accessToken);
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
          {/* Signs out of Auth0 first, or it would return the same account; back here, on Auth0's form. */}
          <button className={styles.secondary} type="button" onClick={() => {
              setCodeEmail(null);
              auth0Logout('parent');
            }}>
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
      <p className={styles.status} role="status">
        <span className={styles.ring} aria-hidden />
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
