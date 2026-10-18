import type { CSSProperties, ReactNode } from 'react';
import { PLANETS, loaderLabel, type SpaceLoaderSize } from '@pulsar/brand/space-loader';
import '@pulsar/brand/space-loader.css';
import styles from './SpaceLoader.module.css';

/**
 * The loading scene: the Solar System of the site's front page — the Sun and
 * eight planets, the nearer the faster (`@pulsar/brand/space-loader`, shared
 * with the site). Every wait shows it: `big` while the game starts (`index.html`
 * shows the same scene before the app boots, so there is no flash from one to
 * the other), `small` inside a page or a window (the plans, the payment, a sum
 * being worked out). `data-round` keeps the Minecraft theme, which squares
 * every corner, from turning the planets and their orbits into boxes.
 */
export function SpaceLoader({ label, size = 'big' }: { label?: string; size?: SpaceLoaderSize }) {
  return (
    <div className="space-loader" data-size={size} role="status" aria-live="polite" data-round>
      <div className="space-loader-system" aria-hidden>
        <span className="space-loader-sun" />
        {PLANETS.map((p) => (
          <span key={p.name} className="space-loader-orbit" style={{ '--d': p.d, '--t': p.t, '--from': p.from } as CSSProperties}>
            <i className={`space-loader-${p.name}`} />
          </span>
        ))}
      </div>
      {label && <p className="space-loader-label">{loaderLabel(label)}</p>}
    </div>
  );
}

/** A full screen of night sky with twinkling stars — the backdrop of the login — for loading and its errors. */
export function SpaceScreen({ children }: { children: ReactNode }) {
  return <div className={styles.screen}>{children}</div>;
}
