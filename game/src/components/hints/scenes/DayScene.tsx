import { motion } from 'framer-motion';
import type { CSSProperties } from 'react';
import type { DayScene as DaySceneSpec } from '@/core/game/hints/types';
import { useT } from '@/core/translator';
import styles from './DayScene.module.css';

/** The parts of the day as the strip draws them: where each begins and ends, its picture. */
const PARTS = [
  { id: 'night', from: 0, to: 5, emoji: '🌌' },
  { id: 'morning', from: 5, to: 12, emoji: '🌅' },
  { id: 'day', from: 12, to: 17, emoji: '☀️' },
  { id: 'evening', from: 17, to: 24, emoji: '🌙' },
] as const;

/**
 * The strip of a whole day (TRS «Котра година?» §4.3, stage 4): night, morning, day and evening from 0 to 24,
 * the hours 0, 6, 12, 18, 24 under it, and a mark sliding to the hour of the task — so «17:00» is seen to fall
 * in the evening, five hours after noon.
 */
export function DayScene({ scene }: { scene: DaySceneSpec }) {
  const t = useT();
  const share = (h: number) => `${(h / 24) * 100}%`;
  return (
    <div className={styles.scene} role="img" aria-label={t('tpl.day.label')}>
      <div className={styles.strip}>
        {PARTS.map((p) => (
          <span key={p.id} className={styles.part} data-part={p.id} style={{ left: share(p.from), width: share(p.to - p.from) } as CSSProperties}>
            <span className="emoji" aria-hidden>
              {p.emoji}
            </span>
            <small>{t(`tpl.day.${p.id}`)}</small>
          </span>
        ))}
        {/* A layer as wide as the strip slides by its own width's share, so the needle moves by `transform` alone. */}
        <motion.span className={styles.track} initial={{ x: '0%' }} animate={{ x: share(scene.hour24 + 0.5) }} transition={{ duration: 1.2, ease: 'easeInOut' }} aria-hidden>
          <span className={styles.mark} />
        </motion.span>
      </div>
      <div className={styles.hours}>
        {[0, 6, 12, 18, 24].map((h) => (
          <span key={h} style={{ left: share(h) }}>
            {h}
          </span>
        ))}
      </div>
    </div>
  );
}
