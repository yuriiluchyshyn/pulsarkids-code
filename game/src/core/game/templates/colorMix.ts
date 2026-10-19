/**
 * The colour mixer's rules, with no screen in them: what a bowl of drops
 * looks like, when it is the colour asked for, and which way it still has to
 * go. Paints mix as pigments do (Kubelka–Munk, `spectral.js`): yellow and blue
 * give green, not the grey an average of their RGB would.
 *
 * Free of React and of `@/` imports so it runs under `node --test`.
 */
import spectral from 'spectral.js';

/** The glitters of the mixer's shelf: an effect over the paint, never a colour of their own. */
export const GLITTERS = ['gold', 'silver', 'pearl', 'crystal', 'rainbow'] as const;
export type GlitterId = (typeof GLITTERS)[number];

/** Drops in the bowl (or of a recipe), by tube id. */
export type Drops = Record<string, number>;

/** How far (OKLab) a mix may be from the sample and still be it. Two colours of the game are never closer than twice this. */
export const MIX_ACCEPT = 0.012;
/** How many drops the bowl holds. */
export const MAX_DROPS = 12;

type Lab = [number, number, number];

const labCache = new Map<string, Lab>();
/** A colour in OKLab: lightness, then green–red and blue–yellow. */
export function oklab(hex: string): Lab {
  const key = hex.toUpperCase();
  let lab = labCache.get(key);
  if (!lab) {
    lab = new spectral.Color(key).OKLab as Lab;
    labCache.set(key, lab);
  }
  return lab;
}

/** How different two colours look (OKLab distance). */
export const deltaE = (a: string, b: string): number => {
  const [x, y] = [oklab(a), oklab(b)];
  return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]);
};

/** All drops in a bowl. */
export const dropCount = (drops: Drops): number => Object.values(drops).reduce((sum, n) => sum + n, 0);

/**
 * The colour of a bowl: nothing while it is empty, the tube's own colour
 * while it holds one paint, the pigments' mix otherwise.
 */
export function mixColor(drops: Drops, tubes: Record<string, string>): string | null {
  const parts = Object.entries(drops).filter(([, n]) => n > 0);
  if (parts.length === 0) return null;
  if (parts.length === 1) return tubes[parts[0][0]].toUpperCase();
  return spectral.mix(...parts.map(([id, n]): [InstanceType<typeof spectral.Color>, number] => [new spectral.Color(tubes[id]), n])).toString().toUpperCase();
}

/** The same paints in the same proportions: 2 : 6 is 1 : 3. */
export function sameRatio(recipe: Drops, drops: Drops): boolean {
  const want = Object.entries(recipe).filter(([, n]) => n > 0);
  const have = Object.entries(drops).filter(([, n]) => n > 0);
  if (want.length === 0 || want.length !== have.length) return false;
  const [first, n0] = want[0];
  const k = drops[first] ?? 0;
  if (k === 0 || k % n0 !== 0) return false;
  const times = k / n0;
  return want.every(([id, n]) => (drops[id] ?? 0) === n * times);
}

/** What the bowl holds, and what the task asks for. */
export interface Bowl {
  drops: Drops;
  glitter: GlitterId | null;
}
export interface MixGoal {
  recipe: Drops;
  /** The sample's colour. */
  color: string;
  glitter: GlitterId | null;
}

/**
 * Is the bowl the colour asked for? The recipe in any multiple — or another
 * way to the very same colour (closer than `MIX_ACCEPT`) — and the same
 * glitter, or none where none is asked.
 */
export function isMixed(bowl: Bowl, goal: MixGoal, tubes: Record<string, string>): boolean {
  if (bowl.glitter !== goal.glitter) return false;
  if (sameRatio(goal.recipe, bowl.drops)) return true;
  const color = mixColor(bowl.drops, tubes);
  return color !== null && deltaE(color, goal.color) <= MIX_ACCEPT;
}

/** Which way a mix still has to go to reach the sample. */
export type MixDirection = 'lighter' | 'darker' | 'warmer' | 'cooler' | 'brighter' | 'calmer';

/** Below this the difference along an axis is not worth pointing at. */
const NOTICEABLE = 0.02;
/** OKLab spreads lightness wide and hue narrow; a turn of hue is worth twice its size. */
const HUE_WEIGHT = 2;
/** The warmest hue — orange (OKLab hue angle). */
const WARM_POLE = Math.PI / 3;

/** An angle brought into −π…π. */
const turn = (x: number) => Math.atan2(Math.sin(x), Math.cos(x));

/**
 * The one change that would bring the mix nearest the sample — lighter or
 * darker, warmer (its hue nearer orange) or cooler, brighter or calmer — or
 * nothing when it is there already or the bowl is empty. Worked out live
 * from OKLab, so it follows every drop.
 */
export function directionTo(mix: string | null, target: string): MixDirection | null {
  if (!mix || deltaE(mix, target) <= MIX_ACCEPT) return null;
  const [m, t] = [oklab(mix), oklab(target)];
  const chroma = (lab: Lab) => Math.hypot(lab[1], lab[2]);
  const hue = (lab: Lab) => Math.atan2(lab[2], lab[1]);
  // A turn of hue counts only as much as the paler of the two has colour: white has no hue to turn.
  const hueShift = Math.abs(turn(hue(t) - hue(m))) * Math.min(chroma(m), chroma(t)) * HUE_WEIGHT;
  const warmer = Math.abs(turn(hue(t) - WARM_POLE)) < Math.abs(turn(hue(m) - WARM_POLE));
  const axes: [number, MixDirection, MixDirection][] = [
    [t[0] - m[0], 'lighter', 'darker'],
    [warmer ? hueShift : -hueShift, 'warmer', 'cooler'],
    [chroma(t) - chroma(m), 'brighter', 'calmer'],
  ];
  const [delta, up, down] = axes.reduce((best, axis) => (Math.abs(axis[0]) > Math.abs(best[0]) ? axis : best));
  if (Math.abs(delta) < NOTICEABLE) return null;
  return delta > 0 ? up : down;
}

/**
 * The quiet count of slips that opens the ladder of hints — never a sound and
 * never a shake: a paint the recipe has not got (once for each such tube);
 * two drops more than the recipe without its colour, and again every three
 * after; a bowl poured out that held at least as many drops as the recipe.
 */
export class MixSlips {
  private readonly recipe: Drops;
  private foreign = new Set<string>();
  private nextOver: number;

  constructor(recipe: Drops) {
    this.recipe = recipe;
    this.nextOver = dropCount(recipe) + 2;
  }

  /** A drop of `tube` made the bowl `drops`. Is it a slip? */
  dropped(tube: string, drops: Drops): boolean {
    if (!(tube in this.recipe) && !this.foreign.has(tube)) {
      this.foreign.add(tube);
      return true;
    }
    if (dropCount(drops) >= this.nextOver) {
      this.nextOver += 3;
      return true;
    }
    return false;
  }

  /** The bowl was poured out. Was there enough in it to have been the colour? */
  emptied(drops: Drops): boolean {
    // A fresh bowl is counted afresh.
    this.nextOver = dropCount(this.recipe) + 2;
    return dropCount(drops) >= dropCount(this.recipe);
  }
}
