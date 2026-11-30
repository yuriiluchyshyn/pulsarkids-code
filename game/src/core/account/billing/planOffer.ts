/**
 * When the window of plans opens by itself (`docs/specs/features/plan-offer.feature`): from the second sign-in on, once a
 * sign-in, for a family on the free plan or Basic that has not ticked «never show these offers again».
 */
export interface OfferFacts {
  paidMode: boolean;
  /** The account's plan (`GET /api/billing/me`). */
  access: string;
  /** How many times the parent has signed in, as the server counts. */
  logins: number;
  /** «Never again» — the account's own setting. */
  off: boolean;
  /** This sign-in (`useAuthStore.since`) and the one the window was last settled for. */
  since: number | null;
  settledFor: string | null;
}

const FIRST_LOGIN = 2;
/** `none` — the free plan's subscription is not made yet (Stripe is slow or refused): its rights are the free plan's. */
const OFFERED_TO = new Set(['none', 'free', 'basic']);

export const offerDue = (facts: OfferFacts): boolean =>
  facts.paidMode && OFFERED_TO.has(facts.access) && facts.logins >= FIRST_LOGIN && !facts.off && facts.since !== null && facts.settledFor !== String(facts.since);

/** The sign-in the window was settled for — shown, or put aside by what a link opened. One per device, so a second tab is quiet. */
const KEY = 'pulsar-plan-offer-v1';

export function settledFor(): string | null {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

export function keepSettled(since: number | null): void {
  try {
    localStorage.setItem(KEY, String(since));
  } catch {
    // Storage is off: `usePlan.offerSettledFor` keeps it while this page lives.
  }
}
