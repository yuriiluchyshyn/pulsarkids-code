import { firstView, offeredView, type Catalog, type PaidTier, type View } from '@pulsar/plans';
import type { Access, PlanState } from '@/core/account/api/client';

/** Whether the account pays for no plan: nothing chosen, or the free one. */
export function withoutPaidPlan(access: Access | null | undefined): boolean {
  return access === 'none' || access === 'free' || access == null;
}

/** The plan an account pays for, or null. */
export function paidTierOf(access: Access | null | undefined): PaidTier | null {
  return access === 'basic' || access === 'family' ? access : null;
}

/** The plans as the account has them now: its own period, region and children; else the visitor's first view. */
export function viewOf(catalog: Catalog, state: PlanState | null): View | null {
  const first = firstView(catalog);
  const plan = state?.plan;
  const tier = paidTierOf(state?.access);
  if (!first || !tier || !plan) return first;
  // A family on Basic looks at Family: its region and period stay, the children are Family's.
  if (tier === 'basic') return offeredView(catalog, { ...first, region: plan.region ?? first.region, period: plan.period ?? first.period });
  // A period the showcase switched off (`/admin/showcase`) is not shown: the other one is offered instead.
  return offeredView(catalog, { region: plan.region ?? first.region, period: plan.period ?? first.period, children: plan.children ?? first.children });
}
