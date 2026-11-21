import { useT } from '@/core/translator';
import { motion } from 'framer-motion';
import { useCallback, useState, type CSSProperties, type MouseEvent } from 'react';
import { useSound } from '@/core/audio/useSound';
import type { SequencePayload } from '@/core/game/templates/types';
import { sequenceCheckMode } from '@/core/game/templates/validate';
import { cn } from '@/core/utils/cn';
import { rowColumns } from '@/core/utils/rows';
import { CardFace, SHAKE, SHAKE_TRANSITION, Stimulus, type LayoutProps } from './parts';
import { useDragDrop } from './useDragDrop';
import styles from './Timeline.module.css';
import tpl from './Templates.module.css';

const TRAY = 'tray';
const slotId = (i: number) => `slot:${i}`;

/**
 * UI_CHRONO_SEQUENCE — the timeline (UI Template & UX Spec v2.0): an axis with an arrow from its first end to its
 * last, numbered places ON the axis, and below it a tray of the shuffled cards. A card is dragged to a place — or
 * tapped (it lifts) and the place tapped; a card put down and not yet fixed can be moved to another place or back
 * to the tray. Two ways to check (`sequenceCheckMode`):
 *
 *  - `instant_slot` — every place wants its own card: the right one is fixed at once (green, the axis lights up to
 *    it), a wrong one bounces back to the tray as a mistake;
 *  - `full_timeline` — the child fills the whole line; when the last place is filled the line is read from its
 *    start: the cards in their place are fixed, the others go back to the tray, and that is one mistake.
 *
 * Help (after mistakes): the first place not fixed yet and its card pulse, the places show their labels
 * (`nodes[i].slotLabel`) where the task has them, and a task with a `guide` shows the whole row its cards belong to.
 */
export function SequenceLayout({ payload, callbacks, hintActive }: LayoutProps<SequencePayload>) {
  const t = useT();
  const { cards, initial, orientation } = payload;
  const { playCode } = useSound();
  const correct = cards.map((c) => c.id);
  const mode = sequenceCheckMode(payload);
  const [placed, setPlaced] = useState<(string | null)[]>(() => cards.map(() => null));
  const [fixed, setFixed] = useState<boolean[]>(() => cards.map(() => false));
  const [solved, setSolved] = useState(false);
  const [shake, setShake] = useState(false);

  const cardOf = (id: string) => cards[correct.indexOf(id)];
  const tray = initial.filter((id) => !placed.includes(id));
  // The axis lights up from its start through every place fixed in a row.
  const lit = fixed.findIndex((f) => !f) === -1 ? cards.length : fixed.findIndex((f) => !f);
  // The help points at the first place not fixed yet, and at the card that belongs there.
  const anchor = hintActive && !solved ? fixed.findIndex((f) => !f) : -1;

  const finish = useCallback(() => {
    setSolved(true);
    callbacks.onSuccess();
  }, [callbacks]);

  const miss = useCallback(() => {
    setShake(true);
    callbacks.onMistake();
  }, [callbacks]);

  const drop = (item: string, target: string) => {
    if (solved) return;
    const from = placed.indexOf(item);
    if (from >= 0 && fixed[from]) return;
    if (target === TRAY) {
      if (from < 0) return;
      setPlaced((p) => p.map((id, i) => (i === from ? null : id)));
      return;
    }
    if (!target.startsWith('slot:')) return;
    const at = Number(target.slice(5));
    if (fixed[at] || at === from) return;

    if (mode === 'instant_slot') {
      if (correct[at] !== item) {
        miss();
        return;
      }
      playCode('SND_DROP_SLOT');
      const nextFixed = fixed.map((f, i) => f || i === at);
      setPlaced((p) => p.map((id, i) => (i === at ? item : i === from ? null : id)));
      setFixed(nextFixed);
      if (nextFixed.every(Boolean)) finish();
      return;
    }

    // The whole line: the card takes the place; one standing there moves to where the card came from (or the tray).
    playCode('SND_DROP_SLOT');
    const next = placed.map((id, i) => (i === at ? item : i === from ? placed[at] : id));
    if (next.some((id) => id === null)) {
      setPlaced(next);
      return;
    }
    // The last place filled: read the line from its start.
    const right = next.map((id, i) => id === correct[i]);
    if (right.every(Boolean)) {
      setPlaced(next);
      setFixed(right);
      finish();
      return;
    }
    setPlaced(next.map((id, i) => (right[i] ? id : null)));
    setFixed(right);
    miss();
  };
  const dnd = useDragDrop(drop, solved);

  /**
   * A place or the tray as a drop target. A card sits INSIDE them: a tap on the card lifts it, and that same tap must
   * not then reach the place or the tray as «put the lifted card here» (it would put it straight down again).
   */
  const dropZone = (id: string) => {
    const { onClick, ...rest } = dnd.target(id);
    return { ...rest, onClick: (e: MouseEvent<HTMLElement>) => !(e.target as HTMLElement).closest(`.${styles.card}`) && onClick() };
  };
  const label = (i: number) => payload.nodes?.[i]?.slotLabel;
  const ends = payload.ends ?? [t('tpl.oldest'), t('tpl.newest')];

  const cardView = (id: string, where: 'slot' | 'tray', at = -1) => {
    const isFixed = at >= 0 && fixed[at];
    return (
      <div
        key={id}
        className={cn(
          styles.card,
          dnd.selected === id && tpl.chipSelected,
          isFixed && styles.cardFixed,
          where === 'tray' && anchor >= 0 && correct[anchor] === id && styles.cardHint,
        )}
        style={isFixed || solved ? undefined : dnd.styleFor(id)}
        {...(isFixed || solved ? {} : dnd.bind(id))}
      >
        <CardFace card={cardOf(id)} />
      </div>
    );
  };

  return (
    <div className="stack">
      <Stimulus payload={payload} onSpeak={callbacks.speakPrompt} />
      <motion.div
        className={cn(styles.timeline, orientation === 'vertical' && styles.vertical, payload.timelineTheme && styles[payload.timelineTheme])}
        animate={shake ? SHAKE : { x: 0 }}
        transition={SHAKE_TRANSITION}
        onAnimationComplete={() => setShake(false)}
      >
        {/* The two ends of time, and the arrow of time between them. */}
        <div className={styles.ends} aria-hidden={false}>
          <span className={styles.end}>{ends[0]}</span>
          <span className={styles.arrow} aria-hidden />
          <span className={styles.end}>{ends[1]}</span>
        </div>
        <ol className={styles.track} style={orientation === 'vertical' ? undefined : { gridTemplateColumns: `repeat(${cards.length}, minmax(0, 1fr))` }}>
          {cards.map((_, i) => {
            const here = placed[i];
            return (
              <li key={i} className={cn(styles.node, i < lit && styles.nodeLit)}>
                <span className={styles.num} aria-hidden>
                  {i + 1}
                </span>
                {hintActive && !solved && label(i) && <small className={styles.label}>{label(i)}</small>}
                <div
                  className={cn(styles.slot, here && styles.slotFull, fixed[i] && styles.slotFixed, dnd.over === slotId(i) && styles.slotOver, anchor === i && styles.slotHint, dnd.selected && !here && styles.slotInvite)}
                  aria-label={t('tpl.place', { n: i + 1 })}
                  {...dropZone(slotId(i))}
                >
                  {here && cardView(here, 'slot', i)}
                </div>
              </li>
            );
          })}
        </ol>
      </motion.div>

      {/* The tray: the cards not on the line yet. A card dropped here leaves the line. */}
      {!solved && (
        <div
          className={cn(styles.tray, dnd.over === TRAY && styles.trayOver)}
          style={{ '--cols': rowColumns(initial.length) } as CSSProperties}
          aria-label={t('tpl.tray')}
          {...dropZone(TRAY)}
        >
          {tray.map((id) => cardView(id, 'tray'))}
        </div>
      )}

      {/* The whole row these cards belong to — the help for a child who is stuck. */}
      {hintActive && !solved && payload.guide && (
        <div className={tpl.seqGuide} aria-label={t('tpl.seqGuide')}>
          {payload.guide.map((item, i) => (
            <span key={item.id} className={cn(tpl.seqGuideItem, correct.includes(item.id) && tpl.seqGuideOurs, fixed[correct.indexOf(item.id)] && tpl.seqGuideRight)}>
              {i > 0 && (
                <span className={tpl.seqGuideArrow} aria-hidden>
                  ›
                </span>
              )}
              <span className={tpl.seqGuideFace}>
                <CardFace card={{ ...item, label: undefined }} speaker={false} />
              </span>
              <small>{item.label}</small>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
