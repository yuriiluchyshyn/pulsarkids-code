import { useMemo } from 'react';
import { childCountryOf, useGameStore } from '@/core/child/store/useGameStore';
import { useGameLang } from '@/core/translator';
import type { LangCode } from '@/core/language';
import { keysOf } from './games';
import { stationsOf, type StationDef } from './stations';
import { systemOf } from './system';
import {
  PLANET_COUNT,
  planetName,
  WORLD_PLANETS,
  balanceOf,
  planetResidents,
  residentCount,
  residentsOn,
  shopState,
  spentOn,
  stationCost,
  stationKey,
  type ItemState,
  type PlanetNeeds,
  type ResidentDef,
  type ResidentGroup,
  type WorldPlanetId,
} from './world';

/** A station of knowledge on one planet, as it stands for this child. */
export interface StationState {
  station: StationDef;
  /** Keys of knowledge it takes to open here. */
  cost: number;
  status: 'open' | 'affordable' | 'saving';
  /** Keys still missing (0 unless `saving`). */
  missing: number;
}

/** One planet of the child's solar system, outermost first. */
export interface SystemPlanet {
  /** 1-based place on the way to the Sun. */
  planet: number;
  id: WorldPlanetId;
  name: string;
  /** The child may build here. */
  open: boolean;
  /** Everything it asks for is done — or the child has already flown past it. */
  done: boolean;
  /** What it asks for before the child may fly on. */
  needs: PlanetNeeds;
  /** Every buildable item of this planet with its status for this child. */
  items: ItemState[];
  /** Who lives there. */
  residents: ResidentGroup[];
}

export interface World {
  /** The planet being looked at (1-based) and what it is called. */
  planet: number;
  planetId: WorldPlanetId;
  planetName: string;
  /** The child may build on the planet being looked at (a closed one can only be looked at). */
  open: boolean;
  /** The furthest planet the child may build on — where new residents arrive. */
  frontier: number;
  /** All eight planets, outermost first. */
  system: SystemPlanet[];
  /** What the planet being looked at asks for before the child may fly on. */
  needs: PlanetNeeds;
  /** The last planet is done: the child has reached the Sun. */
  sunReached: boolean;
  /** Every buildable item of this planet with its status for this child. */
  items: ItemState[];
  /** Artifacts the child can spend now (earned − spent). */
  balance: number;
  spent: number;
  buildingsOwned: number;
  buildingsTotal: number;
  /** The stations of knowledge of the planet being looked at. */
  stations: StationState[];
  /** Keys of knowledge the child can exchange now (earned − spent on stations). */
  keys: number;
  /** Who lives on the planet being looked at, kind by kind. */
  residents: ResidentGroup[];
  /** How many live there. */
  residentCount: number;
  /** The four kinds of folk this planet has. */
  residentKinds: ResidentDef[];
}

/**
 * The active child's world, derived live from their save. `viewPlanet` is the
 * planet to show (1-based) — any of the eight, a closed one too; by default
 * the furthest one the child has reached. `lang` is the language its names
 * are in — the game's own unless another is asked for (the voice's, when the
 * voice speaks another language than the screen). Nothing here depends on the
 * theme: every planet has its own things.
 */
export function useWorld(viewPlanet?: number, lang?: LangCode): World {
  const gameLang = useGameLang();
  const words = lang ?? gameLang;
  const artifacts = useGameStore((s) => s.artifacts);
  const progress = useGameStore((s) => s.progress);
  const treasures = useGameStore((s) => s.treasures);
  const country = useGameStore(childCountryOf);

  return useMemo(() => {
    const balance = balanceOf(artifacts, treasures);
    const keys = keysOf(progress, treasures, country);
    const stationsOn = (planet: number): StationState[] =>
      stationsOf(planet, words).map((station) => {
        const cost = stationCost(station.id, planet);
        if (treasures.includes(stationKey(station.id, planet))) return { station, cost, status: 'open', missing: 0 };
        return keys >= cost ? { station, cost, status: 'affordable', missing: 0 } : { station, cost, status: 'saving', missing: cost - keys };
      });

    const { planets, frontier, sunReached } = systemOf({ treasures, progress }, words);
    const shown = planets[Math.max(1, Math.min(PLANET_COUNT, Math.floor(viewPlanet ?? frontier))) - 1];

    const system = planets.map((p): SystemPlanet => ({
      planet: p.planet,
      id: WORLD_PLANETS[p.planet - 1],
      name: planetName(WORLD_PLANETS[p.planet - 1], words),
      open: p.planet <= frontier,
      done: p.needs.done || p.planet < frontier,
      needs: p.needs,
      items: shopState(p.items, p.owned, balance),
      residents: residentsOn(progress, p.planet, words),
    }));
    const here = system[shown.planet - 1];
    const buildings = here.items.filter((i) => i.item.kind === 'building');
    return {
      planet: shown.planet,
      planetId: here.id,
      planetName: here.name,
      open: here.open,
      frontier,
      system,
      needs: here.needs,
      sunReached,
      items: here.items,
      balance,
      spent: spentOn(treasures),
      buildingsOwned: buildings.filter((b) => b.status === 'owned').length,
      buildingsTotal: buildings.length,
      stations: stationsOn(shown.planet),
      keys,
      residents: here.residents,
      residentCount: residentCount(progress, shown.planet),
      residentKinds: planetResidents(shown.planet, words),
    };
  }, [artifacts, progress, treasures, viewPlanet, words, country]);
}
