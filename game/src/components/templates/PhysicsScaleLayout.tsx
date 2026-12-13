import { ArtIcon } from '@/components/art/ArtIcon';
import { AnimatePresence, motion } from 'framer-motion';
import { useState, type CSSProperties } from 'react';
import { useT } from '@/core/translator';
import { useSound } from '@/core/audio/useSound';
import { blinkProps, useHintFocus } from '@/components/hints/HintStage';
import type { BalanceScalePayload, Card, Glyph } from '@/core/game/templates/types';
import { panValue, sameValue, scaleTilt } from '@/core/game/templates/validate';
import { cn } from '@/core/utils/cn';
import { CountDots } from './CountDots';
import { CardFace, Glyphs, SHAKE, SHAKE_TRANSITION, type LayoutProps } from './parts';
import { useDragDrop } from './useDragDrop';
import styles from './Templates.module.css';

/** How far the beam leans when the pans disagree. */
const TILT_DEG = 9;
/** How far it nods towards the heavier pan on the last rung of a «which way» hint. */
const NOD_DEG = 3;
const SWING = { type: 'spring', stiffness: 90, damping: 9 } as const;
/** A line longer than this (about, in characters) does not fit a pan even made smaller: it stands on a plaque above the scales. */
const PAN_LINE = 14;
/** How many characters a pan holds at full size, and a plaque. Longer lines are drawn smaller to fit (TRS 2.4). */
const PAN_ROOM = 7;
const PLAQUE_ROOM = 16;
/** The size a line is drawn at so it fits its room: full size up to `room` characters, then smaller, never below 0.5. */
const fit = (glyphs: Glyph[], room: number): CSSProperties | undefined => {
  const length = lengthOf(glyphs);
  return length > room ? { fontSize: `${Math.max(0.5, room / length).toFixed(2)}em` } : undefined;
};
/** The three answers of «which way»: the beam as `scaleTilt` says it. */
const SIDES = [
  { id: 'L', tilt: -1, words: 'left' },
  { id: '=', tilt: 0, words: 'level' },
  { id: 'R', tilt: 1, words: 'right' },
] as const;

type Weight = Card & { value: number };

/** A sign is drawn with room on both sides, so it takes about two characters' width. */
const SIGNS = new Set(['+', '−', '-', '×', '÷', ':', '=']);
const lengthOf = (glyphs: Glyph[]): number =>
  glyphs.reduce((sum, g) => sum + (typeof g === 'string' ? (SIGNS.has(g) ? 2 : g.length) : 'text' in g ? g.text.length : Math.max(String(g.n).length, String(g.d).length)), 0);

/** A pan's line with the weight put into its gap (`?`) — a balloon after a sign in brackets, as school writes it. */
function filled(glyphs: Glyph[], weight: Weight | undefined): Glyph[] {
  const at = glyphs.indexOf('?');
  if (!weight?.glyphs || at < 0) return glyphs;
  const put = weight.value < 0 && at > 0 ? ['(', ...weight.glyphs, ')'] : weight.glyphs;
  return [...glyphs.slice(0, at), ...put, ...glyphs.slice(at + 1)];
}

/** A weight on the tray or on a pan; a negative one is a balloon that pulls its pan up. */
function WeightFace({ weight, ghost = false }: { weight: Weight; ghost?: boolean }) {
  return (
    <span className={cn(weight.value < 0 && styles.balloonFace, ghost && styles.weightGhost)}>
      <CardFace card={weight} speaker={false} />
    </span>
  );
}

/** A small drawn scale for the «which way» cards. */
function MiniScale({ tilt }: { tilt: -1 | 0 | 1 }) {
  return (
    <svg viewBox="0 0 64 40" className={styles.miniScale} aria-hidden>
      <rect x="30" y="10" width="4" height="26" rx="2" className={styles.miniStand} />
      <rect x="18" y="35" width="28" height="4" rx="2" className={styles.miniStand} />
      <g transform={`rotate(${tilt * 14} 32 10)`}>
        <rect x="4" y="8" width="56" height="4" rx="2" className={styles.miniBeam} />
        <path d="M2 14 h16 l-3 7 h-10 z" className={styles.miniPan} />
        <path d="M46 14 h16 l-3 7 h-10 z" className={styles.miniPan} />
      </g>
    </svg>
  );
}

/**
 * UI_BALANCE_SCALE — a lever scale. The left pan holds a line; the child drags a weight onto the right pan (into the
 * gap of its own line, when it has one) and the beam physically tilts. Balanced → a green lamp and a "ding". With
 * `tilt` both pans hold a line and the child picks which way the beam goes. The ladder of hints is drawn on the
 * board: the pan to look at blinks, then what the pans weigh is written under them (or dots to tap and count, `CountDots`), then the
 * shadow of the right weight lies in the gap — or the beam nods towards the heavier pan. A long line is drawn smaller so it
 * stays inside its pan (`fit`), and once the answer is right the sign of the comparison — `>`, `<` or `=` — springs up
 * between the pans.
 */
export function PhysicsScaleLayout({ payload, callbacks, hintRung = -1 }: LayoutProps<BalanceScalePayload>) {
  const t = useT();
  const { left, right, weights, hintDots, weighs, tilt: asked } = payload;
  const { playCode, chime } = useSound();
  const [onPan, setOnPan] = useState<string | null>(null);
  const [solved, setSolved] = useState(false);
  const [shook, setShook] = useState<string | null>(null);
  const leftLit = blinkProps(useHintFocus('pan:left'));
  const rightLit = blinkProps(useHintFocus('pan:right'));

  const choosing = asked !== undefined;
  const slot = right?.slot;
  const placed = weights.find((w) => w.id === onPan);
  const balancing = weights.find((w) => sameValue(panValue(slot, w.value), left.value));
  // An empty gap weighs nothing; a pan whose gap multiplies or shares is not weighed until it is filled.
  const emptyRight = right?.value ?? (slot && (slot.op === '+' || slot.op === '-') ? panValue(slot, 0) : 0);
  const rightNow = placed ? panValue(slot, placed.value) : emptyRight;
  const weighed = hintRung >= 1 && !solved;
  const ghosted = hintRung >= 2 && !solved && !placed;
  const tilt = choosing ? (solved ? asked : ghosted ? (asked * NOD_DEG) / TILT_DEG : 0) : scaleTilt(left.value, rightNow);

  const onDrop = (weightId: string) => {
    if (solved || onPan) return;
    const weight = weights.find((w) => w.id === weightId);
    if (!weight) return;
    setOnPan(weightId);
    playCode('SND_DROP_SLOT');
    if (scaleTilt(left.value, panValue(slot, weight.value)) === 0) {
      setSolved(true);
      chime(4);
      callbacks.onSuccess();
      return;
    }
    callbacks.onMistake();
    // Let the child SEE the scale lean, then hand the weight back.
    window.setTimeout(() => setOnPan(null), 1100);
  };
  const dnd = useDragDrop((id) => onDrop(id), solved || choosing);

  const choose = (side: (typeof SIDES)[number]) => {
    if (solved) return;
    if (side.tilt === asked) {
      setSolved(true);
      chime(4);
      callbacks.onSuccess();
      return;
    }
    setShook(side.id);
    callbacks.onMistake();
  };

  // The right pan's line, its gap filled with the weight put there; on the last rung the weight's shadow lies in the pan.
  const rightLine = right ? filled(right.glyphs, placed) : null;
  const leftOnPlaque = lengthOf(left.glyphs) > PAN_LINE;
  const rightOnPlaque = rightLine !== null && lengthOf(rightLine) > PAN_LINE;
  const shadow = ghosted && balancing ? (
    <span className={styles.panLoad}>
      <WeightFace weight={balancing} ghost />
    </span>
  ) : null;

  const leftLine = (
    <button type="button" className={styles.panLoad} onClick={callbacks.speakPrompt}>
      <span style={fit(left.glyphs, leftOnPlaque ? PLAQUE_ROOM : PAN_ROOM)}>
        <Glyphs glyphs={left.glyphs} />
      </span>
    </button>
  );
  const rightText = rightLine && (
    <span className={styles.panLoad}>
      <span style={fit(rightLine, rightOnPlaque ? PLAQUE_ROOM : PAN_ROOM)}>
        <Glyphs glyphs={rightLine} />
      </span>
    </span>
  );
  // Once answered, the sign of the comparison stands between the pans (TRS 2.4): «=» when they balance, else which is heavier.
  const result = !solved ? null : choosing ? (asked === -1 ? '>' : asked === 1 ? '<' : '=') : '=';

  return (
    <div className="stack">
      {(leftOnPlaque || rightOnPlaque) && (
        <div className={styles.plaques}>
          <div className={cn(styles.plaque, leftLit.className)} style={leftLit.style}>
            {leftOnPlaque && leftLine}
          </div>
          <div className={cn(styles.plaque, rightLit.className)} style={rightLit.style}>
            {rightOnPlaque && rightText}
          </div>
        </div>
      )}

      <div className={styles.scale}>
        <span className={cn(styles.scaleLamp, solved && styles.scaleLampOn)} aria-hidden />
        <AnimatePresence>
          {result && (
            <motion.span
              key={result}
              className={styles.scaleSign}
              aria-hidden
              initial={{ scale: 0.2, opacity: 0, x: '-50%' }}
              animate={{ scale: [0.2, 1.35, 1], opacity: 1, x: '-50%' }}
              transition={{ duration: 0.6, ease: 'easeOut', delay: 0.25 }}
            >
              {result}
            </motion.span>
          )}
        </AnimatePresence>
        <div className={styles.scaleStand} aria-hidden />
        <motion.div className={styles.beam} animate={{ rotate: tilt * TILT_DEG }} transition={SWING}>
          {/* Pans counter-rotate so they hang level while the beam leans. */}
          <motion.div className={cn(styles.pan, styles.panLeft)} animate={{ rotate: -tilt * TILT_DEG }} transition={SWING}>
            <div className={cn(styles.panBowl, leftLit.className)} style={leftLit.style}>
              {leftOnPlaque ? (
                <span className={cn(styles.panSack, 'emoji')} aria-hidden>
                  <ArtIcon id="basket" />
                </span>
              ) : (
                leftLine
              )}
            </div>
            {weighed && weighs && (
              <span className={styles.panWeigh}>
                <Glyphs glyphs={weighs.left} />
              </span>
            )}
          </motion.div>
          <motion.div className={cn(styles.pan, styles.panRight)} animate={{ rotate: -tilt * TILT_DEG }} transition={SWING}>
            <div className={cn(styles.panBowl, rightLit.className, dnd.over === 'pan' && styles.dropOver)} style={rightLit.style} {...(choosing ? {} : dnd.target('pan'))}>
              {right && !rightOnPlaque && rightText}
              {right && rightOnPlaque && !shadow && (
                <span className={cn(styles.panSack, 'emoji')} aria-hidden>
                  <ArtIcon id="basket" />
                </span>
              )}
              {right?.slot && shadow}
              {!right &&
                (placed ? (
                  <motion.div className={styles.panLoad} initial={{ y: -30, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
                    <WeightFace weight={placed} />
                  </motion.div>
                ) : shadow ? (
                  shadow
                ) : (
                  <span className={styles.panEmpty} aria-hidden>
                    ?
                  </span>
                ))}
            </div>
            {weighed && weighs?.right && (
              <span className={styles.panWeigh}>
                <Glyphs glyphs={weighs.right} />
              </span>
            )}
          </motion.div>
        </motion.div>
      </div>

      <AnimatePresence>
        {weighed && hintDots && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <CountDots groups={hintDots} />
          </motion.div>
        )}
      </AnimatePresence>

      {choosing ? (
        <div className={styles.sides}>
          {SIDES.map((side) => {
            const words = t(`tpl.scale.${side.words}`);
            return (
              <motion.button
                key={side.id}
                type="button"
                className={cn(styles.chipInner, styles.sideCard, solved && side.tilt === asked && styles.sideRight)}
                aria-label={words}
                onClick={() => choose(side)}
                animate={shook === side.id ? SHAKE : { x: 0 }}
                transition={SHAKE_TRANSITION}
                onAnimationComplete={() => setShook(null)}
              >
                <MiniScale tilt={side.tilt} />
              </motion.button>
            );
          })}
        </div>
      ) : (
        <div className={styles.tray}>
          {weights
            .filter((w) => w.id !== onPan)
            .map((w) => (
              <div
                key={w.id}
                className={cn(styles.chipInner, styles.weight, w.value < 0 && styles.balloon, dnd.selected === w.id && styles.chipSelected)}
                style={dnd.styleFor(w.id)}
                {...dnd.bind(w.id)}
              >
                <CardFace card={w} speaker={false} />
              </div>
            ))}
        </div>
      )}
    </div>
  );
}
