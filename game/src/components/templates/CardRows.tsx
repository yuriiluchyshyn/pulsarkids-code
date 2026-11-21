import type { CSSProperties, HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/core/utils/cn';
import { rowColumns } from '@/core/utils/rows';
import styles from './CardRows.module.css';

/**
 * **Every row of cards on a board is this** — answers, places to drop on, bins, a tray of pieces or of cards for a
 * line. Up to `max` cards (three) stand in one row, more are dealt into even rows (`rowColumns`: 4 → 2 + 2,
 * 5 → 3 + 2), and a short last row is centred, never left on the left (the owner, 2026-11-21: «це має стосуватись
 * будь-якої гри — у модулі, в якому вставляються завдання»). `count` is ALL the cards of the task, so a row keeps
 * its size while cards leave it; `cols` fixes the number to a row (a 3 × 3 board of nine answers).
 */
export function CardRows({
  count,
  cols,
  max = 3,
  gap = 10,
  className,
  style,
  children,
  ...rest
}: { count: number; cols?: number; max?: number; gap?: number; children: ReactNode } & HTMLAttributes<HTMLDivElement>) {
  const n = cols ?? rowColumns(count, max);
  return (
    <div className={cn(styles.rows, className)} style={{ '--cols': n, '--gap': `${gap}px`, ...style } as CSSProperties} {...rest}>
      {children}
    </div>
  );
}
