import { lazy, Suspense, useState } from 'react';
import type { StarPathMapProps } from './pathShared';
import styles from './StarPathMap.module.css';

export { cornerOf } from './pathShared';

/** three.js comes with the path's own chunk: only a page that draws the path loads it. */
const StarPathGL = lazy(() => import('./pathGL/StarPathGL').then((m) => ({ default: m.StarPathGL })));

/**
 * The star path of a game (`docs/architecture/star-path.md`), drawn by the GPU (`pathGL/`, WebGL 2). When the
 * browser takes WebGL away and gives it back, the path is drawn anew on a new canvas.
 */
export function StarPathMap(props: StarPathMapProps) {
  const [round, setRound] = useState(0);
  return (
    <Suspense fallback={<div className={styles.map} style={{ height: '100dvh' }} />}>
      <StarPathGL key={round} {...props} onBack={() => setRound((r) => r + 1)} />
    </Suspense>
  );
}
