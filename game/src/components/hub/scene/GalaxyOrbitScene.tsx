import { OrbitScene } from '@pulsar/orbit';
import type { CSSProperties } from 'react';
import { GalaxyIcon } from '@/components/ui/GalaxyIcon';
import { HUB_ORBIT } from '@/core/app/hub/orbitConfig';
import { useScreenMode } from '@/core/app/hub/screenMode';
import { useSound } from '@/core/audio/useSound';
import { useT } from '@/core/translator';
import type { HubSceneProps } from './types';
import styles from './GalaxyOrbitScene.module.css';

const isLite = () => typeof document !== 'undefined' && document.documentElement.dataset.perf === 'lite';

/**
 * The galaxy theme's hub scene: the planets on the orbit of `@pulsar/orbit`, configured by `HUB_ORBIT`. Here only
 * what is the game's own: the planets' pictures (from their files, `core/app/hub/planets/`) (or their drawn icons), their gentle bob, the tap's sound and the
 * screen reader's words.
 */
export function GalaxyOrbitScene({ planets, selectedId, onSelect }: HubSceneProps) {
  const t = useT();
  const { play } = useSound();
  const mode = useScreenMode();
  const items = planets.map((p) => ({ ...p, label: p.soon ? `${p.name}. ${t('common.soon')}` : p.name }));

  return (
    <OrbitScene
      className={styles.orbit}
      items={items}
      selectedId={selectedId}
      onSelect={(id) => {
        play('tap');
        onSelect(id);
      }}
      config={HUB_ORBIT[mode]}
      reduceMotion={isLite()}
      renderItem={(planet, { index, still }) => {
        return (
          <span
            className={`${styles.body} ${still ? '' : 'loop-bob'}`}
            style={{ '--loop': `${5 + (index % 4) * 0.7}s`, '--loop-y': '-5px', '--loop-delay': `${(index * 0.37) % 2}s` } as CSSProperties}
            aria-hidden
          >
            {planet.image ? <img src={planet.image} alt="" draggable={false} /> : <GalaxyIcon id={planet.id} emoji={planet.icon} className={styles.icon} />}
          </span>
        );
      }}
    />
  );
}
