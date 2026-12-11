import { motion } from 'framer-motion';
import { gameFile } from '@/core/app/portal';
import { cn } from '@/core/utils/cn';
import styles from './BackButton.module.css';

/**
 * **The one «back» of the child's screens** — the drawn glossy button (`public/icons/back.webp`): the header of a page
 * («Мій світ», the vault, sound) and the game's header alike.
 * A new screen that leads back uses this, never an emoji or a button of its own.
 */
export function BackButton({ onClick, label, className, tip }: { onClick: () => void; label: string; className?: string; tip?: string }) {
  return (
    <motion.button type="button" className={cn(styles.back, className)} whileTap={{ scale: 0.9 }} onClick={onClick} aria-label={label} data-tip={tip}>
      <img className={styles.art} src={gameFile('icons/back.webp')} alt="" aria-hidden draggable={false} />
    </motion.button>
  );
}
