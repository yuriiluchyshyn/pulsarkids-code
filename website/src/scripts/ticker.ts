/**
 * The season on every page (`/admin/showcase` of the game's admin panel, `docs/architecture/showcase-themes-and-offers.md`):
 * `GET /api/site/visitor` says which theme the pages wear (`showcase.siteTheme` → `<html data-theme="black-friday">`)
 * and whether the ribbon over the header runs — «BLACK FRIDAY · Up to 50 % off…», its words built into the page
 * (`ticker.*` of the dictionary, `{percent}` filled here). With «reduce motion» it stands still in the middle
 * (`ticker.css`). Nothing while the paid mode is off: the API then says Classic, no ribbon.
 */
import { tickerPercent, type ShowcaseState } from '@pulsar/plans';
import { visitor } from './visitor.ts';

const THEME: Record<string, string> = { black_friday: 'black-friday' };

export async function wireTicker(): Promise<void> {
  const showcase: ShowcaseState | undefined = (await visitor())?.showcase;
  if (!showcase) return;
  const theme = THEME[showcase.siteTheme];
  if (theme) document.documentElement.dataset.theme = theme;
  const percent = tickerPercent(showcase);
  const ribbon = document.querySelector<HTMLElement>('[data-promo-ticker]');
  if (!ribbon || !percent) return;
  const words = (showcase.siteTheme === 'black_friday' ? ribbon.dataset.textBlackFriday : ribbon.dataset.textClassic) ?? '';
  const text = words.replace('{percent}', String(percent));
  if (!text) return;
  const still = document.createElement('p');
  still.className = 'promo-ticker-still';
  still.textContent = text;
  // The running copy is for the eye only: the still line is what a screen reader reads.
  const run = document.createElement('div');
  run.className = 'promo-ticker-run';
  run.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < 2; i += 1) {
    const span = document.createElement('span');
    span.textContent = text;
    run.appendChild(span);
  }
  ribbon.replaceChildren(still, run);
  ribbon.setAttribute('role', 'note');
  ribbon.hidden = false;
  // The header and what sticks under it stand below the ribbon, which sticks to the top (`header.css`).
  const height = () => document.documentElement.style.setProperty('--ticker-h', `${ribbon.offsetHeight}px`);
  height();
  window.addEventListener('resize', height, { passive: true });
}
