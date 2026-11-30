import type { PlanState } from '@/core/account/api/client';
import type { useT } from '@/core/translator';

type Plan = NonNullable<PlanState['plan']>;

/** The day a Family set to end stops: its trial's last day in a trial, else the end of its paid period. */
export function endOf(plan: Plan): string | null {
  return plan.status === 'trialing' && plan.trialEnd ? plan.trialEnd : plan.periodEnd;
}

/**
 * What a Family set to end with its period says under its name: until when it works and what
 * comes after — no plan and every child deleted, or Basic and the children it has no room for, by name. A Family set
 * to end before that day says only when it ends (`billing.section.cancelled`).
 */
export function endingNote(t: ReturnType<typeof useT>, plan: Plan, words: { paidName: string; freeName: string; date: string; nameOf: (id: string) => string | null }): string {
  const { paidName, freeName, date, nameOf } = words;
  if (plan.afterCancel === 'none') return t('billing.section.endsNone', { name: paidName, date });
  if (plan.afterCancel === 'free') {
    const names = (plan.childrenToRemove ?? []).map(nameOf).filter((name): name is string => Boolean(name));
    return names.length
      ? t('billing.section.endsFreeKids', { name: paidName, free: freeName, date, names: names.join(', ') })
      : t('billing.section.endsFree', { name: paidName, free: freeName, date });
  }
  return t('billing.section.cancelled', { date });
}

/** What a plan that goes down to a lower one says under its name: until when it works, what begins then, and who is deleted. */
export function movingNote(t: ReturnType<typeof useT>, change: NonNullable<Plan['change']>, words: { paidName: string; nextName: string; date: string; nameOf: (id: string) => string | null }): string {
  const names = change.childrenToRemove.map(words.nameOf).filter((name): name is string => Boolean(name));
  const said = { name: words.paidName, free: words.nextName, date: words.date };
  return names.length ? t('billing.section.endsFreeKids', { ...said, names: names.join(', ') }) : t('billing.section.endsFree', said);
}
