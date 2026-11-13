/**
 * The drawings of «Склади Карту» (`mapArt/s<stage>.json`), made by
 * `Docs/games/implemented/склади_карту/build/geometry.py` from Natural Earth (public domain) — never
 * edited by hand. A drawing is a 1000-wide board in its own units: the land and rivers behind the
 * slots, and every piece as an area (`a`, an SVG path), a river (`l`) or a round place (`d`).
 * A scene (`scene`) is a drawing of its own (the Earth cut open, a volcano), not a map.
 * Each stage is its own file, loaded when a task of it comes up.
 */
export interface MapPiece {
  t: 'a' | 'l' | 'd';
  /** The path (areas and rivers). */
  d?: string;
  /** Where its name or icon stands; a place's centre. */
  x: number;
  y: number;
  /** Its box: [x0, y0, x1, y1] (areas and rivers). */
  b?: [number, number, number, number];
}

export interface MapDrawing {
  w: number;
  h: number;
  scene?: boolean;
  land?: string;
  rivers?: string;
  pieces: Record<string, MapPiece>;
}

/** A round place's radius, in board units (as drawn by the builder). */
export const PLACE_R = 34;

const files = import.meta.glob<Record<string, MapDrawing>>('./mapArt/s*.json', { import: 'default' });
const loaded = new Map<number, Promise<Record<string, MapDrawing>>>();

/** The drawings of one stage of the path. */
export function mapStage(stage: number): Promise<Record<string, MapDrawing>> {
  let stageFile = loaded.get(stage);
  if (!stageFile) {
    const load = files[`./mapArt/s${stage}.json`];
    stageFile = load ? load() : Promise.resolve({});
    loaded.set(stage, stageFile);
  }
  return stageFile;
}
