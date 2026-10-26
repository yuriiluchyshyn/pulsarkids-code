import { useT } from '@/core/translator';
import { AnalyticsEvent, useTrackOpen } from '@/core/app/analytics';
import { usePageMeta } from '@/core/app/seo/usePageMeta';
import { getPortal } from '@/core/app/portal';
import { SubPageHeader } from '@/components/layout/SubPageHeader';
import { Button } from '@/components/ui/Button';
import { ParentDashboard } from '@/components/parent/ParentDashboard';
import { useOpenChildGame } from '@/components/parent/useOpenChildGame';
import { PaywallGate } from '@/components/paywall/PaywallGate';
import { QuickAccess } from '@/components/quick/QuickAccess';

/** Settings page (profile, theme, audio, pacing, goals). Opened from the gear. */
export function ParentPage() {
  const t = useT();
  usePageMeta({ title: t('parentLogin.title') });
  useTrackOpen(AnalyticsEvent.ParentOpen, undefined, true);
  const childGame = useOpenChildGame();
  return (
    <div className="page stack">
      {/* The parents' portal has no page of the child's to go back to: the header's way out is the child's game. */}
      <SubPageHeader
        title={t('page.settings')}
        icon="⚙️"
        backTo={getPortal() === 'parent' ? null : '/'}
        action={
          <Button size="sm" icon="🎮" onClick={() => childGame.open()}>
            {t('parent.profile.openGame')}
          </Button>
        }
      />
      {childGame.failed && <p className="muted">{t('parent.profile.openFailed')}</p>}
      <ParentDashboard />
      {/* The paywall: an offer from a link, a plan to choose, the cabinet's «Підписка» (paid mode only). */}
      <PaywallGate />
      {/* Quick access to the cabinet: offered by itself once the visit has lasted a while, or from its section. */}
      <QuickAccess audience="parent" offerByItself />
    </div>
  );
}
