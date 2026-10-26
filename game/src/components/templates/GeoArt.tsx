import { SHAPE_FACTS, SHAPE_POINTS, foldCube, type GeoSpec } from '@/core/game/templates/geo';
import { cn } from '@/core/utils/cn';
import styles from './GeoArt.module.css';

/**
 * A picture of geometry, drawn from data (`core/game/templates/geo.ts`): a flat figure, an angle, a figure of grid
 * cells (or a rectangle told by its sides), a solid, a net, a building of cubes. The help draws on it too:
 *
 *   what   what the thing is — equal sides ticked and right angles squared, one cell of area, the fence of a figure,
 *          one face of a solid, the bottom of a net, one cube of a building, a sheet's corner beside an angle;
 *   how    how to count it — sides or corners numbered, every cell numbered, every piece of fence numbered, faces /
 *          edges / vertices numbered (hidden ones dashed), a net's squares numbered as the faces they fold into.
 */
export function GeoArt({ spec, mode, className }: { spec: GeoSpec; mode?: 'what' | 'how'; className?: string }) {
  return (
    <svg viewBox={viewBox(spec)} className={cn(styles.art, className)} aria-hidden>
      <Draw spec={spec} mode={mode} />
    </svg>
  );
}

function viewBox(spec: GeoSpec): string {
  if (spec.kind === 'grid') return `-6 -6 ${spec.cols * 10 + 12} ${spec.rows * 10 + 12}`;
  if (spec.kind === 'cubes') {
    const b = cubesBounds(spec.heights);
    return `${b.x0 - 2} ${b.y0 - 2} ${b.x1 - b.x0 + 4} ${b.y1 - b.y0 + 4}`;
  }
  if (spec.kind === 'net' && spec.net === 'cube') {
    const cols = Math.max(...spec.cells.map((c) => c[0])) + 1;
    const rows = Math.max(...spec.cells.map((c) => c[1])) + 1;
    return `-2 -2 ${cols * 16 + 4} ${rows * 16 + 4}`;
  }
  return '0 0 100 100';
}

const mid = (a: [number, number], b: [number, number]): [number, number] => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
/** A point pushed out from the middle of the canvas, for a label beside a side or corner. */
const out = ([x, y]: [number, number], by: number): [number, number] => {
  const d = Math.hypot(x - 50, y - 50) || 1;
  return [x + ((x - 50) / d) * by, y + ((y - 50) / d) * by];
};

function Draw({ spec, mode }: { spec: GeoSpec; mode?: 'what' | 'how' }) {
  switch (spec.kind) {
    case 'shape':
      return <ShapeArt spec={spec} mode={mode} />;
    case 'angle':
      return <AngleArt spec={spec} mode={mode} />;
    case 'grid':
      return <GridArt spec={spec} mode={mode} />;
    case 'solid':
      return <SolidArt spec={spec} mode={mode} />;
    case 'net':
      return <NetArt spec={spec} mode={mode} />;
    case 'cubes':
      return <CubesArt heights={spec.heights} mode={mode} />;
  }
}

function ShapeArt({ spec, mode }: { spec: Extract<GeoSpec, { kind: 'shape' }>; mode?: 'what' | 'how' }) {
  const points = SHAPE_POINTS[spec.shape];
  const facts = SHAPE_FACTS[spec.shape];
  const t = `rotate(${spec.rotate ?? 0} 50 50) translate(50 50) scale(${spec.scale ?? 1}) translate(-50 -50)`;
  const body =
    spec.shape === 'circle' ? (
      <circle cx={50} cy={50} r={42} className={styles.figure} />
    ) : spec.shape === 'oval' ? (
      <ellipse cx={50} cy={50} rx={46} ry={28} className={styles.figure} />
    ) : spec.shape === 'semicircle' ? (
      <path d="M6 66 A44 44 0 0 1 94 66 Z" className={styles.figure} />
    ) : (
      <polygon points={points.map((p) => p.join(',')).join(' ')} className={styles.figure} />
    );
  const sides = points.map((p, i) => [p, points[(i + 1) % points.length]] as const);
  return (
    <g transform={t}>
      {body}
      {mode === 'what' &&
        facts.equal.flatMap((group, g) =>
          group.map((i) => {
            const [a, b] = sides[i];
            const [mx, my] = mid(a, b);
            const ang = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI + 90;
            return (
              <g key={`t${i}`} transform={`translate(${mx} ${my}) rotate(${ang})`}>
                {Array.from({ length: g + 1 }, (_, k) => (
                  <line key={k} x1={-5} x2={5} y1={(k - g / 2) * 3} y2={(k - g / 2) * 3} className={styles.tick} />
                ))}
              </g>
            );
          }),
        )}
      {mode === 'what' &&
        facts.right.map((i) => {
          const [x, y] = points[i];
          const [ax, ay] = points[(i + points.length - 1) % points.length];
          const [bx, by] = points[(i + 1) % points.length];
          const u = (px: number, py: number) => {
            const d = Math.hypot(px - x, py - y);
            return [((px - x) / d) * 8, ((py - y) / d) * 8];
          };
          const [ux, uy] = u(ax, ay);
          const [vx, vy] = u(bx, by);
          return <path key={`r${i}`} d={`M${x + ux} ${y + uy} L${x + ux + vx} ${y + uy + vy} L${x + vx} ${y + vy}`} className={styles.rightMark} />;
        })}
      {mode === 'how' &&
        (spec.count === 'corners'
          ? points.map((p, i) => {
              const [x, y] = out(p, 9);
              return (
                <g key={`c${i}`}>
                  <circle cx={p[0]} cy={p[1]} r={3.2} className={styles.dot} />
                  <text x={x} y={y} className={styles.num}>
                    {i + 1}
                  </text>
                </g>
              );
            })
          : sides.map(([a, b], i) => {
              const [x, y] = out(mid(a, b), 8);
              return (
                <g key={`s${i}`}>
                  <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} className={styles.counted} />
                  <text x={x} y={y} className={styles.num}>
                    {i + 1}
                  </text>
                </g>
              );
            }))}
    </g>
  );
}

function AngleArt({ spec, mode }: { spec: Extract<GeoSpec, { kind: 'angle' }>; mode?: 'what' | 'how' }) {
  const a = (-spec.degrees * Math.PI) / 180;
  const [vx, vy] = [22, 78];
  const end = [vx + 70 * Math.cos(a), vy + 70 * Math.sin(a)];
  const arc = [vx + 16 * Math.cos(a), vy + 16 * Math.sin(a)];
  return (
    <g transform={`rotate(${spec.rotate ?? 0} 50 50)`}>
      {mode === 'how' && <path d={`M${vx} ${vy - 46} L${vx} ${vy} L${vx + 46} ${vy}`} className={styles.paper} />}
      <line x1={vx} y1={vy} x2={vx + 72} y2={vy} className={styles.ray} />
      <line x1={vx} y1={vy} x2={end[0]} y2={end[1]} className={styles.ray} />
      {Math.abs(spec.degrees - 90) < 1 ? (
        <path d={`M${vx + 10} ${vy} L${vx + 10} ${vy - 10} L${vx} ${vy - 10}`} className={styles.rightMark} />
      ) : (
        <path d={`M${vx + 16} ${vy} A16 16 0 ${spec.degrees > 180 ? 1 : 0} 0 ${arc[0]} ${arc[1]}`} className={cn(styles.arc, mode === 'what' && styles.arcLit)} />
      )}
      <circle cx={vx} cy={vy} r={3} className={styles.dot} />
    </g>
  );
}

function GridArt({ spec, mode }: { spec: Extract<GeoSpec, { kind: 'grid' }>; mode?: 'what' | 'how' }) {
  const { cols, rows, cells, halves = [], sides, hideCells, measure = 'area' } = spec;
  const set = new Set(cells);
  const at = (c: number) => [(c % cols) * 10, Math.floor(c / cols) * 10] as const;
  if (sides) {
    const [w, h] = [sides[0] * 10, sides[1] * 10];
    return (
      <g>
        <rect x={0} y={0} width={w} height={h} className={styles.cellOn} />
        {(!hideCells || mode) &&
          Array.from({ length: sides[0] * sides[1] }, (_, i) => {
            const [x, y] = [(i % sides[0]) * 10, Math.floor(i / sides[0]) * 10];
            return <rect key={i} x={x} y={y} width={10} height={10} className={cn(styles.cellLine, hideCells && styles.cellFaint)} />;
          })}
        {mode === 'how' && measure === 'area' && Array.from({ length: sides[1] }, (_, r) => <text key={r} x={w + 3} y={r * 10 + 6.5} className={styles.small}>{sides[0]}</text>)}
        <text x={w / 2} y={-1.5} className={cn(styles.small, mode === 'how' && measure === 'perimeter' && styles.lit)}>
          {sides[0]}
        </text>
        <text x={-2.5} y={h / 2 + 1.5} className={cn(styles.small, mode === 'how' && measure === 'perimeter' && styles.lit)}>
          {sides[1]}
        </text>
        {mode && measure === 'perimeter' && <rect x={0} y={0} width={w} height={h} className={styles.fence} />}
      </g>
    );
  }
  // The pieces of fence round the figure, in order of the cells, for numbering.
  // Each piece with where its number goes: outside the figure, beside the piece.
  const fence: [number, number, number, number, number, number][] = [];
  for (const c of cells) {
    const [x, y] = at(c);
    const col = c % cols;
    if (!set.has(c - cols)) fence.push([x, y, x + 10, y, x + 5, y - 1.5]);
    if (col === cols - 1 || !set.has(c + 1)) fence.push([x + 10, y, x + 10, y + 10, x + 12.5, y + 6.5]);
    if (!set.has(c + cols)) fence.push([x, y + 10, x + 10, y + 10, x + 5, y + 14]);
    if (col === 0 || !set.has(c - 1)) fence.push([x, y, x, y + 10, x - 2.5, y + 6.5]);
  }
  const ordered = [...cells].sort((a, b) => a - b);
  return (
    <g>
      {Array.from({ length: cols * rows }, (_, i) => {
        const [x, y] = at(i);
        return <rect key={i} x={x} y={y} width={10} height={10} className={cn(styles.cellLine, set.has(i) && styles.cellOn, mode === 'what' && measure === 'area' && i === ordered[0] && styles.cellOne)} />;
      })}
      {halves.map(({ cell, corner }) => {
        const [x, y] = at(cell);
        const pts = [
          [x, y],
          [x + 10, y],
          [x + 10, y + 10],
          [x, y + 10],
        ];
        const tri = [pts[corner], pts[(corner + 1) % 4], pts[(corner + 3) % 4]];
        return <polygon key={`h${cell}`} points={tri.map((p) => p.join(',')).join(' ')} className={styles.cellOn} />;
      })}
      {mode === 'what' && measure === 'area' && ordered[0] !== undefined && (
        <text x={at(ordered[0])[0] + 5} y={at(ordered[0])[1] + 7} className={styles.cellNum}>
          1
        </text>
      )}
      {mode === 'how' &&
        measure === 'area' &&
        ordered.map((c, i) => (
          <text key={`n${c}`} x={at(c)[0] + 5} y={at(c)[1] + 7} className={styles.cellNum}>
            {i + 1}
          </text>
        ))}
      {mode && measure === 'perimeter' && fence.map(([x1, y1, x2, y2], i) => <line key={`f${i}`} x1={x1} y1={y1} x2={x2} y2={y2} className={styles.fence} />)}
      {mode === 'how' &&
        measure === 'perimeter' &&
        fence.map(([, , , , tx, ty], i) => (
          <text key={`p${i}`} x={tx} y={ty} className={styles.tiny}>
            {i + 1}
          </text>
        ))}
    </g>
  );
}

/** The solids, drawn as a child would draw them: corners on a 100×100 canvas, hidden edges dashed. */
const SOLID_DRAW: Record<string, { faces: [number, number][][]; hidden?: [number, number][][]; vertices?: [number, number][]; hiddenVertices?: [number, number][] }> = {
  cube: {
    faces: [
      [[18, 38], [62, 38], [62, 82], [18, 82]],
      [[18, 38], [38, 20], [82, 20], [62, 38]],
      [[62, 38], [82, 20], [82, 64], [62, 82]],
    ],
    hidden: [[[38, 20], [38, 64]], [[38, 64], [18, 82]], [[38, 64], [82, 64]]],
    vertices: [[18, 38], [62, 38], [62, 82], [18, 82], [38, 20], [82, 20], [82, 64]],
    hiddenVertices: [[38, 64]],
  },
  cuboid: {
    faces: [
      [[8, 44], [70, 44], [70, 84], [8, 84]],
      [[8, 44], [28, 26], [90, 26], [70, 44]],
      [[70, 44], [90, 26], [90, 66], [70, 84]],
    ],
    hidden: [[[28, 26], [28, 66]], [[28, 66], [8, 84]], [[28, 66], [90, 66]]],
    vertices: [[8, 44], [70, 44], [70, 84], [8, 84], [28, 26], [90, 26], [90, 66]],
    hiddenVertices: [[28, 66]],
  },
  pyramid: {
    faces: [
      [[50, 8], [14, 78], [62, 90]],
      [[50, 8], [62, 90], [88, 70]],
    ],
    hidden: [[[50, 8], [40, 60]], [[14, 78], [40, 60]], [[40, 60], [88, 70]]],
    vertices: [[50, 8], [14, 78], [62, 90], [88, 70]],
    hiddenVertices: [[40, 60]],
  },
  tetrahedron: {
    faces: [
      [[50, 8], [14, 82], [66, 90]],
      [[50, 8], [66, 90], [88, 66]],
    ],
    hidden: [[[14, 82], [88, 66]]],
    vertices: [[50, 8], [14, 82], [66, 90], [88, 66]],
  },
  prism: {
    faces: [
      [[14, 82], [34, 40], [54, 82]],
      [[34, 40], [74, 20], [94, 62], [54, 82]],
    ],
    hidden: [[[14, 82], [54, 62]], [[54, 62], [94, 62]], [[54, 62], [74, 20]]],
    vertices: [[14, 82], [34, 40], [54, 82], [74, 20], [94, 62]],
    hiddenVertices: [[54, 62]],
  },
};

function SolidArt({ spec, mode }: { spec: Extract<GeoSpec, { kind: 'solid' }>; mode?: 'what' | 'how' }) {
  if (spec.solid === 'sphere')
    return (
      <g>
        <circle cx={50} cy={50} r={40} className={styles.solid} />
        <path d="M10 50 A40 13 0 0 0 90 50" className={styles.edge} />
        <path d="M10 50 A40 13 0 0 1 90 50" className={styles.hidden} />
      </g>
    );
  if (spec.solid === 'cylinder')
    return (
      <g>
        <path d="M18 22 L18 78 A32 10 0 0 0 82 78 L82 22" className={cn(styles.solid, mode === 'what' && styles.faceLit)} />
        <ellipse cx={50} cy={22} rx={32} ry={10} className={cn(styles.solidTop, mode && styles.faceLit)} />
        <path d="M18 78 A32 10 0 0 1 82 78" className={styles.hidden} />
      </g>
    );
  if (spec.solid === 'cone')
    return (
      <g>
        <path d="M50 8 L16 78 A34 11 0 0 0 84 78 Z" className={styles.solid} />
        <path d="M16 78 A34 11 0 0 1 84 78" className={styles.hidden} />
        {mode && <circle cx={50} cy={8} r={3} className={styles.dot} />}
      </g>
    );
  const d = SOLID_DRAW[spec.solid];
  const count = spec.count ?? 'faces';
  return (
    <g>
      {d.faces.map((f, i) => (
        <polygon key={i} points={f.map((p) => p.join(',')).join(' ')} className={cn(styles.solid, i === 1 && styles.solidTop, mode === 'what' && i === 0 && styles.faceLit)} />
      ))}
      {(d.hidden ?? []).map(([a, b], i) => (
        <line key={`h${i}`} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} className={cn(styles.hidden, mode === 'how' && count === 'edges' && styles.edgeLit)} />
      ))}
      {mode === 'how' &&
        count === 'faces' &&
        d.faces.map((f, i) => {
          const cx = f.reduce((s, p) => s + p[0], 0) / f.length;
          const cy = f.reduce((s, p) => s + p[1], 0) / f.length;
          return (
            <text key={`fn${i}`} x={cx} y={cy + 2} className={styles.num}>
              {i + 1}
            </text>
          );
        })}
      {mode === 'how' &&
        count === 'vertices' &&
        [...(d.vertices ?? []), ...(d.hiddenVertices ?? [])].map((p, i) => (
          <g key={`v${i}`}>
            <circle cx={p[0]} cy={p[1]} r={3} className={i >= (d.vertices ?? []).length ? styles.dotHidden : styles.dot} />
            <text x={p[0] + 5} y={p[1] - 3} className={styles.small}>
              {i + 1}
            </text>
          </g>
        ))}
      {mode === 'how' &&
        count === 'edges' &&
        d.faces.flatMap((f, i) => f.map((p, j) => <line key={`e${i}_${j}`} x1={p[0]} y1={p[1]} x2={f[(j + 1) % f.length][0]} y2={f[(j + 1) % f.length][1]} className={styles.edgeLit} />))}
    </g>
  );
}

function NetArt({ spec, mode }: { spec: Extract<GeoSpec, { kind: 'net' }>; mode?: 'what' | 'how' }) {
  if (spec.net === 'cube') {
    const faces = mode === 'how' ? foldCube(spec.cells) ?? rollFaces(spec.cells) : null;
    return (
      <g>
        {spec.cells.map(([c, r], i) => (
          <g key={i}>
            <rect x={c * 16} y={r * 16} width={16} height={16} className={cn(styles.netCell, mode === 'what' && i === 0 && styles.faceLit)} />
            {faces && (
              <text x={c * 16 + 8} y={r * 16 + 11} className={styles.num}>
                {faces[i] + 1}
              </text>
            )}
          </g>
        ))}
      </g>
    );
  }
  switch (spec.net) {
    case 'pyramid':
      return (
        <g className={styles.netCell}>
          <rect x={35} y={35} width={30} height={30} className={cn(styles.netCell, mode === 'what' && styles.faceLit)} />
          <polygon points="35,35 65,35 50,8" className={styles.netCell} />
          <polygon points="65,35 65,65 92,50" className={styles.netCell} />
          <polygon points="35,65 65,65 50,92" className={styles.netCell} />
          <polygon points="35,35 35,65 8,50" className={styles.netCell} />
        </g>
      );
    case 'cylinder':
      return (
        <g>
          <rect x={14} y={32} width={72} height={36} className={styles.netCell} />
          <circle cx={50} cy={18} r={13} className={cn(styles.netCell, mode === 'what' && styles.faceLit)} />
          <circle cx={50} cy={82} r={13} className={cn(styles.netCell, mode === 'what' && styles.faceLit)} />
        </g>
      );
    case 'cone':
      return (
        <g>
          <path d="M50 8 L14 64 A42 42 0 0 0 86 64 Z" className={styles.netCell} />
          <circle cx={50} cy={84} r={13} className={cn(styles.netCell, mode === 'what' && styles.faceLit)} />
        </g>
      );
    case 'prism':
      return (
        <g>
          <rect x={8} y={36} width={28} height={28} className={styles.netCell} />
          <rect x={36} y={36} width={28} height={28} className={styles.netCell} />
          <rect x={64} y={36} width={28} height={28} className={styles.netCell} />
          <polygon points="36,36 64,36 50,12" className={cn(styles.netCell, mode === 'what' && styles.faceLit)} />
          <polygon points="36,64 64,64 50,88" className={cn(styles.netCell, mode === 'what' && styles.faceLit)} />
        </g>
      );
  }
}

/** For a net that does not fold: each square numbered as the face it would land on, so the two that meet show it. */
function rollFaces(cells: readonly [number, number][]): number[] {
  const out = cells.map(() => 0);
  type Pose = { down: number; up: number; east: number; west: number; north: number; south: number };
  const at = new Map(cells.map(([c, r], i) => [`${c},${r}`, i]));
  const seen = new Set<number>([0]);
  const queue: [number, Pose][] = [[0, { down: 0, up: 1, south: 2, north: 3, west: 4, east: 5 }]];
  while (queue.length) {
    const [i, p] = queue.shift()!;
    out[i] = p.down;
    const [c, r] = cells[i];
    const moves: [number, number, Pose][] = [
      [c + 1, r, { down: p.east, up: p.west, east: p.up, west: p.down, north: p.north, south: p.south }],
      [c - 1, r, { down: p.west, up: p.east, west: p.up, east: p.down, north: p.north, south: p.south }],
      [c, r - 1, { down: p.north, up: p.south, north: p.up, south: p.down, east: p.east, west: p.west }],
      [c, r + 1, { down: p.south, up: p.north, south: p.up, north: p.down, east: p.east, west: p.west }],
    ];
    for (const [nc, nr, next] of moves) {
      const j = at.get(`${nc},${nr}`);
      if (j === undefined || seen.has(j)) continue;
      seen.add(j);
      queue.push([j, next]);
    }
  }
  return out;
}

// ------------------------------------------------------------------ cubes —

const ISO = { w: 8.66, h: 5, z: 10 };
const iso = (c: number, r: number, z: number): [number, number] => [(c - r) * ISO.w, (c + r) * ISO.h - z * ISO.z];

function cubesBounds(heights: number[][]) {
  const pts: [number, number][] = [];
  heights.forEach((row, r) => row.forEach((h, c) => {
    for (const [dc, dr] of [[0, 0], [1, 0], [0, 1], [1, 1]]) pts.push(iso(c + dc, r + dr, 0), iso(c + dc, r + dr, Math.max(h, 1)));
  }));
  return { x0: Math.min(...pts.map((p) => p[0])), x1: Math.max(...pts.map((p) => p[0])), y0: Math.min(...pts.map((p) => p[1])), y1: Math.max(...pts.map((p) => p[1])) };
}

function CubesArt({ heights, mode }: { heights: number[][]; mode?: 'what' | 'how' }) {
  // Back to front, bottom to top, so a nearer cube covers a farther one.
  const cubes: [number, number, number][] = [];
  heights.forEach((row, r) => row.forEach((h, c) => {
    for (let z = 0; z < h; z += 1) cubes.push([c, r, z]);
  }));
  cubes.sort((a, b) => a[0] + a[1] - (b[0] + b[1]) || a[2] - b[2]);
  // Each layer its own colour on the help's «how», in three shades: top, left side, right side.
  const layerTone = [
    ['#bfdbfe', '#93c5fd', '#60a5fa'],
    ['#fde68a', '#fcd34d', '#f59e0b'],
    ['#bbf7d0', '#86efac', '#4ade80'],
    ['#fbcfe8', '#f9a8d4', '#f472b6'],
  ];
  return (
    <g>
      {cubes.map(([c, r, z], i) => {
        const p = (dc: number, dr: number, dz: number) => iso(c + dc, r + dr, z + dz).join(',');
        const tone = mode === 'how' ? layerTone[z % layerTone.length] : null;
        const lit = mode === 'what' && i === cubes.length - 1;
        return (
          <g key={i}>
            <polygon points={`${p(0, 0, 1)} ${p(1, 0, 1)} ${p(1, 1, 1)} ${p(0, 1, 1)}`} className={cn(styles.cubeTop, lit && styles.faceLit)} style={tone ? { fill: tone[0] } : undefined} />
            <polygon points={`${p(0, 1, 0)} ${p(1, 1, 0)} ${p(1, 1, 1)} ${p(0, 1, 1)}`} className={cn(styles.cubeLeft, lit && styles.faceLit)} style={tone ? { fill: tone[1] } : undefined} />
            <polygon points={`${p(1, 0, 0)} ${p(1, 1, 0)} ${p(1, 1, 1)} ${p(1, 0, 1)}`} className={cn(styles.cubeRight, lit && styles.faceLit)} style={tone ? { fill: tone[2] } : undefined} />
          </g>
        );
      })}
    </g>
  );
}
