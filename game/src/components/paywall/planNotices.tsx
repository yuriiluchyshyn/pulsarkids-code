import type { ReactNode } from 'react';
import { formatPrice } from '@pulsar/plans';
import type { PlanState } from '@/core/account/api/client';
import type { useT } from '@/core/translator';
import styles from './Paywall.module.css';

type Plan = NonNullable<PlanState['plan']>;

/** What a notice is about — each kind has its own colour. */
export type NoticeKind = 'trial' | 'payment' | 'discount' | 'price' | 'alert' | 'ok';

export interface PlanNotice {
  kind: NoticeKind;
  text: ReactNode;
  /** Set for a notice that changes on its own (a result just made), so a screen reader tells it. */
  live?: boolean;
}

const DAY_MS = 86_400_000;

/**
 * What lies ahead for a paid Family, from the API's `payments` (Stripe's preview of the next invoice — the trial, free
 * weeks a code gave and every discount counted): the days of the trial left, the next payment and what it is, the price
 * after it and until when a discount holds. A plan without `payments` (Stripe not asked yet) still tells its trial.
 */
export function paymentNotices(t: ReturnType<typeof useT>, plan: Plan, lang: string, now = Date.now()): PlanNotice[] {
  const out: PlanNotice[] = [];
  const date = (iso: string) => new Intl.DateTimeFormat(lang, { dateStyle: 'long' }).format(new Date(iso));
  const money = (minor: number, currency: string) => formatPrice(minor, currency.toUpperCase(), lang);
  const per = t(plan.period === 'year' ? 'billing.paywall.perYear' : 'billing.paywall.perMonth');
  // The owner's free months are a trial for Stripe, not for the parent: the next payment is simply later.
  const trial = plan.status === 'trialing' && plan.trialEnd && !plan.giftUntil;
  if (plan.giftUntil) out.push({ kind: 'ok', text: t('billing.notice.freeUntil', { date: date(plan.giftUntil) }) });
  if (trial) {
    const days = Math.max(0, Math.ceil((new Date(plan.trialEnd!).getTime() - now) / DAY_MS));
    out.push({
      kind: 'trial',
      text: days > 0 ? t('billing.notice.trialLeft', { days: t('billing.days', { count: days }), date: date(plan.trialEnd!) }) : t('billing.notice.trialToday'),
    });
  }
  const pay = plan.payments;
  if (!pay) return out;
  const { currency, full } = pay;
  const first = trial ? 'first' : 'next';
  if (pay.next.amount < full) {
    out.push({ kind: 'discount', text: t(`billing.notice.${first}Discount` as const, { date: date(pay.next.at), amount: money(pay.next.amount, currency), full: money(full, currency) }) });
  } else {
    out.push({ kind: 'payment', text: t(`billing.notice.${first}Payment` as const, { date: date(pay.next.at), amount: money(pay.next.amount, currency) }) });
  }
  if (pay.then.amount < full) {
    const text = pay.discountForever
      ? t('billing.notice.thenDiscountForever', { date: date(pay.then.at), amount: money(pay.then.amount, currency), per })
      : t('billing.notice.thenDiscount', { date: date(pay.then.at), amount: money(pay.then.amount, currency), per, until: pay.discountUntil ? date(pay.discountUntil) : '' });
    out.push({ kind: 'discount', text });
  } else if (pay.next.amount < full) {
    // The full price comes back: said only when the payment before it was less.
    out.push({ kind: 'price', text: t('billing.notice.thenFull', { date: date(pay.then.at), amount: money(full, currency), per }) });
  }
  return out;
}

/** The notices of a plan as a list under its main facts, one row each, coloured by kind. */
export function PlanNotices({ notices }: { notices: PlanNotice[] }) {
  if (notices.length === 0) return null;
  return (
    <ul className={styles.planNotices}>
      {notices.map((notice, i) => (
        <li key={i} className={styles.planNotice} data-kind={notice.kind} role={notice.live ? 'status' : undefined}>
          <span className={styles.planNoticeDot} aria-hidden="true" />
          <span>{notice.text}</span>
        </li>
      ))}
    </ul>
  );
}
