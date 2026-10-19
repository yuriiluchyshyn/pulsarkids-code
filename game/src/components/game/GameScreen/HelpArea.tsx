import { useT } from '@/core/translator';
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, type ReactNode, type RefObject } from 'react';
import { ReplayIcon } from '@/components/hints/ReplayIcon';
import styles from './BoardDock.module.css';

/**
 * The help under the board, when there is help to show. Opened, it shows its
 * label, a speaker that says it again, and the help itself (`children`). It
 * never goes away while it is due: a tap anywhere outside it folds it down to
 * a slim bar at the bottom (its label and the line said last), and a tap on
 * that bar opens it again. The next rung of a ladder opens it by itself.
 */
export function HelpArea({
  open,
  folded,
  summary,
  helperRef,
  attentionRef,
  onFold,
  onUnfold,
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
  onReplay: () => void;
  children: ReactNode;
}) {
  const t = useT();

  // A tap anywhere outside the open help folds it.
  useEffect(() => {
    if (!open || folded) return;
    const away = (e: PointerEvent) => {
      if (helperRef.current && !helperRef.current.contains(e.target as Node)) onFold();
    };
    document.addEventListener('pointerdown', away, true);
    return () => document.removeEventListener('pointerdown', away, true);
  }, [open, folded, onFold, helperRef]);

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
            <button type="button" className={styles.foldedBar} onClick={onUnfold} aria-expanded={false} aria-label={t('game.hint.open')}>
              <span className={styles.hintBarLabel}>{t('game.hint.label')}</span>
              {summary && <span className={styles.foldedText}>{summary}</span>}
              <span className={styles.chevron} aria-hidden>
                ⌃
              </span>
            </button>
          ) : (
            <>
              <div className={styles.hintBar}>
                <button type="button" className={styles.hintBarFold} onClick={onFold} aria-expanded aria-label={t('game.hint.fold')}>
                  <span className={styles.hintBarLabel}>{t('game.hint.label')}</span>
                  <span className={styles.chevronDown} aria-hidden>
                    ⌃
                  </span>
                </button>
                <button type="button" className={styles.replay} onClick={onReplay} aria-label={t('game.hint.again')}>
                  <ReplayIcon />
                </button>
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
