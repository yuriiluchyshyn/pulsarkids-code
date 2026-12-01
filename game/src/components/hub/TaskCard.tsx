import { FeatureIcon } from '@/components/ui/FeatureIcon';
import { useLang, useT } from '@/core/translator';
import { useSayT } from '@/core/audio/useSpeech';
import { forwardRef, useState, type CSSProperties } from 'react';
import { motion } from 'framer-motion';
import { useActiveTheme } from '@/core/theme/useActiveTheme';
import { useShowText } from '@/core/app/ui/useUiPrefs';
import { useVoiceSpeak } from '@/core/audio/useSpeech';
import { childCountryOf, useGameStore } from '@/core/child/store/useGameStore';
import { subSteps, pathKey } from '@/core/child/progress/path';
import { difficultyRange, gameStatus, isFreePlay, isJournal } from '@/core/game/kernel/gameConfig';
import { journalKey } from '@/core/game/journal/journal';
import { useGameClosed } from '@/core/account/billing/useLimits';
import { gameOpens, gameState, openingDay, useAvailability } from '@/core/app/availability';
import { DIFFICULTY_AGES } from '@/core/game/kernel/types';
import { Button } from '@/components/ui/Button';
import { GameIcon } from '@/components/ui/GameIcon';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { cn } from '@/core/utils/cn';
import { ClosedGameModal } from './ClosedGameModal';
import type { CatalogEntry } from './catalog';
import styles from './TaskCard.module.css';

interface TaskCardProps {
  entry: CatalogEntry;
  /** Opens the learning-path map for this card. */
  onStart: (entry: CatalogEntry) => void;
  /** Outside the chosen star filter: quieter, but still fully playable. */
  dimmed?: boolean;
}

/** Catalog card: subject icon, path progress, and a button to open the path. */
// forwardRef: AnimatePresence (popLayout) measures the card as it leaves.
export const TaskCard = forwardRef<HTMLElement, TaskCardProps>(function TaskCard({ entry, onStart, dimmed = false }, ref) {
  const t = useT();
  const lang = useLang();
  const say = useSayT('selections', lang);
  const theme = useActiveTheme();
  const showText = useShowText();
  const announce = useVoiceSpeak('selections');
  const { module, sub } = entry;

  // The path of the child's country, where the game's content differs by country (`SubCategory.stepsFor`).
  const totalSteps = subSteps(sub, useGameStore(childCountryOf));
  // Clamped: a saved step may exceed a path that was shortened in a release.
  const step = Math.min(useGameStore((s) => s.progress[pathKey(module.id, sub.id)] ?? 1), totalSteps);

  // Publication status comes from the game's publish date (PRD v4.0 §1.2) —
  // unless the owner has marked the game «soon» here (`/admin/settings/plans`).
  const heldBack = useAvailability((a) => gameState(a, module.id, sub.id) === 'soon');
  // …and when the owner set the day it opens on, the card says which.
  const opensOn = useAvailability((a) => gameOpens(a, module.id, sub.id));
  const opensText = opensOn ? openingDay(opensOn, lang) : null;
  const status = heldBack ? 'soon' : gameStatus(sub);
  const locked = status === 'soon';
  // Closed in the family's plan: a lock, and a window that says so kindly.
  const closed = useGameClosed(`${module.id}:${sub.id}`) && !locked;
  const [closedOpen, setClosedOpen] = useState(false);
  // Free play: no ladder to show — the card opens straight into the game.
  const free = isFreePlay(sub);
  const taskCount = free ? (module.taskCount?.(sub.id) ?? 0) : 0;
  // A journal: how many days the child has noted.
  const journal = isJournal(sub);
  const daysNoted = useGameStore((s) => Object.keys(s.journals[journalKey(module.id, sub.id)] ?? {}).length);
  const [minStars, maxStars] = difficultyRange(sub);
  const ages =
    t('ages.range', { from: DIFFICULTY_AGES[minStars][0], to: DIFFICULTY_AGES[maxStars][1] });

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

  return (
    <motion.article
      ref={ref}
      data-game={`${entry.module.id}:${sub.id}`}
      className={cn(styles.card, !showText && styles.compact, locked && styles.locked, closed && styles.closed, dimmed && styles.dimmed)}
      aria-disabled={locked}
      // A closed game is opened by a tap anywhere on its card — the window, which is drawn elsewhere, not counted.
      onClick={closed ? (e) => e.currentTarget.contains(e.target as Node) && setClosedOpen(true) : undefined}
      // Only the place glides, never the size: a card that grew (a font that
      // arrived late, a longer title) used to be stretched into its new shape.
      layout="position"
      initial={{ opacity: 0, y: 20, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      // The entrance may spring; a card changing places (the star filter
      // re-sorts the grid) glides instead — a spring made it leap up the page.
      transition={{ type: 'spring', stiffness: 260, damping: 22, layout: { duration: 0.6, ease: [0.3, 0, 0.2, 1] } }}
    >
      {closed && <FeatureIcon id="lock" className={styles.closedMark} />}
      {status === 'new' && !closed && (
        <span className={styles.badgeNew} aria-label={t('hub.card.newLabel')}>
          {t('hub.card.new')}
        </span>
      )}
      {locked && <span className={styles.badgeSoon}>{opensText ? t('hub.card.opens', { date: opensText }) : t('common.soon')}</span>}

      <div className={styles.top}>
        {/* A card under a filter (locked, toned down) keeps its pictogram
            still: a filter is worked out again on every frame of what moves
            inside it. */}
        <span
          className={cn(styles.icon, !locked && !dimmed && !closed && 'loop-sway')}
          style={{ '--loop': '3.4s', '--loop-y': '-3px', '--loop-rot': '5deg' } as CSSProperties}
          aria-hidden
        >
          <GameIcon emoji={sub.icon} flag={sub.group?.icon} />
        </span>
        {showText && (
          <div className={styles.titleBlock}>
            <h3 className={styles.title}>{sub.label}</h3>
            <p className={styles.blurb}>{sub.blurb}</p>
          </div>
        )}
      </div>

      {/* Difficulty marking: 1–3 stars ↔ age band (PRD v4.0 §1.2). */}
      <div
        className={styles.stars}
        role="img"
        aria-label={minStars === maxStars ? t('hub.card.difficulty', { stars: minStars, ages }) : t('hub.card.difficultyRange', { from: minStars, to: maxStars, ages })}
      >
        {[1, 2, 3].map((n) => (
          <span
            key={n}
            className={cn(styles.star, n <= minStars && styles.starOn, n > minStars && n <= maxStars && styles.starHalf)}
            aria-hidden
          >
            ★
          </span>
        ))}
        {showText && <span className={styles.ages}>{ages}</span>}
      </div>

      {journal ? (
        <p className={styles.freeNote}>
          <span className="emoji" aria-hidden>
            📒
          </span>
          {showText && ` ${daysNoted > 0 ? t('hub.card.journalDays', { count: daysNoted }) : t('hub.card.journal')}`}
          {!showText && daysNoted > 0 && ` ${daysNoted}`}
        </p>
      ) : free ? (
        <p className={styles.freeNote} data-read={taskCount > 0 ? t('hub.card.freeCountSaid', { count: taskCount }) : undefined}>
          <span className="emoji" aria-hidden>
            ♾️
          </span>
          {showText && ` ${taskCount > 0 ? t('hub.card.freeCount', { count: taskCount }) : t('hub.card.free')}`}
          {!showText && taskCount > 0 && ` ${taskCount}`}
        </p>
      ) : (
      <div className={styles.pathRow}>
        <span className={`${styles.pathMascot} emoji`} aria-hidden>
          {theme.mascot.emoji}
        </span>
        <div className={styles.pathBar}>
          <ProgressBar
            value={step / totalSteps}
            label={showText ? t('hub.card.step', { step, total: totalSteps }) : undefined}
            said={step > 1 ? t('hub.card.stepSaid', { count: step - 1, total: totalSteps }) : t('hub.card.stepSaidStart', { total: totalSteps })}
          />
        </div>
      </div>
      )}

      {closed ? (
        <Button icon={<FeatureIcon id="lock" />} variant="ghost" block onClick={start} ariaLabel={t('hub.closed.label', { name: sub.label })}>
          {showText ? t('hub.closed.short') : ''}
        </Button>
      ) : locked ? (
        <Button
          icon={<FeatureIcon id={opensText ? 'calendar' : 'lock'} />}
          variant="ghost"
          block
          onClick={start}
          ariaLabel={opensText ? t('hub.card.opensLabel', { name: sub.label, date: opensText }) : t('hub.card.soonLabel', { name: sub.label })}
        >
          {showText ? (opensText ?? t('common.soon')) : ''}
        </Button>
      ) : (
        <Button
          icon={journal ? '🔍' : free ? '▶️' : '🗺️'}
          block
          onClick={start}
          ariaLabel={journal ? t('hub.card.observeLabel', { name: sub.label }) : free ? t('hub.card.playLabel', { name: sub.label }) : t('hub.card.pathLabel', { name: sub.label })}
        >
          {showText ? (journal ? t('hub.card.observe') : free ? t('common.play') : t('hub.card.myPath')) : ''}
        </Button>
      )}
      <ClosedGameModal gameId={`${module.id}:${sub.id}`} open={closedOpen} onClose={() => setClosedOpen(false)} />
    </motion.article>
  );
});
