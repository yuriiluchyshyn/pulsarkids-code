import { useT } from '@/core/translator';
import styles from './TimeBar.module.css';

interface Props {
  /** Remaining play-time, 0..100. */
  pct: number;
  /** Resting (cooldown): the bar is empty and dim. */
  resting: boolean;
}

/**
 * A wordless play-time clock: one thin glowing bar that shortens as the session burns down — never a number to
 * count (content rules). The fill moves by `transform` only.
 */
export function TimeBar({ pct, resting }: Props) {
  const t = useT();
  const left = resting ? 0 : Math.max(0, Math.min(100, pct));
  return (
    <div
      className={`${styles.track} ${resting ? styles.resting : ''}`}
      role="img"
      aria-label={resting ? t('time.rest') : t('time.left', { pct: Math.round(left) })}
    >
      <span className={styles.fill} style={{ transform: `scaleX(${left / 100})` }} />
    </div>
  );
}
