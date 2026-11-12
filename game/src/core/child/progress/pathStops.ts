/**
 * What waits on a step of a path, and what makes a step plain.
 *
 * A path carries four different things, and ONE step holds at most one of them:
 *
 *   a progression gift   every 5th step (🎀), every 10th (🎁), the last (🏆)
 *   a treasure chest     every 3rd step that is not a gift step
 *   a key of knowledge   about one step in 7, drawn from the game's id (`pathRewards`)
 *   a resident           about one step in 7, a draw of its own (`pathRewards`)
 *
 * The first two have fixed steps; keys and residents are laid out on the
 * plain steps that are left, never two on one step — this is where all four
 * agree on what a step holds.
 *
 * Pure (no imports) so it runs under `node --test`.
 */

/** Which progression gift sits on a step, if any. */
export type GiftTier = 'small' | 'big' | 'biggest' | null;

export function giftTierOf(step: number, total: number): GiftTier {
  if (total > 0 && step === total) return 'biggest';
  if (step % 10 === 0) return 'big';
  if (step % 5 === 0) return 'small';
  return null;
}

/** Does a progression gift wait on this step? */
export function isGiftStep(step: number, total: number): boolean {
  return giftTierOf(step, total) !== null;
}

/**
 * Whether a treasure chest is hidden on this step. Chests land on every 3rd
 * step that isn't already a gift step (and never the very first step), so the
 * path alternates between gifts and hidden treasures.
 */
export function hasChest(step: number, total: number): boolean {
  if (step <= 1) return false;
  return step % 3 === 0 && !isGiftStep(step, total);
}

/** A step with nothing drawn on it: no gift, no chest — room for a key's badge. */
export function isPlainStep(step: number, total: number): boolean {
  return !isGiftStep(step, total) && !hasChest(step, total);
}
