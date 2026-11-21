import { motion } from 'framer-motion';
import { BackIcon } from './BackIcon';
import { cn } from '@/core/utils/cn';
import styles from './BackButton.module.css';

/**
 * **The one «back» of the child's screens** — a round button with the drawn arrow (`BackIcon`): the header of a page
 * («Мій світ», the vault, sound) and the game's header alike (the owner, 2026-11-21: the game had a 🏠 instead).
 * A new screen that leads back uses this, never an emoji or a button of its own.
 */
export function BackButton({ onClick, label, className, tip }: { onClick: () => void; label: string; className?: string; tip?: string }) {
  return (
    <motion.button type="button" className={cn(styles.back, className)} whileTap={{ scale: 0.9 }} onClick={onClick} aria-label={label} data-tip={tip}>
      <BackIcon />
    </motion.button>
  );
}
