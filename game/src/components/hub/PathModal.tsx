import { useGameLang, useT } from '@/core/translator';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { childCountryOf, useGameStore } from '@/core/child/store/useGameStore';
import { useActiveTheme } from '@/core/theme/useActiveTheme';
import { useSound } from '@/core/audio/useSound';
import { subSteps, pathKey, reachedStep } from '@/core/child/progress/path';
import { isCheckpointStep } from '@/core/game/engine/recall';
import { giftTierOf, hasChest, type GiftTier } from '@/core/child/progress/pathStops';
import { hasKey, hasResident } from '@/core/child/progress/keySteps';
import { GROWN_FROM_STEP, planetResidents, residentKindOf } from '@/core/child/world/world';
import { systemOf } from '@/core/child/world/system';
import { CreatureArt } from '@/components/world/art/WorldArt';
import { KEY } from '@/core/child/world/stations';
import type { CatalogEntry } from './catalog';
import styles from './PathModal.module.css';

interface PathModalProps {
  entry: CatalogEntry | null;
  onClose: () => void;
  /** Start a session for this entry at the chosen step. */
  onPlay: (entry: CatalogEntry, step: number) => void;
}

/**
 * The mark of a checkpoint (every fifth level, `docs/architecture/checkpoint-review-levels.md`): two arrows going
 * round a star — «we come back to what we learned». Drawn, so it looks the same on every device.
 */
function CheckpointMark() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden focusable="false">
      <path d="M12 3.5a8.5 8.5 0 0 1 7.6 4.7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M20.4 4.6l-.6 3.9-3.8-.9" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M12 20.5a8.5 8.5 0 0 1-7.6-4.7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M3.6 19.4l.6-3.9 3.8.9" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M12 7.6l1.3 2.7 2.9.4-2.1 2 .5 2.9L12 14.2l-2.6 1.4.5-2.9-2.1-2 2.9-.4z" fill="currentColor" />
    </svg>
  );
}

const GIFT_EMOJI: Record<Exclude<GiftTier, null>, string> = {
  small: '🎀',
  big: '🎁',
  biggest: '🏆',
};

/**
 * Duolingo-style learning path: difficulty steps winding bottom→top. Steps are
 * themed collectibles with a progression gift every 5th (small 🎀), 10th (big
 * 🎁) and at the very end (biggest 🏆). The mascot sits on the current frontier;
 * the child may tap any step up to it to replay (higher ones are locked). Family
 * goals are NOT shown here — they live in the shared basket (Vault).
 */
export function PathModal({ entry, onClose, onPlay }: PathModalProps) {
  const t = useT();
  const theme = useActiveTheme();
  const { play, chime } = useSound();
  const current = useGameStore((s) =>
    entry ? (s.progress[pathKey(entry.module.id, entry.sub.id)] ?? 1) : 1,
  );

  // Rewards below the furthest step ever reached are picked up — even if the frontier was moved back.
  const reached = useGameStore((s) => (entry ? reachedStep(s.progress, entry.module.id, entry.sub.id) : 1));

  // The resident a step would bring: of the game's kind, from the planet the child is on now.
  const lang = useGameLang();
  const progress = useGameStore((s) => s.progress);
  const treasures = useGameStore((s) => s.treasures);
  const resident = useMemo(() => {
    if (!entry) return undefined;
    const { frontier } = systemOf({ progress, treasures });
    return planetResidents(frontier, lang).find((r) => r.kind === residentKindOf(entry.module.id));
  }, [entry, progress, treasures, lang]);

  const [selected, setSelected] = useState(current);
  const currentRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<HTMLDivElement>(null);

  // Reset the selection to the frontier each time the path opens.
  useEffect(() => {
    if (entry) setSelected(current);
  }, [entry, current]);

  // Hardest at top → easiest (1) at bottom, so the child climbs. Length is
  // per-adventure.
  const country = useGameStore(childCountryOf);
  const totalSteps = entry ? subSteps(entry.sub, country) : 0;
  const game = entry ? pathKey(entry.module.id, entry.sub.id) : '';
  const steps = useMemo(
    () => Array.from({ length: totalSteps }, (_, i) => totalSteps - i),
    [totalSteps],
  );

  // The path opens on the step the child stands on — set before the first
  // frame, and on the path alone: `scrollIntoView` a moment later scrolled every
  // box around it too, and jumped to a part of the path not drawn yet.
  useLayoutEffect(() => {
    const path = pathRef.current;
    const row = currentRef.current;
    if (!entry || !path || !row) return;
    path.scrollTop = row.offsetTop - path.offsetTop - (path.clientHeight - row.offsetHeight) / 2;
  }, [entry]);

  const selectStep = (n: number) => {
    if (n > current) return; // locked — can't jump ahead
    play('tap');
    chime(n % 6);
    setSelected(n);
  };

  return (
    <Modal fit open={entry !== null} onClose={onClose} title={entry ? entry.sub.label : ''} icon={entry?.sub.icon}>
      {entry && (
        <>
          <p className={styles.caption}>
            {t('path.caption', { chests: theme.chest.closed, key: KEY })} {t('path.residentCaption')}
          </p>

          <div className={styles.path} ref={pathRef}>
            {steps.map((n) => {
              const unlocked = n <= current;
              const isCurrent = n === current;
              const isSelected = n === selected;
              const offset = Math.sin(n * 0.6) * 32;
              const gift = giftTierOf(n, totalSteps);
              const chest = hasChest(n, totalSteps);
              // Every fifth level is a checkpoint: no new tasks, reminders of the levels before it.
              const checkpoint = isCheckpointStep(n);
              // A key of knowledge waits on this step — always a plain one, so its badge covers no gift and no chest.
              const key = hasKey(game, n, totalSteps);
              // A resident waits here — on a plain step too, and never where a key is.
              const comes = resident && hasResident(game, n, totalSteps) ? resident : undefined;
              const fruit = theme.pathIcons[n % theme.pathIcons.length];
              const content = isCurrent
                ? theme.mascot.emoji
                : gift
                  ? GIFT_EMOJI[gift]
                  : chest
                    ? theme.chest.closed
                    : fruit;

              return (
                <div
                  key={n}
                  className={styles.nodeRow}
                  style={{ transform: `translateX(${offset}px)` }}
                  ref={isCurrent ? currentRef : undefined}
                >
                  {/* Only the step the child stands on breathes — in CSS, on a
                      box of its own: the button keeps its transform for the tap. */}
                  <span className={isCurrent ? 'loop-breathe' : undefined}>
                  <motion.button
                    className={[
                      styles.node,
                      isCurrent ? styles.current : unlocked ? styles.done : styles.locked,
                      gift === 'biggest' ? styles.biggest : gift === 'big' ? styles.big : '',
                      chest && !isCurrent ? styles.chest : '',
                      checkpoint ? styles.checkpoint : '',
                      isSelected ? styles.selected : '',
                    ].join(' ')}
                    disabled={!unlocked}
                    data-checkpoint={checkpoint ? 'true' : undefined}
                    whileTap={unlocked ? { scale: 0.9, transition: { duration: 0.1 } } : undefined}
                    onClick={() => selectStep(n)}
                    aria-label={`${t('path.step', { n })}${checkpoint ? t('path.checkpoint') : ''}${isCurrent ? t('path.current') : chest ? t('path.chest') : unlocked ? '' : t('path.locked')}${key ? t('path.key') : ''}${comes ? t('path.resident', { name: comes.name }) : ''}`}
                  >
                    <span className="emoji" aria-hidden>
                      {content}
                    </span>
                    {!isCurrent && <span className={styles.badge}>{n}</span>}
                    {checkpoint && (
                      <span className={styles.checkpointMark} aria-hidden>
                        <CheckpointMark />
                      </span>
                    )}
                    {key && (
                      <span className={[styles.key, n < reached ? styles.keyTaken : ''].join(' ')} aria-hidden>
                        {KEY}
                      </span>
                    )}
                    {comes && (
                      <span className={[styles.key, styles.resident, n < reached ? styles.keyTaken : ''].join(' ')} aria-hidden>
                        <CreatureArt look={comes.look} big={n >= GROWN_FROM_STEP} />
                      </span>
                    )}
                  </motion.button>
                  </span>
                </div>
              );
            })}
          </div>

          <Button size="lg" icon="▶️" block onClick={() => onPlay(entry, selected)}>
            {t('common.play')}
          </Button>
        </>
      )}
    </Modal>
  );
}
