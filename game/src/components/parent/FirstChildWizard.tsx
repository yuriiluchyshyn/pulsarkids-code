import { useEffect, useRef } from 'react';
import { useAuthStore } from '@/core/account/auth/useAuthStore';
import { usePlan, usePlanOfferDue } from '@/core/account/billing/usePlan';
import { useGameStore } from '@/core/child/store/useGameStore';
import { wizardAsked, wizardSkipped, wizardTaken } from '@/core/app/childWizardLinks';
import { AnalyticsEvent, AnalyticsParam, track } from '@/core/app/analytics';

/** Why the child's wizard opened, as counted (`child_wizard_open`). */
export type WizardReason = 'auto' | 'link' | 'add';

/** Counts an opening of the child's wizard. */
export const countWizardOpen = (reason: WizardReason): void => track(AnalyticsEvent.ChildWizardOpen, { [AnalyticsParam.Reason]: reason });

/**
 * When the child's wizard (`wizard/ChildWizard`, opened through `ChildManager`) opens by itself
 * (`docs/specs/features/first-child-wizard.feature`): a parent signed in to an account with no child, once the window of
 * plans is out of the way (`PaywallGate`, `planOffer.ts`) —
 *
 * - from the second sign-in on, at every sign-in, until «Налаштувати пізніше» puts it away till the next one;
 * - at any sign-in, the first too, when the activation letter's link asked for it (`?openWizard=create-child`).
 *
 * The first sign-in leaves the cabinet to the parent; there the wizard comes with «Додати дитину» or after the plan.
 */
export function FirstChildWizard({ onCreate }: { onCreate: (reason: WizardReason) => void }) {
  const token = useAuthStore((s) => s.token);
  const childId = useAuthStore((s) => s.childId);
  const since = useAuthStore((s) => s.since);
  const children = useGameStore((s) => s.children.length);
  const logins = useGameStore((s) => s.logins ?? 0);
  const plan = usePlan((s) => s.state);
  const paywall = usePlan((s) => s.paywall);
  const offer = usePlanOfferDue();
  /** The sign-in the wizard already opened in: once per sign-in. */
  const openedFor = useRef<number | null | undefined>(undefined);

  const asked = wizardAsked();
  const ready = Boolean(token) && !childId && children === 0 && plan !== null && paywall === null && !offer;
  const due = ready && (asked || (logins >= 2 && !wizardSkipped(since)));

  useEffect(() => {
    if (!due || openedFor.current === since) return;
    openedFor.current = since;
    wizardTaken();
    onCreate(asked ? 'link' : 'auto');
  }, [due, since]); // eslint-disable-line react-hooks/exhaustive-deps

  return null;
}
