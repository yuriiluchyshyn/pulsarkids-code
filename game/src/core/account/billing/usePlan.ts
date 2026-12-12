/**
 * The plan of the signed-in parent's account and the paywall's state — one
 * store, read by the paywall (`components/paywall`) and the cabinet's
 * «Підписка». The server decides what the account has (`GET /api/billing/me`);
 * the plans and prices are Stripe's (`GET /api/billing/plans`).
 */
import { create } from 'zustand';
import { AnalyticsEvent, AnalyticsParam, track } from '@/core/app/analytics';
import type { Catalog, View } from '@pulsar/plans';
import { billingApi, type PlanState } from '@/core/account/api/client';
import { useAuthStore } from '@/core/account/auth/useAuthStore';
import { useGameStore } from '@/core/child/store/useGameStore';
import { keepSettled, offerDue, settledFor } from './planOffer';

/**
 * Why the paywall is open: an
 * offer from a link, the reminder that opens by itself from the second sign-in on
 * (`reminder`, `planOffer.ts`), the parent asked (`upgrade`), or a parent with Family
 * changes its plan (`change` — the subscription's «Змінити план»). Whatever the
 * reason, it is the same window: what it shows follows the account's plan.
 */
export type PaywallReason = 'offer' | 'reminder' | 'upgrade' | 'change';

export interface Paywall {
  reason: PaywallReason;
  step: 'plans' | 'checkout' | 'done' | 'gift';
  /** The closed games the evening letter told of: the window says the plans that open them. */
  games?: string[];
  view: View | null;
  /** A promotion code the link brought. */
  promo?: string;
  /** What the parent reached for that their plan does not give — the offer says so above the plans. */
  perk?: Perk;
}

/** What a plan may not give: goals, setting the time, more children, the progress, every theme, the starting step. */
export type Perk = 'goals' | 'time' | 'children' | 'progress' | 'level';

/**
 * A step the parent's plan does not cover, asked about in a small window before the payment opens (`UpsellDialog`):
 * `upgrade` — a perk of a higher plan (the window leads to its payment); `seat` — every place of the paid plan is
 * taken (`nth` — the place the new child would take; `go` — what opens on «Додати місце»).
 */
export type Upsell = { kind: 'upgrade'; perk?: Perk } | { kind: 'seat'; nth: number; go: () => void };

/**
 * What the plan holds back from the parents, as the server holds it (`SubscriptionService.allowanceOf`) — the cabinet
 * asks the same to offer the plans in place of a control. Nothing is held back while the paid mode is off.
 */
export function useAllowance(): { goals: boolean; time: boolean; progress: boolean; level: boolean; children: number | null } {
  const state = usePlan((s) => s.state);
  const rights = state?.paidMode ? state.allowance?.rights : null;
  return {
    goals: rights?.familyGoals === false,
    time: rights?.timeControl === false,
    progress: rights?.progress === false,
    level: rights?.startLevel === false,
    children: state?.paidMode ? (state.allowance?.children ?? null) : null,
  };
}

const DAY_MS = 24 * 60 * 60_000;

/** Whole days left of the demo's week, at least one while it lasts; null — the week is over or there was none. */
export function demoDaysLeft(until: string | null | undefined, now = Date.now()): number | null {
  const end = until ? Date.parse(until) : NaN;
  if (!Number.isFinite(end) || end <= now) return null;
  return Math.max(1, Math.ceil((end - now) / DAY_MS));
}

/**
 * A demo account (not confirmed yet) in its first week (`demo-access.md`): the cabinet and the window of plans call it
 * «Демо» and say when it ends — not the free plan Stripe has for it, nor whose rights it has. Null — no demo week.
 */
export function useDemoWeek(): { days: number; ends: string } | null {
  const demo = useGameStore((s) => s.confirmed === false);
  const until = useGameStore((s) => s.demoFullGamesUntil);
  const days = demo ? demoDaysLeft(until) : null;
  return days !== null && until ? { days, ends: until } : null;
}

/** Whether the window of plans is to open by itself in this sign-in. */
export function usePlanOfferDue(): boolean {
  const state = usePlan((s) => s.state);
  const offerSettledFor = usePlan((s) => s.offerSettledFor);
  const since = useAuthStore((s) => s.since);
  const logins = useGameStore((s) => s.logins ?? 0);
  const off = useGameStore((s) => s.planOfferOff === true);
  return state !== null && offerDue({ paidMode: state.paidMode, access: state.access, logins, off, since, settledFor: offerSettledFor });
}

/** The name of the account's plan in a language, as Stripe has it. */
export const planNameOf = (state: PlanState | null, lang: string): string => state?.name?.[lang] ?? state?.name?.en ?? '';

interface PlanStore {
  state: PlanState | null;
  catalog: Catalog | null;
  paywall: Paywall | null;
  /** The sign-in the reminder of the plans was settled for (`planOffer.ts`). */
  offerSettledFor: string | null;
  settleOffer: (since: number | null) => void;
  /** The steps of giving Family up, when open. */
  giveUp: boolean;
  setGiveUp: (giveUp: boolean) => void;
  /** Ask the server anew what the account has (and the plans, once). */
  load: (token: string) => Promise<PlanState | null>;
  setState: (state: PlanState) => void;
  open: (paywall: Paywall) => void;
  /** The window before the payment (`UpsellDialog`); null — it is closed. */
  upsell: Upsell | null;
  ask: (upsell: Upsell | null) => void;
  update: (patch: Partial<Paywall>) => void;
  close: () => void;
}

export const usePlan = create<PlanStore>((set, get) => ({
  state: null,
  catalog: null,
  paywall: null,
  upsell: null,
  ask: (upsell) => {
    set({ upsell });
    if (upsell) track(AnalyticsEvent.PaywallView, { [AnalyticsParam.Reason]: upsell.kind === 'seat' ? 'upsell_seat' : `upsell_${upsell.perk ?? 'plan'}` });
  },
  giveUp: false,
  offerSettledFor: settledFor(),
  settleOffer: (since) => {
    keepSettled(since);
    set({ offerSettledFor: String(since) });
  },
  setGiveUp: (giveUp) => set({ giveUp }),
  load: async (token) => {
    try {
      // The plans are asked anew every time: a campaign switched on while the cabinet was open
      // (Black Friday) must show at once, not after a reload. What was read before stays if the plans cannot be read.
      const [state, catalog] = await Promise.all([billingApi.me(token), billingApi.plans(token).catch(() => get().catalog)]);
      set({ state, catalog });
      return state;
    } catch {
      return null;
    }
  },
  setState: (state) => set({ state }),
  open: (paywall) => {
    set({ paywall });
    if (paywall.step === 'plans' || paywall.step === 'checkout') track(AnalyticsEvent.PaywallView, { [AnalyticsParam.Reason]: paywall.reason });
    const token = useAuthStore.getState().token;
    // The plans the window shows are today's: read anew in the background while it opens.
    void billingApi.plans(token).then((catalog) => set({ catalog }), () => undefined);
  },
  update: (patch) => set((s) => (s.paywall ? { paywall: { ...s.paywall, ...patch } } : {})),
  close: () => set({ paywall: null }),
}));
