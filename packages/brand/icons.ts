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
