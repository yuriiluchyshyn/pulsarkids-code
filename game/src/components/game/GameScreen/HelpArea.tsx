import { useT } from '@/core/translator';
import { AnimatePresence, motion } from 'framer-motion';
import type { ReactNode, RefObject } from 'react';
import { SayButton } from '@/components/hints/SayLine';
import styles from './BoardDock.module.css';

/**
 * The help, a toast at the bottom of the screen while there is help to show.
 * Opened, it shows its label, the help itself (`children`) and a cross. There
 * is no speaker for the whole help: each line of it has its own (`SayLine`);
 * only a help that shows no words of its own gets one little speaker by its
 * label (`onSay`). Folded (its chevron), it is a slim bar — its
 * label and the line said last — and a tap on the bar opens it to read. The
 * cross puts it away until the next rung. A tap anywhere else leaves it be:
 * a help that has started being said is said to its end.
 *
 * It unrolls and rolls up: the help and the slim bar are both always there, and
 * one grows while the other shrinks — so the help being folded keeps what it
 * showed (the cubes already counted), and nothing jumps.
 */
const ROLL = { duration: 0.32, ease: [0.4, 0, 0.2, 1] as const };

/** A part that is shown (full height) or rolled away (no height, and out of reach of taps and the keyboard). */
const shown = { height: 'auto', opacity: 1, visibility: 'visible' } as const;
const away = { height: 0, opacity: 0, transitionEnd: { visibility: 'hidden' } } as const;

export function HelpArea({
  open,
  folded,
  summary,
  helperRef,
  attentionRef,
  onFold,
  onUnfold,
  onClose,
  onSay,
  children,
}: {
  open: boolean;
  folded: boolean;
  /** The line said last — what the folded bar shows. */
  summary?: string;
  helperRef: RefObject<HTMLDivElement>;
  attentionRef: RefObject<HTMLDivElement>;
  onFold: () => void;
  onUnfold: () => void;
  onClose: () => void;
  /** Says a help that shows no words of its own (a picture to count on); none when its lines speak for themselves. */
  onSay?: () => void;
  children: ReactNode;
}) {
  const t = useT();

  const close = (
    <button type="button" className={styles.close} onClick={onClose} aria-label={t('common.close')}>
      ✕
    </button>
  );

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          ref={helperRef}
          className={folded ? styles.helpFolded : styles.help}
          // Fades and rises in; the parts inside unroll. Height is animated only inside this fixed
          // toast, so the board behind it is never laid out again.
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16 }}
        >
          {/* The slim bar: rolled out when folded. */}
          <motion.div className={styles.roll} initial={folded ? false : away} animate={folded ? shown : away} transition={ROLL} aria-hidden={!folded}>
            <div className={styles.foldedRow}>
              <button type="button" className={styles.foldedBar} onClick={onUnfold} aria-expanded={false} aria-label={t('game.hint.open')}>
                <span className={styles.hintBarLabel}>{t('game.hint.label')}</span>
                {summary && <span className={styles.foldedText}>{summary}</span>}
                <span className={styles.chevron} aria-hidden>
                  ⌃
                </span>
              </button>
              {close}
            </div>
          </motion.div>

          {/* The help itself: unrolls when it opens, rolls up when folded. */}
          <motion.div className={styles.roll} initial={folded ? false : { height: 0, opacity: 0 }} animate={folded ? away : shown} transition={ROLL} aria-hidden={folded}>
            <div className={styles.helpBody}>
              <div className={styles.hintBar}>
                <button type="button" className={styles.hintBarFold} onClick={onFold} aria-expanded={!folded} aria-label={t('game.hint.fold')}>
                  <span className={styles.hintBarLabel}>{t('game.hint.label')}</span>
                  <span className={styles.chevronDown} aria-hidden>
                    ⌃
                  </span>
                </button>
                <span className={styles.hintBarEnd}>
                  {onSay && <SayButton onSay={onSay} />}
                  {close}
                </span>
              </div>
              {/* Nudged when the board is tapped while the help is being said: «look here». */}
              <div ref={attentionRef}>{children}</div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
