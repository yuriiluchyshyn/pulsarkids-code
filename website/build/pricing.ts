import type { Dict } from '@pulsar/i18n';
import { TRIAL_PATH, type PublicUrls } from '@pulsar/platform';
import { sitePath, type SiteLang } from '../src/languages.ts';
import COUNTS from '@pulsar/catalog/counts' with { type: 'json' };
import { featuresOf, freePlan, type CatalogPlan } from '@pulsar/plans';
import { counted, formatPrice, paidPlan, pricingLd, regionOfLang, viewIn, renderPlans, say, type Catalog, type Words } from '../src/plans.ts';
import type { Dictionaries } from './pages.ts';

/**
 * The page of prices, `/pricing/` (and `/uk/pricing/`, `/pl/pricing/`). The
 * plans, prices and «what is included» are Stripe's: the build asks the API
 * for them (`GET /api/site/plans`) and draws them into the page with
 * `src/plans.ts`, so a crawler reads every price of the language's region in
 * the HTML (and every region's in the JSON-LD); in the browser
 * `src/scripts/pricing.ts` asks again and draws the visitor's region — an
 * edit in Stripe shows without a new build — and «Розпочати пригоду» opens
 * the window of paying (`src/scripts/pricing/flow.ts`). When the build cannot reach the
 * API the page is built without prices and the browser fills them in — and
 * such a page is `noindex` and out of `sitemap.xml`: it has nothing to offer yet.
 *
 * Whether the page is offered at all is the owner's switch (`/admin/settings`,
 * read from `GET /api/site/visitor`): off, the script sends a visitor to the main page.
 */
export const PRICING_SLUG = 'pricing/';

/** The address the plans are asked at. */
export const plansUrl = (urls: PublicUrls): string => `${urls.api}/api/site/plans`;

/** How long the build waits for the API before it builds the page without prices. */
const FETCH_WAIT_MS = 8000;

/** The plans as the API has them now, or null — the build goes on without them. */
export async function fetchCatalog(urls: PublicUrls): Promise<Catalog | null> {
  try {
    const response = await fetch(plansUrl(urls), { signal: AbortSignal.timeout(FETCH_WAIT_MS) });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return (await response.json()) as Catalog;
  } catch (err) {
    console.warn(`[pricing] the plans were not read from ${plansUrl(urls)} (${(err as Error).message}): the page is built without prices, the browser fills them in`);
    return null;
  }
}

export interface PricingPage {
  title: string;
  description: string;
  /** The page's `<main>`, ready HTML. */
  body: string;
  /** The structured data. */
  ld: string;
}

export function pricingPage(lang: SiteLang, urls: PublicUrls, dictionaries: Dictionaries, catalog: Catalog | null): PricingPage {
  const words = dictionaries[lang].pricing as Words;
  const meta = dictionaries[lang].pricingMeta as Dict;
  const title = String(meta.title);
  const description = String(meta.description);
  // The build asks from a server, whose country is nobody's: the static HTML (for crawlers) shows its language's region; the browser draws it anew in the visitor's region by their country (`firstView`), never by the language.
  const esc = (text: string): string => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const body = [
    `<div class="wrap pricing-hero"><h1><small class="eyebrow">${esc(say(words, 'eyebrow'))}</small> ${esc(say(words, 'title'))}</h1></div>`,
    `<section class="plans"><div class="wrap" data-plans>${renderPlans(catalog, catalog ? viewIn(catalog, regionOfLang(catalog, lang)) : null, lang, words)}</div></section>`,
    `<section class="final"><div class="wrap band"><h2>${esc(say(words, 'final.title'))}</h2><p class="sub" style="margin-inline: auto">${esc(say(words, 'final.sub'))}</p><div class="cta"><a class="btn btn-try" data-portal="play" data-trial href="${esc(urls.play + TRIAL_PATH)}"><span class="emoji" aria-hidden="true">🚀</span> ${esc(say(words, 'final.cta'))}</a></div></div></section>`,
  ].join('\n');
  const url = `${urls.site}/${sitePath(lang)}${PRICING_SLUG}`;
  return { title, description, body, ld: pricingLd(catalog, lang, url, urls.site, title, description) };
}

/** The regions' names for the assistants (`llms.txt` is in English). */
const REGION_NAMES: Record<string, string> = { US: 'United States', CA: 'Canada', EU: 'European Union', PL: 'Poland', UA: 'Ukraine' };

/**
 * The plans and their prices in every region, for `llms.txt` — so an assistant asked «how much does Pulsar Kids cost»
 * answers with the real numbers. Everything is Stripe's, read by the build; a season's discount is not told (it ends
 * before the next build would say so). In English, as `llms.txt` is.
 */
export function pricesForAssistants(catalog: Catalog, urls: PublicUrls, dictionaries: Dictionaries): string {
  const lang = 'en';
  const words = dictionaries[lang].pricing as Words;
  const free = freePlan(catalog);
  // The same lines as the page of prices: the numbers of games filled in, and Family without what Basic already says.
  const of = COUNTS.en;
  const lines_ = (plan: CatalogPlan, base?: CatalogPlan): string =>
    featuresOf(plan, lang, base, { games: counted(words, 'games', of.games, lang), topics: counted(words, 'topics', of.topics, lang) }).join('; ');
  const lines = ['## Prices', '', `- [Prices](${urls.site}/${sitePath('en')}${PRICING_SLUG}): the plans and the price in your country.`];
  if (free) lines.push(`- **${free.name[lang] ?? free.id}**: free, no card. ${lines_(free)}.`);
  for (const paid of [paidPlan(catalog, 'basic'), paidPlan(catalog)]) {
    if (!paid) continue;
    const base = paid.tier === 'basic' ? free : (paidPlan(catalog, 'basic') ?? free);
    const facts = [paid.facts.trialDays ? `${paid.facts.trialDays}-day free trial` : null, paid.facts.childrenIncluded ? `${paid.facts.childrenIncluded} ${paid.facts.childrenIncluded === 1 ? 'child' : 'children'} included` : null].filter(Boolean);
    lines.push(`- **${paid.name[lang] ?? paid.id}**: a subscription${facts.length ? ` (${facts.join(', ')})` : ''}, cancel any time. ${base ? `Everything in ${base.name[lang] ?? base.id}, plus: ` : ''}${lines_(paid, base)}.`);
    for (const region of catalog.regions) {
      const month = paid.prices.find((price) => price.region === region.id && price.period === 'month');
      const year = paid.prices.find((price) => price.region === region.id && price.period === 'year');
      const parts = [month && `${formatPrice(month.amount, month.currency, lang)} a month`, year && `${formatPrice(year.amount, year.currency, lang)} a year`].filter(Boolean);
      if (!parts.length) continue;
      const tax = (month ?? year)?.taxIncluded === false ? ' (plus sales tax where it applies)' : '';
      lines.push(`  - ${REGION_NAMES[region.id] ?? region.id}: ${parts.join(' or ')}${tax}`);
    }
  }
  return `${lines.join('\n')}\n`;
}
