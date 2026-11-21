import { useEffect } from 'react';
import { useT } from '@/core/translator';
import { useLocation } from 'react-router-dom';
import { useAuthStore } from '@/core/account/auth/useAuthStore';
import { useGameStore } from '@/core/child/store/useGameStore';
import { getPortal } from '@/core/app/portal';
import { useTimeBudget } from '@/core/child/time/screenTime';
import { useDemo } from '@/core/app/demo';
import { TimeBudget } from './TimeBudget';
import styles from './TimeHeader.module.css';

/** Routes where the child time clock should never show (auth / parent cabinet). */
const HIDDEN_PREFIXES = ['/login', '/parent-login', '/parent', '/who', '/admin'];

/**
 * The master header above all headers (improvement set #3): an always-visible,
 * wordless strip at the very top of every child screen showing how much play
 * time is left as a draining row of the theme's token. Not in a modal, not in a
 * side panel — everywhere, all the time, so the child always sees it melting.
 */
export function TimeHeader() {
  const t = useT();
  const token = useAuthStore((s) => s.token);
  const activeChildId = useGameStore((s) => s.activeChildId);
  const children = useGameStore((s) => s.children);
  const { fuelPct, inCooldown } = useTimeBudget();
  const { pathname } = useLocation();
  const trial = useDemo((s) => s.active);

  // Only for a signed-in child with an active save, on child-facing screens.
  // The guest of the trial game has no clock — even on a signed-in device: the trial is one level.
  const shown =
    !!token && !trial && getPortal() !== 'parent' && !HIDDEN_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`)) && children.some((c) => c.id === activeChildId);

  // The bar already keeps the notch's room (safe-area-inset-top): the page under it must not keep it a second
  // time — on an icon of the home screen (standalone, the inset is ~50 px) that left a big empty band.
  useEffect(() => {
    if (!shown) return;
    document.documentElement.dataset.timeBar = 'on';
    return () => {
      delete document.documentElement.dataset.timeBar;
    };
  }, [shown]);

  if (!shown) return null;

  return (
    <div className={styles.bar} aria-label={t('time.label')} data-tip="time">
      <TimeBudget pct={fuelPct} resting={inCooldown} slots={10} />
    </div>
  );
}
