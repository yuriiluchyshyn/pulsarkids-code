import { AVATAR_PREFIX } from '@/core/child/avatars';
import { create } from 'zustand';
import type { ThemeId } from '@/core/theme/theme.types';
import { THEMES } from '@/core/theme/themes';
import {
  DEFAULT_VOICE_STATE,
  type VoiceChannel,
  type VoiceChannelState,
} from '@/core/audio/voiceChannels';
import { CHECKPOINTS_KEY, bestKey, clampStep, doneKey, pathKey, reachedStep, subSteps } from '@/core/child/progress/path';
import { moduleRegistry } from '@/core/game/kernel/ModuleRegistry';
import { isFreePlay, isJournal } from '@/core/game/kernel/gameConfig';
import { pathStepOfContent } from '@/core/game/engine/recall';
import { playsKey } from '@/core/child/progress/plays';
import { refillIfRested } from '@/core/child/time/refill';
import {
  KEY_CREDIT_KEY,
  KEY_RULES_KEY,
  KEY_RULES_VERSION,
  RESIDENTS_SEEDED_KEY,
  balanceOf,
  keyCredit,
  keysEarned,
  isResidentKey,
  isRetiredWorldKey,
  itemCost,
  lossKey,
  ownedKey,
  folkWanted,
  residentAtKey,
  residentAtValue,
  residentCount,
  residentKey,
  residentKindOf,
  residentOfLevel,
  residentsOfGame,
  sellPrice,
  stationCost,
  stationKey,
  type ResidentKind,
} from '@/core/child/world/world';
import { systemOf } from '@/core/child/world/system';
import { gamesProgress, keysOf } from '@/core/child/world/games';
import { DEFAULT_CURRENCY, isCurrency, type CurrencyId } from '@/core/game/content/currency';
import { tApp } from '@/core/translator/app';
import { DEFAULT_LANG, isLang, type LangCode } from '@/core/language';
import { uid } from '@/core/utils/random';
import { journalKey, sanitizeJournals, withEntry, withoutEntry } from '@/core/game/journal/journal';
import type { JournalEntry, Journals } from '@/core/game/journal/types';
// Note: no DEFAULT_THEME_ID import — a child's theme is `null` until chosen;
// useActiveTheme resolves null → the neutral galaxy skin.

/**
 * Rate at which the companion rolls back during inactivity (PRD §4.1). The
 * actual timings live in `components/game/useIdleRollback.ts`.
 */
export type CompanionSpeed = 'off' | 'verySlow' | 'slow' | 'medium' | 'fast';

/** Prefix of the "this tip has been read" keys kept in `treasures`. */
export const TIP_PREFIX = 'tip:';
/**
 * The parent turned the interface tips on (`treasures`, so it syncs with no schema change). Without it no first-run
 * tip is shown — they are off by default for every child (CR v5.6 §7); the help after mistakes is not a tip.
 */
export const TIPS_ON = 'tips:on';
/**
 * A parent allowed the child's microphone (`treasures`, synced with the save). Without it no game records the child's
 * voice: «Читайко» asks the child to go to a parent instead. The child's voice is personal data (GDPR-K, COPPA) — only a
 * parent may allow it, in the cabinet's «Доступність».
 */
export const MIC_ON = 'mic:on';

/** Winning celebration styles (PRD §4.1 — 5 режимів святкування). */
export type CelebrationStyle =
  | 'balloons'
  | 'balls'
  | 'stars'
  | 'fireworks'
  | 'candy';

export type Gender = 'girl' | 'boy';

/** A resident who came to the child's world with a finished level. */
export interface Arrival {
  planet: number;
  kind: ResidentKind;
  big: boolean;
  /** Which face of the planet's folk came: the n-th resident there (`planetFolk`, from 1). */
  order: number;
}

/** Child profile (PRD §10 / Tech Spec v2.1 §6.1). Age is derived from the birth month/year. */
export interface ChildProfile {
  name: string;
  /** Unique low-text handle shown in the child drawer (`^[a-z0-9_]{3,12}$`). */
  nickname: string;
  /** A NEW 4-digit PIN (one of 3 digits set before still opens its child), as the parent types it (`''` — none typed: the kept one stays). The server never sends a PIN. */
  pin: string;
  /** The profile has a PIN. */
  hasPin: boolean;
  /** The parent takes the PIN off with the next save. */
  clearPin: boolean;
  /** Optional login email the parent assigns to the child (`''` = none). */
  email: string;
  /** Login password set by the parent — the child signs in with nick/email + this. */
  password: string;
  birthYear: number;
  /** 1–12. */
  birthMonth: number;
  gender: Gender;
}

/**
 * A parent-configured reward earned when the artifact basket reaches a total
 * amount (PRD §7.1). Artifacts from ANY adventure count toward it. Per child.
 */
export interface Milestone {
  id: string;
  /** Total collected artifacts required to earn this reward. */
  amount: number;
  reward: string;
}

/**
 * Game completion mode (Tech Spec v2.1 §US-3 / FR-GAME-02/03).
 * - `dynamic_task_extension`: a transport roll-back (idle / blind guessing)
 *   adds +1 task to the queue. The level only completes once the queue is
 *   cleared AND the companion reaches the finish. This is the DEFAULT.
 * - `fixed_strict`: the level ends strictly after `minTasksPerLevel` tasks,
 *   regardless of roll-backs (gentler, for 3–4-year-olds).
 */
export type GameMode = 'dynamic_task_extension' | 'fixed_strict';

/** Allowed baseline task counts per level (Tech Spec v2.1 FR-GAME-04). */
export type MinTasks = 5 | 8 | 10 | 15 | 20;

/** Anti-guessing answer grid size — 9 (3×3, default) or 6 (3×2). */
export type ChoicesGridSize = 6 | 9;

/**
 * Non-aggressive screen-time limits (Tech Spec v2.1 FR-TIME-01). All values are
 * parent-configured minutes. The child never sees a countdown — only a themed
 * "fuel" gauge driven by `sessionDurationMinutes`.
 */
export interface TimeControl {
  /** Length of a single uninterrupted play session before the fuel runs out. */
  sessionDurationMinutes: number;
  /** Rest interval before the transport can be "refuelled" (play resumes). */
  cooldownMinutes: number;
  /** Hard ceiling of total play minutes per calendar day. */
  maxDailyMinutes: number;
}

export interface Settings {
  soundOn: boolean;
  voiceOn: boolean;
  voice: VoiceChannelState;
  showText: boolean;
  companionSpeed: CompanionSpeed;
  celebration: CelebrationStyle;
  /**
   * @deprecated Levels are always dynamic now (a missed task comes back once);
   * the parent no longer chooses. Kept so existing saves keep their shape.
   */
  gameMode: GameMode;
  /**
   * @deprecated PRD v4.0 §2.3 removed the manual task-count setting: a level's
   * length now comes from the game config (5–8, shrinking to the unique tasks
   * available). Kept only so existing saves keep their shape.
   */
  minTasksPerLevel: MinTasks;
  /**
   * Show the tap-to-hear speaker buttons next to text tasks and answers
   * (PRD v4.0 §2.4). Parents switch it off to encourage independent reading.
   */
  ttsButtons: boolean;
  /** Anti-guessing grid size (9 = 3×3, default). */
  choicesGridSize: ChoicesGridSize;
  /** The money the shop game counts in — in effect only once the parent has chosen it (`effectiveCurrency`). */
  currency: CurrencyId;
  /**
   * The parent picked the money themselves. Until then it follows the language
   * of the game; from then on a change of language leaves it alone.
   */
  currencyChosen: boolean;
  /**
   * The child's country (ISO alpha-2, lower case), chosen by the parent in the cabinet; `null` — the parent's
   * (`parentCountry`, where the account signed up from). Games make the child's own waters, rivers… come sooner.
   */
  country: string | null;
  /**
   * The language of the child's game — its texts. `null` — not chosen: the
   * language offered to this device is used (`core/translator`).
   */
  gameLang: LangCode | null;
  /** The language the voice speaks to the child. `null` — the same as the game's. */
  voiceLang: LangCode | null;
  /** Games the parent has put away for this child: `${moduleId}:${subId}`. */
  hiddenGames: string[];
  /** Non-aggressive screen-time / fuel limits. */
  timeControl: TimeControl;
}

/**
 * Runtime screen-time bookkeeping — persisted so a page reload can't reset the
 * timer or dodge a cooldown. Kept separate from the parent-set `TimeControl`.
 */
export interface ScreenTimeState {
  /** `YYYY-MM-DD` the `minutesUsedToday` counter applies to (auto-resets). */
  dayKey: string;
  minutesUsedToday: number;
  /**
   * Epoch ms the CURRENT running play segment started, or null while paused
   * (child left the game screen / tab hidden). Time is only ever counted while
   * this is non-null — never while the browser merely sits open.
   */
  sessionStartedAt: number | null;
  /**
   * Active play time already banked in THIS session from earlier segments
   * (before the current pause/resume). Total session time = this + the live
   * running segment. Reset to 0 when a session ends (cooldown) or is topped up.
   */
  sessionElapsedMs: number;
  /** Epoch ms until which play is locked (resting), or null when ready. */
  cooldownUntil: number | null;
  /** Epoch ms the last session ended (parent insight). */
  lastSessionEndedAt: number | null;
  /**
   * Epoch ms (this device's clock) the child stopped playing with part of the
   * tank still used — what the time away is measured from while it gives the
   * tank back (`refillIfRested`). Null while playing or when nothing is owed.
   */
  restFromAt: number | null;
}

/**
 * Everything that belongs to ONE child. A parent account holds several of
 * these; each child has their own theme, progress, artifacts and settings.
 */
export interface ChildState {
  id: string;
  profile: ChildProfile;
  /** Chosen theme, or `null` until the child picks one (→ neutral galaxy). */
  themeId: ThemeId | null;
  artifacts: number;
  tasksCompleted: number;
  hintsSurfaced: number;
  /** Current path step per `${moduleId}:${subId}` (1-based). */
  progress: Record<string, number>;
  /** Collected treasure ids (`${themeId}:${treasureId}`) found in path chests. */
  treasures: string[];
  milestones: Milestone[];
  settings: Settings;
  screenTime: ScreenTimeState;
  /** What the child noted in the journal games, by game and day (`core/game/journal`). */
  journals: Journals;
}

/**
 * The flattened view of the ACTIVE child, mirrored onto the top-level store so
 * the whole app can keep reading `s.artifacts`, `s.settings`, … unchanged while
 * multiple children live underneath in `children[]`.
 */
export interface ActiveChildView {
  profile: ChildProfile;
  themeId: ThemeId | null;
  artifacts: number;
  tasksCompleted: number;
  hintsSurfaced: number;
  progress: Record<string, number>;
  treasures: string[];
  milestones: Milestone[];
  settings: Settings;
  screenTime: ScreenTimeState;
  journals: Journals;
}

/**
 * The fields that make up a save (persisted to the server). The active child's
 * mirror is NOT persisted — it is derived from `children`/`activeChildId`.
 */
export interface PersistableState {
  children: ChildState[];
  /** Which child is currently playing (null → the child-select gate shows). */
  activeChildId: string | null;
  /** The language of the parents' cabinet. `null` — not chosen: the one offered to this device. */
  parentLang: LangCode | null;
  /** The family's country: where the account signed up from (`GeoIp`) until the parent sets it in the account's settings; `null` — unknown. */
  parentCountry?: string | null;
  /** The parent ticked «never show again» in the first child's wizard — the account's own setting, kept by the server (`PUT /api/state/prefs`). */
  childWizardOff?: boolean;
  /** The parent ticked «never show these offers again» in the window of plans — kept by the server like `childWizardOff`. */
  planOfferOff?: boolean;
  /** How many times the parent has signed in (the server's count; read only) — the cabinet's own windows wait for the second. */
  logins?: number;
  /** False only for a demo account whose address is not confirmed yet (the server's word; read only): «Демо-режим». */
  confirmed?: boolean;
  /** A demo's first week: until when every game is open (ISO; the server's word, read only); null — the free plan's games. */
  demoFullGamesUntil?: string | null;
}

export interface GameState extends ActiveChildView, PersistableState {
  // ---- active-child actions (operate on the currently selected child) ----
  setProfile: (patch: Partial<ChildProfile>) => void;
  /** The server has this save: the PINs typed in it are no longer kept here. */
  pinsSaved: (sent: PersistableState) => void;
  setTheme: (id: ThemeId) => void;
  awardArtifacts: (amount: number) => void;
  /** Add a treasure (by fully-qualified id) to the collection, deduped. */
  collectTreasure: (treasureKey: string) => void;
  /**
   * Exchange artifacts for an item of the child's world. The lifetime total
   * (`artifacts`) is kept; the purchase is remembered and everything on screen
   * — counters and family goals alike — shows the balance "earned − spent"
   * (`useBalance`). So a purchase really does set the goals back.
   * Returns false when it cannot be afforded or is already owned.
   */
  buyWorldItem: (id: string, planet?: number) => boolean;
  /**
   * Sell a built item back. Only `sellPrice` returns to the purse — the
   * difference is remembered as a loss. Returns what was refunded (0 = not owned).
   */
  sellWorldItem: (id: string, planet?: number) => number;
  /**
   * Exchange keys of knowledge for a station on `planet`. Returns false when
   * there are too few keys or the station is already open.
   */
  openStation: (id: string, planet?: number) => boolean;
  /**
   * The child closed an onboarding tip — never show it again. Remembered as a
   * `tip:<id>` key inside `treasures` (like world purchases), so it syncs to
   * the account and a parent can reset it from their cabinet.
   */
  markTipSeen: (tipId: string) => void;
  /** Parent: show every onboarding tip to the active child again. */
  resetTips: () => void;
  /** Parent: show the interface tips to the active child (from the start again) or keep them away. */
  setInterfaceTips: (on: boolean) => void;
  /** Parent: allow the active child's microphone (the reading games) or take it back. */
  setMicAllowed: (on: boolean) => void;
  /** The child chose who they are in the game (`core/child/avatars.ts`). */
  setAvatar: (id: string) => void;
  recordTaskComplete: (opts: { hintUsed: boolean }) => void;
  advanceStep: (moduleId: string, subCategoryId: string, playedStep: number, maxSteps: number) => void;
  /**
   * Count a finished level of a game (feeds the world the child builds). When
   * the level's step carries a resident (`residentOfLevel` — about one step in
   * seven, shown on the path) and is passed for the first time, the resident
   * moves to the planet the child is on: its kind follows the game's galaxy,
   * and from step `GROWN_FROM_STEP` it is a grown one. Call it BEFORE
   * `advanceStep`: it tells a first pass by the frontier. Returns who came.
   */
  recordLevelComplete: (moduleId: string, subCategoryId: string, playedStep: number, maxSteps: number, free: boolean) => Arrival | null;
  /**
   * A day of a journal game noted — or noted again, which replaces it. The day's first
   * entry brings `reward` artifacts — and no keys of knowledge: an observation is not a
   * game played. Returns whether it was the day's first.
   */
  saveJournalEntry: (moduleId: string, subCategoryId: string, day: string, entry: JournalEntry, reward: number) => boolean;
  /**
   * A day of a journal game taken out. The `reward` its first entry brought goes back
   * (as far as the child still has it), or deleting and noting the day again would mint artifacts.
   */
  deleteJournalEntry: (moduleId: string, subCategoryId: string, day: string, reward: number) => void;
  /** How well a task with picture cues is known (`core/game/cues`), under its `cueKey`. */
  setCueCount: (key: string, count: number) => void;
  setStep: (moduleId: string, subCategoryId: string, step: number, maxSteps: number) => void;
  setMilestones: (milestones: Milestone[]) => void;
  updateSettings: (patch: Partial<Omit<Settings, 'voice' | 'timeControl'>>) => void;
  updateTimeControl: (patch: Partial<TimeControl>) => void;
  toggleVoice: (channel: VoiceChannel) => void;
  /** Parent: show or put away one game — or several at once (a whole language pack) — for the active child. */
  setGamesHidden: (keys: string[], hidden: boolean) => void;
  /**
   * Mirror the server's play-time numbers for a child (PRD v4.0 §2.2 — the
   * backend is the source of truth). `running` re-anchors the local clock that
   * animates the gauge between heartbeats.
   */
  applyServerScreenTime: (childId: string, view: ServerScreenTime, running: boolean) => void;
  /**
   * Take only the play time out of a freshly loaded save (`/api/state`), leaving
   * every other field — and any unsaved edit — as it is. The cabinet keeps its
   * numbers current this way while the child plays elsewhere.
   */
  syncScreenTimes: (children: unknown) => void;
  startPlaySession: () => void;
  /** Pause counting (bank the running segment) without ending the session. */
  pausePlaySession: () => void;
  enterCooldown: () => void;
  /**
   * Parent override: give the active child a fresh tank right now — lift any
   * rest cooldown, clear the running session and zero today's used minutes.
   */
  resetScreenTime: () => void;
  resetProgress: () => void;

  // ---- account-level actions (manage the set of children) ----
  /** Create a child (max 5) and make it active. Returns the new id or null. */
  addChild: (input: AddChildInput) => string | null;
  /** Remove a child; if it was active, falls back to the first remaining one. */
  removeChild: (id: string) => void;
  /** Switch the active (playing / edited) child. */
  setActiveChild: (id: string) => void;
  /** The language of the parents' cabinet. */
  setParentLang: (lang: LangCode) => void;
  /** The family's country (ISO alpha-2, lower case), set in the account's settings; `null` — not set. */
  setParentCountry: (country: string | null) => void;
  /** The first child's wizard: «never show again» (the server is told by the wizard itself). */
  setChildWizardOff: (off: boolean) => void;
  setPlanOfferOff: (off: boolean) => void;

  /** Replace the save with server-loaded data layered over defaults. */
  hydrate: (data: Partial<PersistableState> | Record<string, unknown>) => void;
  /** Reset the entire account back to empty (used on logout / fresh login). */
  resetAll: () => void;
}

/** The play-time part of a `/api/v1/session/*` response. */
export interface ServerScreenTime {
  in_cooldown: boolean;
  cooldown_remaining_seconds: number;
  screen_time: {
    dayKey: string;
    minutesUsedToday: number;
    sessionElapsedMs: number;
    lastSessionEndedAt: number | null;
    /** How long the child has been away, ms (the server's clock only measures it). Absent on an older server. */
    restedMs?: number;
  };
}

export interface AddChildInput {
  /** The language the child's first goals are written in — the parent's. */
  lang?: LangCode;
  profile?: Partial<ChildProfile>;
  themeId?: ThemeId;
  settings?: Partial<Settings>;
}

const CURRENT_YEAR = new Date().getFullYear();

/** What a child with no name is called («Привіт, Друже!»). */
const NO_NAME = tApp(DEFAULT_LANG, 'child.defaultName');

const DEFAULT_PROFILE: ChildProfile = {
  name: NO_NAME,
  nickname: '',
  pin: '',
  hasPin: false,
  clearPin: false,
  email: '',
  password: '',
  birthYear: CURRENT_YEAR - 5,
  birthMonth: 6,
  gender: 'girl',
};

const DEFAULT_TIME_CONTROL: TimeControl = {
  sessionDurationMinutes: 15,
  cooldownMinutes: 45,
  maxDailyMinutes: 60,
};

const DEFAULT_SETTINGS: Settings = {
  soundOn: true,
  voiceOn: true,
  voice: { ...DEFAULT_VOICE_STATE },
  showText: true,
  companionSpeed: 'medium',
  celebration: 'balloons',
  gameMode: 'dynamic_task_extension',
  minTasksPerLevel: 10,
  choicesGridSize: 9,
  ttsButtons: true,
  currency: DEFAULT_CURRENCY,
  currencyChosen: false,
  country: null,
  gameLang: null,
  voiceLang: null,
  hiddenGames: [],
  timeControl: { ...DEFAULT_TIME_CONTROL },
};

/** The goals a new child starts with — the parent rewrites them; `lang` is the parent's language. */
const defaultMilestones = (lang: LangCode): Milestone[] => [
  { id: 'm_cookie', amount: 30, reward: tApp(lang, 'goal.default.cookie') },
  { id: 'm_park', amount: 100, reward: tApp(lang, 'goal.default.park') },
  { id: 'm_trip', amount: 200, reward: tApp(lang, 'goal.default.trip') },
];

/**
 * Remember the active child's theme locally so the loading splash can show the
 * right spinner immediately on a cold reload — before the server save arrives.
 * A brand-new user (nothing stored) resolves to the neutral galaxy default.
 */
const LAST_THEME_KEY = 'wk-last-theme-v1';

function readLastTheme(): ThemeId | null {
  try {
    const v = typeof localStorage !== 'undefined' ? localStorage.getItem(LAST_THEME_KEY) : null;
    return migrateThemeId(v);
  } catch {
    return null;
  }
}

function writeLastTheme(id: ThemeId | null): void {
  try {
    if (typeof localStorage === 'undefined') return;
    if (id) localStorage.setItem(LAST_THEME_KEY, id);
    else localStorage.removeItem(LAST_THEME_KEY);
  } catch {
    /* ignore storage errors */
  }
}

/** `YYYY-MM-DD` key used to reset the daily screen-time counter at midnight. */
export function todayKey(d = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate(),
  ).padStart(2, '0')}`;
}

function createScreenTime(): ScreenTimeState {
  return {
    dayKey: todayKey(),
    minutesUsedToday: 0,
    sessionStartedAt: null,
    sessionElapsedMs: 0,
    cooldownUntil: null,
    lastSessionEndedAt: null,
    restFromAt: null,
  };
}

/** Normalise a profile as the parent types it (charset, PIN digits, age range). */
function sanitizeProfile(p: Partial<ChildProfile>): ChildProfile {
  const name = typeof p.name === 'string' ? p.name.trim() || NO_NAME : NO_NAME;
  const nickname =
    typeof p.nickname === 'string'
      ? p.nickname.toLowerCase().replace(/[^a-z0-9_]/g, '').slice(0, 12)
      : '';
  const pin = typeof p.pin === 'string' ? p.pin.replace(/\D/g, '').slice(0, 4) : '';
  const email = typeof p.email === 'string' ? p.email.trim().toLowerCase().slice(0, 120) : '';
  const password = typeof p.password === 'string' ? p.password.slice(0, 64) : '';
  const birthMonth = Math.min(12, Math.max(1, Math.round(p.birthMonth ?? 6)));
  const birthYear = Math.min(
    CURRENT_YEAR,
    Math.max(CURRENT_YEAR - 14, Math.round(p.birthYear ?? CURRENT_YEAR - 5)),
  );
  const gender: Gender = p.gender === 'boy' ? 'boy' : 'girl';
  return { name, nickname, pin, hasPin: p.hasPin === true, clearPin: p.clearPin === true && pin === '', email, password, birthYear, birthMonth, gender };
}

/** A fresh child with all defaults (plus any overrides from the parent form). */
function createChildState(input?: AddChildInput): ChildState {
  const settings = input?.settings ?? {};
  return {
    id: uid('child'),
    profile: sanitizeProfile({ ...DEFAULT_PROFILE, ...(input?.profile ?? {}) }),
    themeId: input?.themeId ?? null,
    artifacts: 0,
    tasksCompleted: 0,
    hintsSurfaced: 0,
    // A new child has no levels from before residents came with levels.
    progress: { [RESIDENTS_SEEDED_KEY]: 1, [KEY_RULES_KEY]: KEY_RULES_VERSION, [CHECKPOINTS_KEY]: 1 },
    treasures: [],
    milestones: defaultMilestones(input?.lang ?? DEFAULT_LANG),
    settings: {
      ...DEFAULT_SETTINGS,
      ...settings,
      voice: { ...DEFAULT_SETTINGS.voice, ...(settings.voice ?? {}) },
      timeControl: { ...DEFAULT_SETTINGS.timeControl, ...(settings.timeControl ?? {}) },
    },
    screenTime: createScreenTime(),
    journals: {},
  };
}

/**
 * Themes that are no more, and the one that took each one's place: «Космос»
 * (`space`) was the same night sky as «Галактика».
 */
const RETIRED_THEMES: Record<string, ThemeId> = { space: 'galaxy' };

/** A stored theme id as one that exists: a retired theme gives way to its heir, anything unknown to none. */
function migrateThemeId(raw: unknown): ThemeId | null {
  if (typeof raw !== 'string') return null;
  if (raw in THEMES) return raw as ThemeId;
  return RETIRED_THEMES[raw] ?? null;
}

/**
 * The treasures of a retired theme move to its heir: a chest find the heir
 * also has is the heir's; what the heir already has is dropped, and so is a
 * find the heir does not know. Purchases of the old theme worlds
 * (`world:…`, `worldloss:…`) are dropped too: the artifacts spent on them are
 * back in the purse (every planet has had its own things since 12 November 2026).
 */
function migrateTreasures(keys: string[]): string[] {
  const have = new Set(keys);
  const out: string[] = [];
  for (const key of keys) {
    // What was built in the old theme worlds went back to the purse when every planet got its own things.
    if (isRetiredWorldKey(key)) continue;
    let moved = key;
    for (const [old, heir] of Object.entries(RETIRED_THEMES)) {
      if (key.startsWith(`${old}:`)) {
        const id = key.slice(old.length + 1);
        moved = THEMES[heir].treasures.some((t) => t.id === id) ? `${heir}:${id}` : '';
      }
    }
    if (moved === key) out.push(key);
    else if (moved && !have.has(moved)) {
      have.add(moved);
      out.push(moved);
    }
  }
  return out;
}

/** Validate + fill a raw child object (from the server) over fresh defaults. */
/**
 * Games that moved to another galaxy, under their old key: the new key, and where on the new path a step of the
 * old one lands. «Котра година?» left Math for Logic on 27 October 2026 and grew from 16 steps to 50 — its 12 steps
 * of the ordinary clock are the new 1–20, its four of 24 hours the new 36–48.
 */
const MOVED_GAMES: Record<string, { to: string; step: (old: number) => number }> = {
  'math:clock': { to: 'logic:clock', step: (old) => (old <= 12 ? Math.ceil((old * 20) / 12) : Math.min(48, 36 + (old - 13) * 4)) },
  // 25 November 2026: the history of Ukraine and of Poland became one game of the child's own country each
  // (`docs/architecture/child-country-game-filtering.md`); two old paths into one keep the further of them.
  'history:ua_figures': { to: 'history:home_figures', step: (old) => Math.min(10, old) },
  'history:pl_figures': { to: 'history:home_figures', step: (old) => Math.min(10, Math.ceil((old * 10) / 13)) },
  'history:ua_inventions': { to: 'history:home_inventions', step: (old) => Math.min(8, Math.ceil((old * 8) / 10)) },
  'history:pl_inventions': { to: 'history:home_inventions', step: (old) => Math.min(8, Math.ceil((old * 8) / 10)) },
};

/**
 * Games whose content grew so much that a path walked to its end is open again (the world's people and inventions
 * took in those of Ukraine and Poland, 25 November 2026): their «walked» mark is let go with the move to checkpoints.
 */
const GROWN_GAMES = ['history:world_figures', 'history:inventions', 'history:home_figures', 'history:home_inventions'];

/** A child's progress with the keys of moved games renamed (steps, plays, a walked path); old picture cues are let go. */
function migrateProgress(progress: Record<string, number>, country?: string): Record<string, number> {
  const out: Record<string, number> = {};
  for (const [key, value] of Object.entries(progress)) {
    const [game, rest] = [key.split('#')[0], key.includes('#') ? key.slice(key.indexOf('#')) : ''];
    const moved = MOVED_GAMES[game];
    if (!moved) out[key] = Math.max(out[key] ?? 0, value);
    else if (rest === '' || rest === '#best') out[moved.to + rest] = Math.max(out[moved.to + rest] ?? 0, moved.step(value));
    else if (!rest.startsWith('#cue:')) out[moved.to + rest] = (out[moved.to + rest] ?? 0) + value;
  }
  return seedResidents(withCheckpoints(out, country), country);
}

/**
 * Every fifth level of a path became a checkpoint on 25 November 2026 (`docs/architecture/checkpoint-review-levels.md`):
 * the path of 200 learning steps is 250 levels now. A step saved before is a learning step; it moves to the level
 * that plays the same learning step (`pathStepOfContent`: 12 → 14), so nothing learned comes back as new and nothing
 * new is skipped. A walked path stays walked — its frontier is the new last level. Done once per save.
 */
function withCheckpoints(progress: Record<string, number>, country?: string): Record<string, number> {
  if (progress[CHECKPOINTS_KEY]) return progress;
  progress = { ...progress };
  for (const game of GROWN_GAMES) delete progress[`${game}#done`];
  const paths = new Map<string, number>();
  for (const module of moduleRegistry.getAll())
    for (const sub of module.subCategories) if (!isFreePlay(sub) && !isJournal(sub)) paths.set(pathKey(module.id, sub.id), subSteps(sub, country));
  const out: Record<string, number> = { ...progress, [CHECKPOINTS_KEY]: 1 };
  for (const [key, value] of Object.entries(progress)) {
    const game = key.split('#')[0];
    const steps = paths.get(game);
    if (steps === undefined || (key !== game && key !== `${game}#best`)) continue;
    const walked = (progress[`${game}#done`] ?? 0) > 0;
    out[key] = walked ? steps : Math.min(steps, pathStepOfContent(Math.max(1, Math.round(value))));
  }
  return out;
}

/**
 * Residents wait on the path now (about one step in seven). A child who played
 * before finds on the first planet the residents of every resident step they
 * had already passed, by the same rule (`residentsOfGame`). Done once; what an
 * earlier draft of this rule had put there is counted anew.
 */
function seedResidents(progress: Record<string, number>, country?: string): Record<string, number> {
  if (progress[RESIDENTS_SEEDED_KEY]) return progress;
  const out: Record<string, number> = { [RESIDENTS_SEEDED_KEY]: 1 };
  for (const [key, value] of Object.entries(progress)) if (!isResidentKey(key)) out[key] = value;
  for (const game of gamesProgress(progress, country)) {
    const kind = residentKindOf(game.id.split(':')[0]);
    for (const { big } of residentsOfGame(game)) {
      const home = residentKey(1, kind, big);
      out[home] = (out[home] ?? 0) + 1;
    }
  }
  return out;
}

/**
 * Keys spent on stations under older key rules are not owed back (`keyCredit` in
 * `world.ts`): what the opened stations cost beyond what the current rules count
 * is a credit, so the next key on a path is the child's at once.
 *
 * Topped up on EVERY load, never lowered — not once per version of the rules: a
 * credit computed once was lost whenever a save without it came back (an old tab
 * still open), or fell short when the count of keys moved again, and every new
 * key on a path quietly paid the debt off («the key on the path never came»).
 * Topping up only covers a debt, so a key earned since is never taken.
 */
function creditKeys(progress: Record<string, number>, treasures: readonly string[], country?: string): Record<string, number> {
  const { [KEY_CREDIT_KEY]: old = 0, ...rest } = progress;
  const credit = Math.max(Math.floor(old), keyCredit(keysEarned(gamesProgress(rest, country)), treasures));
  return { ...rest, [KEY_RULES_KEY]: KEY_RULES_VERSION, ...(credit > 0 ? { [KEY_CREDIT_KEY]: credit } : {}) };
}

function migrateChild(raw: Record<string, unknown>, parentCountry: string | null = null): ChildState {
  const base = createChildState();
  const r = raw as Partial<ChildState> & Record<string, unknown>;
  const settings = (r.settings ?? {}) as Partial<Settings>;
  const treasures =
    Array.isArray(r.treasures) && r.treasures.every((t) => typeof t === 'string') ? migrateTreasures(r.treasures as string[]) : [];
  // Paths whose length differs by country are the child's country's (`childCountryOf`).
  const country = childCountryOf({ settings: { ...base.settings, country: typeof settings.country === 'string' ? settings.country : null }, parentCountry });
  const progress = creditKeys(r.progress && typeof r.progress === 'object' ? migrateProgress(r.progress as Record<string, number>, country) : {}, treasures, country);
  return {
    id: typeof r.id === 'string' ? r.id : base.id,
    profile: sanitizeProfile({ ...base.profile, ...((r.profile as Partial<ChildProfile>) ?? {}) }),
    themeId: migrateThemeId(r.themeId),
    artifacts: typeof r.artifacts === 'number' ? r.artifacts : 0,
    tasksCompleted: typeof r.tasksCompleted === 'number' ? r.tasksCompleted : 0,
    hintsSurfaced: typeof r.hintsSurfaced === 'number' ? r.hintsSurfaced : 0,
    progress,
    treasures,
    milestones:
      Array.isArray(r.milestones) &&
      r.milestones.every((m) => m && typeof (m as Milestone).amount === 'number')
        ? (r.milestones as Milestone[])
        : base.milestones,
    settings: {
      ...base.settings,
      ...settings,
      currency: isCurrency(settings.currency) ? settings.currency : base.settings.currency,
      // A save from before this flag: money other than the default was somebody's choice.
      currencyChosen: typeof settings.currencyChosen === 'boolean' ? settings.currencyChosen : isCurrency(settings.currency) && settings.currency !== DEFAULT_CURRENCY,
      gameLang: isLang(settings.gameLang) ? settings.gameLang : null,
      voiceLang: isLang(settings.voiceLang) ? settings.voiceLang : null,
      hiddenGames: Array.isArray(settings.hiddenGames) ? settings.hiddenGames.filter((g): g is string => typeof g === 'string').map((g) => MOVED_GAMES[g]?.to ?? g) : [],
      voice: { ...base.settings.voice, ...(settings.voice ?? {}) },
      timeControl: { ...base.settings.timeControl, ...(settings.timeControl ?? {}) },
    },
    screenTime: migrateScreenTime(r.screenTime, base.screenTime),
    journals: sanitizeJournals(r.journals),
  };
}

/**
 * Load persisted screen-time, but never resume a "running" segment across a
 * reload — the time between closing and reopening the app is NOT play time.
 * Any previously running segment is collapsed to paused (banked time kept), so
 * counting only ever restarts when the child actually re-enters a game.
 */
function migrateScreenTime(raw: unknown, base: ScreenTimeState): ScreenTimeState {
  if (!raw || typeof raw !== 'object') return base;
  const { restedMs, ...saved } = raw as Partial<ScreenTimeState> & { restedMs?: unknown };
  const merged = { ...base, ...saved };
  return {
    ...merged,
    sessionElapsedMs: Math.max(0, merged.sessionElapsedMs ?? 0),
    // Treat a reload as a pause: drop the stale running segment.
    sessionStartedAt: null,
    // The server says how long the child has been away; the time away goes on from there.
    // A copy kept in memory (the cabinet puts the live screen time back after editing) has the moment itself.
    restFromAt:
      typeof restedMs === 'number' && Number.isFinite(restedMs)
        ? Date.now() - Math.max(0, restedMs)
        : typeof saved.restFromAt === 'number' && Number.isFinite(saved.restFromAt)
          ? saved.restFromAt
          : null,
  };
}

/** The active-child mirror derived from a child record. */
function viewOf(child: ChildState): ActiveChildView {
  return {
    profile: child.profile,
    themeId: child.themeId,
    artifacts: child.artifacts,
    tasksCompleted: child.tasksCompleted,
    hintsSurfaced: child.hintsSurfaced,
    progress: child.progress,
    treasures: child.treasures,
    milestones: child.milestones,
    settings: child.settings,
    screenTime: child.screenTime,
    journals: child.journals,
  };
}

/** Resolve the mirror for the active child (or safe defaults when none). */
function resolveView(children: ChildState[], activeChildId: string | null): ActiveChildView {
  const active = children.find((c) => c.id === activeChildId) ?? children[0];
  return viewOf(active ?? createChildState());
}

/** The active child record, if any. */
function activeChild(s: GameState): ChildState | undefined {
  return s.children.find((c) => c.id === s.activeChildId);
}

/** Write an updated child back into `children` and refresh the mirror. */
function commit(s: GameState, child: ChildState): Partial<GameState> {
  return {
    children: s.children.map((c) => (c.id === child.id ? child : c)),
    ...viewOf(child),
  };
}

/** Apply `fn` to the active child and commit; a no-op when no child is active. */
function patchActive(s: GameState, fn: (c: ChildState) => ChildState): Partial<GameState> {
  const c = activeChild(s);
  if (!c) return {};
  return commit(s, fn(c));
}

/** A brand-new account: no children yet (the parent adds the first one). */
function createInitialState(): PersistableState {
  return { children: [], activeChildId: null, parentLang: null, childWizardOff: false, planOfferOff: false, logins: 0 };
}

/**
 * Merge a (possibly partial / legacy) server payload into the multi-child
 * shape. Supports three inputs: the new `{children,activeChildId}` shape, the
 * legacy single-child blob (wrapped into one child), and empty/garbage.
 */
function fromPersisted(data: Partial<PersistableState> | Record<string, unknown> | null | undefined): PersistableState {
  if (!data || typeof data !== 'object') return createInitialState();
  const d = data as Record<string, unknown>;

  // New multi-child shape.
  if (Array.isArray(d.children)) {
    const children = (d.children as unknown[])
      .filter((c): c is Record<string, unknown> => Boolean(c) && typeof c === 'object')
      .map((c) => migrateChild(c, typeof d.parentCountry === 'string' ? d.parentCountry : null));
    const ids = new Set(children.map((c) => c.id));
    const activeChildId =
      typeof d.activeChildId === 'string' && ids.has(d.activeChildId)
        ? d.activeChildId
        : (children[0]?.id ?? null);
    return {
      children,
      activeChildId,
      parentLang: isLang(d.parentLang) ? d.parentLang : null,
      parentCountry: typeof d.parentCountry === 'string' ? d.parentCountry : null,
      childWizardOff: d.childWizardOff === true,
      planOfferOff: d.planOfferOff === true,
      logins: typeof d.logins === 'number' ? d.logins : 0,
      confirmed: d.confirmed !== false,
      demoFullGamesUntil: typeof d.demoFullGamesUntil === 'string' ? d.demoFullGamesUntil : null,
    };
  }

  // Legacy single-child blob → wrap into one child, keep it active.
  if (d.profile || d.settings || d.progress || typeof d.artifacts === 'number') {
    const child = migrateChild(d);
    return { children: [child], activeChildId: child.id, parentLang: null };
  }

  return createInitialState();
}

/** A save as it stands once the server has it: the PIN typed is kept there, and here is only that there is one. */
export function withPinsKept(save: PersistableState): PersistableState {
  if (!save.children.some((c) => c.profile.pin || c.profile.clearPin)) return save;
  return {
    ...save,
    children: save.children.map((c) => {
      const { pin, clearPin, hasPin } = c.profile;
      if (!pin && !clearPin) return c;
      // Fewer than four digits are no new PIN: the server keeps the one it had.
      return { ...c, profile: { ...c.profile, pin: '', clearPin: false, hasPin: clearPin ? false : hasPin || pin.length >= 4 } };
    }),
  };
}

/** Extract just the persistable save from the live store (for syncing). */
export function selectPersistable(s: Pick<GameState, 'children' | 'activeChildId' | 'parentLang' | 'parentCountry' | 'childWizardOff'>): PersistableState {
  return { children: s.children, activeChildId: s.activeChildId, parentLang: s.parentLang, parentCountry: s.parentCountry ?? null, childWizardOff: s.childWizardOff === true };
}

/**
 * The active child's country as the games know it (lower case): the one the parent chose for the child, else the
 * family's; undefined when neither is known. A game's name, its content and its path length follow it.
 */
export function childCountryOf(s: Pick<GameState, 'settings' | 'parentCountry'>): string | undefined {
  return (s.settings.country ?? s.parentCountry ?? undefined)?.toLowerCase() || undefined;
}

/** Is a nickname already used by another child in THIS account? */
export function selectNicknameTaken(s: GameState, nickname: string, exceptId?: string): boolean {
  const n = nickname.trim().toLowerCase();
  if (!n) return false;
  return s.children.some((c) => c.id !== exceptId && c.profile.nickname === n);
}

export const useGameStore = create<GameState>()((set) => ({
  ...createInitialState(),
  ...resolveView([], null),
  // Seed the splash theme from the last session (null → galaxy for new users).
  themeId: readLastTheme(),

  pinsSaved: (sent) =>
    set((s) => {
      const kept = withPinsKept(sent);
      if (kept === sent) return {};
      const children = s.children.map((c) => {
        const was = sent.children.find((k) => k.id === c.id)?.profile;
        const now = kept.children.find((k) => k.id === c.id)?.profile;
        // Typed anew while the save was on its way: what is typed stays for the next one.
        if (!was || !now || was.pin !== c.profile.pin || was.clearPin !== c.profile.clearPin) return c;
        return { ...c, profile: { ...c.profile, pin: now.pin, clearPin: now.clearPin, hasPin: now.hasPin } };
      });
      return { children, ...resolveView(children, s.activeChildId) };
    }),

  setProfile: (patch) => set((s) => patchActive(s, (c) => ({ ...c, profile: sanitizeProfile({ ...c.profile, ...patch }) }))),

  setTheme: (id) =>
    set((s) => {
      writeLastTheme(id);
      return patchActive(s, (c) => ({ ...c, themeId: id }));
    }),

  awardArtifacts: (amount) =>
    set((s) => patchActive(s, (c) => ({ ...c, artifacts: c.artifacts + Math.max(0, amount) }))),

  collectTreasure: (treasureKey) =>
    set((s) =>
      patchActive(s, (c) =>
        c.treasures.includes(treasureKey) ? c : { ...c, treasures: [...c.treasures, treasureKey] },
      ),
    ),

  buyWorldItem: (id, planet = 1) => {
    let bought = false;
    set((s) =>
      patchActive(s, (c) => {
        const key = ownedKey(id, planet);
        const cost = itemCost(id, planet);
        // The purse is checked here, not in the UI: nothing is ever overdrawn.
        if (cost <= 0 || c.treasures.includes(key) || balanceOf(c.artifacts, c.treasures) < cost) return c;
        bought = true;
        return { ...c, treasures: [...c.treasures, key] };
      }),
    );
    return bought;
  },

  sellWorldItem: (id, planet = 1) => {
    let refund = 0;
    set((s) =>
      patchActive(s, (c) => {
        const key = ownedKey(id, planet);
        if (!c.treasures.includes(key)) return c;
        refund = sellPrice(id, planet);
        const loss = itemCost(id, planet) - refund;
        const stamp = `${Date.now().toString(36)}${uid('').slice(1, 4)}`;
        return {
          ...c,
          treasures: [...c.treasures.filter((t) => t !== key), ...(loss > 0 ? [lossKey(loss, stamp)] : [])],
        };
      }),
    );
    return refund;
  },

  openStation: (id, planet = 1) => {
    let opened = false;
    set((s) =>
      patchActive(s, (c) => {
        const key = stationKey(id, planet);
        const cost = stationCost(id, planet);
        if (cost <= 0 || c.treasures.includes(key) || keysOf(c.progress, c.treasures, childCountryOf({ settings: c.settings, parentCountry: s.parentCountry })) < cost) return c;
        opened = true;
        return { ...c, treasures: [...c.treasures, key] };
      }),
    );
    return opened;
  },

  markTipSeen: (tipId) =>
    set((s) =>
      patchActive(s, (c) => {
        const key = `${TIP_PREFIX}${tipId}`;
        return c.treasures.includes(key) ? c : { ...c, treasures: [...c.treasures, key] };
      }),
    ),

  setAvatar: (id) =>
    set((s) => patchActive(s, (c) => ({ ...c, treasures: [...c.treasures.filter((t) => !t.startsWith(AVATAR_PREFIX)), `${AVATAR_PREFIX}${id}`] }))),

  setMicAllowed: (on) =>
    set((s) => patchActive(s, (c) => ({ ...c, treasures: on ? [...c.treasures.filter((t) => t !== MIC_ON), MIC_ON] : c.treasures.filter((t) => t !== MIC_ON) }))),

  setInterfaceTips: (on) =>
    set((s) =>
      patchActive(s, (c) => {
        const rest = c.treasures.filter((t) => t !== TIPS_ON && !t.startsWith(TIP_PREFIX));
        // Turned on, every tip is shown again from the first; turned off, the ones read stay read.
        return { ...c, treasures: on ? [...rest, TIPS_ON] : c.treasures.filter((t) => t !== TIPS_ON) };
      }),
    ),

  resetTips: () =>
    set((s) => patchActive(s, (c) => ({ ...c, treasures: c.treasures.filter((t) => !t.startsWith(TIP_PREFIX)) }))),

  recordTaskComplete: ({ hintUsed }) =>
    set((s) =>
      patchActive(s, (c) => ({
        ...c,
        tasksCompleted: c.tasksCompleted + 1,
        hintsSurfaced: c.hintsSurfaced + (hintUsed ? 1 : 0),
      })),
    ),

  advanceStep: (moduleId, subCategoryId, playedStep, maxSteps) =>
    set((s) =>
      patchActive(s, (c) => {
        const key = pathKey(moduleId, subCategoryId);
        const current = c.progress[key] ?? 1;
        // Only the frontier advances; replaying an older step changes nothing.
        const next = Math.max(current, Math.min(maxSteps, playedStep + 1));
        // The last step finished: the path is walked, and its end becomes the endless mode.
        const done = playedStep >= maxSteps ? { [doneKey(moduleId, subCategoryId)]: 1 } : {};
        // The furthest step ever reached — what was handed out below it is never handed out again.
        const best = Math.max(reachedStep(c.progress, moduleId, subCategoryId), clampStep(next, maxSteps));
        return { ...c, progress: { ...c.progress, [key]: clampStep(next, maxSteps), [bestKey(moduleId, subCategoryId)]: best, ...done } };
      }),
    ),

  recordLevelComplete: (moduleId, subCategoryId, playedStep, maxSteps, free) => {
    let arrival: Arrival | null = null;
    set((s) =>
      patchActive(s, (c) => {
        const key = playsKey(moduleId, subCategoryId);
        const plays = (c.progress[key] ?? 0) + 1;
        const game = pathKey(moduleId, subCategoryId);
        const comes = residentOfLevel({ game, free, steps: maxSteps, playedStep, frontier: c.progress[game] ?? 1, reached: reachedStep(c.progress, moduleId, subCategoryId), plays });
        // The resident lands where the child is: the furthest planet reached — only while it still waits for someone.
        const { frontier } = systemOf(c);
        if (!comes || !folkWanted(c.progress, frontier)) return { ...c, progress: { ...c.progress, [key]: plays } };
        const kind = residentKindOf(moduleId);
        const home = residentKey(frontier, kind, comes.big);
        const order = residentCount(c.progress, frontier) + 1;
        arrival = { planet: frontier, kind, big: comes.big, order };
        // A path step remembers whom it brought (a free game has no step to remember).
        const found = free ? {} : { [residentAtKey(game, playedStep)]: residentAtValue(frontier, order) };
        return { ...c, progress: { ...c.progress, [key]: plays, [home]: (c.progress[home] ?? 0) + 1, ...found } };
      }),
    );
    return arrival;
  },

  saveJournalEntry: (moduleId, subCategoryId, day, entry, reward) => {
    let first = false;
    set((s) =>
      patchActive(s, (c) => {
        const key = journalKey(moduleId, subCategoryId);
        first = !c.journals[key]?.[day];
        const journals = withEntry(c.journals, key, day, entry);
        // Artifacts, but no level played: an observation is not a game, and brings no keys of knowledge.
        return first ? { ...c, journals, artifacts: c.artifacts + Math.max(0, reward) } : { ...c, journals };
      }),
    );
    return first;
  },

  deleteJournalEntry: (moduleId, subCategoryId, day, reward) =>
    set((s) =>
      patchActive(s, (c) => {
        const key = journalKey(moduleId, subCategoryId);
        if (!c.journals[key]?.[day]) return c;
        return { ...c, journals: withoutEntry(c.journals, key, day), artifacts: Math.max(0, c.artifacts - Math.max(0, reward)) };
      }),
    ),

  setCueCount: (key, count) =>
    set((s) => patchActive(s, (c) => ({ ...c, progress: { ...c.progress, [key]: count } }))),

  setStep: (moduleId, subCategoryId, step, maxSteps) =>
    set((s) =>
      patchActive(s, (c) => {
        const to = clampStep(step, maxSteps);
        // Moving the frontier back never takes the furthest step reached with it: its keys and residents stay handed out.
        const best = Math.max(reachedStep(c.progress, moduleId, subCategoryId), to);
        return { ...c, progress: { ...c.progress, [pathKey(moduleId, subCategoryId)]: to, [bestKey(moduleId, subCategoryId)]: best } };
      }),
    ),

  setMilestones: (milestones) =>
    set((s) =>
      patchActive(s, (c) => ({
        ...c,
        milestones: [...milestones]
          .map((m) => ({ ...m, amount: Math.max(1, Math.round(m.amount || 1)) }))
          .sort((a, b) => a.amount - b.amount),
      })),
    ),

  updateSettings: (patch) =>
    set((s) => patchActive(s, (c) => ({ ...c, settings: { ...c.settings, ...patch } }))),

  updateTimeControl: (patch) =>
    set((s) =>
      patchActive(s, (c) => ({
        ...c,
        settings: { ...c.settings, timeControl: { ...c.settings.timeControl, ...patch } },
      })),
    ),

  toggleVoice: (channel) =>
    set((s) =>
      patchActive(s, (c) => ({
        ...c,
        settings: { ...c.settings, voice: { ...c.settings.voice, [channel]: !c.settings.voice[channel] } },
      })),
    ),

  setGamesHidden: (keys, hidden) =>
    set((s) =>
      patchActive(s, (c) => {
        const rest = c.settings.hiddenGames.filter((k) => !keys.includes(k));
        return { ...c, settings: { ...c.settings, hiddenGames: hidden ? [...rest, ...keys] : rest } };
      }),
    ),

  applyServerScreenTime: (childId, view, running) =>
    set((s) => {
      const c = s.children.find((ch) => ch.id === childId);
      if (!c) return {};
      const now = Date.now();
      // Server time → local time via the remaining duration, so a skewed device
      // clock can neither shorten nor stretch the rest.
      const cooldownUntil = view.in_cooldown ? now + view.cooldown_remaining_seconds * 1000 : null;
      const next: ChildState = {
        ...c,
        screenTime: {
          dayKey: view.screen_time.dayKey,
          minutesUsedToday: view.screen_time.minutesUsedToday,
          sessionElapsedMs: view.screen_time.sessionElapsedMs,
          lastSessionEndedAt: view.screen_time.lastSessionEndedAt,
          cooldownUntil,
          sessionStartedAt: running && !view.in_cooldown ? now : null,
          // Away, with part of the tank used: the server says for how long, and the tank goes on filling from there.
          restFromAt:
            running || view.in_cooldown || typeof view.screen_time.restedMs !== 'number'
              ? null
              : now - Math.max(0, view.screen_time.restedMs),
        },
      };
      const children = s.children.map((ch) => (ch.id === childId ? next : ch));
      return childId === s.activeChildId ? { children, ...viewOf(next) } : { children };
    }),

  syncScreenTimes: (loaded) =>
    set((s) => {
      if (!Array.isArray(loaded)) return {};
      const fresh = new Map<string, unknown>();
      for (const item of loaded) {
        if (item && typeof item === 'object' && typeof (item as { id?: unknown }).id === 'string') {
          fresh.set((item as { id: string }).id, (item as { screenTime?: unknown }).screenTime);
        }
      }
      const children = s.children.map((c) => (fresh.has(c.id) ? { ...c, screenTime: migrateScreenTime(fresh.get(c.id), c.screenTime) } : c));
      const active = children.find((c) => c.id === s.activeChildId);
      return active ? { children, ...viewOf(active) } : { children };
    }),

  // The actions below drive the LOCAL clock only — an optimistic mirror that
  // keeps the gauge moving between heartbeats and while offline. The server
  // overwrites it on every /session response and never trusts it.
  //
  // Start/resume counting — ONLY called while the child is actively in a game
  // (and the tab is visible). Opens a fresh running segment; banked time is
  // preserved so pausing and resuming never loses or double-counts time.
  startPlaySession: () =>
    set((s) => {
      const c = activeChild(s);
      if (!c) return {};
      const now = Date.now();
      const key = todayKey();
      // The time away has given part of the tank back (the server confirms it a moment later).
      const st = refillIfRested(c.settings.timeControl, c.screenTime, now);
      // Still resting — never start mid-cooldown.
      if (st.cooldownUntil && now < st.cooldownUntil) return {};
      const dayRolled = st.dayKey !== key;
      // A segment is already running — keep its start time (idempotent resume).
      if (st.sessionStartedAt && !dayRolled) return {};
      return commit(s, {
        ...c,
        screenTime: {
          ...st,
          dayKey: key,
          minutesUsedToday: dayRolled ? 0 : st.minutesUsedToday,
          // A new day starts a fresh tank; otherwise keep what was banked.
          sessionElapsedMs: dayRolled ? 0 : st.sessionElapsedMs,
          sessionStartedAt: now,
          cooldownUntil: null,
          restFromAt: null,
        },
      });
    }),

  // Pause counting without ending the session — called when the child leaves
  // the game screen or the tab goes to the background. Banks the running
  // segment so an open-but-idle browser never burns play time.
  pausePlaySession: () =>
    set((s) => {
      const c = activeChild(s);
      if (!c) return {};
      const st = c.screenTime;
      if (st.sessionStartedAt == null) return {}; // already paused — nothing to bank
      const now = Date.now();
      const dayRolled = st.dayKey !== todayKey();
      const segmentMs = Math.max(0, now - st.sessionStartedAt);
      return commit(s, {
        ...c,
        screenTime: {
          ...st,
          dayKey: todayKey(),
          minutesUsedToday: dayRolled ? 0 : st.minutesUsedToday,
          sessionElapsedMs: (dayRolled ? 0 : st.sessionElapsedMs) + segmentMs,
          sessionStartedAt: null,
          // From now on the time away gives the tank back.
          restFromAt: now,
        },
      });
    }),

  enterCooldown: () =>
    set((s) => {
      const c = activeChild(s);
      if (!c) return {};
      const now = Date.now();
      const st = c.screenTime;
      const runningMs = st.sessionStartedAt ? Math.max(0, now - st.sessionStartedAt) : 0;
      const playedMin = Math.max(0, (st.sessionElapsedMs + runningMs) / 60_000);
      const cooldownMs = Math.max(0, c.settings.timeControl.cooldownMinutes) * 60_000;
      const dayRolled = st.dayKey !== todayKey();
      return commit(s, {
        ...c,
        screenTime: {
          dayKey: todayKey(),
          minutesUsedToday: (dayRolled ? 0 : st.minutesUsedToday) + playedMin,
          sessionStartedAt: null,
          sessionElapsedMs: 0,
          lastSessionEndedAt: now,
          cooldownUntil: now + cooldownMs,
          restFromAt: null,
        },
      });
    }),

  resetScreenTime: () =>
    set((s) =>
      patchActive(s, (c) => ({
        ...c,
        screenTime: {
          ...c.screenTime,
          dayKey: todayKey(),
          minutesUsedToday: 0,
          sessionStartedAt: null,
          sessionElapsedMs: 0,
          cooldownUntil: null,
          lastSessionEndedAt: null,
          restFromAt: null,
        },
      })),
    ),

  resetProgress: () =>
    set((s) =>
      patchActive(s, (c) => ({
        ...c,
        artifacts: 0,
        tasksCompleted: 0,
        hintsSurfaced: 0,
        // Steps from now on are levels of a path with checkpoints: nothing to move on the next load.
        progress: { [CHECKPOINTS_KEY]: 1 },
        treasures: [],
      })),
    ),

  addChild: (input) => {
    let newId: string | null = null;
    set((s) => {
      const child = createChildState(input);
      newId = child.id;
      return { children: [...s.children, child], activeChildId: child.id, ...viewOf(child) };
    });
    return newId;
  },

  removeChild: (id) =>
    set((s) => {
      const remaining = s.children.filter((c) => c.id !== id);
      const nextActive =
        s.activeChildId === id ? (remaining[0]?.id ?? null) : s.activeChildId;
      return {
        children: remaining,
        activeChildId: nextActive,
        ...resolveView(remaining, nextActive),
      };
    }),

  setActiveChild: (id) =>
    set((s) => {
      const c = s.children.find((x) => x.id === id);
      if (!c) return {};
      writeLastTheme(c.themeId);
      return { activeChildId: id, ...viewOf(c) };
    }),

  setParentLang: (lang) => set(() => ({ parentLang: lang })),
  setParentCountry: (country) => set(() => ({ parentCountry: country })),
  setChildWizardOff: (off) => set(() => ({ childWizardOff: off })),
  setPlanOfferOff: (off) => set(() => ({ planOfferOff: off })),

  hydrate: (data) =>
    set(() => {
      const ps = fromPersisted(data);
      const view = resolveView(ps.children, ps.activeChildId);
      writeLastTheme(view.themeId);
      return { ...ps, ...view };
    }),

  resetAll: () =>
    set(() => ({ ...createInitialState(), ...resolveView([], null) })),
}));
