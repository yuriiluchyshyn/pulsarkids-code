import { useT } from '@/core/translator';
import { CountDot, useCountTaps } from './CountDots';
import styles from './GroupsHint.module.css';

interface GroupsHintProps {
  /** Number of equal groups (the first factor). */
  rows: number;
  /** Items per group (the second factor). */
  cols: number;
}

/**
 * Array/groups model for multiplication (PRD §5). The structure is labelled
 * ("{rows} рядків · по {cols}") so the child sees it visually, but every dot is
 * tapped individually (`CountDot`) — no auto-fill, no displayed total — so the
 * child counts for themselves.
 */
export function GroupsHint({ rows, cols }: GroupsHintProps) {
  const t = useT();
  const { lit, tap } = useCountTaps(rows * cols);

  return (
    <div>
      <p className={styles.caption} data-read={t('tpl.rowsSaid', { count: rows, cols })}>
        {t('tpl.rows', { count: rows, cols })}
      </p>

      <div className={styles.grid}>
        {Array.from({ length: rows }, (_, r) => (
          <div className={styles.row} key={r}>
            {Array.from({ length: cols }, (_, c) => {
              const index = r * cols + c;
              return <CountDot key={index} on={lit.has(index)} onTap={() => tap(index)} />;
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
