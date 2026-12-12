import type { ReactNode } from 'react';
import { useT } from '@/core/translator';
import { cn } from '@/core/utils/cn';
import { SpeakerIcon } from '@/components/ui/SpeakerIcon';
import speaker from '@/styles/speaker.module.css';
import styles from './SayLine.module.css';

/**
 * One line of a help with its own little speaker: a tap on the speaker — or on the line itself — says that line
 * again, and the speaker blinks while it is being said (`saying`). Every help that shows its words is made of these;
 * there is no speaker for the help as a whole.
 */
export function SayLine({ saying, onSay, className, children }: { saying: boolean; onSay: () => void; className?: string; children: ReactNode }) {
  const t = useT();
  return (
    <button type="button" className={cn(styles.line, className)} onClick={onSay} aria-label={t('game.hint.again')}>
      <span className={cn(speaker.speakerDisc, styles.speaker, saying && styles.saying)}>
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
    <button type="button" className={cn(speaker.speakerDisc, styles.speaker, styles.alone, saying && styles.saying)} onClick={onSay} aria-label={t('game.hint.again')}>
      <SpeakerIcon />
    </button>
  );
}
