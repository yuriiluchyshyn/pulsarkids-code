import { AnimatePresence, motion, type MotionStyle } from 'framer-motion';
import { useMemo, type CSSProperties } from 'react';
import type { FractionValue } from '@/core/game/templates/types';
import type { StripsScene as Scene } from '@/core/game/hints/types';
import { cn } from '@/core/utils/cn';
import styles from './StripsScene.module.css';

/** What a part shows: the first fraction's colour, the second's, or taken away. */
type Tone = 'a' | 'b' | 'gone';

/** Which number of a fraction lights up while it is spoken about: the bottom, the top, or the bottom and then the top. */
type Lit = 'num' | 'den' | 'both';

/** One coloured part. Its `key` is its identity: the same key in the next stage is the same part, and it travels. */
interface Piece {
  key: string;
  tone: Tone;
}

/** A fraction drawn as a strip of `d` parts with some of them coloured; more than `d` parts spill onto a strip below. */
interface Strip {
  label: FractionValue;
  /** «+» or «−» before the label of a second strip. */
  sign?: '+' | '−';
  lit?: Lit;
  d: number;
  pieces: Piece[];
}

/** The sum written out under the strip: top plus top equals top, the bottom the same. */
interface Equation {
  a: FractionValue;
  b: FractionValue;
  total: FractionValue;
  op: '+' | '−';
}

interface Frame {
  strips: Strip[];
  equation?: Equation;
}

const pieces = (who: 'a' | 'b', count: number, tone: Tone): Piece[] => Array.from({ length: count }, (_, i) => ({ key: `${who}-${i}`, tone }));
/** How many rows of parts a strip takes: seven parts of a strip of six are a strip and one more. */
const rowsOf = (strip: Strip): number => Math.max(1, Math.ceil(strip.pieces.length / strip.d));

/** The picture of every stage the scene can show, by the name a beat `show`s it with. */
function framesOf(scene: Scene): Record<string, Frame> {
  const { op, a, b, same, total, reduced } = scene;
  const [one, two] = same ? [same.a, same.b] : [a, b];
  const d = total.d;
  const first: Strip = { label: a, lit: 'both', d: a.d, pieces: pieces('a', a.n, 'a') };
  const adding = op === '+';
  // After the move: adding — the parts of the second strip stand in the free places of the first;
  // taking away — they stand on the last coloured parts of the first, which go out.
  const left = adding ? pieces('a', one.n, 'a') : pieces('a', total.n, 'a');
  const taken = (tone: Tone) => pieces('b', two.n, tone);
  return {
    first: { strips: [first] },
    second: { strips: [{ ...first, lit: undefined }, { label: b, sign: op, lit: 'num', d: b.d, pieces: pieces('b', b.n, 'b') }] },
    ...(same
      ? {
          cut: {
            strips: [
              { label: one, lit: 'den', d, pieces: pieces('a', one.n, 'a') },
              { label: two, sign: op, lit: 'den', d, pieces: pieces('b', two.n, 'b') },
            ],
          } satisfies Frame,
        }
      : {}),
    move: { strips: [{ label: one, d, pieces: [...left, ...taken('b')] }] },
    total: {
      strips: [{ label: total, lit: 'num', d, pieces: [...left, ...taken(adding ? 'b' : 'gone')] }],
      equation: { a: one, b: two, total, op },
    },
    ...(reduced ? { reduced: { strips: [{ label: reduced, lit: 'both', d: reduced.d, pieces: pieces('a', reduced.n, 'a') }] } satisfies Frame } : {}),
  };
}

/** The stages a scene can show, in the order its beats show them — what a generator writes its beats for. */
export const STRIP_STAGES = ['first', 'second', 'cut', 'move', 'total', 'reduced'] as const;

/** CSS custom properties as a motion style (they are the row, the column and the width of a part). */
const vars = (v: Record<string, string | number>) => v as unknown as MotionStyle;

/** A fraction written the way the board writes it. The number being spoken about glows. */
function Frac({ value, lit, tone, className }: { value: FractionValue; lit?: Lit; tone?: 'a' | 'b'; className?: string }) {
  return (
    <span className={cn(styles.frac, className)} data-lit={lit} aria-hidden>
      <span className={cn(styles.top, tone && styles[`tone-${tone}`])}>{value.n}</span>
      <span className={styles.fracBar} />
      <span className={styles.bottom}>{value.d}</span>
    </span>
  );
}

function EquationRow({ eq }: { eq: Equation }) {
  const items = [
    <Frac key="a" value={eq.a} tone="a" />,
    <span key="op" className={styles.sign}>{eq.op}</span>,
    <Frac key="b" value={eq.b} tone="b" />,
    <span key="eq" className={styles.sign}>=</span>,
    <Frac key="t" value={eq.total} lit="num" className={styles.result} />,
  ];
  return (
    <div className={styles.equation}>
      {items.map((item, i) => (
        // The sum is written as the voice reads it out: «один плюс два дорівнює три», one piece at a time.
        <motion.span key={item.key} className={styles.eqItem} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 2.6 + i * 0.6, duration: 0.3 }}>
          {item}
        </motion.span>
      ))}
    </div>
  );
}

/**
 * Adding and taking away fractions on strips of one length — a strip cut into as many parts as the bottom number
 * says, as many coloured as the top one. It shows the stage the beat being said names (`show`) and changes only
 * when the voice moves on. The coloured parts keep their keys from stage to stage, so on the move the parts of the
 * second strip really travel onto the first one (CSS moves them: their place is a function of `--row`, `--col`, `--d`),
 * the numbers being spoken about glow, and the sum is written out under the strip.
 */
export function StripsScene({ scene, show, round }: { scene: Scene; show?: string; round: number }) {
  const frames = useMemo(() => framesOf(scene), [scene]);
  // The board keeps one height for every stage, so the help below it does not jump.
  const height = useMemo(() => Math.max(...Object.values(frames).map((f) => f.strips.reduce((sum, s) => sum + rowsOf(s), 0))), [frames]);
  const frame = frames[show ?? 'first'] ?? frames.first;

  const slots: { key: string; row: number; col: number; d: number }[] = [];
  const parts: { key: string; tone: Tone; row: number; col: number; d: number; order: number }[] = [];
  const labels: { key: string; row: number; strip: Strip }[] = [];
  let row = 0;
  frame.strips.forEach((strip, s) => {
    const rows = rowsOf(strip);
    for (let r = 0; r < rows; r += 1) for (let col = 0; col < strip.d; col += 1) slots.push({ key: `slot-${row + r}-${strip.d}-${col}`, row: row + r, col, d: strip.d });
    strip.pieces.forEach((piece, i) => parts.push({ key: piece.key, tone: piece.tone, row: row + Math.floor(i / strip.d), col: i % strip.d, d: strip.d, order: i }));
    labels.push({ key: `label-${s}`, row, strip });
    row += rows;
  });

  return (
    <div className={styles.strips} key={round}>
      <div className={styles.board} style={{ '--rows': height } as CSSProperties}>
        <AnimatePresence>
          {slots.map((c) => (
            <motion.span
              key={c.key}
              className={cn(styles.cell, styles.slot)}
              style={vars({ '--row': c.row, '--col': c.col, '--d': c.d, '--gap': c.d > 12 ? '1px' : '3px' })}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.2 } }}
            />
          ))}
          {parts.map((p) => (
            // The outer element is carried to its place by CSS (a `transform` that follows --row and --col); the inner
            // one grows into being. A strip cut finer (`--d` changes) is a new set of parts, so its key holds `d`.
            <motion.span
              key={`${p.key}@${p.d}`}
              className={cn(styles.cell, styles.part)}
              style={vars({ '--row': p.row, '--col': p.col, '--d': p.d, '--gap': p.d > 12 ? '1px' : '3px' })}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.25 } }}
            >
              <motion.i
                className={cn(styles.fill, styles[p.tone])}
                initial={{ scale: 0.3 }}
                animate={{ scale: 1, transition: { delay: Math.min(p.order * 0.07, 0.6), duration: 0.3 } }}
              />
            </motion.span>
          ))}
          {labels.map((l) => (
            <motion.span
              key={`${l.key}-${l.strip.label.n}/${l.strip.label.d}-${l.strip.sign ?? ''}`}
              className={styles.label}
              style={vars({ '--row': l.row })}
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.15 } }}
            >
              {l.strip.sign && <span className={styles.sign}>{l.strip.sign}</span>}
              <Frac value={l.strip.label} lit={l.strip.lit} />
            </motion.span>
          ))}
        </AnimatePresence>
      </div>
      <div className={styles.equationSlot}>{frame.equation && <EquationRow key={show} eq={frame.equation} />}</div>
    </div>
  );
}
