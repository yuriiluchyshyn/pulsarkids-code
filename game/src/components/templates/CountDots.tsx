import { motion } from 'framer-motion';
import { useCallback, useState, type CSSProperties } from 'react';
import { useT } from '@/core/translator';
import { useSound } from '@/core/audio/useSound';
import { cn } from '@/core/utils/cn';
import styles from './CountDots.module.css';

/** The colours of the groups of `CountDots`, in order: the two numbers of a sum first. */
export const GROUP_COLORS = ['var(--operand-a)', 'var(--operand-b)', '#f59e0b', '#10b981'];

/**
 * The counting of tap-to-count dots: which are lit, and the tap that lights one (once — no skipping) and plays the
 * next counting chime, its pitch rising towards `total`, in the voice of its group. Shared by every helper that
 * lets the child count dots themselves (`CountDot`, and the SVG dots of `SharePie`).
 */
export function useCountTaps(total: number) {
  const [lit, setLit] = useState<Set<number>>(() => new Set());
  const { countChime } = useSound();
  const tap = useCallback(
    (index: number, voice: 'a' | 'b' = 'a') => {
      setLit((prev) => {
        if (prev.has(index)) return prev;
        const next = new Set(prev);
        next.add(index);
        countChime(next.size, total, voice);
        return next;
      });
    },
    [countChime, total],
  );
  return { lit, tap };
}

interface CountDotProps {
  on: boolean;
  onTap: () => void;
  /** Its group's colour: pale until tapped, full when lit. The accent when none. */
  color?: string;
  /** Taken away: crossed out, and not counted. */
  gone?: boolean;
  className?: string;
}

/** One dot to tap and count: it blinks when lit, and stays lit. */
export function CountDot({ on, onTap, color, gone = false, className }: CountDotProps) {
  const t = useT();
  return (
    <motion.button
      type="button"
      className={cn(styles.dot, on && styles.on, gone && styles.crossed, className)}
      style={color ? ({ '--dot': color } as CSSProperties) : undefined}
      whileTap={gone ? undefined : { scale: 0.8 }}
      animate={on ? { scale: [1, 1.3, 1] } : {}}
      transition={{ duration: 0.3 }}
      onClick={() => !gone && onTap()}
      disabled={gone}
      aria-label={t('tpl.dot')}
    />
  );
}

/**
 * Groups of dots side by side, each group in its own colour (`GROUP_COLORS`), every dot tapped and counted by the
 * child — no running total. The ready-made hint for «count what is here» on any board (the scales' pans).
 */
export function CountDots({ groups, className }: { groups: number[]; className?: string }) {
  const total = groups.reduce((sum, n) => sum + n, 0);
  const { lit, tap } = useCountTaps(total);
  let start = 0;
  return (
    <div className={cn(styles.cloud, className)}>
      {groups.map((count, g) => {
        const first = start;
        start += count;
        return (
          <span key={g} className={styles.group}>
            {Array.from({ length: count }, (_, i) => (
              <CountDot key={i} on={lit.has(first + i)} onTap={() => tap(first + i, g % 2 ? 'b' : 'a')} color={GROUP_COLORS[g % GROUP_COLORS.length]} />
            ))}
          </span>
        );
      })}
    </div>
  );
}
