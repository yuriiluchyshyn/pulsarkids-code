import { addressOf } from '@/core/app/portal';
import { useGameStore } from '@/core/child/store/useGameStore';

/**
 * Pictures of the real game for the public site (`website/scripts/game-shots.ts`): a DEV server only, never a build.
 *
 * `?shots` on the first address of a tab turns it on for that tab: the first-run tips stay away (they would cover
 * the board), and the page gets `window.__pulsarShots` — to put the trial's guest on a step of a path and open a game
 * there, as the script drives Chrome through a game's first, middle and last step.
 */
const FLAG = 'pulsar-shots';

export function shotsMode(): boolean {
  if (!import.meta.env.DEV) return false;
  try {
    return sessionStorage.getItem(FLAG) === '1';
  } catch {
    return false;
  }
}

/** Called once at start-up, before the trial strips the address. */
export function startShots(): void {
  if (!import.meta.env.DEV) return;
  try {
    if (new URLSearchParams(window.location.search).has('shots')) sessionStorage.setItem(FLAG, '1');
  } catch {
    // A tab without storage takes no pictures.
  }
  if (!shotsMode()) return;
  /** Go somewhere in the app without loading the page again: the guest lives in memory. */
  const go = (path: string) => {
    window.history.pushState(null, '', addressOf(path));
    window.dispatchEvent(new PopStateEvent('popstate'));
  };
  Object.assign(window, {
    __pulsarShots: {
      /** Open `module:sub` on `step` of its path, from the hub, so the game makes a fresh level there. */
      open(module: string, sub: string, step: number, steps: number) {
        go('/');
        useGameStore.getState().setStep(module, sub, step, steps);
        setTimeout(() => go(`/play/${module}/${sub}`), 50);
      },
      /** Put a counter of the guest's `progress` (a streak, a cue) — to show a game as a child who has played it sees it. */
      progress(key: string, value: number) {
        useGameStore.getState().setCueCount(key, value);
      },
    },
  });
}
