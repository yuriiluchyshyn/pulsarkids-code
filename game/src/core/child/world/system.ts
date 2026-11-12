import { THEME_LIST } from '@/core/theme/themes';
import { treasureKey } from '@/core/child/progress/treasures';
import type { LangCode } from '@/core/language';
import { planetItems, solarSystem } from './world';

/**
 * The best share of a theme's treasure collection the child has found — in
 * whichever theme they found it. Treasures belong to a theme (a lego child
 * finds bricks, a unicorn child horseshoes), but how far the child has flown
 * must not change when the theme does.
 */
export function bestTreasures(treasures: readonly string[]): { found: number; total: number } {
  let best = { found: 0, total: THEME_LIST[0]?.treasures.length ?? 1 };
  for (const spec of THEME_LIST) {
    const found = spec.treasures.filter((t) => treasures.includes(treasureKey(spec.id, t.id))).length;
    const total = Math.max(1, spec.treasures.length);
    if (found / total > best.found / best.total) best = { found, total };
  }
  return best;
}

/** The child's solar system from their save (see `solarSystem`), its things named in `lang`. */
export function systemOf(save: { treasures: readonly string[]; progress: Readonly<Record<string, number>> }, lang?: LangCode) {
  const { found, total } = bestTreasures(save.treasures);
  return solarSystem({
    treasures: save.treasures,
    progress: save.progress,
    treasuresFound: found,
    treasuresTotal: total,
    itemsOf: (planet) => planetItems(planet, lang),
  });
}
