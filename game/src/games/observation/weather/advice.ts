import type { Weather } from './weather';

/**
 * What to wear for a morning's weather — the rules, as ids (the words are in the
 * language files). Pure and tested.
 *
 * The bands follow the usual advice for dressing children (paediatricians: a child needs
 * one layer more than a grown-up; thin layers, a hat, mittens and warm boots in the cold),
 * and the rule of thumb that rain, sleet and snow move a day one band colder. Then the sky
 * and what falls add their own things: an umbrella and rubber boots for rain, sunglasses
 * for a bright Sun (and for a bright Sun on snow), a light-reflector while it is still dark.
 */

/** How warm a morning is for a child going out, coldest first. */
export const BANDS = ['bitter', 'freezing', 'frosty', 'cold', 'chilly', 'cool', 'mild', 'warm', 'hot'] as const;
export type Band = (typeof BANDS)[number];

/** The lowest temperature (°C, as it feels) of each band but the first. */
const FLOORS: Record<Band, number> = { bitter: -Infinity, freezing: -15, frosty: -5, cold: 0, chilly: 5, cool: 10, mild: 15, warm: 20, hot: 25 };

/** How much colder a wet day feels. */
const WET_CHILL = 4;

export const ITEMS = [
  'thermal',
  'winterJacket',
  'warmJacket',
  'jacket',
  'lightJacket',
  'raincoat',
  'sweater',
  'longSleeve',
  'tshirt',
  'snowPants',
  'warmTrousers',
  'trousers',
  'shorts',
  'warmHat',
  'hat',
  'lightHat',
  'cap',
  'mask',
  'scarf',
  'mittens',
  'gloves',
  'warmSocks',
  'winterBoots',
  'warmBoots',
  'waterproofBoots',
  'rainBoots',
  'closedShoes',
  'sneakers',
  'sandals',
  'umbrella',
  'sunglasses',
  'sunscreen',
  'water',
  'reflector',
] as const;
export type Item = (typeof ITEMS)[number];

/** Where a thing goes, for the advice said aloud: «Вдягни …. На голову — …. На ноги — …. Не забудь узяти …». */
export const SLOTS = ['wear', 'head', 'neck', 'hands', 'feet', 'take'] as const;
export type Slot = (typeof SLOTS)[number];
export const SLOT_OF: Record<Item, Slot> = {
  thermal: 'wear',
  winterJacket: 'wear',
  warmJacket: 'wear',
  jacket: 'wear',
  lightJacket: 'wear',
  raincoat: 'wear',
  sweater: 'wear',
  longSleeve: 'wear',
  tshirt: 'wear',
  snowPants: 'wear',
  warmTrousers: 'wear',
  trousers: 'wear',
  shorts: 'wear',
  warmHat: 'head',
  hat: 'head',
  lightHat: 'head',
  cap: 'head',
  mask: 'head',
  scarf: 'neck',
  mittens: 'hands',
  gloves: 'hands',
  warmSocks: 'feet',
  winterBoots: 'feet',
  warmBoots: 'feet',
  waterproofBoots: 'feet',
  rainBoots: 'feet',
  closedShoes: 'feet',
  sneakers: 'feet',
  sandals: 'feet',
  umbrella: 'take',
  sunglasses: 'take',
  sunscreen: 'take',
  water: 'take',
  reflector: 'take',
};

export const NOTES = ['frost', 'hailWait', 'slippery', 'dark', 'shade', 'layers', 'wetSnow', 'puddles'] as const;
export type Note = (typeof NOTES)[number];

/** The picture of each thing: an emoji, or a drawing (`art:`) where there is no emoji for it. */
export const ITEM_ICONS: Record<Item, string> = {
  thermal: 'art:thermal',
  winterJacket: '🧥',
  warmJacket: '🧥',
  jacket: '🧥',
  lightJacket: 'art:hoodie',
  raincoat: 'art:raincoat',
  sweater: 'art:sweater',
  longSleeve: 'art:longSleeve',
  tshirt: '👕',
  snowPants: 'art:snowPants',
  warmTrousers: '👖',
  trousers: '👖',
  shorts: '🩳',
  warmHat: 'art:warmHat',
  hat: 'art:hat',
  lightHat: 'art:lightHat',
  cap: '🧢',
  mask: 'art:balaclava',
  scarf: '🧣',
  mittens: '🧤',
  gloves: '🧤',
  warmSocks: '🧦',
  winterBoots: '🥾',
  warmBoots: '🥾',
  waterproofBoots: '🥾',
  rainBoots: 'art:rainBoots',
  closedShoes: '👞',
  sneakers: '👟',
  sandals: '🩴',
  umbrella: '☂️',
  sunglasses: '🕶️',
  sunscreen: '🧴',
  water: '💧',
  reflector: 'art:reflector',
};

export const NOTE_ICONS: Record<Note, string> = {
  frost: '🥶',
  hailWait: 'art:hail',
  slippery: '⚠️',
  dark: 'art:reflector',
  shade: '🌳',
  layers: '🧅',
  wetSnow: 'art:snow',
  puddles: '💦',
};

export interface Advice {
  band: Band;
  /** What to put on, from the body outwards, then what to take. */
  items: Item[];
  notes: Note[];
}

/** The band of a temperature as it feels. */
export function bandOf(feels: number): Band {
  let band: Band = 'bitter';
  for (const b of BANDS) if (feels >= FLOORS[b]) band = b;
  return band;
}

/** How cold the morning feels: a wet one, colder than the thermometer says. */
export const feelsOf = (w: Pick<Weather, 'temp' | 'falls'>): number => w.temp - (w.falls.length > 0 ? WET_CHILL : 0);

/** The clothes of a band, before the sky and what falls have their say. */
const CLOTHES: Record<Band, Item[]> = {
  bitter: ['thermal', 'sweater', 'warmTrousers', 'winterJacket', 'warmHat', 'mask', 'scarf', 'mittens', 'warmSocks'],
  freezing: ['thermal', 'sweater', 'warmTrousers', 'winterJacket', 'warmHat', 'scarf', 'mittens', 'warmSocks'],
  frosty: ['sweater', 'warmTrousers', 'winterJacket', 'warmHat', 'scarf', 'mittens'],
  cold: ['sweater', 'trousers', 'warmJacket', 'hat', 'scarf', 'gloves'],
  chilly: ['longSleeve', 'trousers', 'jacket'],
  cool: ['longSleeve', 'trousers', 'lightJacket'],
  mild: ['longSleeve', 'trousers'],
  warm: ['tshirt', 'shorts'],
  hot: ['tshirt', 'shorts', 'cap'],
};

const SHOES: Record<Band, Item> = {
  bitter: 'winterBoots',
  freezing: 'winterBoots',
  frosty: 'winterBoots',
  cold: 'warmBoots',
  chilly: 'closedShoes',
  cool: 'sneakers',
  mild: 'sneakers',
  warm: 'sneakers',
  hot: 'sandals',
};

const at = (band: Band) => BANDS.indexOf(band);

/** What to wear and take for a morning. */
export function adviseFor(w: Weather): Advice {
  const feels = feelsOf(w);
  const band = bandOf(feels);
  const rain = w.falls.includes('rain');
  const snow = w.falls.includes('snow');
  const hail = w.falls.includes('hail');
  const wet = rain || snow || hail;
  const dark = w.phase !== 'day';
  const sunny = w.sky === 'clear' && w.phase === 'day';
  const items = [...CLOTHES[band]];
  const notes: Note[] = [];
  const add = (...more: Item[]) => {
    for (const item of more) if (!items.includes(item)) items.push(item);
  };
  const swap = (from: Item, to: Item) => {
    const i = items.indexOf(from);
    if (i >= 0) items[i] = to;
    else add(to);
  };

  // A grey, cool morning wants a hat even before the frosts; a dark one, something warm over the shirt.
  if (band === 'chilly' && (w.sky !== 'clear' || wet || dark)) add('lightHat');
  if ((band === 'mild' || band === 'warm') && dark) add('lightJacket');

  // Rain: something that keeps the water out, from the hood down to the boots.
  let shoes: Item = SHOES[band];
  if (rain) {
    if (at(band) >= at('chilly')) {
      if (band === 'warm' || band === 'hot') add('umbrella');
      else {
        swap(band === 'chilly' ? 'jacket' : 'lightJacket', 'raincoat');
        if (band === 'chilly') add('jacket');
        add('umbrella');
      }
      shoes = 'rainBoots';
    } else {
      add('umbrella');
      shoes = 'waterproofBoots';
    }
    // Rain near zero freezes on the paths.
    notes.push(w.temp <= 1 ? 'slippery' : 'puddles');
  }
  if (snow) {
    if (at(band) <= at('frosty')) swap('warmTrousers', 'snowPants');
    // Snow at about zero is wet: it soaks through ordinary boots and gloves.
    if (w.temp > -1) {
      notes.push('wetSnow');
      if (shoes !== 'rainBoots') shoes = 'waterproofBoots';
      if (at(band) >= at('cold')) add('gloves');
    }
  }
  if (hail) notes.push('hailWait');
  items.push(shoes);

  // The Sun: glasses when it shines bright (and off the snow); in the heat — cream and water.
  if (sunny || (w.sky === 'partly' && w.phase === 'day' && at(band) >= at('warm'))) add('sunglasses');
  if (sunny && at(band) >= at('warm')) add('sunscreen', 'water', 'cap');
  if (band === 'hot') add('water');
  if (band === 'hot' && sunny) notes.push('shade');

  // Dark: to be seen on the road.
  if (dark) {
    add('reflector');
    notes.push('dark');
  }
  if (band === 'bitter') notes.push('frost');
  if (band === 'cool' || band === 'mild' || band === 'chilly') notes.push('layers');

  return { band, items, notes: [...new Set(notes)] };
}
