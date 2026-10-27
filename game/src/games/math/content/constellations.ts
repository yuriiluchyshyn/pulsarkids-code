/**
 * The 88 constellations of the International Astronomical Union, for «Зоряна Стежка»: every path of the game runs
 * along one of them, in this order, round and round — so a child walks all 88 before any comes again — and at its
 * end the figure lights up whole with its name.
 *
 * A figure is its brighter stars in the order the path joins them, drawn simply (one line, no branches), on a
 * 100 × 100 canvas with y down, north up. The seventeen that «Космічний Навігатор» also draws take their shape, name
 * and fact from there (`figure`: the place in its `FIGURES`); the names of the others are `star.sky.<id>` of every
 * language's `math.json`, keyed by the IAU abbreviation.
 */
export interface Constellation {
  /** The IAU abbreviation. */
  id: string;
  emoji: string;
  /** Stars in joining order (x, y on 100 × 100). Absent where `figure` gives them. */
  stars?: [x: number, y: number][];
  /** The figure of «Космічний Навігатор» this is (shape, name and fact come from there). */
  figure?: number;
}

/** In the order the paths go through them: small and large mixed, so the length of a path keeps changing. */
export const CONSTELLATIONS: Constellation[] = [
  { id: 'Cas', emoji: '👸', figure: 0 },
  { id: 'Tau', emoji: '🐂', stars: [[10, 20], [32, 38], [50, 50], [62, 44], [76, 54], [92, 66]] },
  { id: 'Cru', emoji: '✝️', figure: 1 },
  { id: 'Cyg', emoji: '🦢', stars: [[50, 8], [50, 30], [50, 52], [50, 78], [22, 40], [78, 60]] },
  { id: 'Lep', emoji: '🐇', stars: [[24, 18], [38, 34], [56, 40], [74, 30], [70, 62], [44, 66]] },
  { id: 'Sge', emoji: '🏹', figure: 2 },
  { id: 'Peg', emoji: '🐎', stars: [[86, 20], [64, 26], [44, 30], [44, 62], [76, 62], [86, 90]] },
  { id: 'Aql', emoji: '🦅', stars: [[50, 10], [52, 32], [50, 50], [24, 62], [12, 84]] },
  { id: 'Del', emoji: '🐬', figure: 3 },
  { id: 'Aur', emoji: '🐐', stars: [[50, 10], [20, 30], [24, 66], [56, 84], [80, 60], [76, 28]] },
  { id: 'Lib', emoji: '⚖️', stars: [[20, 60], [40, 30], [66, 28], [84, 58], [60, 80]] },
  { id: 'Ari', emoji: '🐏', figure: 4 },
  { id: 'Her', emoji: '💪', stars: [[12, 14], [30, 30], [40, 52], [62, 54], [70, 32], [50, 30], [76, 76], [88, 92]] },
  { id: 'Crv', emoji: '🐦‍⬛', figure: 5 },
  { id: 'Boo', emoji: '🧑‍🌾', stars: [[50, 92], [38, 66], [30, 40], [44, 14], [64, 28], [64, 60]] },
  { id: 'Tri', emoji: '🔺', stars: [[16, 72], [52, 48], [86, 28], [70, 72]] },
  { id: 'UMa', emoji: '🐻', figure: 6 },
  { id: 'Cnc', emoji: '🦀', stars: [[50, 10], [48, 38], [50, 58], [22, 86], [78, 84]] },
  { id: 'Lyn', emoji: '🐈', stars: [[90, 90], [78, 72], [66, 54], [50, 42], [34, 30], [18, 14]] },
  { id: 'UMi', emoji: '🧸', figure: 7 },
  { id: 'Vir', emoji: '👧', stars: [[16, 24], [30, 38], [48, 46], [62, 34], [78, 26], [56, 64], [70, 86]] },
  { id: 'Equ', emoji: '🐴', stars: [[18, 40], [44, 24], [76, 38], [56, 70]] },
  { id: 'Cep', emoji: '🏠', figure: 8 },
  { id: 'Per', emoji: '🗡️', stars: [[30, 10], [40, 30], [54, 44], [70, 52], [84, 70], [62, 84], [40, 70]] },
  { id: 'Lyr', emoji: '🎵', figure: 9 },
  { id: 'Psc', emoji: '🐟', stars: [[90, 16], [76, 30], [62, 46], [46, 62], [30, 78], [12, 82], [24, 60]] },
  { id: 'Gem', emoji: '👬', figure: 10 },
  { id: 'CMi', emoji: '🐕', stars: [[22, 70], [52, 46], [78, 26], [90, 52]] },
  { id: 'CrB', emoji: '👑', figure: 11 },
  { id: 'CMa', emoji: '🐕‍🦺', stars: [[54, 10], [44, 28], [66, 34], [60, 56], [40, 70], [24, 88], [74, 82]] },
  { id: 'Sco', emoji: '🦂', figure: 12 },
  { id: 'Col', emoji: '🕊️', stars: [[14, 46], [36, 38], [58, 46], [80, 34], [72, 70]] },
  { id: 'Dra', emoji: '🐉', figure: 13 },
  { id: 'Cap', emoji: '🐐', stars: [[84, 14], [80, 38], [64, 70], [40, 84], [18, 60], [40, 40]] },
  { id: 'Ori', emoji: '🏹', figure: 14 },
  { id: 'Aqr', emoji: '🏺', stars: [[16, 20], [36, 28], [54, 22], [60, 46], [46, 64], [62, 82], [86, 88]] },
  { id: 'Leo', emoji: '🦁', figure: 15 },
  { id: 'Sgr', emoji: '🫖', stars: [[18, 60], [34, 42], [52, 36], [70, 46], [84, 30], [70, 72], [46, 78]] },
  { id: 'Hya', emoji: '🐍', figure: 16 },
  { id: 'Oph', emoji: '🧙', stars: [[50, 8], [26, 30], [20, 64], [44, 84], [72, 70], [78, 32]] },
  { id: 'Ser', emoji: '🐍', stars: [[10, 30], [24, 16], [38, 26], [44, 48], [62, 58], [76, 74], [90, 88]] },
  { id: 'And', emoji: '👰', stars: [[8, 74], [28, 62], [48, 50], [68, 42], [88, 32], [58, 24]] },
  { id: 'Cet', emoji: '🐋', stars: [[86, 16], [70, 28], [78, 48], [56, 56], [38, 62], [18, 52], [24, 80]] },
  { id: 'Eri', emoji: '🌊', stars: [[90, 10], [74, 24], [80, 44], [62, 52], [44, 44], [30, 58], [40, 76], [18, 88]] },
  { id: 'Cen', emoji: '🐎', stars: [[20, 88], [34, 70], [44, 50], [36, 28], [56, 16], [70, 40], [86, 62]] },
  { id: 'Car', emoji: '⛵', stars: [[10, 30], [30, 42], [52, 48], [72, 62], [90, 72], [66, 84]] },
  { id: 'Vel', emoji: '⛵', stars: [[16, 70], [26, 40], [50, 22], [78, 30], [86, 62], [56, 78]] },
  { id: 'Pup', emoji: '🚢', stars: [[50, 8], [36, 30], [24, 56], [42, 80], [70, 70], [80, 40]] },
  { id: 'Gru', emoji: '🦩', stars: [[50, 8], [44, 30], [52, 50], [36, 70], [18, 86], [74, 70]] },
  { id: 'Phe', emoji: '🔥', stars: [[20, 30], [44, 20], [70, 30], [56, 56], [80, 80], [30, 70]] },
  { id: 'Pav', emoji: '🦚', stars: [[14, 20], [34, 34], [52, 50], [72, 60], [88, 80], [62, 84]] },
  { id: 'Tuc', emoji: '🦤', stars: [[20, 20], [40, 40], [62, 50], [80, 70], [56, 80]] },
  { id: 'Ind', emoji: '🪶', stars: [[30, 10], [44, 40], [60, 62], [40, 88], [80, 84]] },
  { id: 'PsA', emoji: '🐠', stars: [[86, 50], [66, 34], [44, 32], [22, 46], [40, 66], [66, 66]] },
  { id: 'Scl', emoji: '🗿', stars: [[14, 30], [40, 50], [64, 40], [88, 64]] },
  { id: 'For', emoji: '🔥', stars: [[16, 66], [46, 50], [82, 30], [70, 66]] },
  { id: 'Hor', emoji: '⏱️', stars: [[30, 10], [40, 34], [54, 52], [48, 74], [70, 90]] },
  { id: 'Ret', emoji: '🕸️', stars: [[20, 30], [60, 20], [80, 60], [40, 76]] },
  { id: 'Dor', emoji: '🐡', stars: [[14, 16], [34, 34], [50, 52], [70, 66], [88, 84]] },
  { id: 'Pic', emoji: '🎨', stars: [[30, 16], [50, 50], [70, 84]] },
  { id: 'Cae', emoji: '🪓', stars: [[20, 20], [40, 44], [60, 62], [82, 82]] },
  { id: 'Men', emoji: '⛰️', stars: [[14, 60], [40, 40], [64, 50], [88, 30]] },
  { id: 'Vol', emoji: '🐟', stars: [[14, 30], [36, 50], [60, 40], [84, 60], [60, 76]] },
  { id: 'Cha', emoji: '🦎', stars: [[14, 40], [40, 54], [66, 46], [88, 62]] },
  { id: 'Mus', emoji: '🪰', stars: [[30, 16], [46, 40], [70, 34], [64, 66], [40, 80]] },
  { id: 'Aps', emoji: '🐦', stars: [[12, 50], [40, 40], [66, 54], [90, 46]] },
  { id: 'Oct', emoji: '🧭', stars: [[20, 24], [70, 30], [46, 80]] },
  { id: 'Hyi', emoji: '🐍', stars: [[50, 10], [34, 50], [60, 70], [82, 90]] },
  { id: 'TrA', emoji: '🔻', stars: [[14, 24], [50, 30], [86, 22], [56, 80]] },
  { id: 'Cir', emoji: '🧭', stars: [[20, 80], [50, 30], [80, 40]] },
  { id: 'Nor', emoji: '📐', stars: [[20, 20], [40, 70], [70, 80], [80, 30]] },
  { id: 'Ara', emoji: '🔥', stars: [[30, 10], [24, 40], [40, 64], [70, 70], [76, 40]] },
  { id: 'Tel', emoji: '🔭', stars: [[20, 30], [50, 50], [80, 60]] },
  { id: 'CrA', emoji: '💍', stars: [[10, 30], [24, 56], [44, 72], [66, 74], [86, 60]] },
  { id: 'Lup', emoji: '🐺', stars: [[30, 10], [44, 34], [36, 60], [56, 76], [76, 60], [70, 34]] },
  { id: 'Mic', emoji: '🔬', stars: [[20, 20], [30, 60], [70, 70], [80, 30]] },
  { id: 'Sct', emoji: '🛡️', stars: [[50, 10], [20, 40], [44, 66], [80, 50]] },
  { id: 'Vul', emoji: '🦊', stars: [[14, 60], [38, 44], [62, 50], [86, 36]] },
  { id: 'Lac', emoji: '🦎', stars: [[40, 10], [60, 28], [44, 46], [62, 64], [46, 86]] },
  { id: 'Cam', emoji: '🦒', stars: [[20, 86], [32, 60], [48, 40], [56, 18], [78, 30]] },
  { id: 'CVn', emoji: '🐕', stars: [[20, 70], [80, 30], [60, 70]] },
  { id: 'Com', emoji: '💇', stars: [[20, 20], [50, 70], [84, 20]] },
  { id: 'LMi', emoji: '🦁', stars: [[14, 60], [44, 40], [70, 46], [88, 24]] },
  { id: 'Sex', emoji: '📏', stars: [[20, 40], [50, 60], [80, 36]] },
  { id: 'Crt', emoji: '🏆', stars: [[16, 20], [34, 48], [30, 80], [66, 80], [70, 48], [86, 20]] },
  { id: 'Mon', emoji: '🦄', stars: [[14, 20], [34, 40], [48, 62], [66, 50], [84, 70], [60, 86]] },
  { id: 'Pyx', emoji: '🧭', stars: [[30, 80], [50, 50], [70, 16]] },
  { id: 'Ant', emoji: '🫧', stars: [[16, 60], [50, 40], [84, 50]] },
];
