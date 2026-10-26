/**
 * The arithmetic of the shop (`generators/shop.ts`): how a sum is paid with the coins in a purse, how change is
 * counted up from the price to the note, how a price is taken apart the way it is paid. Sums are whole numbers of
 * the smallest unit in play (hryvnias, or kopecks when there is small change).
 *
 * Pure and free of `@/` imports so it runs under `node --test`.
 */

/**
 * The coins that make `amount` exactly, each value taken at most `most` times, the biggest first; null when they
 * cannot. `values` are the coins and notes there are, in any order.
 */
export function payWith(amount: number, values: readonly number[], most = 1): number[] | null {
  const coins = [...values].sort((a, b) => b - a).flatMap((v) => Array.from({ length: most }, () => v));
  // The fewest coins: a search over sums, small enough for a shop (amounts up to a few hundred units or 200 kopecks).
  const best = new Map<number, number[]>([[0, []]]);
  for (const coin of coins) {
    for (const [sum, used] of [...best.entries()].sort((a, b) => b[0] - a[0])) {
      const next = sum + coin;
      if (next > amount) continue;
      const known = best.get(next);
      if (!known || known.length > used.length + 1) best.set(next, [...used, coin]);
    }
  }
  const found = best.get(amount);
  return found ? [...found].sort((a, b) => b - a) : null;
}

/** A price taken apart by its places, the way it is paid: 137 → [100, 30, 7]; 1050 kopecks → [1000, 50] when `minor`. */
export function placeParts(amount: number, minor = false): number[] {
  if (minor) return [amount - (amount % 100), amount % 100].filter((p) => p > 0);
  const out: number[] = [];
  let place = 1;
  for (let left = amount; left > 0; left = Math.floor(left / 10), place *= 10) {
    const digit = left % 10;
    if (digit) out.unshift(digit * place);
  }
  return out;
}

/**
 * Counting up from the price to the note, as a seller counts out change: to the next whole (with small change), the
 * next ten, then the round sums on the way (50, 100, 200), then the note. 37 → 50: [40, 50]; 3740 kopecks → 5000:
 * [3800, 4000, 5000]. Each stop is where a hop ends; the hops are the differences.
 */
export function countUp(from: number, to: number, minor = false): number[] {
  const unit = minor ? 100 : 1;
  const stops: number[] = [];
  const add = (stop: number) => {
    if (stop > (stops[stops.length - 1] ?? from) && stop <= to) stops.push(stop);
  };
  if (minor) add(Math.ceil(from / 100) * 100);
  add(Math.ceil((stops[stops.length - 1] ?? from) / (10 * unit)) * 10 * unit);
  for (const round of [50, 100, 200, 500]) add(round * unit);
  add(to);
  return stops;
}

/** The hops between the stops of `countUp`: [37 → 40 → 50] gives [3, 10]. */
export const hopsOf = (from: number, stops: readonly number[]): number[] => stops.map((stop, i) => stop - (i === 0 ? from : stops[i - 1]));

/**
 * Adding on a price in at most two hops a child can make: a small one in one go (4 + 8), a bigger one by its tens and
 * then its ones (40 + 27: +20, +7).
 */
export function addHops(add: number): number[] {
  if (add <= 10) return [add];
  const ones = add % 10;
  return ones ? [add - ones, ones] : [add];
}
