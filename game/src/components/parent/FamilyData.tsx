import { CONTACT_EMAIL } from '@pulsar/platform';
import { useState } from 'react';
import { api } from '@/core/account/api/client';
import { useAuthStore } from '@/core/account/auth/useAuthStore';
import { usePlan } from '@/core/account/billing/usePlan';
import { useLang, useT } from '@/core/translator';
import { Dialog } from '@/components/paywall/Dialog';
import { WithdrawDialog } from '@/components/paywall/WithdrawDialog';
import pStyles from '@/components/paywall/Paywall.module.css';
import { LegalLinks } from '@/components/legal/LegalLinks';
import styles from './Parent.module.css';

/**
 * The cabinet's small print, below everything: the privacy policy, the terms
 * and deleting the account with every child's profile and progress. Deleting
 * asks once more first, in a window over the page: there is no way back. While it
 * runs the window is veiled (`api.deleteAccount` is a blocking request).
 */
export function CabinetFooter() {
  const t = useT();
  const lang = useLang();
  const token = useAuthStore((s) => s.token);
  const email = useAuthStore((s) => s.user?.email) ?? '';
  const logout = useAuthStore((s) => s.logout);
  const [removal, setRemoval] = useState<'idle' | 'asked' | 'busy' | 'failed'>('idle');
  const [withdrawing, setWithdrawing] = useState(false);
  // «Відмовитися від договору» — only while the right lasts: 14 days from Family's start (EU 2011/83, art. 11a).
  const withdrawUntil = usePlan((s) => (s.state?.paidMode ? s.state.plan?.withdrawUntil : null));
  const until = withdrawUntil ? new Intl.DateTimeFormat(lang, { dateStyle: 'long' }).format(new Date(withdrawUntil)) : '';

  const remove = async () => {
    if (!token) return;
    setRemoval('busy');
    try {
      await api.deleteAccount(token);
      // Nothing is left to be signed in to: the device is wiped like after a sign-out.
      logout();
    } catch {
      setRemoval('failed');
    }
  };

  return (
    <footer className={styles.footer}>
      <LegalLinks>
        {token && withdrawUntil && (
          <button type="button" className={styles.footerLink} onClick={() => setWithdrawing(true)} title={t('billing.withdraw.until', { date: until })}>
            {t('billing.withdraw.button')}
          </button>
        )}
        {token && (
          <button type="button" className={styles.footerLink} onClick={() => setRemoval('asked')} disabled={removal !== 'idle'}>
            {t('parent.data.delete')}
          </button>
        )}
      </LegalLinks>

      {withdrawing && <WithdrawDialog onClose={() => setWithdrawing(false)} />}
      {/* Deleting is asked in a window over the page (the owner, 2026-11-25), never a line under the footer. */}
      {removal !== 'idle' && (
        <Dialog title={t('parent.data.deleteTitle')} locked={removal === 'busy'} onClose={() => setRemoval('idle')}>
          <p className={removal === 'failed' ? pStyles.error : pStyles.warn}>
            {removal === 'failed' ? t('parent.data.deleteFailed', { contact: CONTACT_EMAIL }) : t('parent.data.confirm', { email })}
          </p>
          <div className={pStyles.dialogActions}>
            <button type="button" className={pStyles.primary} onClick={() => setRemoval('idle')} disabled={removal === 'busy'}>
              {t('parent.data.confirmNo')}
            </button>
            <button type="button" className={pStyles.danger} onClick={() => void remove()} disabled={removal === 'busy'}>
              {removal === 'busy' ? t('parent.data.deleting') : t('parent.data.confirmYes')}
            </button>
          </div>
        </Dialog>
      )}
    </footer>
  );
}
