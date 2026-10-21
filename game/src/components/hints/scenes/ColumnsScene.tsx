import { motion } from 'framer-motion';
import { Fragment } from 'react';
import type { ColumnsScene as Scene } from '@/core/game/hints/types';
import { cn } from '@/core/utils/cn';
import styles from './ColumnsScene.module.css';

/**
 * A sum in columns, place under place (and point under point). The stage a beat `show`s: `numbers` (the two numbers set
 * under each other), `place` (the work begins at the right-hand place and goes as far as the first carry — or borrow:
 * its digit, and the mark it passes on), `all` (every place worked, the carries marked; the leading digit of the answer
 * is a «?», for the child to find on the cards).
 */
export function ColumnsScene({ scene, show, round }: { scene: Scene; show?: string; round: number }) {
  const stage = show ?? 'numbers';
  const n = scene.a.length;
  /** The place, counted from the right (0 = the last), where the work first carries; 0 when it never does. */
  const firstCarry = (() => {
    for (let k = 0; k < n; k += 1) if (scene.carry[n - 1 - k]) return k;
    return 0;
  })();
  /** How far the work has come, as a place counted from the right: none yet (−1), to the first carry, or all. */
  const worked = stage === 'numbers' ? -1 : stage === 'place' ? firstCarry : n;
  const lead = scene.r.findIndex((c) => c !== '');
  const mark = scene.sign === '+' ? '+1' : '−1';

  /** One row of cells, the point's cell standing between the places. */
  const row = (key: string, cell: (i: number) => { text: string; className?: string }) =>
    scene.a.map((_, i) => {
      const { text, className } = cell(i);
      const point = scene.point > 0 && i === n - scene.point;
      return (
        <Fragment key={`${key}-${i}`}>
          {point && <span className={styles.cell}>{key === 'a' || key === 'b' || key === 'r' ? scene.separator : ''}</span>}
          {text === '' ? (
            <span className={cn(styles.cell, className)} />
          ) : (
            <motion.span key={`${round}-${stage}-${text}`} className={cn(styles.cell, className)} initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.28 }}>
              {text}
            </motion.span>
          )}
        </Fragment>
      );
    });
  // A column for the sign, then one for each place, the point's narrower one among them.
  const template = ['var(--cell)', ...scene.a.flatMap((_, i) => (scene.point > 0 && i === n - scene.point ? ['calc(var(--cell) * 0.4)', 'var(--cell)'] : ['var(--cell)']))].join(' ');

  return (
    <div className={styles.columns} style={{ gridTemplateColumns: template }} aria-hidden>
      {/* The carries sit above the place they pass to: the place on the left of the one that carries. */}
      <span className={styles.cell} />
      {row('carry', (i) => {
        const k = n - 2 - i; // the place on the right of this one, counted from the right
        return { text: i + 1 < n && scene.carry[i + 1] && k <= worked ? mark : '', className: styles.carry };
      })}

      <span className={styles.cell} />
      {row('a', (i) => ({ text: scene.a[i] }))}

      <span className={cn(styles.cell, styles.sign)}>{scene.sign}</span>
      {row('b', (i) => ({ text: scene.b[i] }))}

      <span className={styles.line} style={{ gridColumn: '1 / -1' }} />

      <span className={styles.cell} />
      {row('r', (i) => {
        const k = n - 1 - i;
        const open = k <= worked && scene.r[i] !== '';
        const unknown = open && i === lead;
        return { text: unknown ? '?' : open ? scene.r[i] : '', className: cn(styles.result, unknown && styles.unknown, open && stage === 'place' && k === firstCarry && styles.now) };
      })}
    </div>
  );
}
