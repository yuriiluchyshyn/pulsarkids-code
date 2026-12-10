/**
 * How the wizard's last screen moves — one place to tune it (`ChildWizard.tsx`, `StarBurst.tsx`).
 *
 * `LAUNCH_MOTION` — «Почати першу гру зараз»: the sheet crumbles into star sand from the button outward — tiny stars
 * that drift off and fade over the game's night sky — while the child's session is asked for and the game's page
 * loads. The game opens when both are done: never before `shatterMs`, later only if the server is slower.
 *
 * `DONE_STARS` — the stars that fly out of the nebula around the child's hero on «Готово!».
 */
export const LAUNCH_MOTION = {
  /** How long the whole crumbling lasts, the last grains gone (ms); the game opens no sooner. */
  shatterMs: 3000,
  /** The share of `shatterMs` the crumbling front takes to cross the sheet from the button; the rest is the grains' flight. */
  sweep: 0.5,
  /** The soft edge of the front (px): how much of the sheet is half gone at once. */
  edge: 70,
  /** How many grains the sheet turns into (a weaker device: `dustLite`), and their size (px). */
  dust: 2200,
  dustLite: 700,
  grainMin: 0.8,
  grainMax: 3.2,
  /** The share of grains drawn as four-pointed stars (the rest are points of light), from this size (px) up. */
  starShare: 0.25,
  starFrom: 2.2,
  /** How long a grain lives once it is loose (ms), and how far it drifts (px): away from the button, a little upward. */
  lifeMin: 700,
  lifeMax: 1500,
  driftMin: 30,
  driftMax: 160,
  rise: 40,
  /** The stars that burst from the button: how many, and how long one flies (share of `shatterMs`). */
  stars: 16,
  starsLite: 8,
  starFlight: 0.6,
  /** How fast the night sky covers the cabinet (ms) — the cabinet must not be seen through it. */
  skyInMs: 450,
} as const;
export const DONE_STARS = {
  /** How long one star flies out of the nebula (ms) — less is faster. */
  flightMs: 1800,
  /** How far it flies from the hero (px). */
  reachMin: 110,
  reachMax: 200,
  /** The most a star waits before it flies (ms), so they do not all go at once. */
  delayMaxMs: 500,
  count: 20,
  countLite: 8,
} as const;
