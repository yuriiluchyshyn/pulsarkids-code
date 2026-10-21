import { motion } from 'framer-motion';
import type { RowsScene as Scene } from '@/core/game/hints/types';
import { cn } from '@/core/utils/cn';
import styles from './RowsScene.module.css';

/**
 * A sum worked out line under line: zeros set aside and put back, a number cut into its places, a point moved. The
 * stage a beat `show`s is `row1`, `row2` … — each lays one more line under the others; the lines before it stay,
 * a little dimmer, so the eye follows the newest.
 */
export function RowsScene({ scene, show, round }: { scene: Scene; show?: string; round: number }) {
  const shown = Math.min(scene.rows.length, Number((show ?? 'row1').slice(3)) || 1);
  return (
    <div className={styles.rows} aria-hidden>
      {scene.rows.slice(0, shown).map((row, r) => (
        <motion.div key={`${round}-${r}`} className={cn(styles.row, r < shown - 1 && styles.past)} initial={{ opacity: 0, y: -8 }} animate={{ opacity: r < shown - 1 ? 0.55 : 1, y: 0 }} transition={{ duration: 0.3 }}>
          {row.map((piece, i) => (
            <span key={i} className={cn(styles.piece, piece.glue && styles.glue, piece.tone && styles[piece.tone])}>
              {piece.fraction ? (
                <span className={styles.fraction}>
                  <span>{piece.fraction.top}</span>
                  <span>{piece.fraction.bottom}</span>
                </span>
              ) : (
                piece.text
              )}
            </span>
          ))}
        </motion.div>
      ))}
    </div>
  );
}
