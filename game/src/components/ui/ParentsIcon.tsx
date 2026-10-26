import { PARENTS } from '@pulsar/brand/icons';

/**
 * «Parents» — a grown-up and a child with a little heart (`@pulsar/brand/icons`,
 * the same on the site), in place of 👨‍👩‍👧. The two are the colour of the text;
 * the heart is the theme's accent. Sized by the font: `1em`.
 */
export function ParentsIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox={PARENTS.viewBox} width="1em" height="1em" style={{ verticalAlign: "-0.15em" }} aria-hidden focusable="false">
      {PARENTS.heads.map(({ cx, cy, r }) => (
        <circle key={cx} cx={cx} cy={cy} r={r} fill="currentColor" />
      ))}
      <g fill="none" stroke="currentColor" strokeWidth={PARENTS.strokeWidth} strokeLinecap="round">
        {PARENTS.bodies.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
      <path d={PARENTS.heart} fill="var(--accent, currentColor)" />
    </svg>
  );
}
