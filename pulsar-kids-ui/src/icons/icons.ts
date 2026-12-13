/**
 * The small drawn icons of Pulsar Kids, shared by the site and the game, in
 * place of emoji that look different on every phone and do not wear the
 * night sky's colours.
 *
 * «Back»: a round, chunky arrow with a little four-pointed star where its tail
 * ends — a comet flying home. The arrow takes the colour of the text
 * (`currentColor`); the star is `.icon-spark`, coloured by each side
 * (the accent), and falls back to the arrow's colour.
 */
export const BACK_ARROW = {
  viewBox: '0 0 24 24',
  /** Stroked, round caps and joins. */
  arrow: ['M10 5.5 3.5 12 10 18.5', 'M4.5 12H15'],
  /** Filled. */
  spark: 'M19.6 8.6c.25 1.6.95 2.6 2.4 3.4-1.45.8-2.15 1.8-2.4 3.4-.25-1.6-.95-2.6-2.4-3.4 1.45-.8 2.15-1.8 2.4-3.4Z',
  strokeWidth: 2.8,
} as const;

/** The «back» icon as SVG markup, for pages with no framework (the site). */
export function backArrowSvg(className = 'icon-back'): string {
  const { viewBox, arrow, spark, strokeWidth } = BACK_ARROW;
  return `<svg class="${className}" viewBox="${viewBox}" width="1em" height="1em" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round">${arrow.map((d) => `<path d="${d}"/>`).join('')}</g><path class="icon-spark" d="${spark}" fill="currentColor"/></svg>`;
}

/**
 * «Next»: «back» turned round — the chunky arrow points right and the little star trails behind its tail, a comet
 * flying on. The arrow takes the colour of the text; the star is `.icon-spark`.
 */
export const NEXT_ARROW = {
  viewBox: '0 0 24 24',
  /** Stroked, round caps and joins. */
  arrow: ['M14 5.5 20.5 12 14 18.5', 'M19.5 12H9'],
  /** Filled. */
  spark: 'M4.4 8.6c.25 1.6.95 2.6 2.4 3.4-1.45.8-2.15 1.8-2.4 3.4-.25-1.6-.95-2.6-2.4-3.4 1.45-.8 2.15-1.8 2.4-3.4Z',
  strokeWidth: 2.8,
} as const;

/**
 * «Go, it is safe»: the bold green tick of the site's warm buttons (`website/src/styles/journey.css` `.btn-check`) —
 * no badge, its long stroke reaching the top-right corner, a green gradient.
 */
export const CHECK_MARK = {
  viewBox: '0 0 24 24',
  path: 'M3 13.5l6 6.2L22 3',
  from: '#059669',
  to: '#22c55e',
  strokeWidth: 4,
} as const;

/** The tick as markup, for the site's warm buttons built in code (`id` — the gradient's, unique on the page). */
export function checkMarkSvg(id: string, className = 'btn-check'): string {
  const c = CHECK_MARK;
  return `<svg class="${className}" viewBox="${c.viewBox}" aria-hidden="true"><defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="2" y1="22" x2="23" y2="1"><stop offset="0" stop-color="${c.from}"/><stop offset="1" stop-color="${c.to}"/></linearGradient></defs><path d="${c.path}" fill="none" stroke="url(#${id})" stroke-width="${c.strokeWidth}" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}

/**
 * «Parents»: a grown-up and a child side by side — round heads, chunky
 * shoulders — and a little heart above the child, as on the parents' home
 * screen icon. The two take the colour of the text (`currentColor`); the heart
 * is `.icon-heart`, coloured by each side (the accent), and falls back to it.
 * In place of 👨‍👩‍👧, which many phones draw as a grey silhouette.
 */
export const PARENTS = {
  viewBox: '0 0 24 24',
  /** Filled: the grown-up's head, the child's. */
  heads: [
    { cx: 7.8, cy: 7.4, r: 3.1 },
    { cx: 18, cy: 12.2, r: 2.2 },
  ],
  /** Stroked, round caps: the shoulders. */
  bodies: ['M2.8 20.6c0-3.3 2.2-5.9 5-5.9s5 2.6 5 5.9', 'M15.7 20.6c0-2.3 1-4 2.3-4s2.3 1.7 2.3 4'],
  /** Filled. */
  heart: 'M19.9 7.6c-2.2-1.4-3-2.7-2.3-3.6.6-.8 1.7-.6 2.3.3.6-.9 1.7-1.1 2.3-.3.7.9-.1 2.2-2.3 3.6Z',
  strokeWidth: 2.4,
} as const;

/** The «parents» icon as SVG markup, for pages with no framework (the site). */
export function parentsSvg(className = 'icon-parents'): string {
  const { viewBox, heads, bodies, heart, strokeWidth } = PARENTS;
  return `<svg class="${className}" viewBox="${viewBox}" width="1em" height="1em" aria-hidden="true" focusable="false">${heads.map(({ cx, cy, r }) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="currentColor"/>`).join('')}<g fill="none" stroke="currentColor" stroke-width="${strokeWidth}" stroke-linecap="round">${bodies.map((d) => `<path d="${d}"/>`).join('')}</g><path class="icon-heart" d="${heart}" fill="currentColor"/></svg>`;
}

/**
 * «Child»: one small figure — round head, chunky shoulders — and a little
 * four-pointed star beside it, the star of «back». The figure takes the colour
 * of the text; the star is `.icon-spark`, coloured by each side (the sun).
 */
export const CHILD = {
  viewBox: '0 0 24 24',
  head: { cx: 10.5, cy: 8.6, r: 3.2 },
  body: 'M5 20.6c0-3.4 2.5-6 5.5-6s5.5 2.6 5.5 6',
  spark: 'M19.4 2.6c.25 1.6.95 2.6 2.4 3.4-1.45.8-2.15 1.8-2.4 3.4-.25-1.6-.95-2.6-2.4-3.4 1.45-.8 2.15-1.8 2.4-3.4Z',
  strokeWidth: 2.4,
} as const;

/** The «child» icon as SVG markup, for pages with no framework (the site). */
export function childSvg(className = 'icon-child'): string {
  const { viewBox, head, body, spark, strokeWidth } = CHILD;
  return `<svg class="${className}" viewBox="${viewBox}" width="1em" height="1em" aria-hidden="true" focusable="false"><circle cx="${head.cx}" cy="${head.cy}" r="${head.r}" fill="currentColor"/><path d="${body}" fill="none" stroke="currentColor" stroke-width="${strokeWidth}" stroke-linecap="round"/><path class="icon-spark" d="${spark}" fill="currentColor"/></svg>`;
}

/**
 * «Permissions and hints»: a rounded shield with a tick and a little star — what the child may use. The shield and
 * the tick take the colour of the text; the star is `.icon-spark`, coloured by each side (the accent).
 */
export const PERMISSIONS = {
  viewBox: '0 0 24 24',
  /** Stroked, round joins. */
  shield: 'M12 2.5 4.5 5.3v5.6c0 4.6 3.1 8.6 7.5 10.1 4.4-1.5 7.5-5.5 7.5-10.1V5.3L12 2.5Z',
  shieldWidth: 2,
  /** Stroked, round caps and joins. */
  tick: 'm8.4 12.1 2.5 2.5 4.8-5',
  tickWidth: 2.2,
  /** Filled. */
  spark: 'm19.2 1.2.6 1.3 1.4.2-1 1 .2 1.4-1.2-.7-1.3.7.3-1.4-1-1 1.4-.2.6-1.3Z',
} as const;

/**
 * The mark of Pulsar Kids — the one place a planet stands for the product itself rather than a galaxy of games: a round
 * violet sky, a golden planet with a pink ring, a white four-pointed star, and a spark that travels along the ring (the
 * owner, 2026-12-02: the mark beside «Pulsar Kids» in Gmail, everywhere). The same shapes make the pages' mark (below),
 * the app icons, the sender's avatar and the letters' picture (`scripts/brand-icons.mjs`).
 */
export const LOGO = {
  viewBox: '0 0 100 100',
  sky: { from: '#4f46e5', to: '#9333ea' },
  planet: { cx: 50, cy: 53.4, r: 20.2, from: '#fde047', to: '#fb923c' },
  /** The ring, before it is tilted. */
  ring: { cx: 50, cy: 53.4, rx: 33.6, ry: 9.2, tilt: -18, color: '#f0abfc', width: 5 },
  /** The star, at rest beside the planet. */
  star: { x: 73.5, y: 26.9, path: 'M0-8.8 2.5-2.5 8.8 0 2.5 2.5 0 8.8-2.5 2.5-8.8 0-2.5-2.5Z' },
  dots: [
    { cx: 25.2, cy: 26.7, r: 2.5, opacity: 0.9 },
    { cx: 80.2, cy: 78.6, r: 1.8, opacity: 0.8 },
  ],
} as const;

/** Where the spark is, in the ring's own (tilted) frame, `turn` of the way round (0 — the right tip, at rest; the near half comes first). */
export function starAt(turn: number): { x: number; y: number; near: boolean } {
  const angle = turn * 2 * Math.PI;
  return { x: LOGO.ring.rx * Math.cos(angle), y: LOGO.ring.ry * Math.sin(angle), near: turn % 1 < 0.5 };
}

/**
 * What the mark is drawn of, from the far to the near: `far` and `near` are put where the spark is (in the ring's
 * frame). `sky` — the round violet ground (a tile that has its own ground draws it without).
 */
export function logoShapes(id: string, far: string, near: string, { sky = true } = {}): string {
  const { planet, ring, star, dots } = LOGO;
  const tilted = `transform="translate(${ring.cx} ${ring.cy}) rotate(${ring.tilt})"`;
  const half = (sweep: 0 | 1) => `<path d="M${ring.rx} 0A${ring.rx} ${ring.ry} 0 0 ${sweep} ${-ring.rx} 0" fill="none" stroke="${ring.color}" stroke-width="${ring.width}" stroke-linecap="round"/>`;
  const ground = sky ? `<circle cx="50" cy="50" r="50" fill="url(#${id}-sky)"/>` : '';
  return `<defs><linearGradient id="${id}-sky" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${LOGO.sky.from}"/><stop offset="1" stop-color="${LOGO.sky.to}"/></linearGradient><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${planet.from}"/><stop offset="1" stop-color="${planet.to}"/></linearGradient></defs>${ground}<g ${tilted}>${half(0)}${far}</g><circle cx="${planet.cx}" cy="${planet.cy}" r="${planet.r}" fill="url(#${id})"/><g ${tilted}>${half(1)}${near}</g><path d="${star.path}" fill="#fff" transform="translate(${star.x} ${star.y})"/>${dots.map((d) => `<circle cx="${d.cx}" cy="${d.cy}" r="${d.r}" fill="#fff" opacity="${d.opacity}"/>`).join('')}`;
}

/** The spark itself: a white point with a soft glow. */
export const logoStar = (attributes = '') => `<g${attributes}><circle r="6" fill="#fff" opacity="0.35"/><circle r="3.6" fill="#fff"/></g>`;

/** The mark as SVG markup. The spark is drawn behind and before the planet; `styles/logo.css` shows the one whose half it is on and moves both. */
export function logoMarkSvg(className = 'icon-logo'): string {
  const { x } = starAt(0);
  const spark = (name: string, shown: boolean) => `<g transform="translate(${x} 0)"${shown ? '' : ' opacity="0"'} class="${name}">${logoStar()}</g>`;
  return `<svg class="${className} pk-logo" xmlns="http://www.w3.org/2000/svg" viewBox="${LOGO.viewBox}" width="1em" height="1em" aria-hidden="true" focusable="false">${logoShapes('pk-logo-planet', spark('pk-logo-far', false), spark('pk-logo-near', true))}</svg>`;
}
