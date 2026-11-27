import { afterCoupon } from '@pulsar/plans';
import type { PlanState } from '@/core/account/api/client';
import type { useT } from '@/core/translator';
import { factDate, factLines } from './factLines';

type Plan = NonNullable<PlanState['plan']>;

/**
 * The plan's price as facts of its card. With a discount on the subscription (Black Friday's first month, the year's
 * start discount, the one taken to stay) the parent sees what is charged now and, from the day it ends, the full price
 * — never only the full price that is not what the next charge will be.
 */
export function priceFacts(
  t: ReturnType<typeof useT>,
  plan: Plan,
  total: { amount: number; currency: string },
  money: (minor: number, currency: string) => string,
  per: string,
  lang: string,
): [string, string][] {
  const full = factLines(money(total.amount, total.currency), per);
  const discount = plan.discount;
  if (!discount || (!discount.percentOff && !discount.amountOff)) return [[t('billing.now.price'), full]];
  const now = discount.percentOff ? afterCoupon(total.amount, discount.percentOff) : Math.max(0, total.amount - (discount.amountOff ?? 0));
  const facts: [string, string][] = [[t('billing.now.priceDiscounted'), factLines(money(now, total.currency), per)]];
  if (discount.fullFrom) facts.push([t('billing.now.priceFrom', { date: factDate(discount.fullFrom, lang).replace('\n', ' ') }), full]);
  return facts;
}
