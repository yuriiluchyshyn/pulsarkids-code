import { ChildAvatar } from '@/components/avatar/ChildAvatar';
import { useT } from '@/core/translator';
import { useBalance } from '@/core/child/world/useBalance';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { childCountryOf, useGameStore } from '@/core/child/store/useGameStore';
import { useActiveTheme } from '@/core/theme/useActiveTheme';
import { useShowText } from '@/core/app/ui/useUiPrefs';
import { useSound } from '@/core/audio/useSound';
import { keysOf } from '@/core/child/world/games';
import { KEY } from '@/core/child/world/stations';
import { useNavigate } from 'react-router-dom';
import { ChildDrawer } from './ChildDrawer';
import styles from './ProfileBar.module.css';

/**
 * Status row: the child's name (tap → profile + goals drawer), the keys of knowledge (tap → the stations of
 * «Мій світ», where keys open them) and the artifact purse, which opens «Мій світ», where artifacts are spent
 * on buildings and decorations. (The treasure basket «0/8» stood where the keys are until 2026-11-21 — the
 * owner had it taken away: the keys are what a child earns on the path and spends.)
 */
export function ProfileBar() {
  const t = useT();
  const profile = useGameStore((s) => s.profile);
  // What is in the purse now (earned − spent on the planet).
  const artifacts = useBalance();
  const keys = useGameStore((s) => keysOf(s.progress, s.treasures, childCountryOf(s)));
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
      <motion.button
        className={styles.identity}
        whileTap={{ scale: 0.96 }}
        onClick={openDrawer}
        aria-label={t('hub.profile.open')}
        data-tip="profile"
      >
        <ChildAvatar size={44} />
        {showText && <span className={styles.name}>{profile.name}</span>}
        <span className={styles.caret} aria-hidden>
          ▾
        </span>
      </motion.button>

      <div className="spacer" />

      <div className={styles.badges}>
        {/* Keys of knowledge — what opens the stations of «Мій світ». */}
        <motion.button
          className={styles.badge}
          whileTap={{ scale: 0.9 }}
          onClick={openStations}
          aria-label={t('hub.profile.keys', { count: keys })}
          data-tip="keys"
        >
          <span className={`${styles.badgeIcon} emoji`} aria-hidden>
            {KEY}
          </span>
          <span className={styles.badgeCount}>{keys}</span>
        </motion.button>

        {/* The purse — the one way into «Мій світ», where artifacts buy buildings
            and decorations. (A second badge with the dream build used to open
            the same page; one door is enough, and the name gets the room.) */}
        <motion.button
          className={`${styles.badge} ${styles.piggy}`}
          whileTap={{ scale: 0.9 }}
          onClick={openWorld}
          aria-label={t('hub.profile.purse', { name: theme.artifact.name, count: artifacts })}
          data-tip="artifacts"
        >
          <span className={`${styles.badgeIcon} emoji`} aria-hidden>
            {theme.artifact.emoji}
          </span>
          <strong className={styles.badgeCount}>{artifacts}</strong>
        </motion.button>
      </div>

      <ChildDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />
    </div>
  );
}
