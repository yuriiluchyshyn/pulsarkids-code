import { fill } from '@/core/language/fill';
import type { GeoTexts } from './types';

interface Named {
  name: string;
  acc: string;
  rule: string;
  fact: string;
}

/** The words of the new geometry tasks in one language's `math.json` (`geometry`). */
export interface GeoJson {
  shapes: Record<string, Named>;
  solids: Record<string, Named>;
  angles: Record<string, string>;
  bySides: Record<string, string>;
  byAngles: Record<string, string>;
  flatOr: Record<string, string>;
  nets: Record<string, string>;
  q: Record<string, string>;
  h: Record<string, string>;
  intros: Record<string, string>;
}

/** The same machine for every language: a language brings only its words. */
export function geoTexts(J: GeoJson): GeoTexts {
  const named = (list: Record<string, Named>, id: string): Named => {
    const w = list[id];
    if (!w) throw new Error(`geometry: no words for «${id}»`);
    return w;
  };
  return {
    shape: (id) => named(J.shapes, id),
    solid: (id) => named(J.solids, id),
    angle: (kind) => J.angles[kind],
    bySides: (kind) => J.bySides[kind],
    byAngles: (kind) => J.byAngles[kind],
    flatOr: (kind) => J.flatOr[kind],
    net: (kind) => J.nets[kind],
    q: (key, holes = {}) => fill(J.q[key], holes),
    h: (key, holes = {}) => fill(J.h[key], holes),
    introAt: (step) => J.intros[String(step)],
  };
}
