/** spectral.js 3 — pigment mixing (Kubelka–Munk); it ships no types of its own. Only what the mixer uses. */
declare module 'spectral.js' {
  export class Color {
    constructor(color: string);
    /** Lightness and the two colour axes. */
    readonly OKLab: [number, number, number];
    toString(options?: { format?: 'hex' | 'rgb'; method?: 'map' | 'clip' }): string;
  }
  /** Mixes colours in the given proportions: `mix([yellow, 1], [blue, 1])`. */
  export function mix(...parts: [Color, number][]): Color;
  const spectral: { Color: typeof Color; mix: typeof mix };
  export default spectral;
}
