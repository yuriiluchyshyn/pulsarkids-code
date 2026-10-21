import { useT } from '@/core/translator';
import { motion } from 'framer-motion';
import { useState } from 'react';
import { useSound } from '@/core/audio/useSound';
import styles from './CountingTowers.module.css';

/** The cubes of a tower are grouped by this many, and a full group says so. */
const GROUP = 5;

interface CountingTowersProps {
  /** How many cubes to lay out (grouped into towers of ten). */
  count: number;
  /**
   * Optional addition split: the first `a` cubes belong to operand A, the next
   * `b` to operand B. They're colour-coded to match the equation ("6" + "1")
   * and count in two distinct voices.
   */
  split?: { a: number; b: number };
}

/**
 * Sensory tap-to-count helper (PRD §5): cubes grouped into towers of ten, each
 * tower in groups of five. A full group of five has a brace with its number; a
 * smaller group has the brace alone, to be counted by the child. Each cube is
 * lit individually — tapping one lights only that cube (no skipping),
 * blinks, and plays the next counting chime, so the child does the counting
 * themselves. For addition the two operands are shown in their own colours.
 * Deliberately shows no running total — counting aloud is the point.
 */
export function CountingTowers({ count, split }: CountingTowersProps) {
  const t = useT();
  const total = split ? split.a + split.b : count;
  const [lit, setLit] = useState<Set<number>>(() => new Set());
  const { countChime } = useSound();

  const towers = Math.ceil(total / 10);

  const groupOf = (globalIndex: number): 'a' | 'b' =>
    split && globalIndex >= split.a ? 'b' : 'a';

  const tapCube = (globalIndex: number) => {
    setLit((prev) => {
      if (prev.has(globalIndex)) return prev;
      const next = new Set(prev);
      next.add(globalIndex);
      // Pitch rises toward the full count; the voice differs per operand group.
      countChime(next.size, total, groupOf(globalIndex));
      return next;
    });
  };

  return (
    <div className={styles.towers}>
      {Array.from({ length: towers }, (_, tower) => {
        const inThis = Math.min(10, total - tower * 10);
        return (
          <div className={styles.tower} key={tower}>
            {Array.from({ length: Math.ceil(inThis / GROUP) }, (_, group) => {
              const inGroup = Math.min(GROUP, inThis - group * GROUP);
              return (
                <div className={styles.group} key={group}>
                  {/* The number of the group stands by its brace, but only for a full group of five: a smaller one is left to be counted. */}
                  <span className={styles.groupCount} aria-hidden>
                    {inGroup === GROUP && (
                      <motion.span
                        initial={{ opacity: 0, scale: 0.4 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.3, delay: 0.1 + 0.08 * (tower + group) }}
                      >
                        {GROUP}
                      </motion.span>
                    )}
                  </span>
                  <span className={styles.brace} aria-hidden />
                  <div className={styles.cubes}>
                    {Array.from({ length: inGroup }, (_, c) => {
                      const gi = tower * 10 + group * GROUP + c;
                      const on = lit.has(gi);
                      const groupClass = split ? (groupOf(gi) === 'b' ? styles.groupB : styles.groupA) : '';
                      return (
                        <motion.button
                          key={gi}
                          className={`${styles.cube} ${groupClass} ${on ? styles.on : ''}`}
                          whileTap={{ scale: 0.8 }}
                          animate={on ? { scale: [1, 1.35, 1] } : {}}
                          transition={{ duration: 0.3 }}
                          onClick={() => tapCube(gi)}
                          aria-label={t('tpl.cube')}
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
