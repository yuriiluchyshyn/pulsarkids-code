/**
 * What the site counts (`../docs/architecture/website-code-implementation/analytics.md`): a visit to a page, a press of a button that
 * opens the trial game, and what a visitor does on the page (`interactions.ts`). Where it goes is `trackers.ts`; the names are `@pulsar/analytics`'s.
 */
import { AnalyticsEvent, AnalyticsParam, createAnalytics } from '@pulsar/analytics';
import { GAME_PARAM } from '@pulsar/platform';
import { trackInteractions } from './interactions.ts';
import { START_LINKS } from '../start-links.ts';
import { SITE_TRACKERS } from './trackers.ts';

const analytics = createAnalytics(() => ({ [AnalyticsParam.Lang]: document.documentElement.lang }));

/** A sheet was sent to the printer; `game` is the game of its topic. */
export const countSheetPrint = (game: string): void => analytics.track(AnalyticsEvent.SheetPrint, { [AnalyticsParam.Game]: game });

export function wireAnalytics(): void {
  analytics.install(SITE_TRACKERS);
  analytics.track(AnalyticsEvent.SiteVisit, { [AnalyticsParam.PagePath]: window.location.pathname });
  // The ways to start: the trial's address (a game's page) and the sign-up itself (the main page's buttons).
  document.querySelectorAll<HTMLAnchorElement>(START_LINKS).forEach((link) => {
    link.addEventListener('click', () =>
      analytics.track(AnalyticsEvent.TrialClick, { [AnalyticsParam.Game]: new URL(link.href).searchParams.get(GAME_PARAM) ?? '' }),
    );
  });
  trackInteractions((event, params) => analytics.track(event, params));
}
