import { gameFile } from '@/core/app/portal';
import type { PlanetConfig } from './planetConfig';

/** Every planet's file (`planets/<galaxy>.json`): a new file is a new planet on the orbit. */
const FILES = import.meta.glob<PlanetConfig>('./planets/*.json', { eager: true, import: 'default' });

const PLANETS: ReadonlyMap<string, PlanetConfig> = new Map(Object.values(FILES).map((p) => [p.galaxy, p]));

/** The planet of a galaxy, or nothing when it has no file or is hidden. */
export function planetOf(galaxyId: string): PlanetConfig | undefined {
  const p = PLANETS.get(galaxyId);
  return p && p.visible ? p : undefined;
}

/** The galaxies that stand on the orbit, in the planets' order. */
export function onOrbit<T extends { id: string }>(galaxies: readonly T[]): T[] {
  return galaxies.filter((g) => planetOf(g.id)).sort((a, b) => planetOf(a.id)!.order - planetOf(b.id)!.order);
}

/** A planet's picture in a theme: the theme's own, else the galaxy theme's, else none (the scene draws the icon). */
export function planetImage(galaxyId: string, themeId: string): string | null {
  const images = PLANETS.get(galaxyId)?.images ?? {};
  const path = images[themeId] ?? images.galaxy;
  return path ? gameFile(path) : null;
}

/** The planet's own text in a language (its file's `name` or `say`). */
export function planetText(galaxyId: string, field: 'name' | 'say', lang: string): string {
  const texts = PLANETS.get(galaxyId)?.[field];
  return (texts && (texts[lang as keyof typeof texts] ?? texts.uk)) ?? galaxyId;
}
