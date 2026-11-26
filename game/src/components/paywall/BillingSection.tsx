import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { childrenIncluded, formatPrice, freePlan, paidPlan, planName, totalOf } from '@pulsar/plans';
import { useAuthStore } from '@/core/account/auth/useAuthStore';
import { usePlan } from '@/core/account/billing/usePlan';
import { useLang, useT } from '@/core/translator';
import { PlanBadge, type PlanTone } from './PlanBadge';
import { factDate, factLines } from './factLines';
import { endingNote, endOf } from './endingNote';
import { useGameStore } from '@/core/child/store/useGameStore';
import pStyles from '@/components/parent/Parent.module.css';
import styles from './Paywall.module.css';

/**
 * The plan in the cabinet's «Акаунт» section, under who is signed in — a small card of its own (the owner,
 * 2026-11-25): the plan's badge, its name and state, a message about it right under the name (a trial, a renewal not
 * paid, a plan that ends), then its facts in a row — what it costs, when the next payment is, the extra children and
 * what they cost — and the way on to its own page (`SubscriptionPage`). A gift is only shown. Nothing in the free mode.
 */
export function BillingSection() {
  const t = useT();
  const lang = useLang();
  const navigate = useNavigate();
  const token = useAuthStore((s) => s.token);
  const { state, catalog, load, open } = usePlan();
  const kids = useGameStore((s) => s.children);

  useEffect(() => {
    if (token && !state) void load(token);
  }, [token, state, load]);

  if (!token || !state?.paidMode) return null;
  const paid = catalog ? paidPlan(catalog) : undefined;
  const free = catalog ? freePlan(catalog) : undefined;
  const paidName = paid ? planName(paid, lang) : '';
  const freeName = free ? planName(free, lang) : '';
  const date = (iso: string | null | undefined) => (iso ? new Intl.DateTimeFormat(lang, { dateStyle: 'long' }).format(new Date(iso)) : '');
  const money = (minor: number, currency: string) => formatPrice(minor, currency, lang);
  const per = (period: string | null | undefined) => t(period === 'year' ? 'billing.paywall.perYear' : 'billing.paywall.perMonth');
  const plan = state.plan;
  const manage = () => navigate('/parent/subscription');
  const choose = () => open({ reason: 'upgrade', step: 'plans', view: null });

  if (state.access === 'none') {
    return (
      <PlanTile tone="none" name={t('billing.section.none')} status={t('billing.now.status.none')}>
        <div className={pStyles.chipRow}>
          <button type="button" className={styles.primary} onClick={choose}>
            {t('billing.section.choose')}
          </button>
        </div>
      </PlanTile>
    );
  }

  if (state.access === 'free') {
    return (
      <PlanTile tone="free" name={freeName} status={t('billing.now.status.free')} note={<p className={styles.planNowNote}>{t('billing.section.upgradeWhy', { name: paidName })}</p>}>
        <div className={pStyles.chipRow}>
          <button type="button" className={styles.primary} onClick={choose}>
            {t('billing.section.upgrade', { name: paidName })}
          </button>
          <button type="button" className={styles.secondary} onClick={manage}>
            {t('billing.section.manage')}
          </button>
        </div>
      </PlanTile>
    );
  }

  if (state.access === 'gift') {
    return (
      <PlanTile
        tone="gift"
        name={paidName}
        status={t('billing.now.status.gift')}
        note={
          <p className={styles.planNowNote}>
            {state.gift?.source === 'founder'
              ? t('billing.section.founder')
              : state.gift?.source === 'months' && state.gift.until
                ? t('billing.section.giftMonths', { name: paidName, date: new Intl.DateTimeFormat(lang, { dateStyle: 'long' }).format(new Date(state.gift.until)) })
                : t('billing.section.gift', { name: paidName })}
            {state.gift?.code ? ` ${t('billing.section.giftCode', { code: state.gift.code })}` : ''}
          </p>
        }
      />
    );
  }

  if (!plan) return null;
  const overdue = plan.status === 'past_due' || plan.status === 'unpaid';
  const trial = plan.status === 'trialing' && !plan.cancelAtPeriodEnd;
  // Set to end with its period: red, «Очікує скасування», and the day it ends (the owner, 2026-11-26).
  const tone: PlanTone = plan.cancelAtPeriodEnd || overdue ? 'alert' : 'paid';
  const ends = endOf(plan);
  const status = t(plan.cancelAtPeriodEnd ? 'billing.now.status.cancelled' : overdue ? 'billing.now.status.pastDue' : trial ? 'billing.now.status.trial' : 'billing.now.status.active');
  const total = catalog && plan.region && plan.period ? totalOf(catalog, { region: plan.region, period: plan.period, children: plan.children ?? 1 }) : null;
  const extra = catalog && plan.children ? Math.max(0, plan.children - childrenIncluded(catalog)) : 0;

  const facts: [string, string][] = [];
  if (total) facts.push([t('billing.now.price'), factLines(money(total.amount, total.currency), per(plan.period))]);
  if (plan.cancelAtPeriodEnd) facts.push([t('billing.now.ends'), factDate(ends, lang)]);
  else if (trial && plan.trialEnd) facts.push([t('billing.now.firstPayment'), factDate(plan.trialEnd, lang)]);
  else if (plan.periodEnd) facts.push([t('billing.now.next'), factDate(plan.periodEnd, lang)]);
  if (plan.children) facts.push([t('billing.now.kids'), factLines(t('billing.kids', { count: plan.children }))]);
  if (extra > 0 && total?.extra) facts.push([t('billing.now.extraKids'), factLines(`${extra} × ${money(total.extra.amount, total.extra.currency)}`, per(plan.period))]);

  return (
    <PlanTile
      tone={tone}
      name={paidName}
      status={status}
      note={
        plan.cancelAtPeriodEnd ? (
          <p className={styles.planMessage} data-kind="alert">
            {endingNote(t, plan, { paidName, freeName, date: date(ends), nameOf: (id) => kids.find((c) => c.id === id)?.profile.name ?? null })}
          </p>
        ) : overdue ? (
          <p className={styles.planMessage} data-kind="alert">
            {t('billing.section.pastDue', { name: paidName })}
          </p>
        ) : null
        // No «trial until …» line in a trial (the owner, 2026-11-26): the status says «trial», the facts say the date.
      }
      facts={facts}
    >
      <div className={pStyles.chipRow}>
        <button type="button" className={styles.primary} onClick={manage}>
          {t('billing.section.manage')}
        </button>
      </div>
    </PlanTile>
  );
}

/** The plan as a small card: badge, name and state; a message under the name; the facts in a row; the buttons. */
function PlanTile({ tone, name, status, note, facts, children }: {
  tone: PlanTone;
  name: string;
  status: string;
  note?: React.ReactNode;
  facts?: [string, string][];
  children?: React.ReactNode;
}) {
  const t = useT();
  return (
    <div className={`${pStyles.accountPlan} ${styles.planTile}`} data-tone={tone}>
      <div className={styles.planNowHead}>
        <PlanBadge tone={tone} className={styles.planTileIcon} />
        <div className={styles.planNowTitle}>
          <span className={styles.planNowLabel}>{t('billing.manage.current')}</span>
          <h4>
            {name} <span className={styles.planNowStatus}>{status}</span>
          </h4>
        </div>
      </div>
      {note && <div className={styles.planNowNotes}>{note}</div>}
      {facts && facts.length > 0 && (
        <dl className={styles.planFacts}>
          {facts.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      )}
      {children}
    </div>
  );
}
