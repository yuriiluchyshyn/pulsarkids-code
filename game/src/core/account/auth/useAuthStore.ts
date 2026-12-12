import { tApp, useDeviceLang, type AppKey } from '@/core/translator';
import { AnalyticsEvent, AnalyticsParam, track } from '@/core/app/analytics';
import { addressOf, getPortal } from '@/core/app/portal';
import { DEMO_HANDOFF, DEMO_HANDOFF_SPLIT, GAME_PARAM, gameOfQuery } from '@pulsar/platform';
import { rememberWantedGame } from '@/core/app/wantedGame';
import { markDemoArrival } from '@/core/app/demoArrival';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { api, ApiError, type AuthUser } from '@/core/account/api/client';
import { useGameStore } from '@/core/child/store/useGameStore';
import { metaIds, signupSource } from '@/core/app/attribution';
import { dropPromo, pendingPromo } from '@/core/app/promo';
import { pendingOffer } from '@/core/app/offer';
import { dropRef, pendingRef } from '@/core/app/referral';
import { dropMailOffers, pendingMailOffers } from '@/core/app/mailOffers';
import { auth0Enabled, auth0Logout } from './auth0';
import { isStale, markAuth, wipeDevice } from './wipe';

/**
 * Where the session is kept on the device. The two portals share one origin since 20.11.2026 (`/play`, `/parents`),
 * so the child's portal keeps its own: a parent signed in to the cabinet and a child playing in the next tab must not
 * overwrite each other (the cabinet's «Відкрити гру дитини» hands a child's session to the game's tab).
 */
/** The fragment the parent cabinet opens the child portal with: `#child=<token>`. */
export const CHILD_HANDOFF = '#child=';
const AUTH_STORAGE_KEYS = { kid: 'wonderkids-auth-kid-v1', other: 'wonderkids-auth-v1' } as const;
/** A tab of a developer's machine that took a child's session: it keeps the child's key for as long as it lives. */
const DEV_CHILD_TAB = 'pk.dev.childTab';

/**
 * A developer's machine has one portal for both (`dev`), and so one key — but a child's session handed to a tab (the
 * cabinet's «Відкрити гру», a demo opened on a game's page, a letter's link to a first game) would then be written
 * over the parents' session the cabinet keeps there: the cabinet, reloaded, would work with the child's session and
 * every parents' call answer «Only a parent can do this». Such a tab keeps the child's key, as the child's portal does.
 */
function devChildTab(): boolean {
  if (typeof window === 'undefined' || getPortal() !== 'dev') return false;
  const { hash, pathname, search } = window.location;
  // The cabinet is always the parents' — even in a tab that went to the child's game before (the wizard's «Почати
  // першу гру» opens it in the same tab, and «back» or the cabinet's address leads here again).
  if (onCabinet()) return false;
  try {
    if (sessionStorage.getItem(DEV_CHILD_TAB) === '1') return true;
  } catch {
    /* no storage: decided by the address alone */
  }
  const inGame = !pathname.startsWith('/parent');
  const arrives =
    hash.startsWith(CHILD_HANDOFF) ||
    (inGame && hash.startsWith(DEMO_HANDOFF) && (hash.split(DEMO_HANDOFF_SPLIT)[1] ?? '') !== '') ||
    (inGame && new URLSearchParams(search).has('childId'));
  if (arrives) {
    try {
      sessionStorage.setItem(DEV_CHILD_TAB, '1');
    } catch {
      /* the tab forgets it on reload */
    }
  }
  return arrives;
}
/** The page is the parents' cabinet: the parents' portal, or its pages on a developer's machine. */
export function onCabinet(): boolean {
  if (typeof window === 'undefined') return false;
  const portal = getPortal();
  return portal === 'parent' || (portal === 'dev' && window.location.pathname.startsWith('/parent'));
}
const AUTH_STORAGE_KEY = getPortal() === 'kid' || devChildTab() ? AUTH_STORAGE_KEYS.kid : AUTH_STORAGE_KEYS.other;

/** The accounts whose sessions this device keeps — of either portal (they share one origin). */
function storedAccounts(): number[] {
  const out: number[] = [];
  for (const key of Object.values(AUTH_STORAGE_KEYS)) {
    try {
      const id = JSON.parse(localStorage.getItem(key) ?? 'null')?.state?.user?.id;
      if (typeof id === 'number') out.push(id);
    } catch {
      /* nothing readable */
    }
  }
  return out;
}

/** The error codes the API can return on login that have a message of their own (`auth.error.<code>`). */
const LOGIN_ERRORS = new Set(['invalid_email', 'invalid_pin', 'invalid_credentials', 'child_not_found', 'network_error', 'login_failed', 'invalid_token', 'email_missing', 'email_not_verified', 'auth0_required', 'account_disabled']);

/** A human-friendly message for a login error, in the language of this device — nobody has signed in yet. */
const loginError = (code: string): string => tApp(useDeviceLang.getState().lang, `auth.error.${LOGIN_ERRORS.has(code) ? code : 'login_failed'}` as AppKey);

/** `google-oauth2|123…` → `google-oauth2`: the first part of an Auth0 user id. */
function auth0Provider(idToken: string): string | undefined {
  try {
    const { sub } = JSON.parse(atob(idToken.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
    return typeof sub === 'string' ? sub.split('|')[0] : undefined;
  } catch {
    return undefined;
  }
}

/**
 * Whose login takes over when a session ends here: the page's own — the child's on the child's portal, the parents' in
 * the cabinet. On a developer's machine both live on one origin, so there the address says it, and else the session.
 */
function endsAtChildLogin(childId: string | null): boolean {
  const portal = getPortal();
  if (portal !== 'dev') return portal === 'kid';
  return !window.location.pathname.startsWith('/parent') && childId !== null;
}

export type LoginOutcome =
  | { status: 'ok' }
  | { status: 'error' }
  | { status: 'not_found'; email: string; suggestion: string | null; suggestionExists: boolean };

export interface AuthState {
  token: string | null;
  user: AuthUser | null;
  /** Set for a child session — which child to auto-select after state loads. */
  childId: string | null;
  /** When this session began here (ms) — a sign-out or sign-in elsewhere after it ends it. */
  since: number | null;
  /**
   * The session that just ended on this page was a child's — so the child's
   * login takes over, not the parents' (see `ProtectedApp`). Not kept: a visit
   * that starts with no session is a newcomer's.
   */
  endedAsChild: boolean;
  pending: boolean;
  error: string | null;

  /**
   * Parent email-only login. Signing in never creates an account: an unknown
   * address comes back as `not_found` (with a suggestion when the domain looks
   * mistyped) and is only registered when called again with `create`.
   */
  login: (email: string, create?: boolean) => Promise<LoginOutcome>;
  /**
   * Parent login through Auth0: trades the ID token for our own session. On
   * failure returns the error code (also shown through `error`), else null.
   */
  loginWithAuth0: (idToken: string, accessToken?: string) => Promise<string | null>;
  /** Child login by unique nickname + parent-set PIN. */
  childLogin: (identifier: string, pin: string) => Promise<boolean>;
  /** A profile picked on «Хто грає?»: a child's session becomes that child's; the parents' stays theirs. Throws the server's refusal. */
  playAs: (childId: string, pin: string) => Promise<void>;
  /**
   * Clear the session, the in-memory save and everything the device keeps
   * (storage, cookies, caches) — here and, through the shared mark, on the
   * other portal too. With Auth0 on, its session ends as well (the page
   * leaves for Auth0 and comes back to the child login).
   */
  logout: () => void;
  /** The server no longer accepts this session (401): forget it, so the login page takes over. */
  expire: (code?: string) => void;
  clearError: () => void;
}

/** `loginWithAuth0`'s answer when the address was proved by the code by email and a password is still to be set. */
export const PASSWORD_NEEDED = 'password_needed';

/**
 * The API's proof that this browser has just proved the address by the code (`core/account/CodeProofs`, 30 min), kept for the
 * way to Auth0's sign-up and back: the password user made there is then confirmed with no letter's link.
 */
const CODE_PROOF_KEY = 'pk.auth0.codeProof';

function codeProof(): string | null {
  try {
    return sessionStorage.getItem(CODE_PROOF_KEY);
  } catch {
    return null;
  }
}
function setCodeProof(proof: string | null): void {
  try {
    if (proof) sessionStorage.setItem(CODE_PROOF_KEY, proof);
    else sessionStorage.removeItem(CODE_PROOF_KEY);
  } catch {
    /* storage off — Auth0's letter confirms the password user instead */
  }
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      token: null,
      user: null,
      childId: null,
      since: null,
      endedAsChild: false,
      pending: false,
      error: null,

      login: async (email, create = false) => {
        set({ pending: true, error: null });
        try {
          const { token, user, created } = await api.login(email, create, signupSource(), metaIds(), pendingPromo(), pendingRef(), pendingOffer()?.promo ?? null);
          dropPromo();
          dropRef();
          if (created) track(AnalyticsEvent.SignUp, { [AnalyticsParam.Method]: 'email' });
          // Parent session → no child auto-selected.
          startSession(user.id);
          set({ token, user, childId: null, since: Date.now(), pending: false, error: null });
          return { status: 'ok' };
        } catch (err) {
          // Not an error to show: the page asks whether to create the account.
          if (err instanceof ApiError && err.code === 'account_not_found') {
            set({ pending: false, error: null });
            return {
              status: 'not_found',
              email: String(err.data.email ?? email),
              suggestion: typeof err.data.suggestion === 'string' ? err.data.suggestion : null,
              suggestionExists: err.data.suggestionExists === true,
            };
          }
          const code = err instanceof ApiError ? err.code : 'login_failed';
          set({
            pending: false,
            error: loginError(code),
          });
          return { status: 'error' };
        }
      },

      loginWithAuth0: async (idToken, accessToken) => {
        set({ pending: true, error: null });
        try {
          const { token, user, created, needsPassword, proof } = await api.auth0Login(idToken, signupSource(), metaIds(), pendingPromo(), pendingRef(), accessToken, pendingOffer()?.promo ?? null, codeProof(), pendingMailOffers());
          if (created) track(AnalyticsEvent.SignUp, { [AnalyticsParam.Method]: 'auth0' });
          // Proved by the code by email, no password yet: no way in until it is set on Auth0's sign-up (`PASSWORD_NEEDED`).
          // The promo, the invitation and the offer wait for that sign-in.
          if (needsPassword && proof) {
            setCodeProof(proof);
            set({ pending: false, error: null });
            return PASSWORD_NEEDED;
          }
          setCodeProof(null);
          dropPromo();
          dropRef();
          dropMailOffers();
          startSession(user.id);
          set({ token, user: { ...user, provider: auth0Provider(idToken) }, childId: null, since: Date.now(), pending: false, error: null });
          return null;
        } catch (err) {
          const code = err instanceof ApiError ? err.code : 'login_failed';
          set({ pending: false, error: loginError(code) });
          return code;
        }
      },

      childLogin: async (identifier, pin) => {
        set({ pending: true, error: null });
        try {
          const { token, user, childId } = await api.childLogin(identifier, pin);
          startSession(user.id);
          set({ token, user, childId, since: Date.now(), pending: false, error: null });
          return true;
        } catch (err) {
          const code = err instanceof ApiError ? err.code : 'login_failed';
          set({
            pending: false,
            error: loginError(code),
          });
          return false;
        }
      },

      playAs: async (id, pin) => {
        const before = get();
        if (!before.token) return;
        const { token, childId } = await api.playAs(before.token, id, pin);
        if (before.childId === null) return;
        set({ token, childId, since: Date.now(), error: null });
      },

      logout: () => {
        const hadSession = Boolean(get().token);
        const asChild = endsAtChildLogin(get().childId);
        // Tell the other portal (and other tabs) this account is gone.
        markAuth(0);
        // Before the session is cleared: the parent login it reveals must
        // already know we are leaving. A child session ends Auth0 too — on a
        // shared tablet the parent's Auth0 session would otherwise sign the
        // same parent straight back in. Each goes back to their own login:
        // a child to the child's, a parent to the parents' (Auth0's form).
        if (hadSession && auth0Enabled) auth0Logout(asChild ? 'kid' : 'parent');
        // Drop the signed-in child's data so the next login starts clean.
        useGameStore.getState().resetAll();
        set({ token: null, user: null, childId: null, since: null, endedAsChild: asChild, error: null });
        wipeDevice();
      },

      // Unlike `logout`, the Auth0 session is left alone: a parent whose session
      // of ours ran out is signed in again by Auth0 without typing anything.
      expire: (code) => {
        useGameStore.getState().resetAll();
        set({ token: null, user: null, childId: null, since: null, endedAsChild: endsAtChildLogin(get().childId), error: code ? loginError(code) : null });
      },

      clearError: () => set({ error: null }),
    }),
    {
      // Only the session identity is persisted locally; the game save itself
      // now lives on the server.
      name: AUTH_STORAGE_KEY,
      partialize: (s) => ({ token: s.token, user: s.user, childId: s.childId, since: s.since }),
    },
  ),
);

// The cabinet never works with a child's session (every parents' call would answer «Only a parent can do this», and
// the plan would not load). One left in the cabinet's key — by a child's tab of a developer's machine before the keys
// were split — goes: the parents sign in again.
if (onCabinet() && useAuthStore.getState().childId) {
  useAuthStore.setState({ token: null, user: null, childId: null, since: null, error: null });
}

/**
 * A new sign-in here: whatever another account left on this device goes, and
 * the other portal learns about it (a session there for another account ends).
 */
function startSession(user: number): void {
  const before = useAuthStore.getState().user?.id;
  if (before !== undefined && before !== user) {
    useGameStore.getState().resetAll();
    wipeDevice();
  }
  markAuth(user);
}

/**
 * Ended elsewhere — signed out, or another account signed in on the other
 * portal or in another tab: drop the session and wipe the device, quietly
 * (no trip to Auth0; whoever ended it already made it).
 */
export function dropStaleSession(): boolean {
  const { token, since, user, childId } = useAuthStore.getState();
  if (!token || !isStale(since, user?.id)) return false;
  useGameStore.getState().resetAll();
  useAuthStore.setState({ token: null, user: null, childId: null, since: null, endedAsChild: endsAtChildLogin(childId), error: null });
  wipeDevice();
  return true;
}

/**
 * Keeps a tab in step with the others: checks the mark whenever the tab comes
 * back into view, and reloads when another tab of this portal signed in or
 * out (the persisted store does not follow other tabs by itself).
 */
export function watchSession(): void {
  const check = () => {
    if (document.visibilityState === 'visible') dropStaleSession();
  };
  document.addEventListener('visibilitychange', check);
  window.addEventListener('focus', check);
  window.addEventListener('storage', (e) => {
    if (e.key !== AUTH_STORAGE_KEY && e.key !== null) return;
    const token = (() => {
      try {
        return (JSON.parse(e.newValue ?? 'null')?.state?.token as string | null) ?? null;
      } catch {
        return null;
      }
    })();
    if (token !== useAuthStore.getState().token) window.location.reload();
  });
}

/**
 * The parents' session of this device: this tab's own when it is a parent's, otherwise the one the cabinet keeps in
 * its own key on the same origin (a child's session opens no other profile without its code). Null when there is none.
 */
export function parentsToken(): string | null {
  const { token, childId, user } = useAuthStore.getState();
  if (token && childId === null) return token;
  try {
    const saved = JSON.parse(localStorage.getItem(AUTH_STORAGE_KEYS.other) ?? 'null')?.state as
      | { token?: unknown; childId?: unknown; user?: { id?: unknown } }
      | undefined;
    if (typeof saved?.token !== 'string' || saved.childId) return null;
    return user?.id === undefined || saved.user?.id === user.id ? saved.token : null;
  } catch {
    return null;
  }
}


/**
 * A parent opened this tab from the cabinet to play as one of their children
 * (see `ParentDashboard`): take the child session from the URL fragment — which
 * never reaches a server — and wipe it from the address bar and history.
 */
export function adoptChildHandoff(): void {
  const { hash, pathname, search } = window.location;
  if (!hash.startsWith(CHILD_HANDOFF)) return;
  const token = hash.slice(CHILD_HANDOFF.length);
  window.history.replaceState(null, '', pathname + search);
  try {
    const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
    if (typeof payload.childId !== 'string') return;
    const user = Number(payload.sub);
    // Another account's leftovers on this device go before the child comes in — never the parents' own session
    // of the same account, kept by the cabinet in its own key on the same origin.
    if (storedAccounts().some((id) => id !== user)) wipeDevice();
    useGameStore.getState().resetAll();
    useAuthStore.setState({ token, user: { id: user }, childId: payload.childId, since: Date.now(), error: null });
  } catch {
    /* not a token — ignore, the login page shows as usual */
  }
}

/**
 * The letter's link to a child's first game (`core/app/childWizardLinks.ts`) on the child's portal: the child's
 * session already here stays; else the parents' session of this device (the cabinet's key on the same origin) signs
 * the child in, as the cabinet's «Відкрити гру» does. With neither the child's login opens — the link's nickname in it.
 */
export async function adoptChildLink(childId: string): Promise<void> {
  if (useAuthStore.getState().childId === childId) return;
  let grown: string | null = null;
  try {
    grown = (JSON.parse(localStorage.getItem(AUTH_STORAGE_KEYS.other) ?? 'null')?.state?.token as string | null) ?? null;
  } catch {
    grown = null;
  }
  const parent = grown ? tokenOf(grown) : null;
  if (grown && parent && !parent.childId) {
    try {
      const session = await api.openChild(grown, childId);
      if (storedAccounts().some((id) => id !== parent.user)) wipeDevice();
      useGameStore.getState().resetAll();
      useAuthStore.setState({ token: session.token, user: { id: parent.user }, childId: session.childId, since: Date.now(), error: null });
      return;
    } catch {
      /* not this family's child, or the session is over: the child's login */
    }
  }
  if (useAuthStore.getState().token) return;
  window.history.replaceState(null, '', addressOf('/login'));
}

/** What a session token says of itself: the account, and the child for a child's session. */
function tokenOf(token: string): { user: number; childId: string | null; email?: string } | null {
  try {
    const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
    const user = Number(payload.sub);
    if (!Number.isInteger(user)) return null;
    return { user, childId: typeof payload.childId === 'string' ? payload.childId : null, ...(typeof payload.email === 'string' ? { email: payload.email } : {}) };
  } catch {
    return null;
  }
}

/**
 * A demo begun on the site with the address alone (`docs/specs/features/email-demo-access.feature`): the site hands
 * both sessions over in the fragment — `#demo=<parents'>~<child's>` — which never reaches a server. The child's
 * becomes this portal's (the game opens at once, on the page the address names: the hub, or a game), the parents'
 * goes where the cabinet keeps its own (one origin), so «Батькам» opens the cabinet without signing in. Both are
 * wiped from the address bar and history. The «Ви почали демо» letter's button lands here too, on the cabinet
 * (the API's `/api/demo/resume` redirects with the same fragment).
 */
export function adoptDemoHandoff(): void {
  const { hash, pathname, search } = window.location;
  if (!hash.startsWith(DEMO_HANDOFF)) return;
  window.history.replaceState(null, '', pathname + search);
  const [grown, child] = hash.slice(DEMO_HANDOFF.length).split(DEMO_HANDOFF_SPLIT);
  const parent = grown ? tokenOf(grown) : null;
  const kid = child ? tokenOf(child) : null;
  if (!parent || (kid && (parent.user !== kid.user || !kid.childId))) return;
  // On a developer's machine both portals are one: the child plays unless the address is the cabinet's.
  const playing = getPortal() === 'kid' || (getPortal() === 'dev' && !pathname.startsWith('/parent'));
  // The demo letter's button opens the cabinet, and may come without a child (every profile deleted): the child's
  // portal needs one, the cabinet does not.
  if (playing && !kid) return;
  // A game's page on the site names its game: the cabinet offers it once the child is made (`WantedGameBanner`).
  const wanted = gameOfQuery(search);
  if (wanted) {
    rememberWantedGame(wanted);
    const url = new URL(window.location.href);
    url.searchParams.delete(GAME_PARAM);
    window.history.replaceState(null, '', url.pathname + url.search);
  }
  if (storedAccounts().some((id) => id !== parent.user)) wipeDevice();
  useGameStore.getState().resetAll();
  const since = Date.now();
  markAuth(parent.user);
  try {
    localStorage.setItem(AUTH_STORAGE_KEYS.other, JSON.stringify({ state: { token: grown, user: { id: parent.user, email: parent.email }, childId: null, since }, version: 0 }));
  } catch {
    /* no storage: the cabinet asks to sign in */
  }
  const own = playing && kid ? { token: child, user: { id: parent.user }, childId: kid.childId } : { token: grown, user: { id: parent.user, email: parent.email }, childId: null };
  useAuthStore.setState({ ...own, since, error: null });
  if (playing) markDemoArrival();
}

/**
 * «Зберегти назавжди» of a demo (`components/demo/DemoModeBadge`): the parents' session of the demo is let go, so the
 * parents' login goes on to Auth0 (whose sign-up confirms the account, which keeps its children and play); the child's
 * session, on the child's portal, stays. Answers the demo's address, to fill in on Auth0's form.
 */
export function letParentsSessionGo(): string {
  if (AUTH_STORAGE_KEY !== AUTH_STORAGE_KEYS.kid) {
    const email = useAuthStore.getState().user?.email ?? '';
    useAuthStore.getState().expire();
    return email;
  }
  try {
    const saved = JSON.parse(localStorage.getItem(AUTH_STORAGE_KEYS.other) ?? 'null') as { state?: { user?: { email?: unknown } } } | null;
    localStorage.removeItem(AUTH_STORAGE_KEYS.other);
    return typeof saved?.state?.user?.email === 'string' ? saved.state.user.email : '';
  } catch {
    return '';
  }
}
