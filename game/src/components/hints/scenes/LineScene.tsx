import { motion } from 'framer-motion';
import { useMemo } from 'react';
import type { LineScene as Scene } from '@/core/game/hints/types';
import { gcd, niceStep, round } from './LiftScene';
import styles from './LineScene.module.css';

/**
 * The number line of a sum with a minus whose answer is at or above zero (`−5 + 8 = ?`): ticks with their numbers,
 * zero in green, a dot on the first number. The stage a beat `show`s: `start` (the dot), `move1` (the hop — an arc
 * to the right for more, to the left for less, its size written over it), `end` (a «?» where the hop lands). The
 * number it lands on is never written: that number is the answer.
 */
const W = 320;
const H = 130;
const LEFT = 22;
const RIGHT = W - 22;
const AXIS = 96;

export function LineScene({ scene, show, round: playRound }: { scene: Scene; show?: string; round: number }) {
  const g = useMemo(() => {
    const end = round(scene.start + scene.moves.reduce((a, b) => a + b, 0));
    const lo = Math.min(scene.start, end, 0);
    const hi = Math.max(scene.start, end, 0);
    const step = niceStep(hi - lo || 1, scene.den);
    const first = Math.floor(round(lo / step)) - 1;
    const last = Math.ceil(round(hi / step)) + 1;
    const ticks = Array.from({ length: last - first + 1 }, (_, i) => round((first + i) * step));
    for (const v of [scene.start, end]) if (!ticks.includes(v)) ticks.push(v);
    ticks.sort((a, b) => a - b);
    const [min, max] = [ticks[0], ticks[ticks.length - 1]];
    const x = (v: number) => LEFT + ((v - min) / (max - min || 1)) * (RIGHT - LEFT);
    const format = (v: number) => {
      const minus = v < 0 ? '−' : '';
      if (!scene.fractions) {
        const text = `${minus}${Math.abs(v)}`;
        return scene.comma ? text.replace('.', ',') : text;
      }
      const n = Math.round(Math.abs(v) * scene.den);
      const d = gcd(n, scene.den) || 1;
      return scene.den / d === 1 ? `${minus}${n / d}` : `${minus}${n / d}/${scene.den / d}`;
    };
    // Numbers need room: with ticks close together only every other one is numbered — zero and the first number always,
    // and no other number crowds them.
    const every = (RIGHT - LEFT) / (ticks.length - 1 || 1) < 30 ? 2 : 1;
    const kept = [0, scene.start];
    const named = (v: number, i: number) =>
      kept.includes(v) || (i % every === 0 && kept.every((k) => Math.abs(x(v) - x(k)) >= 30));
    return { end, ticks, x, format, named };
  }, [scene]);

  const stage = show ?? 'start';
  const hopped = stage !== 'start';
  const by = scene.moves[0] ?? 0;
  const [x0, x1] = [g.x(scene.start), g.x(g.end)];
  const top = AXIS - Math.min(70, 26 + Math.abs(x1 - x0) / 3);
  const hop = `M${x0},${AXIS - 8} Q${(x0 + x1) / 2},${top} ${x1},${AXIS - 8}`;
  const more = by > 0;

  return (
    <svg className={styles.line} viewBox={`0 0 ${W} ${H}`} aria-hidden>
      <line x1={LEFT - 10} x2={RIGHT + 10} y1={AXIS} y2={AXIS} className={styles.axis} />
      <path d={`M${RIGHT + 10},${AXIS} l-8,-5 v10 z`} className={styles.arrowHead} />
      {g.ticks.map((v, i) => (
        <g key={v}>
          <line x1={g.x(v)} x2={g.x(v)} y1={AXIS - (v === 0 ? 9 : 6)} y2={AXIS + (v === 0 ? 9 : 6)} className={v === 0 ? styles.zeroTick : styles.tick} />
          {(v !== g.end || v === scene.start) && g.named(v, i) && (
            <text x={g.x(v)} y={AXIS + 26} textAnchor="middle" className={v === 0 ? styles.zero : styles.number}>
              {g.format(v)}
            </text>
          )}
        </g>
      ))}

      {/* The first number: a dot on the line. */}
      <motion.circle key={`${playRound}-start`} cx={x0} cy={AXIS} r={8} className={styles.dot} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ duration: 0.3 }} />

      {/* The hop: right for more, left for less, its size written over it. */}
      {hopped && (
        <motion.g key={`${playRound}-hop`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
          <motion.path d={hop} className={more ? styles.hopMore : styles.hopLess} initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.7 }} />
          <path d={`M${x1 - 6},${AXIS - 18} L${x1},${AXIS - 8} L${x1 + 6},${AXIS - 18} Z`} className={more ? styles.headMore : styles.headLess} />
          <text x={(x0 + x1) / 2} y={top + 6} textAnchor="middle" className={more ? styles.textMore : styles.textLess}>
            {`${more ? '+' : '−'}${g.format(Math.abs(by))}`}
          </text>
        </motion.g>
      )}

      {/* Where it lands: a «?», not yet named. */}
      {stage === 'end' && (
        <motion.g key={`${playRound}-end`} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.3 }} style={{ transformOrigin: `${x1}px ${AXIS}px` }}>
          <circle cx={x1} cy={AXIS} r={11} className={styles.ghost} />
          <text x={x1} y={AXIS + 26} textAnchor="middle" className={styles.question}>
            ?
          </text>
        </motion.g>
      )}
    </svg>
  );
}
