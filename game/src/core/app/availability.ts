/**
 * What the owner offers in the visitor's country — set on `/admin/settings/availability`,
 * resolved by the server for the country the request came from and told by
 * `GET /api/health` (`api/_lib/availability.js`):
 *
 * - **the languages of the game** — which may be chosen in the parents'
 *   cabinet, and which is offered to a visitor who has chosen none;
 * - **games and galaxies put away** — not in the hub, and their address
 *   answers «not found»;
 * - **games and galaxies marked «soon»** — shown, locked; one waiting for its
 *   day (`opens`) says which day it opens on;
 * - **a galaxy with no game left to show** is put away with them.
 *
 * A language already chosen stays: a family that set Ukrainian and went
 * travelling keeps its game. The last answer is kept on the device, so the
 * next visit starts with it instead of flashing what is about to go away.
 */
import { create } from 'zustand';
import { GALAXIES, type Galaxy } from '@/core/game/galaxies';
import { pathKey } from '@/core/child/progress/path';
import { moduleRegistry } from '@/core/game/kernel/ModuleRegistry';
import { LANG_CODES, isLang, type LangCode } from '@/core/language';
import { offerDeviceLang } from '@/core/translator/deviceLang';

export type ItemState = 'on' | 'soon' | 'hidden';

interface Listed {
  hidden: string[];
  soon: string[];
  /** The day (`YYYY-MM-DD`) a «soon» one opens on, where the owner set one. */
  opens: Record<string, string>;
}

/** The server's answer for one country. */
export interface Availability {
  /** The languages offered, as the owner listed them; null — all. */
  langs: { site: string[] | null; game: string[] | null };
  /** Keys `${moduleId}:${subId}`. */
  games: Listed;
  /** Galaxy ids. */
  galaxies: Listed;
}

const OPEN: Availability = { langs: { site: null, game: null }, games: { hidden: [], soon: [], opens: {} }, galaxies: { hidden: [], soon: [], opens: {} } };
const DAY = /^\d{4}-\d{2}-\d{2}$/;
const STORAGE_KEY = 'pulsar-availability-v1';

const strings = (value: unknown): string[] => (Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : []);
const listed = (value: unknown): Listed => {
  const raw = (value ?? {}) as Partial<Record<keyof Listed, unknown>>;
  const opens = raw.opens && typeof raw.opens === 'object' ? Object.entries(raw.opens as Record<string, unknown>).filter((pair): pair is [string, string] => typeof pair[1] === 'string' && DAY.test(pair[1])) : [];
  return { hidden: strings(raw.hidden), soon: strings(raw.soon), opens: Object.fromEntries(opens) };
};

/** Whatever arrived (or was kept on the device) as an `Availability`; anything odd in it is simply open. */
function read(value: unknown): Availability {
  const raw = (value ?? {}) as { langs?: { site?: unknown; game?: unknown }; games?: unknown; galaxies?: unknown };
  const langs = (list: unknown): string[] | null => (Array.isArray(list) && list.length > 0 ? strings(list) : null);
  return { langs: { site: langs(raw.langs?.site), game: langs(raw.langs?.game) }, games: listed(raw.games), galaxies: listed(raw.galaxies) };
}

function remembered(): Availability {
  try {
    return read(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null'));
  } catch {
    return OPEN;
  }
}

export const useAvailability = create<Availability>(() => remembered());

/** The game's languages the owner offers here; all of them when the rule names none the game speaks. */
export function offeredGameLangs(availability: Availability): readonly LangCode[] {
  const allowed = (availability.langs.game ?? []).filter(isLang);
  return allowed.length > 0 ? LANG_CODES.filter((code) => allowed.includes(code)) : LANG_CODES;
}

/**
 * Asks the server, once at start-up, where the visitor is and what is offered
 * there; then offers the language of that country (unless one was chosen). A
 * failure leaves what the device remembered.
 */
export async function loadAvailability(base = ''): Promise<void> {
  watchForNewDay(base);
  await fetchAvailability(base, true);
}

/**
 * A tablet may keep the game open for days: when it comes back into sight
 * after an hour away, ask again — a game set to open on a day opens on it.
 */
let watching = false;
function watchForNewDay(base: string): void {
  if (watching || typeof document === 'undefined') return;
  watching = true;
  let asked = Date.now();
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible' || Date.now() - asked < 60 * 60 * 1000) return;
    asked = Date.now();
    void fetchAvailability(base, false);
  });
}

async function fetchAvailability(base: string, offerLang: boolean): Promise<void> {
  try {
    const res = await fetch(`${base}/api/health`, { cache: 'no-store' });
    const { country, availability } = (await res.json()) as { country?: string | null; availability?: unknown };
    const next = read(availability);
    useAvailability.setState(next, true);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      /* private mode: asked again next time */
    }
    if (offerLang) offerDeviceLang(country, offeredGameLangs(next));
  } catch {
    // Offline or no API: keep the guess.
  }
}

const stateIn = (list: Listed, key: string): ItemState => (list.hidden.includes(key) ? 'hidden' : list.soon.includes(key) ? 'soon' : 'on');

/** A galaxy here: open, «soon», or put away. */
export const galaxyState = (availability: Availability, galaxyId: string): ItemState => stateIn(availability.galaxies, galaxyId);

/**
 * A game here. A game of a galaxy that is put away — or not open yet — is not
 * there either, whatever is said of the game itself.
 */
export function gameState(availability: Availability, moduleId: string, subId: string): ItemState {
  const galaxy = GALAXIES.find((g) => g.moduleId === moduleId);
  if (galaxy && galaxyState(availability, galaxy.id) !== 'on') return 'hidden';
  return stateIn(availability.games, pathKey(moduleId, subId));
}

/** The day a game waits for, as `YYYY-MM-DD`; undefined when it waits for none (or is open). */
export const gameOpens = (availability: Availability, moduleId: string, subId: string): string | undefined =>
  gameState(availability, moduleId, subId) === 'soon' ? availability.games.opens[pathKey(moduleId, subId)] : undefined;

/** The day a galaxy marked «soon» opens on, if the owner set one. */
export const galaxyOpens = (availability: Availability, galaxyId: string): string | undefined =>
  galaxyState(availability, galaxyId) === 'soon' ? availability.galaxies.opens[galaxyId] : undefined;

/** «1 грудня» — the year only when it is not this one. */
export function openingDay(day: string, lang: string): string {
  const [y, m, d] = day.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  const sameYear = y === new Date().getFullYear();
  return new Intl.DateTimeFormat(lang, sameYear ? { day: 'numeric', month: 'long' } : { day: 'numeric', month: 'long', year: 'numeric' }).format(date);
}

/** A galaxy of the code with at least one game that is shown here (open or «soon»). */
function hasGameToShow(availability: Availability, galaxy: Galaxy): boolean {
  if (!galaxy.moduleId) return true; // a placeholder of the code: shown as «soon» on purpose
  const subs = moduleRegistry.get(galaxy.moduleId)?.subCategories ?? [];
  return subs.some((sub) => gameState(availability, galaxy.moduleId as string, sub.id) !== 'hidden');
}

/**
 * The galaxies of the hub as they are offered here: those put away are gone,
 * those marked «soon» are placeholders, and an open one whose every game is
 * put away is gone too — a planet with nothing on it is not shown.
 */
export function useGalaxies(): Galaxy[] {
  const availability = useAvailability();
  const shown = GALAXIES.filter((g) => {
    const state = galaxyState(availability, g.id);
    return state === 'soon' || (state === 'on' && hasGameToShow(availability, g));
  }).map((g) => (galaxyState(availability, g.id) === 'soon' ? { ...g, comingSoon: true, opens: availability.galaxies.opens[g.id] } : g));
  // A rule that puts every galaxy away would leave the hub with nothing to stand on.
  return shown.length > 0 ? shown : GALAXIES;
}

/** The languages a parent may choose here — and the one already chosen, wherever they are now. */
export function useGameLangChoices(chosen?: LangCode | null): readonly LangCode[] {
  const offered = offeredGameLangs(useAvailability());
  return LANG_CODES.filter((code) => offered.includes(code) || code === chosen);
}
