import type { ScreenMode } from './screenMode';

export interface SheetConfig {
  /** Висота тіла згорнутої панелі (під язичком), частка висоти екрана: 0.1 — 10 % екрана. Однакова на всіх планетах. */
  peekBody: number;
  /** Найбільша висота розгорнутої панелі, частка висоти екрана. */
  openMax: number;
}

/** Нижня панель пригод хабу (`components/hub/AdventuresSheet.tsx`) — окремо для кожного екрана. */
export const HUB_SHEET: Record<ScreenMode, SheetConfig> = {
  /** Телефон вертикально. */
  mobilePortrait: { peekBody: 0.3, openMax: 0.64 },
  /** Телефон горизонтально. */
  mobileLandscape: { peekBody: 0.08, openMax: 0.8 },
  /** Десктоп (миша). */
  desktop: { peekBody: 0.08, openMax: 0.64 },
};
