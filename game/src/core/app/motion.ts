/**
 * When the moving pictures drawn frame by frame (WebGL scenes, the turning planet, the hub's golden edge)
 * should run, and how often. A phone that draws 60 frames a second for a screen nobody watches only gets
 * hot, and a hot phone slows down by itself. So a loop draws:
 *
 * - 60 frames a second while a finger is on the screen (`busy`, up to `BUSY_MS` after the last touch);
 * - 30 after that (`calm`), 15 once nobody has touched the screen for `IDLE_MS` (`idle`);
 * - nothing (`asleep`) once nobody has touched it for `SLEEP_MS`, or while the page is hidden;
 * - nothing while a window covers the scene (`cover`) or the scene is off the screen (`useFrameGap`).
 *
 * The first touch wakes everything up again. CSS animations under a window rest too (`global.css`,
 * `data-modal`); outside windows they keep going (they are cheap, and a hint blinks while the child thinks).
 */

export type Pace = 'busy' | 'calm' | 'idle' | 'asleep';

export const BUSY_MS = 3_000;
export const IDLE_MS = 20_000;
export const SLEEP_MS = 120_000;

/** Milliseconds between two frames at each pace; `null` — no frames at all. */
export const FRAME_GAP: Record<Pace, number | null> = { busy: 0, calm: 33, idle: 66, asleep: null };

/** The pace after `sinceTouch` ms without a touch. */
export function paceAt(sinceTouch: number, hidden: boolean): Pace {
  if (hidden || sinceTouch >= SLEEP_MS) return 'asleep';
  if (sinceTouch >= IDLE_MS) return 'idle';
  if (sinceTouch >= BUSY_MS) return 'calm';
  return 'busy';
}

/** Whether a frame is due: `gap` ms since the last drawn one (with 4 ms of slack for a late vsync). */
export const frameDue = (now: number, lastDrawn: number, gap: number): boolean => now - lastDrawn >= gap - 4;

type Layer = () => Element | null;

let lastTouch = typeof performance !== 'undefined' ? performance.now() : 0;
let pace: Pace = 'busy';
let timer: ReturnType<typeof setTimeout> | undefined;
const layers: Layer[] = [];
const listeners = new Set<() => void>();
let started = false;

const notify = () => listeners.forEach((fn) => fn());
const hidden = () => typeof document !== 'undefined' && document.hidden;

/** Recomputes the pace and sets a timer for its next change. */
function update() {
  const since = performance.now() - lastTouch;
  const next = paceAt(since, hidden());
  if (timer) clearTimeout(timer);
  timer = undefined;
  const edge = next === 'busy' ? BUSY_MS : next === 'calm' ? IDLE_MS : next === 'idle' ? SLEEP_MS : null;
  if (edge !== null && !hidden()) timer = setTimeout(update, edge - since + 5);
  if (next !== pace) {
    pace = next;
    notify();
  }
}

function touch() {
  lastTouch = performance.now();
  // Only a change of pace needs work; a touch while already busy just moves the edge, checked by the timer.
  if (pace !== 'busy') update();
}

function start() {
  if (started || typeof window === 'undefined') return;
  started = true;
  const opts = { capture: true, passive: true } as const;
  for (const type of ['pointerdown', 'pointermove', 'wheel', 'keydown', 'scroll', 'touchstart'] as const) {
    window.addEventListener(type, touch, opts);
  }
  // Coming back to the page counts as a touch.
  document.addEventListener('visibilitychange', () => (hidden() ? update() : touch()));
  update();
}

function syncModalMark() {
  const root = document.documentElement;
  if (layers.length) root.dataset.modal = 'open';
  else delete root.dataset.modal;
}

export const motion = {
  pace(): Pace {
    start();
    return pace;
  },
  subscribe(fn: () => void): () => void {
    start();
    listeners.add(fn);
    return () => listeners.delete(fn);
  },
  /** A touch the page itself cannot see (a flight started by code). */
  poke: touch,
  /**
   * A window opened over the page: what is under it rests until the returned function is called.
   * `layer` gives the window's own element (scenes inside it go on); while it gives `null`, everything rests.
   */
  cover(layer: Layer): () => void {
    layers.push(layer);
    syncModalMark();
    notify();
    return () => {
      const i = layers.indexOf(layer);
      if (i >= 0) layers.splice(i, 1);
      syncModalMark();
      notify();
    };
  },
  /** Whether a window stands over `el` (the topmost window, unless `el` is inside it). */
  covered(el: Element | null): boolean {
    const top = layers[layers.length - 1];
    if (!top) return false;
    const layer = top();
    return !layer || !el || !layer.contains(el);
  },
};
