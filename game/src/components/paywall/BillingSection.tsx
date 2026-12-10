import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { childrenIncluded, formatPrice, freePlan, paidPlan, planName, totalOf } from '@pulsar/plans';
import { useAuthStore } from '@/core/account/auth/useAuthStore';
import { planNameOf, useDemoWeek, usePlan } from '@/core/account/billing/usePlan';
import { useLang, useT } from '@/core/translator';
import { PlanBadge, type PlanTone } from './PlanBadge';
import { factLines } from './factLines';
import { PlanNotices, paymentNotices, type PlanNotice } from './planNotices';
import { endingNote, endOf, movingNote } from './endingNote';
import { paidTierOf } from './planView';
import { useGameStore } from '@/core/child/store/useGameStore';
import pStyles from '@/components/parent/Parent.module.css';
import styles from './Paywall.module.css';

/**
 * The plan in the cabinet's «Акаунт» section, under who is signed in — a small card of its own (the owner,
 * 2026-11-25): the plan's badge, its name and state, a message about it right under the name (a trial, a renewal not
 * paid, a plan that ends), then its facts in a row — what it costs, when the next payment is, the extra children and
 * what they cost — and the way on to its own page (`SubscriptionPage`). Max is only shown. Nothing in the free mode.
 */
export function BillingSection() {
  const t = useT();
  const lang = useLang();
  const navigate = useNavigate();
  const token = useAuthStore((s) => s.token);
  const { state, catalog, load, open } = usePlan();
  const kids = useGameStore((s) => s.children);
  const demoWeek = useDemoWeek();

  useEffect(() => {
    if (token && !state) void load(token);
  }, [token, state, load]);

  if (!token || !state?.paidMode) return null;
  const paid = catalog ? paidPlan(catalog) : undefined;
  const free = catalog ? freePlan(catalog) : undefined;
  const paidName = paid ? planName(paid, lang) : '';
  const freeName = free ? planName(free, lang) : '';
  const ownName = planNameOf(state, lang);
  const tier = paidTierOf(state.access) ?? 'family';
  const date = (iso: string | null | undefined) => (iso ? new Intl.DateTimeFormat(lang, { dateStyle: 'long' }).format(new Date(iso)) : '');
  const money = (minor: number, currency: string) => formatPrice(minor, currency, lang);
  /** «49,99 $ / рік»: the price and its period on one line. */
  const slash = (period: string | null | undefined) => t(period === 'year' ? 'billing.paywall.slashYear' : 'billing.paywall.slashMonth');
  const plan = state.plan;
  const manage = () => navigate('/parent/subscription');
  const choose = () => open({ reason: 'upgrade', step: 'plans', view: null });

  // A demo's week: «Демо», how many days are left and the day it ends (Stripe's free plan is what comes after it).
  if (demoWeek && (state.access === 'free' || state.access === 'none')) {
    return (
      <PlanTile tone="free" name={t('billing.demo.name')} status={t('billing.demo.status', { days: demoWeek.days })} note={<p className={styles.planNowNote}>{t('billing.demo.ends', { date: new Intl.DateTimeFormat(lang, { day: 'numeric', month: 'long' }).format(new Date(demoWeek.ends)) })}</p>}>
        <div className={pStyles.chipRow}>
          <button type="button" className={styles.primary} onClick={choose}>
            {t('billing.section.upgrade', { name: paidName })}
          </button>
        </div>
      </PlanTile>
    );
  }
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
      <PlanTile tone="free" name={ownName || freeName} status={t('billing.now.status.free')} note={<p className={styles.planNowNote}>{t('billing.section.upgradeWhy', { name: paidName })}</p>}>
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

  if (state.access === 'max') return <PlanTile tone="max" name={ownName} status={t('billing.now.status.max')} note={<p className={styles.planNowNote}>{t('billing.section.max')}</p>} />;

  if (!plan) return null;
  const overdue = plan.status === 'past_due' || plan.status === 'unpaid';
  const trial = plan.status === 'trialing' && !plan.giftUntil && !plan.cancelAtPeriodEnd;
  // Set to end with its period: red, «Очікує скасування», and the day it ends.
  const tone: PlanTone = plan.cancelAtPeriodEnd || overdue ? 'alert' : 'paid';
  const ends = endOf(plan);
  const nextPlan = plan.change && catalog ? paidPlan(catalog, plan.change.tier) : undefined;
  const status = t(plan.cancelAtPeriodEnd ? 'billing.now.status.cancelled' : overdue ? 'billing.now.status.pastDue' : trial ? 'billing.now.status.trial' : 'billing.now.status.active');
  const total = catalog && plan.region && plan.period ? totalOf(catalog, { region: plan.region, period: plan.period, children: plan.children ?? 1, plan: tier }) : null;
  const extra = catalog && plan.children ? Math.max(0, plan.children - childrenIncluded(catalog, tier)) : 0;

  // The plan's own settings; what changes with time (trial, payments, discounts, the end) is in the notices under them.
  const facts: [string, string][] = [];
  if (plan.children) facts.push([t('billing.now.kids'), factLines(t('billing.kids', { count: plan.children }))]);
  if (total) facts.push([t('billing.now.price'), factLines(`${money(total.amount, total.currency)} ${slash(plan.period)}`)]);
  if (extra > 0 && total?.extra) facts.push([t('billing.now.extraKids'), factLines(`${extra} × ${money(total.extra.amount, total.extra.currency)} ${slash(plan.period)}`)]);

  const notices: PlanNotice[] = plan.cancelAtPeriodEnd
    ? [{ kind: 'alert', text: endingNote(t, plan, { paidName: ownName, freeName, date: date(ends), nameOf: (id) => kids.find((c) => c.id === id)?.profile.name ?? null }) }]
    : plan.change
      ? [{ kind: 'price', text: movingNote(t, plan.change, { paidName: ownName, nextName: nextPlan ? planName(nextPlan, lang) : '', date: date(plan.change.at), nameOf: (id) => kids.find((c) => c.id === id)?.profile.name ?? null }) }]
    : overdue
      ? [{ kind: 'alert', text: t('billing.section.pastDue', { name: ownName }) }]
      : paymentNotices(t, plan, lang);

  return (
    <PlanTile tone={tone} name={ownName} status={status} facts={facts} notices={notices}>
      <div className={pStyles.chipRow}>
        <button type="button" className={styles.primary} onClick={manage}>
          {t('billing.section.manage')}
        </button>
      </div>
    </PlanTile>
  );
}

/** The plan as a small card: badge, name, its state in the right corner; a message; the facts in a row; the notices; the buttons. */
function PlanTile({ tone, name, status, note, facts, notices, children }: {
  tone: PlanTone;
  name: string;
  status: string;
  note?: React.ReactNode;
  facts?: [string, string][];
  notices?: PlanNotice[];
  children?: React.ReactNode;
}) {
  return (
    <div className={`${pStyles.accountPlan} ${styles.planTile}`} data-tone={tone}>
      <div className={styles.planNowHead}>
        <PlanBadge tone={tone} className={styles.planTileIcon} />
        <div className={styles.planNowTitle}>
          <h4>{name}</h4>
        </div>
        <span className={`${styles.planNowStatus} ${styles.planTileStatus}`}>{status}</span>
        {note && <div className={styles.planNowNotes}>{note}</div>}
      </div>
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
      {notices && <PlanNotices notices={notices} />}
      {children}
    </div>
  );
}
