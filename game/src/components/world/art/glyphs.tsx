import type { ReactNode } from 'react';
import type { StationGlyph } from '@/core/child/world/stations';

/**
 * The emblems of the stations of knowledge: simple line drawings on a 24 × 24
 * board, drawn white on the station's disc. Kept to a few strokes each so they
 * read at the size of a fingertip.
 */
const GLYPHS: Record<StationGlyph, ReactNode> = {
  telescope: <path d="M4 14l12-6 2 4-12 6zM10 15l-3 6M12 14l3 7M16 8l2-1 2 4-2 1" />,
  book: <path d="M12 6c-2-1.5-5-2-8-1v13c3-1 6-.5 8 1 2-1.5 5-2 8-1V5c-3-1-6-.5-8 1zM12 6v13" />,
  abacus: <path d="M4 4v16M20 4v16M4 8h16M4 12h16M4 16h16M8 8v0M7 8h2M13 12h2M9 16h2M16 8h2" />,
  compass: <path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM15 9l-2 4-4 2 2-4z" />,
  leaf: <path d="M5 19C5 10 11 5 20 4c0 9-5 15-14 15zM5 19l9-9" />,
  vase: <path d="M9 3h6M10 3c0 3-4 4-4 10a6 6 0 0 0 12 0c0-6-4-7-4-10M7 13h10" />,
  puzzle: <path d="M4 8h4a2 2 0 1 1 4 0h4v4a2 2 0 1 0 0 4v4H4v-4a2 2 0 1 0 0-4z" />,
  brush: <path d="M19 4l-8 9M11 13c-3 0-5 2-5 5-1 1-2 1-3 1 2 2 6 2 8-1 1-1 1-3 0-5z" />,
  flask: <path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3M7 15h10" />,
  note: <path d="M9 18V5l10-2v13M9 18a3 3 0 1 1-3-3 3 3 0 0 1 3 3zM19 16a3 3 0 1 1-3-3 3 3 0 0 1 3 3z" />,
  snowflake: <path d="M12 2v20M3 7l18 10M3 17L21 7M9 3l3 3 3-3M9 21l3-3 3 3" />,
  mask: <path d="M4 5h16v6a8 8 0 0 1-16 0zM8 10h2M14 10h2M9 15c2 1.5 4 1.5 6 0" />,
  balance: <path d="M12 3v18M7 21h10M4 8h16M4 8l-2 6h4zM20 8l-2 6h4zM2 14a2 2 0 0 0 4 0M18 14a2 2 0 0 0 4 0" />,
  wind: <path d="M3 8h11a3 3 0 1 0-3-3M3 12h15a3 3 0 1 1-3 3M3 16h7" />,
  gem: <path d="M6 4h12l4 6-10 11L2 10zM2 10h20M9 4l3 6 3-6M12 10v11" />,
  thermometer: <path d="M10 4a2 2 0 0 1 4 0v10a4 4 0 1 1-4 0zM12 9v8" />,
  sled: <path d="M4 15h14a3 3 0 0 0 3-3M6 15v3M14 15v3M3 18h17M7 15V9h8v6" />,
  scroll: <path d="M7 4h11a2 2 0 0 1 0 4H8M7 4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10V8M10 12h5M10 16h5" />,
  notes: <path d="M8 17V6l12-2v11M8 17a2.5 2.5 0 1 1-2.5-2.5A2.5 2.5 0 0 1 8 17zM20 15a2.5 2.5 0 1 1-2.5-2.5A2.5 2.5 0 0 1 20 15zM8 10l12-2" />,
  microscope: <path d="M9 3l4 2-3 7-4-2zM8 11l-1 3M6 20h12M12 20a5 5 0 0 0 4-8M14 9a5 5 0 0 1 2 3" />,
  ring: <path d="M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM2 12c0-2 4.5-3.5 10-3.5S22 10 22 12s-4.5 3.5-10 3.5S2 14 2 12z" />,
  satellite: <path d="M9 9l6 6M10 6l8 8-3 3-8-8zM3 5l4 4M15 21l4-4M5 3L3 5M21 19l-2 2" />,
  balloon: <path d="M12 3a6 7 0 0 0-6 7c0 4 6 8 6 8s6-4 6-8a6 7 0 0 0-6-7zM10 18h4v3h-4z" />,
  hourglass: <path d="M6 3h12M6 21h12M7 3c0 5 5 6 5 9s-5 4-5 9M17 3c0 5-5 6-5 9s5 4 5 9M9 18h6" />,
  wheat: <path d="M12 21V6M12 8c-3-1-3-4-3-4s3 0 3 3c0-3 3-3 3-3s0 3-3 4M12 13c-3-1-3-4-3-4s3 0 3 3M12 12c0-3 3-3 3-3s0 3-3 4M12 18c-3-1-3-4-3-4s3 0 3 3M12 17c0-3 3-3 3-3s0 3-3 4" />,
  magnet: <path d="M6 3v9a6 6 0 0 0 12 0V3h-4v9a2 2 0 0 1-4 0V3zM6 7h4M14 7h4" />,
  ruler: <path d="M3 17L17 3l4 4L7 21zM7 13l2 2M10 10l2 2M13 7l2 2" />,
  wheel: <path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6L5.6 18.4" />,
  key: <path d="M8 15a4 4 0 1 1 0-8 4 4 0 0 1 0 8zM12 11h9M18 11v3M21 11v3" />,
  swirl: <path d="M12 12a2 2 0 1 1 2-2c0 3-3 5-6 4S3 10 6 6s10-3 12 2-1 11-6 11" />,
  trophy: <path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H4c0 3 2 5 4 5M16 6h4c0 3-2 5-4 5M12 13v4M8 20h8M9 17h6" />,
  bolt: <path d="M13 2L5 14h6l-1 8 8-12h-6z" />,
  moon: <path d="M20 14A8 8 0 1 1 10 4a6 6 0 0 0 10 10z" />,
  dumbbell: <path d="M3 9v6M6 6v12M18 6v12M21 9v6M6 12h12" />,
  antenna: <path d="M12 21V11M8 21l4-10 4 10M9 17h6M7 7a7 7 0 0 1 10 0M4 4a11 11 0 0 1 16 0M12 9a1 1 0 1 0 0-2" />,
  rainbow: <path d="M2 18a10 10 0 0 1 20 0M6 18a6 6 0 0 1 12 0M10 18a2 2 0 0 1 4 0" />,
  robot: <path d="M6 8h12v10H6zM9 12h0M15 12h0M9 15h6M12 8V4M10 4h4M4 11v4M20 11v4" />,
  volcano: <path d="M3 21l6-10h6l6 10zM9 11l1.5 3L12 12l1.5 2L15 11M12 8V5M9 6L8 4M15 6l1-2" />,
  dune: <path d="M2 18c3-5 6-5 9-2s6 3 11-2M2 21h20M17 4a2 2 0 1 0 0 4" />,
  helmet: <path d="M4 14a8 8 0 0 1 16 0v4H4zM8 11h8v4H8zM4 18h16" />,
  sprout: <path d="M12 21v-9M12 12C12 8 9 6 4 6c0 4 3 6 8 6zM12 14c0-4 3-6 8-6 0 4-3 6-8 6zM7 21h10" />,
  drop: <path d="M12 3s7 7 7 12a7 7 0 0 1-14 0c0-5 7-12 7-12zM9 15a3 3 0 0 0 3 3" />,
  rock: <path d="M3 18l3-8 6-4 6 3 3 9zM6 10l4 3 2-7M10 13l8-4" />,
  propeller: <path d="M12 12m-1.5 0a1.5 1.5 0 1 0 3 0 1.5 1.5 0 1 0-3 0M12 10.5C12 6 10 3 8 3s-1 4 4 7.5zM13.3 12.7c3.9 2.2 7.5 2.1 8.4.3s-3.3-2.6-8.4-.3zM10.7 12.8C6.8 15 5 18.2 6.2 19.9s3.9-1.4 4.5-7.1z" />,
  map: <path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14" />,
  hammer: <path d="M14 4l6 6-3 3-6-6zM11 7l-8 8 3 3 8-8M14 4l-2-1" />,
  globe: <path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" />,
  wave: <path d="M2 10c3-3 5-3 7 0s4 3 7 0 5-3 6 0M2 16c3-3 5-3 7 0s4 3 7 0 5-3 6 0" />,
  tree: <path d="M12 21v-6M12 3l6 8h-3l4 5H5l4-5H6z" />,
  column: <path d="M4 7h16M5 4h14l1 3H4zM6 7v11M10 7v11M14 7v11M18 7v11M4 18h16v3H4z" />,
  speech: <path d="M4 5h16v10H10l-4 4v-4H4zM8 9h8M8 12h5" />,
  violin: <path d="M10 13a4 4 0 1 0 4 4c0-1 1-2 2-2a3 3 0 0 0-1-6L19 5M17 3l4 4M9 17l2 2" />,
  heart: <path d="M12 20s-8-5-8-11a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 6-8 11-8 11zM10 11h4M12 9v4" />,
  recycle: <path d="M7 19H4l3-5M17 19h3l-3-5M12 4l2 4M12 4L10 8M8 19h8M7 14l3-6M17 14l-3-6M10 8h4" />,
  train: <path d="M6 4h12v12H6zM6 11h12M9 16l-2 4M15 16l2 4M9 8h0M15 8h0M9 14h0M15 14h0" />,
  stadium: <path d="M3 12c0-3 4-5 9-5s9 2 9 5-4 5-9 5-9-2-9-5zM3 12v4c0 3 4 5 9 5s9-2 9-5v-4M7 4v4M17 4v4" />,
  flame: <path d="M12 21a6 6 0 0 1-6-6c0-5 6-7 6-12 2 3 6 6 6 11a6 6 0 0 1-6 7zM12 21a2.5 2.5 0 0 1-2.5-2.5c0-2 2.5-3 2.5-5 1 1.5 2.5 2.5 2.5 5A2.5 2.5 0 0 1 12 21z" />,
  cloud: <path d="M7 18a4 4 0 0 1-.5-8A6 6 0 0 1 18 9a4.5 4.5 0 0 1-.5 9z" />,
  frame: <path d="M4 4h16v16H4zM7 7h10v10H7zM7 15l3-3 2 2 2-3 3 4" />,
  sunrise: <path d="M3 18h18M7 18a5 5 0 0 1 10 0M12 8V4M5 11L3 9M19 11l2-2M9 4l3-2 3 2" />,
  mirror: <path d="M12 3a6 8 0 1 0 0 16 6 8 0 0 0 0-16zM12 19v3M9 22h6M9 8l3-2M9 11l5-4" />,
  clock: <path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2" />,
  star: <path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4 6.7 19.4l1.2-6L3.4 9.3l6-.7z" />,
  flower: <path d="M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM12 9c0-3 0-6 0-6s3 2 0 6zM15 12c3 0 6 0 6 0s-2 3-6 0zM12 15c0 3 0 6 0 6s-3-2 0-6zM9 12c-3 0-6 0-6 0s2-3 6 0z" />,
  sun: <path d="M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />,
  arrow: <path d="M3 12h16M13 6l6 6-6 6M3 8h5M3 16h5" />,
  envelope: <path d="M3 6h18v12H3zM3 6l9 7 9-7" />,
  battery: <path d="M3 8h16v8H3zM19 10h2v4h-2M10 9l-2 3h4l-2 3" />,
  crater: <path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM9 8a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM15 13a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM15 7h0" />,
  gear: <path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2" />,
  rocket: <path d="M12 2c4 3 5 8 4 13H8C7 10 8 5 12 2zM8 15l-3 4h4M16 15l3 4h-4M12 9a1.5 1.5 0 1 0 0 3M10 19l2 3 2-3" />,
  eye: <path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z" />,
  flag: <path d="M5 21V4M5 4h13l-3 4 3 4H5M9 4v8M13 4v8" />,
};

/** The emblem `glyph`, drawn in `color` and centred at (cx, cy) with a side of `size`. */
export function Glyph({ glyph, cx, cy, size, color = '#fff' }: { glyph: StationGlyph; cx: number; cy: number; size: number; color?: string }) {
  const scale = size / 24;
  return (
    <g transform={`translate(${cx - size / 2} ${cy - size / 2}) scale(${scale})`} fill="none" stroke={color} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
      {GLYPHS[glyph]}
    </g>
  );
}
