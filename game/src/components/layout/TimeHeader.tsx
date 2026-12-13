import { useEffect, useRef } from 'react';
import { useT } from '@/core/translator';
import { useLocation } from 'react-router-dom';
import { useAuthStore } from '@/core/account/auth/useAuthStore';
import { useGameStore } from '@/core/child/store/useGameStore';
import { getPortal } from '@/core/app/portal';
import { useTimeBudget } from '@/core/child/time/screenTime';
import { useDemo } from '@/core/app/demo';
import { TimeBar } from './TimeBar';
import styles from './TimeHeader.module.css';

/** Routes where the child time clock should never show (auth / parent cabinet). */
const HIDDEN_PREFIXES = ['/login', '/parent-login', '/parent', '/who', '/admin'];
/** The hub: its own bar stands under the counts of its top. */
const HUB_PATH = '/';

/**
 * The master header above all headers: an always-visible, wordless strip at the very top of every child screen
 * showing how much play time is left as one thin glowing bar that shortens. Not in a modal, not in a side panel —
 * everywhere, all the time, so the child always sees it melting.
 */
/**
 * Whether the play-time clock is on at all: a signed-in child with an active save, outside the parents' portal.
 * The guest of the trial game has no clock — even on a signed-in device: the trial is one level.
 */
export function useChildClock(): boolean {
  const token = useAuthStore((s) => s.token);
  const activeChildId = useGameStore((s) => s.activeChildId);
  const children = useGameStore((s) => s.children);
  const trial = useDemo((s) => s.active);
  return !!token && !trial && getPortal() !== 'parent' && children.some((c) => c.id === activeChildId);
}

export function TimeHeader() {
  const t = useT();
  const clock = useChildClock();
  const { fuelPct, inCooldown } = useTimeBudget();
  const { pathname } = useLocation();

  // On child-facing screens only. The hub draws the bar itself, under the counts of its top (`ProfileBar`),
  // so the planets get the strip's height.
  const shown = clock && pathname !== HUB_PATH && !HIDDEN_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`));

  // The bar already keeps the notch's room (safe-area-inset-top): the page under it must not keep it a second
  // time — on an icon of the home screen (standalone, the inset is ~50 px) that left a big empty band.
  useEffect(() => {
    if (!shown) return;
    document.documentElement.dataset.timeBar = 'on';
    return () => {
      delete document.documentElement.dataset.timeBar;
    };
  }, [shown]);

  // Its height, for what stands right under it (`--time-bar-h`: the path screen's header, sticky below it).
  const bar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = bar.current;
    if (!shown || !el) return;
    const root = document.documentElement;
    const put = () => root.style.setProperty('--time-bar-h', `${el.offsetHeight}px`);
    put();
    const seen = new ResizeObserver(put);
    seen.observe(el);
    return () => {
      seen.disconnect();
      root.style.removeProperty('--time-bar-h');
    };
  }, [shown]);

  if (!shown) return null;

  return (
    <div ref={bar} className={styles.bar} aria-label={t('time.label')} data-tip="time">
      <TimeBar pct={fuelPct} resting={inCooldown} />
    </div>
  );
}
