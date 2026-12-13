import { ArtIcon, ArtifactIcon } from '@/components/art/ArtIcon';
import { ChildAvatar } from '@/components/avatar/ChildAvatar';
import { useT } from '@/core/translator';
import { useBalance } from '@/core/child/world/useBalance';
import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { childCountryOf, useGameStore } from '@/core/child/store/useGameStore';
import { useActiveTheme } from '@/core/theme/useActiveTheme';
import { useShowText } from '@/core/app/ui/useUiPrefs';
import { useSound } from '@/core/audio/useSound';
import { keysOf } from '@/core/child/world/games';
import { PLANET_COUNT, residentCount } from '@/core/child/world/world';
import { useNavigate } from 'react-router-dom';
import { TimeBar } from '@/components/layout/TimeBar';
import { useChildClock } from '@/components/layout/TimeHeader';
import { useTimeBudget } from '@/core/child/time/screenTime';
import { ChildDrawer } from './ChildDrawer';
import styles from './ProfileBar.module.css';

/**
 * The hub's top (`docs/architecture/hub-scene.md`): one pill with the child's avatar on a medal (tap → profile + goals drawer),
 * the keys of knowledge (→ the stations of «Мій світ», where keys open them), the artifacts (→ «Мій світ», where
 * they buy buildings) and the residents who came to live there (→ «Мій світ»); the greeting under it (in the middle on a
 * tablet). Under the counts, as wide as they are, the play-time bar. On the right — the way into «Мій світ». Settings
 * are in the avatar's drawer.
 */
export function ProfileBar() {
  const t = useT();
  const profile = useGameStore((s) => s.profile);
  // What is in the purse now (earned − spent on the planet).
  const artifacts = useBalance();
  const keys = useGameStore((s) => keysOf(s.progress, s.treasures, childCountryOf(s)));
  const progress = useGameStore((s) => s.progress);
  // Everyone who lives in «Мій світ», on every planet.
  const residents = useMemo(() => {
    let sum = 0;
    for (let planet = 1; planet <= PLANET_COUNT; planet++) sum += residentCount(progress, planet);
    return sum;
  }, [progress]);
  // The badge's picture: the first resident of the first planet.
  const theme = useActiveTheme();
  const showText = useShowText();
  const { play } = useSound();

  // The play-time bar lies under the counts, as wide as they are (on other screens it is the strip at the top).
  const clock = useChildClock();
  const { fuelPct, inCooldown } = useTimeBudget();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const navigate = useNavigate();

  const openDrawer = () => {
    play('tap');
    setDrawerOpen(true);
  };
  const openWorld = () => {
    play('tap');
    navigate('/world');
  };
  const openStations = () => {
    play('tap');
    navigate('/world', { state: { scrollTo: 'world-stations' } });
  };

  return (
    <div className={styles.bar}>
      <div className={styles.pill}>
        {/* The avatar on a gold medal with two ribbons. */}
        <motion.button className={styles.medal} whileTap={{ scale: 0.94 }} onClick={openDrawer} aria-label={t('hub.profile.open')} data-tip="profile">
          <svg className={styles.ribbons} viewBox="0 0 60 30" aria-hidden>
            <path className={styles.ribbonBack} d="M14 0h14L20 28l-5-6-7 3z" />
            <path className={styles.ribbonBack} d="M32 0h14l6 25-7-3-5 6z" />
            <path className={styles.ribbonFront} d="M17 0h9l-7 22-3-4-4 2z" />
            <path className={styles.ribbonFront} d="M34 0h9l5 20-4-2-3 4z" />
          </svg>
          <span className={styles.medalRim}>
            <ChildAvatar size={50} />
          </span>
        </motion.button>

        <div className={styles.side}>
        <div className={styles.counts}>
          {/* Keys of knowledge — what opens the stations of «Мій світ». */}
          <motion.button className={styles.count} whileTap={{ scale: 0.9 }} onClick={openStations} aria-label={t('hub.profile.keys', { count: keys })} data-tip="keys">
            <span className={styles.chip}>
              <span className={`${styles.countIcon} ${styles.spin}`} aria-hidden>
                <ArtIcon id="key" />
              </span>
              <span className={styles.countValue}>{keys}</span>
            </span>
          </motion.button>

          <motion.button
            className={styles.count}
            whileTap={{ scale: 0.9 }}
            onClick={openWorld}
            aria-label={t('hub.profile.purse', { name: theme.artifact.name, count: artifacts })}
            data-tip="artifacts"
          >
            <span className={styles.chip}>
              <span className={`${styles.countIcon} ${styles.hop} emoji`} aria-hidden>
                <ArtifactIcon artifact={theme.artifact} />
              </span>
              <span className={styles.countValue}>{artifacts}</span>
            </span>
          </motion.button>

          <motion.button className={styles.count} whileTap={{ scale: 0.9 }} onClick={openWorld} aria-label={t('hub.profile.residents', { count: residents })} data-tip="residents">
            <span className={styles.chip}>
              <span className={`${styles.countIcon} ${styles.wave}`} aria-hidden>
                <ArtIcon id="resident" />
              </span>
              <span className={styles.countValue}>{residents}</span>
            </span>
          </motion.button>
        </div>
        {clock && (
          <div className={styles.time} aria-label={t('time.label')} data-tip="time">
            <TimeBar pct={fuelPct} resting={inCooldown} />
          </div>
        )}
        </div>
      </div>

      {showText && <p className={styles.greet}>{t('hub.greet', { name: profile.name })}</p>}

      {/* The way into «Мій світ»: the ship parked against a glass plate with the name. */}
      <motion.button className={styles.world} whileTap={{ scale: 0.95 }} onClick={openWorld} aria-label={t('page.world')}>
        {showText && <span className={styles.worldName}>{t('page.world')}</span>}
        <span className={`${styles.worldIcon} loop-bob`} aria-hidden>
          <ArtIcon id="ufo" />
        </span>
      </motion.button>

      <ChildDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />
    </div>
  );
}
