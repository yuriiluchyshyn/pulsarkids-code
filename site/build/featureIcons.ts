/**
 * The drawn icons of the main page's cards («Для чого Pulsar Kids», «Кабінет батьків») in place of emoji, which
 * look different on every phone and do not wear the night sky's colours. They are of the family of the galaxies'
 * planets (`@pulsar/brand/galaxies`): a round planet in its own colours with a ring behind it, a white sign on its
 * face and the mark's four-pointed star in the corner — so the cards and the galaxies read as one set.
 * The site alone uses them, so they live here, not in `packages/`. The template names them `{{@featHint}}`, …
 */

export type FeatureIconId = 'hint' | 'voice' | 'steps' | 'free' | 'sessions' | 'rest' | 'time' | 'children' | 'goals' | 'settings';

interface Planet {
  from: string;
  to: string;
  ring: string;
  /** The sign over the planet; `$` stands for the planet's dark colour. */
  sign: string;
}

const W = '#ffffff';
const SUN = '#fde047';
const SUN_EDGE = '#f59e0b';

const PLANETS: Record<FeatureIconId, Planet> = {
  // A mistake is a hint: a lit bulb.
  hint: {
    from: '#fde68a',
    to: '#d97706',
    ring: '#fbbf24',
    sign: `<path d="M50 34a13 13 0 0 0-8 23.3c1.6 1.3 2.5 3 2.5 5V64h11v-1.7c0-2 .9-3.7 2.5-5A13 13 0 0 0 50 34Z" fill="${W}"/>
    <path d="M45.5 52.5 50 57l4.5-4.5M50 57v6" stroke="$" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    <path d="M45 69h10M46.5 74h7" stroke="${W}" stroke-width="3.6" stroke-linecap="round"/>`,
  },
  // Played before reading: a speaker and its sound.
  voice: {
    from: '#c4b5fd',
    to: '#7c3aed',
    ring: '#a78bfa',
    sign: `<path d="M32 49h7l10-8v28l-10-8h-7Z" fill="${W}" stroke="${W}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M56 48.5a9 9 0 0 1 0 13M61.5 43a17 17 0 0 1 0 24" stroke="${W}" stroke-width="4" stroke-linecap="round" fill="none"/>`,
  },
  // A path of steps with a flag at the top.
  steps: {
    from: '#86efac',
    to: '#15803d',
    ring: '#4ade80',
    sign: `<path d="M31 71h11V61h10V51h10V41h6" stroke="${W}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    <path d="M68 41V27" stroke="${W}" stroke-width="3" stroke-linecap="round"/>
    <path d="M69.5 27.5 78 31l-8.5 3.5Z" fill="${SUN}" stroke="${SUN_EDGE}" stroke-width="1" stroke-linejoin="round"/>`,
  },
  // Free and with no ads: a shield with a tick.
  free: {
    from: '#5eead4',
    to: '#0f766e',
    ring: '#2dd4bf',
    sign: `<path d="M50 34l15 5v11c0 10-6.5 17-15 21-8.5-4-15-11-15-21V39Z" fill="${W}"/>
    <path d="M43 53l5 5 9-10" stroke="$" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`,
  },
  // Play in sessions: a clock face.
  sessions: {
    from: '#93c5fd',
    to: '#1d4ed8',
    ring: '#60a5fa',
    sign: `<circle cx="50" cy="55" r="16" fill="${W}"/>
    <path d="M50 45v10l6.5 4.5" stroke="$" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    <g fill="$"><circle cx="50" cy="42.5" r="1.4"/><circle cx="62.5" cy="55" r="1.4"/><circle cx="50" cy="67.5" r="1.4"/><circle cx="37.5" cy="55" r="1.4"/></g>`,
  },
  // A soft end: the moon, and the hero goes to sleep.
  rest: {
    from: '#a5b4fc',
    to: '#4338ca',
    ring: '#818cf8',
    sign: `<path d="M53 36a18 18 0 1 0 13 28 15 15 0 0 1-13-28Z" fill="${W}"/>
    <path d="M60 41h7l-7 8h7" stroke="${W}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`,
  },
  // Screen time with no tears: the hourglass the child sees.
  time: {
    from: '#fdba74',
    to: '#c2410c',
    ring: '#fb923c',
    sign: `<path d="M41 38c0 9 9 11 9 17s-9 8-9 17h18c0-9-9-11-9-17s9-8 9-17Z" fill="${W}"/>
    <path d="M45 41.5h10c-1 3-4.3 4.6-5 6.5-.7-1.9-4-3.5-5-6.5Z" fill="${SUN}"/>
    <path d="M44.5 70c1-4 5.5-5.5 5.5-8.5 0 3 4.5 4.5 5.5 8.5Z" fill="${SUN}"/>
    <path d="M37 36h26M37 74h26" stroke="${W}" stroke-width="4.5" stroke-linecap="round"/>`,
  },
  // A profile for every child: two children side by side.
  children: {
    from: '#f9a8d4',
    to: '#be185d',
    ring: '#f472b6',
    sign: `<g fill="#fce7f3"><circle cx="60" cy="50" r="5.5"/><path d="M51 70c0-6.5 4-10.5 9-10.5s9 4 9 10.5Z"/></g>
    <g fill="${W}" stroke="$" stroke-width="1.6"><circle cx="42" cy="46" r="7"/><path d="M30 71c0-7.5 5.4-12.5 12-12.5s12 5 12 12.5Z" stroke-linejoin="round"/></g>`,
  },
  // Family goals: a present.
  goals: {
    from: '#fda4af',
    to: '#be123c',
    ring: '#fb7185',
    sign: `<rect x="35" y="51" width="30" height="20" rx="3" fill="${W}"/>
    <rect x="33" y="44" width="34" height="9" rx="2.5" fill="${W}"/>
    <path d="M50 44v27" stroke="$" stroke-width="4.5"/>
    <path d="M50 44c-3-7-12-8-11.5-3s8.5 3 11.5 3c3 0 11 2 11.5-3S53 37 50 44Z" fill="${SUN}" stroke="${SUN_EDGE}" stroke-width="1.2" stroke-linejoin="round"/>`,
  },
  // Settings for the child: three sliders.
  settings: {
    from: '#67e8f9',
    to: '#0e7490',
    ring: '#22d3ee',
    sign: `<path d="M34 44h32M34 55h32M34 66h32" stroke="${W}" stroke-width="4" stroke-linecap="round" opacity="0.6"/>
    <g fill="${W}" stroke="$" stroke-width="2.6"><circle cx="43" cy="44" r="5"/><circle cx="58" cy="55" r="5"/><circle cx="47" cy="66" r="5"/></g>`,
  },
};

/** The four-pointed star of the Pulsar Kids mark — the same as on the galaxies. */
const STAR = 'M83 6l2.4 6 6 2.4-6 2.4-2.4 6-2.4-6-6-2.4 6-2.4Z';

export const FEATURE_ICON_IDS = Object.keys(PLANETS) as FeatureIconId[];

/** A card's icon as SVG markup; ids inside are prefixed, so all of them share one page. */
export function featureIconSvg(id: FeatureIconId): string {
  const p = PLANETS[id];
  const gradient = `feat-${id}`;
  return `<svg class="icon-galaxy icon-feature" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="1em" height="1em" aria-hidden="true" focusable="false"><defs><linearGradient id="${gradient}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${p.from}"/><stop offset="1" stop-color="${p.to}"/></linearGradient></defs><ellipse cx="50" cy="55" rx="44" ry="11" fill="none" stroke="${p.ring}" stroke-width="5" transform="rotate(-16 50 55)"/><circle cx="50" cy="55" r="27" fill="url(#${gradient})"/><ellipse cx="40" cy="41" rx="9" ry="5" fill="${W}" opacity="0.28" transform="rotate(-35 40 41)"/>${p.sign.split('$').join(p.to)}<path d="${STAR}" fill="${SUN}" stroke="${SUN_EDGE}" stroke-width="1.2" stroke-linejoin="round"/></svg>`;
}
