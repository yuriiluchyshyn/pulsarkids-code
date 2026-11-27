import { useVeil } from '@/core/app/busy';

/**
 * Put in a window in place of its own loader: the window's sheet hides (`:has([data-veil])` in the window's CSS) and
 * the one veil of the app shows the Solar System with `label` over the dimmed, blurred page (`BusyOverlay`).
 */
export function VeilWait({ label }: { label: string }) {
  useVeil(true, label);
  return <span data-veil hidden />;
}
