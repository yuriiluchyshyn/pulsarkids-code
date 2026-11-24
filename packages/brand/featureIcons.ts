/**
 * The drawn icons of the main page's cards («Для чого Pulsar Kids», «Кабінет батьків») in place of emoji, which
 * look different on every phone and do not wear the night sky's colours.
 *
 * **They are never planets.** A planet stands for a galaxy of games (`@pulsar/brand/galaxies`), so it is drawn only
 * where there are games (the galaxies' cards, the hub). These cards tell what the product does for a child and for a
 * parent, so each is a plain picture of what the card says (a bulb, a speaker, steps, a shield, a gear…), drawn in the
 * night sky's way — stars in it, on a soft glow of its colour, with the mark's four-pointed star beside it, so the set still reads
 * as one (docs/site-structure.md). The site's main page names them `{{@featHint}}`, …; the game draws the same
 * ones through `components/ui/FeatureIcon.tsx` (the parents' «Спершу оберіть план», 2026-11-24) — so they live here.
 */

export type FeatureIconId = 'hint' | 'voice' | 'steps' | 'free' | 'sessions' | 'rest' | 'time' | 'children' | 'goals' | 'settings' | 'gift';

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
    art: `<path d="M50 14a24 24 0 0 0-14 43.5c3 2.3 5 5.6 5 9.5v3h18v-3c0-3.9 2-7.2 5-9.5A24 24 0 0 0 50 14Z" fill="%"/>
    <path d="M50 26l3.6 8.4 8.4 3.6-8.4 3.6L50 50l-3.6-8.4L38 38l8.4-3.6Z" fill="${W}"/>
    <path d="M41 76h18M43 84h14" stroke="$" stroke-width="5" stroke-linecap="round"/>
    <path d="M40 22a20 20 0 0 0-6 10" stroke="${W}" stroke-width="3" stroke-linecap="round" fill="none" opacity="0.6"/>`,
    star: [84, 18],
  },

  // Played before reading: a satellite dish and its signal.
  voice: {
    from: '#c4b5fd',
    to: '#7c3aed',
    art: `<path d="M18 40h12l18-15v50L30 60H18Z" fill="${W}" stroke="${W}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M30 40v20" stroke="%" stroke-width="3"/>
    <path d="M60 40a14 14 0 0 1 0 20M69 31a26 26 0 0 1 0 38" stroke="%" stroke-width="6" stroke-linecap="round" fill="none"/>`,
    star: [84, 16],
  },

  // A path of steps: a rocket on its way up.
  steps: {
    from: '#86efac',
    to: '#15803d',
    art: `<path d="M14 84h18V68h18V52h18V36h18" stroke="${W}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    <path d="M14 84h18V68h18V52h18V36h18" stroke="%" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    <path d="M77 12l3.6 7.4 8.1 1.2-5.9 5.7 1.4 8.1-7.2-3.8-7.2 3.8 1.4-8.1-5.9-5.7 8.1-1.2Z" fill="${SUN}" stroke="${SUN_EDGE}" stroke-width="1.6" stroke-linejoin="round"/>`,
    star: [20, 30],
  },

  // Free and with no ads, safe: an astronaut's helmet.
  free: {
    from: '#5eead4',
    to: '#0f766e',
    art: `<path d="M50 14l28 10v20c0 18-12 31-28 38-16-7-28-20-28-38V24Z" fill="%"/>
    <path d="M50 22l20 7v15c0 13-8.5 23-20 28-11.5-5-20-15-20-28V29Z" fill="${W}" opacity="0.18"/>
    <path d="M37 47l9 9 17-18" stroke="${W}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`,
    star: [86, 14],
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
    art: `<rect x="14" y="52" width="72" height="30" rx="15" fill="${W}"/>
    <path d="M22 60c18 6 38 6 56 0" stroke="%" stroke-width="3" stroke-linecap="round" fill="none" opacity="0.6"/>
    <path d="M44 22a16 16 0 1 0 18 24 13 13 0 0 1-18-24Z" fill="${SUN}" stroke="${SUN_EDGE}" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M66 18h8l-8 9h8" stroke="${W}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`,
    star: [84, 40],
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
    art: `<circle cx="64" cy="38" r="11" fill="%" opacity="0.85"/><path d="M46 80c0-12 8-20 18-20s18 8 18 20Z" fill="%" opacity="0.85"/>
    <circle cx="38" cy="44" r="13" fill="${W}"/><path d="M17 86c0-14 9-23 21-23s21 9 21 23Z" fill="${W}"/>
    <path d="M38 69l2 4.6 5 .7-3.6 3.5.9 5-4.3-2.4-4.3 2.4.9-5-3.6-3.5 5-.7Z" fill="${SUN}"/>`,
    star: [86, 14],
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
    art: `<path d="M44 12h12l2 9 7 3 8-5 8 8-5 8 3 7 9 2v12l-9 2-3 7 5 8-8 8-8-5-7 3-2 9H44l-2-9-7-3-8 5-8-8 5-8-3-7-9-2V44l9-2 3-7-5-8 8-8 8 5 7-3Z" fill="%"/>
    <circle cx="50" cy="50" r="17" fill="${W}"/>
    <path d="M50 39l3 7.5 7.5 3-7.5 3L50 60l-3-7.5-7.5-3 7.5-3Z" fill="${SUN}" stroke="${SUN_EDGE}" stroke-width="1.2" stroke-linejoin="round"/>`,
    star: [88, 12],
  },

  // Days of the paid plan for nothing: a gift box tied with a ribbon, a star on its bow.
  gift: {
    from: '#fde68a',
    to: '#db2777',
    art: `<rect x="18" y="44" width="64" height="40" rx="6" fill="%"/>
    <rect x="14" y="32" width="72" height="16" rx="5" fill="${W}"/>
    <rect x="44" y="32" width="12" height="52" fill="${SUN}"/>
    <path d="M50 32c-6-12-22-14-22-4 0 6 12 6 22 4Zm0 0c6-12 22-14 22-4 0 6-12 6-22 4Z" fill="${SUN}" stroke="${SUN_EDGE}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M50 54l2.4 5.6 5.6 2.4-5.6 2.4L50 70l-2.4-5.6-5.6-2.4 5.6-2.4Z" fill="${W}"/>`,
    star: [86, 16],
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
