/**
 * The drawn icons of the main page's cards («Для чого Pulsar Kids», «Кабінет батьків») in place of emoji, which
 * look different on every phone and do not wear the night sky's colours.
 *
 * **They are never planets.** A planet stands for a galaxy of games (`@pulsar/brand/galaxies`), so it is drawn only
 * where there are games (the galaxies' cards, the hub). These cards tell what the product does for a child and for a
 * parent, so each is another thing of space — a comet, a rocket, a satellite dish, a helmet, the moon, a telescope,
 * a constellation — on a soft glow of its colour, with the mark's four-pointed star beside it, so the set still reads
 * as one (docs/site-structure.md). The site alone uses them, so they live here, not in `packages/`. The template
 * names them `{{@featHint}}`, …
 */

export type FeatureIconId = 'hint' | 'voice' | 'steps' | 'free' | 'sessions' | 'rest' | 'time' | 'children' | 'goals' | 'settings';

interface Drawing {
  /** The light and the deep colour of the thing; the glow behind it is the light one. */
  from: string;
  to: string;
  /** The thing itself: `$` stands for its deep colour, `%` for its gradient (`url(#…)`). */
  art: string;
  /** Where the mark's star stands, so it never covers the thing. */
  star?: [number, number];
}

const W = '#ffffff';
const SUN = '#fde047';
const SUN_EDGE = '#f59e0b';

const DRAWINGS: Record<FeatureIconId, Drawing> = {
  // A mistake is a hint: a comet — a light that shows the way.
  hint: {
    from: '#fde68a',
    to: '#d97706',
    art: `<path d="M12 90C30 74 44 58 54 34l16 16C46 60 30 74 12 90Z" fill="%" opacity="0.85"/>
    <path d="M22 86c14-10 26-22 34-38" stroke="${W}" stroke-width="2.4" stroke-linecap="round" fill="none" opacity="0.7"/>
    <circle cx="64" cy="40" r="13" fill="${SUN}" stroke="${SUN_EDGE}" stroke-width="2"/>
    <circle cx="60" cy="36" r="4.5" fill="${W}" opacity="0.75"/>`,
    star: [86, 14],
  },
  // Played before reading: a satellite dish and its signal.
  voice: {
    from: '#c4b5fd',
    to: '#7c3aed',
    art: `<path d="M24 42A26 26 0 0 0 60 78Z" fill="${W}"/>
    <path d="M24 42A26 26 0 0 0 60 78" stroke="%" stroke-width="4" fill="none"/>
    <path d="M42 60l14-14" stroke="$" stroke-width="3" stroke-linecap="round"/>
    <circle cx="57" cy="45" r="4" fill="${SUN}" stroke="${SUN_EDGE}" stroke-width="1.2"/>
    <path d="M64 33a11 11 0 0 1 11 11M66 22a22 22 0 0 1 20 20" stroke="${W}" stroke-width="4" stroke-linecap="round" fill="none"/>
    <path d="M38 72l-6 14h24l-6-12" stroke="$" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`,
    star: [16, 18],
  },
  // A path of steps: a rocket on its way up.
  steps: {
    from: '#86efac',
    to: '#15803d',
    art: `<g transform="rotate(32 50 52)">
    <path d="M43 66Q50 92 57 66Z" fill="${SUN}" stroke="${SUN_EDGE}" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="M40 54L28 70l13-3ZM60 54l12 16-13-3Z" fill="%"/>
    <path d="M50 14c11 10 13 28 10 52H40c-3-24-1-42 10-52Z" fill="${W}"/>
    <path d="M50 14c5 4 8 10 9.5 17h-19C42 24 45 18 50 14Z" fill="%"/>
    <circle cx="50" cy="44" r="6.5" fill="%" stroke="$" stroke-width="2"/>
    <circle cx="48" cy="42" r="2" fill="${W}" opacity="0.8"/>
    </g>`,
    star: [16, 22],
  },
  // Free and with no ads, safe: an astronaut's helmet.
  free: {
    from: '#5eead4',
    to: '#0f766e',
    art: `<circle cx="50" cy="48" r="28" fill="${W}"/>
    <rect x="30" y="34" width="40" height="27" rx="13.5" fill="%"/>
    <path d="M37 42c3-3 7-4 11-4" stroke="${W}" stroke-width="3" stroke-linecap="round" opacity="0.7"/>
    <rect x="32" y="72" width="36" height="10" rx="5" fill="%"/>
    <circle cx="74" cy="44" r="3.5" fill="$"/>`,
    star: [84, 16],
  },
  // Play in sessions: the moon in its phases, one after another.
  sessions: {
    from: '#93c5fd',
    to: '#1d4ed8',
    art: `<path d="M14 40Q50 14 86 40" stroke="${W}" stroke-width="2.2" stroke-dasharray="3 5" stroke-linecap="round" fill="none" opacity="0.8"/>
    <g fill="$"><circle cx="22" cy="58" r="11"/><circle cx="50" cy="58" r="11"/><circle cx="78" cy="58" r="11"/></g>
    <path d="M22 47a11 11 0 0 1 0 22 7 11 0 0 0 0-22Z" fill="${W}"/>
    <path d="M50 47a11 11 0 0 1 0 22Z" fill="${W}"/>
    <circle cx="78" cy="58" r="11" fill="${W}"/>
    <circle cx="74" cy="55" r="2.2" fill="%" opacity="0.5"/><circle cx="81" cy="62" r="1.6" fill="%" opacity="0.5"/>`,
    star: [50, 14],
  },
  // A soft end: the moon asleep.
  rest: {
    from: '#a5b4fc',
    to: '#4338ca',
    art: `<path d="M54 18a34 34 0 1 0 28 50A27 27 0 0 1 54 18Z" fill="${SUN}" stroke="${SUN_EDGE}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M40 54q5 5 10 0" stroke="#92400e" stroke-width="2.8" stroke-linecap="round" fill="none"/>
    <circle cx="38" cy="64" r="3.5" fill="#fb923c" opacity="0.55"/>
    <path d="M66 30h9l-9 10h9M80 16h6l-6 7h6" stroke="${W}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`,
    star: [86, 46],
  },
  // Screen time with no tears: the hourglass the child sees, with stars for sand.
  time: {
    from: '#fdba74',
    to: '#c2410c',
    art: `<path d="M34 22c0 14 13 18 13 28s-13 14-13 28h32c0-14-13-18-13-28s13-14 13-28Z" fill="${W}" opacity="0.92"/>
    <path d="M40 27h20c-2 6-8 9-10 13-2-4-8-7-10-13Z" fill="${SUN}"/>
    <path d="M39 74c2-7 9-10 11-15 2 5 9 8 11 15Z" fill="${SUN}"/>
    <path d="M50 52l1.2 3 3 1.2-3 1.2-1.2 3-1.2-3-3-1.2 3-1.2Z" fill="${SUN_EDGE}"/>
    <path d="M28 20h44M28 80h44" stroke="%" stroke-width="6" stroke-linecap="round"/>`,
    star: [84, 50],
  },
  // A profile for every child: two little astronauts' helmets.
  children: {
    from: '#f9a8d4',
    to: '#be185d',
    art: `<circle cx="64" cy="44" r="17" fill="${W}" opacity="0.9"/>
    <rect x="52" y="36" width="24" height="16" rx="8" fill="%" opacity="0.85"/>
    <rect x="54" y="62" width="20" height="6" rx="3" fill="%" opacity="0.85"/>
    <circle cx="38" cy="56" r="21" fill="${W}"/>
    <rect x="23" y="46" width="30" height="20" rx="10" fill="%"/>
    <path d="M28 52c2-2 5-3 8-3" stroke="${W}" stroke-width="2.6" stroke-linecap="round" opacity="0.7"/>
    <rect x="25" y="80" width="26" height="7" rx="3.5" fill="%"/>`,
    star: [86, 16],
  },
  // Family goals: a constellation — points joined into one picture, the brightest at its end.
  goals: {
    from: '#fda4af',
    to: '#be123c',
    art: `<path d="M18 72L36 48l22 12 12-26M58 60l12 22" stroke="${W}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" fill="none" opacity="0.85"/>
    <g fill="${W}"><circle cx="18" cy="72" r="5"/><circle cx="36" cy="48" r="5"/><circle cx="58" cy="60" r="5"/><circle cx="70" cy="82" r="4"/></g>
    <path d="M70 16l5.3 10.8 11.9 1.7-8.6 8.4 2 11.8L70 43.1l-10.6 5.6 2-11.8-8.6-8.4 11.9-1.7Z" fill="${SUN}" stroke="${SUN_EDGE}" stroke-width="2" stroke-linejoin="round"/>`,
    star: [18, 22],
  },
  // Settings for the child: a telescope, turned to just the right star.
  settings: {
    from: '#67e8f9',
    to: '#0e7490',
    art: `<g transform="rotate(-28 48 48)">
    <rect x="20" y="40" width="50" height="16" rx="6" fill="${W}"/>
    <rect x="66" y="36" width="12" height="24" rx="4" fill="%"/>
    <rect x="13" y="43" width="9" height="10" rx="2.5" fill="%"/>
    <rect x="40" y="38" width="6" height="20" rx="2" fill="$"/>
    </g>
    <path d="M47 58l-12 28M49 58v28M51 58l12 28" stroke="$" stroke-width="3.6" stroke-linecap="round"/>`,
    star: [86, 12],
  },
};

/** The four-pointed star of the Pulsar Kids mark, drawn at (0, 0) — the same as on the galaxies. */
const STAR = 'M0-9l2.4 6 6 2.4-6 2.4-2.4 6-2.4-6-6-2.4 6-2.4Z';

export const FEATURE_ICON_IDS = Object.keys(DRAWINGS) as FeatureIconId[];

/** A card's icon as SVG markup; ids inside are prefixed, so all of them share one page. */
export function featureIconSvg(id: FeatureIconId): string {
  const d = DRAWINGS[id];
  const fill = `feat-${id}`;
  const glow = `feat-${id}-glow`;
  const [sx, sy] = d.star ?? [84, 16];
  const art = d.art.split('%').join(`url(#${fill})`).split('$').join(d.to);
  return `<svg class="icon-feature" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="1em" height="1em" aria-hidden="true" focusable="false"><defs><linearGradient id="${fill}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${d.from}"/><stop offset="1" stop-color="${d.to}"/></linearGradient><radialGradient id="${glow}"><stop offset="0" stop-color="${d.from}" stop-opacity="0.55"/><stop offset="1" stop-color="${d.from}" stop-opacity="0"/></radialGradient></defs><circle cx="50" cy="52" r="48" fill="url(#${glow})"/>${art}<path d="${STAR}" transform="translate(${sx} ${sy})" fill="${SUN}" stroke="${SUN_EDGE}" stroke-width="1.2" stroke-linejoin="round"/></svg>`;
}
