import { useCallback, useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useGameLang, useLang, useT } from '@/core/translator';
import { usePageMeta } from '@/core/app/seo/usePageMeta';
import { moduleRegistry } from '@/core/game/kernel/ModuleRegistry';
import { titleFor } from '@/core/game/kernel/types';
import { childCountryOf, useGameStore } from '@/core/child/store/useGameStore';
import { pathKey, reachedStep, subSteps } from '@/core/child/progress/path';
import { nextFolk, residentFoundAt, type FolkDef } from '@/core/child/world/world';
import { hasResident } from '@/core/child/progress/keySteps';
import { systemOf } from '@/core/child/world/system';
import { GALAXIES } from '@/core/game/galaxies';
import { useHubState } from '@/core/app/ui/useHubState';
import { useActiveTheme } from '@/core/theme/useActiveTheme';
import { useSound } from '@/core/audio/useSound';
import type { PathNodeLayout } from '@/core/child/progress/pathLayout';
import { StarPathMap } from '@/components/hub/StarPathMap';
import { pathArt } from '@/components/hub/pathArt';
import { bottomOf, cornerOf } from '@/components/hub/pathShared';
import { useScreenBottom } from '@/components/hub/useScreenBottom';
import { GalaxyBackground } from '@/components/hub/GalaxyBackground';
import { PathOrbit } from '@/components/hub/PathOrbit';
import { usePathView } from '@/core/app/hub/usePathView';
import { hasOwnScenery } from '@/components/theme/ThemeDecor';
import { BackButton } from '@/components/ui/BackButton';
import styles from './PathPage.module.css';

const SPARKLE_D = 'M12 0C12.9 7.6 16.4 11.1 24 12 16.4 12.9 12.9 16.4 12 24 11.1 16.4 7.6 12.9 0 12 7.6 11.1 11.1 7.6 12 0Z';

/** The play mark of the round button, until its drawn picture is cut (`pathArt('play')`). */
function PlayMark() {
  return (
    <svg viewBox="0 0 24 24" width="36" height="36" aria-hidden focusable="false">
      <path d="M8 4.8c0-1.2 1.3-1.9 2.3-1.3l10 6.6c.9.6.9 2 0 2.6l-10 6.6c-1 .6-2.3-.1-2.3-1.3z" fill="currentColor" />
    </svg>
  );
}

/**
 * A game's star path, on a screen of its own (`docs/architecture/star-path.md`): the greeting and «back» on top,
 * the path over the whole sky, «more games» under its first star, and the round play button in the bottom-right
 * corner — it starts the chosen step (the child's own, or a passed one tapped to play again).
 */
export function PathPage() {
  const t = useT();
  const navigate = useNavigate();
  const { moduleId = '', subId = '' } = useParams();
  const module = moduleRegistry.get(moduleId, useLang());
  const found = module?.subCategories.find((s) => s.id === subId);
  const country = useGameStore(childCountryOf);
  const sub = found && { ...found, label: titleFor(found, country) };
  usePageMeta({ title: sub ? `${sub.label} · ${module?.title}` : t('page.game') });

  const theme = useActiveTheme();
  const { play, chime } = useSound();
  const name = useGameStore((s) => s.profile.name);
  const game = pathKey(moduleId, subId);
  const current = useGameStore((s) => s.progress[game] ?? 1);
  const best = useGameStore((s) => reachedStep(s.progress, moduleId, subId));
  const totalSteps = sub ? subSteps(sub, country) : 0;
  const step = Math.min(current, Math.max(1, totalSteps));

  // The residents the steps ahead would bring, in order: the next faces of the planet the child is on now.
  const lang = useGameLang();
  const progress = useGameStore((s) => s.progress);
  const treasures = useGameStore((s) => s.treasures);
  const residentAt = useMemo(() => {
    const { frontier } = systemOf({ progress, treasures });
    return (at: number): FolkDef | undefined => {
      // A passed step shows whom it brought; the steps ahead, the faces the planet still needs, in path order.
      if (at < best) return residentFoundAt(progress, game, at, lang);
      let ahead = 0;
      for (let s = best; s < at; s++) if (hasResident(game, s, totalSteps)) ahead += 1;
      return nextFolk(progress, frontier, lang, ahead);
    };
  }, [progress, treasures, lang, game, best, totalSteps]);

  const input = useMemo(
    () => ({ gameId: game, totalSteps, currentStep: step, bestStep: best, residents: true }),
    [game, totalSteps, step, best],
  );

  const [selected, setSelected] = useState(step);
  // Pinned to the bottom of what is really on screen: a phone's bars never cover half of it.
  const screenBottom = useScreenBottom();
  const view = usePathView();

  // The time bar over this screen lets the sky through (`TimeHeader.module.css`).
  useEffect(() => {
    document.documentElement.dataset.pathScreen = 'on';
    return () => {
      delete document.documentElement.dataset.pathScreen;
    };
  }, []);
  const select = (n: number) => {
    if (n > step) return;
    play('tap');
    chime(n % 6);
    setSelected(n);
  };

  const backToHub = () => {
    const galaxy = GALAXIES.find((g) => g.moduleId === moduleId);
    if (galaxy) useHubState.getState().setGalaxy(galaxy.id);
    navigate('/', { state: { focusGame: game } });
  };

  const labelOf = useCallback(
    (n: PathNodeLayout) => {
      const r = n.reward;
      return [
        t('path.step', { n: n.step }),
        n.isCheckpoint ? t('path.checkpoint') : '',
        n.state === 'current' ? t('path.current') : n.state === 'future' ? t('path.locked') : '',
        r?.kind === 'chest' ? t('path.chest') : '',
        r?.kind === 'key' ? t('path.key') : '',
        r?.kind === 'resident' && residentAt(n.step) ? t('path.resident', { name: residentAt(n.step)!.name }) : '',
      ].join('');
    },
    [t, residentAt],
  );

  if (!module || !sub || totalSteps === 0) {
    return (
      <div className="page center" style={{ minHeight: '60dvh' }}>
        <div className="stack" style={{ textAlign: 'center' }}>
          <p>{t('page.gameNotFound')}</p>
          <BackButton onClick={() => navigate('/')} label={t('game.back')} />
        </div>
      </div>
    );
  }

  const playArt = pathArt('play');

  return (
    <>
      {!hasOwnScenery(theme.id) && <GalaxyBackground drift={view.sky.drift} />}
      <PathOrbit />
      <div className={styles.page} data-galaxy={moduleId} data-wide={view.page.maxWidth ? undefined : 'true'} style={{ maxWidth: view.page.maxWidth || 'none' }}>
        <span className={styles.nebula} aria-hidden />
        <header className={styles.head}>
          <div className={styles.titles}>
            <h1 className={styles.hello}>
              {t('hub.greet', { name })}
              <svg viewBox="0 0 24 24" width="22" height="22" className={styles.helloStar} aria-hidden focusable="false">
                <path d={SPARKLE_D} />
              </svg>
            </h1>
          </div>
          <BackButton onClick={backToHub} label={t('game.back')} />
        </header>

        <StarPathMap input={input} residentAt={residentAt} selected={selected} onSelect={select} labelOf={labelOf} />

      </div>

      {/* On <body>: `position: fixed` keeps it in the corner of the screen whatever the page around it does. */}
      {createPortal(
        <span
          className={`${styles.playAt} loop-breathe`}
          style={{ opacity: view.play.opacity, top: bottomOf(view, screenBottom, view.play.size), right: cornerOf(view, 'right') }}
        >
          <motion.button
            type="button"
            className={playArt ? styles.playArt : styles.play}
            style={{ width: view.play.size, height: view.play.size }}
            whileTap={{ scale: 0.9, transition: { duration: 0.1 } }}
            onClick={() => navigate(`/play/${moduleId}/${subId}?step=${selected}`)}
            aria-label={t('path.play', { n: selected })}
          >
            {playArt ? <img src={playArt} alt="" draggable={false} /> : <PlayMark />}
          </motion.button>
        </span>,
        document.body,
      )}
    </>
  );
}
