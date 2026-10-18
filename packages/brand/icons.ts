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
