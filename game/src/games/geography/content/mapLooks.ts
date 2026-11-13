import type { PiecePaint } from '@/core/game/templates/types';
import { flagDesign, type FlagColour } from './flagDesign';

/**
 * How a piece of «Склади Карту» looks (its `style` in the content pack): the colour of what it
 * is (relief, forest, ocean, ice…), a country in the stripes of its flag (`flag_ua`), a piece of a
 * country cut by its flag (`flag_ua_top`, `flag_br_center`), or a landmark's picture on a round
 * piece (`monument_eiffel`). Pure data, no words.
 */
const COLOURS: Record<string, string> = {
  map_relief: '#d9b979',
  forest_green: '#4caf50',
  ocean_blue: '#3b82f6',
  ocean_teal: '#14b8a6',
  river_blue: '#2563eb',
  ice_sheet: '#e0f2fe',
  mountain_brown: '#a0673a',
  desert_gold: '#f2c94c',
  volcano_ice: '#94a3b8',
  peak_snow: '#f1f5f9',
  savanna_olive: '#a3b14b',
  outback_red: '#c2410c',
  coral_pink: '#fb7185',
  taiga_teal: '#2f7d6d',
  canal_gold: '#eab308',
  silhouette_gold: '#d4a017',
  current_warm: '#f97316',
  current_cold: '#38bdf8',
  night_lights: '#312e81',
  day_light: '#fde68a',
  compass_red: '#ef4444',
  compass_blue: '#3b82f6',
  compass_gold: '#f59e0b',
  line_orange: '#fb923c',
  line_red: '#dc2626',
  core_yellow: '#facc15',
  magma_orange: '#ea580c',
  plate_stone: '#a8a29e',
  seaweed_teal: '#0d9488',
  aurora_green: '#4ade80',
};

/** The colour letters of `flagDesign`. */
const FLAG: Record<FlagColour, string> = { r: '#d52b1e', w: '#ffffff', b: '#0039a6', l: '#75aadb', y: '#fcd116', g: '#009b3a', k: '#1a1a1a', o: '#ff8200', m: '#8a1538' };

/** Pieces of one country, each in a part of its flag. */
const FLAG_PARTS: Record<string, PiecePaint> = {
  flag_ua_top: { fill: '#0057b7' },
  flag_ua_bottom: { fill: '#ffd700' },
  flag_ca_left: { fill: '#d52b1e' },
  flag_ca_center: { fill: '#ffffff', icon: '🍁' },
  flag_ca_right: { fill: '#d52b1e' },
  flag_br_nw: { fill: '#009b3a' },
  flag_br_ne: { fill: '#009b3a' },
  flag_br_center: { fill: '#002776' },
  flag_br_se: { fill: '#fedf00' },
  flag_br_south: { fill: '#009b3a' },
  flag_us_stars: { fill: '#3c3b6e', icon: '⭐' },
  flag_cn_stars: { fill: '#de2910', icon: '⭐' },
  flag_eg_eagle: { fill: '#c09300' },
  flag_au_left: { fill: '#012169' },
  flag_au_center: { fill: '#012169', icon: '⭐' },
  flag_au_right: { fill: '#012169' },
};

/** The picture on a landmark's round piece, by a word of its look. */
const LANDMARKS: [RegExp, string][] = [
  [/pyramids|sphinx/, '🔺'],
  [/eiffel|tokyotower|skytree|tvtower|cntower|burj|kingdom|petronas|bayterek|lotus|tower|kuwaittowers|cairotower|londoneye/, '🗼'],
  [/bigben|clock/, '🕰️'],
  [/liberty|statue|mermaid|angel|boat|obelisk|equator/, '🗽'],
  [/bridge|goldengate|dragon|locks/, '🌉'],
  [/mosque|bluedome|hassan|golddome|whitemosque/, '🕌'],
  [/pagoda|forbiddencity|watarun|angkor|borobudur|stupa|dzong|seoul|greatwall|tambaran/, '🛕'],
  [/castle|fortress|warsaw|palace|whitehouse|kalemegdan|santiago/, '🏰'],
  [/colosseum|theater|opera|sydneyopera|oslo_opera|sails/, '🎭'],
  [/sophia|lavra|church|notredame|sacrecoeur|dome|hallgrim|vatican|pantheon|spire|helsinki|stockholm|brasilia|sofia|salvo/, '⛪'],
  [/parthenon|capitol|arc|brandenburg|indiagate|louvre|science|atomium|belem|tallinn|riga|vilnius|bratislava|budapest|zagreb|copenhagen|amsterdam|bern|ottawa|beehive|canberra|victorian|swanbell|flinders|nairobi|doha|asorock|archrock|petra|cascade|islandcity|monas|marinabay|bean|cablecar|lighthouse|sugarloaf|tablemountain|harbourbridge|tajmahal/, '🏛️'],
];

/** The picture on a round piece that is not a landmark. */
const PLACES: Record<string, string> = {
  peak_snow: '🏔️',
  volcano_ice: '🌋',
  mountain_brown: '⛰️',
  ocean_blue: '🌊',
  ocean_teal: '💧',
  river_blue: '💧',
  forest_green: '🌳',
  taiga_teal: '🌲',
  desert_gold: '🏜️',
  coral_pink: '🪸',
  canal_gold: '⚓',
  night_lights: '🌑',
  ice_sheet: '🧊',
  outback_red: '🏜️',
};

/** A country's flag as stripes: lying or standing stripes as they are; any other flag as its field and one more colour. */
function flagPaint(code: string): PiecePaint {
  const d = flagDesign(code);
  if (!d) return { fill: '#d9b979' };
  const main = d.main.map((c) => FLAG[c]);
  if (d.layout === 'h' || d.layout === 'v') return { fill: main[0], stripes: main, dir: d.layout };
  const extra = d.extra[0] ? FLAG[d.extra[0]] : main[1];
  return extra && extra !== main[0] ? { fill: main[0], stripes: [main[0], main[0], extra], dir: 'h' } : { fill: main[0] };
}

/** How a piece with this look is painted. */
export function paintOf(look: string): PiecePaint {
  if (FLAG_PARTS[look]) return FLAG_PARTS[look];
  const flag = look.match(/^flag_([a-z]{2})$/);
  if (flag) return flagPaint(flag[1] === 'uk' ? 'gb' : flag[1]);
  if (look.startsWith('monument_')) {
    const name = look.slice('monument_'.length);
    return { fill: '#fef3c7', icon: LANDMARKS.find(([re]) => re.test(name))?.[1] ?? '🏛️' };
  }
  return { fill: COLOURS[look] ?? '#d9b979', icon: PLACES[look] };
}
