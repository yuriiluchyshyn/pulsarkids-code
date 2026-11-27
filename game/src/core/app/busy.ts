/**
 * The one wait a parent must sit out. Two kinds of waiting, never mixed:
 *
 *  - **in the background** — the parent may go on: the debounced save of the game, analytics, a heartbeat, reading
 *    a list that has its own small `SpaceLoader` in place. Nothing global is shown;
 *  - **blocking** — the parent pressed a button and must not press anything else until the server answers: paying
 *    things, a card made the main one or removed, a plan changed, a child removed, the account deleted. The whole
 *    window is covered by `BusyOverlay` (the Solar System on a dim veil) until the answer comes.
 *
 * A request is blocking when it says so — `request(path, { blocking: true })` in `core/account/api/client.ts` (the
 * interceptor) — or when a component wraps its own work in `blocking(work)`. Counted, so overlapping waits keep the
 * veil up until the last one ends.
 */
import { useEffect } from 'react';
import { create } from 'zustand';

interface BusyState {
  /** How many blocking waits are running now. */
  count: number;
  /** What the veil says while they run (the newest wait's), or null for the plain «please wait». */
  label: string | null;
  /** Windows showing a loader of their own right now (`useOwnLoader`): the veil then only blocks, with no second loader. */
  inline: number;
}

export const useBusy = create<BusyState>(() => ({ count: 0, label: null, inline: 0 }));

/**
 * A window that shows its own loader while it waits — a spinner on the pressed button (`components/ui/Spinner`), the
 * payment's or a child's removal Solar System — says so: the veil still takes every tap, but neither dims the window
 * nor draws a second loader over the first.
 */
export function useOwnLoader(active: boolean): void {
  useEffect(() => {
    if (!active) return;
    useBusy.setState((s) => ({ inline: s.inline + 1 }));
    return () => useBusy.setState((s) => ({ inline: Math.max(0, s.inline - 1) }));
  }, [active]);
}

/** Runs `work` with the veil up; the veil goes when the last running blocking wait ends, however it ends. */
export async function blocking<T>(work: Promise<T> | (() => Promise<T>), label?: string): Promise<T> {
  useBusy.setState((s) => ({ count: s.count + 1, label: label ?? s.label }));
  try {
    return await (typeof work === 'function' ? work() : work);
  } finally {
    useBusy.setState((s) => (s.count <= 1 ? { count: 0, label: null } : { count: s.count - 1 }));
  }
}

/**
 * A window that has nothing to show until the server answers (the payment's form, a card's form, a child's removal)
 * waits under the veil, not inside itself. While `active` the veil is up with `label`; the window hides
 * its sheet meanwhile (`components/busy/VeilWait`, CSS `:has([data-veil])`).
 */
export function useVeil(active: boolean, label?: string): void {
  useEffect(() => {
    if (!active) return;
    useBusy.setState((s) => ({ count: s.count + 1, label: label ?? s.label }));
    return () => useBusy.setState((s) => (s.count <= 1 ? { count: 0, label: null } : { count: s.count - 1 }));
  }, [active, label]);
}
