import { BACK_ARROW } from '@pulsar/brand/icons';

/**
 * «Back» — the arrow with a little star at its tail (`@pulsar/brand/icons`,
 * the same on the site). The arrow is the colour of the text; the star is the
 * theme's accent. Sized by the font: `1em`.
 */
export function BackIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox={BACK_ARROW.viewBox} width="1em" height="1em" aria-hidden focusable="false">
      <g fill="none" stroke="currentColor" strokeWidth={BACK_ARROW.strokeWidth} strokeLinecap="round" strokeLinejoin="round">
        {BACK_ARROW.arrow.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
      <path d={BACK_ARROW.spark} fill="var(--accent, currentColor)" />
    </svg>
  );
}
