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
 * takes answers off (`hintsTrim`: half of the others, then all but the right one).
 * When the task has an unknown drawn in it (the «?» of a sum, the ❓ of a word
 * problem) and the answers are plain numbers, the right one flies into it.
 * A task that stands on a rule (`payload.lesson`: the order of operations,
 * brackets) teaches it the first time, and again when its trap is tapped.
 */
export function GridChoiceLayout({ task, payload, callbacks, hintActive, hintRung = -1 }: LayoutProps<GridChoicePayload>) {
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
  const kept = useMemo(() => {
    if (payload.hintsTrim) {
      if (!hintActive || !trim) return null;
      if (trim === 'answer') return new Set([correctId]);
      if (trim === 'two') {
        // The right one and one other — one not tried yet, so the choice is still a real one.
        const other = options.find((o) => o.id !== correctId && !tried.includes(o.id)) ?? options.find((o) => o.id !== correctId);
        return new Set([correctId, other?.id]);
      }
      // Half of the others go — the ones already tried first, so what stays is still a choice to make.
      const others = options.filter((o) => o.id !== correctId);
      const ordered = [...others.filter((o) => !tried.includes(o.id)), ...others.filter((o) => tried.includes(o.id))];
      return new Set([correctId, ...ordered.slice(0, Math.floor(others.length / 2)).map((o) => o.id)]);
    }
    // A task with something to count, a clue picture or a ladder of hints keeps every answer: that is the help.
    if (!hintActive || payload.counting || payload.clue || payload.hints?.length) return null;
    const other = options.find((o) => o.id !== correctId && !tried.includes(o.id)) ?? options.find((o) => o.id !== correctId);
    return new Set([correctId, other?.id]);
  }, [hintActive, trim]); // eslint-disable-line react-hooks/exhaustive-deps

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
