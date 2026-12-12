/**
 * The colours of Pulsar Kids as values, for code that cannot read a CSS variable: the game's default theme
 * (`core/theme/themes.ts`), Stripe's form (`stripeLook.ts`), the letters (`scripts/engagement-templates.mjs`) — mail
 * clients read no stylesheet. The same values are CSS variables in `styles/night-sky.css`
 * (`--pulsar-<name>`, kebab-case); `tests/colors.test.ts` keeps the two equal.
 */
export const PULSAR = {
  /** The night sky's words: the text and the quieter text on it. */
  ink: '#e8ecff',
  soft: '#aab2db',
  /** The violet of buttons and links, and its lighter shade. */
  brand: '#7c6cff',
  brandLight: '#a79bff',
  /** The sea-blue accent: stars, highlights, the hearts and sparks of the icons. */
  accent: '#35d6e8',
  /** The yellow of «Kids», of the sun and of rewards. */
  sun: '#fde047',
  /** The soft champagne gold of every star (owner's reference, 2026-12-11), and the near-white gold of a star's hot centre. */
  star: '#efca86',
  starHot: '#fff0c1',
  /** The deep purple sky of the public site and the letters (the ad pictures' sky), top and bottom of its gradient. */
  sky1: '#1e0a45',
  sky2: '#4c1d95',
} as const;

export type PulsarColor = keyof typeof PULSAR;

/** `brandLight` → `--pulsar-brand-light`. */
export const cssVarOf = (name: PulsarColor): string => `--pulsar-${name.replace(/[A-Z0-9]/g, (c) => `-${c.toLowerCase()}`)}`;
