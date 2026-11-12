import { COUNTRIES } from '@/games/geography/content/countries';
import EN from '@/locales/app/en/games/geography.json';
import PL from '@/locales/app/pl/games/geography.json';
import { DIFFICULTY_AGES, printableDecks } from './engine';

/** A country of the flag game as the site's flag sheet needs it: its flag and its name in every language. */
export interface PrintableFlag {
  id: string;
  flag: string;
  names: { uk: string; en: string; pl: string };
}

/** A country's name as a card shows it: «the Netherlands» → «Netherlands», «Ukraina|Ukrainy» → «Ukraina». */
const bare = (name: string): string => {
  const first = name.split('|')[0].replace(/^the /, '');
  return first.charAt(0).toLocaleUpperCase() + first.slice(1);
};

/**
 * Everything the site's sheet maker prints, written by `scripts/catalog.mjs` into `packages/catalog/src/printables.json`:
 * the arithmetic games' sums by operation and age, and the flag game's countries, most familiar flag first.
 */
export function printablesData() {
  const en: Record<string, string> = EN.data.places.COUNTRIES;
  const pl: Record<string, string> = PL.data.places.COUNTRIES;
  const flags: PrintableFlag[] = COUNTRIES.map((c) => ({ id: c.id, flag: c.flag, names: { uk: c.name, en: bare(en[c.id] ?? c.name), pl: bare(pl[c.id] ?? c.name) } }));
  return { ages: DIFFICULTY_AGES, math: printableDecks(), flags };
}
