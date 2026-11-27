import { useOwnLoader } from '@/core/app/busy';
import styles from './Spinner.module.css';

/**
 * A small ring that turns inside the button that was pressed, while the server answers it. It says to the veil of `core/app/busy.ts` that this wait
 * shows its own loader: the window is still blocked, but neither dimmed nor covered by a second loader.
 */
export function Spinner({ label }: { label?: string }) {
  useOwnLoader(true);
  return <span className={styles.spinner} role="status" aria-label={label} />;
}
