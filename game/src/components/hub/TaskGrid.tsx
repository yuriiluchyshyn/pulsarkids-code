import { useT } from '@/core/translator';
import { AnimatePresence } from 'framer-motion';
import { FeatureIcon } from '@/components/ui/FeatureIcon';
import { TaskCard } from './TaskCard';
import type { CatalogEntry } from './catalog';
import styles from './TaskGrid.module.css';
import cardStyles from './TaskCard.module.css';

interface TaskGridProps {
  entries: CatalogEntry[];
  onStart: (entry: CatalogEntry) => void;
}

/** Always at least this many cards: the panel under the orbit keeps one height whichever planet is in front. */
const MIN_CARDS = 3;

/**
 * Responsive, animated grid of task cards (mobile-first vertical → multi-col). A planet with fewer than three
 * adventures gets «Скоро буде» cards up to three.
 */
export function TaskGrid({ entries, onStart }: TaskGridProps) {
  const t = useT();
  const fillers = Math.max(0, MIN_CARDS - entries.length);
  return (
    <div className={styles.grid} data-tip="cards">
      <AnimatePresence mode="popLayout">
        {entries.map((entry) => (
          <TaskCard
            key={`${entry.module.id}:${entry.sub.id}`}
            entry={entry}
            onStart={onStart}
          />
        ))}
      </AnimatePresence>
      {Array.from({ length: fillers }, (_, i) => (
        <div key={`soon-${i}`} className={`${cardStyles.card} ${styles.soon}`} aria-label={t('hub.soonCard')}>
          <h3 className={cardStyles.title}>{t('hub.soonCard')}</h3>
          <span className={cardStyles.picture} aria-hidden>
            <FeatureIcon id="hourglass" className={styles.soonIcon} />
          </span>
        </div>
      ))}
    </div>
  );
}
