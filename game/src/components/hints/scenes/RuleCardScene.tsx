import type { RuleCardScene as RuleCardSpec } from '@/core/game/hints/types';
import { Glyphs } from '@/components/templates/parts';
import styles from './RuleCardScene.module.css';

/**
 * The rule card of a path of numbers, under the words that say it («Зоряна Стежка», «Числовий лабіринт»): numbers that
 * fit the rule, or the stars walked so far with every hop written between them and a «?» where the next one goes.
 */
export function RuleCardScene({ scene }: { scene: RuleCardSpec }) {
  return (
    <div className={styles.scene}>
      {scene.strip ? (
        <span className={styles.strip}>
          {scene.strip.stars.map((label, i) => (
            <span key={i} className={styles.stripStep}>
              {i > 0 && <small>{scene.strip!.hops[i - 1]}</small>}
              <b>
                <Glyphs glyphs={label} />
              </b>
            </span>
          ))}
          <span className={styles.stripStep}>
            <small>{scene.strip.hops[scene.strip.stars.length - 1]}</small>
            <b>?</b>
          </span>
        </span>
      ) : (
        scene.sample && (
          <span className={styles.sample}>
            <Glyphs glyphs={scene.sample} />
          </span>
        )
      )}
    </div>
  );
}
