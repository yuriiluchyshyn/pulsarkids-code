import { firstView, offeredView, type Catalog, type View } from '@pulsar/plans';
import type { Access, PlanState } from '@/core/account/api/client';

/**
 * Whether the account has no paid plan at all: nothing chosen, or the free Basic. Written as a list of the free states,
 * so any paid plan — Family, a gift, a plan added later — counts as paid without changing this.
 */
export function withoutPaidPlan(access: Access | null | undefined): boolean {
  return access === 'none' || access === 'free' || access == null;
}

/** The plans as the account has them now: Family's own period, region and children; else the visitor's first view. */
export function viewOf(catalog: Catalog, state: PlanState | null): View | null {
  const first = firstView(catalog);
  const plan = state?.plan;
  if (!first || state?.access !== 'family' || !plan) return first;
  // A period the showcase switched off (`/admin/showcase`) is not shown: the other one is offered instead.
  return offeredView(catalog, { region: plan.region ?? first.region, period: plan.period ?? first.period, children: plan.children ?? first.children });
}
