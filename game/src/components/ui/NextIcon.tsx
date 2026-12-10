import { useId } from 'react';
import { CHECK_MARK, NEXT_ARROW } from '@pulsar/ui/icons';

/**
 * «Next» — the arrow of «back» turned round, its little star trailing behind (`@pulsar/ui/icons`). The arrow is the
 * colour of the text; the star is the theme's sun. Sized by the font: `1em`.
 */
export function NextIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox={NEXT_ARROW.viewBox} width="1em" height="1em" aria-hidden focusable="false">
      <g fill="none" stroke="currentColor" strokeWidth={NEXT_ARROW.strokeWidth} strokeLinecap="round" strokeLinejoin="round">
        {NEXT_ARROW.arrow.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
      <path d={NEXT_ARROW.spark} fill="currentColor" opacity="0.7" />
    </svg>
  );
}

/** The bold green tick of the site's warm buttons (`@pulsar/ui/icons` `CHECK_MARK`). Sized by the font: `1.3em`. */
export function CheckIcon({ className }: { className?: string }) {
  const id = useId().replace(/:/g, '');
  return (
    <svg className={className} viewBox={CHECK_MARK.viewBox} width="1.3em" height="1.3em" aria-hidden focusable="false">
      <defs>
        <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="2" y1="22" x2="23" y2="1">
          <stop offset="0" stopColor={CHECK_MARK.from} />
          <stop offset="1" stopColor={CHECK_MARK.to} />
        </linearGradient>
      </defs>
      <path d={CHECK_MARK.path} fill="none" stroke={`url(#${id})`} strokeWidth={CHECK_MARK.strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
