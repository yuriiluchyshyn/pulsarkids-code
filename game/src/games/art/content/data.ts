/**
 * Every colour the Art galaxy knows — what it looks like (`hex`) and whether
 * it sparkles (`shine`: the gold, silver and glitter colours). Their names in
 * every language are in `locales/app/<lang>/games/art.json` under the same id.
 */
export const COLORS = {
  red: { hex: '#ef4444' },
  yellow: { hex: '#facc15' },
  blue: { hex: '#2563eb' },
  green: { hex: '#22c55e' },
  orange: { hex: '#f97316' },
  purple: { hex: '#8b5cf6' },
  black: { hex: '#111827' },
  white: { hex: '#ffffff' },
  pink: { hex: '#f9a8d4' },
  brown: { hex: '#92400e' },
  grey: { hex: '#9ca3af' },
  sky: { hex: '#7dd3fc' },
  navy: { hex: '#1e3a8a' },
  lime: { hex: '#a3e635' },
  forest: { hex: '#166534' },
  peach: { hex: '#fdba74' },
  mint: { hex: '#86efac' },
  turquoise: { hex: '#14b8a6' },
  lemon: { hex: '#fef08a' },
  burgundy: { hex: '#7f1d1d' },
  olive: { hex: '#6b7a1f' },
  lilac: { hex: '#c4b5fd' },
  violetDark: { hex: '#4c1d95' },
  crimson: { hex: '#be123c' },
  beige: { hex: '#e7d3b1' },
  chocolate: { hex: '#4a2511' },
  amber: { hex: '#f59e0b' },
  lavender: { hex: '#b4a7e6' },
  coral: { hex: '#fb7f6b' },
  lightGreen: { hex: '#c5ecb4' },
  plum: { hex: '#6b2155' },
  graphite: { hex: '#3f4a5a' },
  sand: { hex: '#dcc48e' },
  brick: { hex: '#a23b24' },
  aqua: { hex: '#7fdcd0' },
  pine: { hex: '#0f3d33' },
  salmon: { hex: '#fa8072' },
  mustard: { hex: '#c9a227' },
  gold: { hex: '#e3b23c', shine: true },
  silver: { hex: '#c0c6cf', shine: true },
  bronze: { hex: '#b4743a', shine: true },
  emerald: { hex: '#10a36b', shine: true },
  ice: { hex: '#a5e3f7', shine: true },
  shinyPink: { hex: '#f472b6', shine: true },
  shinyPurple: { hex: '#a855f7', shine: true },
} satisfies Record<string, { hex: string; shine?: boolean }>;
export type ColorId = keyof typeof COLORS;

/**
 * The tubes of «Змішувач Кольорів», by id — their names are under
 * `mixer.tubes` in every language's `art.json`. The five basic ones and the
 * two bright ones (magenta, cyan) are paints of their own; green, orange,
 * violet and brown are each exactly the colour the child has mixed of the
 * basic ones by then, so a ready tube is a short cut, not a new colour.
 */
export const TUBES: Record<string, string> = {
  red: '#E8175D',
  yellow: '#FFD800',
  blue: '#1F3FBF',
  white: '#FFFFFF',
  black: '#1C1C1C',
  // yellow ×1 + blue ×1
  green: '#659E3F',
  // yellow ×2 + red ×1
  orange: '#FF822F',
  // red ×1 + blue ×1 + white ×1
  violet: '#9558A9',
  // black ×2 + red ×1 + yellow ×1
  brown: '#784B38',
  magenta: '#D1137A',
  cyan: '#0098D4',
};

/**
 * «Вивчаємо кольори»: the colours each path step opens, easiest first — the
 * rainbow, then black and white, the light and dark ones, the in-between
 * shades with names of their own, the three-paint colours, and last the
 * shiny ones. Twenty steps.
 */
export const LEARN_STEPS: ColorId[][] = [
  ['red', 'yellow', 'blue', 'green', 'orange', 'purple'],
  ['black', 'white'],
  ['pink', 'brown'],
  ['grey', 'sky'],
  ['lime', 'navy'],
  ['peach', 'forest'],
  ['mint', 'turquoise'],
  ['lemon', 'burgundy'],
  ['olive', 'lilac'],
  ['crimson', 'beige'],
  ['violetDark', 'chocolate', 'amber'],
  ['lavender', 'coral'],
  ['lightGreen', 'plum'],
  ['graphite', 'sand'],
  ['brick', 'aqua'],
  ['pine', 'salmon'],
  ['mustard', 'gold'],
  ['silver', 'bronze'],
  ['emerald', 'ice'],
  ['shinyPink', 'shinyPurple'],
];
