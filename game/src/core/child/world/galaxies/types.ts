/**
 * What a galaxy of the child's world is made of: its planets, and on every
 * planet every reward — what it is, how it looks and what it costs — and what
 * the planet asks for before the child may fly on. A new galaxy is a new file
 * beside `milkyWay.ts` with the same shape; the world's rules (`world.ts`,
 * `planetWorlds.ts`, `stations.ts`) only read it and keep no numbers of their own.
 *
 * Names are not here: they live in `locales/app/<lang>/world.json`, keyed by
 * the reward's id (`planetWorlds.<planet>.buildings.<id>`, `….decor.<id>`,
 * `….residents.<kind>`, and the stations' `<id>` → `{ name, about }`).
 *
 * Pure types (no imports) so the config runs under `node --test`.
 */

/** How a building is drawn (`components/world/art`). */
export type BuildingShape =
  | 'house' | 'igloo' | 'hut' | 'tower' | 'lighthouse' | 'windmill' | 'dome' | 'greenhouse' | 'observatory'
  | 'bridge' | 'factory' | 'castle' | 'arena' | 'palace' | 'ringhouse' | 'balloon' | 'wheel' | 'antenna'
  | 'solar' | 'barn' | 'hangar' | 'mine' | 'citydome' | 'cloudhouse' | 'cloudpalace' | 'clocktower' | 'crown';
/** How a decoration is drawn. */
export type DecorShape =
  | 'crystal' | 'lamp' | 'flag' | 'rock' | 'pinwheel' | 'geyser' | 'snowman' | 'tree' | 'fir' | 'arch' | 'wheat'
  | 'fountain' | 'statue' | 'rover' | 'flower' | 'mushroom' | 'beehive' | 'cloud' | 'kite' | 'shell' | 'panel'
  | 'whirl' | 'volcano';
/** The emblem drawn on a station of knowledge (`components/world/art/glyphs.tsx`). */
export type StationGlyph =
  | 'telescope' | 'book' | 'abacus' | 'compass' | 'leaf' | 'vase' | 'puzzle' | 'brush' | 'flask' | 'note'
  | 'snowflake' | 'mask' | 'balance' | 'wind' | 'gem' | 'thermometer' | 'sled' | 'scroll' | 'notes' | 'microscope'
  | 'ring' | 'satellite' | 'balloon' | 'hourglass' | 'wheat' | 'magnet' | 'ruler' | 'wheel' | 'key'
  | 'swirl' | 'trophy' | 'bolt' | 'moon' | 'dumbbell' | 'antenna' | 'rainbow'
  | 'robot' | 'volcano' | 'dune' | 'helmet' | 'sprout' | 'drop' | 'rock' | 'propeller' | 'map' | 'hammer'
  | 'globe' | 'wave' | 'tree' | 'column' | 'speech' | 'violin' | 'heart' | 'recycle' | 'train' | 'stadium'
  | 'flame' | 'cloud' | 'frame' | 'sunrise' | 'mirror' | 'clock' | 'star' | 'flower'
  | 'sun' | 'arrow' | 'envelope' | 'battery' | 'crater' | 'gear' | 'rocket' | 'eye' | 'flag';

/** The four kinds of residents: one per group of galaxies of games (`residentKindOf`). */
export type ResidentKind = 'num' | 'word' | 'nature' | 'star';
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

/**
 * A reward bought on a planet. `id` is what the child's save remembers
 * (`build:p<N>:<id>`, `know:p<N>:<id>`), so:
 *  - never give an id to a different thing — the save would think it is built;
 *  - a reward taken out of the list gives its price back to the purse;
 *  - a new price counts for what is already built too.
 */
export interface Reward<Shape extends string> {
  id: string;
  shape: Shape;
  cost: number;
}

/** One planet: everything on it and what it asks for before the child may fly on. */
export interface PlanetConfig {
  /** The planet's id: its art (`PlanetArt`), its names in `locales/app/<lang>/world.json`. */
  id: string;
  /** Ordinary buildings, in artifacts, in building order. Ids `b…`. */
  buildings: readonly Reward<BuildingShape>[];
  /** The spaceport (id `sp`), in artifacts: the way to the next planet. */
  spaceport: number;
  /** The planet's grand build (id `gr`), in artifacts: raised when every other building stands. */
  grand: { shape: BuildingShape; cost: number };
  /** Decorations, in artifacts, cheapest first. Ids `d…`. */
  decor: readonly Reward<DecorShape>[];
  /** Stations of knowledge, in keys, cheapest first. Ids `k…`. */
  stations: readonly Reward<StationGlyph>[];
  /** How each kind of resident looks on this planet. */
  residents: Readonly<Record<ResidentKind, CreatureLook>>;
  /**
   * The planet's other residents, each one of a kind of its own (ids `r5`, `r6`…).
   * With the four above they are the planet's folk, in the order they arrive:
   * as many as `needs.residents`, so every resident the planet asks for is a new face.
   */
  folk: readonly { id: string; look: CreatureLook }[];
  /** What the planet asks for before the child may fly on (besides everything built and the spaceport). */
  needs: {
    /** Stations of knowledge open on this planet. */
    stations: number;
    /** Residents living on this planet. */
    residents: number;
    /** Share of the theme's treasure collection found (6 / 16 = six of sixteen). */
    treasures: number;
  };
}

export interface GalaxyConfig {
  id: string;
  /** Share of an item's price that selling it returns to the purse. */
  sellRefund: number;
  /** The planets in the order they are travelled. */
  planets: readonly PlanetConfig[];
}
