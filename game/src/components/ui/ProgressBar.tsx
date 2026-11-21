import { motion } from 'framer-motion';
import styles from './ProgressBar.module.css';

interface ProgressBarProps {
  /** 0..1 */
  value: number;
  label?: string;
  /**
   * How the label is said when tapped (Tap-to-Read reads `data-read`): «Сходинка 3 / 140» is shown,
   * «Позаду 2 сходинки з 140» is heard. Every label made of numbers and signs needs one.
   */
  said?: string;
}

/** Animated, glossy progress bar used for goals and session progress. */
export function ProgressBar({ value, label, said }: ProgressBarProps) {
  const pct = Math.max(0, Math.min(1, value)) * 100;
  return (
    <div>
      <div
        className={styles.track}
        role="progressbar"
        aria-valuenow={Math.round(pct)}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <motion.div
          className={styles.fill}
          initial={false}
          // The fill is as wide as the track and slides in from the left: a
          // transform, never `width`, which would lay the page out every frame.
          animate={{ x: `${pct - 100}%` }}
          transition={{ type: 'spring', stiffness: 120, damping: 20 }}
        >
          <div className={styles.shine} />
        </motion.div>
      </div>
      {label && (
        <div className={styles.label} data-read={said}>
          {label}
        </div>
      )}
    </div>
  );
}
