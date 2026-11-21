/**
 * Where on a game's path the keys of knowledge and the residents wait. A key
 * comes every sixth step (`KEY_GAP`, since 21 November 2026 — first every fifth,
 * before that about one in seven); a resident about once in seven steps (`REWARD_GAP`), the gaps
 * drawn at random — but from the game's own id, so a path keeps them where
 * they were across sessions, reloads and devices, and the path modal can show
 * them in advance.
 *
 * ONE step carries at most ONE reward. Gifts and treasure chests have their
 * fixed steps (`pathStops.ts`); keys and then residents are laid out on the
 * plain steps that are left — each one that was drawn onto a taken step moves
 * to the nearest free one (`pathRewards`; residents are laid first). A reward that finds no free step
 * near its own is dropped rather than doubled up.
 *
 * A free-play game (no path) hands out its keys and residents over the levels
 * played, by the same draw — never both on the same level either.
 *
 * Pure (`pathStops.ts` is too) so it runs under `node --test`.
 */
import { isPlainStep } from './pathStops.ts';

/** The shortest and the longest walk from one resident to the next: about one in seven. */
export const REWARD_GAP = { min: 5, max: 9 } as const;
/**
 * The walk from one key to the next: every sixth step. When that step is taken
 * by a gift or a chest, the key steps aside to a plain step next to it (`pathRewards`).
 */
export const KEY_GAP = { min: 6, max: 6 } as const;

type Gap = { readonly min: number; readonly max: number };

/** FNV-1a: a game's id turned into a seed. */
function hash(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** mulberry32 — the same draw for the same seed, everywhere. */
function chance(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const cache = new Map<string, number[]>();

/** Steps 1…`until` drawn for `seed`, one every `gap` steps. */
function draw(seed: string, until: number, span: Gap): number[] {
  const id = `${seed}#${span.min}-${span.max}#${until}`;
  const known = cache.get(id);
  if (known) return known;
  const next = chance(hash(seed));
  const gap = () => span.min + Math.floor(next() * (span.max - span.min + 1));
  const out: number[] = [];
  for (let step = gap(); step <= until; step += gap()) out.push(step);
  cache.set(id, out);
  return out;
}

/** The steps drawn for keys of game `game` (its path key, `module:sub`), up to `until`. */
export const keySteps = (game: string, until: number): number[] => draw(game, until, KEY_GAP);
/** The steps drawn for residents of game `game`, up to `until` — a draw of its own. */
export const residentDraw = (game: string, until: number): number[] => draw(`${game}#resident`, until, REWARD_GAP);

/** How far a reward may step aside to find a free step: back one, forward one, then two, then three. */
const ASIDE = [0, -1, 1, -2, 2, -3, 3] as const;

export interface PathRewards {
  keys: number[];
  residents: number[];
}

const laid = new Map<string, PathRewards>();

/**
 * The keys and residents of a path of `total` steps: each on a plain step (no
 * gift, no chest), never two on one step. The last step of a path is never
 * passed (the frontier stays on it), so it carries neither.
 */
export function pathRewards(game: string, total: number): PathRewards {
  const id = `${game}#path#${total}`;
  const known = laid.get(id);
  if (known) return known;
  const until = total - 1;
  const taken = new Set<number>();
  const place = (drawn: readonly number[]) => {
    const out: number[] = [];
    for (const step of drawn) {
      const at = ASIDE.map((by) => step + by).find((s) => s >= 1 && s <= until && !taken.has(s) && isPlainStep(s, total));
      if (at === undefined) continue;
      taken.add(at);
      out.push(at);
    }
    return out.sort((a, b) => a - b);
  };
  // Residents first: they are rarer and a planet waits for them; a key, every sixth step, finds a free step more easily.
  const residents = place(residentDraw(game, until));
  const keys = place(keySteps(game, until));
  const rewards = { keys, residents };
  laid.set(id, rewards);
  return rewards;
}

export const keyStepsOnPath = (game: string, total: number): number[] => pathRewards(game, total).keys;
export const residentStepsOnPath = (game: string, total: number): number[] => pathRewards(game, total).residents;

/** Does this step of a path of `total` steps carry a key? */
export function hasKey(game: string, step: number, total: number): boolean {
  return keyStepsOnPath(game, total).includes(step);
}

/** Does this step of a path of `total` steps bring a resident? */
export function hasResident(game: string, step: number, total: number): boolean {
  return residentStepsOnPath(game, total).includes(step);
}

/** How many keys a path has given: its key steps below the frontier. */
export function keysOnPath(game: string, frontier: number, total: number): number {
  const passed = Math.min(total, frontier) - 1;
  return keyStepsOnPath(game, total).filter((s) => s <= passed).length;
}

/** The levels of a free-play game (1-based count of levels played) that bring a key: the first `limit` of the draw. */
export function freeKeyPlays(game: string, limit: number): number[] {
  return keySteps(game, limit * KEY_GAP.max).slice(0, limit);
}

/** Does the `play`-th level of a free-play game bring a resident? Never one that brings a key. */
export function freeResidentAt(game: string, play: number, keyLimit: number): boolean {
  // Drawn a hundred levels at a time, so the draw is not made anew for every level.
  return residentDraw(game, Math.ceil(play / 100) * 100).includes(play) && !freeKeyPlays(game, keyLimit).includes(play);
}
