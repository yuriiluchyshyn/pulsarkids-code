import type { AdminAccount, GiftMonths } from '@/core/account/api/client';

type Billing = AdminAccount['billing'];

/** Why the account cannot be given free months, in the owner's words; null — it can. The server checks the same and more. */
export function giftRefusal(billing: Billing): string | null {
  if (billing?.status === 'past_due' || billing?.status === 'unpaid') return 'Поновлення ще не оплачено.';
  if (billing?.access !== 'basic' && billing?.access !== 'family') return 'Лише для Базового і Сімейного.';
  if (billing.cancelAtPeriodEnd) return 'План скасовано.';
  if (billing.gift === 'free_months') return 'Безкоштовні місяці ще тривають.';
  return null;
}

/** The next payment as it is, and as it will be with the free months (the API counts the same: calendar months, UTC). */
export function giftDates(billing: Billing, months: GiftMonths): { from: Date; until: Date } | null {
  const iso = billing?.status === 'trialing' ? billing.trialEnd : billing?.periodEnd;
  if (!iso) return null;
  const from = new Date(iso);
  const until = new Date(from);
  until.setUTCDate(1);
  until.setUTCMonth(until.getUTCMonth() + months);
  const lastDay = new Date(Date.UTC(until.getUTCFullYear(), until.getUTCMonth() + 1, 0)).getUTCDate();
  until.setUTCDate(Math.min(from.getUTCDate(), lastDay));
  return { from, until };
}
