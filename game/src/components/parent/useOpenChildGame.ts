import { useState } from 'react';
import { api } from '@/core/account/api/client';
import { portalUrl } from '@/core/app/portal';
import { CHILD_HANDOFF, parentsToken, useAuthStore } from '@/core/account/auth/useAuthStore';
import { useGameStore } from '@/core/child/store/useGameStore';

/**
 * «Відкрити гру дитини»: the child's game in a new tab, signed in as the chosen
 * child — no nick and PIN to type. The tab is opened at once (a browser only
 * allows that inside the tap itself) and pointed at the game when the server
 * has answered with the child's session. With no child chosen it is the
 * child's login. A new tab, so the cabinet's unsaved edits stay where they are.
 */
export function useOpenChildGame() {
  // The cabinet's own session: on a developer's machine this tab may hold a child's (one origin for both portals).
  useAuthStore((s) => s.token);
  const activeChildId = useGameStore((s) => s.activeChildId);
  const [failed, setFailed] = useState(false);

  const open = (path = '/login') => {
    setFailed(false);
    const token = parentsToken();
    if (!token || !activeChildId) {
      window.open(portalUrl('kid', path), '_blank');
      return;
    }
    const tab = window.open('', '_blank');
    api
      .openChild(token, activeChildId)
      .then((session) => {
        const url = new URL(portalUrl('kid', path), window.location.origin).href + CHILD_HANDOFF + session.token;
        if (tab) tab.location.replace(url);
        else window.location.assign(url);
      })
      .catch(() => {
        tab?.close();
        setFailed(true);
      });
  };

  return { open, failed };
}
