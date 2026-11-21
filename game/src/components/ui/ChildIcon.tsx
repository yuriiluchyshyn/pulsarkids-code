import { CHILD } from '@pulsar/brand/icons';

/**
 * «Child» — a little figure with a four-pointed star beside it (`@pulsar/brand/icons`, the same on the site), in place
 * of 🧒 (the owner, 2026-11-21: «поміняй цю дефолтну іконку на якусь під наш сайт»). The figure is the colour of the
 * text, the star the theme's accent. Sized by the font: `1em`.
 */
export function ChildIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox={CHILD.viewBox} width="1em" height="1em" style={{ verticalAlign: '-0.15em' }} aria-hidden focusable="false">
      <circle cx={CHILD.head.cx} cy={CHILD.head.cy} r={CHILD.head.r} fill="currentColor" />
      <path d={CHILD.body} fill="none" stroke="currentColor" strokeWidth={CHILD.strokeWidth} strokeLinecap="round" />
      <path d={CHILD.spark} fill="var(--accent, currentColor)" />
    </svg>
  );
}
