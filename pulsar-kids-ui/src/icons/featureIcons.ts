/**
 * The drawn icons of the main page's cards («Для чого Pulsar Kids», «Кабінет батьків») in place of emoji, which
 * look different on every phone and do not wear the night sky's colours.
 *
 * **They are never planets.** A planet stands for a galaxy of games (`@pulsar/ui/galaxies`), so it is drawn only
 * where there are games (the galaxies' cards, the hub). These cards tell what the product does for a child and for a
 * parent, so each is a plain picture of what the card says (a bulb, a speaker, steps, a shield, a gear…), drawn in the
 * night sky's way — stars in it, on a soft glow of its colour, with the mark's four-pointed star beside it, so the set still reads
 * as one (docs/site-structure.md). The site's main page names them `{{@featHint}}`, …; the game draws the same
 * ones through `components/ui/FeatureIcon.tsx` (the parents' «Спершу оберіть план», 2026-11-24) — so they live here.
 */

export type FeatureIconId =
  | 'hint' | 'voice' | 'steps' | 'free' | 'sessions' | 'rest' | 'time' | 'children' | 'goals' | 'settings' | 'gift'
  // The parents' cabinet: the subscription's page and its plan card, the way out (2026-11-25).
  | 'card' | 'badge' | 'hourglass' | 'sprout' | 'alert' | 'door'
  // What is closed, and the settings of a child in the cabinet (2026-11-30).
  | 'lock' | 'mic' | 'micOff' | 'headphones' | 'sliders' | 'globe' | 'coin' | 'chart' | 'play' | 'calendar' | 'battery' | 'eyeOff'
  | 'stop' | 'snail' | 'turtle' | 'walk' | 'bolt' | 'study' | 'person' | 'plus' | 'printer' | 'mail' | 'phone' | 'key'
  // The child's sound, its settings and the children themselves (2026-11-30).
  | 'voiceOff' | 'effects' | 'effectsOff' | 'speech' | 'speechOff' | 'tap' | 'numbers' | 'book' | 'letters' | 'lettersOff' | 'girl' | 'boy' | 'trash'
  // The child's drawer: another player, the look of the world.
  | 'swap' | 'palette'
  // The child's world: selling a building back; the tap-to-hear speaker of every text.
  | 'sell' | 'listen' | 'build' | 'gamepad';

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
/** A child's face: its skin, and its eyes and smile. */
const SKIN = '#ffe0c2';
const FACE = '#3b2a5a';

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

  // Another player: one child's place taken by another.
  swap: {
    from: '#67e8f9',
    to: '#2563eb',
    art: `<circle cx="50" cy="42" r="11" fill="${W}"/><path d="M30 70c0-12 8-19 20-19s20 7 20 19Z" fill="${W}"/>
    <path d="M14 44a37 37 0 0 1 66-16M86 58a37 37 0 0 1-66 16" stroke="%" stroke-width="8" stroke-linecap="round" fill="none"/>
    <path d="M86 14v20H66ZM14 88V68h20Z" fill="%" stroke="%" stroke-width="4" stroke-linejoin="round"/>`,
    star: [88, 84],
  },

  // The look of the world: a painter's palette.
  palette: {
    from: '#f9a8d4',
    to: '#be185d',
    art: `<path d="M50 14c-25 0-40 17-40 37s17 37 40 37c9 0 11-8 7-13s0-13 10-13h9c8 0 14-6 14-15C90 27 71 14 50 14Z" fill="%"/>
    <circle cx="32" cy="42" r="7" fill="${W}"/><circle cx="51" cy="30" r="7" fill="${SUN}"/><circle cx="70" cy="42" r="7" fill="#67e8f9"/><circle cx="31" cy="63" r="7" fill="#86efac"/>`,
    star: [86, 80],
  },

  // Closed: a padlock, its keyhole a star.
  lock: {
    from: '#c4b5fd',
    to: '#6d28d9',
    art: `<path d="M32 46V34a18 18 0 0 1 36 0v12" stroke="${W}" stroke-width="8" stroke-linecap="round" fill="none"/><rect x="20" y="44" width="60" height="42" rx="12" fill="%"/><path d="M50 54l3.4 7.6 7.6 3.4-7.6 3.4L50 76l-3.4-7.6L39 65l7.6-3.4Z" fill="${SUN}" stroke="${SUN_EDGE}" stroke-width="1.4" stroke-linejoin="round"/>`,
    star: [86, 16],
  },

  // The microphone.
  mic: {
    from: '#93c5fd',
    to: '#1d4ed8',
    art: `<rect x="38" y="12" width="24" height="44" rx="12" fill="%"/><path d="M44 24h12M44 34h12" stroke="${W}" stroke-width="3" stroke-linecap="round" opacity="0.8"/><path d="M26 46a24 24 0 0 0 48 0M50 70v16M36 86h28" stroke="${W}" stroke-width="6" stroke-linecap="round" fill="none"/>`,
    star: [84, 16],
  },

  // The microphone put away.
  micOff: {
    from: '#cbd5e1',
    to: '#475569',
    art: `<rect x="38" y="12" width="24" height="44" rx="12" fill="%"/><path d="M26 46a24 24 0 0 0 48 0M50 70v16M36 86h28" stroke="${W}" stroke-width="6" stroke-linecap="round" fill="none" opacity="0.8"/><path d="M18 18l64 64" stroke="#f87171" stroke-width="7" stroke-linecap="round"/>`,
    star: [84, 16],
  },

  // The companion and its sound.
  headphones: {
    from: '#f9a8d4',
    to: '#be185d',
    art: `<path d="M18 62V50a32 32 0 0 1 64 0v12" stroke="${W}" stroke-width="7" stroke-linecap="round" fill="none"/><rect x="12" y="56" width="20" height="30" rx="9" fill="%"/><rect x="68" y="56" width="20" height="30" rx="9" fill="%"/>`,
    star: [50, 48],
  },

  // Sliders: the settings of sound.
  sliders: {
    from: '#67e8f9',
    to: '#0e7490',
    art: `<path d="M16 28h68M16 50h68M16 72h68" stroke="${W}" stroke-width="6" stroke-linecap="round"/><circle cx="62" cy="28" r="10" fill="%"/><circle cx="34" cy="50" r="10" fill="%"/><circle cx="68" cy="72" r="10" fill="%"/>`,
    star: [86, 12],
  },

  // Countries and languages: a globe of lines.
  globe: {
    from: '#86efac',
    to: '#15803d',
    art: `<circle cx="50" cy="52" r="34" fill="%"/><path d="M16 52h68M50 18c-22 22-22 46 0 68M50 18c22 22 22 46 0 68" stroke="${W}" stroke-width="4" fill="none" opacity="0.9"/>`,
    star: [86, 14],
  },

  // The money of the games: a coin.
  coin: {
    from: '#fde68a',
    to: '#d97706',
    art: `<circle cx="50" cy="52" r="34" fill="%"/><circle cx="50" cy="52" r="25" stroke="${W}" stroke-width="3" fill="none" opacity="0.7"/><path d="M50 36l4.8 10.4 11.2 1.5-8.2 7.8 2.1 11.2L50 61.4 40.1 66.9l2.1-11.2-8.2-7.8 11.2-1.5Z" fill="${W}"/>`,
    star: [86, 14],
  },

  // How the tasks go: columns that grow.
  chart: {
    from: '#5eead4',
    to: '#0f766e',
    art: `<rect x="16" y="54" width="18" height="30" rx="5" fill="${W}"/><rect x="41" y="38" width="18" height="46" rx="5" fill="%"/><rect x="66" y="20" width="18" height="64" rx="5" fill="${SUN}" stroke="${SUN_EDGE}" stroke-width="1.5"/>`,
    star: [22, 30],
  },

  // A game: a pad.
  play: {
    from: '#a5b4fc',
    to: '#4f46e5',
    art: `<path d="M30 32h40c12 0 20 12 20 28 0 12-6 20-13 20-8 0-10-10-17-10H40c-7 0-9 10-17 10-7 0-13-8-13-20 0-16 8-28 20-28Z" fill="%"/><path d="M34 44v16M26 52h16" stroke="${W}" stroke-width="6" stroke-linecap="round"/><circle cx="64" cy="47" r="4.5" fill="${SUN}"/><circle cx="74" cy="56" r="4.5" fill="${W}"/>`,
    star: [50, 20],
  },

  // A day.
  calendar: {
    from: '#fda4af',
    to: '#be123c',
    art: `<rect x="14" y="22" width="72" height="64" rx="10" fill="${W}"/><path d="M14 32a10 10 0 0 1 10-10h52a10 10 0 0 1 10 10v10H14Z" fill="%"/><path d="M32 14v14M68 14v14" stroke="$" stroke-width="6" stroke-linecap="round"/><path d="M50 50l3.6 7.6 8.2 1.1-6 5.7 1.5 8.2-7.3-4-7.3 4 1.5-8.2-6-5.7 8.2-1.1Z" fill="${SUN}" stroke="${SUN_EDGE}" stroke-width="1.4"/>`,
    star: [90, 12],
  },

  // Strength coming back: a battery.
  battery: {
    from: '#86efac',
    to: '#16a34a',
    art: `<rect x="10" y="32" width="72" height="40" rx="9" stroke="${W}" stroke-width="6" fill="none"/><path d="M88 44v16" stroke="${W}" stroke-width="7" stroke-linecap="round"/><rect x="18" y="40" width="42" height="24" rx="4" fill="%"/><path d="M46 36L34 54h10l-4 14 14-18H44Z" fill="${SUN}" stroke="${SUN_EDGE}" stroke-width="1.2" stroke-linejoin="round"/>`,
    star: [84, 16],
  },

  // Out of sight.
  eyeOff: {
    from: '#cbd5e1',
    to: '#475569',
    art: `<path d="M10 52c12-20 26-28 40-28s28 8 40 28c-12 20-26 28-40 28S22 72 10 52Z" fill="%"/><circle cx="50" cy="52" r="14" fill="${W}"/><path d="M18 18l64 66" stroke="#f87171" stroke-width="7" stroke-linecap="round"/>`,
    star: [88, 18],
  },

  // Standing still.
  stop: {
    from: '#fca5a5',
    to: '#b91c1c',
    art: `<path d="M36 14h28l22 22v28L64 86H36L14 64V36Z" fill="%"/><path d="M34 50h32" stroke="${W}" stroke-width="9" stroke-linecap="round"/>`,
    star: [88, 14],
  },

  // Very slow: a snail.
  snail: {
    from: '#fdba74',
    to: '#c2410c',
    art: `<path d="M10 76h62c10 0 14-6 14-14V40" stroke="${W}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="46" cy="50" r="26" fill="%"/><path d="M46 50c0-6 9-6 9 1 0 9-17 10-18-2-1-13 17-17 26-8" stroke="${W}" stroke-width="4" stroke-linecap="round" fill="none"/><path d="M86 40l-5-12M86 40l7-11" stroke="${W}" stroke-width="4" stroke-linecap="round"/>`,
    star: [18, 18],
  },

  // Slow: a turtle.
  turtle: {
    from: '#86efac',
    to: '#15803d',
    art: `<path d="M22 70l-6 12M62 70l6 12M76 58c8 0 14-4 14-10s-6-9-10-6l-8 8" stroke="${W}" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M12 66c0-22 14-36 31-36s31 14 31 36Z" fill="%"/><path d="M30 64l6-20h14l6 20" stroke="${W}" stroke-width="3.5" fill="none" opacity="0.85"/>`,
    star: [84, 18],
  },

  // Moderate: steps of two feet.
  walk: {
    from: '#93c5fd',
    to: '#1d4ed8',
    art: `<circle cx="54" cy="18" r="10" fill="${W}"/><path d="M52 34L46 56l14 12 4 18M46 56L32 84M50 38l-16 8-4 14M54 38l8 12 14 4" stroke="%" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`,
    star: [84, 20],
  },

  // Fast: a bolt.
  bolt: {
    from: '#fde68a',
    to: '#f59e0b',
    art: `<path d="M58 8L20 56h24l-6 36 42-52H54Z" fill="%" stroke="${W}" stroke-width="3" stroke-linejoin="round"/>`,
    star: [84, 18],
  },

  // Learning: a cap.
  study: {
    from: '#c4b5fd',
    to: '#6d28d9',
    art: `<path d="M26 52v18c0 8 48 8 48 0V52" fill="$"/><path d="M50 22L92 42 50 62 8 42Z" fill="%"/><path d="M84 46v22" stroke="${SUN}" stroke-width="5" stroke-linecap="round"/><circle cx="84" cy="72" r="5" fill="${SUN}" stroke="${SUN_EDGE}" stroke-width="1.2"/>`,
    star: [20, 18],
  },

  // A profile.
  person: {
    from: '#a5b4fc',
    to: '#4338ca',
    art: `<circle cx="50" cy="34" r="17" fill="${W}"/><path d="M16 88c0-20 14-32 34-32s34 12 34 32Z" fill="%"/>`,
    star: [84, 18],
  },

  // Add one more.
  plus: {
    from: '#86efac',
    to: '#16a34a',
    art: `<circle cx="50" cy="52" r="34" fill="%"/><path d="M50 34v36M32 52h36" stroke="${W}" stroke-width="9" stroke-linecap="round"/>`,
    star: [86, 14],
  },

  // Print.
  printer: {
    from: '#cbd5e1',
    to: '#475569',
    art: `<rect x="28" y="12" width="44" height="26" rx="4" fill="${W}"/><rect x="12" y="34" width="76" height="34" rx="9" fill="%"/><rect x="28" y="56" width="44" height="32" rx="4" fill="${W}"/><path d="M36 68h28M36 78h18" stroke="$" stroke-width="4" stroke-linecap="round"/>`,
    star: [86, 16],
  },

  // Letters.
  mail: {
    from: '#93c5fd',
    to: '#1d4ed8',
    art: `<rect x="10" y="24" width="80" height="56" rx="9" fill="%"/><path d="M14 30l36 28 36-28" stroke="${W}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`,
    star: [86, 14],
  },

  // The home screen of a phone.
  phone: {
    from: '#c4b5fd',
    to: '#6d28d9',
    art: `<rect x="28" y="8" width="44" height="84" rx="10" fill="%"/><rect x="34" y="18" width="32" height="58" rx="4" fill="${W}"/><path d="M50 30v24M40 46l10 10 10-10" stroke="$" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`,
    star: [84, 16],
  },

  // The password: a key.
  key: {
    from: '#fde68a',
    to: '#d97706',
    art: `<circle cx="32" cy="50" r="20" fill="%"/><circle cx="32" cy="50" r="8" fill="#0b1026" opacity="0.6"/><path d="M50 50h40M76 50v14M88 50v12" stroke="%" stroke-width="10" stroke-linecap="round"/>`,
    star: [84, 18],
  },

  // The voice put away.
  voiceOff: {
    from: '#cbd5e1',
    to: '#475569',
    art: `<path d="M18 40h12l18-15v50L30 60H18Z" fill="%" stroke="%" stroke-width="3" stroke-linejoin="round"/><path d="M62 40l22 22M84 40L62 62" stroke="#f87171" stroke-width="7" stroke-linecap="round"/>`,
    star: [84, 16],
  },

  // The sounds of the game: a note.
  effects: {
    from: '#f9a8d4',
    to: '#be185d',
    art: `<path d="M40 70V24l36-8v46" stroke="%" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="30" cy="72" r="13" fill="%"/><circle cx="66" cy="64" r="13" fill="%"/><circle cx="26" cy="68" r="4" fill="${W}" opacity="0.6"/>`,
    star: [88, 18],
  },

  // …put away.
  effectsOff: {
    from: '#cbd5e1',
    to: '#475569',
    art: `<path d="M40 70V24l36-8v46" stroke="%" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="30" cy="72" r="13" fill="%"/><circle cx="66" cy="64" r="13" fill="%"/><path d="M18 18l64 64" stroke="#f87171" stroke-width="7" stroke-linecap="round"/>`,
    star: [88, 18],
  },

  // Said aloud: a bubble with the waves of a voice.
  speech: {
    from: '#a5b4fc',
    to: '#4338ca',
    art: `<path d="M20 18h60a10 10 0 0 1 10 10v32a10 10 0 0 1-10 10H46L28 86V70h-8a10 10 0 0 1-10-10V28a10 10 0 0 1 10-10Z" fill="%"/><path d="M30 38v12M43 32v24M57 36v16M70 40v8" stroke="${W}" stroke-width="6" stroke-linecap="round"/>`,
    star: [88, 16],
  },

  // …put away.
  speechOff: {
    from: '#cbd5e1',
    to: '#475569',
    art: `<path d="M20 18h60a10 10 0 0 1 10 10v32a10 10 0 0 1-10 10H46L28 86V70h-8a10 10 0 0 1-10-10V28a10 10 0 0 1 10-10Z" fill="%"/><path d="M18 14l64 64" stroke="#f87171" stroke-width="7" stroke-linecap="round"/>`,
    star: [88, 16],
  },

  // A choice made: a finger on it.
  tap: {
    from: '#fde68a',
    to: '#d97706',
    art: `<circle cx="42" cy="28" r="19" stroke="%" stroke-width="5" fill="none" opacity="0.7"/><path d="M36 60V28a6.5 6.5 0 0 1 13 0v22l20 5c6 1.5 9 5 8 11l-4 22H44L26 70c-4-5 3-13 10-10Z" fill="%"/>`,
    star: [82, 18],
  },

  // A task: numbers on a card.
  numbers: {
    from: '#93c5fd',
    to: '#1d4ed8',
    art: `<rect x="12" y="18" width="76" height="64" rx="14" fill="%"/><path d="M28 38l8-5v34M28 67h16M60 40v20M50 50h20" stroke="${W}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`,
    star: [88, 12],
  },

  // What a task is about: an open book.
  book: {
    from: '#86efac',
    to: '#15803d',
    art: `<path d="M50 28C40 20 26 18 12 20v56c14-2 28 0 38 8 10-8 24-10 38-8V20c-14-2-28 0-38 8Z" fill="%"/><path d="M50 28v56M22 36c6 0 12 1 18 4M22 50c6 0 12 1 18 4M78 36c-6 0-12 1-18 4M78 50c-6 0-12 1-18 4" stroke="${W}" stroke-width="4" stroke-linecap="round" fill="none" opacity="0.85"/>`,
    star: [88, 12],
  },

  // Words under the pictures.
  letters: {
    from: '#67e8f9',
    to: '#0e7490',
    art: `<rect x="10" y="22" width="80" height="56" rx="14" fill="%"/><path d="M24 64l12-30 12 30M28 54h16" stroke="${W}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="65" cy="54" r="9" stroke="${W}" stroke-width="6" fill="none"/><path d="M75 44v20" stroke="${W}" stroke-width="6" stroke-linecap="round"/>`,
    star: [88, 14],
  },

  // …put away.
  lettersOff: {
    from: '#cbd5e1',
    to: '#475569',
    art: `<rect x="10" y="22" width="80" height="56" rx="14" fill="%"/><path d="M24 64l12-30 12 30M28 54h16" stroke="${W}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M18 14l64 72" stroke="#f87171" stroke-width="7" stroke-linecap="round"/>`,
    star: [88, 14],
  },

  // A girl.
  girl: {
    from: '#f9a8d4',
    to: '#be185d',
    art: `<path d="M24 92c0-13 11-20 26-20s26 7 26 20Z" fill="$"/><path d="M22 46c0-21 11-32 28-32s28 11 28 32v20c0 7-9 8-12 2H34c-3 6-12 5-12-2Z" fill="%"/><circle cx="50" cy="52" r="21" fill="${SKIN}"/><path d="M28 50c1-16 10-24 22-24s21 8 22 24c-9-1-16-5-20-11-5 6-13 10-24 11Z" fill="%"/><circle cx="42" cy="55" r="2.8" fill="${FACE}"/><circle cx="58" cy="55" r="2.8" fill="${FACE}"/><path d="M43 62c4 4 10 4 14 0" stroke="${FACE}" stroke-width="2.6" stroke-linecap="round" fill="none"/><path d="M62 20l12-6v14Zm0 0l-8-7v13Z" fill="${SUN}" stroke="${SUN_EDGE}" stroke-width="1.2" stroke-linejoin="round"/>`,
    star: [88, 22],
  },

  // A boy.
  boy: {
    from: '#93c5fd',
    to: '#1d4ed8',
    art: `<path d="M24 92c0-13 11-20 26-20s26 7 26 20Z" fill="$"/><circle cx="29" cy="54" r="5" fill="${SKIN}"/><circle cx="71" cy="54" r="5" fill="${SKIN}"/><circle cx="50" cy="52" r="22" fill="${SKIN}"/><path d="M27 50c-4-22 6-36 24-36 8 0 12 3 14 6 8 2 12 12 8 30-2-7-5-11-9-13-8 4-20 4-28 0-5 2-8 6-9 13Z" fill="%"/><circle cx="42" cy="55" r="2.8" fill="${FACE}"/><circle cx="58" cy="55" r="2.8" fill="${FACE}"/><path d="M43 62c4 4 10 4 14 0" stroke="${FACE}" stroke-width="2.6" stroke-linecap="round" fill="none"/>`,
    star: [88, 22],
  },

  // Sold back: a star coin falling into an open hand.
  sell: {
    from: '#86efac',
    to: '#15803d',
    art: `<path d="M6 60h14v30H6Z" fill="$"/><path d="M20 62c9-4 17-4 25 0l9 4h14a6 6 0 0 1 0 12H50l20-2 14-9c5-3 11 2 7 7L76 88c-4 3-8 4-13 4H20Z" fill="%"/><path d="M50 78h12" stroke="${W}" stroke-width="3" stroke-linecap="round" opacity="0.7"/>
    <circle cx="54" cy="30" r="19" fill="${SUN}" stroke="${SUN_EDGE}" stroke-width="3"/><path d="M54 19l3.4 7.2 7.8 1-5.7 5.5 1.4 7.8-6.9-3.8-6.9 3.8 1.4-7.8-5.7-5.5 7.8-1Z" fill="${W}"/>`,
    star: [88, 12],
  },

  // Tap to hear: a round speaker and its waves (yellow; `--listen-wave` recolours them on a yellow ground).
  listen: {
    from: '#c4b5fd',
    to: '#6d28d9',
    art: `<path d="M12 42a8 8 0 0 1 8-8h11l17-14c5-4 11-1 11 5v54c0 6-6 9-11 5L31 70H20a8 8 0 0 1-8-8Z" fill="%"/><path d="M21 44v12" stroke="${W}" stroke-width="4" stroke-linecap="round" opacity="0.75"/>
    <path d="M69 38a15 15 0 0 1 0 28M79 28a29 29 0 0 1 0 48" stroke="var(--listen-wave, ${SUN})" stroke-width="7" stroke-linecap="round" fill="none"/>`,
    star: [88, 12],
  },

  // Built: a hammer over bricks.
  build: {
    from: '#fdba74',
    to: '#c2410c',
    art: `<path d="M14 72h34v18H14ZM52 72h34v18H52Z" fill="%"/><path d="M30 72v18M68 72v18" stroke="${W}" stroke-width="3" opacity="0.55"/>
    <g transform="rotate(-35 50 40)"><rect x="44.5" y="30" width="12" height="48" rx="6" fill="#a16207"/><rect x="26" y="14" width="48" height="20" rx="6" fill="#e2e8f0" stroke="#64748b" stroke-width="3"/><path d="M32 20h20" stroke="${W}" stroke-width="3" stroke-linecap="round"/></g>`,
    star: [86, 12],
  },

  // Play and collect: a bright game pad.
  gamepad: {
    from: '#f0abfc',
    to: '#a21caf',
    art: `<path d="M30 30h40c13 0 22 13 22 30 0 13-7 22-15 22-9 0-11-11-19-11H42c-8 0-10 11-19 11-8 0-15-9-15-22 0-17 9-30 22-30Z" fill="%"/><path d="M30 30h40c6 0 11 3 15 8H15c4-5 9-8 15-8Z" fill="${W}" opacity="0.25"/>
    <path d="M30 46v20M20 56h20" stroke="${W}" stroke-width="7" stroke-linecap="round"/><circle cx="66" cy="49" r="5.5" fill="${SUN}"/><circle cx="77" cy="59" r="5.5" fill="#67e8f9"/><circle cx="66" cy="66" r="5" fill="${W}" opacity="0.9"/>`,
    star: [50, 18],
  },

  // Taken away: a bin.
  trash: {
    from: '#fca5a5',
    to: '#b91c1c',
    art: `<path d="M24 34h52l-5 50a8 8 0 0 1-8 7H37a8 8 0 0 1-8-7Z" fill="%"/><path d="M16 28h68M40 28v-8a5 5 0 0 1 5-5h10a5 5 0 0 1 5 5v8" stroke="%" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M42 48l2 28M58 48l-2 28" stroke="${W}" stroke-width="5" stroke-linecap="round" opacity="0.85"/>`,
    star: [88, 12],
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
