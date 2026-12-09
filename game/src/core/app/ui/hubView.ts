/**
 * How the hub looked when a game was opened from it (its path or the game itself): the panel of adventures
 * unfolded or not, and how far its list was scrolled. Coming back, the hub is shown exactly so (`HubPage`).
 * Kept in memory only: a reload opens the hub at the top.
 */
export interface HubView {
  game: string;
  sheetOpen: boolean;
  listTop: number;
}

let saved: HubView | null = null;

/** The list of adventures in the panel (`AdventuresSheet` marks it). */
const list = () => document.querySelector<HTMLElement>('[data-adventures-list]');

export function rememberHubView(game: string, sheetOpen: boolean): void {
  saved = { game, sheetOpen, listTop: list()?.scrollTop ?? 0 };
}

/** The view kept for this game, if any: read once (a second return from elsewhere starts clean). */
export function takeHubView(game: string | undefined): HubView | null {
  const view = saved && game && saved.game === game ? saved : null;
  saved = null;
  return view;
}

/** Puts the list back where it was, once the cards are laid out. */
export function restoreListTop(top: number): void {
  if (top <= 0) return;
  requestAnimationFrame(() => requestAnimationFrame(() => list()?.scrollTo({ top })));
}
