import { motion } from 'framer-motion';
import { useMemo } from 'react';
import type { LiftScene as Scene } from '@/core/game/hints/types';
import styles from './LiftScene.module.css';

/**
 * The elevator of the negative numbers and of a long line of adding and taking away (`від_ємні_числа_ліфт.md`): a
 * shaft of floors, the entrance — zero — in green, the sky above it and the ground below. The stage a beat `show`s:
 * `start` (the cabin stands on the first number), `move1`, `move2` … (the cabin rides, and the ride is drawn as an
 * arrow with a mark for every floor passed), `end` (a dashed cabin where the last ride ends, for the child to find on
 * the cards). The floor where it ends is never numbered: that number is the answer.
 */
const W = 240;
const H = 250;
const TOP = 14;
const BOTTOM = H - 14;
const SHAFT = { x: 78, w: 70 };
const CABIN = { w: 58, h: 24 };
const LANE = 14;

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
const round = (v: number): number => Math.round(v * 1e6) / 1e6;

/** The distance between floors, in units of 1/`den`: 1, 2, 5, 10, 20, 50 … so that the whole ride fits on about eight floors. */
function niceStep(range: number, den: number): number {
  for (let e = 0; e <= 9; e += 1) {
    for (const m of [1, 2, 5]) {
      const units = m * 10 ** e;
      if ((range * den) / units <= 8) return units / den;
    }
  }
  return 1;
}

/** Where the cabin stands after each ride: the start, then one place more for every move. */
const placesOf = (scene: Scene): number[] =>
  scene.moves.reduce<number[]>((all, by) => [...all, round(all[all.length - 1] + by)], [scene.start]);

interface Layout {
  floors: number[];
  y: (v: number) => number;
  label: (v: number) => string;
  places: number[];
  /** The distance between two floors. */
  step: number;
}

function layout(scene: Scene): Layout {
  const places = placesOf(scene);
  const end = places[places.length - 1];
  const lo = Math.min(...places, 0);
  const hi = Math.max(...places, 0);
  const step = niceStep(hi - lo || 1, scene.den);
  const first = Math.floor(round(lo / step)) - 1;
  const last = Math.ceil(round(hi / step)) + 1;
  const floors = Array.from({ length: last - first + 1 }, (_, i) => round((first + i) * step));
  // The floor the cabin starts on is always a line, even when it falls between the others.
  if (!floors.includes(scene.start)) floors.push(scene.start);
  floors.sort((a, b) => a - b);
  const min = floors[0];
  const max = floors[floors.length - 1];
  const y = (v: number) => TOP + ((max - v) / (max - min || 1)) * (BOTTOM - TOP);
  const label = (v: number) => {
    if (v === end && v !== scene.start) return '';
    const minus = v < 0 ? '−' : '';
    if (!scene.fractions) {
      const text = `${minus}${Math.abs(v)}`;
      return scene.comma ? text.replace('.', ',') : text;
    }
    const n = Math.round(Math.abs(v) * scene.den);
    const g = gcd(n, scene.den) || 1;
    const [p, q] = [n / g, scene.den / g];
    return q === 1 ? `${minus}${p}` : `${minus}${p}/${q}`;
  };
  return { floors, y, label, places, step };
}

export function LiftScene({ scene, show, round: playRound }: { scene: Scene; show?: string; round: number }) {
  const g = useMemo(() => layout(scene), [scene]);
  const stage = show ?? 'start';
  // How many rides are on the picture: none at the start, all of them at the end.
  const rides = stage === 'end' ? scene.moves.length : stage.startsWith('move') ? Math.min(scene.moves.length, Number(stage.slice(4)) || 1) : 0;
  const cabinAt = g.places[Math.max(0, Math.min(rides - 1, scene.moves.length - 1))];
  const endY = g.y(g.places[g.places.length - 1]);
  const zeroY = g.y(0);
  const cabinX = SHAFT.x + (SHAFT.w - CABIN.w) / 2;
  const arrowX = SHAFT.x + SHAFT.w + 22;
  const lanes = (k: number) => arrowX + (k % 3) * LANE;

  return (
    <svg className={styles.lift} viewBox={`0 0 ${W} ${H}`} aria-hidden>
      {/* The sky above the entrance and the ground below it. */}
      <rect x={SHAFT.x} y={TOP} width={SHAFT.w} height={Math.max(0, zeroY - TOP)} className={styles.sky} />
      <rect x={SHAFT.x} y={zeroY} width={SHAFT.w} height={Math.max(0, BOTTOM - zeroY)} className={styles.ground} />
      <rect x={SHAFT.x} y={TOP} width={SHAFT.w} height={BOTTOM - TOP} className={styles.shaft} />
      {g.floors.map((v) => (
        <g key={v}>
          <line x1={SHAFT.x} x2={SHAFT.x + SHAFT.w} y1={g.y(v)} y2={g.y(v)} className={v === 0 ? styles.entrance : styles.floor} />
          <text x={SHAFT.x - 6} y={g.y(v) + 4} className={v === 0 ? styles.zero : styles.number} textAnchor="end">
            {g.label(v)}
          </text>
        </g>
      ))}

      {/* The cabin: where the ride being shown begins, and it rides when the next beat comes. */}
      <motion.g key={`${playRound}-cabin`} initial={{ opacity: 0, y: g.y(scene.start) - g.y(cabinAt) - 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <rect x={cabinX} y={g.y(cabinAt) - CABIN.h / 2} width={CABIN.w} height={CABIN.h} rx={6} className={styles.cabin} />
        <text x={cabinX + CABIN.w / 2} y={g.y(cabinAt) + 5} textAnchor="middle" className={styles.passenger}>
          🐥
        </text>
      </motion.g>

      {/* The rides so far: an arrow in the direction of travel, and a mark for every floor passed. */}
      {scene.moves.slice(0, rides).map((by, k) => {
        const from = g.places[k];
        const to = g.places[k + 1];
        const up = by > 0;
        const x = lanes(k);
        const fromY = g.y(from);
        const toY = g.y(to);
        const marks = Math.min(12, Math.max(0, Math.round(Math.abs(to - from) / g.step - 1)));
        return (
          <motion.g key={`${playRound}-ride-${k}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.35 }}>
            <line x1={x} x2={x} y1={fromY} y2={toY - (up ? -6 : 6)} className={up ? styles.rideUp : styles.rideDown} />
            <path d={up ? `M${x - 6},${toY + 8} L${x},${toY} L${x + 6},${toY + 8} Z` : `M${x - 6},${toY - 8} L${x},${toY} L${x + 6},${toY - 8} Z`} className={up ? styles.headUp : styles.headDown} />
            {Array.from({ length: marks }, (_, i) => {
              const v = round(from + Math.sign(by) * g.step * (i + 1));
              return <motion.circle key={v} cx={x} cy={g.y(v)} r={4} className={up ? styles.markUp : styles.markDown} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.12 * i, duration: 0.2 }} />;
            })}
          </motion.g>
        );
      })}

      {/* Where it ends: a dashed cabin, not yet named. */}
      {stage === 'end' && (
        <motion.g key={`${playRound}-ghost`} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.35 }} style={{ transformOrigin: `${cabinX + CABIN.w / 2}px ${endY}px` }}>
          <rect x={cabinX} y={endY - CABIN.h / 2} width={CABIN.w} height={CABIN.h} rx={6} className={styles.ghost} />
          <text x={cabinX + CABIN.w / 2} y={endY + 6} textAnchor="middle" className={styles.question}>
            ?
          </text>
        </motion.g>
      )}
    </svg>
  );
}
