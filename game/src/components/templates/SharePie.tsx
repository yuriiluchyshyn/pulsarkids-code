import { useT } from '@/core/translator';
import { motion } from 'framer-motion';
import { useEffect, useMemo, useState } from 'react';
import { useSound } from '@/core/audio/useSound';
import { cn } from '@/core/utils/cn';
import { BOX, RADIUS, planShare, sectorTurn, wedge } from './shareGeometry';
import styles from './SharePie.module.css';

interface SharePieProps {
  /** The whole group of dots. */
  total: number;
  /** How many equal parts it is shared into. */
  parts: number;
}

/** How long the whole group stands in one heap before it is shared. */
const HEAP_MS = 900;

/**
 * Division as a share (PRD §5): the whole group of dots in one heap, then the heap is shared out into the sectors of
 * a circle, as many as the divisor, the same number of dots landing in each. What does not divide is not left
 * hanging: a dot left over (drawn dashed in the heap) is cut into as many pieces as there are sectors, and every
 * sector takes a piece. Each whole dot is tapped individually, no running total — the child counts one sector.
 * A tap on the circle's empty ground plays the share again.
 */
export function SharePie({ total, parts }: SharePieProps) {
  const t = useT();
  const plan = useMemo(() => planShare(total, parts), [total, parts]);
  const [shared, setShared] = useState(false);
  const [round, setRound] = useState(0);
  const [lit, setLit] = useState<Set<number>>(() => new Set());
  const { countChime } = useSound();

  // The heap stands a moment, then it is shared.
  useEffect(() => {
    setShared(false);
    const timer = window.setTimeout(() => setShared(true), HEAP_MS);
    return () => window.clearTimeout(timer);
  }, [round]);

  const whole = plan.each * parts;
  const tap = (index: number) => {
    setLit((prev) => {
      if (prev.has(index)) return prev;
      const next = new Set(prev);
      next.add(index);
      countChime(next.size, whole);
      return next;
    });
  };
  const cut = plan.size / 2;

  return (
    <svg className={styles.pie} viewBox={`0 0 ${BOX} ${BOX}`} role="img" aria-label={t('tpl.share', { total, parts })}>
      <circle className={styles.ground} cx={BOX / 2} cy={BOX / 2} r={RADIUS} onClick={() => setRound((n) => n + 1)} />
      {/* The sectors: tinted and parted by lines, drawn when the heap is shared. */}
      {Array.from({ length: parts }, (_, s) => (
        <motion.path
          key={s}
          d={wedge(BOX / 2, BOX / 2, RADIUS, parts, sectorTurn(s, parts))}
          className={styles.sector}
          style={{ fill: `color-mix(in srgb, hsl(${Math.round((360 * s) / parts + 200) % 360} 70% 60%) 20%, transparent)` }}
          initial={false}
          animate={{ opacity: shared ? 1 : 0 }}
          transition={{ duration: 0.45, delay: shared ? 0.04 * s : 0 }}
        />
      ))}
      <circle className={styles.rim} cx={BOX / 2} cy={BOX / 2} r={RADIUS} />

      {/* Whole dots: from the heap to their sector. */}
      {plan.placed.map((to, i) => {
        const from = plan.heap[i];
        const on = lit.has(i);
        const here = shared ? to : from;
        return (
          <motion.circle
            key={i}
            className={cn(styles.dot, on && styles.on)}
            r={(shared ? plan.size : plan.heapSize) / 2}
            initial={false}
            animate={{ cx: here.x, cy: here.y }}
            transition={{ duration: 0.6, delay: shared ? 0.008 * i : 0, ease: 'easeInOut' }}
            onClick={() => tap(i)}
          />
        );
      })}

      {/* What is left over: dashed in the heap, cut into pieces that fly to the sectors. */}
      {Array.from({ length: plan.rest }, (_, j) => {
        const from = plan.heap[whole + j];
        return (
          <g key={`rest-${j}`}>
            <motion.circle
              className={styles.leftover}
              r={plan.heapSize / 2}
              cx={from.x}
              cy={from.y}
              initial={false}
              animate={{ opacity: shared ? 0 : 1 }}
              transition={{ duration: 0.4 }}
            />
            {plan.pieces.map((sector, s) => {
              const to = sector[j];
              const here = shared ? to : from;
              return (
                <motion.g key={s} initial={false} animate={{ x: here.x, y: here.y, opacity: shared ? 1 : 0 }} transition={{ duration: 0.6, delay: shared ? 0.35 : 0, ease: 'easeInOut' }}>
                  <circle className={styles.ring} r={cut} />
                  <path className={styles.piece} d={wedge(0, 0, cut, parts, sectorTurn(s, parts))} />
                </motion.g>
              );
            })}
          </g>
        );
      })}
    </svg>
  );
}
