import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { forgetWantedGame, wantedGame } from '@/core/app/wantedGame';
import { useGameStore } from '@/core/child/store/useGameStore';
import { moduleRegistry } from '@/core/game/kernel/ModuleRegistry';
import { useGameLang, useT } from '@/core/translator';
import styles from './Parent.module.css';

/**
 * The game the family chose on the site before signing up (`core/app/wantedGame.ts`) — waiting at the top of the
 * cabinet: with a child, a button opens it for them (in the child's game, signed in as that child); without one,
 * it says the game opens once a profile is made below. Opening or closing it forgets the game.
 */
export function WantedGameBanner({ onOpen }: { onOpen: (path: string) => void }) {
  const t = useT();
  const lang = useGameLang();
  const activeChildId = useGameStore((s) => s.activeChildId);
  const [game, setGame] = useState(wantedGame);
  if (!game) return null;
  const sub = moduleRegistry.get(game.module, lang)?.subCategories.find((candidate) => candidate.id === game.sub);
  if (!sub) return null;
  const done = () => {
    forgetWantedGame();
    setGame(null);
  };
  return (
    <section className={`${styles.section} ${styles.wanted}`} role="status">
      <p>{activeChildId ? t('parent.wanted.ready', { game: sub.label }) : t('parent.wanted.addChild', { game: sub.label })}</p>
      <div className={styles.actions}>
        {activeChildId && (
          <Button
            size="sm"
            icon="🎮"
            onClick={() => {
              onOpen(`/play/${game.module}/${game.sub}`);
              done();
            }}
          >
            {t('parent.wanted.open')}
          </Button>
        )}
        <Button size="sm" variant="ghost" onClick={done}>
          {t('parent.wanted.dismiss')}
        </Button>
      </div>
    </section>
  );
}
