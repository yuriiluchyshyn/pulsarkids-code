import { ArtIcon } from '@/components/art/ArtIcon';
import { motion } from 'framer-motion';
import { useMemo, useState } from 'react';
import { useT } from '@/core/translator';
import { useSound } from '@/core/audio/useSound';
import type { MysteryCasePayload, MysteryClue } from '@/core/game/templates/types';
import { cn } from '@/core/utils/cn';
import { CardFace, SHAKE, SHAKE_TRANSITION, type LayoutProps } from './parts';
import { CardRows } from './CardRows';
import styles from './Templates.module.css';
import own from './MysteryCase.module.css';

/** The rungs opened so far, from the task's `boards`: which clues glow, whether the sealed one opens, how many answers stay. */
function helpOf(boards: readonly string[], hintActive: boolean, hintRung: number, answersLeft: number | undefined, rungs: number) {
  const opened = hintActive ? boards.slice(0, hintRung + 1) : [];
  const lit = new Set<string>();
  let narrow: number | undefined;
  for (const b of opened) {
    if (b.startsWith('pulse:')) for (const id of b.slice(6).split(',')) lit.add(id.trim());
    else if (b.startsWith('narrow:')) narrow = Number(b.slice(7)) || undefined;
  }
  // A ladder that names no narrowing leaves the game's `hintAnswersLeft` on its last rung.
  if (narrow === undefined && hintActive && rungs > 0 && hintRung >= rungs - 1 && answersLeft) narrow = answersLeft;
  return { lit, narrow, unseal: opened.length > 0 };
}

/**
 * UI_MYSTERY_CASE — «Детективна валіза / Лабораторія відкриття». Three clues lie in an open case (a traveller's
 * suitcase, warm, or a laboratory table, indigo) in one row; each has a speaker that reads its name and answers
 * nothing. On the harder steps the third clue comes sealed in an envelope: a tap opens it, and so does the first
 * hint. Below, nine answers, three by three; the right one answers. The ladder lights the clues rung by rung and
 * its last rung leaves four answers: the right one and three not tapped yet.
 */
export function MysteryCaseLayout({ payload, callbacks, hintActive, hintRung = -1, answersLeft }: LayoutProps<MysteryCasePayload>) {
  const t = useT();
  const { playCode } = useSound();
  const { options, correctId } = payload;
  const [solved, setSolved] = useState(false);
  const [tried, setTried] = useState<string[]>([]);
  const [shake, setShake] = useState<string | null>(null);
  const [opened, setOpened] = useState<string[]>([]);
  const help = helpOf(payload.boards, hintActive, hintRung, answersLeft, payload.hints?.length ?? payload.boards.length);

  const kept = useMemo(() => {
    if (!help.narrow || help.narrow >= options.length) return null;
    const others = options.filter((o) => o.id !== correctId);
    const ordered = [...others.filter((o) => !tried.includes(o.id)), ...others.filter((o) => tried.includes(o.id))];
    return new Set([correctId, ...ordered.slice(0, help.narrow - 1).map((o) => o.id)]);
  }, [help.narrow, options, correctId]); // eslint-disable-line react-hooks/exhaustive-deps

  const choose = (id: string) => {
    if (solved) return;
    if (id === correctId) {
      setSolved(true);
      callbacks.onSuccess();
      return;
    }
    setTried((x) => (x.includes(id) ? x : [...x, id]));
    setShake(id);
    callbacks.onMistake({ chosen: options.find((o) => o.id === id)?.label });
  };

  const isSealed = (clue: MysteryClue) => Boolean(clue.sealed) && !help.unseal && !opened.includes(clue.id);
  const open = (clue: MysteryClue) => {
    if (!isSealed(clue)) return;
    playCode('SND_TTS_CLICK');
    setOpened((x) => [...x, clue.id]);
  };

  return (
    <div className="stack">
      <div className={cn(own.case, payload.caseTheme === 'lab' ? own.lab : own.suitcase)} role="group" aria-label={t('tpl.mysteryCase')}>
        <CardRows count={payload.clues.length} cols={3} gap={8}>
          {payload.clues.map((clue) =>
            isSealed(clue) ? (
              <button key={clue.id} type="button" className={cn(own.clue, own.sealed)} data-clue={clue.id} data-sealed="true" onClick={() => open(clue)} aria-label={t('tpl.sealedClue')}>
                <span className="emoji" aria-hidden>
                  <ArtIcon id="envelope" />
                </span>
                <span className={own.question} aria-hidden>
                  ?
                </span>
              </button>
            ) : (
              <motion.div
                key={clue.id}
                className={cn(own.clue, help.lit.has(clue.id) && 'hint-blink')}
                data-clue={clue.id}
                // A clue is shown, not chosen: no 🔊 on it — a tap on it says its name (Tap-to-Read).
                data-read={clue.speak ?? clue.label ?? undefined}
                data-read-lang={clue.lang}
                initial={clue.sealed ? { rotateY: 90 } : false}
                animate={{ rotateY: 0 }}
              >
                <CardFace card={{ ...clue, speak: undefined }} speaker={false} />
              </motion.div>
            ),
          )}
        </CardRows>
      </div>
      <CardRows count={options.length} cols={3} gap={10} className={styles.cols3}>
        {options.map((option) => {
          const faded = kept !== null && !kept.has(option.id);
          const correct = solved && option.id === correctId;
          return (
            <motion.button
              key={option.id}
              type="button"
              className={cn(styles.choice, correct && styles.correct, faded && styles.faded)}
              onClick={() => choose(option.id)}
              disabled={faded}
              data-option={option.id}
              whileTap={{ scale: 0.94 }}
              animate={shake === option.id ? SHAKE : correct ? { scale: [1, 1.12, 1] } : { x: 0 }}
              transition={SHAKE_TRANSITION}
              onAnimationComplete={() => shake === option.id && setShake(null)}
            >
              <CardFace card={option} />
            </motion.button>
          );
        })}
      </CardRows>
    </div>
  );
}
