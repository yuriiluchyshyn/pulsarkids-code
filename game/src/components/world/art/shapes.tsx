import type { ReactNode } from 'react';
import type { ArtShape } from '@/core/child/world/world';
import type { PlanetStyle } from './planetStyles';

/**
 * Every thing of the world as a drawing on a 100 × 100 board, standing on its
 * base line (y = 94) in the middle — painted with the style of its planet.
 * The parts (walls, roofs, windows, the wall pattern) come from the style, so
 * a house of Uranus wears icicles and a house of Saturn a ring.
 */
type Draw = (s: PlanetStyle) => ReactNode;

const BASE = 94;
const OUT = 'rgba(15, 23, 42, 0.55)';
const line = { stroke: OUT, strokeWidth: 1.6, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };

/** The shadow a thing casts on the ground. */
const shadow = (w = 60) => <ellipse cx={50} cy={BASE + 1.5} rx={w / 2} ry={3.2} fill="rgba(0,0,0,0.28)" />;

/** A wall, lit from the left: its right third in shade. */
function wall(s: PlanetStyle, x: number, y: number, w: number, h: number, r = 2) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={r} fill={s.wall} {...line} />
      <rect x={x + w * 0.66} y={y + 1} width={w * 0.34 - 1} height={h - 2} rx={r} fill={s.wallShade} opacity={0.55} />
      {motif(s, x, y, w, h)}
    </g>
  );
}

/** The planet's pattern on a wall. */
function motif(s: PlanetStyle, x: number, y: number, w: number, h: number) {
  const mid = y + h * 0.78;
  switch (s.motif) {
    case 'waves': {
      const n = Math.max(2, Math.round(w / 9));
      const step = w / n;
      const d = Array.from({ length: n }, () => `q ${step / 4} -2.6 ${step / 2} 0 t ${step / 2} 0`).join(' ');
      return <path d={`M ${x + 1} ${mid} ${d}`} fill="none" stroke={s.accent} strokeWidth={1.8} strokeLinecap="round" />;
    }
    case 'frost':
      return (
        <g fill={s.trim}>
          {[0.18, 0.42, 0.7, 0.86].map((f, i) => (
            <circle key={i} cx={x + w * f} cy={y + h * (i % 2 ? 0.86 : 0.74)} r={1.1} />
          ))}
        </g>
      );
    case 'band':
      return <rect x={x + 0.8} y={mid - 2} width={w - 1.6} height={3.4} fill={s.accent} opacity={0.9} />;
    case 'stripes':
      return (
        <g fill={s.accent} opacity={0.55}>
          <rect x={x + 0.8} y={y + h * 0.3} width={w - 1.6} height={2.4} />
          <rect x={x + 0.8} y={y + h * 0.62} width={w - 1.6} height={3.2} />
          <rect x={x + 0.8} y={y + h * 0.86} width={w - 1.6} height={2} />
        </g>
      );
    case 'rivets':
      return (
        <g fill={s.wallShade}>
          {Array.from({ length: Math.max(2, Math.floor(w / 7)) }, (_, i) => (
            <circle key={i} cx={x + 3.5 + i * 7} cy={y + 3} r={0.9} />
          ))}
          <rect x={x + 0.8} y={mid} width={w - 1.6} height={2} fill={s.accent} />
        </g>
      );
    case 'bricks':
      return (
        <g stroke={s.wallShade} strokeWidth={0.9}>
          <line x1={x + 2} y1={mid} x2={x + w * 0.3} y2={mid} />
          <line x1={x + w * 0.62} y1={y + h * 0.3} x2={x + w - 3} y2={y + h * 0.3} />
          <line x1={x + w * 0.15} y1={y + h * 0.5} x2={x + w * 0.4} y2={y + h * 0.5} />
        </g>
      );
    case 'swirl':
      return (
        <path
          d={`M ${x + w * 0.2} ${mid} c 2 -3 6 -3 6 0 c 0 2 -3 2.5 -3.5 0.6`}
          fill="none"
          stroke={s.roof}
          strokeWidth={1.4}
          strokeLinecap="round"
        />
      );
    case 'rays':
      return (
        <g stroke={s.accent} strokeWidth={1.3} strokeLinecap="round">
          <circle cx={x + w * 0.22} cy={mid - 1} r={1.8} fill={s.glow} stroke="none" />
          <line x1={x + w * 0.22} y1={mid - 5} x2={x + w * 0.22} y2={mid - 3.8} />
          <line x1={x + w * 0.22 - 4} y1={mid - 1} x2={x + w * 0.22 - 2.8} y2={mid - 1} />
          <line x1={x + w * 0.22 + 4} y1={mid - 1} x2={x + w * 0.22 + 2.8} y2={mid - 1} />
        </g>
      );
  }
}

/** A roof of the planet's kind over a wall of width `w` whose top is at `y`. */
function roof(s: PlanetStyle, x: number, y: number, w: number, tall = 1) {
  const cx = x + w / 2;
  const h = (w * 0.45 + 4) * tall;
  switch (s.roofKind) {
    case 'round':
      return <path d={`M ${x - 2} ${y + 1} Q ${x - 2} ${y - h} ${cx} ${y - h} Q ${x + w + 2} ${y - h} ${x + w + 2} ${y + 1} Z`} fill={s.roof} {...line} />;
    case 'icicle':
      return (
        <g>
          <path d={`M ${x - 3} ${y + 1} L ${cx} ${y - h * 1.1} L ${x + w + 3} ${y + 1} Z`} fill={s.roof} {...line} />
          <path d={`M ${cx} ${y - h * 1.1} L ${x + w + 3} ${y + 1} L ${cx + 2} ${y + 1} Z`} fill={s.roofShade} opacity={0.45} />
          <path d={`M ${x - 1} ${y + 1} l 1.6 4.5 l 1.6 -4.5 M ${x + w * 0.35} ${y + 1} l 1.4 3.6 l 1.4 -3.6 M ${x + w * 0.7} ${y + 1} l 1.6 5 l 1.6 -5`} fill={s.trim} stroke={s.trim} strokeWidth={1.2} strokeLinejoin="round" />
        </g>
      );
    case 'ring':
      return (
        <g>
          <path d={`M ${x} ${y + 1} A ${w / 2} ${h} 0 0 1 ${x + w} ${y + 1} Z`} fill={s.roof} {...line} />
          <ellipse cx={cx} cy={y - h * 0.45} rx={w * 0.7} ry={h * 0.22} fill="none" stroke={s.accent} strokeWidth={2.4} />
        </g>
      );
    case 'flat':
      return (
        <g>
          <rect x={x - 3} y={y - 5} width={w + 6} height={6} rx={1} fill={s.roof} {...line} />
          <rect x={x + w * 0.2} y={y - 9} width={w * 0.22} height={4} fill={s.roofShade} {...line} />
        </g>
      );
    case 'module':
      return <path d={`M ${x} ${y + 1} A ${w / 2} ${h * 0.8} 0 0 1 ${x + w} ${y + 1} Z`} fill={s.wall} {...line} />;
    case 'gable':
      return (
        <g>
          <path d={`M ${x - 4} ${y + 1} L ${cx} ${y - h} L ${x + w + 4} ${y + 1} Z`} fill={s.roof} {...line} />
          <path d={`M ${cx} ${y - h} L ${x + w + 4} ${y + 1} L ${cx + 3} ${y + 1} Z`} fill={s.roofShade} opacity={0.4} />
        </g>
      );
    case 'onion':
      return (
        <g>
          <path
            d={`M ${x} ${y + 1} C ${x - 3} ${y - h * 0.5} ${cx - 2} ${y - h * 0.7} ${cx} ${y - h * 1.25} C ${cx + 2} ${y - h * 0.7} ${x + w + 3} ${y - h * 0.5} ${x + w} ${y + 1} Z`}
            fill={s.roof}
            {...line}
          />
          <circle cx={cx} cy={y - h * 1.25 - 2} r={1.8} fill={s.accent} {...line} strokeWidth={1} />
        </g>
      );
    case 'panel':
      return (
        <g>
          <path d={`M ${x - 3} ${y + 1} L ${x + w + 3} ${y - h * 0.55} L ${x + w + 3} ${y + 1} Z`} fill={s.roof} {...line} />
          <path d={`M ${x - 1} ${y - 1} L ${x + w + 2} ${y - h * 0.55 - 2}`} stroke="#1e3a8a" strokeWidth={3} strokeLinecap="round" />
        </g>
      );
  }
}

/** A window of the planet's kind. */
function win(s: PlanetStyle, cx: number, cy: number, size = 6) {
  return s.window === 'round' ? (
    <circle cx={cx} cy={cy} r={size / 2} fill={s.glass} {...line} strokeWidth={1.3} />
  ) : (
    <g>
      <rect x={cx - size / 2} y={cy - size / 2} width={size} height={size} rx={1} fill={s.glass} {...line} strokeWidth={1.3} />
      <line x1={cx} y1={cy - size / 2} x2={cx} y2={cy + size / 2} stroke={OUT} strokeWidth={0.8} />
    </g>
  );
}

const door = (s: PlanetStyle, cx: number, w = 9, h = 14) => (
  <path d={`M ${cx - w / 2} ${BASE} V ${BASE - h + w / 2} A ${w / 2} ${w / 2} 0 0 1 ${cx + w / 2} ${BASE - h + w / 2} V ${BASE} Z`} fill={s.roofShade} {...line} />
);

const flagOn = (s: PlanetStyle, x: number, y: number, h = 12) => (
  <g>
    <line x1={x} y1={y} x2={x} y2={y - h} stroke={OUT} strokeWidth={1.4} />
    <path d={`M ${x} ${y - h} l 9 2.5 l -9 2.5 Z`} fill={s.accent} {...line} strokeWidth={1} />
  </g>
);

/** A grand build glows: it is the planet's crown. */
const halo = (s: PlanetStyle, cy = 50, r = 44) => <circle cx={50} cy={cy} r={r} fill={s.glow} opacity={0.22} />;

const tower = (s: PlanetStyle, x: number, top: number, w: number, tall = 1) => (
  <g>
    {wall(s, x, top, w, BASE - top)}
    {roof(s, x, top, w, tall)}
  </g>
);

const SHAPES: Record<ArtShape, Draw> = {
  // ------------------------------------------------------------ buildings —
  house: (s) => (
    <g>
      {shadow(56)}
      {wall(s, 26, 58, 48, 36)}
      {roof(s, 26, 58, 48)}
      {door(s, 42)}
      {win(s, 60, 72, 9)}
    </g>
  ),
  igloo: (s) => (
    <g>
      {shadow(64)}
      <path d={`M 20 ${BASE} A 30 30 0 0 1 80 ${BASE} Z`} fill={s.wall} {...line} />
      <path d={`M 50 ${BASE - 30} A 30 30 0 0 1 80 ${BASE} L 62 ${BASE} Z`} fill={s.wallShade} opacity={0.5} />
      <g stroke={s.wallShade} strokeWidth={1.2} fill="none">
        <path d={`M 24 ${BASE - 12} H 76 M 31 ${BASE - 23} H 69 M 42 ${BASE - 29} H 58`} />
        <path d={`M 38 ${BASE - 12} V ${BASE - 23} M 58 ${BASE - 12} V ${BASE - 23} M 50 ${BASE - 23} V ${BASE - 29}`} />
      </g>
      <path d={`M 40 ${BASE} V ${BASE - 8} A 10 10 0 0 1 60 ${BASE - 8} V ${BASE} Z`} fill={s.roofShade} {...line} />
    </g>
  ),
  hut: (s) => (
    <g>
      {shadow(44)}
      {wall(s, 34, 70, 32, 24)}
      {roof(s, 34, 70, 32, 1.4)}
      {door(s, 50, 8, 12)}
    </g>
  ),
  tower: (s) => (
    <g>
      {shadow(36)}
      {tower(s, 38, 32, 24, 1.3)}
      {win(s, 50, 46, 7)}
      {win(s, 50, 62, 7)}
      {door(s, 50, 8, 12)}
    </g>
  ),
  lighthouse: (s) => (
    <g>
      {shadow(40)}
      <path d={`M 38 ${BASE} L 43 34 H 57 L 62 ${BASE} Z`} fill={s.trim} {...line} />
      <path d={`M 40.5 70 L 59.5 70 L 60.6 80 L 39.4 80 Z M 42.4 48 H 57.6 L 58.5 56 H 41.5 Z`} fill={s.accent} />
      <rect x={42} y={24} width={16} height={10} rx={2} fill={s.glow} {...line} />
      <path d="M 58 29 L 82 22 L 82 36 Z M 42 29 L 18 22 L 18 36 Z" fill={s.glow} opacity={0.45} />
      {roof(s, 40, 24, 20, 0.9)}
      {door(s, 50, 7, 10)}
    </g>
  ),
  windmill: (s) => (
    <g>
      {shadow(44)}
      <path d={`M 36 ${BASE} L 41 46 H 59 L 64 ${BASE} Z`} fill={s.wall} {...line} />
      {roof(s, 40, 46, 20, 1)}
      {door(s, 50, 8, 11)}
      <g transform="translate(50 44)">
        {[0, 90, 180, 270].map((a) => (
          <g key={a} transform={`rotate(${a + 20})`}>
            <rect x={-2.5} y={-34} width={5} height={30} rx={1.5} fill={s.trim} {...line} strokeWidth={1.2} />
            <line x1={0} y1={-32} x2={0} y2={-6} stroke={s.wallShade} strokeWidth={0.8} />
          </g>
        ))}
        <circle r={3.5} fill={s.roofShade} {...line} />
      </g>
    </g>
  ),
  dome: (s) => (
    <g>
      {shadow(66)}
      <rect x={20} y={BASE - 8} width={60} height={8} rx={2} fill={s.wallShade} {...line} />
      <path d={`M 22 ${BASE - 8} A 28 28 0 0 1 78 ${BASE - 8} Z`} fill={s.glass} {...line} />
      <path d={`M 30 ${BASE - 18} A 20 20 0 0 1 46 ${BASE - 33}`} stroke={s.trim} strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.85} />
      <path d={`M 50 ${BASE - 36} V ${BASE - 8} M 28 ${BASE - 20} Q 50 ${BASE - 26} 72 ${BASE - 20}`} stroke={s.wallShade} strokeWidth={1.2} fill="none" />
      <line x1={50} y1={BASE - 36} x2={50} y2={BASE - 46} stroke={OUT} strokeWidth={1.4} />
      <circle cx={50} cy={BASE - 47} r={2.4} fill={s.accent} {...line} strokeWidth={1} />
    </g>
  ),
  greenhouse: (s) => (
    <g>
      {shadow(66)}
      <path d={`M 20 ${BASE} V 70 A 30 18 0 0 1 80 70 V ${BASE} Z`} fill={s.glass} opacity={0.9} {...line} />
      <path d={`M 35 ${BASE} V 58 M 50 ${BASE} V 52 M 65 ${BASE} V 58 M 20 78 H 80`} stroke={s.roofShade} strokeWidth={1.4} />
      {[28, 42, 58, 72].map((x) => (
        <g key={x}>
          <ellipse cx={x} cy={BASE - 6} rx={4} ry={5} fill={s.leaf} {...line} strokeWidth={1} />
          <circle cx={x + 1.5} cy={BASE - 9} r={1.4} fill={s.accent} />
        </g>
      ))}
    </g>
  ),
  observatory: (s) => (
    <g>
      {shadow(54)}
      {wall(s, 28, 60, 44, 34)}
      <path d="M 26 61 A 24 22 0 0 1 74 61 Z" fill={s.roof} {...line} />
      <path d="M 48 40 L 52 40 L 53 61 L 47 61 Z" fill={s.roofShade} />
      <g transform="rotate(-35 50 46)">
        <rect x={46} y={22} width={8} height={24} rx={2} fill={s.trim} {...line} />
        <rect x={45} y={20} width={10} height={5} rx={1.5} fill={s.accent} {...line} strokeWidth={1} />
      </g>
      {door(s, 50, 9, 13)}
    </g>
  ),
  bridge: (s) => (
    <g>
      <path d={`M 4 ${BASE} Q 50 ${BASE - 10} 96 ${BASE}`} fill="none" stroke={s.accent} strokeWidth={4} opacity={0.6} />
      <path d={`M 6 70 H 94 V 77 H 6 Z`} fill={s.wall} {...line} />
      <path d={`M 14 ${BASE} V 77 Q 32 82 50 ${BASE - 4} Q 68 82 86 77 V ${BASE}`} fill="none" stroke={OUT} strokeWidth={1.4} />
      <path d={`M 10 ${BASE} V 77 H 18 V ${BASE} Z M 46 ${BASE} V 77 H 54 V ${BASE} Z M 82 ${BASE} V 77 H 90 V ${BASE} Z`} fill={s.wallShade} {...line} />
      <path d="M 6 70 V 62 M 94 70 V 62 M 6 64 H 94" stroke={s.roof} strokeWidth={2} />
      {[20, 32, 44, 56, 68, 80].map((x) => (
        <line key={x} x1={x} y1={64} x2={x} y2={70} stroke={s.roof} strokeWidth={1.4} />
      ))}
    </g>
  ),
  factory: (s) => (
    <g>
      {shadow(66)}
      <rect x={66} y={34} width={9} height={30} fill={s.roofShade} {...line} />
      <circle cx={74} cy={26} r={5} fill="#e2e8f0" opacity={0.8} />
      <circle cx={80} cy={19} r={4} fill="#e2e8f0" opacity={0.6} />
      {wall(s, 20, 62, 60, 32)}
      <path d="M 20 62 L 20 52 L 35 62 L 35 52 L 50 62 L 50 52 L 65 62 L 65 52 L 80 62 Z" fill={s.roof} {...line} />
      {win(s, 30, 74, 7)}
      {win(s, 46, 74, 7)}
      {door(s, 66, 10, 14)}
    </g>
  ),
  castle: (s) => (
    <g>
      {halo(s, 54)}
      {shadow(80)}
      {wall(s, 24, 52, 52, 42)}
      <path d="M 24 52 v -5 h 6 v 5 h 7 v -5 h 6 v 5 h 7 v -5 h 6 v 5 h 7 v -5 h 6 v 5" fill={s.wall} {...line} />
      {tower(s, 10, 40, 16, 1.4)}
      {tower(s, 74, 40, 16, 1.4)}
      {tower(s, 40, 30, 20, 1.3)}
      {flagOn(s, 50, 30 - 14, 10)}
      {door(s, 50, 13, 20)}
      {win(s, 18, 56, 5)}
      {win(s, 82, 56, 5)}
    </g>
  ),
  arena: (s) => (
    <g>
      {shadow(84)}
      <ellipse cx={50} cy={78} rx={42} ry={16} fill={s.wall} {...line} />
      <path d="M 8 78 V 86 A 42 16 0 0 0 92 86 V 78" fill={s.wallShade} {...line} />
      <ellipse cx={50} cy={77} rx={30} ry={10} fill={s.leaf} {...line} />
      <ellipse cx={50} cy={77} rx={14} ry={4.5} fill="none" stroke={s.trim} strokeWidth={1.4} />
      <g fill={s.accent}>
        {[14, 30, 50, 70, 86].map((x) => (
          <rect key={x} x={x - 1.5} y={84} width={3} height={6} />
        ))}
      </g>
      {flagOn(s, 14, 72, 14)}
      {flagOn(s, 86, 72, 14)}
    </g>
  ),
  palace: (s) => (
    <g>
      {halo(s, 50, 46)}
      {shadow(84)}
      {wall(s, 14, 66, 72, 28)}
      {tower(s, 8, 50, 14, 1.2)}
      {tower(s, 78, 50, 14, 1.2)}
      {tower(s, 32, 40, 36, 1)}
      {win(s, 42, 52, 7)}
      {win(s, 58, 52, 7)}
      {win(s, 24, 76, 6)}
      {win(s, 76, 76, 6)}
      {door(s, 50, 13, 20)}
      <circle cx={50} cy={38 - 36 * 0.45 - 6} r={3} fill={s.glow} {...line} strokeWidth={1} />
    </g>
  ),
  ringhouse: (s) => (
    <g>
      {shadow(60)}
      <circle cx={50} cy={68} r={24} fill={s.wall} {...line} />
      <path d="M 50 44 A 24 24 0 0 1 74 68 A 24 24 0 0 1 64 87 Z" fill={s.wallShade} opacity={0.5} />
      <ellipse cx={50} cy={64} rx={40} ry={9} fill="none" stroke={s.accent} strokeWidth={4} />
      <ellipse cx={50} cy={64} rx={40} ry={9} fill="none" stroke={OUT} strokeWidth={0.8} />
      {win(s, 42, 72, 8)}
      {win(s, 58, 56, 6)}
      {door(s, 52, 9, 10)}
    </g>
  ),
  balloon: (s) => (
    <g>
      {shadow(30)}
      <ellipse cx={50} cy={36} rx={27} ry={30} fill={s.roof} {...line} />
      <path d="M 50 6 C 38 20 38 52 50 66 C 62 52 62 20 50 6 Z" fill={s.accent} opacity={0.85} />
      <path d="M 26 46 Q 50 54 74 46" stroke={s.trim} strokeWidth={2} fill="none" />
      <path d="M 36 62 L 42 78 M 64 62 L 58 78" stroke={OUT} strokeWidth={1.3} />
      {wall(s, 38, 78, 24, 14, 2)}
      {win(s, 50, 85, 5)}
    </g>
  ),
  wheel: (s) => (
    <g>
      {shadow(50)}
      <path d={`M 30 ${BASE} L 50 50 L 70 ${BASE}`} fill="none" stroke={s.roofShade} strokeWidth={3} strokeLinejoin="round" />
      <circle cx={50} cy={50} r={34} fill="none" stroke={s.roof} strokeWidth={3} />
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i * Math.PI) / 4;
        const x = 50 + Math.cos(a) * 34;
        const y = 50 + Math.sin(a) * 34;
        return (
          <g key={i}>
            <line x1={50} y1={50} x2={x} y2={y} stroke={s.wallShade} strokeWidth={1.2} />
            <rect x={x - 4.5} y={y} width={9} height={8} rx={2} fill={i % 2 ? s.accent : s.wall} {...line} strokeWidth={1.1} />
          </g>
        );
      })}
      <circle cx={50} cy={50} r={4} fill={s.roofShade} {...line} />
    </g>
  ),
  antenna: (s) => (
    <g>
      {shadow(40)}
      <path d={`M 38 ${BASE} L 50 40 L 62 ${BASE} M 41 80 H 59 M 44 66 H 56 M 47 52 H 53 M 38 ${BASE} L 56 66 M 62 ${BASE} L 44 66`} fill="none" stroke={s.roofShade} strokeWidth={2} strokeLinejoin="round" />
      <g transform="rotate(-25 50 34)">
        <path d="M 30 34 A 20 20 0 0 0 70 34 Z" fill={s.trim} {...line} />
        <line x1={50} y1={34} x2={50} y2={22} stroke={OUT} strokeWidth={1.4} />
        <circle cx={50} cy={21} r={2.4} fill={s.accent} {...line} strokeWidth={1} />
      </g>
      <path d="M 68 16 a 8 8 0 0 1 8 8 M 72 10 a 14 14 0 0 1 12 14" fill="none" stroke={s.glow} strokeWidth={1.8} strokeLinecap="round" />
    </g>
  ),
  solar: (s) => (
    <g>
      {shadow(80)}
      {[18, 50, 82].map((cx, i) => (
        <g key={cx} transform={`translate(${cx} ${BASE - 4 - (i === 1 ? 6 : 0)})`}>
          <line x1={0} y1={0} x2={0} y2={-14} stroke={OUT} strokeWidth={1.6} />
          <path d="M -14 -14 L 12 -24 L 16 -16 L -10 -6 Z" fill="#1e3a8a" {...line} />
          <path d="M -12 -12 L 13 -21 M -1 -19 L 3 -10" stroke={s.glass} strokeWidth={0.9} />
        </g>
      ))}
      <circle cx={84} cy={16} r={7} fill={s.glow} opacity={0.9} />
    </g>
  ),
  barn: (s) => (
    <g>
      {shadow(62)}
      {wall(s, 22, 56, 56, 38)}
      {roof(s, 22, 56, 56, 1.1)}
      <rect x={38} y={70} width={24} height={24} fill={s.roofShade} {...line} />
      <path d="M 38 70 L 62 94 M 62 70 L 38 94" stroke={s.trim} strokeWidth={1.6} />
      {win(s, 50, 62, 6)}
    </g>
  ),
  hangar: (s) => (
    <g>
      {shadow(72)}
      <path d={`M 16 ${BASE} V 74 A 34 26 0 0 1 84 74 V ${BASE} Z`} fill={s.wall} {...line} />
      <path d="M 26 64 Q 50 50 74 64 M 20 78 H 80" stroke={s.wallShade} strokeWidth={1.2} fill="none" />
      <rect x={32} y={74} width={36} height={20} fill={s.roofShade} {...line} />
      <g transform="translate(50 90)">
        <rect x={-10} y={-8} width={20} height={6} rx={2} fill={s.accent} {...line} strokeWidth={1} />
        <circle cx={-6} cy={0} r={2.6} fill={OUT} />
        <circle cx={6} cy={0} r={2.6} fill={OUT} />
      </g>
    </g>
  ),
  mine: (s) => (
    <g>
      <path d={`M 2 ${BASE} Q 30 ${BASE - 30} 58 ${BASE}`} fill={s.ground} {...line} />
      <path d={`M 22 ${BASE} V 82 A 8 8 0 0 1 38 82 V ${BASE} Z`} fill="#1f2937" {...line} />
      <path d={`M 60 ${BASE} L 70 40 L 80 ${BASE} M 63 78 H 77 M 66 60 H 74 M 60 ${BASE} L 74 60 M 80 ${BASE} L 66 60`} fill="none" stroke={s.roofShade} strokeWidth={2} />
      <circle cx={70} cy={40} r={6} fill="none" stroke={s.roof} strokeWidth={2.4} />
      <path d="M 70 40 V 70" stroke={OUT} strokeWidth={1} />
      <g transform="translate(46 90)">
        <path d="M -8 -8 H 8 L 6 0 H -6 Z" fill={s.accent} {...line} strokeWidth={1} />
        <circle cx={-4} cy={1.5} r={2} fill={OUT} />
        <circle cx={4} cy={1.5} r={2} fill={OUT} />
        <path d="M -5 -8 l 3 -4 l 3 3 l 3 -4 l 2 5" fill={s.glow} stroke={OUT} strokeWidth={0.8} />
      </g>
    </g>
  ),
  citydome: (s) => (
    <g>
      {halo(s, 60, 46)}
      {shadow(90)}
      <rect x={6} y={BASE - 6} width={88} height={6} rx={2} fill={s.wallShade} {...line} />
      {tower(s, 22, 64, 12)}
      {tower(s, 38, 50, 14, 1.2)}
      {tower(s, 56, 58, 12)}
      {tower(s, 70, 68, 10)}
      <path d={`M 8 ${BASE - 6} A 42 46 0 0 1 92 ${BASE - 6} Z`} fill={s.glass} opacity={0.4} {...line} />
      <path d={`M 20 ${BASE - 30} A 30 34 0 0 1 44 ${BASE - 46}`} stroke="#fff" strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.8} />
    </g>
  ),
  cloudhouse: (s) => (
    <g>
      <g fill="#fff7ed" {...line}>
        <path d="M 12 92 a 10 10 0 0 1 8 -16 a 14 14 0 0 1 24 -6 a 14 14 0 0 1 26 2 a 10 10 0 0 1 18 20 Z" fill={s.trim} />
      </g>
      {wall(s, 32, 50, 36, 26)}
      {roof(s, 32, 50, 36)}
      {win(s, 42, 62, 7)}
      {win(s, 58, 62, 7)}
    </g>
  ),
  cloudpalace: (s) => (
    <g>
      {halo(s, 46, 46)}
      <path d="M 4 94 a 12 12 0 0 1 10 -18 a 16 16 0 0 1 26 -8 a 16 16 0 0 1 28 0 a 16 16 0 0 1 26 8 a 12 12 0 0 1 2 18 Z" fill={s.trim} {...line} />
      {wall(s, 26, 58, 48, 22)}
      {tower(s, 16, 46, 12, 1.1)}
      {tower(s, 72, 46, 12, 1.1)}
      {tower(s, 38, 36, 24, 1)}
      {win(s, 50, 50, 8)}
      {win(s, 34, 68, 6)}
      {win(s, 66, 68, 6)}
    </g>
  ),
  clocktower: (s) => (
    <g>
      {shadow(40)}
      {tower(s, 36, 30, 28, 1.2)}
      <circle cx={50} cy={46} r={10} fill={s.trim} {...line} />
      <path d="M 50 46 V 39 M 50 46 L 55 49" stroke={OUT} strokeWidth={1.6} strokeLinecap="round" />
      {win(s, 50, 68, 7)}
      {door(s, 50, 9, 12)}
    </g>
  ),
  crown: (s) => (
    <g>
      {halo(s, 36, 46)}
      {shadow(50)}
      <g stroke={s.glow} strokeWidth={2.4} strokeLinecap="round">
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i * Math.PI) / 6;
          return <line key={i} x1={50 + Math.cos(a) * 17} y1={24 + Math.sin(a) * 17} x2={50 + Math.cos(a) * 24} y2={24 + Math.sin(a) * 24} />;
        })}
      </g>
      <circle cx={50} cy={24} r={13} fill={s.glow} {...line} />
      <path d={`M 34 ${BASE} L 42 38 H 58 L 66 ${BASE} Z`} fill={s.wall} {...line} />
      <path d={`M 50 38 H 58 L 66 ${BASE} H 54 Z`} fill={s.wallShade} opacity={0.5} />
      <path d="M 38 66 H 62 M 40 52 H 60" stroke={s.roof} strokeWidth={3} />
      {door(s, 50, 9, 13)}
    </g>
  ),
  spaceport: (s) => (
    <g>
      {shadow(70)}
      <rect x={16} y={BASE - 7} width={68} height={7} rx={2} fill={s.wallShade} {...line} />
      <path d="M 26 87 V 40 M 26 52 H 38 M 26 68 H 38" stroke={s.roofShade} strokeWidth={2.4} />
      <path d="M 50 14 C 60 24 62 44 60 76 H 40 C 38 44 40 24 50 14 Z" fill={s.trim} {...line} />
      <path d="M 50 14 C 55 19 57 25 58 32 H 42 C 43 25 45 19 50 14 Z" fill={s.roof} />
      <circle cx={50} cy={44} r={5} fill={s.glass} {...line} strokeWidth={1.2} />
      <path d="M 40 62 L 32 80 L 40 76 Z M 60 62 L 68 80 L 60 76 Z" fill={s.accent} {...line} strokeWidth={1.2} />
      <path d="M 44 76 L 50 86 L 56 76 Z" fill={s.glow} />
    </g>
  ),
  station: (s) => (
    <g>
      {shadow(60)}
      {wall(s, 16, 50, 68, 44)}
      {roof(s, 16, 50, 68, 0.6)}
      {door(s, 30, 9, 12)}
      {/* The emblem is drawn over this disc by `WorldArt`: it is what tells the stations apart. */}
      <circle cx={58} cy={68} r={19} fill={s.roofShade} stroke={s.trim} strokeWidth={2.4} />
    </g>
  ),

  // ---------------------------------------------------------- decorations —
  crystal: (s) => (
    <g>
      {shadow(40)}
      <path d={`M 36 ${BASE} L 30 62 L 40 42 L 48 62 L 46 ${BASE} Z`} fill={s.accent} {...line} />
      <path d={`M 46 ${BASE} L 48 50 L 58 22 L 68 50 L 64 ${BASE} Z`} fill={s.glass} {...line} />
      <path d={`M 58 22 L 64 ${BASE} L 58 ${BASE} Z`} fill={s.accent} opacity={0.55} />
      <path d={`M 64 ${BASE} L 70 70 L 76 74 L 74 ${BASE} Z`} fill={s.accent} {...line} />
    </g>
  ),
  lamp: (s) => (
    <g>
      {shadow(26)}
      <circle cx={50} cy={28} r={18} fill={s.glow} opacity={0.35} />
      <rect x={47.5} y={34} width={5} height={60} rx={1.5} fill={s.roofShade} {...line} />
      <path d="M 40 36 L 44 22 H 56 L 60 36 Z" fill={s.glow} {...line} />
      <path d="M 38 22 H 62 L 50 12 Z" fill={s.roof} {...line} />
      <rect x={42} y={BASE - 4} width={16} height={4} rx={1} fill={s.roofShade} {...line} strokeWidth={1} />
    </g>
  ),
  flag: (s) => (
    <g>
      {shadow(26)}
      <rect x={38} y={10} width={4} height={84} rx={1.5} fill={s.trim} {...line} />
      <path d="M 42 14 C 56 8 66 22 84 14 V 44 C 66 52 56 38 42 44 Z" fill={s.accent} {...line} />
      <path d="M 50 22 L 53 28 L 59 28 L 54 32 L 56 38 L 50 34 L 44 38 L 46 32 L 41 28 L 47 28 Z" fill={s.trim} transform="translate(12 0) scale(0.8) translate(10 5)" />
      <circle cx={40} cy={9} r={3} fill={s.glow} {...line} strokeWidth={1} />
    </g>
  ),
  rock: (s) => (
    <g>
      {shadow(70)}
      <path d={`M 18 ${BASE} L 24 66 L 44 52 L 66 58 L 82 76 L 84 ${BASE} Z`} fill={s.ground} {...line} />
      <path d={`M 44 52 L 66 58 L 82 76 L 60 72 Z`} fill="#fff" opacity={0.18} />
      <path d="M 34 80 L 42 74 M 60 84 L 70 80" stroke={OUT} strokeWidth={1} />
    </g>
  ),
  pinwheel: (s) => (
    <g>
      {shadow(20)}
      <rect x={48} y={40} width={4} height={54} rx={1.5} fill={s.roofShade} {...line} />
      <g transform="translate(50 38)">
        {[0, 90, 180, 270].map((a, i) => (
          <path key={a} d="M 0 0 L 0 -22 Q 14 -18 0 0 Z" transform={`rotate(${a + 15})`} fill={i % 2 ? s.accent : s.trim} {...line} strokeWidth={1.2} />
        ))}
        <circle r={3} fill={s.roof} {...line} strokeWidth={1} />
      </g>
    </g>
  ),
  geyser: (s) => (
    <g>
      <path d={`M 22 ${BASE} Q 50 ${BASE - 16} 78 ${BASE} Z`} fill={s.ground} {...line} />
      <path d={`M 44 ${BASE - 8} C 40 60 46 30 50 12 C 54 30 60 60 56 ${BASE - 8} Z`} fill={s.glass} opacity={0.9} {...line} strokeWidth={1.2} />
      <g fill={s.glass} {...line} strokeWidth={0.9}>
        <circle cx={36} cy={30} r={3} />
        <circle cx={64} cy={24} r={2.6} />
        <circle cx={30} cy={48} r={2} />
        <circle cx={70} cy={44} r={2.2} />
      </g>
    </g>
  ),
  snowman: (s) => (
    <g>
      {shadow(40)}
      <circle cx={50} cy={78} r={17} fill="#fff" {...line} />
      <circle cx={50} cy={50} r={13} fill="#fff" {...line} />
      <circle cx={50} cy={28} r={10} fill="#fff" {...line} />
      <path d="M 40 21 H 60 V 18 H 56 V 6 H 44 V 18 H 40 Z" fill={s.roofShade} {...line} strokeWidth={1.2} />
      <path d="M 38 38 Q 50 44 62 38 L 62 42 Q 50 48 38 42 Z M 56 41 l 4 12 l 4 -1 l -3 -11" fill={s.accent} {...line} strokeWidth={1} />
      <circle cx={46} cy={27} r={1.4} fill={OUT} />
      <circle cx={54} cy={27} r={1.4} fill={OUT} />
      <path d="M 50 30 L 58 32 L 50 33 Z" fill="#f97316" />
      <circle cx={50} cy={50} r={1.6} fill={OUT} />
      <circle cx={50} cy={58} r={1.6} fill={OUT} />
    </g>
  ),
  tree: (s) => (
    <g>
      {shadow(46)}
      <rect x={45} y={58} width={10} height={36} rx={2} fill="#92400e" {...line} />
      <circle cx={50} cy={40} r={24} fill={s.leaf} {...line} />
      <circle cx={36} cy={52} r={13} fill={s.leaf} {...line} />
      <circle cx={64} cy={52} r={13} fill={s.leaf} {...line} />
      <circle cx={42} cy={32} r={6} fill="#fff" opacity={0.18} />
      <circle cx={58} cy={46} r={2.6} fill="#ef4444" />
      <circle cx={40} cy={50} r={2.6} fill="#ef4444" />
    </g>
  ),
  fir: (s) => (
    <g>
      {shadow(46)}
      <rect x={46} y={80} width={8} height={14} fill="#92400e" {...line} />
      {[[50, 8, 22, 40], [50, 26, 28, 60], [50, 44, 34, 82]].map(([cx, top, w, bottom], i) => (
        <g key={i}>
          <path d={`M ${cx} ${top} L ${cx + w} ${bottom} H ${cx - w} Z`} fill="#15803d" {...line} />
          <path d={`M ${cx} ${top} L ${cx + w * 0.45} ${top + (bottom - top) * 0.45} Q ${cx} ${top + (bottom - top) * 0.6} ${cx - w * 0.45} ${top + (bottom - top) * 0.45} Z`} fill={s.leaf} />
        </g>
      ))}
    </g>
  ),
  arch: (s) => (
    <g>
      {shadow(64)}
      <path d={`M 20 ${BASE} V 54 A 30 30 0 0 1 80 54 V ${BASE} H 68 V 56 A 18 18 0 0 0 32 56 V ${BASE} Z`} fill={s.wall} {...line} />
      <ellipse cx={50} cy={34} rx={36} ry={7} fill="none" stroke={s.accent} strokeWidth={3} />
      <circle cx={50} cy={24} r={4} fill={s.glow} {...line} strokeWidth={1} />
    </g>
  ),
  wheat: (s) => (
    <g>
      {shadow(40)}
      {[-14, 0, 14].map((dx, i) => (
        <g key={dx} transform={`rotate(${dx * 0.8} 50 ${BASE})`}>
          <line x1={50} y1={BASE} x2={50} y2={20 + i * 4} stroke="#a16207" strokeWidth={2} />
          {Array.from({ length: 5 }, (_, j) => (
            <g key={j}>
              <ellipse cx={46} cy={24 + i * 4 + j * 6} rx={3.4} ry={5} fill="#facc15" {...line} strokeWidth={0.9} transform={`rotate(-25 46 ${24 + i * 4 + j * 6})`} />
              <ellipse cx={54} cy={24 + i * 4 + j * 6} rx={3.4} ry={5} fill="#eab308" {...line} strokeWidth={0.9} transform={`rotate(25 54 ${24 + i * 4 + j * 6})`} />
            </g>
          ))}
        </g>
      ))}
      <rect x={38} y={70} width={24} height={5} rx={2} fill={s.accent} {...line} strokeWidth={1} />
    </g>
  ),
  fountain: (s) => (
    <g>
      {shadow(70)}
      <path d={`M 16 80 H 84 L 78 ${BASE} H 22 Z`} fill={s.wall} {...line} />
      <ellipse cx={50} cy={80} rx={34} ry={5} fill={s.glass} {...line} />
      <rect x={46} y={56} width={8} height={24} fill={s.wallShade} {...line} />
      <ellipse cx={50} cy={56} rx={14} ry={3.5} fill={s.glass} {...line} />
      <path d="M 50 54 C 50 30 30 30 26 50 M 50 54 C 50 30 70 30 74 50 M 50 54 V 26" fill="none" stroke={s.accent} strokeWidth={2.4} strokeLinecap="round" />
    </g>
  ),
  statue: (s) => (
    <g>
      {shadow(44)}
      <rect x={34} y={74} width={32} height={20} rx={1} fill={s.wallShade} {...line} />
      <rect x={30} y={70} width={40} height={5} rx={1} fill={s.wall} {...line} />
      <path d="M 44 70 L 42 46 L 36 36 L 40 32 L 46 40 H 54 L 62 22 L 66 26 L 58 44 L 56 70 Z" fill={s.roof} {...line} />
      <circle cx={50} cy={32} r={7} fill={s.roof} {...line} />
      <path d="M 62 22 L 70 12 M 66 14 L 72 18" stroke={s.glow} strokeWidth={2.4} strokeLinecap="round" />
    </g>
  ),
  rover: (s) => (
    <g>
      {shadow(70)}
      <rect x={22} y={60} width={56} height={18} rx={3} fill={s.trim} {...line} />
      <rect x={28} y={54} width={44} height={8} rx={2} fill="#1e3a8a" {...line} strokeWidth={1.2} />
      <line x1={66} y1={60} x2={66} y2={36} stroke={OUT} strokeWidth={2} />
      <rect x={60} y={28} width={14} height={9} rx={2} fill={s.wall} {...line} strokeWidth={1.2} />
      <circle cx={70} cy={32.5} r={2.4} fill={s.glass} />
      {[30, 50, 70].map((x) => (
        <g key={x}>
          <circle cx={x} cy={86} r={8} fill="#334155" {...line} />
          <circle cx={x} cy={86} r={3} fill={s.accent} />
        </g>
      ))}
    </g>
  ),
  flower: (s) => (
    <g>
      {shadow(36)}
      <path d={`M 50 ${BASE} Q 46 70 50 48`} stroke="#16a34a" strokeWidth={3} fill="none" />
      <path d="M 49 76 Q 34 70 34 60 Q 46 62 49 72 Z" fill="#22c55e" {...line} strokeWidth={1} />
      {Array.from({ length: 6 }, (_, i) => (
        <ellipse key={i} cx={50} cy={24} rx={7} ry={13} fill={i % 2 ? s.leaf : s.roof} {...line} strokeWidth={1.1} transform={`rotate(${i * 60} 50 36)`} />
      ))}
      <circle cx={50} cy={36} r={7} fill={s.accent} {...line} />
    </g>
  ),
  mushroom: () => (
    <g>
      {shadow(50)}
      <path d={`M 42 ${BASE} L 44 62 H 56 L 58 ${BASE} Z`} fill="#fef3c7" {...line} />
      <path d="M 18 64 C 18 30 82 30 82 64 Z" fill="#ef4444" {...line} />
      <g fill="#fff">
        <circle cx={36} cy={50} r={4.5} />
        <circle cx={56} cy={42} r={5} />
        <circle cx={70} cy={56} r={3.5} />
      </g>
      <circle cx={47} cy={80} r={1.4} fill={OUT} />
      <circle cx={53} cy={80} r={1.4} fill={OUT} />
    </g>
  ),
  beehive: () => (
    <g>
      {shadow(46)}
      <line x1={50} y1={BASE} x2={50} y2={70} stroke="#92400e" strokeWidth={3} />
      <path d="M 30 72 C 22 54 30 26 50 22 C 70 26 78 54 70 72 Z" fill="#fbbf24" {...line} />
      <path d="M 28 62 H 72 M 26 50 H 74 M 30 38 H 70" stroke="#b45309" strokeWidth={1.6} />
      <ellipse cx={50} cy={64} rx={5} ry={4} fill="#78350f" />
      <g transform="translate(76 26)">
        <ellipse rx={5} ry={3.6} fill="#facc15" {...line} strokeWidth={1} />
        <path d="M -1 -3.4 V 3.4 M 2 -3 V 3" stroke={OUT} strokeWidth={1.2} />
        <ellipse cx={-1} cy={-5} rx={3} ry={2} fill="#fff" opacity={0.85} />
      </g>
    </g>
  ),
  cloud: (s) => (
    <g>
      <path d="M 16 74 a 12 12 0 0 1 12 -16 a 16 16 0 0 1 30 -10 a 14 14 0 0 1 24 12 a 10 10 0 0 1 2 14 Z" fill={s.trim} {...line} />
      <path d="M 22 70 H 80" stroke={s.wallShade} strokeWidth={1.4} opacity={0.6} />
      <g stroke={s.glass} strokeWidth={2} strokeLinecap="round">
        <line x1={36} y1={80} x2={33} y2={88} />
        <line x1={52} y1={80} x2={49} y2={90} />
        <line x1={68} y1={80} x2={65} y2={88} />
      </g>
    </g>
  ),
  kite: (s) => (
    <g>
      {shadow(20)}
      <path d="M 52 8 L 72 30 L 52 58 L 32 30 Z" fill={s.accent} {...line} />
      <path d="M 52 8 V 58 M 32 30 H 72" stroke={s.trim} strokeWidth={1.4} />
      <path d={`M 52 58 C 40 66 62 74 48 82 C 40 88 52 90 50 ${BASE}`} fill="none" stroke={OUT} strokeWidth={1.2} />
      {[66, 78].map((y) => (
        <path key={y} d={`M 48 ${y} l -4 -3 l 0 6 Z M 48 ${y} l 4 -3 l 0 6 Z`} fill={s.roof} />
      ))}
    </g>
  ),
  shell: (s) => (
    <g>
      {shadow(56)}
      <path d={`M 50 ${BASE - 2} L 22 60 A 30 30 0 0 1 78 60 Z`} fill={s.trim} {...line} />
      <path d={`M 50 ${BASE - 2} L 32 46 M 50 ${BASE - 2} L 43 38 M 50 ${BASE - 2} L 57 38 M 50 ${BASE - 2} L 68 46`} stroke={s.accent} strokeWidth={1.6} />
      <path d={`M 42 ${BASE} H 58 L 50 ${BASE - 6} Z`} fill={s.wallShade} {...line} strokeWidth={1} />
    </g>
  ),
  panel: (s) => (
    <g>
      {shadow(50)}
      <line x1={50} y1={BASE} x2={50} y2={58} stroke={OUT} strokeWidth={2.4} />
      <path d="M 18 58 L 72 36 L 84 54 L 30 76 Z" fill="#1e3a8a" {...line} />
      <path d="M 24 67 L 78 45 M 36 53 L 48 72 M 52 46 L 64 66" stroke={s.glass} strokeWidth={1} />
      <circle cx={82} cy={18} r={7} fill={s.glow} />
    </g>
  ),
  whirl: (s) => (
    <g>
      <ellipse cx={50} cy={BASE - 2} rx={20} ry={3} fill="rgba(0,0,0,0.25)" />
      <path d="M 50 92 C 30 88 30 76 48 74 C 74 72 74 58 48 56 C 20 54 22 38 50 36 C 82 34 82 18 50 14" fill="none" stroke={s.accent} strokeWidth={5} strokeLinecap="round" />
      <path d="M 50 92 C 30 88 30 76 48 74 C 74 72 74 58 48 56 C 20 54 22 38 50 36 C 82 34 82 18 50 14" fill="none" stroke={s.trim} strokeWidth={1.6} strokeLinecap="round" opacity={0.8} />
    </g>
  ),
  volcano: (s) => (
    <g>
      <circle cx={46} cy={24} r={8} fill="#e5e7eb" opacity={0.7} />
      <circle cx={56} cy={14} r={6} fill="#e5e7eb" opacity={0.5} />
      <path d={`M 14 ${BASE} L 40 44 H 60 L 86 ${BASE} Z`} fill={s.ground} {...line} />
      <path d="M 40 44 H 60 L 56 54 L 52 50 L 48 58 L 44 50 Z" fill="#f97316" {...line} strokeWidth={1.1} />
      <path d={`M 48 58 Q 44 72 38 ${BASE - 6}`} stroke="#f97316" strokeWidth={3} fill="none" strokeLinecap="round" />
    </g>
  ),
};

export function drawShape(shape: ArtShape, style: PlanetStyle): ReactNode {
  return (SHAPES[shape] ?? SHAPES.house)(style);
}
