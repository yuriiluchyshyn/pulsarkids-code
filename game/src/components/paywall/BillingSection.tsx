import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { freePlan, paidPlan, planName } from '@pulsar/plans';
import { useAuthStore } from '@/core/account/auth/useAuthStore';
import { usePlan } from '@/core/account/billing/usePlan';
import { useLang, useT } from '@/core/translator';
import pStyles from '@/components/parent/Parent.module.css';
import styles from './Paywall.module.css';

/**
 * The plan in the cabinet's «Акаунт» section, under who is signed in: only
 * what the account has now — the plan, the children in it, the trial or the
 * next charge — and the way on to its own page (`SubscriptionPage`: children,
 * plan, cards, invoices). A gift is only shown. Nothing in the free mode.
 */
export function BillingSection() {
  const t = useT();
  const lang = useLang();
  const navigate = useNavigate();
  const token = useAuthStore((s) => s.token);
  const { state, catalog, load, open } = usePlan();

  useEffect(() => {
    if (token && !state) void load(token);
  }, [token, state, load]);

  if (!token || !state?.paidMode) return null;
  const paid = catalog ? paidPlan(catalog) : undefined;
  const free = catalog ? freePlan(catalog) : undefined;
  const paidName = paid ? planName(paid, lang) : '';
  const freeName = free ? planName(free, lang) : '';
  const date = (iso: string | null | undefined) => (iso ? new Intl.DateTimeFormat(lang, { dateStyle: 'long' }).format(new Date(iso)) : '');
  const plan = state.plan;
  const manage = () => navigate('/parent/subscription');

  return (
    <div className={pStyles.accountPlan}>
      {state.access === 'none' && (
        <>
          <p className={pStyles.hint}>{t('billing.section.none')}</p>
          <div className={pStyles.chipRow}>
            <button type="button" className={styles.primary} onClick={() => open({ reason: 'upgrade', step: 'plans', view: null })}>
              {t('billing.section.choose')}
            </button>
          </div>
        </>
      )}

      {state.access === 'free' && (
        <>
          <p>
            <b>{t('billing.section.current', { name: freeName })}</b>
          </p>
          {/* Why to switch, said beside the button (the owner, 2026-11-24). */}
          <p className={pStyles.hint}>{t('billing.section.upgradeWhy', { name: paidName })}</p>
          <div className={pStyles.chipRow}>
            <button type="button" className={styles.primary} onClick={() => open({ reason: 'upgrade', step: 'plans', view: null })}>
              {t('billing.section.upgrade', { name: paidName })}
            </button>
            <button type="button" className={styles.secondary} onClick={manage}>
              {t('billing.section.manage')}
            </button>
          </div>
        </>
      )}

      {state.access === 'gift' && (
        <>
          <p>{state.gift?.source === 'founder' ? t('billing.section.founder') : t('billing.section.gift', { name: paidName })}</p>
          {state.gift?.code && <p className={pStyles.hint}>{t('billing.section.giftCode', { code: state.gift.code })}</p>}
        </>
      )}

      {state.access === 'family' && plan && (
        <>
          <p>
            <b>{t('billing.section.current', { name: paidName })}</b>
            {plan.children ? ` · ${t('billing.kids', { count: plan.children })}` : ''}
          </p>
          {plan.status === 'trialing' && plan.trialEnd && <p className={pStyles.hint}>{t('billing.section.trial', { date: date(plan.trialEnd) })}</p>}
          {plan.status === 'active' && !plan.cancelAtPeriodEnd && plan.periodEnd && <p className={pStyles.hint}>{t('billing.section.next', { date: date(plan.periodEnd) })}</p>}
          {plan.status === 'past_due' && <p className={styles.warn}>{t('billing.section.pastDue', { name: paidName })}</p>}
          {plan.cancelAtPeriodEnd && (
            <p className={styles.warn} style={{ background: '#fee2e2', color: '#991b1b' }}>
              {t('billing.section.cancelled', { date: date(plan.periodEnd) })}
            </p>
          )}
          <p className={pStyles.hint}>{t('billing.section.period', { period: t(plan.period === 'year' ? 'billing.paywall.yearly' : 'billing.paywall.monthly') })}</p>
          <div className={pStyles.chipRow}>
            <button type="button" className={styles.primary} onClick={manage}>
              {t('billing.section.manage')}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
