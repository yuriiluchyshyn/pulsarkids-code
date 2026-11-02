// The sheets to print: rows of sums, ready for the site. The site never imports the game, so `catalog.mjs` writes them
// down (`packages/catalog/src/sheets.json`), each topic in `VARIANTS` variants of `TASKS` tasks with their answers.
// Numbers need no language, so one file serves all three. Draws take chance from `Math.random`: call under `seeded`.
export const VARIANTS = 30;
export const TASKS = 20;

const between = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

const sum = (max) => () => {
  const a = between(1, max - 1);
  const b = between(1, max - a);
  return { q: `${a} + ${b} =`, a: String(a + b) };
};
const difference = (max) => () => {
  const a = between(2, max);
  const b = between(1, a - 1);
  return { q: `${a} − ${b} =`, a: String(a - b) };
};
const product = () => {
  const a = between(2, 9);
  const b = between(2, 9);
  return { q: `${a} × ${b} =`, a: String(a * b) };
};
const quotient = () => {
  const a = between(2, 9);
  const b = between(2, 9);
  return { q: `${a * b} ÷ ${a} =`, a: String(b) };
};
const comparison = () => {
  const a = between(1, 100);
  // One pair in six is equal, and most are near each other: that is where comparing is learned.
  const b = Math.random() < 1 / 6 ? a : Math.min(100, Math.max(1, a + between(-12, 12)));
  return { q: `${a} ◯ ${b}`, a: a > b ? '>' : a < b ? '<' : '=' };
};

/** `game` is the game the sheet's QR code and button lead to. */
const TOPICS = [
  { id: 'add-10', game: 'math:add', ages: [5, 6], draw: sum(10) },
  { id: 'add-20', game: 'math:add', ages: [6, 7], draw: sum(20) },
  { id: 'add-100', game: 'math:add', ages: [7, 8], draw: sum(100) },
  { id: 'sub-10', game: 'math:sub', ages: [5, 6], draw: difference(10) },
  { id: 'sub-20', game: 'math:sub', ages: [6, 7], draw: difference(20) },
  { id: 'sub-100', game: 'math:sub', ages: [7, 8], draw: difference(100) },
  { id: 'mul', game: 'math:mul', ages: [7, 9], draw: product },
  { id: 'div', game: 'math:div', ages: [8, 10], draw: quotient },
  { id: 'compare', game: 'math:compare', ages: [6, 8], draw: comparison },
];

/** One sheet: no row twice. */
const variant = (draw) => {
  const rows = new Map();
  while (rows.size < TASKS) {
    const row = draw();
    rows.set(row.q, row);
  }
  return [...rows.values()];
};

/** Every topic, in every variant. `seeded(seed, make)` keeps the file the same on every run. */
export const buildSheets = (seeded, seed) =>
  TOPICS.map(({ draw, ...topic }, at) => ({ ...topic, variants: Array.from({ length: VARIANTS }, (_, i) => seeded(seed + at * 1000 + i, () => variant(draw))) }));
