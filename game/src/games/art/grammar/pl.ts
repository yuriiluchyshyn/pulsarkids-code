import type { ColorId } from '@/games/art/content/data';
import type { ArtTexts } from '@/games/art/grammar/types';
import { fill } from '@/core/language/fill';
import J from '@/locales/app/pl/games/art.json';
import { mixerTexts } from './mixer';

/** The Art galaxy in Polish. */
const COLORS: Record<ColorId, { name: string }> = J.COLORS;

const low = (text: string) => text.toLocaleLowerCase('pl');

export const pl: ArtTexts = {
  cards: J.cards,
  ...mixerTexts(J.mixer, 'pl'),
  colors: Object.fromEntries(Object.entries(COLORS).map(([id, { name }]) => [id, name])) as Record<ColorId, string>,
  pickColor: (color) => fill(J.colors.pick, { name: low(COLORS[color].name) }),
  nameColor: J.colors.name,
};
