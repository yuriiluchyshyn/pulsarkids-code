import { motion } from 'framer-motion';
import type { ChainScene as Scene } from '@/core/game/hints/types';
import { cn } from '@/core/utils/cn';
import styles from './ChainScene.module.css';

/**
 * A line of sums done one after another, laid out as stepping stones: the first number, then for every step what is
 * done to it (an arrow with the sign and the number) and the stone it leads to. The stage a beat `show`s: `start`
 * (the first stone), `step1`, `step2` … (one more step laid on the line each). The last stone is a «?»: the child
 * finds it on the cards.
 */
export function ChainScene({ scene, show, round }: { scene: Scene; show?: string; round: number }) {
  const stage = show ?? 'start';
  const shown = stage.startsWith('step') ? Math.min(scene.steps.length, Number(stage.slice(4)) || 0) : 0;
  return (
    <div className={styles.line} aria-hidden>
      <motion.span key={`${round}-start`} className={styles.stone} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.25 }}>
        {scene.start}
      </motion.span>
      {scene.steps.slice(0, shown).map((step, i) => (
        <motion.span key={`${round}-${i}`} className={styles.step} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.3 }}>
          <span className={styles.arrow}>
            <span className={styles.sign}>
              {step.sign} {step.by}
            </span>
            <span className={styles.shaft} />
          </span>
          <span className={cn(styles.stone, step.to === '?' && styles.unknown)}>{step.to}</span>
        </motion.span>
      ))}
    </div>
  );
}
