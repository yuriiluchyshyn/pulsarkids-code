import { useEffect, useRef, type MutableRefObject } from 'react';
import { api, type TaskCounts } from '@/core/account/api/client';
import { useAuthStore } from '@/core/account/auth/useAuthStore';
import { useDemo } from '@/core/app/demo';
import { NOTHING } from '@/core/child/progress/quality';
import { useGameStore } from '@/core/child/store/useGameStore';

/**
 * How the tasks of one go of a game went, told to the server when the child leaves the game (or the tab is put away) —
 * the parents see it, the child never does. Nothing is told of the trial, or with nobody signed in.
 */
export function useTaskQuality(gameId: string): MutableRefObject<TaskCounts> {
  const counts = useRef<TaskCounts>(NOTHING);
  useEffect(() => {
    const tell = () => {
      const told = counts.current;
      if (told.atOnce + told.firstMistakes === 0) return;
      counts.current = NOTHING;
      const { token } = useAuthStore.getState();
      const childId = useGameStore.getState().activeChildId;
      if (!token || !childId || useDemo.getState().active) return;
      api.taskQuality(token, childId, gameId, told).catch(() => {});
    };
    window.addEventListener('pagehide', tell);
    return () => {
      window.removeEventListener('pagehide', tell);
      tell();
    };
  }, [gameId]);
  return counts;
}
