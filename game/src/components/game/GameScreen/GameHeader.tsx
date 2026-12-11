import { ArtifactIcon } from '@/components/art/ArtIcon';
import { useT } from '@/core/translator';
import type { CSSProperties } from 'react';
import { useBalance } from '@/core/child/world/useBalance';
import { useActiveTheme } from '@/core/theme/useActiveTheme';
import { cn } from '@/core/utils/cn';
import { GalaxyIcon } from '@/components/ui/GalaxyIcon';
import { BackButton } from '@/components/ui/BackButton';
import { Companion } from '../Companion';
import type { GameSession, Phase } from './types';
import styles from './GameHeader.module.css';

/**
 * The top of the game: the way back (the same `BackButton` as every page), the game's name, the purse — and in play
 * the race track, whose road is one segment per task under the flying mascot.
 * A task added while idling adds a segment, and all of them narrow to fit.
 */
export function GameHeader({ phase, galaxy, icon, label, session, progress, onExit }: { phase: Phase; galaxy: string; icon: string; label: string; session: GameSession; progress: number; onExit: () => void }) {
  const t = useT();
  const theme = useActiveTheme();
  // What is in the purse now (earned − spent on the planet).
  const artifacts = useBalance();
  const playing = phase === 'play';
  // The title may take two lines: it is sized by its longest line (a word, or half the name).
  const words = label.split(/\s+/);
  const chars = Math.max(...words.map((w) => w.length), words.length > 1 ? Math.ceil(label.length / 2) : label.length);
  return (
    <div className={cn(styles.header, playing && styles.headerPlay)}>
      <BackButton className={styles.back} onClick={onExit} label={t('game.back')} tip="home" />
      <div className={styles.headerMain}>
        <div className={styles.title} style={{ '--chars': chars + 2 } as CSSProperties}>
          <GalaxyIcon id={galaxy} emoji={icon} className={styles.titleIcon} />
          <span className={styles.titleText}>{label}</span>
        </div>
        {playing && (
          <div className={styles.track}>
            <Companion progress={progress}>
              <div
                className={styles.dots}
                data-tip="dots"
                role="img"
                aria-label={t('game.progress', { n: Math.min(session.solvedCount + 1, session.total), total: session.total })}
              >
                {Array.from({ length: session.total }, (_, i) => (
                  <span key={i} className={cn(styles.dot, i < session.solvedCount && styles.dotDone, i >= session.baseTotal && styles.dotExtra)} aria-hidden />
                ))}
              </div>
            </Companion>
          </div>
        )}
      </div>
      {playing && (
        <div className={styles.hud}>
          <div className={styles.hudArtifacts}>
            <span className="emoji" aria-hidden>
              <ArtifactIcon artifact={theme.artifact} />
            </span>{' '}
            {artifacts}
          </div>
        </div>
      )}
    </div>
  );
}
