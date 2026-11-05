import type { ChoiceStep, JournalAnswer } from '@/core/game/journal/types';
import { useSound } from '@/core/audio/useSound';
import { cn } from '@/core/utils/cn';
import { JournalPicture } from '../JournalPicture';
import styles from '../Journal.module.css';

interface Props {
  step: ChoiceStep;
  /** The same step in the voice's language: what a tapped card is called aloud. */
  twin: ChoiceStep;
  value: JournalAnswer | undefined;
  onChange: (value: JournalAnswer) => void;
  say: (text: string) => void;
}

/** Big picture cards to tap: one of them, or several (`multiple`; the `none` card stands alone). */
export function ChoiceStepView({ step, twin, value, onChange, say }: Props) {
  const { play } = useSound();
  const picked = Array.isArray(value) ? value : typeof value === 'string' ? [value] : [];

  const tap = (id: string) => {
    play('tap');
    const spoken = twin.options.find((o) => o.id === id);
    if (!step.multiple) {
      onChange(id);
      if (spoken) say(spoken.speak ?? spoken.label);
      return;
    }
    const on = picked.includes(id);
    // «Nothing falls» rules the others out, and any of them rules it out.
    const next = on ? picked.filter((p) => p !== id) : id === step.none ? [id] : [...picked.filter((p) => p !== step.none), id];
    onChange(next);
    if (!on && spoken) say(spoken.speak ?? spoken.label);
  };

  return (
    <div className={cn(styles.choices, step.options.length === 4 && styles.choicesFour)} role={step.multiple ? 'group' : 'radiogroup'}>
      {step.options.map((option) => {
        const on = picked.includes(option.id);
        return (
          <button
            key={option.id}
            type="button"
            role={step.multiple ? 'checkbox' : 'radio'}
            aria-checked={on}
            className={cn(styles.choice, on && styles.choiceOn, option.id === step.none && styles.choiceNone)}
            onClick={() => tap(option.id)}
          >
            <JournalPicture icon={option.icon} className={styles.choicePicture} />
            <span className={styles.choiceLabel}>{option.label}</span>
            {on && (
              <span className={styles.tick} aria-hidden>
                ✓
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
