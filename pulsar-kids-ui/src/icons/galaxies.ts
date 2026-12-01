/**
 * The drawn icons of the galaxies (subjects) of Pulsar Kids, shared by the
 * game, the site and the videos, in place of emoji that look different on
 * every phone.
 *
 * Each galaxy is a planet of the family of the Pulsar Kids mark: a round planet
 * in its own colours with a ring behind it, the subject's sign on its face or
 * on top of it, and the mark's four-pointed star in the corner. The drawings
 * are plain shapes (no text), so they read the same in every language, and
 * stay clear from 24 px up. Transparent background: they sit on the night sky
 * of the game, on the light site and float in the videos.
 *
 * Every id inside an icon is prefixed with the galaxy id, so several icons can
 * share one page.
 */

export type GalaxyIconId =
  | 'math'
  | 'language'
  | 'geography'
  | 'logic'
  | 'history'
  | 'astronomy'
  | 'ecology'
  | 'art'
  | 'science'
  | 'observation'
  | 'music';

interface Planet {
  /** Light and dark of the planet, top-left to bottom-right. */
  from: string;
  to: string;
  /** The ring behind the planet. */
  ring: string;
  /** The subject's sign, drawn over the planet; `$` stands for the galaxy id. */
  sign: string;
}

const W = '#ffffff';
const SUN = '#fde047';

const PLANETS: Record<GalaxyIconId, Planet> = {
  // + − × ÷, one in each quarter of the face.
  math: {
    from: '#67e8f9',
    to: '#2563eb',
    ring: '#38bdf8',
    sign: `<g stroke="${W}" stroke-width="5" stroke-linecap="round" fill="none">
      <path d="M39 37v14M32 44h14"/>
      <path d="M56 44h14"/>
      <path d="M34 59l10 10M44 59l-10 10"/>
      <path d="M56 64h14"/>
    </g>
    <circle cx="63" cy="58" r="2.6" fill="${W}"/><circle cx="63" cy="70" r="2.6" fill="${W}"/>`,
  },
  // A letter A (the same in Ukrainian, Polish and English) and a speech bubble.
  language: {
    from: '#f9a8d4',
    to: '#db2777',
    ring: '#f472b6',
    sign: `<g stroke="${W}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" fill="none">
      <path d="M38 70 50 38 62 70"/><path d="M42.5 59h15"/>
    </g>
    <path d="M70 10h18a5 5 0 0 1 5 5v9a5 5 0 0 1-5 5h-9l-6 5v-5h-3a5 5 0 0 1-5-5v-9a5 5 0 0 1 5-5Z" fill="${W}" stroke="#db2777" stroke-width="2" stroke-linejoin="round"/>
    <g fill="#db2777"><circle cx="73.5" cy="19.5" r="2"/><circle cx="79" cy="19.5" r="2"/><circle cx="84.5" cy="19.5" r="2"/></g>`,
  },
  // A globe with land and a flag planted on top.
  geography: {
    from: '#7dd3fc',
    to: '#0369a1',
    ring: '#38bdf8',
    sign: `<g fill="#4ade80">
      <path d="M30 46c4-6 11-8 15-5s1 8 5 10 3 8-2 10-10-1-13-5-8-5-5-10Z"/>
      <path d="M58 40c5-2 11 1 12 6s-3 6-6 9-2 9-6 9-3-6-4-10 0-12 4-14Z"/>
      <path d="M46 73c3-2 8-1 9 2s-3 4-6 4-5-4-3-6Z"/>
    </g>
    <path d="M50 27V7" stroke="#94a3b8" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M51.5 8c5-3 9 2 14-1v13c-5 3-9-2-14 1Z" fill="${SUN}"/>
    <path d="M51.5 14.5c5-3 9 2 14-1v6.5c-5 3-9-2-14 1Z" fill="#fb923c"/>`,
  },
  // A puzzle piece.
  logic: {
    from: '#c4b5fd',
    to: '#6d28d9',
    ring: '#a78bfa',
    sign: `<g fill="${W}">
      <rect x="36" y="45" width="24" height="24" rx="4"/>
      <circle cx="48" cy="44" r="6"/>
      <circle cx="61" cy="57" r="6"/>
    </g>
    <circle cx="48" cy="70" r="5" fill="url(#$-planet)"/>
    <circle cx="35" cy="57" r="5" fill="url(#$-planet)"/>`,
  },
  // A temple with columns.
  history: {
    from: '#fde68a',
    to: '#c2410c',
    ring: '#fb923c',
    sign: `<g fill="${W}">
      <path d="M33 50 50 37l17 13Z" stroke="${W}" stroke-width="3" stroke-linejoin="round"/>
      <rect x="36" y="53" width="5" height="15" rx="1.5"/>
      <rect x="47.5" y="53" width="5" height="15" rx="1.5"/>
      <rect x="59" y="53" width="5" height="15" rx="1.5"/>
      <rect x="32" y="69" width="36" height="5" rx="2"/>
    </g>`,
  },
  // A crescent moon and a star.
  astronomy: {
    from: '#818cf8',
    to: '#312e81',
    ring: '#818cf8',
    sign: `<mask id="$-moon"><rect width="100" height="100" fill="#fff"/><circle cx="51" cy="49" r="13" fill="#000"/></mask>
    <circle cx="43" cy="56" r="15" fill="${SUN}" mask="url(#$-moon)"/>
    <path d="M62 52l2.6 6.4 6.4 2.6-6.4 2.6-2.6 6.4-2.6-6.4-6.4-2.6 6.4-2.6Z" fill="${W}"/>`,
  },
  // A sprout growing out of a green planet.
  ecology: {
    from: '#86efac',
    to: '#15803d',
    ring: '#4ade80',
    sign: `<path d="M50 30V13" stroke="#166534" stroke-width="4" stroke-linecap="round"/>
    <path d="M50 20c-2-8-9-11-16-9 1 8 8 12 16 9Z" fill="#4ade80" stroke="#166534" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M50 16c2-8 9-11 16-9-1 8-8 12-16 9Z" fill="#86efac" stroke="#166534" stroke-width="2.5" stroke-linejoin="round"/>
    <g fill="#bbf7d0" opacity="0.55"><path d="M33 52c4-5 11-5 13 0s-4 9-9 8-6-4-4-8Z"/><path d="M55 62c4-3 10-2 11 2s-4 8-8 7-5-6-3-9Z"/></g>`,
  },
  // A palette with blobs of paint.
  art: {
    from: '#fda4af',
    to: '#e11d48',
    ring: '#fb7185',
    sign: `<path d="M50 41c12 0 20 6 20 14 0 6-5 8-9 7-3-1-6 0-6 3 0 4-3 6-7 6-10 0-18-6-18-15s9-15 20-15Z" fill="${W}"/>
    <circle cx="40" cy="54" r="4" fill="${SUN}"/>
    <circle cx="48" cy="47" r="4" fill="#35d6e8"/>
    <circle cx="58" cy="49" r="4" fill="#7c6cff"/>
    <circle cx="42" cy="64" r="4" fill="#4ade80"/>`,
  },
  // Four seasons, one in each quarter of the planet.
  science: {
    from: '#bbf7d0',
    to: '#16a34a',
    ring: '#a3e635',
    sign: `<clipPath id="$-face"><circle cx="50" cy="55" r="27"/></clipPath>
    <g clip-path="url(#$-face)">
      <rect x="20" y="25" width="30" height="30" fill="#86efac"/>
      <rect x="50" y="25" width="30" height="30" fill="${SUN}"/>
      <rect x="50" y="55" width="30" height="30" fill="#fb923c"/>
      <rect x="20" y="55" width="30" height="30" fill="#e0f2fe"/>
    </g>
    <g stroke="${W}" stroke-width="2.5" stroke-linecap="round"><path d="M50 28v54M23 55h54"/></g>
    <circle cx="50" cy="55" r="7" fill="${W}"/>`,
  },
  // The sun peeking from behind a cloud.
  observation: {
    from: '#7dd3fc',
    to: '#0284c7',
    ring: '#38bdf8',
    sign: `<circle cx="58" cy="47" r="10" fill="${SUN}"/>
    <g fill="${W}">
      <circle cx="42" cy="62" r="8"/><circle cx="52" cy="57" r="10"/><circle cx="62" cy="63" r="7"/>
      <rect x="34" y="62" width="34" height="8" rx="4"/>
    </g>`,
  },
  // Two joined notes.
  music: {
    from: '#fdba74',
    to: '#c2410c',
    ring: '#fb923c',
    sign: `<g fill="${W}">
      <ellipse cx="41" cy="67" rx="6" ry="4.5" transform="rotate(-20 41 67)"/>
      <ellipse cx="61" cy="63" rx="6" ry="4.5" transform="rotate(-20 61 63)"/>
      <rect x="44.5" y="42" width="3.5" height="25"/>
      <rect x="64.5" y="38" width="3.5" height="25"/>
      <path d="M44.5 42 68 37v7l-23.5 5Z"/>
    </g>`,
  },
};

export const GALAXY_ICON_IDS = Object.keys(PLANETS) as GalaxyIconId[];

/** The four-pointed star of the Pulsar Kids mark. */
const STAR = 'M83 6l2.4 6 6 2.4-6 2.4-2.4 6-2.4-6-6-2.4 6-2.4Z';

/** Ids the game's modules use where the galaxy has another (the galaxy «science» plays the module «nature»). */
const ALIASES: Record<string, GalaxyIconId> = { nature: 'science' };

/** The icon of a galaxy named by its own id or its module's id; undefined when it has none (then keep its emoji). */
export function galaxyIconOf(id: string): GalaxyIconId | undefined {
  if (id in PLANETS) return id as GalaxyIconId;
  return ALIASES[id];
}

/** The inner markup of a galaxy's icon (everything inside `<svg viewBox="0 0 100 100">`). */
export function galaxyIconBody(id: GalaxyIconId): string {
  const p = PLANETS[id];
  const sign = p.sign.split('$').join(id);
  const star = id === 'language' ? '' : `<path d="${STAR}" fill="${SUN}" stroke="#f59e0b" stroke-width="1.2" stroke-linejoin="round"/>`;
  return `<defs><linearGradient id="${id}-planet" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${p.from}"/><stop offset="1" stop-color="${p.to}"/></linearGradient></defs>
  <ellipse cx="50" cy="55" rx="44" ry="11" fill="none" stroke="${p.ring}" stroke-width="5" transform="rotate(-16 50 55)"/>
  <circle cx="50" cy="55" r="27" fill="url(#${id}-planet)"/>
  <ellipse cx="40" cy="41" rx="9" ry="5" fill="${W}" opacity="0.28" transform="rotate(-35 40 41)"/>
  ${sign}
  ${star}`;
}

/** A galaxy's icon as SVG markup, for pages with no framework (the site) and for the videos. */
export function galaxyIconSvg(id: GalaxyIconId, className = 'icon-galaxy'): string {
  return `<svg class="${className}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="1em" height="1em" aria-hidden="true" focusable="false">${galaxyIconBody(id)}</svg>`;
}
