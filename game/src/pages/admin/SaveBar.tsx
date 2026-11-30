import { Spinner } from '@/components/ui/Spinner';
import { AdminIcon } from './AdminIcon';
import styles from './Admin.module.css';

/** Floats over the page's lower right corner while something is not saved yet: how much, back, and save. */
export function SaveBar({ count, busy, label = 'Зберегти зміни', onSave, onCancel }: { count?: number; busy?: boolean; label?: string; onSave: () => void; onCancel: () => void }) {
  return (
    <div className={styles.saveBar} role="region" aria-label="Незбережені зміни">
      {count !== undefined && <span className={styles.saveCount}>Змінено: {count}</span>}
      <button type="button" className={styles.btn} disabled={busy} onClick={onCancel}>
        Скасувати
      </button>
      <button type="button" className={styles.btnPrimary} disabled={busy} onClick={onSave}>
        {busy ? <Spinner /> : <AdminIcon id="save" />} {label}
      </button>
    </div>
  );
}
