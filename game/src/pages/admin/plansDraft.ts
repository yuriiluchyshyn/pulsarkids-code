import type { AdminPlanRights, PlanEdit, PlansConfig } from '../../core/account/api/client.ts';
import type { PlanTier } from '@pulsar/plans';

export type FlagKey = 'onSite' | 'onPaywall' | 'timeControl' | 'familyGoals' | 'progress' | 'customThemes' | 'startLevel';
/** What was changed and not saved yet, plan by plan. */
export type Draft = Partial<Record<PlanTier, PlanEdit>>;

/** A plan as it would be once the draft is saved. */
export function draftOf(plan: AdminPlanRights, edit: PlanEdit | undefined): AdminPlanRights {
  if (!edit) return plan;
  const { games, ...rights } = edit;
  const opened = Object.entries(games ?? {}).filter((entry): entry is [string, boolean] => entry[1] !== null);
  return { ...plan, ...rights, games: { ...plan.games, ...Object.fromEntries(opened) } };
}

/** Only what differs from what is kept — a switch put back is no change — and how many that is. */
export function changesOf(plans: PlansConfig, draft: Draft): { edits: Draft; count: number } {
  const edits: Draft = {};
  let count = 0;
  for (const [tier, edit] of Object.entries(draft) as [PlanTier, PlanEdit][]) {
    const plan = plans[tier];
    const { games = {}, ...rights } = edit;
    const changed = Object.entries(rights).filter(([key, value]) => plan[key as keyof typeof plan] !== value);
    const changedGames = Object.entries(games).filter(([id, open]) => plan.games[id] !== open);
    if (changed.length + changedGames.length === 0) continue;
    edits[tier] = { ...Object.fromEntries(changed), ...(changedGames.length ? { games: Object.fromEntries(changedGames) } : {}) };
    count += changed.length + changedGames.length;
  }
  return { edits, count };
}
