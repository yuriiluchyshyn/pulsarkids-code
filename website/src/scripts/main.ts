/** Everything the public page does once it is read. Each part minds one thing and knows nothing of the others. */
import { wireAnalytics } from './analytics/index.ts';
import { wireTwinkles } from './twinkle.ts';
import { wireConsent } from './consent.ts';
import { showPricingLinks } from './visitor.ts';
import { wireTicker } from './ticker.ts';
import { wireLanguageMenu } from './language.ts';
import { wirePricingLinks } from './pricing-links.ts';
import { wirePortalLinks } from './portals.ts';
import { animateOnScroll } from './reveal.ts';
import { countArrival } from './visit.ts';
import { wireFaq } from './faq.ts';
import { stampVersions } from './version.ts';
import { wireShowcase } from './showcase.ts';
import { wireCue } from './cue.ts';
import { wireDemo } from './demo.ts';
import { rememberAdClick } from '@pulsar/platform/browser';
import { wireJourney } from './journey.ts';
import { wireBarDemo } from './bar-demo.ts';

// A click on a Meta ad (`fbclid`), kept for the demo it may lead to: the demo's cabinet tells Meta of the account.
rememberAdClick();
wirePortalLinks();
wireDemo();
countArrival();
wireTwinkles();
wireAnalytics();
wireLanguageMenu();
void showPricingLinks();
void wireTicker();
void wireConsent();
wirePricingLinks();
animateOnScroll();
wireFaq();
stampVersions();
wireShowcase();
wireCue();
wireJourney();
wireBarDemo();

const year = document.getElementById('year');
if (year) year.textContent = String(new Date().getFullYear());
