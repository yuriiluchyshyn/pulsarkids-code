import { useLocation } from 'react-router-dom';
import { getPortal } from './portal';

/** The grown-ups' pages — the cabinet, the admin panel, the logins: no tap-to-read, no speakers on buttons. */
const GROWN_UPS = /^\/(parent|admin|login|parent-login|printables|register)(\/|$)/;

export const isGrownUpsPath = (pathname: string): boolean => getPortal() === 'parent' || GROWN_UPS.test(pathname);

/** Whether the screen shown is a child's (the hub, a game, the world) — where texts are read aloud (TTS standard, spec v2.0 §2). */
export function useChildScreen(): boolean {
  const { pathname } = useLocation();
  return !isGrownUpsPath(pathname);
}
