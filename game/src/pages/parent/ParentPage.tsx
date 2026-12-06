import { useT } from '@/core/translator';
import { AnalyticsEvent, useTrackOpen } from '@/core/app/analytics';
import { usePageMeta } from '@/core/app/seo/usePageMeta';
import { DemoModeBadge } from '@/components/demo/DemoModeBadge';
import { ParentDashboard } from '@/components/parent/ParentDashboard';
import { PaywallGate } from '@/components/paywall/PaywallGate';
import { QuickAccess } from '@/components/quick/QuickAccess';
import { AdConsentBar } from '@/components/parent/AdConsentBar';

/**
 * The parents' cabinet. No page header (Spec v2.6 §2): the page begins with
 * the account; the way into a child's game is in that child's card.
 */
export function ParentPage() {
  const t = useT();
  usePageMeta({ title: t('parentLogin.title') });
  useTrackOpen(AnalyticsEvent.ParentOpen, undefined, true);
  return (
    <div className="page stack">
      <ParentDashboard />
      {/* The paywall: an offer from a link, a plan to choose, the cabinet's «Підписка» (paid mode only). */}
      <PaywallGate remind />
      {/* Quick access to the cabinet: offered by itself once the visit has lasted a while, or from its section. */}
      <QuickAccess audience="parent" offerByItself />
      {/* A parent from a Meta ad: the cookie question, after the sign-up — a quiet bar at the bottom. */}
      <AdConsentBar />
      {/* A demo account: «Демо-режим» and «Зберегти назавжди», a small card at the bottom of the screen. */}
      <DemoModeBadge place="bottom" />
    </div>
  );
}
