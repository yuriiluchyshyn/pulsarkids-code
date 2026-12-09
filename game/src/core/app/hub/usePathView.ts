import { useEffect, useMemo, useState } from 'react';
import { pathViewFor, type PathViewConfig } from './pathConfig';

/**
 * A phone or a tablet held on its side: wider than tall, and touched by a finger — or any screen as low as a phone
 * on its side. A computer's wide window (a mouse, enough height) keeps the upright look.
 */
const WIDE = '(orientation: landscape) and (pointer: coarse), (orientation: landscape) and (max-height: 600px)';

/** The path screen's settings for the screen now (`pathConfig.ts`); follows turning the phone. */
export function usePathView(): PathViewConfig & { wide: boolean } {
  const [wide, setWide] = useState(() => typeof window !== 'undefined' && window.matchMedia(WIDE).matches);
  useEffect(() => {
    const list = window.matchMedia(WIDE);
    const update = () => setWide(list.matches);
    update();
    list.addEventListener('change', update);
    return () => list.removeEventListener('change', update);
  }, []);
  return useMemo(() => ({ ...pathViewFor(wide), wide }), [wide]);
}
