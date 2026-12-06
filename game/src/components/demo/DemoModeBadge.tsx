import { LOGIN_HINT_PARAM, OTP_PARAM, SIGNUP_PARAM } from '@pulsar/platform';
import { useT } from '@/core/translator';
import { letParentsSessionGo, useAuthStore } from '@/core/account/auth/useAuthStore';
import { useGameStore } from '@/core/child/store/useGameStore';
import { useLimits } from '@/core/account/billing/useLimits';
import { usePlan } from '@/core/account/billing/usePlan';
import { portalUrl } from '@/core/app/portal';
import styles from './DemoModeBadge.module.css';

const DAY_MS = 24 * 60 * 60_000;

/** Whole days left of the demo's week, at least one while it lasts; null — the week is over or there was none. */
export function demoDaysLeft(until: string | null | undefined, now = Date.now()): number | null {
  const end = until ? Date.parse(until) : NaN;
  if (!Number.isFinite(end) || end <= now) return null;
  return Math.max(1, Math.ceil((end - now) / DAY_MS));
}

/**
 * A demo account not confirmed yet (`email-demo-access.feature`): one calm line at the top of the parents' cabinet and
 * of the child's hub.
 *  - The demo's first week (`demoFullGamesUntil`, every game open): «Демо-тиждень: відкрито всі ігри (лишилось N дн.)».
 *  - After it, with games closed by the free plan: «Демо-режим: відкрито базові ігри» and a second button,
 *    «Відкрити всі ігри» — the window of plans (in the hub: the cabinet with it open, `?openPaywall=1`).
 *  - The paid mode off (nothing closed): «Демо-режим: прогрес збережено…».
 * «Зберегти назавжди» leads to Auth0's one-time code by email for the demo's address (`?otp=1`: six digits from the
 * letter, no password). Entering it confirms this very account (`AccountService.confirm`): the children and their play stay.
 * Nobody is ever sent to a sign-in page while the demo goes on.
 * `bottom` (the cabinet): a small see-through card fixed at the bottom of the screen, in its middle; `top` (the hub): the
 * same small lines at the top of the page, in its flow.
 */
export function DemoModeBadge({ place = 'top' }: { place?: 'top' | 'bottom' }) {
  const t = useT();
  const token = useAuthStore((s) => s.token);
  const demo = useGameStore((s) => s.confirmed === false);
  const until = useGameStore((s) => s.demoFullGamesUntil);
  const someClosed = useLimits((s) => (s.limits?.closedGames?.length ?? 0) > 0);
  if (!token || !demo) return null;
  const days = demoDaysLeft(until);
  const basic = days === null && someClosed;
  const keep = () => {
    const email = letParentsSessionGo();
    const way = email ? `${OTP_PARAM}=1&${LOGIN_HINT_PARAM}=${encodeURIComponent(email)}` : `${SIGNUP_PARAM}=1`;
    window.location.assign(`${portalUrl('parent', '/parent-login')}?${way}`);
  };
  const openAll = () => {
    if (place === 'bottom') usePlan.getState().open({ reason: 'upgrade', step: 'plans', view: null });
    else window.location.assign(`${portalUrl('parent', '/parent')}?openPaywall=1`);
  };
  const text = days !== null ? t('demo.week', { days }) : basic ? t('demo.basic') : t('demo.mode');
  const badge = (
    <div className={`${styles.badge} ${styles[place]}`} role="status">
      <span className={styles.text}>{text}</span>
      <span className={styles.actions}>
        <button type="button" className={styles.cta} onClick={keep}>
          {t('demo.keep')}
        </button>
        {basic && (
          <button type="button" className={`${styles.cta} ${styles.second}`} onClick={openAll}>
            {t('demo.openAll')}
          </button>
        )}
      </span>
    </div>
  );
  // At the bottom it stands over the page: the page keeps room for it, so the last card is never under it.
  return place === 'bottom' ? (
    <>
      <div className={styles.room} aria-hidden="true" />
      {badge}
    </>
  ) : (
    badge
  );
}
