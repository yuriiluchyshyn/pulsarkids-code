import { useEffect, useState } from 'react';

/** Which set of the hub's settings applies: a phone held upright, a phone held sideways, or a computer. */
export type ScreenMode = 'mobilePortrait' | 'mobileLandscape' | 'desktop';

const DESKTOP = '(hover: hover) and (pointer: fine)';
const LANDSCAPE = '(orientation: landscape)';

const modeNow = (): ScreenMode => {
  if (typeof window === 'undefined') return 'mobilePortrait';
  if (window.matchMedia(DESKTOP).matches) return 'desktop';
  return window.matchMedia(LANDSCAPE).matches ? 'mobileLandscape' : 'mobilePortrait';
};

/** The screen's mode; follows turning the phone and plugging a mouse in. */
export function useScreenMode(): ScreenMode {
  const [mode, setMode] = useState(modeNow);
  useEffect(() => {
    const lists = [window.matchMedia(DESKTOP), window.matchMedia(LANDSCAPE)];
    const update = () => setMode(modeNow());
    update();
    lists.forEach((l) => l.addEventListener('change', update));
    return () => lists.forEach((l) => l.removeEventListener('change', update));
  }, []);
  return mode;
}
