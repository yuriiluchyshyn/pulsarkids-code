import type { GlobeView, GlobeWater, LonLat } from '@/core/game/templates/globeMath';

/** What every version of the globe takes (`EarthGlobe` hands them on to version 1 or 2 alike). */

/** What the globe outlines and names by itself: the borders of the oceans, the seas, the rivers bolder, the lakes — or nothing. */
export type GlobeLayer = 'oceans' | 'seas' | 'rivers' | 'lakes' | 'none';

/** A water drawn over with a line: the answer found (gold), a slip (red), a hint (`pulse`). */
export interface GlobeGlow {
  id: string;
  colour: string;
  width: number;
  /** Breathes in and out (the globe keeps drawing while one does). */
  pulse?: boolean;
}

/** A point of its own on the globe — a city, a ship, a volcano: a dot and, if given, a name. */
export interface GlobeMarker {
  at: LonLat;
  label?: string;
  colour?: string;
  /** In pixels. */
  radius?: number;
}

/** Where to look: the globe flies there whenever `key` changes. */
export interface GlobeFlight {
  key: string | number;
  focus: LonLat;
  /** At least this close; the globe never zooms out by itself. */
  zoom: number;
}

/** The pen of one frame, handed to `overlay` — so a page draws routes, areas or pictures of its own on the same Earth. */
export interface GlobePen {
  ctx: CanvasRenderingContext2D;
  /** Screen position of a point and whether it is on the near side. */
  at: (p: LonLat) => readonly [number, number, boolean];
  /** Lines along the surface (cut where they go behind the horizon). */
  lines: (lines: readonly LonLat[][], colour: string, width: number) => void;
  /** Areas (rings cut at the horizon). */
  fill: (rings: readonly LonLat[][], fill: string, stroke?: string, width?: number) => void;
  /** The radius of the disc in pixels (grows with zoom), the size of the canvas, the time of the frame. */
  radius: number;
  size: number;
  time: number;
}

export interface EarthGlobeProps {
  layer?: GlobeLayer;
  /** The names of the waters, by id (`globe.names` of a language). */
  names?: Record<string, string>;
  /** The waters named by themselves. */
  labels?: readonly string[];
  /** Waters lit up (filled light gold, named). */
  lit?: readonly string[];
  glows?: readonly GlobeGlow[];
  markers?: readonly GlobeMarker[];
  /** Where the globe opens. */
  start?: { focus: LonLat; zoom: number } | { view: GlobeView; zoom: number };
  /** A place to fly to (and zoom in on) — a hint, a story, a tap on a list. */
  flight?: GlobeFlight | null;
  /** A tap on the Earth: the water under the finger (`null` — land or nothing) and where it was. */
  onTap?: (water: string | null, at: { x: number; y: number }) => void;
  /** A tap on a sea counts as its ocean (a question about oceans). */
  oceansOnly?: boolean;
  /** The only waters a tap can mean (others are passed over); all when not given. */
  tappable?: readonly GlobeWater['kind'][];
  /** Draws on top of the Earth, under the names: whatever a page needs. */
  overlay?: (pen: GlobePen) => void;
  /** Keep drawing every frame (an overlay that moves). */
  animate?: boolean;
  label: string;
  className?: string;
}
