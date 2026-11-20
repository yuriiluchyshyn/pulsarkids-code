import TEXTS from '@/locales/app/uk/games/astronomy.json';

const J = TEXTS.content.data;

export interface Planet {
  id: string;
  name: string;
  emoji: string;
}

/** In order from the Sun. */
export const PLANETS: Planet[] = [
  { id: 'mercury', name: J.PLANETS.mercury.name, emoji: '🌑' },
  { id: 'venus', name: J.PLANETS.venus.name, emoji: '🟡' },
  { id: 'earth', name: J.PLANETS.earth.name, emoji: '🌍' },
  { id: 'mars', name: J.PLANETS.mars.name, emoji: '🔴' },
  { id: 'jupiter', name: J.PLANETS.jupiter.name, emoji: '🟠' },
  { id: 'saturn', name: J.PLANETS.saturn.name, emoji: '🪐' },
  { id: 'uranus', name: J.PLANETS.uranus.name, emoji: '🟢' },
  { id: 'neptune', name: J.PLANETS.neptune.name, emoji: '🔵' },
];
export const planet = (id: string) => PLANETS.find((p) => p.id === id) as Planet;
/** From the smallest to the biggest. */
export const BY_SIZE = ['mercury', 'mars', 'venus', 'earth', 'neptune', 'uranus', 'saturn', 'jupiter'].map(planet);

/** Which places of an ordered list of eight a step asks to arrange: near ones, far ones, then mixed. */
export const LINE_UPS: number[][][] = [
  [[0, 1, 2], [1, 2, 3], [0, 2, 3], [0, 1, 3], [0, 1, 2, 3]],
  [[4, 5, 6], [5, 6, 7], [4, 6, 7], [4, 5, 7], [4, 5, 6, 7]],
  [[2, 3, 4, 5], [0, 2, 4, 6], [1, 3, 5, 7], [0, 1, 2, 3, 4], [3, 4, 5, 6, 7]],
];

/** What each planet is known for — the best-known first, six a step (steps 7–10). */
export const FEATURES: [id: string, planet: string, emoji: string, label: string][] = [
  ['red', 'mars', '🔴', J.FEATURES[0][3]],
  ['rings', 'saturn', '💍', J.FEATURES[1][3]],
  ['home', 'earth', '🏡', J.FEATURES[2][3]],
  ['biggest', 'jupiter', '🏆', J.FEATURES[3][3]],
  ['nearest', 'mercury', '☀️', J.FEATURES[4][3]],
  ['farthest', 'neptune', '🥶', J.FEATURES[5][3]],
  ['hottest', 'venus', '🔥', J.FEATURES[6][3]],
  ['sideways', 'uranus', '🛌', J.FEATURES[7][3]],
  ['moon', 'earth', '🌙', J.FEATURES[8][3]],
  ['smallest', 'mercury', '🤏', J.FEATURES[9][3]],
  ['spot', 'jupiter', '🌀', J.FEATURES[10][3]],
  ['winds', 'neptune', '🌬️', J.FEATURES[11][3]],
  ['olympus', 'mars', '🌋', J.FEATURES[12][3]],
  ['morning', 'venus', '🌅', J.FEATURES[13][3]],
  ['year', 'mercury', '🏃', J.FEATURES[14][3]],
  ['light', 'saturn', '🎈', J.FEATURES[15][3]],
  ['oceans', 'earth', '🌊', J.FEATURES[16][3]],
  ['day', 'jupiter', '⏱️', J.FEATURES[17][3]],
  ['icy', 'uranus', '🧊', J.FEATURES[18][3]],
  ['math', 'neptune', '🧮', J.FEATURES[19][3]],
  ['moons', 'mars', '🥔', J.FEATURES[20][3]],
  ['backwards', 'venus', '🔄', J.FEATURES[21][3]],
  ['titan', 'saturn', '🛰️', J.FEATURES[22][3]],
  ['ganymede', 'jupiter', '🌕', J.FEATURES[23][3]],
];
export const FEATURES_PER_STEP = 6;

export interface Figure {
  name: string;
  emoji: string;
  fact: string;
  /** Stars in joining order, on a 100×100 canvas. */
  stars: [x: number, y: number][];
}

/** Four or five stars — steps 1–5, joined by numbers. */
export const SMALL: Figure[] = [
  { name: J.SMALL[0].name, emoji: '👸', fact: J.SMALL[0].fact, stars: [[12, 35], [30, 65], [50, 42], [70, 68], [88, 38]] },
  { name: J.SMALL[1].name, emoji: '➕', fact: J.SMALL[1].fact, stars: [[50, 14], [50, 86], [22, 46], [80, 50]] },
  { name: J.SMALL[2].name, emoji: '🏹', fact: J.SMALL[2].fact, stars: [[14, 72], [38, 56], [62, 44], [86, 24]] },
  { name: J.SMALL[3].name, emoji: '🐬', fact: J.SMALL[3].fact, stars: [[20, 82], [42, 60], [60, 44], [80, 34], [64, 18]] },
  { name: J.SMALL[4].name, emoji: '🐏', fact: J.SMALL[4].fact, stars: [[14, 40], [44, 28], [70, 38], [86, 60]] },
  { name: J.SMALL[5].name, emoji: '🐦', fact: J.SMALL[5].fact, stars: [[24, 30], [70, 22], [80, 66], [30, 76]] },
];

/** Six to eight stars — steps 11–15, joined counting by twos or tens. */
export const MEDIUM: Figure[] = [
  { name: J.MEDIUM[0].name, emoji: '🐻', fact: J.MEDIUM[0].fact, stars: [[10, 30], [26, 24], [42, 30], [56, 38], [60, 58], [82, 62], [86, 40]] },
  { name: J.MEDIUM[1].name, emoji: '🧸', fact: J.MEDIUM[1].fact, stars: [[88, 14], [74, 24], [60, 30], [46, 40], [48, 58], [30, 62], [28, 44]] },
  { name: J.MEDIUM[2].name, emoji: '🏠', fact: J.MEDIUM[2].fact, stars: [[50, 10], [26, 36], [30, 78], [72, 78], [76, 36], [50, 56]] },
  { name: J.MEDIUM[3].name, emoji: '🎵', fact: J.MEDIUM[3].fact, stars: [[50, 10], [36, 28], [40, 62], [64, 66], [66, 32], [52, 44]] },
  { name: J.MEDIUM[4].name, emoji: '👬', fact: J.MEDIUM[4].fact, stars: [[20, 14], [24, 34], [18, 56], [30, 76], [60, 82], [66, 60], [58, 38], [64, 16]] },
  { name: J.MEDIUM[5].name, emoji: '👑', fact: J.MEDIUM[5].fact, stars: [[10, 30], [20, 52], [36, 68], [54, 72], [70, 62], [84, 46], [90, 26]] },
];

/** Ten and more stars — steps 6–10, joined by the alphabet. */
export const LARGE: Figure[] = [
  { name: J.LARGE[0].name, emoji: '🦂', fact: J.LARGE[0].fact, stars: [[18, 12], [30, 22], [18, 32], [34, 42], [48, 50], [60, 60], [66, 74], [60, 88], [46, 90], [34, 82], [30, 68]] },
  { name: J.LARGE[1].name, emoji: '🐉', fact: J.LARGE[1].fact, stars: [[85, 12], [72, 20], [80, 34], [66, 42], [52, 34], [40, 44], [48, 58], [34, 68], [20, 60], [12, 74], [24, 86], [40, 88]] },
  { name: J.LARGE[2].name, emoji: '🏹', fact: J.LARGE[2].fact, stars: [[88, 36], [70, 18], [50, 10], [30, 15], [38, 52], [50, 48], [62, 44], [74, 82], [50, 92], [26, 84]] },
  { name: J.LARGE[3].name, emoji: '🦁', fact: J.LARGE[3].fact, stars: [[18, 34], [26, 18], [42, 12], [54, 24], [46, 40], [62, 52], [80, 48], [90, 62], [72, 70], [50, 68]] },
  { name: J.LARGE[4].name, emoji: '🐍', fact: J.LARGE[4].fact, stars: [[10, 20], [22, 12], [34, 22], [26, 36], [38, 48], [52, 42], [64, 52], [58, 66], [70, 78], [84, 72], [90, 86]] },
];

export const ALPHABET = [...J.ALPHABET[0]];

/** How the stars of a figure are labelled: `start` + `by` for numbers, or letters from `start`. */
export type Labels = { kind: 'count'; start: number; by: number } | { kind: 'abc'; start: number };

/** Three new constellations a step: [figure, labels]. */
export const SKY_STEPS: [Figure, Labels][][] = [
  // 1–5: four or five stars by numbers, later from a number other than one.
  [0, 1, 2].map((i) => [SMALL[i], { kind: 'count', start: 1, by: 1 }]),
  [3, 4, 5].map((i) => [SMALL[i], { kind: 'count', start: 1, by: 1 }]),
  [0, 1, 2].map((i) => [SMALL[i], { kind: 'count', start: 6, by: 1 }]),
  [3, 4, 5].map((i) => [SMALL[i], { kind: 'count', start: 11, by: 1 }]),
  [0, 2, 4].map((i) => [SMALL[i], { kind: 'count', start: 16, by: 1 }]),
  // 6–10: ten and more stars by the alphabet, later from the middle of it.
  [[LARGE[0], { kind: 'abc', start: 0 }], [LARGE[1], { kind: 'abc', start: 0 }], [LARGE[2], { kind: 'abc', start: 0 }]],
  [[LARGE[3], { kind: 'abc', start: 0 }], [LARGE[4], { kind: 'abc', start: 0 }], [LARGE[0], { kind: 'abc', start: 5 }]],
  [[LARGE[1], { kind: 'abc', start: 7 }], [LARGE[2], { kind: 'abc', start: 10 }], [LARGE[3], { kind: 'abc', start: 12 }]],
  [[LARGE[4], { kind: 'abc', start: 15 }], [LARGE[0], { kind: 'abc', start: 18 }], [LARGE[1], { kind: 'abc', start: 20 }]],
  [[LARGE[2], { kind: 'abc', start: 21 }], [LARGE[3], { kind: 'abc', start: 22 }], [LARGE[4], { kind: 'abc', start: 20 }]],
  // 11–15: counting by twos and by tens.
  [0, 1, 2].map((i) => [MEDIUM[i], { kind: 'count', start: 2, by: 2 }]),
  [3, 4, 5].map((i) => [MEDIUM[i], { kind: 'count', start: 2, by: 2 }]),
  [0, 2, 3].map((i) => [MEDIUM[i], { kind: 'count', start: 10, by: 10 }]),
  [1, 4, 5].map((i) => [MEDIUM[i], { kind: 'count', start: 10, by: 10 }]),
  [0, 4, 5].map((i) => [MEDIUM[i], { kind: 'count', start: 20, by: 2 }]),
];

/** The rest of the 88 constellations of the sky (IAU) — met only in the search, from step 16. */
export const MORE: Figure[] = [
  { name: J.MORE[0].name, emoji: '🦢', fact: J.MORE[0].fact, stars: [[50, 10], [50, 32], [50, 54], [50, 84], [18, 40], [32, 46], [68, 46], [84, 52]] },
  { name: J.MORE[1].name, emoji: '🐴', fact: J.MORE[1].fact, stars: [[20, 24], [64, 20], [70, 62], [24, 66], [10, 84], [80, 10], [90, 30]] },
  { name: J.MORE[2].name, emoji: '👸', fact: J.MORE[2].fact, stars: [[10, 70], [28, 58], [46, 48], [64, 40], [84, 30], [52, 24], [40, 72]] },
  { name: J.MORE[3].name, emoji: '🦸', fact: J.MORE[3].fact, stars: [[50, 10], [46, 30], [30, 44], [20, 64], [56, 50], [70, 70], [80, 88]] },
  { name: J.MORE[4].name, emoji: '🐂', fact: J.MORE[4].fact, stars: [[10, 14], [30, 36], [46, 50], [60, 60], [80, 46], [90, 24], [70, 76]] },
  { name: J.MORE[5].name, emoji: '🦀', fact: J.MORE[5].fact, stars: [[50, 46], [50, 14], [22, 80], [78, 82]] },
  { name: J.MORE[6].name, emoji: '🌾', fact: J.MORE[6].fact, stars: [[14, 20], [30, 34], [44, 48], [60, 40], [76, 30], [56, 64], [40, 84], [86, 62]] },
  { name: J.MORE[7].name, emoji: '⚖️', fact: J.MORE[7].fact, stars: [[50, 12], [20, 40], [80, 40], [30, 78], [70, 80]] },
  { name: J.MORE[8].name, emoji: '🫖', fact: J.MORE[8].fact, stars: [[20, 70], [36, 50], [58, 46], [76, 58], [70, 80], [44, 84], [56, 24], [88, 40]] },
  { name: J.MORE[9].name, emoji: '🐐', fact: J.MORE[9].fact, stars: [[12, 24], [30, 40], [46, 66], [64, 78], [82, 64], [88, 36], [54, 30]] },
  { name: J.MORE[10].name, emoji: '🏺', fact: J.MORE[10].fact, stars: [[14, 30], [32, 22], [50, 34], [46, 56], [62, 72], [80, 62], [88, 84]] },
  { name: J.MORE[11].name, emoji: '🐟', fact: J.MORE[11].fact, stars: [[10, 20], [26, 34], [42, 50], [58, 66], [76, 82], [70, 58], [84, 40], [90, 22]] },
  { name: J.MORE[12].name, emoji: '💪', fact: J.MORE[12].fact, stars: [[30, 30], [62, 28], [66, 58], [34, 60], [14, 84], [20, 12], [80, 10], [86, 82]] },
  { name: J.MORE[13].name, emoji: '🛞', fact: J.MORE[13].fact, stars: [[50, 12], [20, 32], [24, 70], [56, 84], [80, 62], [78, 28]] },
  { name: J.MORE[14].name, emoji: '🪁', fact: J.MORE[14].fact, stars: [[50, 88], [28, 62], [34, 30], [50, 10], [66, 30], [72, 62]] },
  { name: J.MORE[15].name, emoji: '🦅', fact: J.MORE[15].fact, stars: [[50, 12], [50, 40], [50, 70], [16, 30], [32, 40], [68, 40], [86, 50]] },
  { name: J.MORE[16].name, emoji: '🐕', fact: J.MORE[16].fact, stars: [[50, 14], [46, 34], [30, 46], [20, 70], [48, 58], [62, 80], [80, 62]] },
  { name: J.MORE[17].name, emoji: '🐎', fact: J.MORE[17].fact, stars: [[14, 84], [30, 70], [48, 62], [66, 66], [86, 80], [52, 40], [40, 20], [66, 14]] },
  { name: J.MORE[18].name, emoji: '🐋', fact: J.MORE[18].fact, stars: [[10, 40], [26, 28], [42, 36], [58, 52], [74, 46], [88, 30], [80, 70], [60, 80]] },
  { name: J.MORE[19].name, emoji: '🏞️', fact: J.MORE[19].fact, stars: [[86, 10], [70, 24], [80, 40], [60, 50], [42, 42], [26, 56], [40, 72], [20, 88]] },
  { name: J.MORE[20].name, emoji: '🐇', fact: J.MORE[20].fact, stars: [[20, 30], [40, 40], [62, 36], [80, 24], [70, 60], [46, 70], [24, 62]] },
  { name: J.MORE[21].name, emoji: '🕊️', fact: J.MORE[21].fact, stars: [[14, 50], [34, 40], [54, 46], [74, 36], [88, 52], [52, 72]] },
  { name: J.MORE[22].name, emoji: '🔥', fact: J.MORE[22].fact, stars: [[50, 14], [30, 34], [70, 34], [56, 60], [26, 80], [78, 82]] },
  { name: J.MORE[23].name, emoji: '🦚', fact: J.MORE[23].fact, stars: [[50, 80], [50, 56], [30, 38], [16, 20], [50, 30], [70, 40], [84, 20]] },
  { name: J.MORE[24].name, emoji: '🦜', fact: J.MORE[24].fact, stars: [[20, 24], [42, 30], [60, 46], [80, 40], [66, 70], [40, 62]] },
  { name: J.MORE[25].name, emoji: '🦎', fact: J.MORE[25].fact, stars: [[14, 40], [40, 30], [66, 40], [86, 60], [56, 66], [30, 62]] },
  { name: J.MORE[26].name, emoji: '🐦', fact: J.MORE[26].fact, stars: [[14, 70], [36, 56], [60, 50], [86, 30], [70, 74]] },
  { name: J.MORE[27].name, emoji: '🏆', fact: J.MORE[27].fact, stars: [[20, 24], [80, 24], [66, 50], [56, 70], [44, 70], [34, 50]] },
  { name: J.MORE[28].name, emoji: '⛵', fact: J.MORE[28].fact, stars: [[20, 80], [40, 40], [64, 20], [82, 54], [60, 84]] },
  { name: J.MORE[29].name, emoji: '🚢', fact: J.MORE[29].fact, stars: [[10, 50], [30, 40], [52, 44], [72, 56], [90, 46], [62, 78], [34, 74]] },
  { name: J.MORE[30].name, emoji: '🛶', fact: J.MORE[30].fact, stars: [[50, 10], [40, 30], [26, 48], [36, 70], [58, 84], [70, 60], [66, 34]] },
  { name: J.MORE[31].name, emoji: '🧯', fact: J.MORE[31].fact, stars: [[20, 70], [42, 50], [66, 40], [84, 24]] },
  { name: J.MORE[32].name, emoji: '🕯️', fact: J.MORE[32].fact, stars: [[30, 20], [30, 50], [30, 80], [70, 80], [70, 50], [70, 20]] },
  { name: J.MORE[33].name, emoji: '🔪', fact: J.MORE[33].fact, stars: [[20, 30], [40, 46], [60, 58], [80, 72]] },
  { name: J.MORE[34].name, emoji: '🦒', fact: J.MORE[34].fact, stars: [[20, 86], [28, 64], [40, 46], [54, 30], [70, 18], [84, 30]] },
  { name: J.MORE[35].name, emoji: '🐕‍🦺', fact: J.MORE[35].fact, stars: [[20, 40], [40, 50], [62, 46], [82, 60]] },
  { name: J.MORE[36].name, emoji: '🐶', fact: J.MORE[36].fact, stars: [[24, 60], [50, 40], [76, 30], [60, 70]] },
  { name: J.MORE[37].name, emoji: '🧭', fact: J.MORE[37].fact, stars: [[50, 20], [30, 70], [70, 70], [50, 46]] },
  { name: J.MORE[38].name, emoji: '💇', fact: J.MORE[38].fact, stars: [[20, 20], [30, 70], [70, 74], [60, 40]] },
  { name: J.MORE[39].name, emoji: '💍', fact: J.MORE[39].fact, stars: [[14, 40], [30, 62], [50, 72], [70, 66], [86, 46]] },
  { name: J.MORE[40].name, emoji: '🐠', fact: J.MORE[40].fact, stars: [[20, 24], [38, 40], [54, 54], [70, 68], [84, 82]] },
  { name: J.MORE[41].name, emoji: '🐎', fact: J.MORE[41].fact, stars: [[20, 30], [44, 26], [66, 40], [70, 66]] },
  { name: J.MORE[42].name, emoji: '🔥', fact: J.MORE[42].fact, stars: [[20, 70], [50, 50], [80, 30], [64, 76]] },
  { name: J.MORE[43].name, emoji: '🦩', fact: J.MORE[43].fact, stars: [[50, 10], [46, 30], [40, 50], [34, 70], [26, 88], [64, 56], [84, 64]] },
  { name: J.MORE[44].name, emoji: '🕰️', fact: J.MORE[44].fact, stars: [[24, 14], [30, 40], [40, 62], [56, 78], [76, 84]] },
  { name: J.MORE[45].name, emoji: '🐍', fact: J.MORE[45].fact, stars: [[20, 24], [50, 40], [80, 30], [60, 80]] },
  { name: J.MORE[46].name, emoji: '🏹', fact: J.MORE[46].fact, stars: [[30, 20], [40, 46], [60, 60], [76, 84]] },
  { name: J.MORE[47].name, emoji: '🦎', fact: J.MORE[47].fact, stars: [[50, 10], [40, 30], [56, 46], [42, 64], [54, 84]] },
  { name: J.MORE[48].name, emoji: '🐱', fact: J.MORE[48].fact, stars: [[20, 60], [44, 46], [66, 40], [84, 50]] },
  { name: J.MORE[49].name, emoji: '🐺', fact: J.MORE[49].fact, stars: [[30, 14], [44, 34], [30, 54], [52, 66], [70, 84], [74, 50]] },
  { name: J.MORE[50].name, emoji: '🐈', fact: J.MORE[50].fact, stars: [[14, 84], [30, 66], [46, 50], [60, 36], [74, 24], [88, 14]] },
  { name: J.MORE[51].name, emoji: '⛰️', fact: J.MORE[51].fact, stars: [[14, 60], [40, 40], [64, 46], [86, 30]] },
  { name: J.MORE[52].name, emoji: '🔬', fact: J.MORE[52].fact, stars: [[30, 20], [36, 46], [46, 70], [70, 64]] },
  { name: J.MORE[53].name, emoji: '🦄', fact: J.MORE[53].fact, stars: [[14, 30], [32, 44], [50, 56], [66, 46], [84, 60], [60, 82]] },
  { name: J.MORE[54].name, emoji: '🪰', fact: J.MORE[54].fact, stars: [[30, 30], [50, 46], [72, 34], [50, 74]] },
  { name: J.MORE[55].name, emoji: '📐', fact: J.MORE[55].fact, stars: [[20, 30], [50, 30], [50, 70], [80, 70]] },
  { name: J.MORE[56].name, emoji: '📏', fact: J.MORE[56].fact, stars: [[20, 70], [50, 30], [80, 70], [50, 84]] },
  { name: J.MORE[57].name, emoji: '⚕️', fact: J.MORE[57].fact, stars: [[50, 10], [30, 30], [24, 60], [44, 84], [66, 80], [74, 52], [70, 26]] },
  { name: J.MORE[58].name, emoji: '🎨', fact: J.MORE[58].fact, stars: [[20, 30], [40, 50], [62, 62], [84, 80]] },
  { name: J.MORE[59].name, emoji: '🐡', fact: J.MORE[59].fact, stars: [[14, 50], [34, 36], [56, 32], [76, 44], [70, 66], [44, 66]] },
  { name: J.MORE[60].name, emoji: '🧭', fact: J.MORE[60].fact, stars: [[40, 14], [46, 40], [52, 64], [58, 88]] },
  { name: J.MORE[61].name, emoji: '🕸️', fact: J.MORE[61].fact, stars: [[30, 20], [76, 30], [70, 76], [24, 70]] },
  { name: J.MORE[62].name, emoji: '🗿', fact: J.MORE[62].fact, stars: [[20, 40], [44, 30], [66, 44], [84, 30]] },
  { name: J.MORE[63].name, emoji: '🛡️', fact: J.MORE[63].fact, stars: [[50, 14], [26, 40], [36, 80], [74, 70]] },
  { name: J.MORE[64].name, emoji: '🐍', fact: J.MORE[64].fact, stars: [[10, 80], [24, 64], [34, 46], [50, 40], [64, 30], [80, 20], [90, 34]] },
  { name: J.MORE[65].name, emoji: '📡', fact: J.MORE[65].fact, stars: [[20, 50], [46, 40], [70, 52], [56, 76]] },
  { name: J.MORE[66].name, emoji: '🔭', fact: J.MORE[66].fact, stars: [[20, 30], [40, 50], [62, 46], [80, 70]] },
  { name: J.MORE[67].name, emoji: '🔺', fact: J.MORE[67].fact, stars: [[50, 14], [20, 76], [80, 76], [50, 46]] },
  { name: J.MORE[68].name, emoji: '🔻', fact: J.MORE[68].fact, stars: [[20, 24], [80, 24], [50, 84], [50, 50]] },
  { name: J.MORE[69].name, emoji: '🐟', fact: J.MORE[69].fact, stars: [[14, 40], [36, 50], [58, 46], [80, 56], [50, 76]] },
  { name: J.MORE[70].name, emoji: '🦊', fact: J.MORE[70].fact, stars: [[14, 50], [36, 40], [60, 50], [84, 40]] },
];

/** Every figure of the sky, the small ones first; the labelled steps use the first 17. */
export const FIGURES: Figure[] = [...SMALL, ...MEDIUM, ...LARGE, ...MORE];

/** How the sky of a search step looks (Bugfix & Game Spec v2.0 §4): how small and dim the stars are, whether they pulse, how many nebulae drift over them. */
export interface SkyLook {
  /** The stars' size: 1 — as drawn, 0.55 — the smallest. What a finger can touch stays as big. */
  scale: number;
  /** Every star pulses, the figure's brighter than the others. */
  pulse: boolean;
  /** Slow nebulae drifting over the stars and hiding them. */
  clouds: 0 | 1 | 2;
}

/** One search task: the figure, how many stars hide it, how much bigger its stars are, and the look of the sky. */
export interface FindTask {
  figure: Figure;
  /** Sector and pass: the same figure in another sky is another question. */
  tier: string;
  decoys: number;
  ratio: number;
  look: SkyLook;
}

/**
 * «Знайди сузір’я» after the labelled steps: four sectors of the path, each a new way of watching the sky
 * (Bugfix & Game Spec v2.0 §3). Every step opens three figures of the 48, in turn; every pass through them in a
 * sector hides them among more stars, a little less bigger than the others.
 */
export const SKY_SECTORS: { id: string; from: number; to: number; at: (step: number, pass: number) => Omit<FindTask, 'figure' | 'tier'> }[] = [
  // Near space: the stars as they are.
  { id: 's1', from: 16, to: 40, at: (_, pass) => ({ decoys: 10 + 8 * pass, ratio: 2 - 0.3 * pass, look: { scale: 1, pulse: false, clouds: 0 } }) },
  // Far galaxies: smaller, dimmer stars, and more of them.
  { id: 's2', from: 41, to: 90, at: (step, pass) => ({ decoys: Math.min(45, 15 + 10 * pass), ratio: 1.7 - 0.08 * pass, look: { scale: step <= 65 ? 0.7 : 0.55, pulse: false, clouds: 0 } }) },
  // Pulsars: every star pulses, the figure's brighter.
  { id: 's3', from: 91, to: 140, at: (step, pass) => ({ decoys: Math.min(40, 22 + 6 * pass), ratio: 1.5, look: { scale: step <= 115 ? 1 : 0.7, pulse: true, clouds: 0 } }) },
  // Nebulae: a slow cloud drifts over the stars; at the end two, over small pulsing stars.
  {
    id: 's4',
    from: 141,
    to: 200,
    at: (step, pass) => ({ decoys: Math.min(42, 24 + 6 * pass), ratio: 1.45, look: step <= 170 ? { scale: 0.85, pulse: false, clouds: 1 } : { scale: 0.55, pulse: true, clouds: 2 } }),
  },
];
/** Figures a step of the search opens. */
export const FIND_PER_STEP = 3;
/** The last step of the path. */
export const SKY_LAST_STEP = SKY_SECTORS[SKY_SECTORS.length - 1].to;

/** The figures a step of the search opens, with how they are hidden. */
export function findAt(step: number): FindTask[] {
  const sector = SKY_SECTORS.find((s) => step >= s.from && step <= s.to);
  if (!sector) return [];
  const k = (step - sector.from) * FIND_PER_STEP;
  return Array.from({ length: FIND_PER_STEP }, (_, j) => {
    const pass = Math.floor((k + j) / FIGURES.length);
    return { figure: FIGURES[(k + j) % FIGURES.length], tier: `${sector.id}p${pass}`, ...sector.at(step, pass) };
  });
}
