import { moduleRegistry } from '@/core/game/kernel/ModuleRegistry';
import { speaks, subFor, type LearningModule, type SubCategory } from '@/core/game/kernel/types';
import { DEFAULT_LANG, type LangCode } from '@/core/language';

/** A single catalog card: one subject sub-category offered by a module. */
export interface CatalogEntry {
  module: LearningModule;
  sub: SubCategory;
}

/** Only subject filtering remains — difficulty now lives on the learning path. */
export interface CatalogFilters {
  subjectId: string | 'all';
}

export const DEFAULT_FILTERS: CatalogFilters = {
  subjectId: 'all',
};

/**
 * Flattens every registered module's sub-categories into catalog entries: the
 * games whose content exists in `lang`, their cards worded in it.
 */
export function buildCatalog(lang: LangCode = DEFAULT_LANG, country?: string | null): CatalogEntry[] {
  return moduleRegistry.getAll(lang).flatMap((module) =>
    module.subCategories.filter((sub) => speaks(sub, lang)).flatMap((sub) => {
      // For a child of a country (`null` — none known): a game of one country's people is named for it, or left out.
      const shown = country === undefined ? sub : subFor(sub, country);
      return shown ? [{ module, sub: shown }] : [];
    }),
  );
}

/** Pure filter — keeps the Hub component declarative. */
export function filterCatalog(entries: CatalogEntry[], f: CatalogFilters): CatalogEntry[] {
  return entries.filter(({ module }) => f.subjectId === 'all' || module.id === f.subjectId);
}
