import { useT } from '@/core/translator';
import { motion } from 'framer-motion';
import { useState } from 'react';
import { useSound } from '@/core/audio/useSound';
import { cn } from '@/core/utils/cn';
import groups from './GroupsHint.module.css';
import styles from './CountingTowers.module.css';

/** The dots of a row stand in groups of this many, two groups to a row of ten. */
const GROUP = 5;
const ROW = GROUP * 2;

interface CountingTowersProps {
  /** How many dots to lay out, in rows of ten. */
  count: number;
  /**
   * Optional addition split: the first `a` dots belong to operand A, the next
   * `b` to operand B. They're colour-coded to match the equation ("6" + "1")
   * and count in two distinct voices.
   */
  split?: { a: number; b: number };
  /** The last this-many dots are crossed out: they are taken away (subtraction). */
  crossed?: number;
}

/**
 * A curly brace over a group of dots, with the number of them when the group is a full five: a smaller one is
 * left for the child to count.
 */
function Brace({ size }: { size: number }) {
  return (
    <span className={styles.brace} aria-hidden>
      <svg className={styles.curl} viewBox="0 0 100 14" preserveAspectRatio="none">
        <path d="M2,13 C2,7 10,7 28,7 C42,7 46,7 50,1 C54,7 58,7 72,7 C90,7 98,7 98,13" vectorEffect="non-scaling-stroke" />
      </svg>
      {size === GROUP && (
        <motion.span className={styles.groupCount} initial={{ opacity: 0, scale: 0.4 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.3, delay: 0.15 }}>
          {GROUP}
        </motion.span>
      )}
    </span>
  );
}

/**
 * Sensory tap-to-count helper (PRD §5): dots in rows of ten, the same dots and rows as the helper of the
 * multiplication (`GroupsHint`). Each row is two groups of five; the first row carries a curly brace over each
 * group, with «5» over a full one, so the grouping is told once and then read down the page. Each dot is lit
 * individually — tapping one lights only that dot (no skipping), blinks, and plays the next counting chime, so the
 * child does the counting themselves. For addition the two operands are shown in their own colours; for a
 * difference the dots taken away are crossed out and cannot be counted. Deliberately shows no running total —
 * counting aloud is the point.
 */
export function CountingTowers({ count, split, crossed = 0 }: CountingTowersProps) {
  const t = useT();
  const total = split ? split.a + split.b : count;
  const [lit, setLit] = useState<Set<number>>(() => new Set());
  const { countChime } = useSound();

  const rows = Math.ceil(total / ROW);
  /** The dots that stay, to be counted. */
  const counted = total - crossed;
  /** Two colours: the two numbers of a sum, or what stays and what goes. */
  const tinted = Boolean(split) || crossed > 0;

  const groupOf = (index: number): 'a' | 'b' => (split && index >= split.a ? 'b' : crossed > 0 && index >= counted ? 'b' : 'a');

  const tap = (index: number) => {
    setLit((prev) => {
      if (prev.has(index)) return prev;
      const next = new Set(prev);
      next.add(index);
      // Pitch rises toward the full count; the voice differs per operand group.
      countChime(next.size, counted, groupOf(index));
      return next;
    });
  };

  return (
    <div className={groups.grid}>
      {Array.from({ length: rows }, (_, row) => {
        const inRow = Math.min(ROW, total - row * ROW);
        return (
          <div className={cn(groups.row, styles.row)} key={row}>
            {Array.from({ length: Math.ceil(inRow / GROUP) }, (_, group) => {
              const inGroup = Math.min(GROUP, inRow - group * GROUP);
              return (
                <div className={styles.group} key={group}>
                    {row === 0 && <Brace size={inGroup} />}
                    <div className={styles.dots}>
                      {Array.from({ length: inGroup }, (_, c) => {
                        const index = row * ROW + group * GROUP + c;
                        const gone = index >= counted;
                        const on = lit.has(index);
                        return (
                          <motion.button
                            key={index}
                            className={cn(groups.dot, tinted && (groupOf(index) === 'b' ? styles.groupB : styles.groupA), on && groups.on, on && tinted && (groupOf(index) === 'b' ? styles.onB : styles.onA), gone && styles.crossed)}
                            whileTap={gone ? undefined : { scale: 0.8 }}
                            animate={on ? { scale: [1, 1.3, 1] } : {}}
                            transition={{ duration: 0.3 }}
                            onClick={() => !gone && tap(index)}
                            disabled={gone}
                            aria-label={t('tpl.dot')}
                          />
                        );
                      })}
                  </div>
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}
