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
 * The mark of Pulsar Kids beside its name in the bar of every page: the ringed «wonder planet» of the app's icon (`assets/favicon.svg`), drawn
 * on its night-sky tile. The one place a planet stands for the product itself rather than a galaxy of games.
 */
export function logoMarkSvg(className = 'icon-logo'): string {
  return `<svg class="${className}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="1em" height="1em" aria-hidden="true" focusable="false"><defs><linearGradient id="pk-logo-sky" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4f46e5"/><stop offset="1" stop-color="#9333ea"/></linearGradient><linearGradient id="pk-logo-planet" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fde047"/><stop offset="1" stop-color="#fb923c"/></linearGradient></defs><rect width="100" height="100" rx="24" fill="url(#pk-logo-sky)"/><ellipse cx="50" cy="54" rx="40" ry="11" fill="none" stroke="#f0abfc" stroke-width="6" transform="rotate(-18 50 54)"/><circle cx="50" cy="54" r="24" fill="url(#pk-logo-planet)"/><path d="M10 54A40 11 0 0 0 90 54" fill="none" stroke="#f0abfc" stroke-width="6" stroke-linecap="round" transform="rotate(-18 50 54)"/><path d="M78 12l3 7.5 7.5 3-7.5 3-3 7.5-3-7.5-7.5-3 7.5-3z" fill="#fff"/><circle cx="20" cy="22" r="3" fill="#fff" opacity="0.9"/><circle cx="86" cy="84" r="2.2" fill="#fff" opacity="0.8"/></svg>`;
}
