import { useEffect } from 'react';
import { create } from 'zustand';
import { ApiError, api } from '@/core/account/api/client';
import { useAuthStore } from '@/core/account/auth/useAuthStore';

/**
 * One game of a child at a time (docs/specs/features/one-game-session.feature). The tab that shows a child's game
 * holds it on the server (`POST /api/game-session`): it takes it on opening, says it is still there every
 * `PING_MS`, and lets it go when the page is left or another child is chosen. A server that has heard nothing for
 * a minute lets another tab take it.
 *
 *  - `busy`  — another tab holds the game, this one never had it: the game does not open here.
 *  - `taken` — this tab had it, went silent, and another tab took it: nothing more is saved from here.
 *
 * The tab's id is kept in `sessionStorage`: a reload is the same tab, a new tab is another one.
 */
export type SeatStatus = 'pending' | 'mine' | 'busy' | 'taken';

const TAB_KEY = 'pulsar-game-tab-v1';
const PING_MS = 20_000;

let tabId: string | null = null;
/** This tab's id (made once, kept for its reloads). */
export function gameTabId(): string {
  if (tabId) return tabId;
  try {
    tabId = sessionStorage.getItem(TAB_KEY);
    if (!tabId) {
      tabId = crypto.randomUUID();
      sessionStorage.setItem(TAB_KEY, tabId);
    }
  } catch {
    tabId ??= crypto.randomUUID();
  }
  return tabId;
}

interface GameSeat {
  childId: string | null;
  status: SeatStatus;
}

export const useGameSeat = create<GameSeat>(() => ({ childId: null, status: 'pending' }));

/** A game's save was refused: another tab took the game while this one was silent. */
export function seatTaken(): void {
  useGameSeat.setState({ status: 'taken' });
}

async function claim(token: string, childId: string): Promise<void> {
  try {
    await api.claimGame(token, gameTabId(), childId);
    if (useGameSeat.getState().childId === childId) useGameSeat.setState({ status: 'mine' });
  } catch (err) {
    if (useGameSeat.getState().childId !== childId) return;
    if (err instanceof ApiError && err.code === 'game_busy') {
      // Had it a moment ago — taken while this tab was silent; never had it — someone else is playing.
      const was = useGameSeat.getState().status;
      useGameSeat.setState({ status: was === 'mine' || was === 'taken' ? 'taken' : 'busy' });
    } else if (err instanceof ApiError && err.status === 401) {
      useAuthStore.getState().expire();
    } else if (useGameSeat.getState().status === 'pending') {
      // The server out of reach: the game opens all the same (its saves will tell if another tab has it).
      useGameSeat.setState({ status: 'mine' });
    }
  }
}

/** Try again to take the game (the «busy» screen's button). */
export function retrySeat(): void {
  const { token } = useAuthStore.getState();
  const { childId } = useGameSeat.getState();
  if (!token || !childId) return;
  useGameSeat.setState({ status: 'pending' });
  void claim(token, childId);
}

/** Holds the active child's game for this tab while the child's portal is open. */
export function useGameSeatKeeper(token: string | null, childId: string | null): void {
  useEffect(() => {
    if (!token || !childId) {
      useGameSeat.setState({ childId: null, status: 'pending' });
      return;
    }
    useGameSeat.setState({ childId, status: 'pending' });
    void claim(token, childId);
    const ping = () => {
      const { status } = useGameSeat.getState();
      if (status === 'mine' || status === 'pending') void claim(token, childId);
    };
    const timer = window.setInterval(ping, PING_MS);
    // Back from the background: say so at once (the phone may have slept longer than a minute).
    const onVisible = () => {
      if (document.visibilityState === 'visible') ping();
    };
    // The page is left (or reloaded): the game is free for another device at once.
    const onHide = () => void api.releaseGame(token, gameTabId(), childId, true).catch(() => undefined);
    const onShow = (e: PageTransitionEvent) => {
      if (e.persisted) ping();
    };
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('pagehide', onHide);
    window.addEventListener('pageshow', onShow);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('pagehide', onHide);
      window.removeEventListener('pageshow', onShow);
      // Another child chosen, or signed out: this child's game is free.
      if (useGameSeat.getState().status === 'mine') onHide();
    };
  }, [token, childId]);
}
