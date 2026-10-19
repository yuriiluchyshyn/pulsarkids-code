import { COLORS, type ColorId } from '@/games/art/content/data';
import type { ArtTexts } from '@/games/art/grammar/types';
import { fill } from '@/core/language/fill';
import J from '@/locales/app/uk/games/art.json';
import { mixerTexts } from './mixer';

/**
 * The Art galaxy in Ukrainian — the language it was written in. The mixer's
 * tasks are told word for word as their content pack wrote them (`mixer`).
 */
const D = J.content.data;
const colorIds = Object.keys(COLORS) as ColorId[];
const low = (text: string) => text.toLowerCase();

export const uk: ArtTexts = {
  ...mixerTexts(J.mixer, 'uk'),
  colors: Object.fromEntries(colorIds.map((id) => [id, D.COLORS[id].name])) as Record<ColorId, string>,
  pickColor: (color) => fill(J.colors.pick, { name: low(D.COLORS[color].name) }),
  nameColor: J.colors.name,
};
