/**
 * Thin fetch wrapper around the Pulsar Kids API.
 *
 * The API is a service of its own (`api/`, Java). The production build
 * calls it at its own address (`VITE_API_URL`, filled in by vite.config.ts).
 * Everywhere else the base URL is empty and requests go to `/api/...` on the
 * page's own origin, which passes them on: the Vite dev server to the backend
 * on this machine.
 */

import type { VisitVia } from '@pulsar/platform';
import type { MetaIds, SignupSource } from '@/core/app/attribution';
import type { LangCode } from '@/core/language';

import type { Catalog, CatalogPlan, CatalogRegion, OfferChoice, Offers, Period, ShowcaseAudience, PlanTier, ShowcaseState, SiteTheme, Ticker } from '@pulsar/plans';
import { blocking } from '@/core/app/busy';

const BASE = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '');

/**
 * The language on the screen right now (`LangProvider` keeps it on `<html lang>`):
 * the API answers a refusal with a text in it — `{ error, message }`.
 */
const screenLang = (): string => (typeof document === 'undefined' ? '' : document.documentElement.lang);

export interface AuthUser {
  id: number;
  /** Absent for child sessions (which authenticate against a child profile). */
  email?: string;
  /**
   * How a parent signed in at Auth0: `auth0` = email and password, otherwise
   * the social provider (`google-oauth2`). Kept on the device only; absent for
   * sessions older than this field.
   */
  provider?: string;
}

/** What a save is of (`PUT /api/state`), see `api.putState`. */
export type SaveScope =
  | { scope: 'game'; childId: string; sessionId: string }
  | { scope: 'cabinet'; version?: number; steps: Record<string, Record<string, number>> };

export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    /** The rest of the error body, when the server sent details. */
    public data: Record<string, unknown> = {},
  ) {
    super(code);
    this.name = 'ApiError';
  }

  /**
   * The server's own words for the person, in the language of the screen —
   * for a refusal the app has no text of its own for. (`message` stays the code.)
   */
  get text(): string | null {
    return typeof this.data.message === 'string' && this.data.message ? this.data.message : null;
  }
}

/** A profile of the family, as «Хто грає?» shows it. */
export interface Player {
  id: string;
  name: string;
  nickname: string;
  gender: 'boy' | 'girl';
  themeId: string | null;
  hasPin: boolean;
}

/** Whose quick access, on which device: a child's game (a parent's session names the child) or the parents' cabinet. */
export interface QuickAccessTarget {
  device: string;
  audience: 'kid' | 'parent';
  childId?: string;
}

export type QuickChoice = 'added' | 'declined';

/** The server's word on one reading aloud: how it went, what was heard, and each syllable or word. */
export interface ReadingVerdict {
  status: 'CORRECT' | 'PARTIAL_ERROR' | 'RETRY_AUDIO';
  transcript: string;
  segments: { text: string; correct: boolean; heard: string }[];
}

async function request<T>(
  path: string,
  { method = 'GET', body, form, token, keepalive, adminKey, blocking: block, fresh }: {
    /** Past the browser's HTTP cache: asked of the server every time (`cache: no-store`). */
    fresh?: boolean;
    method?: string;
    body?: unknown;
    /** A multipart body (a recording with its fields) instead of JSON. */
    form?: FormData;
    token?: string | null;
    /** Admin panel calls authenticate with the shared admin key instead. */
    adminKey?: string;
    /** Let the request outlive the page (used when the tab is closing). */
    keepalive?: boolean;
    /**
     * The parent waits for this answer and must press nothing else meanwhile: the whole window is veiled until it
     * comes (`core/app/busy.ts`). Every request that changes something a parent asked for says so; what runs in the
     * background (the save of the game, analytics, reading a list) never does.
     */
    blocking?: boolean;
  } = {},
): Promise<T> {
  if (block) return blocking(() => request<T>(path, { method, body, form, token, keepalive, adminKey, fresh }));
  let res: Response;
  try {
    res = await fetch(`${BASE}${path}`, {
      method,
      headers: {
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(screenLang() ? { 'Accept-Language': screenLang() } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(adminKey ? { 'x-admin-key': adminKey } : {}),
      },
      body: form ?? (body !== undefined ? JSON.stringify(body) : undefined),
      keepalive,
      ...(fresh ? { cache: 'no-store' as const } : {}),
    });
  } catch {
    // Network / server-down: surface a consistent, catchable error.
    throw new ApiError(0, 'network_error');
  }

  if (!res.ok) {
    let code = `http_${res.status}`;
    let details: Record<string, unknown> = {};
    try {
      const data = await res.json();
      if (data?.error) code = data.error;
      if (data && typeof data === 'object') details = data;
    } catch {
      /* non-JSON error body — keep the generic code */
    }
    throw new ApiError(res.status, code, details);
  }

  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

/** Tasks done: without a mistake, with a first one, and the mistakes after it. */
export interface TaskCounts {
  atOnce: number;
  firstMistakes: number;
  repeatMistakes: number;
}
export interface QualityRow extends TaskCounts {
  /** `module:sub`. */
  game: string;
  /** ISO week (`2026-W48`). */
  week: string;
}

/** The plan's room for children, told with the save (`GET /api/state`). */
export interface PlanLimits {
  /** Child profiles the plan has room for; null — any number. */
  children: number | null;
  profiles: number;
  /** More children than the plan has room for: the children's accounts are paused. */
  blocked: boolean;
  /** The child's time runs whenever the child's account is open (Basic), not only while the child plays (Family). */
  openClock: boolean;
  /** What the plan opens; null or absent — nothing is limited. */
  rights?: PlanRights | null;
  /** The games closed in the plan (`module:sub`). */
  closedGames?: string[];
  /** The plan's name in every language, as Stripe has it — for the parents' line of a closed game; null with the paid mode off. */
  planName?: Record<string, string> | null;
}

/** Server-side play-time view returned by every `/api/v1/session/*` call. */
export interface SessionView {
  child_profile_id: string;
  /** Seconds of play left right now (0 while resting). */
  remaining_time_seconds: number | null;
  session_remaining_seconds: number | null;
  daily_remaining_seconds: number | null;
  depleted: boolean;
  in_cooldown: boolean;
  cooldown_remaining_seconds: number;
  server_time: number;
  /** More children than the plan has room for: the children's accounts are paused and no time was counted. */
  blocked?: boolean;
  screen_time: {
    dayKey: string;
    minutesUsedToday: number;
    sessionElapsedMs: number;
    lastSessionEndedAt: number | null;
  };
}

/** `child_profile_id` is ignored for child sessions (the token decides). */
const sessionBody = (childId: string, extra: Record<string, unknown> = {}) => ({
  child_profile_id: childId,
  tz_offset_min: new Date().getTimezoneOffset(),
  ...extra,
});

/** An address left on the site to print the worksheets (`/api/site/leads`). */
export interface SheetLead {
  id: number;
  email: string;
  lang: string | null;
  country: string | null;
  page: string | null;
  source: string | null;
  link: string | null;
  createdAt: string;
}

export const api = {
  /**
   * Email-only PARENT login. An unknown address fails with `account_not_found`
   * (see `ApiError.data` for a typo suggestion); pass `create` to register it.
   */
  login(email: string, create = false, source?: SignupSource, meta?: MetaIds, promo?: string | null, ref?: string | null, offer?: string | null) {
    return request<{ token: string; user: AuthUser; created: boolean; promo: PromoReward | null; referral?: boolean }>('/api/auth/login', {
      method: 'POST',
      body: create ? { email, create: true, source, meta, promo: promo ?? undefined, ref: ref ?? undefined, offer: offer ?? undefined } : { email, promo: promo ?? undefined, ref: ref ?? undefined, offer: offer ?? undefined },
    });
  },

  /**
   * PARENT login with the ID token from Auth0 Universal Login. `source` — where
   * the visitor came from — is saved only if this sign-in creates the account;
   * `meta` (the site's Meta pixel cookies) then tells Meta of the new account.
   */
  auth0Login(idToken: string, source?: SignupSource, meta?: MetaIds, promo?: string | null, ref?: string | null, accessToken?: string, offer?: string | null, proof?: string | null, mailOffers?: boolean) {
    return request<{ token: string; user: AuthUser; created: boolean; promo: PromoReward | null; referral?: boolean; needsPassword?: boolean; proof?: string | null }>('/api/auth/login', {
      method: 'POST',
      // `accessToken` lets the API ask Auth0 whether an address unconfirmed at sign-in is confirmed by now.
      // `proof`: the code by email proved this address minutes ago — the password user just made on Auth0 counts as confirmed.
      // `mailOffers`: the sign-up's «don't want letters» (`core/app/mailOffers.ts`), kept only for a new account.
      body: { idToken, accessToken, source, meta, promo: promo ?? undefined, ref: ref ?? undefined, offer: offer ?? undefined, proof: proof ?? undefined, mailOffers },
    });
  },

  /** CHILD login by unique nickname + parent-set PIN. */
  childLogin(identifier: string, pin: string) {
    return request<{ token: string; childId: string; user: AuthUser }>('/api/auth/child-login', {
      method: 'POST',
      body: { identifier, pin },
    });
  },

  /** A PARENT session opens one of its own children's games: a child token for it. */
  openChild(token: string, childId: string) {
    return request<{ token: string; childId: string; user: AuthUser }>('/api/auth/child-login', {
      method: 'POST',
      token,
      body: { childId },
    });
  },

  /** «Хто грає?»: the family's profiles. */
  players(token: string) {
    return request<{ players: Player[] }>('/api/auth/child-login/players', { token });
  },

  /** A profile tapped on «Хто грає?», with its code (`''` — it has none): a session of that child. */
  playAs(token: string, childId: string, pin: string) {
    return request<{ token: string; childId: string; user: AuthUser }>('/api/auth/child-login', {
      method: 'POST',
      token,
      body: { childId, pin },
    });
  },

  /** Load the signed-in user's saved state (`state` is `null` when empty). */
  getState<T>(token: string) {
    // The device's time zone says which day it is for the child: a new day starts with a full tank.
    return request<{ state: T | null; features?: { cloudTts?: boolean; /** The paid mode (`/admin/settings`): off — the game shows nothing of paying. */ paid?: boolean } & Partial<ShowcaseState>; limits?: PlanLimits; /** The save's version (absent from an API older than the versions). */ version?: number }>(`/api/state?tz_offset_min=${new Date().getTimezoneOffset()}`, { token });
  },

  /** One phrase from the natural cloud voice, as base64 MP3. */
  async tts(token: string, text: string, lang: LangCode = 'uk') {
    const { audio } = await request<{ audio: string }>('/api/tts', {
      method: 'POST',
      token,
      body: lang === 'uk' ? { text } : { text, lang },
    });
    return audio;
  },

  /**
   * «Читайко»: how the child read `expected` aloud. `pcm` — 16 kHz mono 16-bit PCM; it is heard on the server and
   * dropped there. 403 `mic_not_allowed` — no parent's permission for this child.
   */
  evaluateReading(token: string, reading: { pcm: Blob; expected: string; stage: string; syllables?: string[]; accepted?: string[]; lang: LangCode; childId?: string | null }) {
    const form = new FormData();
    form.append('audio', reading.pcm, 'reading.pcm');
    form.append('expected', reading.expected);
    form.append('stage', reading.stage);
    if (reading.syllables?.length) form.append('syllables', JSON.stringify(reading.syllables));
    if (reading.accepted?.length) form.append('accepted', JSON.stringify(reading.accepted));
    form.append('lang', reading.lang);
    if (reading.childId) form.append('childId', reading.childId);
    return request<ReadingVerdict>('/api/v1/speech/evaluate-reading', { method: 'POST', token, form });
  },

  /** Whether the trial game speaks with the natural cloud voice (the owner's switch and key for it). */
  trialVoice() {
    return request<{ enabled: boolean }>('/api/tts/trial');
  },

  /** One phrase of the trial game from the natural cloud voice, as base64 MP3 — no account needed. */
  async trialTts(text: string, lang: LangCode = 'uk') {
    const { audio } = await request<{ audio: string }>('/api/tts/trial', {
      method: 'POST',
      body: lang === 'uk' ? { text } : { text, lang },
    });
    return audio;
  },

  /** Replace the signed-in user's saved state. */
  /**
   * Save. Call it only through `core/account/sync/saveState`: it says what the save is of (`scope`).
   *  - `game`    — one child's play, from the tab that holds that child's game (409 `game_busy` when another does);
   *  - `cabinet` — the family as the parents edit it, never a child's play but the `steps` they moved; made from an
   *                older `version` than the server's → 409 `state_conflict`, nothing changed.
   */
  putState(token: string, state: unknown, how: SaveScope, keepalive = false) {
    return request<{ ok: true; updatedAt: string; version?: number }>('/api/state', {
      method: 'PUT',
      token,
      keepalive,
      body: { state, ...how },
    });
  },

  /** Take or keep a child's game for this tab (every 20 s); 409 `game_busy` while another tab holds it. */
  claimGame(token: string, sessionId: string, childId: string) {
    return request<{ ok: true; quietSeconds: number }>('/api/game-session', { method: 'POST', token, body: { sessionId, childId } });
  },

  /** Let a child's game go (the page is left, another child is chosen, signed out). */
  releaseGame(token: string, sessionId: string, childId: string, keepalive = false) {
    return request<{ ok: true }>('/api/game-session/release', { method: 'POST', token, keepalive, body: { sessionId, childId } });
  },

  /** «Вийти на всіх пристроях» (a parent's session): every other session of the family ends; this device gets a new token. */
  logoutAll(token: string) {
    return request<{ ok: true; token: string }>('/api/auth/logout-all', { method: 'POST', token });
  },

  /** «Вийти на всіх пристроях» of one child (a parent's session): that child's games end on every device. */
  logoutChild(token: string, childId: string) {
    return request<{ ok: true }>('/api/auth/logout-child', { method: 'POST', token, blocking: true, body: { childId } });
  },

  /** The account's own settings (a parent's session): `childWizardOff` — the first child's wizard is never shown again, `planOfferOff` — the window of plans never opens by itself. */
  savePrefs(token: string, prefs: { childWizardOff?: boolean; planOfferOff?: boolean }) {
    return request<{ ok: true }>('/api/state/prefs', { method: 'PUT', token, body: prefs });
  },

  /** A parent from a Meta ad said «yes» in the cabinet: the API tells Meta of the sign-up (a week-old account at most). */
  adConsent(token: string, meta: { fbc: string }) {
    return request<{ ok: true }>('/api/state/ad-consent', { method: 'POST', token, body: { meta } });
  },

  /** The parent deletes their own account — every child's profile and progress with it, for good. */
  deleteAccount(token: string) {
    return request<{ ok: true }>('/api/state', { method: 'DELETE', token, blocking: true });
  },

  /** A child touched a game closed in the plan: the parents' evening letter counts it. */
  lockedGame(token: string, childId: string, gameId: string) {
    return request<{ ok: true }>('/api/child/locked-game', { method: 'POST', token, body: { childId, gameId } });
  },
  /** How the tasks of one go of a game went. */
  taskQuality(token: string, childId: string, gameId: string, counts: TaskCounts) {
    return request<{ ok: true }>('/api/child/quality', { method: 'POST', token, keepalive: true, body: { childId, gameId, ...counts } });
  },
  /** The facts told to the child in one go of a game, by their ids (`core/game/content/factId.ts`): the parents' weekly letter retells them. */
  factsTold(token: string, childId: string, gameId: string, facts: string[]) {
    return request<{ ok: true }>('/api/child/facts', { method: 'POST', token, keepalive: true, body: { childId, gameId, facts } });
  },
  /** The last eight weeks of a child's tasks, by game; 403 `plan_required` where the plan shows no progress. */
  qualityOf(token: string, childId: string) {
    return request<{ rows: QualityRow[] }>(`/api/parent/quality?childId=${encodeURIComponent(childId)}`, { token });
  },

  /** A play segment begins: returns the child's remaining play time. */
  /** `gameId` (`module:sub`) — 403 `game_closed` when it is closed in the family's plan. */
  sessionStart(token: string, childId: string, gameId?: string) {
    return request<SessionView>('/api/v1/session/start', {
      method: 'POST',
      token,
      body: { ...sessionBody(childId), ...(gameId ? { gameId } : {}) },
    });
  },

  /**
   * Still playing (every 30 s). `end`: 'pause' when leaving the game,
   * 'depleted' once the bedtime hand-off is done.
   */
  sessionHeartbeat(token: string, childId: string, end?: 'pause' | 'depleted', keepalive = false) {
    return request<SessionView>('/api/v1/session/heartbeat', {
      method: 'PUT',
      token,
      keepalive,
      body: sessionBody(childId, end ? { end } : {}),
    });
  },

  /** Parent top-up: refill the tank and clear the cooldown. */
  sessionReset(token: string, childId: string) {
    return request<SessionView>('/api/v1/session/reset', {
      method: 'POST',
      token,
      blocking: true,
      body: sessionBody(childId),
    });
  },

  /**
   * Count an arrival into the trial game (`core/app/demo.ts`). Answers with how
   * long the trial lasts and, when the visit was counted, the ticket to report
   * later how it ended.
   */
  /** An arrival by the trial's address; `keepalive` — the page leaves right after (it sends the visitor to the sign-up). */
  visit(arrival: { link: string | null; mode: 'demo'; via: VisitVia; lang: string; referrer: string | null; game?: string | null }, keepalive = false) {
    return request<{ ok: true; demoMinutes: number; visit?: number; token?: string }>('/api/health', { method: 'POST', body: arrival, keepalive });
  },

  /** What became of a counted trial game: its time ran out, or «create an account» was pressed. */
  visitEvent(ticket: { visit: number; token: string }, event: 'expired' | 'cta') {
    return request<{ ok: true }>('/api/health', { method: 'PUT', body: { ...ticket, event }, keepalive: true });
  },

  /** What one device answered to the offer of quick access (`core/app/quickAccess.ts`); null — nothing yet. */
  quickAccess(token: string, { device, audience, childId }: QuickAccessTarget) {
    const query = new URLSearchParams({ device, audience, ...(childId ? { childId } : {}) });
    return request<{ choice: QuickChoice | null }>(`/api/quick-access?${query}`, { token });
  },

  setQuickAccess(token: string, target: QuickAccessTarget, choice: QuickChoice) {
    return request<{ choice: QuickChoice }>('/api/quick-access', { method: 'PUT', token, body: { ...target, choice } });
  },

  /** Check whether a child nickname is free (excludes the caller's account). */
  checkNickname(token: string, nick: string) {
    return request<{ available: boolean }>(
      `/api/nickname?nick=${encodeURIComponent(nick)}`,
      { token },
    );
  },
};

// ---------------------------------------------------------------------------
// Admin panel
// ---------------------------------------------------------------------------

export interface AdminChild {
  id: string;
  name: string;
  nickname: string;
  gender: string;
  birthYear: number | null;
  birthMonth: number | null;
  themeId: string | null;
  createdAt: string;
  artifacts: number;
  tasksCompleted: number;
  hintsSurfaced: number;
  playedTodayMinutes: number;
  playedDay: string;
  lastSessionEndedAt: number | null;
  /** When the child last played (the last heartbeat or the end of the last session), ms; null — never. */
  lastPlayedAt: number | null;
  /** Playing a level right now: the game's heartbeats are coming. */
  playing: boolean;
  /** `${moduleId}:${subId}` → path step (or `…#plays` → sessions played). */
  progress: Record<string, number>;
}

/** The steps of deleting an account whole, in the order they are taken (`/api/admin/erasure`). */
export type ErasureStepId = 'stripe_subscriptions' | 'stripe_customers' | 'auth0' | 'letters' | 'sheet_leads' | 'invitations' | 'account';
/** pending — something is left; done — nothing is; failed — see `error`; off — the service is not set up on the server. */
export type ErasureStatus = 'pending' | 'done' | 'failed' | 'off';

/** A thing a step touches: a Stripe subscription or customer (`mode`, `id`, `status`), an Auth0 user (`id`), or the account. */
export interface ErasureItem {
  id?: string;
  mode?: string;
  status?: string | null;
  error?: string | null;
  email?: string;
  children?: number;
  letters?: number;
  digests?: number;
}

export interface ErasureStepView {
  step: ErasureStepId;
  status: ErasureStatus;
  items: ErasureItem[];
  /** Rows of ours the step deletes (letters, the worksheets' list, invitations). */
  count: number | null;
  /** Why it failed, in the service's own words; `steps_left: …` — the account waits for these steps. */
  error: string | null;
}

export interface AdminAccount {
  id: number;
  email: string;
  createdAt: string;
  /** When the address was proved; null — a demo not confirmed yet (`pages/admin/accountKind.ts`). */
  confirmedAt?: string | null;
  /** An older row sharing its mailbox with another account — safe to remove. */
  duplicateMailbox: boolean;
  /** Switched off by the owner: nobody signs in to it until it is switched on again. */
  disabled: boolean;
  /** When the account's game or cabinet last loaded or saved its state; null — not since this was recorded. */
  lastSeenAt: string | null;
  /** Seen within the last few minutes, or a child is playing. */
  online: boolean;
  /** One of its children is playing a level right now. */
  playing: boolean;
  /** Google Speech switched off for this account specifically. */
  speechOff: boolean;
  /** The key assigned to this account, if any (otherwise the global key applies). */
  speechKeyId: number | null;
  /** The channel that brought the account (utm_* labels); null when it had none. */
  signup: { source: string; medium: string | null; campaign: string | null; link?: string | null } | null;
  /** The account's plan as Stripe has it on the chosen side (null — no Stripe customer, or Stripe not asked). */
  billing: {
    access: Access;
    status: string | null;
    period: string | null;
    children: number | null;
    periodEnd: string | null;
    trialEnd: string | null;
    cancelAtPeriodEnd: boolean;
    /** Why Family costs nothing: a code's coupon 100 % off, or a founder's. */
    gift: 'promo' | 'founder' | 'months' | 'free_months' | null;
    giftCode: string | null;
    /** The owner's free months: the day they end (ISO); null — another gift, or none. */
    giftUntil?: string | null;
    /** The code of the link the parent first came by (`?offer=`) — the Stripe customer's metadata; null — none. */
    offer?: string | null;
    /** The partner's code the account came with (`?promo=`) — the Stripe customer's metadata; null — none. */
    promoCode?: string | null;
    stripeCustomerId?: string | null;
  } | null;
  children: AdminChild[];
}

/** A stored Google Cloud API key. The secret itself never leaves the server. */
export interface SpeechKey {
  id: number;
  label: string;
  /** Serves every account that has no key of its own. */
  isGlobal: boolean;
  /** Accounts this key is assigned to (empty for a global key). */
  accountIds: number[];
  /** Last characters of the secret, to tell keys apart. */
  keyHint: string;
  readable: boolean;
  createdAt: string;
}

export interface SpeechKeyDraft {
  label: string;
  /** Empty when editing = keep the stored secret. */
  key: string;
  scope: 'global' | 'accounts';
  accountIds: number[];
}

/** Where one of the owner's links leads: the public site, or straight into the trial game. */
export type LinkMode = 'site' | 'demo';

/** A link the owner made to hand out, with what it has brought so far (all time). */
export interface MarketingLink {
  id: number;
  code: string;
  name: string;
  mode: LinkMode;
  note: string;
  createdAt: string;
  visits: number;
  /** Different visitors among those visits. */
  visitors: number;
  /** Arrivals into the trial game. */
  demos: number;
  /** Trial games played until their time ran out. */
  expired: number;
  /** Presses of «create an account» in the trial game. */
  cta: number;
  /** Parent accounts created by a visitor of this link. */
  accounts: number;
  lastVisitAt: string | null;
}

/** One arrival: by a link, or into the trial game. */
export interface MarketingVisit {
  id: number;
  /** The link's code; null — the trial game was opened without one. */
  link: string | null;
  /** Null when the link has since been deleted. */
  linkName: string | null;
  mode: LinkMode;
  /** `site` — the trial game was opened with the button on our own site; `page` — with the one on a game's page there. */
  via: VisitVia;
  /** The game the trial was opened in (`geography:flags`); null — the hub. */
  game: string | null;
  country: string | null;
  lang: string | null;
  device: string | null;
  referrer: string | null;
  /** Tells visitors apart; says nothing about who they are. */
  visitor: string;
  expiredAt: string | null;
  ctaAt: string | null;
  createdAt: string;
}

export interface ProductSettings {
  /** How long the trial game lasts. */
  demoMinutes: number;
  demoMinutesDefault: number;
  demoMinutesMin: number;
  demoMinutesMax: number;
  /** The trial game's own Google key: switched on or not, and the last characters of the key (never the key). */
  trialSpeech: { enabled: boolean; keyHint: string; readable: boolean };
  /** The paid mode: off — Pulsar Kids is wholly free and nothing of paying is seen (no page of prices, no plans, no paywall). */
  paidMode: boolean;
  /** Whether a family gets a letter with its invoice after every payment (on by default). */
  /** Which side of Stripe the families pay through while the paid mode is on. */
  stripeMode: StripeMode;
  /** Which side could be chosen now: its keys are all set on the server. */
  modes: Record<StripeMode, boolean>;
  /** Accounts whose Stripe subscription still charges, on each side — Stripe goes on charging them whatever the paid mode. */
  chargingSubscriptions: Record<StripeMode, number>;
}

/** Stripe's two sides: the sandbox (test cards, no money) and production (real money). */
export type StripeMode = 'test' | 'live';

/** One side of Stripe as the server sees it: `configured: false` — no secret key; `ok: false` — Stripe refused it (`detail`). */
export interface StripeSideStatus {
  configured: boolean;
  ok?: boolean;
  /** Which of the side's three keys are set on the server. */
  keys?: { secret: boolean; publishable: boolean; webhook: boolean };
  account?: { id: string; name: string | null; country: string | null };
  /** Stripe lets the account charge cards (production: once it is activated). */
  charges?: boolean;
  /** How many plans the catalogue has, and its regions (from the prices' metadata). */
  plans?: number;
  regions?: string[];
  detail?: string;
}

/** `GET /api/admin/billing`: the chosen side (its status at the top level) and both sides. */
/** What the showcase looks like and offers (`/admin/showcase`, `core/Showcase` on the API). */
export interface ShowcaseStorefront {
  theme: SiteTheme;
  ticker: boolean;
  /** The ticker's own per cent (1–99); null — the largest discount on offer. */
  discountPercent: number | null;
  month: OfferChoice;
  year: OfferChoice;
}
/** One storefront per audience: the site, an account with no plan or on Basic, an account with a paid plan. */
export type ShowcaseStorefronts = Record<ShowcaseAudience, ShowcaseStorefront>;
/** A campaign: the storefronts that hold from `startsAt` until `endsAt` (ISO instants); a new one has no `id`. */
export interface ShowcaseCampaign extends ShowcaseStorefronts {
  id?: string;
  name: string;
  startsAt: string;
  endsAt: string;
}
/** `GET /api/admin/showcase`. */
export interface AdminShowcase {
  base: ShowcaseStorefronts;
  campaigns: ShowcaseCampaign[];
  active: { campaignId: string | null; storefronts: ShowcaseStorefronts };
  /** What each audience is dressed in now (its theme and ticker). */
  seen: Record<ShowcaseAudience, ShowcaseState>;
  now: string;
  /** Each period's two coupons as Stripe has them; missing without Stripe. */
  offers?: Offers;
  /** The plans as Stripe has them with nothing switched off — for the preview. */
  catalog?: { regions: CatalogRegion[]; plans: CatalogPlan[] };
  siteTheme: SiteTheme;
  ticker: Ticker;
}

export interface BillingStatus extends StripeSideStatus {
  mode?: StripeMode;
  modes?: Record<StripeMode, StripeSideStatus>;
}


export interface SettingsChange {
  demoMinutes?: number;
  /** An empty `key` keeps the stored one. */
  trialSpeech?: { enabled: boolean; key?: string };
  paidMode?: boolean;
  stripeMode?: StripeMode;
}

/** A place in a rule: a country (`US`) or a region (`@north-america`). */
export type Place = string;

/**
 * What is offered where — the owner's rules (`api/_lib/availability.js`).
 * `items` is keyed `game:<module>:<sub>` or `galaxy:<id>`; what is on
 * everywhere has no entry.
 */
export interface AvailabilityRules {
  regions: { id: string; name: string; countries: string[] }[];
  /** In these places only these languages are offered; an empty list leaves that side alone. */
  langRules: { where: Place[]; site: string[]; game: string[] }[];
  /**
   * `opens` — the day (`YYYY-MM-DD`, Kyiv time) it opens on; before it the item
   * is `before` (`hidden`, `soon` with the day told, or `on` already), from it — `status`.
   */
  items: Record<string, { status: 'on' | 'soon' | 'hidden'; scope: 'all' | 'only' | 'except'; where: Place[]; opens?: string; before?: 'on' | 'soon' | 'hidden' }>;
}

/** What became of the public site after a save of what is offered (`SiteBuildState.java`). */
export type SiteBuildState = 'started' | 'unchanged' | 'off' | 'failed';

interface LinksPage {
  links: MarketingLink[];
  visits: MarketingVisit[];
}

export type FeedbackKind = 'bug' | 'idea' | 'game' | 'other';
export type FeedbackStatus = 'new' | 'answered' | 'done';

/** A letter from the «Написати нам» form of the public site. */
export interface FeedbackLetter {
  id: number;
  kind: FeedbackKind;
  message: string;
  /** Empty when the sender left no address — then there is nowhere to answer. */
  email: string;
  /** What was attached. The files themselves exist only in the forwarded email. */
  files: { name: string; type: string; size: number }[];
  status: FeedbackStatus;
  /** When the letter reached the owner's mailbox (null = it has not). */
  mailedAt: string | null;
  mailError: string | null;
  /** The attached files are still on the server, waiting to be mailed. */
  filesWaiting: boolean;
  userAgent: string;
  createdAt: string;
  replies: { id: number; body: string; mailed: boolean; createdAt: string }[];
}

/** `mailReady` is false while the server has no mail key or owner address. */
interface FeedbackList {
  letters: FeedbackLetter[];
  mailReady: boolean;
}

/** A plan as `/admin/settings/plans` edits it: its rights, every game as it stands, and the owner's own choices. */
export interface AdminPlanRights extends PlanRights {
  games: Record<string, boolean>;
  chosen: Record<string, boolean>;
}
export type PlansConfig = Record<PlanTier, AdminPlanRights>;
/** What changes in a plan; a game's null takes the owner's choice back. */
export type PlanEdit = Partial<Omit<PlanRights, 'tier'>> & { games?: Record<string, boolean | null> };

export const adminApi = {
  plansConfig(adminKey: string) {
    return request<{ plans: PlansConfig }>('/api/admin/plans-config', { adminKey });
  },
  savePlansConfig(adminKey: string, plans: Partial<Record<PlanTier, PlanEdit>>) {
    return request<{ plans: PlansConfig }>('/api/admin/plans-config', { method: 'PUT', adminKey, body: { plans } });
  },
  listAccounts(adminKey: string) {
    return request<{ accounts: AdminAccount[] }>('/api/admin/users', { adminKey });
  },

  /** Remove an account whole in one go (every step of the erasure, stopping at the first that fails). */
  deleteAccount(adminKey: string, parentId: number) {
    return request<{ ok: true }>(`/api/admin/users?id=${parentId}`, { method: 'DELETE', adminKey });
  },

  /** Every step of deleting an account, each read afresh from Stripe, Auth0 and our tables. */
  erasurePlan(adminKey: string, parentId: number) {
    return request<{ email: string; steps: ErasureStepView[] }>(`/api/admin/erasure?id=${parentId}`, { adminKey });
  },

  /** Take one step of deleting an account; `force` — the account even though other steps still have something. */
  erasureStep(adminKey: string, parentId: number, step: ErasureStepId, force = false) {
    return request<{ step: ErasureStepView; gone: boolean }>('/api/admin/erasure', { method: 'POST', adminKey, body: { parentId, step, force } });
  },

  /** Switch a whole account off or back on; nothing of it is deleted. */
  setAccountEnabled(adminKey: string, parentId: number, enabled: boolean) {
    return request<{ ok: true; disabled: boolean }>('/api/admin/users', {
      method: 'PUT',
      adminKey,
      body: { parentId, enabled },
    });
  },

  /** The owner changes an account's plan; 409 `paid_subscription_requires_notice` — it pays, and `told` is not true. */
  setPlan(adminKey: string, parentId: number, plan: AdminPlan, told: boolean) {
    return request<{ ok: true; parentId: number; billing: AdminAccount['billing'] }>('/api/admin/users', {
      method: 'PUT',
      adminKey,
      blocking: true,
      body: { parentId, plan, told },
    });
  },
  /** Give 1 or 2 free months of the plan the account pays for. */
  giveMonths(adminKey: string, parentId: number, giftMonths: GiftMonths) {
    return request<{ ok: true; parentId: number; billing: AdminAccount['billing'] }>('/api/admin/users', {
      method: 'PUT',
      adminKey,
      blocking: true,
      body: { parentId, giftMonths },
    });
  },
  /** Switch Google Speech on/off for one account. */
  setSpeechEnabled(adminKey: string, parentId: number, speechEnabled: boolean) {
    return request<{ ok: true; speechOff: boolean }>('/api/admin/users', {
      method: 'PUT',
      adminKey,
      body: { parentId, speechEnabled },
    });
  },

  listSpeechKeys(adminKey: string) {
    return request<{ keys: SpeechKey[] }>('/api/admin/speech', { adminKey });
  },

  /** Create (`id` null) or update a key together with who it serves. */
  saveSpeechKey(adminKey: string, id: number | null, draft: SpeechKeyDraft) {
    return request<{ id: number; keys: SpeechKey[] }>('/api/admin/speech', {
      method: id === null ? 'POST' : 'PUT',
      adminKey,
      body: { ...draft, ...(id === null ? {} : { id }) },
    });
  },

  deleteSpeechKey(adminKey: string, id: number) {
    return request<{ keys: SpeechKey[] }>(`/api/admin/speech?id=${id}`, { method: 'DELETE', adminKey });
  },

  /**
   * Try a stored key — or, with `'trial'`, the trial game's — on a sample phrase,
   * or on `text` read by the voice of `lang` (stress marks and all).
   */
  testSpeechKey(adminKey: string, key: number | 'trial', text?: { text: string; lang: LangCode }) {
    return request<{ ok: boolean; audio?: string; error?: string; detail?: string }>('/api/admin/speech?test=1', {
      method: 'POST',
      adminKey,
      body: { ...(key === 'trial' ? { trial: true } : { keyId: key }), ...text },
    });
  },

  getSettings(adminKey: string) {
    return request<{ settings: ProductSettings }>('/api/admin/users?part=settings', { adminKey });
  },

  saveSettings(adminKey: string, change: SettingsChange) {
    return request<{ settings: ProductSettings }>('/api/admin/users?part=settings', { method: 'PUT', adminKey, body: change });
  },

  /** The showcase: the base storefront, the campaigns, what holds now, the coupons and the plans for the preview. */
  getShowcase(adminKey: string) {
    return request<AdminShowcase>('/api/admin/showcase', { adminKey });
  },
  /** Keep the base and/or the campaigns (each, when sent, replaces what is kept). */
  saveShowcase(adminKey: string, change: { base?: ShowcaseStorefronts; campaigns?: ShowcaseCampaign[] }) {
    return request<AdminShowcase>('/api/admin/showcase', { method: 'PUT', adminKey, body: change, blocking: true });
  },
  /** End a running campaign now (one not begun yet is taken away). */
  endCampaign(adminKey: string, id: string) {
    return request<AdminShowcase>('/api/admin/showcase/end', { method: 'POST', adminKey, body: { id }, blocking: true });
  },
  /** The connection to Stripe: the mode, the account the key opens, which prices of the catalogue it has. */
  billingStatus(adminKey: string) {
    return request<BillingStatus>('/api/admin/billing', { adminKey });
  },

  /** Where an account is in the dashboards: its Auth0 users and its Stripe customer on the chosen side. */
  accountConsoles(adminKey: string, parentId: number) {
    return request<{ auth0: string[]; stripe: string | null }>(`/api/admin/users?part=consoles&id=${parentId}`, { adminKey });
  },

  getAvailability(adminKey: string) {
    return request<{ availability: AvailabilityRules }>('/api/admin/users?part=availability', { adminKey });
  },

  /** Answers with the rules as they were kept — cleaned of anything that says nothing. */
  saveAvailability(adminKey: string, availability: AvailabilityRules) {
    return request<{ availability: AvailabilityRules; siteBuild?: SiteBuildState }>('/api/admin/users?part=availability', { method: 'PUT', adminKey, body: { availability } });
  },

  /** The addresses parents left on the site to print the worksheets, newest first. */
  listSheetLeads(adminKey: string) {
    return request<{ leads: SheetLead[] }>('/api/admin/users?part=leads', { adminKey });
  },

  /** The owner's links and the arrivals of the last `days` days (0 — all time). */
  listLinks(adminKey: string, days: number) {
    return request<LinksPage>(`/api/admin/users?part=links&days=${days}`, { adminKey });
  },

  createLink(adminKey: string, days: number, link: { name: string; mode: LinkMode; code?: string; note?: string }) {
    return request<LinksPage>(`/api/admin/users?part=links&days=${days}`, { method: 'POST', adminKey, body: link });
  },

  renameLink(adminKey: string, days: number, id: number, name: string, note: string) {
    return request<LinksPage>(`/api/admin/users?part=links&days=${days}`, { method: 'PUT', adminKey, body: { id, name, note } });
  },

  /** The visits it brought stay in the statistics. */
  deleteLink(adminKey: string, days: number, id: number) {
    return request<LinksPage>(`/api/admin/users?part=links&days=${days}&id=${id}`, { method: 'DELETE', adminKey });
  },

  listFeedback(adminKey: string) {
    return request<FeedbackList>('/api/admin/feedback', { adminKey });
  },

  /** Answer a letter by email, file it (`status`) or forward it to the mailbox again (`resend`). */
  updateFeedback(adminKey: string, id: number, change: { reply: string } | { status: FeedbackStatus } | { resend: true }) {
    return request<FeedbackList>('/api/admin/feedback', { method: 'PUT', adminKey, body: { id, ...change } });
  },

  deleteFeedback(adminKey: string, id: number) {
    return request<FeedbackList>(`/api/admin/feedback?id=${id}`, { method: 'DELETE', adminKey });
  },
};

// ---------------------------------------------------------------------------
// The plan of the account (billing spec): the paywall and the cabinet
// ---------------------------------------------------------------------------

/** What an account has: nothing chosen yet, the free plan, Basic or Family paid, or Max. */
export type Access = 'none' | 'free' | 'basic' | 'family' | 'max';
/** The plans the owner may put an account on. */
export type AdminPlan = 'free' | 'max';
/** How many free months the owner may give at once. */
export type GiftMonths = 1 | 2;

/** What a plan opens in the game (`core/PlanRights` of the API). */
export interface PlanRights {
  tier: PlanTier;
  /** Null — any number (Max). */
  childrenIncluded: number | null;
  /** Null — the parents set the time. */
  dailyMinutes: number | null;
  onSite: boolean;
  onPaywall: boolean;
  timeControl: boolean;
  familyGoals: boolean;
  progress: boolean;
  customThemes: boolean;
  startLevel: boolean;
}

/** `GET /api/billing/me`. */
/** Why a family cancels Family — Stripe's own reasons (`cancellation_details.feedback`). */
export const CANCEL_REASONS = ['too_expensive', 'unused', 'missing_features', 'too_complex', 'switched_service', 'other'] as const;
export type CancelReason = (typeof CANCEL_REASONS)[number];

export interface PlanState {
  /** The owner's switch: off — nothing of paying is shown. */
  paidMode: boolean;
  /** Stripe.js's key of the side of Stripe the owner chose (sandbox or real money); null with the paid mode off. */
  publishableKey?: string | null;
  access: Access;
  /** Which plan's rights hold. */
  tier?: PlanTier;
  /** The plan's name in every language. */
  name?: Record<string, string> | null;
  /** What the plan has room for and opens. */
  allowance?: PlanLimits;
  /** The paid subscription, as Stripe last told it; null without one. */
  plan: {
    planId: string | null;
    period: Period | null;
    region: string | null;
    children: number | null;
    /** Stripe's status: trialing, active, past_due, canceled… */
    status: string | null;
    trialEnd: string | null;
    periodEnd: string | null;
    cancelAtPeriodEnd: boolean;
    /**
     * Set to end with its period (2026-11-26): what comes after — `free` (Basic), `none` (no plan, every child deleted);
     * null — not set to end, or set to end before that day.
     */
    afterCancel?: 'free' | 'none' | null;
    /** The ids of the children deleted when it ends (on its way to Basic). */
    childrenToRemove?: string[];
    /** The lower plan that begins when this period ends, and the ids of the children deleted then; null — it renews as it is. */
    change?: { tier: 'basic'; period: Period; at: string; childrenToRemove: string[] } | null;
    /** The owner's free months: nothing is charged until this day (ISO); null — none. */
    giftUntil?: string | null;
    /** When this Family began (ISO). */
    startedAt?: string | null;
    /** The last moment of the right of withdrawal (14 days from the start, ISO); null — none (a gift, or the 14 days are over). */
    withdrawUntil?: string | null;
    /** The discount offered instead of cancelling was already taken on this subscription (once per subscription). */
    retentionTaken?: boolean;
    /** A discount on it now (not a gift): how much, and the day the full price comes back (ISO; null — it lasts). */
    discount?: { percentOff: number | null; amountOff: number | null; currency: string | null; fullFrom: string | null } | null;
    /**
     * The next payment as Stripe will charge it (its preview of the next invoice: the trial, free weeks of a code, every
     * discount counted) and the one after; `full` — the price with no discount; amounts in minor units. Null — a gift,
     * a plan set to end or not paid, or Stripe not asked.
     */
    payments?: {
      currency: string;
      full: number;
      next: { at: string; amount: number };
      then: { at: string; amount: number };
      discountUntil: string | null;
      discountForever: boolean;
    } | null;
  } | null;
}

/** `POST /api/billing/children/preview`: what adding children costs now. Amounts are in minor units. */
export interface ChildrenQuote {
  add: number;
  children: number;
  childrenAfter: number;
  /** Due now: the extra children's price for the days left of the period (0 in a trial). */
  amount: number;
  currency: string;
  /** The moment the days were counted from; sent back with the approval so the charge is what was shown. */
  prorationDate: number;
  trialing: boolean;
  /** When the next regular charge is (the end of the trial, or of the period). */
  nextCharge: string | null;
}

/** One invoice of the subscription (Stripe's): its page and PDF are Stripe's too. Amounts are in minor units. */
export interface BillingInvoice {
  id: string;
  number: string | null;
  created: string | null;
  amount: number;
  currency: string;
  /** Stripe's status: paid, open, void, uncollectible. */
  status: string;
  hostedUrl: string | null;
  pdfUrl: string | null;
}

/** A card of the account — never the number, only its last four digits. */
export interface BillingCard {
  id: string;
  brand: string;
  last4: string;
  expMonth: number;
  expYear: number;
  /** The subscription is paid with it. */
  isDefault: boolean;
}

/** `GET /api/billing/details`. */
export interface BillingDetails {
  /** The card the subscription is paid with. */
  card: BillingCard | null;
  /** Every card of the account, the default one first. */
  cards: BillingCard[];
  invoices: BillingInvoice[];
  /** The billing address on the Stripe customer; null — none yet (the first payment asks for it). */
  address?: BillingAddress | null;
}

/** A billing address as Stripe keeps it (`country` — two letters). */
export interface BillingAddress {
  name: string | null;
  line1: string | null;
  line2: string | null;
  city: string | null;
  state: string | null;
  postalCode: string | null;
  country: string | null;
}

/** What beginning a payment answers: Stripe's session, or — for a code free for ever — a gift and nothing to pay. */
export interface CheckoutBegun {
  /** The plan's start discount (the first month −30 %) is on the session: no field for a code. */
  intro?: boolean;
  sessionId?: string;
  clientSecret?: string;
  publishableKey?: string;
  gift?: boolean;
}

export const billingApi = {
  /** The plans and their prices, from Stripe (public). */
  /** With the parent's session the API answers with the showcase of this account (no plan or Basic, or a paid plan). */
  plans(token?: string | null) {
    // Never the browser's kept copy: a campaign switched on a minute ago must already be in it.
    return request<Catalog>('/api/billing/plans', { fresh: true, token: token ?? undefined });
  },
  me(token: string) {
    return request<PlanState>('/api/billing/me', { token });
  },
  chooseFree(token: string) {
    return request<PlanState>('/api/billing/choose', { method: 'POST', token, body: { plan: 'free' }, blocking: true });
  },
  checkout(token: string, body: { plan: string; period: Period; children: number; region: string; promo?: string; lang: string }) {
    return request<CheckoutBegun>('/api/billing/checkout', { method: 'POST', token, body });
  },
  /** A code typed at the payment: what it takes off; a refusal says why (`ApiError.text`). */
  checkPromo(token: string, code: string, period: Period) {
    return request<{ code: string; percent: number | null }>('/api/billing/promo', { method: 'POST', token, body: { code, period } });
  },
  /** The consent ticked in the payment form, told right before the payment is confirmed with Stripe. */
  consent(token: string, body: { session: string; terms: string; lang: string }) {
    return request<{ recorded: boolean }>('/api/billing/checkout/consent', { method: 'POST', token, body: { ...body, consent: true } });
  },
  change(token: string, body: { children?: number; period?: Period }) {
    return request<PlanState>('/api/billing/subscription', { method: 'PUT', token, body, blocking: true });
  },
  /** Family ends NOW — no refund for the days left — and Basic begins; Stripe is told why. */
  /**
   * Family is set to end with its paid period: it works until then and charges nothing more.
   * When it ends — `then: 'free'`: Basic, and the `childrenToRemove` are deleted for good; `'none'`: no plan, and every
   * child is deleted for good. «Відновити підписку» (`resume`) takes it back until then.
   */
  cancel(token: string, body: { reason: CancelReason; comment?: string; then: 'free' | 'none'; childrenToRemove?: string[] }) {
    return request<PlanState>('/api/billing/subscription', { method: 'PUT', token, body: { cancel: true, ...body }, blocking: true });
  },
  /**
   * Withdrawal from the contract within 14 days (EU 2011/83, art. 11a): Family ends at once, what was paid comes back
   * less the days used (Stripe sends the letter about the refund), the receipt goes by email, and the account is erased
   * whole — the caller signs out after it.
   */
  withdraw(token: string) {
    return request<{ ok: true; refunded: { amount: number; currency: string } | null }>('/api/billing/withdrawal', { method: 'POST', token, blocking: true });
  },
  /** Down to Basic when the period paid for ends; the ticked children are deleted that day. `resume` takes it back until then. */
  moveDown(token: string, body: { plan: 'basic'; period: Period; childrenToRemove: string[] }) {
    return request<PlanState>('/api/billing/subscription', { method: 'PUT', token, body, blocking: true });
  },
  /** Keep a plan that was set to end with its period, or to go down to a lower one. */
  resume(token: string) {
    return request<PlanState>('/api/billing/subscription', { method: 'PUT', token, body: { cancel: false }, blocking: true });
  },
  /** Stay, with the discount offered instead of cancelling on the next invoice. */
  takeRetention(token: string) {
    return request<PlanState>('/api/billing/retention', { method: 'POST', token, body: {}, blocking: true });
  },
  /** What adding `add` children costs now (nothing is charged). */
  previewChildren(token: string, add: number) {
    return request<ChildrenQuote>('/api/billing/children/preview', { method: 'POST', token, body: { add } });
  },
  /** The parent approved the amount shown: Stripe charges it and the children are added. */
  addChildren(token: string, body: { add: number; prorationDate: number; amount: number }) {
    return request<PlanState & { charged: { amount: number; currency: string } }>('/api/billing/children', { method: 'POST', token, body, blocking: true });
  },
  /** Stripe's portal; `card` opens it straight at changing the card (and comes back to the subscription's page). */
  portal(token: string, flow?: 'card') {
    return request<{ url: string }>('/api/billing/portal', { method: 'POST', token, body: flow ? { flow } : {} });
  },
  /** The cards of the account and the latest invoices. */
  details(token: string) {
    return request<BillingDetails>('/api/billing/details', { token });
  },
  /** A SetupIntent: a new card is added with Stripe's own fields, confirmed by the page. */
  setupCard(token: string) {
    return request<{ clientSecret: string; publishableKey: string | null }>('/api/billing/cards', { method: 'POST', token, body: {} });
  },
  /** Pay the subscription with this card from now on → the details anew. */
  defaultCard(token: string, id: string) {
    return request<BillingDetails>('/api/billing/cards', { method: 'PUT', token, body: { id }, blocking: true });
  },
  /** Take a card off the account → the details anew. */
  removeCard(token: string, id: string) {
    return request<BillingDetails>(`/api/billing/cards?id=${encodeURIComponent(id)}`, { method: 'DELETE', token, blocking: true });
  },
  /** The billing address, on the Stripe customer and its cards → the details anew (the window shows its own spinner). */
  setAddress(token: string, body: { name: string | null; address: Omit<BillingAddress, 'name'> }) {
    return request<BillingDetails>('/api/billing/address', { method: 'PUT', token, body, blocking: true });
  },
};

// ---------------------------------------------------------------------------
// Mail (backend `mail/`): the parent's switches, and the owner's outbox
// ---------------------------------------------------------------------------

/** The cabinet's «Розсилка»: `GET|PUT /api/mail/subscriptions`. */
export interface MailSwitches {
  /** Masked (`m•••@gmail.com`) when the page was opened by a letter's link. */
  email: string;
  digest: boolean;
  /** The evening letter about closed games a child keeps touching. */
  lockedGames: boolean;
  /** News: new games, themed planets. */
  marketing: boolean;
  /** Tips for parents and special offers — a switch of their own since 2026-11-25. */
  offers: boolean;
  timeZone: string | null;
  /** A new family that has not said yet whether it wants tips and offers. */
  askOffers: boolean;
  /** The family's country needs no consent first: it is told of the letters and may leave them. */
  offersByDefault: boolean;
}

/** Who asks for the switches: a session, or the token of a letter's «unsubscribe» link. */
export type MailAsker = { token: string } | { link: string };

const mailPath = (asker: MailAsker) => '/api/mail/subscriptions' + ('link' in asker ? `?t=${encodeURIComponent(asker.link)}` : '');

export const mailApi = {
  read(asker: MailAsker) {
    return request<MailSwitches>(mailPath(asker), { token: 'token' in asker ? asker.token : null });
  },
  save(asker: MailAsker, change: Partial<Pick<MailSwitches, 'digest' | 'marketing' | 'offers' | 'lockedGames'>>) {
    return request<MailSwitches>(mailPath(asker), { method: 'PUT', body: change, token: 'token' in asker ? asker.token : null });
  },
  /** An address that is no account (an invited family) stops our letters: `?e=&s=` of the letter's link. */
  stop(address: string, signature: string) {
    return request<{ stopped: boolean }>(`/api/mail/unsubscribe?e=${encodeURIComponent(address)}&s=${encodeURIComponent(signature)}`, { method: 'POST', body: {} });
  },
  /** What the family answered to a letter's question before; null — nothing. */
  answered(link: string, letter: AskingLetter) {
    return request<{ given: { answer: MailAnswer; comment: string | null } | null }>(`/api/mail/answer?t=${encodeURIComponent(link)}&letter=${letter}`, {});
  },
  answer(link: string, letter: AskingLetter, answer: MailAnswer, comment: string) {
    return request<{ ok: boolean }>(`/api/mail/answer?t=${encodeURIComponent(link)}`, { method: 'POST', body: { letter, answer, comment } });
  },
  /** The browser's time zone, told once a session (the digest comes on Friday evening where the parent is). */
  tellTimeZone(token: string, timeZone: string) {
    return request<{ timeZone: string | null }>('/api/mail/subscriptions', { method: 'PUT', body: { timeZone }, token });
  },
};

export type MailKind =
  | 'digest' | 'engagement_0' | 'engagement_1' | 'engagement_3' | 'engagement_7' | 'engagement_14' | 'locked_games'
  | 'demo' | 'offers' | 'marketing' | 'referral'
  | 'withdrawal' | 'inactive' | 'notice' | 'preview' | 'feedback' | 'reply' | 'invoice' | 'billing' | 'answer' | 'inbound';
export type MailStatus = 'pending' | 'sent' | 'failed' | 'skipped' | 'received';

export interface AdminMailLetter {
  id: number;
  kind: MailKind;
  parentId: number | null;
  to: string;
  lang: string;
  subject: string;
  status: MailStatus;
  attempts: number;
  error: string | null;
  createdAt: string;
  dueAt: string;
  sentAt: string | null;
}

export interface AdminMailOverview {
  /** This server sends by the clock (`MAIL_SENDING=on`). */
  sending: boolean;
  /** Who letters to families come from (`MAIL_FROM`). */
  from: string;
  /** Resend Inbound is connected (`RESEND_INBOUND_SECRET`). */
  receiving: boolean;
  dailyLimit: number;
  counts: Record<MailStatus, number>;
  letters: AdminMailLetter[];
}

/** A letter of the journal, as «Листування» lists it. */
export interface MailRow {
  id: number;
  address: string;
  parentId: number | null;
  direction: 'in' | 'out';
  kind: MailKind;
  subject: string;
  status: MailStatus;
  error: string | null;
  readAt: string | null;
  createdAt: string;
}

export interface MailLogFilter {
  kinds: string;
  from: string;
  to: string;
  who: string;
  page: number;
}

export interface MailLogPage {
  rows: MailRow[];
  total: number;
  page: number;
  pageSize: number;
  unread: number;
}

export type MailingId = 'digest' | 'engagement' | 'news';
export type MailBlock = 'off' | 'disabled' | 'stopped' | 'opted_out' | 'no_consent' | 'paid_plan' | 'no_report' | 'failed' | 'done';

export interface Mailing {
  id: MailingId;
  subscribed: number;
  total: number;
  enabled: boolean;
  /** No letters of it yet. */
  soon: boolean;
}

export interface MailingPage {
  rows: { parentId: number; email: string; lang: string; plan: string | null; block: MailBlock | null; existing: boolean; lastAt: string | null }[];
  total: number;
  page: number;
  pageSize: number;
}

export type EngagementStep = 'day_0' | 'day_1' | 'day_3' | 'day_7' | 'day_14';
/** A letter's template as Resend keeps it (`GET /api/admin/mail-templates`); kind and language come from its alias. */
export interface MailTemplate {
  id: string;
  name: string | null;
  alias: string | null;
  kind: string | null;
  lang: string | null;
  status: string | null;
  updatedAt: string | null;
  publishedAt: string | null;
}
export interface MailTemplateDetail extends MailTemplate {
  subject: string | null;
  html: string | null;
  text: string | null;
  variables: string[];
}
export type EngagementAction = 'start' | 'stop' | 'resume' | 'send';

/** An account's letters and the engagement programme's state. */
export interface Timeline {
  programme: boolean;
  timeZone: string;
  /** `basis`: `signup` — «don't want letters» left unticked at the sign-up; `answer` — the parents' own «yes» later. */
  consent: { at: string | null; basis: 'signup' | 'answer' | null; existing: boolean; needed: boolean };
  startedAt: string | null;
  stoppedAt: string | null;
  letters: { id: number; kind: MailKind; step: EngagementStep | null; subject: string; status: MailStatus; error: string | null; createdAt: string }[];
  planned: { step: EngagementStep; at: string }[];
  block: MailBlock | null;
  codes: { period: 'month' | 'year'; code: string; until: string | null; active: boolean }[];
  /** The family's contact in Brevo: its page, the last refusal, the letters Brevo sent; null — Brevo is off. */
  brevo?: BrevoContact | null;
}

/** What Brevo's statistics say became of a letter: the furthest it got, or what stopped it. */
export type BrevoState =
  | 'requests' | 'deferred' | 'delivered' | 'opened' | 'clicks'
  | 'softBounces' | 'hardBounces' | 'blocked' | 'spam' | 'invalid' | 'unsubscribed' | 'error';

export interface BrevoContact {
  contact: string | null;
  failure: { error: string; at: string } | null;
  history: { subject: string | null; at: string; state: BrevoState; error: string | null }[];
}

/** The programme for everyone: on or off, and whether its letters offer discounts in the EU. */
export interface EngagementProgramme {
  enabled: boolean;
  since: string | null;
  euDiscounts: boolean;
}

/** The letters that ask a question, and its answers. */
export const MAIL_ANSWERS = {
  day_3: ['no_time', 'no_sign_in', 'no_game', 'not_now', 'other'],
  day_14: ['free_enough', 'too_expensive', 'still_looking', 'missing'],
} as const;
export type AskingLetter = keyof typeof MAIL_ANSWERS;
export type MailAnswer = (typeof MAIL_ANSWERS)[AskingLetter][number];

export interface MailAnswersPage {
  letters: { letter: AskingLetter; sent: number; answered: number; counts: Partial<Record<MailAnswer, number>> }[];
  countries: string[];
  rows: { parentId: number; email: string; lang: string; country: string | null; letter: AskingLetter; answer: MailAnswer; comment: string | null; at: string }[];
  total: number;
  page: number;
  pageSize: number;
}

export interface MailAnswersFilter {
  letter: string;
  lang: string;
  country: string;
  from: string;
  to: string;
  page: number;
}

export interface MailLetter {
  id: number;
  direction: 'in' | 'out';
  kind: MailKind;
  ours: string | null;
  subject: string;
  text: string | null;
  html: string | null;
  attachments: { filename: string; contentType?: string; size?: number }[] | null;
  status: MailStatus;
  error: string | null;
  readAt: string | null;
  createdAt: string;
}

export type NoticeKind = 'terms' | 'price' | 'privacy';
type NoticeTexts = Record<'uk' | 'en' | 'pl', string>;

/** A change told to the families, as the owner sees it; `sentAt` null — a draft. */
export interface Notice {
  id: string;
  kind: NoticeKind;
  plan: 'basic' | 'family' | null;
  effective: string;
  text: NoticeTexts;
  preview: NoticeTexts;
  createdAt: string;
  sentAt: string | null;
  total: number;
  out: number;
  failed: number;
  read: number;
}

export interface NoticeRow {
  parentId: number;
  letter: number | null;
  address: string | null;
  status: MailStatus | null;
  error: string | null;
  sentAt: string | null;
  readAt: string | null;
}

/** A change the cabinet's bar tells of. */
export interface FamilyNotice {
  id: string;
  subject: string;
  text: string;
  right: string;
  url: string;
}

export type InactiveStatus = 'warn' | 'queued' | 'warned' | 'delete' | 'undelivered';

export interface InactiveAccounts {
  enabled: boolean;
  since: string | null;
  /** `kept` — not on the free plan (or the plan was not read): never deleted. */
  rows: { parentId: number; address: string; status: InactiveStatus; lastAt: string; sentAt: string | null; dueAt: string | null; kept: boolean }[];
}

/** Changes of the terms, prices and the policy told to the families, and the accounts nobody opens. */
export const noticesApi = {
  unread(token: string) {
    return request<{ notices: FamilyNotice[] }>('/api/notices', { token });
  },
  read(token: string, id: string) {
    return request<{ ok: true }>('/api/notices', { method: 'POST', token, body: { id } });
  },
  list(adminKey: string) {
    return request<{ notices: Notice[] }>('/api/admin/notices', { adminKey });
  },
  told(adminKey: string, id: string) {
    return request<{ rows: NoticeRow[] }>(`/api/admin/notices?id=${encodeURIComponent(id)}`, { adminKey });
  },
  create(adminKey: string, draft: { kind: NoticeKind; plan?: 'basic' | 'family'; effective: string; text: NoticeTexts }) {
    return request<Notice>('/api/admin/notices', { method: 'POST', adminKey, body: draft });
  },
  send(adminKey: string, id: string) {
    return request<Notice>('/api/admin/notices', { method: 'PUT', adminKey, body: { id } });
  },
  drop(adminKey: string, id: string) {
    return request<{ ok: true }>(`/api/admin/notices?id=${encodeURIComponent(id)}`, { method: 'DELETE', adminKey });
  },
  inactive(adminKey: string) {
    return request<InactiveAccounts>('/api/admin/inactive', { adminKey });
  },
  setInactive(adminKey: string, enabled: boolean) {
    return request<InactiveAccounts>('/api/admin/inactive', { method: 'PUT', adminKey, body: { enabled } });
  },
  warnAgain(adminKey: string, parentId: number) {
    return request<InactiveAccounts>('/api/admin/inactive', { method: 'POST', adminKey, body: { parentId } });
  },
};

export const adminMailApi = {
  /** Every template Resend keeps — read from Resend each time, no copy of ours. */
  templates(adminKey: string) {
    return request<{ templates: MailTemplate[] }>('/api/admin/mail-templates', { adminKey });
  },
  template(adminKey: string, id: string) {
    return request<MailTemplateDetail>(`/api/admin/mail-templates?id=${encodeURIComponent(id)}`, { adminKey });
  },
  overview(adminKey: string) {
    return request<AdminMailOverview>('/api/admin/mail', { adminKey });
  },
  /** How many received letters are unread — the side panel's badge. */
  threads(adminKey: string) {
    return request<{ unread: number }>('/api/admin/mail?part=threads', { adminKey });
  },
  log(adminKey: string, filter: MailLogFilter) {
    const query = new URLSearchParams({ part: 'log', ...filter, page: String(filter.page) });
    return request<MailLogPage>(`/api/admin/mail?${query}`, { adminKey });
  },
  mailings(adminKey: string) {
    return request<{ mailings: Mailing[] }>('/api/admin/mailings', { adminKey });
  },
  mailing(adminKey: string, id: MailingId, filter: { who: string; subscribed: string; page: number }) {
    const query = new URLSearchParams({ id, who: filter.who, page: String(filter.page) });
    if (filter.subscribed) query.set('subscribed', filter.subscribed);
    return request<MailingPage>(`/api/admin/mailings?${query}`, { adminKey });
  },
  engagement(adminKey: string) {
    return request<EngagementProgramme>('/api/admin/engagement', { adminKey });
  },
  setEngagement(adminKey: string, change: { enabled?: boolean; euDiscounts?: boolean }) {
    return request<EngagementProgramme>('/api/admin/engagement', { method: 'PUT', adminKey, body: change });
  },
  /** What families answered to the questions of the letters. */
  answers(adminKey: string, filter: MailAnswersFilter) {
    const query = new URLSearchParams({ page: String(filter.page) });
    for (const name of ['letter', 'lang', 'country', 'from', 'to'] as const) if (filter[name]) query.set(name, filter[name]);
    return request<MailAnswersPage>(`/api/admin/mail-answers?${query}`, { adminKey });
  },
  timeline(adminKey: string, parentId: number) {
    return request<Timeline>(`/api/admin/engagement?parentId=${parentId}`, { adminKey });
  },
  engage(adminKey: string, parentId: number, action: EngagementAction, step?: EngagementStep) {
    return request<Timeline>('/api/admin/engagement', { method: 'POST', adminKey, body: step ? { parentId, action, step } : { parentId, action } });
  },
  conversation(adminKey: string, address: string) {
    return request<{ conversation: MailLetter[] }>(`/api/admin/mail?address=${encodeURIComponent(address)}`, { adminKey });
  },
  answer(adminKey: string, address: string, subject: string, text: string) {
    return request<{ queued: boolean }>('/api/admin/mail', { method: 'POST', adminKey, body: { action: 'answer', address, subject, text } });
  },
  markRead(adminKey: string, address: string) {
    return request<{ queued: boolean }>('/api/admin/mail', { method: 'POST', adminKey, body: { action: 'read', address } });
  },
  preview(adminKey: string, parentId: number) {
    return request<{ queued: boolean }>('/api/admin/mail', { method: 'POST', adminKey, body: { action: 'preview', parentId } });
  },
  retry(adminKey: string, id: number) {
    return request<{ queued: boolean }>('/api/admin/mail', { method: 'POST', adminKey, body: { action: 'retry', id } });
  },
};

// ---------------------------------------------------------------------------
// Promo codes — promotion codes of Stripe, made there alone (backend `promo/` only checks and takes them)
// ---------------------------------------------------------------------------

export type PromoReward = 'lifetime_free' | 'zero_price_checkout' | 'percent_discount' | 'extended_trial';
export const promoApi = {
  /** Can this code be taken now (the sign-in page's banner)? */
  check(code: string) {
    return request<{ code: string | null; valid: boolean; reward: PromoReward | null }>(`/api/promo?code=${encodeURIComponent(code)}`);
  },
  /** A parent takes a code typed in the cabinet; `promo` null — it could not be taken. */
  take(token: string, code: string) {
    return request<{ promo: PromoReward | null }>('/api/promo', { method: 'POST', token, body: { code }, blocking: true });
  },
};

// ---------------------------------------------------------------------------
// «Подарунки друзів» (backend `referral/`)
// ---------------------------------------------------------------------------

export type ReferralChannel = 'sms_native' | 'copy_link' | 'messenger_share' | 'qr';
export type ReferralStatus = 'sent' | 'clicked' | 'completed' | 'claimed' | 'expired';

/** A gift that is not locked: an invitation on its way, ready to open, or standing on the planet. */
export interface GiftView {
  planet: number;
  slot: 1 | 2 | 3;
  state: 'invite_sent' | 'ready' | 'placed';
  recipientName: string | null;
}

export interface AdminReferral {
  id: number;
  createdAt: string;
  expiredAt: string | null;
  inviterParentId: number;
  inviterEmail: string | null;
  childName: string | null;
  childNickname: string | null;
  planet: number;
  slot: number;
  rewardType: string;
  /** `email` — an invitation made before 2026-12-02. */
  channel: ReferralChannel | 'email';
  recipientName: string | null;
  recipientEmail: string | null;
  locale: string;
  status: ReferralStatus;
  invitedEmail: string | null;
  invitedAt: string | null;
  completedAt: string | null;
  claimedAt: string | null;
}

export const referralApi = {
  gifts(token: string, childId: string) {
    return request<{ gifts: GiftView[] }>(`/api/v1/play/referrals?childId=${encodeURIComponent(childId)}`, { token });
  },
  send(token: string, body: { childId: string; planet: number; slot: number; channel: ReferralChannel; recipientName?: string; lang: string }) {
    return request<{ token: string; url: string }>('/api/v1/play/referrals/send', { method: 'POST', token, body });
  },
  claim(token: string, childId: string, planet: number, slot: number) {
    return request<{ gifts: GiftView[] }>('/api/v1/play/referrals/claim', { method: 'POST', token, body: { childId, planet, slot } });
  },
  /** What an invitation link says — for the sign-in page's banner. */
  invite(ref: string) {
    return request<{ valid: boolean; expired: boolean; childName: string | null }>(`/api/referrals/invite?ref=${encodeURIComponent(ref)}`);
  },
  admin(adminKey: string) {
    return request<{ counts: Record<'total' | ReferralStatus | 'conversion', number>; referrals: AdminReferral[] }>('/api/admin/referrals', { adminKey });
  },
};
