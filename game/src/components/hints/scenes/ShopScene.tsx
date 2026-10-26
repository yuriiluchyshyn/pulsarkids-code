import { motion } from 'framer-motion';
import type { ShopScene as Scene } from '@/core/game/hints/types';
import styles from './ShopScene.module.css';

const IN = { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.3 } } as const;

/**
 * The shop's help, its parts brought out as the rungs open (`show`): the basket's prices in one line (`row`), the note
 * paid as a bar with the price coloured in and the change left dashed (`note`), and the count from the price up to
 * the note in hops along a number line, the coins of each hop under it (`hops`). What came out with an earlier rung
 * stays.
 */
export function ShopScene({ scene, show, round }: { scene: Scene; show?: string; round: number }) {
  const stages = ['row', 'note', 'hops'];
  const upTo = stages.indexOf(show ?? '');
  const shown = (part: string) => upTo >= 0 && stages.indexOf(part) <= upTo;
  return (
    <div className={styles.scene} aria-hidden>
      {scene.row && shown('row') && (
        <motion.div key={`${round}-row`} className={styles.row} {...IN}>
          {scene.row.map((p, i) => (
            <span key={i} className={styles.term}>
              {i > 0 && <span className={styles.sign}>+</span>}
              <span className={styles.chip}>
                <span className="emoji">{p.emoji}</span>
                {p.text}
              </span>
            </span>
          ))}
          <span className={styles.sign}>=</span>
          <span className={styles.unknown}>?</span>
        </motion.div>
      )}
      {scene.note && shown('note') && (
        <motion.div key={`${round}-note`} className={styles.note} {...IN}>
          <div className={styles.bar}>
            <span className={styles.paidPart} style={{ transform: `scaleX(${scene.note.share})` }} />
            <span className={styles.priceText} style={{ width: `${scene.note.share * 100}%` }}>
              {scene.note.price}
            </span>
            <span className={styles.changeText} style={{ left: `${scene.note.share * 100}%` }}>
              ?
            </span>
          </div>
          <span className={styles.total}>{scene.note.paid}</span>
        </motion.div>
      )}
      {scene.hops && shown('hops') && (
        <motion.div key={`${round}-hops`} className={styles.hops} {...IN}>
          <span className={styles.stop}>{scene.hops.from}</span>
          {scene.hops.steps.map((h, i) => (
            <motion.span key={i} className={styles.hop} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.3, delay: 0.35 * (i + 1) }}>
              <span className={styles.arc}>
                <span className={styles.by}>{h.by}</span>
                {h.coins && <span className={styles.coins}>{h.coins.join(' ')}</span>}
              </span>
              <span className={styles.stop}>{h.to}</span>
            </motion.span>
          ))}
        </motion.div>
      )}
    </div>
  );
}
