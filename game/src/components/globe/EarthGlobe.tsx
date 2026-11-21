import { Component, lazy, Suspense, useState, type ReactNode } from 'react';
import { EarthGlobeV1 } from './EarthGlobeV1';
import type { EarthGlobeProps } from './types';
import { globeVersion } from './version';
import styles from './EarthGlobe.module.css';

export type { EarthGlobeProps, GlobeFlight, GlobeGlow, GlobeLayer, GlobeMarker, GlobePen } from './types';

/** Version 2 (three.js, ~600 KB) is fetched only when a globe of version 2 is first shown. */
const EarthGlobeV2 = lazy(() => import('./EarthGlobeV2').then((m) => ({ default: m.EarthGlobeV2 })));

/** A failed fetch of version 2 (offline, a stale build) draws version 1 instead. */
class FallBack extends Component<{ to: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: unknown) {
    console.warn('[globe] version 2 failed — drawing version 1', error);
    this.props.to();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/**
 * **The Earth as a globe — one module for every place that shows it** (the owner, 2026-11-21: «глобус має бути
 * глобальним модулем, бо ми його будемо багато де підключати і на ньому багато що малювати»). Two versions take the
 * same props (`types.ts`): version 1 (`EarthGlobeV1`, a flat canvas) and version 2 (`EarthGlobeV2`, a 3D globe on
 * react-globe.gl with stars behind it). Which one is drawn: `version.ts` (`DEFAULT_GLOBE_VERSION`, `?globe=1|2` on a
 * device); version 2 falls back to version 1 by itself without WebGL, when its code cannot be fetched or when the
 * browser takes WebGL away. A user of the globe never knows which one it got.
 */
export function EarthGlobe(props: EarthGlobeProps) {
  const [version, setVersion] = useState(globeVersion);
  if (version === 1) return <EarthGlobeV1 {...props} />;
  const toV1 = () => setVersion(1);
  return (
    <FallBack to={toV1}>
      <Suspense
        fallback={
          <div className={props.className ? `${styles.globe} ${props.className}` : styles.globe}>
            <span className={styles.loading}>🌍</span>
          </div>
        }
      >
        <EarthGlobeV2 {...props} onFail={toV1} />
      </Suspense>
    </FallBack>
  );
}
