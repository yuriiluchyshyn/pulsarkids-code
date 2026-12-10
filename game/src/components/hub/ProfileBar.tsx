import { ChildAvatar } from '@/components/avatar/ChildAvatar';
import { CreatureArt } from '@/components/world/art/WorldArt';
import { useLang, useT } from '@/core/translator';
import { useBalance } from '@/core/child/world/useBalance';
import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { childCountryOf, useGameStore } from '@/core/child/store/useGameStore';
import { useActiveTheme } from '@/core/theme/useActiveTheme';
import { useShowText } from '@/core/app/ui/useUiPrefs';
import { useSound } from '@/core/audio/useSound';
import { keysOf } from '@/core/child/world/games';
import { KEY } from '@/core/child/world/stations';
import { PLANET_COUNT, planetResidents, residentCount } from '@/core/child/world/world';
import { useNavigate } from 'react-router-dom';
import { ChildDrawer } from './ChildDrawer';
import styles from './ProfileBar.module.css';

/**
 * The hub's top (`docs/architecture/hub-scene.md`): one pill with the child's avatar (tap → profile + goals drawer),
 * the keys of knowledge (→ the stations of «Мій світ», where keys open them), the artifacts (→ «Мій світ», where
 * they buy buildings) and the residents who came to live there (→ «Мій світ»); the greeting under it. On the right
 * — the way into «Мій світ». Settings are in the avatar's drawer.
 */
export function ProfileBar() {
  const t = useT();
  const lang = useLang();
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
  const residentLook = useMemo(() => planetResidents(1, lang)[0]?.look, [lang]);
  const theme = useActiveTheme();
  const showText = useShowText();
  const { play } = useSound();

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
      <div className={styles.left}>
        <div className={styles.pill}>
          <motion.button className={styles.avatar} whileTap={{ scale: 0.94 }} onClick={openDrawer} aria-label={t('hub.profile.open')} data-tip="profile">
            <ChildAvatar size={48} />
          </motion.button>

          {/* Keys of knowledge — what opens the stations of «Мій світ». */}
          <motion.button className={styles.count} whileTap={{ scale: 0.9 }} onClick={openStations} aria-label={t('hub.profile.keys', { count: keys })} data-tip="keys">
            <span className={`${styles.countIcon} emoji`} aria-hidden>
              {KEY}
            </span>
            <span className={styles.countValue}>{keys}</span>
          </motion.button>

          <motion.button
            className={styles.count}
            whileTap={{ scale: 0.9 }}
            onClick={openWorld}
            aria-label={t('hub.profile.purse', { name: theme.artifact.name, count: artifacts })}
            data-tip="artifacts"
          >
            <span className={`${styles.countIcon} emoji`} aria-hidden>
              {theme.artifact.emoji}
            </span>
            <span className={styles.countValue}>{artifacts}</span>
          </motion.button>

          <motion.button className={styles.count} whileTap={{ scale: 0.9 }} onClick={openWorld} aria-label={t('hub.profile.residents', { count: residents })} data-tip="residents">
            {residentLook && <CreatureArt look={residentLook} size="1.5em" className={styles.countIcon} />}
            <span className={styles.countValue}>{residents}</span>
          </motion.button>
        </div>

        {showText && <p className={styles.greet}>{t('hub.greet', { name: profile.name })}</p>}
      </div>

      <div className={styles.right}>
        <motion.button className={styles.world} whileTap={{ scale: 0.94 }} onClick={openWorld} aria-label={t('page.world')}>
          <span className={`${styles.worldIcon} emoji loop-bob`} aria-hidden>
            🛸
          </span>
          {showText && <span className={styles.worldName}>{t('page.world')}</span>}
        </motion.button>
      </div>

      <ChildDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />
    </div>
  );
}
