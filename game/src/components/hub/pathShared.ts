import type { PathLayoutInput, PathNodeLayout } from '@/core/child/progress/pathLayout';
import type { FolkDef } from '@/core/child/world/world';
import type { PathViewConfig } from '@/core/app/hub/pathConfig';

/** What the star path takes (`StarPathMap`). */
export interface StarPathMapProps {
  input: Omit<PathLayoutInput, 'viewportWidth'>;
  /** The resident of step `step`: whom a passed step brought, or the face the child's planet still needs; none — no capsule. */
  residentAt?: (step: number) => FolkDef | undefined;
  selected: number;
  onSelect: (step: number) => void;
  /** The words for a star, read by a screen reader. */
  labelOf: (node: PathNodeLayout) => string;
}

/** The left edge of the screen's column, where the corner buttons on the left stand (a full-width page: the screen's corner). */
export const cornerOf = (view: PathViewConfig, side: 'left' | 'right' = 'left') => {
  const gap = view.play.bottom;
  return view.page.maxWidth
    ? `max(${gap}px, calc((100vw - ${view.page.maxWidth}px) / 2 + ${gap}px))`
    : `max(${gap}px, env(safe-area-inset-${side}))`;
};

/** `top` of a button pinned to the bottom of the screen, as far from it as the corner is from the side. */
export const bottomOf = (view: PathViewConfig, screenBottom: number, height: number) =>
  `calc(${screenBottom - height}px - max(${view.play.bottom}px, env(safe-area-inset-bottom)))`;

/** The four-pointed sparkle (viewBox 0 0 24 24). */
export const SPARKLE_D = 'M12 0C12.9 7.6 16.4 11.1 24 12 16.4 12.9 12.9 16.4 12 24 11.1 16.4 7.6 12.9 0 12 7.6 11.1 11.1 7.6 12 0Z';
