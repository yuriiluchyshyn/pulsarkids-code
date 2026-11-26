import { useState } from 'react';
import { CONTACT_EMAIL } from '@pulsar/platform';
import { paidPlan, planName } from '@pulsar/plans';
import { ApiError, billingApi } from '@/core/account/api/client';
import { useAuthStore } from '@/core/account/auth/useAuthStore';
import { usePlan } from '@/core/account/billing/usePlan';
import { useGameStore } from '@/core/child/store/useGameStore';
import { useLang, useT } from '@/core/translator';
import { Spinner } from '@/components/ui/Spinner';
import { Dialog } from './Dialog';
import styles from './Paywall.module.css';

/**
 * «Відмовитися від договору» confirmed in a window (EU 2011/83, art. 11a(2); the owner, 2026-11-26): who withdraws
 * (the parent's address), from which contract (the plan, its period, the day it began), and what happens — Family
 * ends at once, what was paid comes back less the days used (Stripe's letter about it), the account with every child
 * and all their progress is erased, and the receipt comes by email. Only «Підтвердити відмову» withdraws; its button
 * spins while the server answers, and the parent is signed out after it — nothing is left to be signed in to.
 */
export function WithdrawDialog({ onClose }: { onClose: () => void }) {
  const t = useT();
  const lang = useLang();
  const token = useAuthStore((s) => s.token);
  const email = useAuthStore((s) => s.user?.email) ?? '';
  const logout = useAuthStore((s) => s.logout);
  const { state, catalog } = usePlan();
  const children = useGameStore((s) => s.children);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const plan = state?.plan;
  const paid = catalog ? paidPlan(catalog) : undefined;
  const date = (iso: string | null | undefined) => (iso ? new Intl.DateTimeFormat(lang, { dateStyle: 'long' }).format(new Date(iso)) : '');
  const contract = t('billing.withdraw.contract', {
    name: paid ? planName(paid, lang) : '',
    period: t(plan?.period === 'year' ? 'billing.withdraw.year' : 'billing.withdraw.month'),
    date: date(plan?.startedAt),
  });
  const names = children.map((c) => c.profile.name).join(', ');

  const confirm = async () => {
    if (!token) return;
    setBusy(true);
    setError(null);
    try {
      await billingApi.withdraw(token);
      // The account is erased: the device is wiped like after a sign-out.
      logout();
    } catch (err) {
      setError((err instanceof ApiError && err.text) || t('billing.withdraw.failed', { contact: CONTACT_EMAIL }));
      setBusy(false);
    }
  };

  return (
    <Dialog title={t('billing.withdraw.title')} locked={busy} onClose={onClose}>
      <div className={styles.dialogLines}>
        <div>
          <span>{t('billing.withdraw.who')}</span> <b>{email}</b>
        </div>
        <div>
          <span>{t('billing.withdraw.what')}</span> <b>{contract}</b>
        </div>
      </div>
      <p className={styles.dialogText}>{t('billing.withdraw.ends')}</p>
      <p className={styles.dialogText}>{t('billing.withdraw.refund')}</p>
      <p className={styles.warn}>{names ? t('billing.withdraw.erased', { names }) : t('billing.withdraw.erasedNoKids')}</p>
      <p className={styles.dialogText}>{t('billing.withdraw.receipt', { email, contact: CONTACT_EMAIL })}</p>
      {error && <p className={styles.error}>{error}</p>}
      <div className={styles.dialogActions}>
        <button type="button" className={styles.secondary} disabled={busy} onClick={onClose}>
          {t('billing.withdraw.back')}
        </button>
        <button type="button" className={styles.danger} disabled={busy} onClick={() => void confirm()}>
          {busy && <Spinner label={t('billing.withdraw.working')} />}
          {t('billing.withdraw.confirm')}
        </button>
      </div>
    </Dialog>
  );
}
