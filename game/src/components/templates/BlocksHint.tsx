import { useT } from '@/core/translator';
import styles from './BlocksHint.module.css';

interface BlocksHintProps {
  /** How many equal rows. */
  rows: number;
  /** How much each row holds, laid out as hundreds, tens and ones. */
  each: number;
  /** Say «N rows · M in each» above (a product, where both are in the sum); a share keeps what is in a row to find. */
  caption?: boolean;
}

/** The blocks a number is laid out with: a square for a hundred, a bar for a ten, a cube for a one. */
function Blocks({ n }: { n: number }) {
  const [h, t, o] = [Math.floor(n / 100), Math.floor((n % 100) / 10), n % 10];
  return (
    <>
      {Array.from({ length: h }, (_, i) => <span key={`h${i}`} className={styles.hundred} />)}
      {Array.from({ length: t }, (_, i) => <span key={`t${i}`} className={styles.ten} />)}
      {Array.from({ length: o }, (_, i) => <span key={`o${i}`} className={styles.one} />)}
    </>
  );
}

/**
 * Equal rows of base-ten blocks — for products and shares too big for dots (`23 × 4`, `96 ÷ 4`, `24 ÷ 12`): every row
 * is the same number as hundreds (squares), tens (bars) and ones (cubes), so a big number still fits on a phone and is
 * counted place by place. A legend names the three shapes. No total is shown: counting it up is the point.
 */
export function BlocksHint({ rows, each, caption }: BlocksHintProps) {
  const t = useT();
  return (
    <div>
      {caption && (
        <p className={styles.caption} data-read={t('tpl.rowsSaid', { count: rows, cols: each })}>
          {t('tpl.rows', { count: rows, cols: each })}
        </p>
      )}
      <div className={styles.grid} aria-hidden>
        {Array.from({ length: rows }, (_, r) => (
          <div className={styles.row} key={r}>
            <Blocks n={each} />
          </div>
        ))}
      </div>
      <p className={styles.legend}>
        <span className={styles.hundred} aria-hidden /> {t('tpl.blocks.hundred')} · <span className={styles.ten} aria-hidden /> {t('tpl.blocks.ten')} ·{' '}
        <span className={styles.one} aria-hidden /> {t('tpl.blocks.one')}
      </p>
    </div>
  );
}
