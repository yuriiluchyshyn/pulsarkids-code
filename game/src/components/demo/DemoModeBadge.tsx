import { LOGIN_HINT_PARAM, OTP_PARAM, SIGNUP_PARAM } from '@pulsar/platform';
import { useT } from '@/core/translator';
import { letParentsSessionGo, useAuthStore } from '@/core/account/auth/useAuthStore';
import { useGameStore } from '@/core/child/store/useGameStore';
import { portalUrl } from '@/core/app/portal';
import styles from './DemoBanner.module.css';

/**
 * A demo account not confirmed yet (`email-demo-access.feature`): one calm line at the top of the parents' cabinet and
 * of the child's hub — «Демо-режим», with one button, «Зберегти назавжди», to Auth0's one-time code by email for the
 * demo's address (`?otp=1`: six digits from the letter, no password). Entering it confirms this very account (`AccountService.confirm`): the children and their play stay.
 * Nobody is ever sent to a sign-in page while the demo goes on.
 */
export function DemoModeBadge() {
  const t = useT();
  const token = useAuthStore((s) => s.token);
  const demo = useGameStore((s) => s.confirmed === false);
  if (!token || !demo) return null;
  const keep = () => {
    const email = letParentsSessionGo();
    const way = email ? `${OTP_PARAM}=1&${LOGIN_HINT_PARAM}=${encodeURIComponent(email)}` : `${SIGNUP_PARAM}=1`;
    window.location.assign(`${portalUrl('parent', '/parent-login')}?${way}`);
  };
  return (
    <div className={styles.banner} role="status">
      <span className={styles.text}>{t('demo.mode')}</span>
      <button type="button" className={styles.cta} onClick={keep}>
        {t('demo.keep')}
      </button>
    </div>
  );
}
