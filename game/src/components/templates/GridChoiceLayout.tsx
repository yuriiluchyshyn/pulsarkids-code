import { motion } from 'framer-motion';
import { useMemo, useRef, useState } from 'react';
import { blinkProps, useHintFocus } from '@/components/hints/HintStage';
import type { GridChoicePayload, HintTrim } from '@/core/game/templates/types';
import { cn } from '@/core/utils/cn';
import { CardFace, SHAKE, SHAKE_TRANSITION, Stimulus, type LayoutProps } from './parts';
import { useRuleLesson } from './RuleLesson';
import styles from './Templates.module.css';
import { CardRows } from './CardRows';

/**
 * UI_GRID_CHOICE — tap one card out of N (2 or 3 columns).
 * Helper (exclusion method, PRD §5): the grid narrows to the right answer and
 * one alternative, so the second look is a real choice, not a give-away —
 * unless the task brings a counting model (`payload.counting`), a picture
 * of its clues (`payload.clue`) or a ladder of hints (`payload.hints`): then
 * every answer stays, and the card a rung names blinks while it is said — unless the ladder says which rung
 * takes answers off (`hintsTrim`: half of the others, then all but the right one) or the game's config says how many
 * answers its last rung leaves (`answersLeft` ← `SubCategory.hintAnswersLeft`).
 * When the task has an unknown drawn in it (the «?» of a sum, the ❓ of a word
 * problem) and the answers are plain numbers, the right one flies into it.
 * A task that stands on a rule (`payload.lesson`: the order of operations,
 * brackets) teaches it the first time, and again when its trap is tapped.
 */
export function GridChoiceLayout({ task, payload, callbacks, hintActive, hintRung = -1, answersLeft }: LayoutProps<GridChoicePayload>) {
  const { options, correctId, cols } = payload;
  const lesson = useRuleLesson(task, callbacks);
  const [solved, setSolved] = useState(false);
  const [tried, setTried] = useState<string[]>([]);
  const [shake, setShake] = useState<string | null>(null);
  const root = useRef<HTMLDivElement>(null);
  // The right number on its way to the task's «?», then standing in it.
  const [flight, setFlight] = useState<{ text: string; from: DOMRect; to: DOMRect } | null>(null);
  const [landed, setLanded] = useState<string | undefined>(undefined);

  // The rungs opened so far that take answers off the board (`hintsTrim`): the strongest of them.
  const strength: Record<NonNullable<HintTrim>, number> = { half: 1, two: 2, answer: 3 };
  const trim =
    payload.hintsTrim?.slice(0, hintRung + 1).reduce<HintTrim>((most, t) => (t && (!most || strength[t] > strength[most]) ? t : most), null) ?? null;
  // The right one and `n − 1` others — those not tried yet first, so what stays is still a choice to make.
  const keep = (n: number): Set<string | undefined> => {
    const others = options.filter((o) => o.id !== correctId);
    const ordered = [...others.filter((o) => !tried.includes(o.id)), ...others.filter((o) => tried.includes(o.id))];
    return new Set([correctId, ...ordered.slice(0, Math.max(0, n - 1)).map((o) => o.id)]);
  };
  const lastRung = Boolean(payload.hints?.length) && hintRung >= (payload.hints?.length ?? 0) - 1;
  const kept = useMemo(() => {
    if (payload.hintsTrim) {
      if (!hintActive || !trim) return null;
      if (trim === 'answer') return new Set([correctId]);
      if (trim === 'two') return keep(2);
      // Half of the others go.
      return keep(1 + Math.floor((options.length - 1) / 2));
    }
    // The game's config says how many answers its last rung leaves (`SubCategory.hintAnswersLeft`); the rungs before keep all.
    if (payload.hints?.length) return hintActive && lastRung && answersLeft && answersLeft < options.length ? keep(answersLeft) : null;
    // A task with something to count or a clue picture keeps every answer: that is the help.
    if (!hintActive || payload.counting || payload.clue) return null;
    return keep(2);
  }, [hintActive, trim, lastRung, answersLeft]); // eslint-disable-line react-hooks/exhaustive-deps

  const choose = (id: string, button: HTMLElement) => {
    if (solved) return;
    if (id === correctId) {
      setSolved(true);
      const glyphs = options.find((o) => o.id === id)?.glyphs;
      const ask = root.current?.querySelector('[data-ask]');
      if (ask && glyphs && glyphs.every((g) => typeof g === 'string')) {
        setFlight({ text: glyphs.join(' '), from: button.getBoundingClientRect(), to: ask.getBoundingClientRect() });
      }
      callbacks.onSuccess();
      return;
    }
    setTried((t) => (t.includes(id) ? t : [...t, id]));
    setShake(id);
    callbacks.onMistake();
    lesson.onTrap(id);
  };

  return (
    <div className="stack" ref={root}>
      <Stimulus payload={payload} onSpeak={callbacks.speakPrompt} answer={landed} />
      {flight && !landed && (
        <motion.span
          className={styles.flying}
          aria-hidden
          initial={{ x: flight.from.left + flight.from.width / 2, y: flight.from.top + flight.from.height / 2, scale: 1.2 }}
          animate={{ x: flight.to.left + flight.to.width / 2, y: flight.to.top + flight.to.height / 2, scale: 0.8 }}
          transition={{ duration: 0.45, ease: 'easeInOut' }}
          onAnimationComplete={() => setLanded(flight.text)}
        >
          {flight.text}
        </motion.span>
      )}
      {/* The answers in even rows of `cols`, a short last row centred (`CardRows`). */}
      <CardRows count={options.length} cols={cols === 3 ? 3 : cols === 1 ? 1 : 2} gap={cols === 1 ? 8 : 10} className={cols === 3 ? styles.cols3 : cols === 1 ? styles.cols1 : styles.cols2}>
        {options.map((option) => (
          <Choice
            key={option.id}
            option={option}
            faded={kept !== null && !kept.has(option.id)}
            correct={solved && option.id === correctId}
            shaking={shake === option.id}
            onChoose={choose}
            onShaken={() => setShake(null)}
          />
        ))}
      </CardRows>
      {lesson.element}
    </div>
  );
}

/** One answer card. It blinks while a hint names it (`choice:<id>`). */
function Choice({ option, faded, correct, shaking, onChoose, onShaken }: { option: GridChoicePayload['options'][number]; faded: boolean; correct: boolean; shaking: boolean; onChoose: (id: string, button: HTMLElement) => void; onShaken: () => void }) {
  const lit = blinkProps(useHintFocus(`choice:${option.id}`));
  return (
    <motion.button
      type="button"
      className={cn(styles.choice, correct && styles.correct, faded && styles.faded, lit.className)}
      style={lit.style}
      onClick={(e) => onChoose(option.id, e.currentTarget)}
      disabled={faded}
      whileTap={{ scale: 0.94 }}
      animate={shaking ? SHAKE : correct ? { scale: [1, 1.12, 1] } : { x: 0 }}
      transition={SHAKE_TRANSITION}
      onAnimationComplete={() => shaking && onShaken()}
    >
      <CardFace card={option} />
    </motion.button>
  );
}
