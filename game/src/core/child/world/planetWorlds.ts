/**
 * What every planet of the child's world is made of — its OWN buildings,
 * decorations and residents, in its own spirit (ice and the aurora on Uranus,
 * rings and the harvest on Saturn, red rock and rovers on Mars). Lists differ
 * in length from planet to planet. A theme no longer has any say here: it only
 * dresses the screen (colours, mascot, artifact).
 *
 * WHAT stands on a planet, how it looks and what it costs is the galaxy's
 * config (`galaxies/milkyWay.ts`); this module only reads it and names the
 * things in the child's language (`locales/app/<lang>/world.json` →
 * `planetWorlds.<planet>`, keyed by the same ids).
 *
 * Each thing names a SHAPE (how it is drawn — `components/world/art`), and the
 * planet's own style paints it, so a lighthouse on Neptune and one on Mercury
 * are two different pictures.
 *
 * Pure data (no React, no `@/` imports): the world's rules are tested under `node --test`.
 */
import type { LangCode } from '../../language/types.ts';
import UK from '../../../locales/app/uk/world.json' with { type: 'json' };
import EN from '../../../locales/app/en/world.json' with { type: 'json' };
import PL from '../../../locales/app/pl/world.json' with { type: 'json' };
import { GALAXY, type BuildingShape, type CreatureLook, type DecorShape, type PlanetConfig, type ResidentKind } from './galaxies/index.ts';

export type { BuildingShape, CreatureLook, DecorShape, ResidentKind } from './galaxies/index.ts';

export type PlanetId = (typeof GALAXY.planets)[number]['id'];
/** The planets of the galaxy, in the order they are travelled (`galaxies/`). */
export const PLANET_IDS: readonly PlanetId[] = GALAXY.planets.map((p) => p.id);

/** The spaceport and the stations of knowledge stand on every planet, drawn in its style. */
export type SpecialShape = 'spaceport' | 'station';

export type ArtShape = BuildingShape | DecorShape | SpecialShape;

/**
 * Which kind of resident a game brings: games are grouped by their galaxy, so
 * a new game or galaxy only joins a group — the world is never tied to a game.
 */
export const RESIDENT_KINDS: readonly ResidentKind[] = ['num', 'word', 'nature', 'star'];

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

/** The spaceport: the building that opens the way to the next planet. */
export const SPACEPORT_ID = 'sp';
/** The planet's grand build: the last building, raised when every other one stands. */
export const GRAND_ID = 'gr';

export const clampPlanet = (planet: number): number => Math.max(1, Math.min(PLANET_IDS.length, Math.floor(planet) || 1));
export const planetIdOf = (planet: number): PlanetId => PLANET_IDS[clampPlanet(planet) - 1];
/** The galaxy's config of planet `planet` (1-based; clamped): everything on it and what it asks for. */
export const planetConfig = (planet: number): PlanetConfig => GALAXY.planets[clampPlanet(planet) - 1];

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

type Names = Readonly<Record<string, string>>;
interface PlanetWords {
  buildings: Names;
  decor: Names;
  residents: Names;
}

type WorldJson = { planetWorlds: Record<string, PlanetWords>; spaceport: string };
const WORDS: Record<LangCode, WorldJson> = { uk: UK as unknown as WorldJson, en: EN as unknown as WorldJson, pl: PL as unknown as WorldJson };

const wordsOf = (lang?: LangCode): WorldJson => WORDS[lang ?? 'uk'] ?? WORDS.uk;
const spaceportName = (lang?: LangCode): string => wordsOf(lang).spaceport ?? WORDS.uk.spaceport;

/** The name of a thing of planet `planet` in `lang`; Ukrainian when the language has none, the id when nobody named it. */
function nameOf(planet: PlanetId, list: keyof PlanetWords, id: string, lang?: LangCode): string {
  return wordsOf(lang).planetWorlds[planet]?.[list]?.[id] ?? WORDS.uk.planetWorlds[planet]?.[list]?.[id] ?? id;
}

/**
 * Everything that can be built on planet `planet` (1-based), named in `lang`:
 * its ordinary buildings, the spaceport, the grand build, then its decorations.
 */
export function planetItems(planet: number, lang?: LangCode): ShopItem[] {
  const id = planetIdOf(planet);
  const config = planetConfig(planet);
  return [
    ...config.buildings.map((b): ShopItem => ({ id: b.id, name: nameOf(id, 'buildings', b.id, lang), kind: 'building', shape: b.shape, planet: id, cost: b.cost })),
    { id: SPACEPORT_ID, name: spaceportName(lang), kind: 'building', shape: 'spaceport', planet: id, cost: config.spaceport },
    { id: GRAND_ID, name: nameOf(id, 'buildings', GRAND_ID, lang), kind: 'building', shape: config.grand.shape, planet: id, cost: config.grand.cost },
    ...config.decor.map((d): ShopItem => ({ id: d.id, name: nameOf(id, 'decor', d.id, lang), kind: 'decor', shape: d.shape, planet: id, cost: d.cost })),
  ];
}

/** What item `id` costs on planet `planet` — 0 when the planet has no such item. */
export function itemCost(id: string, planet = 1): number {
  return planetItems(planet).find((item) => item.id === id)?.cost ?? 0;
}

/** The planet's four kinds of residents, named in `lang`, in the order of `RESIDENT_KINDS`. */
export function planetResidents(planet: number, lang?: LangCode): ResidentDef[] {
  const id = planetIdOf(planet);
  const looks = planetConfig(planet).residents;
  return RESIDENT_KINDS.map((kind) => ({ kind, name: nameOf(id, 'residents', kind, lang), look: looks[kind], planet: id }));
}

/** One resident of a planet's folk: a face of its own, with its own name and picture. */
export interface FolkDef {
  /** `num` / `word` / `nature` / `star` for the first four, `r5`, `r6`… for the rest. */
  id: string;
  name: string;
  look: CreatureLook;
  planet: PlanetId;
  /** Its place in the planet's folk, from 1: the n-th resident to arrive. */
  order: number;
}

/**
 * Everyone who may live on planet `planet`, named in `lang`, in the order they
 * arrive: the four kinds first, then the planet's own folk — as many as the
 * planet asks for (`needs.residents`).
 */
export function planetFolk(planet: number, lang?: LangCode): FolkDef[] {
  const id = planetIdOf(planet);
  const config = planetConfig(planet);
  const all = [...RESIDENT_KINDS.map((kind) => ({ id: kind as string, look: config.residents[kind] })), ...config.folk];
  return all.map((r, i) => ({ id: r.id, name: nameOf(id, 'residents', r.id, lang), look: r.look, planet: id, order: i + 1 }));
}
