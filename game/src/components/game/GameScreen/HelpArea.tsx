import { useT } from '@/core/translator';
import { AnimatePresence, motion } from 'framer-motion';
import type { ReactNode, RefObject } from 'react';
import { ReplayIcon } from '@/components/hints/ReplayIcon';
import styles from './BoardDock.module.css';

/**
 * The help, a toast at the bottom of the screen while there is help to show.
 * Opened, it shows its label, a speaker that says it again, the help itself
 * (`children`) and a cross. Folded (its chevron), it is a slim bar — its
 * label and the line said last — and a tap on the bar opens it to read. The
 * cross puts it away until the next rung. A tap anywhere else leaves it be:
 * a help that has started being said is said to its end.
 */
export function HelpArea({
  open,
  folded,
  summary,
  helperRef,
  attentionRef,
  onFold,
  onUnfold,
  onClose,
  onReplay,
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
  onReplay: () => void;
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
          // Fades and rises in; never `height: 'auto'`, which lays the whole
          // board out again on every frame.
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16 }}
        >
          {folded ? (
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
          ) : (
            <>
              <div className={styles.hintBar}>
                <button type="button" className={styles.hintBarFold} onClick={onFold} aria-expanded aria-label={t('game.hint.fold')}>
                  <span className={styles.hintBarLabel}>{t('game.hint.label')}</span>
                  <span className={styles.chevronDown} aria-hidden>
                    ⌃
                  </span>
                </button>
                <span className={styles.hintBarEnd}>
                  <button type="button" className={styles.replay} onClick={onReplay} aria-label={t('game.hint.again')}>
                    <ReplayIcon />
                  </button>
                  {close}
                </span>
              </div>
              {/* Nudged when the board is tapped while the help is being said: «look here». */}
              <div ref={attentionRef}>{children}</div>
            </>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
