import { legalUrl } from '@pulsar/platform';
import { Dialog } from '@/components/paywall/Dialog';
import { answerAdConsent } from '@/core/app/adClick';
import { siteOrigin } from '@/core/app/portal';
import { useLang, useT } from '@/core/translator';
import paywall from '@/components/paywall/Paywall.module.css';

/**
 * The cookie question for a parent who came from a Meta ad straight to the sign-up, where the GDPR asks first
 * (`core/app/adClick.ts`): may Meta hear that the ad led to an account. «Yes» and «No» stand side by side and
 * alike, as on the site; the answer is kept as the visitor's cookie choice, so the site does not ask again.
 */
export function AdConsent({ onAnswer }: { onAnswer: () => void }) {
  const t = useT();
  const lang = useLang();
  const answer = (yes: boolean) => {
    answerAdConsent(yes);
    onAnswer();
  };
  return (
    <Dialog title={t('parentLogin.adConsent.title')} locked onClose={() => undefined}>
      <p className={paywall.dialogText}>{t('parentLogin.adConsent.text')}</p>
      <p className={paywall.dialogText}>
        <a href={legalUrl(siteOrigin(), lang, 'privacy')} target="_blank" rel="noopener">
          {t('parentLogin.adConsent.policy')}
        </a>
      </p>
      <div className={paywall.dialogActions}>
        <button type="button" className={paywall.secondary} onClick={() => answer(false)}>
          {t('parentLogin.adConsent.decline')}
        </button>
        <button type="button" className={paywall.secondary} onClick={() => answer(true)}>
          {t('parentLogin.adConsent.accept')}
        </button>
      </div>
    </Dialog>
  );
}
