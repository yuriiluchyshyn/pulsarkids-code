import { useCallback, useEffect, useRef } from 'react';
import { api } from '@/core/account/api/client';
import { useAuthStore } from '@/core/account/auth/useAuthStore';
import { useDemo } from '@/core/app/demo';
import { useGameStore } from '@/core/child/store/useGameStore';
import { factId } from '@/core/game/content/factId';

/** The server takes no more at once (`ActivityController.MOST_FACTS`). */
const MOST = 50;

/**
 * The facts told to the child in one go of a game, named to the server when the child leaves it (or the tab is put
 * away): the parents' weekly letter retells one or two. Nothing is told of the trial, or with nobody signed in.
 */
export function useToldFacts(gameId: string): (fact: string) => void {
  const told = useRef(new Set<string>());
  useEffect(() => {
    const tell = () => {
      const facts = [...told.current].slice(0, MOST);
      if (facts.length === 0) return;
      told.current = new Set();
      const { token } = useAuthStore.getState();
      const childId = useGameStore.getState().activeChildId;
      if (!token || !childId || useDemo.getState().active) return;
      api.factsTold(token, childId, gameId, facts).catch(() => {});
    };
    window.addEventListener('pagehide', tell);
    return () => {
      window.removeEventListener('pagehide', tell);
      tell();
    };
  }, [gameId]);
  return useCallback((fact: string) => void told.current.add(factId(fact)), []);
}
