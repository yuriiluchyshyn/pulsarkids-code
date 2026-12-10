/** What an inner page — a legal text, a page of a game — does once it is read: its links into the game and its language menu, nothing else of the main page. */
import { rememberLangChoice } from '@pulsar/platform/browser';
import { wireAnalytics } from './analytics/index.ts';
import { wireTwinkles } from './twinkle.ts';
import { wireConsent } from './consent.ts';
import { showPricingLinks } from './visitor.ts';
import { wireTicker } from './ticker.ts';
import { wireLanguageMenu } from './language.ts';
import { wirePricingLinks } from './pricing-links.ts';
import { wirePortalLinks } from './portals.ts';
import { wireSheet } from './sheets.ts';
import { wireSheetGate } from './sheet-gate.ts';
import { wireFaq } from './faq.ts';
import { stampVersions } from './version.ts';
import { wireDemo } from './demo.ts';

wirePortalLinks();
wireDemo();
wireTwinkles();
wireAnalytics();
wireLanguageMenu();
void showPricingLinks();
void wireTicker();
void wireConsent();
wirePricingLinks();
wireSheetGate();
wireSheet();
wireFaq();
stampVersions();
// The letter form is only on `/contacts/`: its code is fetched there alone.
if (document.querySelector('#letter-modal')) void import('./letter/index.ts').then(({ wireLetterForm }) => wireLetterForm());
// The sheet maker is only on `/worksheets/`: its code is fetched there alone.
if (document.querySelector('[data-printables]')) void import('./printables/page.ts').then(({ wirePrintables }) => wirePrintables());

// Going back to the main page, the reader stays in the language of the page: without
// this «/» would send them by their country (`scripts/aws/Caddyfile`) — from a Ukrainian page to the Polish one.
document.querySelectorAll<HTMLAnchorElement>('a[data-home]').forEach((link) => {
  link.addEventListener('click', () => rememberLangChoice(document.documentElement.lang));
});

// «More games of the galaxy»: every other game is in the page; a few of them, drawn anew on each visit, are shown.
document.querySelectorAll<HTMLElement>('[data-shuffle]').forEach((grid) => {
  const shown = Number(grid.dataset.shuffle) || 4;
  const cards = [...grid.children] as HTMLElement[];
  for (let i = cards.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  cards.forEach((card, i) => {
    card.hidden = i >= shown;
    grid.appendChild(card);
  });
});

const year = document.getElementById('year');
if (year) year.textContent = String(new Date().getFullYear());
