import { motion } from 'framer-motion';
import type { SignsScene as Scene } from '@/core/game/hints/types';
import { cn } from '@/core/utils/cn';
import styles from './SignsScene.module.css';

/**
 * The signs of a product or of a share. The numbers stand without their minuses, and every negative one wears a
 * round minus badge. The stage a beat `show`s: `numbers` (the numbers and their badges), `rule` (the badges are
 * paired: two minuses make a plus, one minus stays a minus), `sign` (the sign of the answer, named — not the number).
 */
export function SignsScene({ scene, show, round }: { scene: Scene; show?: string; round: number }) {
  const stage = show ?? 'numbers';
  const minuses = Number(scene.aNegative) + Number(scene.bNegative);
  const negative = minuses === 1;
  const paired = stage === 'rule' || stage === 'sign';
  return (
    <div className={styles.scene} aria-hidden>
      <div className={styles.row}>
        <span className={styles.tile}>
          {scene.aNegative && <span className={cn(styles.badge, styles.minus)}>−</span>}
          {scene.a}
        </span>
        <span className={styles.operation}>{scene.sign}</span>
        <span className={styles.tile}>
          {scene.bNegative && <span className={cn(styles.badge, styles.minus)}>−</span>}
          {scene.b}
        </span>
      </div>
      {paired && (
        <motion.div key={`${round}-rule`} className={styles.row} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
          {[scene.aNegative, scene.bNegative].map((isMinus, i) => (
            <span key={i} className={cn(styles.badge, isMinus ? styles.minus : styles.plus)}>
              {isMinus ? '−' : '+'}
            </span>
          ))}
          <span className={styles.operation}>=</span>
          <span className={cn(styles.badge, styles.result, stage === 'sign' ? (negative ? styles.minus : styles.plus) : styles.unknown)}>{stage === 'sign' ? (negative ? '−' : '+') : '?'}</span>
        </motion.div>
      )}
    </div>
  );
}
