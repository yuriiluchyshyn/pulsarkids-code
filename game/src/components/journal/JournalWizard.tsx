import { useEffect, useMemo, useState } from 'react';
import type { ClockAnswer, JournalAnswer, JournalGame, JournalStep } from '@/core/game/journal/types';
import type { LangCode } from '@/core/language';
import { useT } from '@/core/translator';
import { voice } from '@/core/audio/voice';
import { Button } from '@/components/ui/Button';
import { cn } from '@/core/utils/cn';
import { ChoiceStepView } from './steps/ChoiceStepView';
import { ClockStepView } from './steps/ClockStepView';
import { NumberStepView } from './steps/NumberStepView';
import styles from './Journal.module.css';

interface Props {
  game: JournalGame;
  /** The language on the screen, and the one the voice speaks. */
  shown: LangCode;
  said: LangCode;
  /** What was noted before (today's entry, opened again to change it). */
  initial?: Record<string, JournalAnswer>;
  onCancel: () => void;
  onDone: (answers: Record<string, JournalAnswer>) => void;
}

/** What a step holds before the child touches it: a number starts at its `initial`, the rest at nothing. */
const preset = (step: JournalStep): JournalAnswer | undefined => (step.kind === 'number' ? step.initial : undefined);

const isAnswered = (value: JournalAnswer | undefined): boolean => value !== undefined && (!Array.isArray(value) || value.length > 0);

/**
 * An entry, a step at a time: the question (read aloud), its board, and «Далі». The steps
 * come from the game and may change with what was answered before them.
 */
export function JournalWizard({ game, shown, said, initial, onCancel, onDone }: Props) {
  const t = useT();
  const [draft, setDraft] = useState<Record<string, JournalAnswer>>(initial ?? {});
  const [at, setAt] = useState(0);
  // One moment for the whole entry: the Sun's times do not move while the child answers.
  const now = useMemo(() => new Date(), []);
  const steps = game.steps(shown, draft, now);
  const twins = said === shown ? steps : game.steps(said, draft, now);
  const step = steps[Math.min(at, steps.length - 1)];
  const twin = twins.find((s) => s.id === step.id) ?? step;
  const value = draft[step.id] ?? preset(step);
  const last = at >= steps.length - 1;
  const say = (text: string) => voice.say(text, 'selections', said);

  // Each question is read as it comes, on a screen that starts at its top.
  useEffect(() => {
    window.scrollTo({ top: 0 });
    voice.say(twin.speak ?? twin.ask, 'taskPrompt', said);
  }, [at]); // eslint-disable-line react-hooks/exhaustive-deps

  const answer = (next: JournalAnswer) => setDraft((d) => ({ ...d, [step.id]: next }));

  const next = () => {
    if (!isAnswered(value)) return;
    if (!last) {
      setAt(at + 1);
      return;
    }
    const answers: Record<string, JournalAnswer> = {};
    for (const s of steps) {
      const v = draft[s.id] ?? preset(s);
      if (v !== undefined) answers[s.id] = v;
    }
    onDone(answers);
  };

  return (
    <>
      {/* The steps, under the game's name — outside the card, so the card keeps its room for the board. */}
      <div className={styles.dots} role="img" aria-label={t('journal.stepOf', { n: at + 1, total: steps.length })}>
        {steps.map((s, i) => (
          <span key={s.id} className={cn(styles.dot, i < at && styles.dotDone, i === at && styles.dotNow)} />
        ))}
      </div>
    <section className={styles.wizard}>
      <div className={styles.askRow}>
        {/* A question is text: no 🔊, a tap on it reads it (Tap-to-Read), in the voice's words. */}
        <h2 className={styles.ask} data-read={twin.speak ?? twin.ask} data-read-lang={said}>
          {step.ask}
        </h2>
      </div>
      {step.note && <p className={styles.note}>{step.note}</p>}

      <div className={styles.board} key={step.id}>
        {step.kind === 'choice' && twin.kind === 'choice' && <ChoiceStepView step={step} twin={twin} value={value} onChange={answer} say={say} />}
        {step.kind === 'number' && <NumberStepView step={step} value={typeof value === 'number' ? value : step.initial} onChange={answer} lang={shown} />}
        {step.kind === 'clock' && <ClockStepView step={step} value={value as ClockAnswer | undefined} onChange={answer} lang={shown} />}
      </div>

      <div className={styles.wizardNav}>
        <Button variant="ghost" icon="←" onClick={() => (at === 0 ? onCancel() : setAt(at - 1))}>
          {at === 0 ? t('journal.cancel') : t('journal.back')}
        </Button>
        <Button icon={last ? '✓' : '→'} onClick={next} disabled={!isAnswered(value)}>
          {last ? t('journal.finish') : t('journal.next')}
        </Button>
      </div>
    </section>
    </>
  );
}
