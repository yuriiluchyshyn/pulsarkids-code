/**
 * The child's WORLD — a solar system that grows as they learn. Every planet
 * has its OWN things (`planetWorlds.ts`); a theme only dresses the screen.
 * Four things live in it, all remembered in the child's save with no schema
 * change:
 *
 *  1. Buildings and decorations the child CHOOSES to exchange artifacts for,
 *     ending in the planet's grand build — keys `build:p<N>:<id>` in `treasures`.
 *  2. Stations of knowledge, opened with KEYS OF KNOWLEDGE — a second currency,
 *     earned in any game — keys `know:p<N>:<id>` in `treasures`.
 *  3. Residents: every level finished brings one to the planet the child is
 *     on; its kind comes from the galaxy of the game, a level high on a path
 *     brings a grown one — counters `res:p<N>:<kind>[:big]` in `progress`.
 *  4. How far the child has flown: derived, never stored (`frontierPlanet`).
 *
 * Pure functions only (no React, no value imports) so it runs under `node --test`.
 */
import type { LangCode } from '../../language/types.ts';
import { worldWords } from './words/index.ts';
import { GALAXY } from './galaxies/index.ts';
import { freeKeyPlays, freeResidentAt, hasResident, keysOnPath, residentStepsOnPath } from '../progress/keySteps.ts';
import {
  GRAND_ID,
  PLANET_IDS,
  RESIDENT_KINDS,
  SPACEPORT_ID,
  clampPlanet,
  itemCost,
  planetConfig,
  planetFolk,
  planetResidents,
  type FolkDef,
  type PlanetId,
  type ResidentDef,
  type ResidentKind,
  type ShopItem,
} from './planetWorlds.ts';
import TEXTS from '../../../locales/app/uk/world.json' with { type: 'json' };

export { GRAND_ID, SPACEPORT_ID, itemCost, planetConfig, planetFolk, planetItems, planetResidents, residentKindOf } from './planetWorlds.ts';
export type { ArtShape, CreatureLook, FolkDef, ItemKind, PlanetId, ResidentDef, ResidentKind, ShopItem } from './planetWorlds.ts';

const J = TEXTS.world;

/**
 * Eight planets, travelled from the outermost inwards — the goal is the Sun.
 * (Ours is the Milky Way; another galaxy may open beyond the Sun one day.)
 */
export const WORLD_PLANETS = PLANET_IDS;
export type WorldPlanetId = PlanetId;
export const PLANET_COUNT = WORLD_PLANETS.length;
export const PLANET_NAMES: Record<WorldPlanetId, string> = J.PLANET_NAMES;
export const GALAXY_NAME = J.GALAXY_NAME;

/** A planet's name in `lang` (Ukrainian when none is asked for). */
export const planetName = (id: WorldPlanetId, lang?: LangCode): string => worldWords(lang)?.planets[id] ?? PLANET_NAMES[id];
/** The galaxy the journey goes through, named in `lang`. */
export const galaxyName = (lang?: LangCode): string => worldWords(lang)?.galaxy ?? GALAXY_NAME;

// ---------------------------------------------------- Building and selling —

const OWNED_PREFIX = 'build:';

/** Key under which a thing built on planet `planet` is remembered (beside the treasures). No theme in it. */
export function ownedKey(id: string, planet = 1): string {
  return `${OWNED_PREFIX}p${clampPlanet(planet)}:${id}`;
}

/** What a saved key says was built, or null when it is not a purchase. */
export function parseOwned(key: string): { planet: number; id: string } | null {
  if (!key.startsWith(OWNED_PREFIX)) return null;
  const [where, id, ...rest] = key.slice(OWNED_PREFIX.length).split(':');
  const planet = Number(where?.slice(1));
  if (rest.length > 0 || where?.[0] !== 'p' || !Number.isInteger(planet) || !id) return null;
  return { planet, id };
}

/**
 * The keys the world used before every planet had its own things
 * (`world:<theme>:…`, and what selling them lost, `worldloss:…`). They count
 * for nothing: what was spent on them went back to the purse when the planets
 * got their own buildings (12 November 2026). `migrateChild` drops them.
 */
export const isRetiredWorldKey = (key: string): boolean => key.startsWith('world:') || key.startsWith('worldloss:');

/**
 * Selling gives back less than the item cost: this share of the price returns
 * to the purse, the rest is gone for good — so buying and selling over and
 * over slowly empties it. That is the lesson, and the child is told so.
 */
export const SELL_REFUND = GALAXY.sellRefund;

/** What selling an item puts back into the purse. */
export function sellPrice(id: string, planet = 1): number {
  return Math.floor(itemCost(id, planet) * SELL_REFUND);
}

const LOSS_PREFIX = 'buildloss:';

/**
 * Key remembering the artifacts lost in one sale (kept beside the treasures,
 * like purchases). `stamp` only makes the key unique: two sales of the same
 * item must both count.
 */
export function lossKey(amount: number, stamp: string): string {
  return `${LOSS_PREFIX}${Math.max(0, Math.floor(amount))}:${stamp}`;
}

/** Artifacts no longer in the purse: what stands on the planets + what sales lost. */
export function spentOn(ownedKeys: readonly string[]): number {
  return ownedKeys.reduce((sum, key) => {
    if (key.startsWith(LOSS_PREFIX)) return sum + (Number(key.split(':')[1]) || 0);
    const bought = parseOwned(key);
    return bought ? sum + itemCost(bought.id, bought.planet) : sum;
  }, 0);
}

/** What the child can still spend: everything earned minus everything spent. */
export function balanceOf(artifacts: number, ownedKeys: readonly string[]): number {
  return Math.max(0, Math.floor(artifacts) - spentOn(ownedKeys));
}

export type ItemStatus =
  | 'owned'
  /** Enough artifacts — can be built right now. */
  | 'affordable'
  /** Not enough artifacts yet. */
  | 'saving'
  /** The grand build: every other building has to stand first. */
  | 'locked';

export interface ItemState {
  item: ShopItem;
  status: ItemStatus;
  /** Artifacts still missing (0 unless `saving`). */
  missing: number;
}

/**
 * The state of every item of one planet. The grand build (`GRAND_ID`) unlocks
 * only when all the other buildings — the spaceport among them — are owned:
 * it is the finale.
 */
export function shopState(items: readonly ShopItem[], owned: ReadonlySet<string>, balance: number): ItemState[] {
  const buildings = items.filter((i) => i.kind === 'building');
  const grand = buildings.find((b) => b.id === GRAND_ID) ?? buildings[buildings.length - 1];
  const othersBuilt = buildings.every((b) => b === grand || owned.has(b.id));

  return items.map((item) => {
    if (owned.has(item.id)) return { item, status: 'owned', missing: 0 };
    if (item === grand && !othersBuilt) return { item, status: 'locked', missing: 0 };
    if (balance >= item.cost) return { item, status: 'affordable', missing: 0 };
    return { item, status: 'saving', missing: item.cost - balance };
  });
}

export interface GameProgress {
  /** The game's path key (`module:sub`) — it decides where its keys lie (`keySteps`). */
  id: string;
  /** Free-play game (no path). */
  free: boolean;
  /** Path length (ignored for free play). */
  steps: number;
  /** Stored frontier step, 1-based; 0/undefined = never opened. */
  step: number;
  /** Levels finished in this game. */
  plays: number;
}

// ------------------------------------------------------- Keys of knowledge —

/**
 * Keys of knowledge («ключі знань») are the world's second currency. A key
 * lies on every sixth step of every path (beside a gift or chest on it, so the
 * same steps across sessions and reloads — `keySteps`; the path shows them) — and is earned when its step is passed
 * for the first time. A free-play game hands them out the same way over its
 * first levels. Keys do not know which game they came from: thirty new games
 * are simply thirty more places to earn them, and what they open never has to
 * follow the catalog.
 */
export const KEYS_PER_FREE_GAME = 20;

/** Keys a free-play game gives for this many levels played. */
function keysOfFreeGame(id: string, plays: number): number {
  return freeKeyPlays(id, KEYS_PER_FREE_GAME).filter((s) => s <= plays).length;
}

/** Every key the child has earned so far. Replaying a step that is already passed earns none. */
export function keysEarned(games: readonly GameProgress[]): number {
  return games.reduce(
    (sum, g) => sum + (g.free ? keysOfFreeGame(g.id, Math.max(0, g.plays)) : keysOnPath(g.id, Math.max(0, g.step), g.steps)),
    0,
  );
}

/**
 * What station `id` of planet `planet` costs, in keys — its price in the
 * galaxy's config (`galaxies/`); 0 when the planet has no such station. A key
 * comes every 6th step, not every step.
 */
export function stationCost(id: string, planet = 1): number {
  return planetConfig(planet).stations.find((s) => s.id === id)?.cost ?? 0;
}

const STATION_PREFIX = 'know:';

/**
 * Key under which an opened station is remembered (beside the treasures, like
 * purchases). It names no theme: knowledge stays with the child whatever the
 * world is dressed as.
 */
export function stationKey(id: string, planet = 1): string {
  return `${STATION_PREFIX}p${planet}:${id}`;
}

export function parseStation(key: string): { planet: number; id: string } | null {
  if (!key.startsWith(STATION_PREFIX)) return null;
  const [where, id, ...rest] = key.slice(STATION_PREFIX.length).split(':');
  const planet = Number(where?.slice(1));
  if (rest.length > 0 || where?.[0] !== 'p' || !Number.isInteger(planet) || !id) return null;
  return { planet, id };
}

/** Keys already exchanged for stations. */
export function keysSpent(ownedKeys: readonly string[]): number {
  return ownedKeys.reduce((sum, key) => {
    const station = parseStation(key);
    return station ? sum + stationCost(station.id, station.planet) : sum;
  }, 0);
}

/**
 * Keys are not stored but counted from the paths walked, so a change to where
 * keys lie (12 November 2026: every 3–5 steps → about one in 7) counts fewer
 * keys for the same paths. (21 November 2026: one in 7 → every 5th step counts
 * more, so every child got the keys of the steps already passed at once. Later
 * that day: every 5th → every 6th step, fewer again — the credit covers it.) A child who had already opened stations with the old
 * keys would then owe keys: the balance stayed at 0 and every new key quietly
 * paid off that debt — the key on the path seemed never to come.
 *
 * So whatever the stations opened cost beyond what the current rules count is
 * a credit (`KEY_CREDIT_KEY` in `progress`), topped up on every load and never
 * lowered (`creditKeys` in the store) — a debt can never sit under new keys
 * again, whatever changes where keys lie. `KEY_RULES_KEY` only marks the rules'
 * version the save was last checked by. The credit is written only when above 0
 * (the server stores a 0 as 1).
 */
/** 5: stations 50 % dearer (26 November 2026, `STATION_COSTS`). */
export const KEY_RULES_VERSION = 5;
export const KEY_RULES_KEY = 'keys:rules';
export const KEY_CREDIT_KEY = 'keys:credit';
/** The two entries above, which sit in `progress` beside the games' steps. */
export const isKeyLedgerKey = (key: string): boolean => key === KEY_RULES_KEY || key === KEY_CREDIT_KEY;

/** The credit to give `earned` keys (by the current rules) against what the stations opened cost: never below 0. */
export function keyCredit(earned: number, ownedKeys: readonly string[]): number {
  return Math.max(0, keysSpent(ownedKeys) - Math.floor(earned));
}

/** Keys the child can still exchange. */
export function keyBalance(earned: number, ownedKeys: readonly string[]): number {
  return Math.max(0, Math.floor(earned) - keysSpent(ownedKeys));
}

/** Stations of planet `planet` the child has opened. */
export function stationsOpenOn(treasures: readonly string[], planet: number): number {
  return planetConfig(planet).stations.filter((s) => treasures.includes(stationKey(s.id, planet))).length;
}

// --------------------------------------------------------------- Residents —

/**
 * A resident waits on about one step in seven of every path (`residentStepsOnPath`,
 * shown on the path like a key — never on a step with another reward) and
 * moves, when that step is passed for the first time, to the planet the child
 * is on. A free game brings one about every seventh level. A planet has only four kinds (one per group of galaxies, `RESIDENT_KINDS`),
 * so its folk are a few kinds, many of each. A level played from this step of
 * a path on brings a GROWN resident — bigger, with a little crown; so does a
 * free game once played this many times.
 */
export const GROWN_FROM_STEP = 10;

const RESIDENT_PREFIX = 'res:';

/** The counter (in `progress`) of residents of one kind on one planet; `big` for the grown ones. */
export function residentKey(planet: number, kind: ResidentKind, big = false): string {
  return `${RESIDENT_PREFIX}p${clampPlanet(planet)}:${kind}${big ? ':big' : ''}`;
}

/**
 * Marks that the residents a child earned before residents lay on the path
 * (by the same rule: one per resident step already passed) were brought over.
 */
export const RESIDENTS_SEEDED_KEY = `${RESIDENT_PREFIX}v2`;

export const isResidentKey = (key: string): boolean => key.startsWith(RESIDENT_PREFIX);

/** One kind of resident on a planet and how many of it live there. */
export interface ResidentGroup {
  resident: ResidentDef;
  big: boolean;
  count: number;
}

/** Who lives on planet `planet`: every kind with at least one resident, the grown ones apart. */
export function residentsOn(progress: Readonly<Record<string, number>>, planet: number, lang?: LangCode): ResidentGroup[] {
  return planetResidents(planet, lang).flatMap((resident) =>
    [false, true]
      .map((big) => ({ resident, big, count: Math.max(0, Math.floor(progress[residentKey(planet, resident.kind, big)] ?? 0)) }))
      .filter((group) => group.count > 0),
  );
}

/** How many residents live on planet `planet`. */
export function residentCount(progress: Readonly<Record<string, number>>, planet: number): number {
  return RESIDENT_KINDS.reduce((sum, kind) => sum + Math.max(0, progress[residentKey(planet, kind)] ?? 0) + Math.max(0, progress[residentKey(planet, kind, true)] ?? 0), 0);
}

/**
 * The planet's folk as the child has it: the first `count` residents to arrive
 * are there (the n-th resident brought is always the n-th face of
 * `planetFolk`), the rest still wait. More residents than faces (a child who
 * stays on a planet) are `extra`. The grown ones arrive late on a path, so the
 * last ones here wear the crown.
 */
export interface FolkState {
  here: { resident: FolkDef; big: boolean }[];
  waiting: FolkDef[];
  extra: number;
}

export function folkOn(progress: Readonly<Record<string, number>>, planet: number, lang?: LangCode): FolkState {
  const folk = planetFolk(planet, lang);
  const count = residentCount(progress, planet);
  const big = RESIDENT_KINDS.reduce((sum, kind) => sum + Math.max(0, Math.floor(progress[residentKey(planet, kind, true)] ?? 0)), 0);
  const shown = Math.min(count, folk.length);
  return {
    here: folk.slice(0, shown).map((resident, i) => ({ resident, big: i >= shown - Math.min(big, shown) })),
    waiting: folk.slice(shown),
    extra: Math.max(0, count - folk.length),
  };
}

/**
 * Who a resident step ahead on a path would bring: the faces planet `planet`
 * still needs, handed out in path order (`ahead` = resident steps between the
 * child and this one). None once the planet has everyone it asks for — a path
 * never shows a face twice.
 */
export function nextFolk(progress: Readonly<Record<string, number>>, planet: number, lang?: LangCode, ahead = 0): FolkDef | undefined {
  return planetFolk(planet, lang)[residentCount(progress, planet) + ahead];
}

/** Whether planet `planet` still waits for residents: only then a step or a free game brings one. */
export const folkWanted = (progress: Readonly<Record<string, number>>, planet: number): boolean =>
  residentCount(progress, planet) < planetFolk(planet).length;

/**
 * Where a resident was found: `res:at:<game>:<step>` holds `planet × 100 + order`,
 * so a passed step of a path keeps showing the very face it brought.
 */
export const residentAtKey = (game: string, step: number): string => `${RESIDENT_PREFIX}at:${game}:${step}`;
export const residentAtValue = (planet: number, order: number): number => clampPlanet(planet) * 100 + order;

/** The face found on step `step` of path `game`, if the child's save remembers it. */
export function residentFoundAt(progress: Readonly<Record<string, number>>, game: string, step: number, lang?: LangCode): FolkDef | undefined {
  const value = Math.floor(progress[residentAtKey(game, step)] ?? 0);
  if (value < 100) return undefined;
  return planetFolk(Math.floor(value / 100), lang)[(value % 100) - 1];
}

/** Residents planet `planet` asks for before the child may fly on (`galaxies/`). */
export const residentsNeeded = (planet: number): number => planetConfig(planet).needs.residents;

/**
 * Whether finishing a level brings a resident, and a grown one. On a path: the
 * level of a step that carries one, played while that step is the frontier and
 * was never passed before (`reached` — the furthest step ever reached: a replay,
 * or the same step again after a parent moved the frontier back, brings nobody).
 * In a free game: the `plays`-th level, if the draw gives it one.
 */
export function residentOfLevel(input: { game: string; free: boolean; steps: number; playedStep: number; frontier: number; reached?: number; plays: number }): { big: boolean } | null {
  if (input.free) return freeResidentAt(input.game, input.plays, KEYS_PER_FREE_GAME) ? { big: input.plays >= GROWN_FROM_STEP } : null;
  if (input.playedStep !== input.frontier || input.playedStep < (input.reached ?? input.frontier)) return null;
  if (!hasResident(input.game, input.playedStep, input.steps)) return null;
  return { big: input.playedStep >= GROWN_FROM_STEP };
}

/** The residents a game has brought so far by the rules above: one per resident step passed (or level played). */
export function residentsOfGame(g: GameProgress): { big: boolean }[] {
  if (g.free) {
    return Array.from({ length: Math.max(0, g.plays) }, (_, i) => i + 1)
      .filter((play) => freeResidentAt(g.id, play, KEYS_PER_FREE_GAME))
      .map((play) => ({ big: play >= GROWN_FROM_STEP }));
  }
  const passed = Math.min(g.steps, Math.max(0, g.step)) - 1;
  return residentStepsOnPath(g.id, g.steps)
    .filter((s) => s <= passed)
    .map((s) => ({ big: s >= GROWN_FROM_STEP }));
}

// ------------------------------------------------------------ The solar system —

/** Stations of knowledge that must be open on planet `planet` before leaving it (`galaxies/`); never more than stand there. */
export const stationsToOpen = (planet: number): number => Math.min(planetConfig(planet).stations.length, planetConfig(planet).needs.stations);
/**
 * The share of the theme's treasure collection planet `planet` asks for
 * (`galaxies/`). A chest waits on every third path step and always holds a
 * treasure still missing, so treasures come quickly.
 */
export const treasuresShare = (planet: number): number => planetConfig(planet).needs.treasures;

/** One line of the "before you fly on" list: how much there is and how much is needed. */
export interface Need {
  have: number;
  need: number;
  done: boolean;
}

export interface PlanetNeeds {
  /** Everything of the planet built: buildings, the grand build, decorations. */
  built: Need;
  spaceport: boolean;
  /** Stations of knowledge opened on this planet. */
  stations: Need;
  /** Residents living on this planet. */
  residents: Need;
  treasures: Need;
  /** All of it — the next planet (or, from the last one, the Sun) is open. */
  done: boolean;
}

const need = (have: number, wanted: number): Need => ({ have: Math.min(have, wanted), need: wanted, done: have >= wanted });

/**
 * What a planet asks for before the child may fly on: not the spaceport
 * alone, but nearly everything the planet has to give — its buildings, most
 * of its stations of knowledge, residents and treasures.
 */
export function planetNeeds(input: {
  planet: number;
  itemsOwned: number;
  itemsTotal: number;
  spaceport: boolean;
  /** Stations of knowledge opened on this planet. */
  stationsOpen: number;
  /** Residents living on this planet. */
  residents: number;
  treasuresFound: number;
  treasuresTotal: number;
}): PlanetNeeds {
  const { planet } = input;
  const built = need(input.itemsOwned, input.itemsTotal);
  const stations = need(input.stationsOpen, stationsToOpen(planet));
  const residentsNeed = need(input.residents, residentsNeeded(planet));
  const treasures = need(input.treasuresFound, Math.ceil(input.treasuresTotal * treasuresShare(planet)));
  return {
    built,
    spaceport: input.spaceport,
    stations,
    residents: residentsNeed,
    treasures,
    done: built.done && input.spaceport && stations.done && residentsNeed.done && treasures.done,
  };
}

/**
 * The furthest planet (1-based) the child may build on: each planet opens
 * when the one before it is done. A planet with something already standing on
 * it stays open even if a building further back is later sold.
 */
export function frontierPlanet(done: readonly boolean[], started: readonly boolean[]): number {
  let frontier = 1;
  for (let planet = 2; planet <= PLANET_COUNT; planet += 1) {
    if (done[planet - 2] || started[planet - 1]) frontier = planet;
    else break;
  }
  return frontier;
}

/** One planet of the system as the rules see it: what stands on it and what it still asks for. */
export interface PlanetProgress {
  planet: number;
  items: ShopItem[];
  owned: Set<string>;
  needs: PlanetNeeds;
}

/**
 * Every planet of the child's system and how far they have flown — from the
 * save alone, the same in the store and on the screen. `treasures` is the
 * best share of a theme's collection the child has found (whichever theme it
 * was found in: treasures, like everything else, do not tie a planet to a theme).
 */
export function solarSystem(input: {
  treasures: readonly string[];
  progress: Readonly<Record<string, number>>;
  treasuresFound: number;
  treasuresTotal: number;
  itemsOf: (planet: number) => ShopItem[];
}): { planets: PlanetProgress[]; frontier: number; sunReached: boolean } {
  const planets = WORLD_PLANETS.map((_, i): PlanetProgress => {
    const planet = i + 1;
    const items = input.itemsOf(planet);
    const owned = new Set(items.filter((item) => input.treasures.includes(ownedKey(item.id, planet))).map((item) => item.id));
    const needs = planetNeeds({
      planet,
      itemsOwned: owned.size,
      itemsTotal: items.length,
      spaceport: owned.has(SPACEPORT_ID),
      stationsOpen: stationsOpenOn(input.treasures, planet),
      residents: residentCount(input.progress, planet),
      treasuresFound: input.treasuresFound,
      treasuresTotal: input.treasuresTotal,
    });
    return { planet, items, owned, needs };
  });
  const frontier = frontierPlanet(
    planets.map((p) => p.needs.done),
    planets.map((p) => p.owned.size > 0 || residentCount(input.progress, p.planet) > 0),
  );
  return { planets, frontier, sunReached: planets[PLANET_COUNT - 1].needs.done };
}
