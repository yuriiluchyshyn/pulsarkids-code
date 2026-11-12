/**
 * What every planet of the child's world is made of — its OWN buildings,
 * decorations and residents, in its own spirit (ice and the aurora on Uranus,
 * rings and the harvest on Saturn, red rock and rovers on Mars). Lists differ
 * in length from planet to planet. A theme no longer has any say here: it only
 * dresses the screen (colours, mascot, artifact).
 *
 * Each thing names a SHAPE (how it is drawn — `components/world/art`), and the
 * planet's own style paints it, so a lighthouse on Neptune and one on Mercury
 * are two different pictures. Names are in `locales/app/<lang>/world.json` →
 * `planetWorlds.<planet>`, in the order of the lists here.
 *
 * Pure data (no React, no `@/` imports): the world's rules are tested under `node --test`.
 */
import type { LangCode } from '../../language/types.ts';
import UK from '../../../locales/app/uk/world.json' with { type: 'json' };
import EN from '../../../locales/app/en/world.json' with { type: 'json' };
import PL from '../../../locales/app/pl/world.json' with { type: 'json' };

export const PLANET_IDS = ['neptune', 'uranus', 'saturn', 'jupiter', 'mars', 'earth', 'venus', 'mercury'] as const;
export type PlanetId = (typeof PLANET_IDS)[number];

/** How a building is drawn. */
export type BuildingShape =
  | 'house' | 'igloo' | 'hut' | 'tower' | 'lighthouse' | 'windmill' | 'dome' | 'greenhouse' | 'observatory'
  | 'bridge' | 'factory' | 'castle' | 'arena' | 'palace' | 'ringhouse' | 'balloon' | 'wheel' | 'antenna'
  | 'solar' | 'barn' | 'hangar' | 'mine' | 'citydome' | 'cloudhouse' | 'cloudpalace' | 'clocktower' | 'crown';

/** How a decoration is drawn. */
export type DecorShape =
  | 'crystal' | 'lamp' | 'flag' | 'rock' | 'pinwheel' | 'geyser' | 'snowman' | 'tree' | 'fir' | 'arch' | 'wheat'
  | 'fountain' | 'statue' | 'rover' | 'flower' | 'mushroom' | 'beehive' | 'cloud' | 'kite' | 'shell' | 'panel'
  | 'whirl' | 'volcano';

/** The spaceport and the stations of knowledge stand on every planet, drawn in its style. */
export type SpecialShape = 'spaceport' | 'station';

export type ArtShape = BuildingShape | DecorShape | SpecialShape;

/**
 * Which kind of resident a game brings: games are grouped by their galaxy, so
 * a new game or galaxy only joins a group — the world is never tied to a game.
 */
export const RESIDENT_KINDS = ['num', 'word', 'nature', 'star'] as const;
export type ResidentKind = (typeof RESIDENT_KINDS)[number];

const KIND_OF_MODULE: Record<string, ResidentKind> = {
  math: 'num',
  logic: 'num',
  language: 'word',
  history: 'word',
  art: 'word',
  ecology: 'nature',
  nature: 'nature',
  observation: 'nature',
  geography: 'nature',
  astronomy: 'star',
};

/** The kind of resident a level of this module brings (a galaxy not listed brings star-folk). */
export const residentKindOf = (moduleId: string): ResidentKind => KIND_OF_MODULE[moduleId] ?? 'star';

/** How a resident looks: a little creature put together from a few parts. */
export interface CreatureLook {
  body: 'blob' | 'round' | 'tall' | 'bean' | 'drop' | 'star';
  color: string;
  belly: string;
  eyes: 1 | 2 | 3;
  top: 'antenna' | 'horns' | 'ears' | 'fins' | 'crystal' | 'leaf' | 'flame' | 'ring' | 'petals' | 'none';
  mark: 'spots' | 'stripes' | 'freckles' | 'none';
  tail?: boolean;
}

interface PlanetDef {
  /** In building order; the LAST one is the planet's grand build, raised when all the others stand. */
  buildings: BuildingShape[];
  /** Cheapest first. */
  decor: DecorShape[];
  /** One look per resident kind, in the order of `RESIDENT_KINDS`. */
  residents: Record<ResidentKind, CreatureLook>;
}

const PLANETS: Record<PlanetId, PlanetDef> = {
  // Deep blue, the strongest winds of the Solar System, an ocean under the ice.
  neptune: {
    buildings: ['house', 'windmill', 'lighthouse', 'greenhouse', 'dome', 'tower', 'bridge', 'palace'],
    decor: ['crystal', 'lamp', 'flag', 'shell', 'pinwheel', 'geyser'],
    residents: {
      num: { body: 'drop', color: '#3b82f6', belly: '#bfdbfe', eyes: 2, top: 'fins', mark: 'none' },
      word: { body: 'round', color: '#14b8a6', belly: '#ccfbf1', eyes: 2, top: 'none', mark: 'spots' },
      nature: { body: 'bean', color: '#a78bfa', belly: '#ede9fe', eyes: 2, top: 'antenna', mark: 'stripes' },
      star: { body: 'blob', color: '#38bdf8', belly: '#e0f2fe', eyes: 1, top: 'ring', mark: 'none' },
    },
  },
  // The ice giant on its side: frost, icicles and the aurora; its moons bear Shakespeare's names.
  uranus: {
    buildings: ['igloo', 'house', 'hut', 'tower', 'bridge', 'observatory', 'palace'],
    decor: ['snowman', 'crystal', 'fir', 'lamp', 'flag', 'rock', 'arch'],
    residents: {
      num: { body: 'round', color: '#e0f2fe', belly: '#ffffff', eyes: 2, top: 'ears', mark: 'none' },
      word: { body: 'tall', color: '#67e8f9', belly: '#ecfeff', eyes: 2, top: 'crystal', mark: 'none' },
      nature: { body: 'blob', color: '#f8fafc', belly: '#cbd5e1', eyes: 2, top: 'ears', mark: 'freckles', tail: true },
      star: { body: 'star', color: '#5eead4', belly: '#f0fdfa', eyes: 2, top: 'antenna', mark: 'none' },
    },
  },
  // Golden rings, lighter than water; named after the god of time and harvest.
  saturn: {
    buildings: ['ringhouse', 'tower', 'balloon', 'windmill', 'dome', 'barn', 'clocktower', 'wheel', 'palace'],
    decor: ['arch', 'wheat', 'lamp', 'flag', 'crystal', 'fountain'],
    residents: {
      num: { body: 'round', color: '#facc15', belly: '#fef9c3', eyes: 2, top: 'ring', mark: 'none' },
      word: { body: 'bean', color: '#d6a35c', belly: '#fdf2d6', eyes: 2, top: 'none', mark: 'freckles' },
      nature: { body: 'tall', color: '#a3a33a', belly: '#f7f7d0', eyes: 2, top: 'leaf', mark: 'none' },
      star: { body: 'blob', color: '#fb923c', belly: '#ffedd5', eyes: 3, top: 'antenna', mark: 'spots' },
    },
  },
  // The giant: storms, stripes, lightning and the Great Red Spot.
  jupiter: {
    buildings: ['tower', 'dome', 'antenna', 'factory', 'arena', 'lighthouse', 'observatory', 'castle'],
    decor: ['lamp', 'whirl', 'rock', 'flag', 'crystal', 'kite', 'statue', 'fountain'],
    residents: {
      num: { body: 'blob', color: '#f97316', belly: '#fed7aa', eyes: 2, top: 'flame', mark: 'stripes' },
      word: { body: 'round', color: '#d97706', belly: '#fde68a', eyes: 2, top: 'none', mark: 'stripes' },
      nature: { body: 'tall', color: '#facc15', belly: '#fef3c7', eyes: 2, top: 'antenna', mark: 'none' },
      star: { body: 'bean', color: '#dc2626', belly: '#fecaca', eyes: 1, top: 'horns', mark: 'spots' },
    },
  },
  // Red rock and dust, the tallest volcano, rovers and the first settlers' domes.
  mars: {
    buildings: ['dome', 'greenhouse', 'hangar', 'mine', 'solar', 'antenna', 'tower', 'factory', 'observatory', 'citydome'],
    decor: ['rover', 'rock', 'flag', 'panel', 'crystal'],
    residents: {
      num: { body: 'bean', color: '#c2410c', belly: '#fed7aa', eyes: 2, top: 'antenna', mark: 'none' },
      word: { body: 'round', color: '#b45309', belly: '#fde68a', eyes: 3, top: 'none', mark: 'spots' },
      nature: { body: 'blob', color: '#e7a07a', belly: '#fff1e6', eyes: 2, top: 'ears', mark: 'freckles' },
      star: { body: 'drop', color: '#9f1239', belly: '#fecdd3', eyes: 2, top: 'horns', mark: 'none' },
    },
  },
  // Home: green and blue, forests, rivers, farms and towns.
  earth: {
    buildings: ['house', 'windmill', 'lighthouse', 'barn', 'bridge', 'observatory', 'tower', 'palace'],
    decor: ['tree', 'flower', 'fountain', 'lamp', 'rock', 'flag', 'mushroom', 'beehive'],
    residents: {
      num: { body: 'round', color: '#22c55e', belly: '#dcfce7', eyes: 2, top: 'leaf', mark: 'none' },
      word: { body: 'drop', color: '#0ea5e9', belly: '#e0f2fe', eyes: 2, top: 'none', mark: 'none' },
      nature: { body: 'bean', color: '#f59e0b', belly: '#fef3c7', eyes: 2, top: 'ears', mark: 'spots', tail: true },
      star: { body: 'blob', color: '#cbd5e1', belly: '#f8fafc', eyes: 2, top: 'antenna', mark: 'freckles' },
    },
  },
  // Yellow clouds, the hottest planet, the morning star.
  venus: {
    buildings: ['cloudhouse', 'balloon', 'tower', 'factory', 'dome', 'greenhouse', 'cloudpalace'],
    decor: ['flower', 'volcano', 'lamp', 'crystal', 'flag', 'cloud'],
    residents: {
      num: { body: 'blob', color: '#fde68a', belly: '#fffbeb', eyes: 2, top: 'none', mark: 'none' },
      word: { body: 'drop', color: '#f97316', belly: '#ffedd5', eyes: 2, top: 'flame', mark: 'none' },
      nature: { body: 'star', color: '#fbbf24', belly: '#fef9c3', eyes: 2, top: 'none', mark: 'freckles' },
      star: { body: 'round', color: '#f472b6', belly: '#fce7f3', eyes: 2, top: 'petals', mark: 'none' },
    },
  },
  // Closest to the Sun: scorching days, icy shadows, craters and copper.
  mercury: {
    buildings: ['dome', 'tower', 'solar', 'hut', 'house', 'factory', 'lighthouse', 'clocktower', 'crown'],
    decor: ['panel', 'rock', 'flag', 'lamp', 'crystal'],
    residents: {
      num: { body: 'tall', color: '#94a3b8', belly: '#e2e8f0', eyes: 2, top: 'antenna', mark: 'stripes' },
      word: { body: 'bean', color: '#64748b', belly: '#cbd5e1', eyes: 1, top: 'none', mark: 'none' },
      nature: { body: 'round', color: '#c2783c', belly: '#fde4cf', eyes: 2, top: 'horns', mark: 'spots' },
      star: { body: 'star', color: '#fbbf24', belly: '#fffbeb', eyes: 2, top: 'none', mark: 'none' },
    },
  },
};

// ---------------------------------------------------------------- Prices —

/** The spaceport: the building that opens the way to the next planet. */
export const SPACEPORT_ID = 'sp';
export const SPACEPORT_COST = 650;
/** The planet's grand build: the last building, raised when every other one stands. */
export const GRAND_ID = 'gr';
export const GRAND_COST = 800;
/** The cheapest and the dearest of a planet's ordinary buildings, and of its decorations. */
const BUILDING_RANGE = [30, 500] as const;
const DECOR_RANGE = [10, 60] as const;

/** How much dearer everything is on planet `planet` (1-based) than on the first. */
export function planetFactor(planet: number): number {
  return 1 + 0.25 * (clampPlanet(planet) - 1);
}

export const clampPlanet = (planet: number): number => Math.max(1, Math.min(PLANET_IDS.length, Math.floor(planet) || 1));
export const planetIdOf = (planet: number): PlanetId => PLANET_IDS[clampPlanet(planet) - 1];

/** A rising curve from `lo` to `hi` over `count` steps: each step the same share dearer. */
function curve(index: number, count: number, [lo, hi]: readonly [number, number]): number {
  if (count <= 1) return lo;
  return Math.round(lo * (hi / lo) ** (index / (count - 1)));
}

export type ItemKind = 'building' | 'decor';

export interface ShopItem {
  id: string;
  name: string;
  kind: ItemKind;
  shape: ArtShape;
  /** The planet whose style paints it. */
  planet: PlanetId;
  cost: number;
}

export interface ResidentDef {
  kind: ResidentKind;
  name: string;
  look: CreatureLook;
  planet: PlanetId;
}

interface PlanetWords {
  buildings: string[];
  decor: string[];
  residents: string[];
}

type WorldJson = { planetWorlds: Record<PlanetId, PlanetWords>; spaceport: string };
const WORDS: Record<LangCode, WorldJson> = { uk: UK as unknown as WorldJson, en: EN as unknown as WorldJson, pl: PL as unknown as WorldJson };

const wordsOf = (lang?: LangCode): WorldJson => WORDS[lang ?? 'uk'] ?? WORDS.uk;
const spaceportName = (lang?: LangCode): string => wordsOf(lang).spaceport ?? WORDS.uk.spaceport;

/** Ids: ordinary buildings `b0…`, then the spaceport `sp` and the grand build `gr`; decorations `d0…`. */
export const buildingId = (index: number): string => `b${index}`;
export const decorId = (index: number): string => `d${index}`;

/**
 * Everything that can be built on planet `planet` (1-based), named in `lang`:
 * its ordinary buildings, the spaceport, the grand build, then its decorations.
 */
export function planetItems(planet: number, lang?: LangCode): ShopItem[] {
  const id = planetIdOf(planet);
  const def = PLANETS[id];
  const words = wordsOf(lang).planetWorlds[id];
  const uk = WORDS.uk.planetWorlds[id];
  const factor = planetFactor(planet);
  const scaled = (base: number) => Math.round(base * factor);
  const ordinary = def.buildings.slice(0, -1);
  const grandShape = def.buildings[def.buildings.length - 1];
  const nameOf = (list: 'buildings' | 'decor', i: number) => words?.[list]?.[i] ?? uk[list][i];
  return [
    ...ordinary.map((shape, i): ShopItem => ({ id: buildingId(i), name: nameOf('buildings', i), kind: 'building', shape, planet: id, cost: scaled(curve(i, ordinary.length, BUILDING_RANGE)) })),
    { id: SPACEPORT_ID, name: spaceportName(lang), kind: 'building', shape: 'spaceport', planet: id, cost: scaled(SPACEPORT_COST) },
    { id: GRAND_ID, name: nameOf('buildings', def.buildings.length - 1), kind: 'building', shape: grandShape, planet: id, cost: scaled(GRAND_COST) },
    ...def.decor.map((shape, i): ShopItem => ({ id: decorId(i), name: nameOf('decor', i), kind: 'decor', shape, planet: id, cost: scaled(curve(i, def.decor.length, DECOR_RANGE)) })),
  ];
}

/** What item `id` costs on planet `planet` — 0 when the planet has no such item. */
export function itemCost(id: string, planet = 1): number {
  return planetItems(planet).find((item) => item.id === id)?.cost ?? 0;
}

/** The planet's four kinds of residents, named in `lang`, in the order of `RESIDENT_KINDS`. */
export function planetResidents(planet: number, lang?: LangCode): ResidentDef[] {
  const id = planetIdOf(planet);
  const words = wordsOf(lang).planetWorlds[id]?.residents ?? WORDS.uk.planetWorlds[id].residents;
  return RESIDENT_KINDS.map((kind, i) => ({ kind, name: words[i] ?? WORDS.uk.planetWorlds[id].residents[i], look: PLANETS[id].residents[kind], planet: id }));
}
