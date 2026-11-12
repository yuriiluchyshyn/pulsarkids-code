import type { PlanetId } from '@/core/child/world/world';

/**
 * How a planet builds: its colours and materials, the shape of its roofs and
 * the little pattern on its walls. Every thing of the world is drawn from one
 * shape (`shapes.tsx`) painted with its planet's style — so the same kind of
 * building looks different on every planet, and a planet's things belong together.
 */
export interface PlanetStyle {
  wall: string;
  wallShade: string;
  roof: string;
  roofShade: string;
  glass: string;
  trim: string;
  accent: string;
  /** The planet's ground under a thing and its stones. */
  ground: string;
  /** Lights and lamps. */
  glow: string;
  /** Plants that grow there. */
  leaf: string;
  /** How roofs are made. */
  roofKind: 'round' | 'icicle' | 'ring' | 'flat' | 'module' | 'gable' | 'onion' | 'panel';
  /** The pattern on walls. */
  motif: 'waves' | 'frost' | 'band' | 'stripes' | 'rivets' | 'bricks' | 'swirl' | 'rays';
  /** Windows: round portholes or framed panes. */
  window: 'round' | 'pane';
}

export const PLANET_STYLES: Record<PlanetId, PlanetStyle> = {
  // Deep sea blue: rounded roofs like waves, portholes, wave lines.
  neptune: {
    wall: '#7dd3fc', wallShade: '#38bdf8', roof: '#1d4ed8', roofShade: '#1e3a8a', glass: '#e0f2fe', trim: '#f8fafc',
    accent: '#22d3ee', ground: '#1e40af', glow: '#a5f3fc', leaf: '#2dd4bf', roofKind: 'round', motif: 'waves', window: 'round',
  },
  // Ice: white and cyan, pointed roofs hung with icicles, frost specks.
  uranus: {
    wall: '#f0fdff', wallShade: '#a5f3fc', roof: '#67e8f9', roofShade: '#0891b2', glass: '#cffafe', trim: '#ffffff',
    accent: '#5eead4', ground: '#99f6e4', glow: '#f0abfc', leaf: '#e0f2fe', roofKind: 'icicle', motif: 'frost', window: 'pane',
  },
  // Gold and amber: domes wearing a ring, a golden band on every wall.
  saturn: {
    wall: '#fde68a', wallShade: '#f59e0b', roof: '#b45309', roofShade: '#78350f', glass: '#fef3c7', trim: '#fffbeb',
    accent: '#facc15', ground: '#d97706', glow: '#fef08a', leaf: '#ca8a04', roofKind: 'ring', motif: 'band', window: 'round',
  },
  // Storm orange and red: flat roofs, walls striped like the planet's clouds.
  jupiter: {
    wall: '#fed7aa', wallShade: '#fb923c', roof: '#c2410c', roofShade: '#7c2d12', glass: '#fff7ed', trim: '#fff7ed',
    accent: '#ef4444', ground: '#9a3412', glow: '#fde047', leaf: '#ea580c', roofKind: 'flat', motif: 'stripes', window: 'pane',
  },
  // White settlers' modules on red rock: rounded module roofs, rivets, portholes.
  mars: {
    wall: '#e5e7eb', wallShade: '#9ca3af', roof: '#dc2626', roofShade: '#991b1b', glass: '#bae6fd', trim: '#f8fafc',
    accent: '#f97316', ground: '#b91c1c', glow: '#fde68a', leaf: '#4ade80', roofKind: 'module', motif: 'rivets', window: 'round',
  },
  // Home: cream walls, red gable roofs, bricks, green everywhere.
  earth: {
    wall: '#fef3c7', wallShade: '#e7c98f', roof: '#ef4444', roofShade: '#b91c1c', glass: '#bfdbfe', trim: '#ffffff',
    accent: '#22c55e', ground: '#15803d', glow: '#fde047', leaf: '#16a34a', roofKind: 'gable', motif: 'bricks', window: 'pane',
  },
  // Morning star: pearl walls, pink onion domes, swirls of cloud.
  venus: {
    wall: '#fff7ed', wallShade: '#fdba74', roof: '#f472b6', roofShade: '#be185d', glass: '#fef9c3', trim: '#ffffff',
    accent: '#fbbf24', ground: '#ea580c', glow: '#fef08a', leaf: '#f9a8d4', roofKind: 'onion', motif: 'swirl', window: 'round',
  },
  // Steel and copper under a huge Sun: solar-panel roofs, sun rays.
  mercury: {
    wall: '#cbd5e1', wallShade: '#64748b', roof: '#b45309', roofShade: '#78350f', glass: '#fde68a', trim: '#f1f5f9',
    accent: '#f59e0b', ground: '#475569', glow: '#fde047', leaf: '#94a3b8', roofKind: 'panel', motif: 'rays', window: 'pane',
  },
};
