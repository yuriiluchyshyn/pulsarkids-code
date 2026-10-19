import type { ColorId } from '@/games/art/content/data';
import type { ArtTexts } from '@/games/art/grammar/types';
import { fill } from '@/core/language/fill';
import J from '@/locales/app/en/games/art.json';
import { mixerTexts } from './mixer';

/** The Art galaxy in English. */
const COLORS: Record<ColorId, string> = J.COLORS;

const low = (text: string) => text.toLowerCase();

export const en: ArtTexts = {
  cards: J.cards,
  ...mixerTexts(J.mixer, 'en'),
  colors: COLORS,
  pickColor: (color) => fill(J.colors.pick, { name: low(COLORS[color]) }),
  nameColor: J.colors.name,
};
