import type { HTMLAttributes, ReactNode } from 'react';
import { paidPlan, planName } from '@pulsar/plans';
import { usePlan, type Perk } from '@/core/account/billing/usePlan';
import { useLang, useT } from '@/core/translator';
import { FeatureIcon } from '@/components/ui/FeatureIcon';
import styles from './Paywall.module.css';

// React 18's types do not know `inert` yet, the DOM does.
const INERT = { 'aria-hidden': true, inert: '' } as unknown as HTMLAttributes<HTMLElement>;

/**
 * In place of a control the parents' plan does not give (goals, the screen time, the progress, the starting step): what the plan holds back, and the way to the offer — the plans,
 * with the one they have now marked and what the other would give.
 */
export function PlanLock({ perk, children }: { perk: Exclude<Perk, 'children'>; children?: ReactNode }) {
  const t = useT();
  const lang = useLang();
  const { catalog, open } = usePlan();
  const paid = catalog ? paidPlan(catalog) : undefined;
  const own = usePlan((p) => p.state?.allowance?.rights?.dailyMinutes);
  const minutes = own ?? 15;
  return (
    <div className={styles.lock}>
      <div className={styles.lockHead}>
        <p className={styles.lockText}>
          <FeatureIcon id="lock" className={styles.lockIcon} />
          <span>{perk !== 'time' ? t(`billing.lock.${perk}` as const, { paid: paid ? planName(paid, lang) : '' }) : t('billing.lock.time', { minutes: t('parent.time.minutes', { n: minutes }), paid: paid ? planName(paid, lang) : '' })}</span>
        </p>
        <button type="button" className={styles.primary} onClick={() => open({ reason: 'upgrade', step: 'plans', view: null, perk })}>
          {t('billing.lock.see')}
        </button>
      </div>
      {/* What the plan would give, seen but out of reach: a little blurred (it can still be made out), and off the keyboard too (`inert`). */}
      {children && (
        <div className={styles.lockPreview} {...INERT}>
          {children}
        </div>
      )}
    </div>
  );
}

/** A control as it is, or — where the plan does not give it — its lock with the control blurred beneath. */
export function Locked({ when, perk, children }: { when: boolean; perk: Exclude<Perk, 'children'>; children: ReactNode }) {
  return when ? <PlanLock perk={perk}>{children}</PlanLock> : <>{children}</>;
}
