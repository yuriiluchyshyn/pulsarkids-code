/**
 * The orbit's look. The app that plugs the orbit in passes its own (`OrbitScene`'s `config`); a field left out
 * takes the default below.
 *
 * The front thing is the anchor: `frontSize` and `frontY` fix its size and place, and nothing else moves it —
 * `width`, `depth` and `pitchDeg` only stretch and tilt the orbit behind it; `cameraDistance` brings the whole orbit
 * nearer or farther (at 0.5 the sizes are as set).
 *
 * - `frontSize` — the front thing's size as a share of the scene's width (a phone's width; on a wide screen a phone-like column, `orbitUnit`); `'auto'` — as big as fits well.
 * - `frontY` — where the front thing's centre stands, as a share of the scene's height from its top; `'auto'` —
 *   low, its bottom just above the scene's bottom.
 * - `width` — how far across the screen the orbit's line reaches from the middle, as a share of the scene's width
 *   (0.5 — from edge to edge; more — its sides go out past the screen and come back far behind); `'fit'` — as wide
 *   as the scene with the side things inside it.
 * - `depth` — how far the orbit goes away from the viewer (its half-depth), in the same units; on its own, apart
 *   from `width`: deeper — the back part farther, smaller and higher.
 * - `pitchDeg` — how far the camera looks down: 0 — exactly from the side (the orbit is a line), more — the orbit
 *   opens up into a taller ellipse.
 * - `cameraDistance` — how far the camera stands: 0.5 — `frontSize` and `width` as set; less — the whole orbit
 *   nearer (every thing bigger, stronger perspective); more — farther (smaller).
 * - `backOpacity` — how visible the farthest thing is (0 … 1); it rises evenly to 1 at the front.
 * - `planetScale` — every thing bigger (1.2 — by a fifth) or smaller; `frontScale` — only the front one (1.4 — by
 *   40 %), growing while it turns to the front. Bigger things hide more of each other.
 * - `frontLift` — px the front thing stands above its place on the orbit; less than 0 — lower. The whole orbit moves
 *   with `frontY`.
 * - `sideShift` — how far the front thing's two neighbours move toward it along the orbit (0.3 — 30 % of a step).
 */
export interface OrbitConfig {
  /** Size of the front thing, share of the scene's width; `'auto'` — as big as fits well. */
  frontSize: 'auto' | number;
  /** The front thing's centre, share of the scene's height from its top (0 — top, 1 — bottom); `'auto'` — low. */
  frontY: 'auto' | number;
  /** How far the line reaches to each side from the middle, share of the scene's width (0.5 — edge to edge); `'fit'` — as wide as the scene. */
  width: 'fit' | number;
  /** How far back the orbit goes (half-depth), in the same units, apart from `width`. */
  depth: number;
  /** The camera's tilt down, degrees: 0 — exactly from the side, more — a taller ellipse. Apart from `depth`: a deeper orbit only goes farther toward the horizon. */
  pitchDeg: number;
  /** How far the camera stands: 0.5 — sizes as set; less — the whole orbit nearer and bigger; more — farther and smaller. */
  cameraDistance: number;
  /**
   * How big the farthest thing is against the front one (0.05 — a dot). Sizes fall with the same perspective as the
   * places (`cameraDistance`), just steeper or gentler so the farthest one comes out that big. `'perspective'` —
   * exactly as the camera sees them.
   */
  backScale: 'perspective' | number;
  /** How visible the farthest thing is (0 … 1); it rises evenly to 1 at the front. */
  backOpacity: number;
  /** How visible the dashed line of the orbit is (0 — hidden, 1 — fully). */
  lineOpacity: number;
  /** How the things are spaced round the orbit: 0 — by their size (the far ones closer together), 1 — at even angles. */
  evenSpacing: number;
  /** Every thing bigger (1.2 — by a fifth) or smaller. */
  planetScale: number;
  /** Only the front thing bigger (1.4 — by 40 %), growing while it turns to the front. */
  frontScale: number;
  /** Raises only the front thing above its place on the orbit, px (less than 0 — lower); it rises as it turns to the front. The whole orbit moves with `frontY`. */
  frontLift: number;
  /** Moves the front thing's left and right neighbours toward it along the orbit: 0.3 — by 30 % of the step between two things (less than 0 — away). They stay on the line, smaller or bigger as their new place says. */
  sideShift: number;
}

export const DEFAULT_ORBIT_CONFIG: OrbitConfig = {
  frontSize: 'auto',
  frontY: 'auto',
  width: 'fit',
  depth: 0.6,
  pitchDeg: 20,
  cameraDistance: 0.5,
  backScale: 'perspective',
  backOpacity: 0.5,
  lineOpacity: 1,
  evenSpacing: 0.5,
  planetScale: 1,
  frontScale: 1,
  frontLift: 0,
  sideShift: 0,
};
