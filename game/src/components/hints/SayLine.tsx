import type { ReactNode } from 'react';
import { useT } from '@/core/translator';
import { cn } from '@/core/utils/cn';
import styles from './SayLine.module.css';

/** A little speaker — drawn, not an emoji, so it looks the same on every phone. */
export function SpeakerIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M4 9.2h3.4L12.6 5v14l-5.2-4.2H4z" fill="currentColor" />
      <path d="M15.6 9a4.2 4.2 0 0 1 0 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M18.2 6.4a8 8 0 0 1 0 11.2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

/**
 * One line of a help with its own little speaker: a tap on the speaker — or on the line itself — says that line
 * again, and the speaker blinks while it is being said (`saying`). Every help that shows its words is made of these;
 * there is no speaker for the help as a whole.
 */
export function SayLine({ saying, onSay, className, children }: { saying: boolean; onSay: () => void; className?: string; children: ReactNode }) {
  const t = useT();
  return (
    <button type="button" className={cn(styles.line, className)} onClick={onSay} aria-label={t('game.hint.again')}>
      <span className={cn(styles.speaker, saying && styles.saying)}>
        <SpeakerIcon />
      </span>
      <span className={styles.text}>{children}</span>
    </button>
  );
}

/** The little speaker alone — for a help that is said but shows no words of its own (a picture to count on). */
export function SayButton({ saying = false, onSay }: { saying?: boolean; onSay: () => void }) {
  const t = useT();
  return (
    <button type="button" className={cn(styles.speaker, styles.alone, saying && styles.saying)} onClick={onSay} aria-label={t('game.hint.again')}>
      <SpeakerIcon />
    </button>
  );
}
