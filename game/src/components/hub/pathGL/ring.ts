/** The two arrows going round every fifth star (viewBox 0 0 100 100): drawn into the WebGL atlas. */
export const STAR_RING: readonly { d: string; width: number; dotted: boolean }[] = [
  { d: 'M50 5a45 45 0 0 1 42 29', width: 2, dotted: true },
  { d: 'M50 95A45 45 0 0 1 8 66', width: 2, dotted: true },
  { d: 'M94 27l-1.8 7.4-6.8-3.2', width: 2.2, dotted: false },
  { d: 'M6 73l1.8-7.4 6.8 3.2', width: 2.2, dotted: false },
];
