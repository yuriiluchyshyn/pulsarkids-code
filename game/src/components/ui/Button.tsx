import { motion } from 'framer-motion';
import { useContext, type ReactNode } from 'react';
import { ChildSheet } from './sheetContext';
import { cn } from '@/core/utils/cn';
import { useSound } from '@/core/audio/useSound';
import { useChildScreen } from '@/core/app/childScreen';
import { SpeakButton } from '@/components/templates/SpeakButton';
import { Spinner } from './Spinner';
import styles from './Button.module.css';

/** `gold` — the one main action of a child's window (`DialogHero`): the same yellow button in every window. */
type Variant = 'primary' | 'accent' | 'ghost' | 'gold';

interface ButtonProps {
  children: ReactNode;
  onClick?: () => void;
  variant?: Variant;
  /** `sm` — the grown-ups' pages, used with a mouse too: a lower, quieter button. */
  size?: 'sm' | 'md' | 'lg';
  block?: boolean;
  /** An emoji, or a drawn icon (`ParentsIcon`, …). */
  icon?: ReactNode;
  /** Suppress the default tap sound (e.g. when the handler plays its own). */
  silent?: boolean;
  /** Non-interactive, dimmed state (e.g. a locked "play on" during cooldown). */
  disabled?: boolean;
  ariaLabel?: string;
  type?: 'button' | 'submit';
  /**
   * The words its 🔊 reads (TTS standard, spec v2.0 §2: an action with visible text has a speaker beside it — a tap
   * on 🔊 reads, a tap on the button only acts). By default its own text, on a child's screen; `false` — no speaker.
   */
  speak?: string | false;
  /** The server is answering this press: a spinner turns in the button (in place of its icon) and it takes no taps. */
  loading?: boolean;
}

/**
 * Primary tactile button: large touch target, bouncy press feedback, and a
 * built-in tap sound. On a child's screen a button with text carries a small
 * 🔊 (`SpeakButton`: hidden when the parent turned the speakers or the voice off)
 * — the speaker reads, the button acts; never both.
 */
export function Button({
  children,
  onClick,
  variant = 'primary',
  size = 'md',
  block = false,
  icon,
  silent = false,
  disabled = false,
  ariaLabel,
  type = 'button',
  speak,
  loading = false,
}: ButtonProps) {
  const { play } = useSound();
  // In a child's window the main button is always the same yellow one.
  const inSheet = useContext(ChildSheet);
  const look: Variant = variant === 'primary' && inSheet ? 'gold' : variant;
  const childScreen = useChildScreen();
  const said = speak === false || !childScreen ? null : (speak ?? (typeof children === 'string' ? children : null));

  const off = disabled || loading;
  const handleClick = () => {
    if (off) return;
    if (!silent) play('tap');
    onClick?.();
  };

  return (
    <motion.button
      type={type}
      aria-label={ariaLabel}
      aria-disabled={off}
      aria-busy={loading || undefined}
      disabled={off}
      className={cn(
        styles.btn,
        styles[look],
        size === 'lg' && styles.lg,
        size === 'sm' && styles.sm,
        block && styles.block,
        disabled && !loading && styles.disabled,
      )}
      whileTap={off ? undefined : { scale: 0.93 }}
      whileHover={off ? undefined : { y: -2 }}
      transition={{ type: 'spring', stiffness: 500, damping: 24 }}
      onClick={handleClick}
    >
      {loading && <Spinner />}
      {icon && !loading && (
        <span className={cn(styles.icon, typeof icon === 'string' && 'emoji')} aria-hidden>
          {icon}
        </span>
      )}
      {children}
      {said && !off && <SpeakButton text={said} className={styles.speaker} />}
    </motion.button>
  );
}
