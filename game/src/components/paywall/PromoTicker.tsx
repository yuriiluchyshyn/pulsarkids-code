import { tickerPercent, type ShowcaseState } from '@pulsar/plans';
import { useT } from '@/core/translator';
import tickerStyles from './PromoTicker.module.css';

/**
 * The season's ribbon atop the window of plans (`/admin/showcase`): «BLACK FRIDAY · Up to 50 % off…» — the owner's
 * per cent or the largest discount on offer, as the API says it (`showcase.ticker`). It runs along slowly; with
 * «reduce motion» (and on lite Android) it stands still in the middle. Nothing when the ticker is off.
 */
export function PromoTicker({ showcase }: { showcase: ShowcaseState | null | undefined }) {
  const t = useT();
  const percent = tickerPercent(showcase);
  if (!percent || !showcase) return null;
  const text = t(showcase.siteTheme === 'black_friday' ? 'billing.ticker.black_friday' : 'billing.ticker.classic', { percent });
  return (
    <div className={tickerStyles.ticker} role="note" data-ticker>
      <p className={tickerStyles.tickerStill}>{text}</p>
      {/* The running copy is for the eye only: the still line above is what a screen reader reads. */}
      <div className={tickerStyles.tickerRun} aria-hidden>
        <span>{text}</span>
        <span>{text}</span>
      </div>
    </div>
  );
}
