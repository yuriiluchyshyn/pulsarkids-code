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

export type FeatureIconId =
  | 'hint' | 'voice' | 'steps' | 'free' | 'sessions' | 'rest' | 'time' | 'children' | 'goals' | 'settings' | 'gift'
  // The parents' cabinet: the subscription's page and its plan card, the way out (2026-11-25).
  | 'card' | 'badge' | 'hourglass' | 'sprout' | 'alert' | 'door';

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

  // The subscription and the way it is paid: a bank card — its stripe, its chip, its lines.
  card: {
    from: '#a5b4fc',
    to: '#4f46e5',
    art: `<rect x="10" y="26" width="80" height="52" rx="9" fill="%"/>
    <rect x="10" y="36" width="80" height="9" fill="$" opacity="0.6"/>
    <rect x="18" y="52" width="16" height="12" rx="3" fill="${SUN}" stroke="${SUN_EDGE}" stroke-width="1.5"/>
    <path d="M42 58h20M42 66h32" stroke="${W}" stroke-width="4" stroke-linecap="round"/>`,
    star: [84, 14],
  },

  // A paid plan the family has: a medal on its ribbons, a star in it — what the family chose, never a rocket.
  badge: {
    from: '#c4b5fd',
    to: '#6d28d9',
    art: `<path d="M36 56 28 88l13-7 8 11 5-25Z" fill="$"/><path d="M64 56l8 32-13-7-8 11-5-25Z" fill="$"/>
    <circle cx="50" cy="42" r="28" fill="%"/>
    <circle cx="50" cy="42" r="20" fill="${W}"/>
    <path d="M50 28l4.2 9 9.8 1.2-7.2 6.8 1.9 9.7L50 50l-8.7 4.7 1.9-9.7-7.2-6.8 9.8-1.2Z" fill="${SUN}" stroke="${SUN_EDGE}" stroke-width="1.5" stroke-linejoin="round"/>`,
    star: [86, 12],
  },

  // A plan that ends: an hourglass, the sand running down.
  hourglass: {
    from: '#fdba74',
    to: '#c2410c',
    art: `<rect x="26" y="12" width="48" height="8" rx="4" fill="$"/><rect x="26" y="80" width="48" height="8" rx="4" fill="$"/>
    <path d="M32 20h36c0 14-10 22-14 30 4 8 14 16 14 30H32c0-14 10-22 14-30-4-8-14-16-14-30Z" fill="${W}"/>
    <path d="M38 26h24c-2 8-8 13-12 18-4-5-10-10-12-18Z" fill="%"/>
    <path d="M36 76c2-8 9-12 14-14 5 2 12 6 14 14Z" fill="%"/>`,
    star: [84, 16],
  },

  // The free plan: a sprout — a start that can grow.
  sprout: {
    from: '#86efac',
    to: '#15803d',
    art: `<path d="M50 84V50" stroke="$" stroke-width="6" stroke-linecap="round"/>
    <path d="M50 56C50 36 34 26 16 28c0 18 14 30 34 28Z" fill="%"/>
    <path d="M50 46c0-18 14-28 32-26 0 16-12 28-32 26Z" fill="%" opacity="0.85"/>
    <path d="M30 86h40" stroke="$" stroke-width="6" stroke-linecap="round"/>`,
    star: [86, 14],
  },

  // A renewal not paid: a sign to look at, never a fright.
  alert: {
    from: '#fca5a5',
    to: '#b91c1c',
    art: `<path d="M50 16 86 80H14Z" fill="%" stroke="%" stroke-width="8" stroke-linejoin="round"/>
    <path d="M50 38v20" stroke="${W}" stroke-width="8" stroke-linecap="round"/><circle cx="50" cy="70" r="5" fill="${W}"/>`,
    star: [86, 14],
  },

  // Signing out: a door, its handle a little star, and the way out beside it.
  door: {
    from: '#c4b5fd',
    to: '#4c1d95',
    art: `<rect x="20" y="12" width="44" height="76" rx="6" fill="%"/>
    <rect x="28" y="20" width="28" height="60" rx="3" fill="$" opacity="0.35"/>
    <circle cx="54" cy="52" r="4.5" fill="${SUN}" stroke="${SUN_EDGE}" stroke-width="1.2"/>
    <path d="M70 50h20M81 40l10 10-10 10" stroke="$" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`,
    star: [84, 12],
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
