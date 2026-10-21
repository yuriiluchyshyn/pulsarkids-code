import { motion } from 'framer-motion';
import { useMemo } from 'react';
import type { LiftScene as Scene } from '@/core/game/hints/types';
import styles from './LiftScene.module.css';

/**
 * The elevator of the negative numbers (`від_ємні_числа_ліфт.md`): a shaft of floors, the entrance — zero — in green,
 * the sky above it and the ground below. The stage a beat `show`s: `start` (the cabin stands on the first number),
 * `move` (the ride is drawn: an arrow up or down with a mark for every floor passed), `end` (a dashed cabin where
 * the ride ends, for the child to find on the cards).
 */
const W = 220;
const H = 250;
const TOP = 14;
const BOTTOM = H - 14;
const SHAFT = { x: 74, w: 70 };
const CABIN = { w: 58, h: 24 };

/** The smallest floor step (1, 2, 5, 10, 20, 50 … or a tenth of those) that fits the whole ride on about eight floors. */
function niceStep(range: number): number {
  for (let e = -4; e <= 7; e += 1) {
    for (const m of [1, 2, 5]) {
      const step = m * 10 ** e;
      if (range / step <= 8) return step;
    }
  }
  return 1;
}

const round = (v: number): number => Math.round(v * 1e6) / 1e6;

interface Layout {
  floors: number[];
  y: (v: number) => number;
  label: (v: number) => string;
  end: number;
  /** The floors the ride passes on the way, for the marks along the arrow. */
  passed: number[];
  step: number;
}

function layout(scene: Scene): Layout {
  const end = round(scene.start + scene.by);
  const lo = Math.min(scene.start, end, 0);
  const hi = Math.max(scene.start, end, 0);
  const step = niceStep(hi - lo || 1);
  const first = Math.floor(lo / step) - 1;
  const last = Math.ceil(hi / step) + 1;
  const floors = Array.from({ length: last - first + 1 }, (_, i) => round((first + i) * step));
  const min = floors[0];
  const max = floors[floors.length - 1];
  const y = (v: number) => TOP + ((max - v) / (max - min || 1)) * (BOTTOM - TOP);
  const label = (v: number) => {
    const text = String(round(v)).replace('-', '−');
    return scene.comma ? text.replace('.', ',') : text;
  };
  const dir = Math.sign(scene.by);
  const count = Math.min(12, Math.round(Math.abs(scene.by) / step));
  const passed = Array.from({ length: count }, (_, i) => round(scene.start + dir * step * (i + 1))).filter((v) => dir > 0 ? v < end : v > end);
  return { floors, y, label, end, passed, step };
}

export function LiftScene({ scene, show, round: playRound }: { scene: Scene; show?: string; round: number }) {
  const g = useMemo(() => layout(scene), [scene]);
  const stage = show ?? 'start';
  const up = scene.by > 0;
  const startY = g.y(scene.start);
  const endY = g.y(g.end);
  const zeroY = g.y(0);
  const cabinX = SHAFT.x + (SHAFT.w - CABIN.w) / 2;
  const arrowX = SHAFT.x + SHAFT.w + 26;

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

      {/* The cabin stands where the ride starts. */}
      <motion.g key={`${playRound}-cabin`} initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
        <rect x={cabinX} y={startY - CABIN.h / 2} width={CABIN.w} height={CABIN.h} rx={6} className={styles.cabin} />
        <text x={cabinX + CABIN.w / 2} y={startY + 5} textAnchor="middle" className={styles.passenger}>
          🐥
        </text>
      </motion.g>

      {/* The ride: an arrow in the direction of travel, and a mark for every floor passed. */}
      {(stage === 'move' || stage === 'end') && (
        <motion.g key={`${playRound}-ride`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.35 }}>
          <line x1={arrowX} x2={arrowX} y1={startY} y2={endY - (up ? -6 : 6)} className={up ? styles.rideUp : styles.rideDown} />
          <path d={up ? `M${arrowX - 6},${endY + 8} L${arrowX},${endY} L${arrowX + 6},${endY + 8} Z` : `M${arrowX - 6},${endY - 8} L${arrowX},${endY} L${arrowX + 6},${endY - 8} Z`} className={up ? styles.headUp : styles.headDown} />
          {g.passed.map((v, i) => (
            <motion.circle key={v} cx={arrowX} cy={g.y(v)} r={4.5} className={up ? styles.markUp : styles.markDown} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.12 * i, duration: 0.2 }} />
          ))}
          <text x={arrowX + 12} y={(startY + endY) / 2 + 4} className={up ? styles.upText : styles.downText}>
            {up ? '▲' : '▼'}
          </text>
        </motion.g>
      )}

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
