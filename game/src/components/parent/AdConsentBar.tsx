import { useEffect, useState } from 'react';
import { legalUrl } from '@pulsar/platform';
import { api } from '@/core/account/api/client';
import { useAuthStore } from '@/core/account/auth/useAuthStore';
import { adClickToReport, adClickUndecided, adConsentNeeded, answerAdConsent, reportAdClick } from '@/core/app/adClick';
import { siteOrigin } from '@/core/app/portal';
import { FeatureIcon } from '@/components/ui/FeatureIcon';
import { useLang, useT } from '@/core/translator';
import styles from './AdConsentBar.module.css';

/**
 * The cookie question for a parent who came from a Meta ad, asked in the cabinet after the sign-up — the sign-up is
 * what matters, so nothing stands before it. A bar at the bottom of the screen, a sentence and a link to the
 * privacy policy (the details are there — the layered notice the GDPR allows); «Відхилити» and «Дозволити» stand side
 * by side and alike, as the law asks. The answer is the visitor's cookie choice, so the site does not ask again; a
 * «yes» lets the API tell Meta of the sign-up (`reportAdClick`). Where the rules need no question, the click is
 * settled by the country and told without one; a demo begun on the site from an ad is told the same way.
 */
export function AdConsentBar() {
  const t = useT();
  const lang = useLang();
  const token = useAuthStore((s) => s.token);
  const [ask, setAsk] = useState(false);

  useEffect(() => {
    if (!token) return;
    // Allowed already (a «yes» given before, or a demo begun from an ad outside the GDPR): told without a question.
    if (adClickToReport()) {
      void reportAdClick((fbc) => api.adConsent(token, { fbc }));
      return;
    }
    // Undecided: settled by a choice made since (the site's cookie card), by the country, or by asking here.
    if (!adClickUndecided()) return;
    let alive = true;
    void adConsentNeeded().then((needed) => {
      if (!alive) return;
      if (needed) setAsk(true);
      else void reportAdClick((fbc) => api.adConsent(token, { fbc }));
    });
    return () => {
      alive = false;
    };
  }, [token]);

  if (!ask || !token) return null;
  const answer = (yes: boolean) => {
    answerAdConsent(yes);
    setAsk(false);
    if (yes) void reportAdClick((fbc) => api.adConsent(token, { fbc }));
  };
  return (
    <div className={styles.bar} role="region" aria-label={t('parentLogin.adConsent.title')}>
      <FeatureIcon id="free" className={styles.icon} />
      <p className={styles.text}>
        {t('parentLogin.adConsent.text')}{' '}
        <a href={legalUrl(siteOrigin(), lang, 'privacy')} target="_blank" rel="noopener">
          {t('parentLogin.adConsent.policy')}
        </a>
      </p>
      <div className={styles.actions}>
        <button type="button" className={styles.button} onClick={() => answer(false)}>
          {t('parentLogin.adConsent.decline')}
        </button>
        <button type="button" className={styles.button} onClick={() => answer(true)}>
          {t('parentLogin.adConsent.accept')}
        </button>
      </div>
    </div>
  );
}
