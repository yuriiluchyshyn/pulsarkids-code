import { useLang, useT } from '@/core/translator';
import { useSayT } from '@/core/audio/useSpeech';
import { forwardRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { motion } from 'framer-motion';
import { useShowText } from '@/core/app/ui/useUiPrefs';
import { useVoiceSpeak } from '@/core/audio/useSpeech';
import { childCountryOf, useGameStore } from '@/core/child/store/useGameStore';
import { pathShare, subSteps } from '@/core/child/progress/path';
import { gameStatus, isFreePlay, isJournal } from '@/core/game/kernel/gameConfig';
import { journalKey } from '@/core/game/journal/journal';
import { useGameClosed } from '@/core/account/billing/useLimits';
import { gameOpens, gameState, openingDay, useAvailability } from '@/core/app/availability';
import { GameIcon } from '@/components/ui/GameIcon';
import { cn } from '@/core/utils/cn';
import { ClosedGameModal } from './ClosedGameModal';
import { cardArt } from './cardArt';
import type { CatalogEntry } from './catalog';
import styles from './TaskCard.module.css';

interface TaskCardProps {
  entry: CatalogEntry;
  /** Opens the learning-path map for this card. */
  onStart: (entry: CatalogEntry) => void;
}

/** Catalog card: the game's name on top, its picture below. A tap on the name reads it; a tap anywhere else reads it and opens the game. */
// forwardRef: AnimatePresence (popLayout) measures the card as it leaves.
export const TaskCard = forwardRef<HTMLElement, TaskCardProps>(function TaskCard({ entry, onStart }, ref) {
  const t = useT();
  const lang = useLang();
  const say = useSayT('selections', lang);
  const showText = useShowText();
  const announce = useVoiceSpeak('selections');
  const { module, sub } = entry;
  const gameId = `${module.id}:${sub.id}`;

  // Publication status comes from the game's publish date (PRD v4.0 §1.2) —
  // unless the owner has marked the game «soon» here (`/admin/settings/plans`).
  const heldBack = useAvailability((a) => gameState(a, module.id, sub.id) === 'soon');
  // …and when the owner set the day it opens on, the card says which.
  const opensOn = useAvailability((a) => gameOpens(a, module.id, sub.id));
  const opensText = opensOn ? openingDay(opensOn, lang) : null;
  const status = heldBack ? 'soon' : gameStatus(sub);
  const locked = status === 'soon';
  // Closed in the family's plan: a lock, and a window that says so kindly.
  const closed = useGameClosed(gameId) && !locked;
  const [closedOpen, setClosedOpen] = useState(false);
  const free = isFreePlay(sub);
  // A journal: how many days the child has noted.
  const journal = isJournal(sub);
  const daysNoted = useGameStore((s) => Object.keys(s.journals[journalKey(module.id, sub.id)] ?? {}).length);
  // A path game: how much of its path is walked, shown as a small bar without numbers.
  const country = useGameStore(childCountryOf);
  const art = cardArt(gameId, country);
  const share = useGameStore((s) => (free || journal ? 0 : pathShare(s.progress, module.id, sub.id, subSteps(sub, country))));

  const start = () => {
    if (locked) {
      if (opensText) say('hub.card.comingOn', { name: sub.label, date: opensText });
      else say('hub.card.comingSoon', { name: sub.label });
      return;
    }
    if (closed) {
      setClosedOpen(true);
      return;
    }
    // The title on the card is in the screen's language, and is read in it.
    announce(sub.label, lang);
    onStart(entry);
  };

  const onKey = (e: KeyboardEvent<HTMLElement>) => {
    if (e.target !== e.currentTarget) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      start();
    }
  };

  const label = closed
    ? t('hub.closed.label', { name: sub.label })
    : locked
      ? opensText
        ? t('hub.card.opensLabel', { name: sub.label, date: opensText })
        : t('hub.card.soonLabel', { name: sub.label })
      : journal
        ? t('hub.card.observeLabel', { name: sub.label })
        : free
          ? t('hub.card.playLabel', { name: sub.label })
          : t('hub.card.pathLabel', { name: sub.label });

  return (
    <motion.article
      ref={ref}
      data-game={gameId}
      role="button"
      tabIndex={0}
      aria-label={label}
      aria-disabled={locked}
      className={cn(styles.card, !showText && styles.compact, locked && styles.locked, closed && styles.closed, !free && !journal && !locked && styles.withProgress)}
      // The window of a closed game is drawn elsewhere: taps inside it are not the card's.
      onClick={(e) => e.currentTarget.contains(e.target as Node) && start()}
      onKeyDown={onKey}
      // Only the place glides, never the size: a card that grew (a font that
      // arrived late, a longer title) used to be stretched into its new shape.
      layout="position"
      initial={{ opacity: 0, y: 20, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      whileTap={{ scale: 0.97 }}
      // The entrance may spring; a card changing places glides instead — a
      // spring made it leap up the page.
      transition={{ type: 'spring', stiffness: 260, damping: 22, layout: { duration: 0.6, ease: [0.3, 0, 0.2, 1] } }}
    >
      {status === 'new' && !closed && (
        <span className={styles.badgeNew} aria-label={t('hub.card.newLabel')}>
          {t('hub.card.new')}
        </span>
      )}
      {locked && <span className={styles.badgeSoon}>{opensText ?? t('common.soon')}</span>}

      {/* The title only says the name (Tap-to-Read); the rest of the card opens the game. */}
      {showText && (
        <h3
          className={styles.title}
          onClick={(e) => {
            e.stopPropagation();
            announce(sub.label, lang);
          }}
        >
          {sub.label}
        </h3>
      )}

      {/* A card under a filter (locked, closed) keeps its picture still:
          a filter is worked out again on every frame of what moves inside it. */}
      <span
        className={cn(styles.picture, !locked && !closed && 'loop-sway')}
        style={{ '--loop': '3.4s', '--loop-y': '-3px', '--loop-rot': '2deg' } as CSSProperties}
        aria-hidden
      >
        {art ? <img src={art} alt="" draggable={false} loading="lazy" /> : <GameIcon emoji={sub.icon} flag={sub.group?.icon} />}
      </span>

      {!free && !journal && !locked && (
        <span className={styles.progress} aria-hidden>
          <span className={styles.progressFill} style={{ transform: `scaleX(${share.toFixed(3)})` }} />
        </span>
      )}

      {journal && daysNoted > 0 && (
        <span className={styles.note} aria-hidden>
          📒 {daysNoted}
        </span>
      )}
      <ClosedGameModal gameId={gameId} open={closedOpen} onClose={() => setClosedOpen(false)} />
    </motion.article>
  );
});
