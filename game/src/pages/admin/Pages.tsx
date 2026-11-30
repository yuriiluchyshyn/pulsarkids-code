import styles from './Admin.module.css';
import mail from './Mail.module.css';

/** The pages of a list: which one is shown, of how many, and the way to the others. */
export function Pages({ page, pageSize, total, onPage }: { page: number; pageSize: number; total: number; onPage: (page: number) => void }) {
  const last = Math.max(1, Math.ceil(total / pageSize));
  return (
    <div className={mail.pages}>
      <span className={styles.meta}>
        {total === 0 ? '0' : `${(page - 1) * pageSize + 1}–${Math.min(page * pageSize, total)}`} із {total} усього
      </span>
      <div>
        <button type="button" className={styles.btn} disabled={page <= 1} onClick={() => onPage(page - 1)}>
          Назад
        </button>
        <span className={styles.meta}>
          сторінка {page} з {last}
        </span>
        <button type="button" className={styles.btn} disabled={page >= last} onClick={() => onPage(page + 1)}>
          Далі
        </button>
      </div>
    </div>
  );
}
