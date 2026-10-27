import { Mascot, type Heading } from '@/components/theme/Mascot';
import { motion } from 'framer-motion';
import { useMemo, useState, type CSSProperties } from 'react';
import { useSound } from '@/core/audio/useSound';
import { useActiveTheme } from '@/core/theme/useActiveTheme';
import { saidOf } from '@/core/game/kernel/types';
import { beat, fillScript, helpOf } from '@/core/game/hints/script';
import type { DivisibleScene, HintScript } from '@/core/game/hints/types';
import type { NumberMazePayload } from '@/core/game/templates/types';
import { isAdjacent, nextStepTowards } from '@/core/game/templates/validate';
import { cn } from '@/core/utils/cn';
import { useHintStage } from '@/components/hints/HintStage';
import { divisibleHoles } from '@/components/hints/scenes/DivisibleScene';
import type { HintScene } from '@/core/game/hints/types';
import { Glyphs, SHAKE, SHAKE_TRANSITION, Stimulus, type LayoutProps } from './parts';
import styles from './Templates.module.css';

/**
 * The ladder of three hints (TRS 2.2), by wrong steps since the child last moved on: the first is explained about
 * that very cell (for «divides by k»: how many groups of k it makes and what is left over); the second is the rule —
 * the rule card, said and drawn in the panel under the board; the third is the direct one: the next step lit, and a
 * check under every cell around the mascot. Any wrong step after that is explained about its cell again.
 */
const CARD_AT = 2;
const LIGHT_AT = 3;
/** Which way a neighbour lies from the mascot. */
const ARROW = { up: '⬆️', down: '⬇️', left: '⬅️', right: '➡️' } as const;

/** Numbers as a child reads them: a real minus sign, not a hyphen. */
const show = (value: number) => String(value).replace('-', '−');

/** The help's script with the number stepped on filled in, and the holes its picture draws with. */
function about(script: HintScript | undefined, n: number): { script: HintScript; holes: Record<string, string | number> } | null {
  if (!script || script.scene?.kind !== 'divisible') return null;
  const holes = divisibleHoles(script.scene as DivisibleScene, n);
  return { script: fillScript(script, holes), holes };
}

/**
 * Number maze (UI_GRID_CHOICE family, 8–10 y) — the mascot runs across a grid
 * stepping only on numbers that fit the rule ("divisible by 3"). A right step
 * turns the tile gold; a wrong one cracks. Bigger mazes have side corridors
 * that fit the rule but end in a dead end: walking into one is not a mistake,
 * the child just walks back.
 *
 * Help is a ladder of three, and the first is never the answer (`CARD_AT`, `LIGHT_AT`):
 *
 *  1. A wrong step plays the task's help (`payload.help`, a board's script)
 *     about the very number stepped on: how many groups of the divisor it
 *     makes and what is left over («11 — це 5 по 2, і ще 1 в остачі»), with
 *     the part of the picture each beat names blinking.
 *  2. The next wrong step tells the rule — «На 2 діляться числа, що
 *     закінчуються на 0, 2, 4, 6 або 8» — with its samples, in the panel.
 *  3. The one after lights the way out — ONE tile, and then it steps aside:
 *     the child walks on alone.
 */
export function NumberMazeLayout({ task, payload, callbacks }: LayoutProps<NumberMazePayload>) {
  const { cols, cells, path, open, labels, card, checks, ladder } = payload;
  const stage = useHintStage();
  const theme = useActiveTheme();
  const { play } = useSound();
  const start = path[0];
  const finish = path[path.length - 1];
  const walkable = useMemo(() => new Set([...path, ...(open ?? [])]), [path, open]);

  // Where the mascot stands, and every tile it has stepped on so far.
  const [here, setHere] = useState(start);
  // The way of its last step: the mascot looks where it walks.
  const [heading, setHeading] = useState<Heading>('right');
  const [walked, setWalked] = useState<ReadonlySet<number>>(() => new Set([start]));
  const [cracked, setCracked] = useState<number | null>(null);
  // Wrong steps since the child last moved on — what decides which rung of the ladder is open.
  const [slips, setSlips] = useState(0);
  // The checks, once opened, stay for the rest of the maze.
  const [checked, setChecked] = useState(false);

  const done = here === finish;
  // The one tile the way out is lit on — and only once the help has not been enough.
  const next = slips >= LIGHT_AT && !done ? nextStepTowards(here, finish, walkable, cols) : null;

  const step = (index: number) => {
    if (done || index === here || !isAdjacent(here, index, cols)) return;
    if (walkable.has(index)) {
      // Stepping back over gold tiles (out of a dead end) is just walking.
      play('tap');
      setHeading(index === here + 1 ? 'right' : index === here - 1 ? 'left' : index > here ? 'down' : 'up');
      setHere(index);
      setWalked((prev) => new Set(prev).add(index));
      // The child has moved on: the lit tile steps aside, and the help about the last number goes.
      setSlips(0);
      stage?.clear();
      if (index === finish) callbacks.onSuccess();
      return;
    }
    setCracked(index);
    const slip = slips + 1;
    setSlips(slip);
    const voiced = saidOf(task);
    const said = voiced.payload as NumberMazePayload;
    // Every hint is said and shown in the panel under the board — the rule card with its samples too (TRS 1.1).
    const say = (shown: string | undefined, heard: string | undefined, scene?: HintScene) =>
      shown && stage?.start({ shown: { beats: [beat(shown)], ...(scene ? { scene } : {}) }, said: heard ? { beats: [beat(heard)] } : undefined, lang: voiced.lang, kind: 'help' });
    if (slip === CARD_AT && card) {
      say(card.text, said.card?.text, { kind: 'ruleCard', sample: card.sample });
    } else if (slip === LIGHT_AT) {
      if (checks) setChecked(true);
      say(ladder?.next, said.ladder?.next);
    } else {
      // Why this cell is not one of the rule's — about it, in the screen's words and the voice's.
      const own = payload.cellHelp?.[index];
      const shown = own ? { script: own, holes: undefined } : about(helpOf(payload), cells[index]);
      if (stage && shown) {
        const heard = said.cellHelp?.[index] ?? about(helpOf(said), cells[index])?.script;
        stage.start({ shown: shown.script, said: heard, lang: voiced.lang, kind: 'help', ...(shown.holes ? { holes: shown.holes } : {}) });
      }
    }
    callbacks.onMistake();
  };

  // The cells around the mascot, with the way each lies: what the checks are written for.
  const around = done ? [] : ([['up', here - cols], ['down', here + cols], ['left', here - 1], ['right', here + 1]] as const).filter(([, c]) => c >= 0 && c < cells.length && isAdjacent(here, c, cols));
  const face = (index: number) => (labels?.[index] ? <Glyphs glyphs={labels[index]} /> : show(cells[index]));

  return (
    <div className="stack">
      <Stimulus payload={payload} onSpeak={callbacks.speakPrompt} />
      <div className={styles.maze} style={{ gridTemplateColumns: `repeat(${cols}, 1fr)`, '--maze-cols': cols } as CSSProperties}>
        {cells.map((value, index) => (
          <motion.button
            key={index}
            type="button"
            className={cn(
              styles.mazeCell,
              walked.has(index) && styles.mazeGold,
              next === index && styles.mazeLit,
              next === index && styles.pulsing,
              cracked === index && styles.mazeCracked,
            )}
            onClick={() => step(index)}
            animate={cracked === index ? SHAKE : { x: 0 }}
            transition={SHAKE_TRANSITION}
            onAnimationComplete={() => cracked === index && setCracked(null)}
            aria-label={show(value)}
          >
            {index === here ? (
              <Mascot heading={heading} />
            ) : index === finish ? (
              <span className={styles.mazeFinish}>
                {face(index)}
                <span className="emoji" aria-hidden>
                  {theme.goal.emoji}
                </span>
              </span>
            ) : (
              <span className={labels ? styles.mazeLabel : undefined}>{face(index)}</span>
            )}
          </motion.button>
        ))}
      </div>
      {checked && checks && around.length > 0 && (
        <div className={styles.mazeChecks}>
          {around.map(([way, cell]) => (
            <span key={way} className={cn(styles.mazeCheck, walkable.has(cell) ? styles.mazeCheckYes : styles.mazeCheckNo)}>
              <span aria-hidden>{ARROW[way]}</span>
              {checks[cell]}
              <b aria-hidden>{walkable.has(cell) ? '✓' : '✗'}</b>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
