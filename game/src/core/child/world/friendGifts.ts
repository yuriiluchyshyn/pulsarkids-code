/**
 * «Подарунки друзів» (spec v3.0, `docs/architecture/referrals.md`): three gifts on every planet of the child's
 * world, each opened when a family the parents invited signs up and makes a child's profile. Like everything of the
 * world, a gift's FORM belongs to its planet (no gift stands on two planets) and the planet's style paints it — a
 * theme has no say. Names: `friendGifts.<planet>` of every language's `world.json`, in this order.
 *
 * Pure data (no React, no `@/` imports).
 */
import type { LangCode } from '../../language/types.ts';
import type { PlanetId } from './planetWorlds.ts';
import { PLANET_IDS } from './planetWorlds.ts';
import UK from '../../../locales/app/uk/world.json' with { type: 'json' };
import EN from '../../../locales/app/en/world.json' with { type: 'json' };
import PL from '../../../locales/app/pl/world.json' with { type: 'json' };

/** How a gift is drawn (`components/world/art/giftShapes.tsx`). */
export type GiftShape =
  | 'seahorse'
  | 'windharp'
  | 'pearlshell'
  | 'aurora'
  | 'icelantern'
  | 'starsled'
  | 'carousel'
  | 'hourglass'
  | 'harvestcart'
  | 'stormeye'
  | 'thunderdrum'
  | 'airship'
  | 'rocket'
  | 'robodog'
  | 'sandyacht'
  | 'treehouse'
  | 'rainbow'
  | 'dragonkite'
  | 'cloudswing'
  | 'mirrorflower'
  | 'starlamp'
  | 'sundial'
  | 'sunlens'
  | 'wingmail';

/** The gifts of every planet, slot 1…3. */
export const FRIEND_GIFTS: Record<PlanetId, readonly [GiftShape, GiftShape, GiftShape]> = {
  neptune: ['seahorse', 'windharp', 'pearlshell'],
  uranus: ['aurora', 'icelantern', 'starsled'],
  saturn: ['carousel', 'hourglass', 'harvestcart'],
  jupiter: ['stormeye', 'thunderdrum', 'airship'],
  mars: ['rocket', 'robodog', 'sandyacht'],
  earth: ['treehouse', 'rainbow', 'dragonkite'],
  venus: ['cloudswing', 'mirrorflower', 'starlamp'],
  mercury: ['sundial', 'sunlens', 'wingmail'],
};

/** Gifts on a planet. */
export const GIFT_SLOTS = [1, 2, 3] as const;
export type GiftSlot = (typeof GIFT_SLOTS)[number];

/** What the child sees of a gift: a silhouette; an invitation on its way; ready to open; standing on the planet. */
export type GiftState = 'locked' | 'invite_sent' | 'ready' | 'placed';

const NAMES: Record<LangCode, Record<PlanetId, string[]>> = {
  uk: UK.friendGifts,
  en: EN.friendGifts,
  pl: PL.friendGifts,
} as Record<LangCode, Record<PlanetId, string[]>>;

export interface FriendGift {
  /** The planet's number (1 = Neptune). */
  planet: number;
  planetId: PlanetId;
  slot: GiftSlot;
  shape: GiftShape;
  name: string;
}

/** The three gifts of a planet (1-based), named in `lang`. */
export function giftsOf(planet: number, lang: LangCode): FriendGift[] {
  const planetId = PLANET_IDS[Math.max(1, Math.min(PLANET_IDS.length, planet)) - 1];
  return GIFT_SLOTS.map((slot) => ({ planet, planetId, slot, shape: FRIEND_GIFTS[planetId][slot - 1], name: NAMES[lang][planetId][slot - 1] }));
}
