import type { ReactNode } from 'react';
import type { GiftShape } from '@/core/child/world/friendGifts';
import type { PlanetStyle } from './planetStyles';

/**
 * The gifts of «Подарунки друзів» (`core/child/world/friendGifts.ts`) as drawings on the same 100 × 100 board as
 * every thing of the world (`shapes.tsx`), standing on y = 94 — each planet's three are its own forms, painted with
 * its planet's style. Bigger and brighter than an ordinary decoration: they are presents.
 */
type Draw = (s: PlanetStyle) => ReactNode;

const BASE = 94;
const OUT = 'rgba(15, 23, 42, 0.55)';
const line = { stroke: OUT, strokeWidth: 1.6, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };
const shadow = (w = 60) => <ellipse cx={50} cy={BASE + 1.5} rx={w / 2} ry={3.2} fill="rgba(0,0,0,0.28)" />;
/** A little sparkle: what makes a gift a gift. */
const spark = (x: number, y: number, r = 3, fill = '#fff') => (
  <path d={`M ${x} ${y - r} L ${x + r * 0.3} ${y - r * 0.3} L ${x + r} ${y} L ${x + r * 0.3} ${y + r * 0.3} L ${x} ${y + r} L ${x - r * 0.3} ${y + r * 0.3} L ${x - r} ${y} L ${x - r * 0.3} ${y - r * 0.3} Z`} fill={fill} />
);

const GIFTS: Record<GiftShape, Draw> = {
  // ---- Neptune ----
  seahorse: (s) => (
    <g>
      {shadow(56)}
      <ellipse cx={50} cy={86} rx={28} ry={8} fill={s.roof} {...line} />
      <ellipse cx={50} cy={84} rx={22} ry={5} fill={s.glass} />
      <path d="M 54 82 C 44 76 44 64 52 60 C 46 56 46 44 54 40 C 62 36 66 44 60 48 C 66 50 66 56 60 58 C 66 64 62 76 54 82 Z" fill={s.accent} {...line} />
      <circle cx={57} cy={44} r={1.6} fill={OUT} />
      <path d="M 54 40 L 50 34 M 57 39 L 57 32" {...line} fill="none" />
      <path d="M 42 30 q -6 -10 2 -16 M 50 26 q 0 -12 8 -14" stroke={s.glow} strokeWidth={3} fill="none" strokeLinecap="round" />
      {spark(30, 22)}
    </g>
  ),
  windharp: (s) => (
    <g>
      {shadow(50)}
      <path d={`M 30 ${BASE} L 30 30 Q 50 10 72 26 L 72 ${BASE} Z`} fill="none" stroke={s.roof} strokeWidth={6} strokeLinejoin="round" />
      {[38, 46, 54, 62].map((x, i) => (
        <line key={x} x1={x} y1={26 - i} x2={x} y2={BASE - 2} stroke={s.glow} strokeWidth={1.6} />
      ))}
      <path d="M 14 40 q 8 -6 16 0 M 12 54 q 8 -6 16 0" stroke={s.trim} strokeWidth={2.4} fill="none" strokeLinecap="round" />
      {spark(80, 20)}
    </g>
  ),
  pearlshell: (s) => (
    <g>
      {shadow(64)}
      <path d={`M 18 ${BASE - 4} Q 50 ${BASE + 6} 82 ${BASE - 4} Z`} fill={s.wallShade} {...line} />
      <path d={`M 18 ${BASE - 4} C 16 50 34 30 50 30 C 66 30 84 50 82 ${BASE - 4} Z`} fill={s.wall} {...line} />
      {[30, 40, 50, 60, 70].map((x) => (
        <path key={x} d={`M 50 ${BASE - 4} L ${x} 38`} stroke={s.wallShade} strokeWidth={1.4} />
      ))}
      <circle cx={50} cy={80} r={8} fill="#f8fafc" {...line} />
      <circle cx={47} cy={77} r={2.4} fill="#fff" />
      {spark(76, 26)}
    </g>
  ),
  // ---- Uranus ----
  aurora: (s) => (
    <g>
      {shadow(62)}
      <path d="M 20 40 q 15 -20 30 -6 q 15 -20 30 0" stroke={s.glow} strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.9} />
      <path d="M 22 48 q 14 -14 28 -4 q 14 -14 28 2" stroke={s.accent} strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.8} />
      <rect x={20} y={56} width={10} height={38} rx={2} fill={s.wall} {...line} />
      <rect x={70} y={56} width={10} height={38} rx={2} fill={s.wall} {...line} />
      <path d="M 16 58 Q 50 38 84 58" stroke={s.roof} strokeWidth={6} fill="none" strokeLinecap="round" />
      {spark(50, 70, 4)}
    </g>
  ),
  icelantern: (s) => (
    <g>
      {shadow(50)}
      <path d={`M 30 ${BASE} V 52 L 50 28 L 70 52 V ${BASE} Z`} fill={s.glass} {...line} />
      <rect x={42} y={58} width={16} height={22} rx={8} fill={s.glow} {...line} strokeWidth={1.1} />
      <path d="M 30 52 l 4 6 l 4 -6 l 4 6 l 4 -6 l 4 6 l 4 -6 l 4 6 l 4 -6 l 4 6 l 2 -6" stroke={s.trim} strokeWidth={1.6} fill="none" />
      <path d="M 50 28 V 18" {...line} />
      {spark(50, 14, 4, s.glow)}
    </g>
  ),
  starsled: (s) => (
    <g>
      {shadow(66)}
      <path d={`M 16 ${BASE - 6} H 76 Q 88 ${BASE - 6} 86 ${BASE - 16}`} stroke={s.roofShade} strokeWidth={3.4} fill="none" strokeLinecap="round" />
      <path d="M 22 82 H 74 L 70 62 H 30 Z" fill={s.roof} {...line} />
      <path d="M 30 62 L 26 48 H 40 L 44 62" fill={s.wall} {...line} />
      {[[38, 30], [54, 24], [66, 36]].map(([x, y]) => (
        <g key={x}>{spark(x, y, 4, s.glow)}</g>
      ))}
    </g>
  ),
  // ---- Saturn ----
  carousel: (s) => (
    <g>
      {shadow(64)}
      <path d="M 22 44 L 50 22 L 78 44 Z" fill={s.roof} {...line} />
      <ellipse cx={50} cy={44} rx={30} ry={6} fill={s.accent} {...line} />
      {[30, 50, 70].map((x) => (
        <line key={x} x1={x} y1={48} x2={x} y2={78} stroke={s.trim} strokeWidth={2} />
      ))}
      {[30, 50, 70].map((x, i) => (
        <circle key={x} cx={x} cy={64 + (i % 2) * 6} r={5} fill={s.glow} {...line} />
      ))}
      <ellipse cx={50} cy={84} rx={32} ry={8} fill={s.wallShade} {...line} />
      <circle cx={50} cy={20} r={3} fill={s.glow} />
    </g>
  ),
  hourglass: (s) => (
    <g>
      {shadow(40)}
      <rect x={30} y={24} width={40} height={6} rx={2} fill={s.roof} {...line} />
      <rect x={30} y={86} width={40} height={6} rx={2} fill={s.roof} {...line} />
      <path d="M 36 30 Q 36 52 50 58 Q 64 52 64 30 Z M 36 86 Q 36 64 50 58 Q 64 64 64 86 Z" fill={s.glass} {...line} />
      <path d="M 40 86 Q 44 72 50 70 Q 56 72 60 86 Z" fill={s.accent} />
      <path d="M 42 38 Q 50 50 58 38 Z" fill={s.accent} />
      <line x1={50} y1={56} x2={50} y2={70} stroke={s.accent} strokeWidth={1.4} />
      {spark(76, 30)}
    </g>
  ),
  harvestcart: (s) => (
    <g>
      {shadow(66)}
      <path d="M 20 64 H 76 L 72 82 H 24 Z" fill={s.wall} {...line} />
      {[30, 42, 54, 66].map((x) => (
        <path key={x} d={`M ${x} 64 q -2 -14 2 -24 q 4 10 2 24`} fill={s.accent} {...line} strokeWidth={1} />
      ))}
      <circle cx={32} cy={86} r={8} fill={s.roof} {...line} />
      <circle cx={66} cy={86} r={8} fill={s.roof} {...line} />
      <path d="M 76 66 L 90 58" {...line} />
      {spark(48, 30)}
    </g>
  ),
  // ---- Jupiter ----
  stormeye: (s) => (
    <g>
      {shadow(46)}
      <rect x={40} y={78} width={20} height={16} rx={3} fill={s.roof} {...line} />
      <circle cx={50} cy={50} r={26} fill={s.wall} {...line} />
      <path d="M 26 42 H 74 M 25 56 H 75 M 30 66 H 70" stroke={s.wallShade} strokeWidth={4} />
      <ellipse cx={58} cy={58} rx={9} ry={5.5} fill={s.accent} {...line} strokeWidth={1.1} />
      {spark(24, 24)}
    </g>
  ),
  thunderdrum: (s) => (
    <g>
      {shadow(56)}
      <ellipse cx={50} cy={50} rx={24} ry={7} fill={s.trim} {...line} />
      <path d="M 26 50 V 82 Q 50 92 74 82 V 50" fill={s.roof} {...line} />
      <path d="M 26 56 L 38 82 L 50 56 L 62 82 L 74 56" stroke={s.glow} strokeWidth={2} fill="none" />
      <path d="M 54 14 L 44 32 H 52 L 46 46 L 62 26 H 54 L 60 14 Z" fill={s.glow} {...line} strokeWidth={1.1} />
    </g>
  ),
  airship: (s) => (
    <g>
      {shadow(40)}
      <ellipse cx={50} cy={40} rx={34} ry={14} fill={s.wall} {...line} />
      <path d="M 18 40 H 82" stroke={s.accent} strokeWidth={3} />
      <path d="M 84 40 L 94 30 V 50 Z" fill={s.roof} {...line} />
      <path d="M 40 54 L 42 64 M 60 54 L 58 64" {...line} />
      <rect x={38} y={64} width={24} height={10} rx={3} fill={s.roof} {...line} />
      <circle cx={46} cy={69} r={2} fill={s.glass} />
      <circle cx={54} cy={69} r={2} fill={s.glass} />
      <path d={`M 50 76 V ${BASE - 2}`} stroke={OUT} strokeWidth={1} strokeDasharray="2 3" />
    </g>
  ),
  // ---- Mars ----
  rocket: (s) => (
    <g>
      {shadow(40)}
      <path d="M 50 10 C 64 24 64 56 60 76 H 40 C 36 56 36 24 50 10 Z" fill={s.wall} {...line} />
      <path d="M 50 10 C 56 16 59 22 60 28 H 40 C 41 22 44 16 50 10 Z" fill={s.roof} {...line} />
      <circle cx={50} cy={44} r={7} fill={s.glass} {...line} />
      <path d="M 40 62 L 28 82 H 40 Z M 60 62 L 72 82 H 60 Z" fill={s.roof} {...line} />
      <path d={`M 44 76 Q 50 ${BASE + 2} 56 76 Z`} fill={s.accent} />
    </g>
  ),
  robodog: (s) => (
    <g>
      {shadow(60)}
      <rect x={26} y={56} width={42} height={20} rx={6} fill={s.wall} {...line} />
      <rect x={60} y={40} width={22} height={18} rx={5} fill={s.wall} {...line} />
      <circle cx={74} cy={48} r={3.2} fill={s.glass} {...line} strokeWidth={1} />
      <path d="M 64 40 L 62 30 L 68 38" fill={s.roof} {...line} />
      <path d="M 26 60 Q 16 52 18 44" stroke={s.roof} strokeWidth={3} fill="none" strokeLinecap="round" />
      {[32, 60].map((x) => (
        <circle key={x} cx={x} cy={84} r={8} fill={s.roofShade} {...line} />
      ))}
      <rect x={34} y={62} width={20} height={4} rx={2} fill={s.accent} />
    </g>
  ),
  sandyacht: (s) => (
    <g>
      {shadow(64)}
      <path d="M 20 78 H 80 L 72 86 H 28 Z" fill={s.roof} {...line} />
      <line x1={50} y1={18} x2={50} y2={78} {...line} />
      <path d="M 52 20 L 80 72 H 52 Z" fill={s.trim} {...line} />
      <path d="M 48 30 L 26 72 H 48 Z" fill={s.accent} {...line} />
      <circle cx={30} cy={90} r={4} fill={OUT} />
      <circle cx={70} cy={90} r={4} fill={OUT} />
    </g>
  ),
  // ---- Earth ----
  treehouse: (s) => (
    <g>
      {shadow(60)}
      <rect x={44} y={56} width={12} height={38} fill="#92400e" {...line} />
      <circle cx={50} cy={40} r={30} fill={s.leaf} {...line} />
      <rect x={36} y={34} width={28} height={20} fill={s.wall} {...line} />
      <path d="M 32 36 L 50 22 L 68 36 Z" fill={s.roof} {...line} />
      <rect x={46} y={42} width={8} height={12} fill={s.glass} {...line} strokeWidth={1} />
      <path d="M 60 56 V 90 M 66 56 V 90 M 60 66 H 66 M 60 76 H 66 M 60 86 H 66" stroke="#92400e" strokeWidth={1.6} />
    </g>
  ),
  rainbow: (s) => (
    <g>
      {shadow(70)}
      {['#ef4444', '#f97316', '#facc15', '#22c55e', '#3b82f6', '#8b5cf6'].map((c, i) => (
        <path key={c} d={`M ${14 + i * 4} ${BASE} A ${36 - i * 4} ${36 - i * 4} 0 0 1 ${86 - i * 4} ${BASE}`} stroke={c} strokeWidth={4} fill="none" />
      ))}
      <ellipse cx={18} cy={88} rx={10} ry={6} fill={s.trim} {...line} />
      <ellipse cx={82} cy={88} rx={10} ry={6} fill={s.trim} {...line} />
      {spark(50, 40, 4)}
    </g>
  ),
  dragonkite: (s) => (
    <g>
      {shadow(30)}
      <path d="M 50 12 L 70 32 L 50 58 L 30 32 Z" fill={s.roof} {...line} />
      <path d="M 50 12 V 58 M 30 32 H 70" stroke={s.trim} strokeWidth={1.4} />
      <circle cx={44} cy={28} r={2.4} fill="#fff" />
      <circle cx={56} cy={28} r={2.4} fill="#fff" />
      <path d="M 50 58 q -8 8 0 14 q 8 6 0 12 q -6 4 -2 10" stroke={s.accent} strokeWidth={2.6} fill="none" strokeLinecap="round" />
      {[66, 78].map((y) => (
        <path key={y} d={`M 46 ${y} l -6 -3 l 2 6 Z`} fill={s.glow} />
      ))}
    </g>
  ),
  // ---- Venus ----
  cloudswing: (s) => (
    <g>
      {shadow(40)}
      <path d="M 18 30 q 4 -14 18 -10 q 8 -10 20 -2 q 14 -6 22 8 q 8 8 -4 12 H 22 q -10 -2 -4 -8 Z" fill="#fff" {...line} />
      <line x1={36} y1={38} x2={38} y2={76} {...line} />
      <line x1={64} y1={38} x2={62} y2={76} {...line} />
      <rect x={32} y={76} width={36} height={6} rx={3} fill={s.roof} {...line} />
      {spark(50, 56, 4, s.glow)}
    </g>
  ),
  mirrorflower: (s) => (
    <g>
      {shadow(30)}
      <path d={`M 50 ${BASE} V 52`} stroke={s.leaf} strokeWidth={3} />
      <path d="M 50 78 q -14 -6 -16 -16 q 12 2 16 12 M 50 72 q 14 -6 16 -16 q -12 2 -16 12" fill={s.leaf} {...line} strokeWidth={1} />
      {[0, 60, 120, 180, 240, 300].map((a) => (
        <ellipse key={a} cx={50} cy={24} rx={6} ry={12} transform={`rotate(${a} 50 38)`} fill={s.glass} {...line} strokeWidth={1.1} />
      ))}
      <circle cx={50} cy={38} r={8} fill={s.glow} {...line} />
      <circle cx={47} cy={35} r={2.4} fill="#fff" />
    </g>
  ),
  starlamp: (s) => (
    <g>
      {shadow(30)}
      <path d={`M 50 ${BASE} V 46`} stroke={s.roofShade} strokeWidth={4} />
      <path d={`M 40 ${BASE} H 60`} stroke={s.roofShade} strokeWidth={4} strokeLinecap="round" />
      <path d="M 50 10 L 56 28 L 74 28 L 60 38 L 66 56 L 50 46 L 34 56 L 40 38 L 26 28 L 44 28 Z" fill={s.glow} {...line} />
      <circle cx={50} cy={34} r={18} fill={s.glow} opacity={0.25} />
    </g>
  ),
  // ---- Mercury ----
  sundial: (s) => (
    <g>
      {shadow(64)}
      <rect x={40} y={70} width={20} height={24} fill={s.wall} {...line} />
      <ellipse cx={50} cy={68} rx={32} ry={10} fill={s.roof} {...line} />
      {[-24, -12, 0, 12, 24].map((x) => (
        <line key={x} x1={50 + x} y1={68 - Math.abs(x) / 6} x2={50 + x * 0.8} y2={65} stroke={s.trim} strokeWidth={1.6} />
      ))}
      <path d="M 50 68 L 50 40 L 66 68 Z" fill={s.accent} {...line} />
      <circle cx={80} cy={22} r={8} fill={s.glow} />
    </g>
  ),
  sunlens: (s) => (
    <g>
      {shadow(40)}
      <path d={`M 50 ${BASE} V 66 M 38 ${BASE} H 62`} stroke={s.roofShade} strokeWidth={4} strokeLinecap="round" />
      <circle cx={50} cy={44} r={22} fill={s.roof} {...line} />
      <circle cx={50} cy={44} r={16} fill={s.glass} {...line} />
      <path d="M 42 36 q 4 -6 10 -6" stroke="#fff" strokeWidth={3} fill="none" strokeLinecap="round" />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
        <line key={a} x1={50} y1={14} x2={50} y2={8} transform={`rotate(${a} 50 44)`} stroke={s.glow} strokeWidth={3} strokeLinecap="round" />
      ))}
    </g>
  ),
  wingmail: (s) => (
    <g>
      {shadow(50)}
      <rect x={30} y={44} width={40} height={28} rx={3} fill={s.wall} {...line} />
      <path d="M 30 44 L 50 60 L 70 44" stroke={OUT} strokeWidth={1.6} fill="none" />
      <path d="M 30 50 Q 10 40 8 26 Q 18 36 30 44 M 30 56 Q 8 52 6 40" fill={s.trim} {...line} />
      <path d="M 70 50 Q 90 40 92 26 Q 82 36 70 44 M 70 56 Q 92 52 94 40" fill={s.trim} {...line} />
      <circle cx={50} cy={60} r={4} fill={s.accent} {...line} strokeWidth={1} />
      <path d={`M 50 72 V ${BASE - 2}`} stroke={OUT} strokeWidth={1} strokeDasharray="2 3" />
    </g>
  ),
};

export function drawGift(shape: GiftShape, style: PlanetStyle): ReactNode {
  return (GIFTS[shape] ?? GIFTS.rocket)(style);
}
