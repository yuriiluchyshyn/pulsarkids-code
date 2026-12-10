import type { FeatureIconId } from '@pulsar/ui/feature-icons';
import { useSound } from '@/core/audio/useSound';
import { cn } from '@/core/utils/cn';
import { FeatureIcon } from './FeatureIcon';
import styles from './CabinetButton.module.css';

/**
 * The buttons of the parents' pages — two kinds, alike in everything but the icon and the words: `act` (outlined) does
 * something with its section, `open` (filled) opens a window or a page of settings. They stand at the right of their
 * section (`styles.actions`). The buttons of the plan and of paying are the paywall's own.
 */
export function CabinetButton({ kind = 'act', icon, children, disabled, glow, block = false, onClick }: {
  /** `main` — the one big action of a card (the child's «Відкрити гру»): the accent, taller. */
  kind?: 'act' | 'open' | 'main';
  /** As wide as its card. */
  block?: boolean;
  /** Breathes with a soft light: the one thing to press next (a child just made → «Відкрити гру»). */
  glow?: boolean;
  icon: FeatureIconId;
  children: string;
  disabled?: boolean;
  onClick: () => void;
}) {
  const { play } = useSound();
  return (
    <button
      type="button"
      disabled={disabled}
      className={cn(styles.button, styles[kind], block && styles.block, glow && styles.glow)}
      onClick={() => {
        play('tap');
        onClick();
      }}
    >
      <FeatureIcon id={icon} className={styles.icon} />
      {children}
    </button>
  );
}
