import { useEffect, useState, useSyncExternalStore, type RefObject } from 'react';
import { FRAME_GAP, motion } from './motion';

/**
 * How often a scene drawn frame by frame should draw now (ms between frames), or `null` when it should not
 * draw at all: the page is hidden or long untouched, a window covers the scene, or the scene (`box`) is off
 * the screen. A loop restarts when this changes and skips the frames that come sooner than the gap
 * (`frameDue`). See `motion.ts`.
 */
export function useFrameGap(box: RefObject<Element | null>): number | null {
  const pace = useSyncExternalStore(motion.subscribe, motion.pace, () => 'busy' as const);
  const covered = useSyncExternalStore(
    motion.subscribe,
    () => motion.covered(box.current),
    () => false,
  );
  const [seen, setSeen] = useState(true);
  useEffect(() => {
    const el = box.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, [box]);
  if (!seen || covered) return null;
  return FRAME_GAP[pace];
}
