/**
 * The plans, drawn from what Stripe keeps. The site holds no plan, price or
 * «what is included» of its own: the API reads them from Stripe
 * (`GET /api/site/plans`, `api/…/core/Catalog.java`) and this turns its
 * answer into HTML — for the page of prices at build time (so a crawler reads
 * the prices) and in the browser, in the window of prices every page opens.
 *
 * The prices are the visitor's region's — by their country, as the API saw it;
 * there is nothing to pick. The page's own words (labels, units) are the site's
 * dictionary (`pricing.*`), handed in as `words`.
 *
 * No DOM here: the build and the page's script both use it.
 */

import { spaceLoaderHtml } from '@pulsar/brand/space-loader';
import { MAX_CHILDREN, PERIODS, baseOf, cardFeatures, childrenIncluded, extraOf, featureParts, formatPrice, freePlan, gamesOf, introOf, isChildrenLine, lowestBeforeOf, paidPlan, viewFor, periodsOf, sharedFeatures, yearBadge, type Catalog, type CatalogPlan, type FeatureCounts, type View } from '@pulsar/plans';
import COUNTS from '@pulsar/catalog/counts' with { type: 'json' };

// The plans' data and sums are shared with the game's paywall (`@pulsar/plans`); here they are only drawn.
export { MAX_CHILDREN, PERIODS, childrenIncluded, firstView, formatPrice, paidPlan, regionOfLang, totalOf, viewIn, visitorRegion } from '@pulsar/plans';
export type { Catalog, CatalogPlan, CatalogPrice, CatalogRegion, Period, View } from '@pulsar/plans';

/** The dictionary's section `pricing`, as it stands in the language's file. */
export type Words = Record<string, unknown>;

const esc = (text: string): string => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** A text of `words` by its dotted path, its `{holes}` filled. */
export function say(words: Words, path: string, holes: Record<string, string | number> = {}): string {
  const found = path.split('.').reduce<unknown>((node, part) => (node && typeof node === 'object' ? (node as Record<string, unknown>)[part] : undefined), words);
  const text = typeof found === 'string' ? found : '';
  return text.replace(/\{(\w+)\}/g, (all, name: string) => (name in holes ? String(holes[name]) : all));
}

/** «15 хвилин», «2 dzieci» — a number with its unit, in the form the language asks for. */
export function counted(words: Words, unit: string, count: number, lang: string): string {
  const forms = ((words.unit as Record<string, Record<string, string>> | undefined) ?? {})[unit] ?? {};
  const rule = new Intl.PluralRules(lang).select(count);
  return (forms[rule] ?? forms.other ?? '{count}').replace('{count}', String(count));
}

/** The words for the holes of a plan's lines (`{games}`, `{open_games}`, `{topics}`): the numbers of the plan itself. */
export const featureCounts = (words: Words, lang: string) => (plan: CatalogPlan): FeatureCounts => {
  const of = gamesOf(plan, lang, COUNTS[lang as keyof typeof COUNTS] ?? COUNTS.en);
  const games = counted(words, 'games', of.open, lang);
  return {
    games,
    open_games: of.open < of.all ? say(words, 'gamesSome', { shown: games, all: of.all }) : say(words, 'gamesAll', { shown: games }),
    topics: counted(words, 'topics', of.topics, lang),
  };
};

/** The facts the sentences speak of, each with its unit: `{minutes}` → «15 хвилин». */
export function factsOf(catalog: Catalog, words: Words, lang: string): Record<string, string> {
  const free = catalog.plans.find((plan) => plan.kind === 'free');
  const paid = paidPlan(catalog);
  const out: Record<string, string> = {};
  if (free) out.free = free.name[lang] ?? free.name.en ?? free.id;
  if (paid) out.paid = paid.name[lang] ?? paid.name.en ?? paid.id;
  if (free?.facts.dailyMinutes) out.minutes = counted(words, 'minutes', free.facts.dailyMinutes, lang);
  if (paid?.facts.trialDays) out.days = counted(words, 'days', paid.facts.trialDays, lang);
  if (paid?.facts.childrenIncluded) out.children = counted(words, 'children', paid.facts.childrenIncluded, lang);
  return out;
}

/** A block whose content changes with a choice: drawn anew, it fades in (`.swap` in pricing.css) when `animate`. */
const swap = (animate: boolean): string => (animate ? ' swap' : '');

function planCard(plan: CatalogPlan, catalog: Catalog, chosen: View, lang: string, words: Words, facts: Record<string, string>, animate: boolean, picked: Picked): string {
  const paid = plan.kind === 'paid';
  // Basic is seen for the same period and region, with its own children.
  const tier = paid && plan.tier === 'basic' ? 'basic' : 'family';
  const view = paid ? viewFor(catalog, chosen, tier) : chosen;
  const pro = paid && tier === 'family';
  const currency = catalog.regions.find((region) => region.id === view.region)?.currency ?? 'USD';
  const pick = pickOf(plan);
  const lines: string[] = [`<article class="card plan${pro ? ' plan-pro' : ''}${pick === picked ? ' plan-on' : ''}" data-plan="${esc(plan.id)}" data-pick="${pick}">`];
  // What a narrow screen shows of the chosen plan alone: the tagline, the trial, the children, the lines.
  const folded: string[] = [];
  // The name and the badge on one line, and the mark of the chosen plan.
  const badge = plan.badge[lang];
  lines.push(`<div class="plan-head"><h2>${esc(plan.name[lang] ?? plan.name.en ?? plan.id)}</h2>${badge ? `<span class="plan-badge">${esc(badge)}</span>` : ''}<input type="radio" name="plan" value="${pick}"${pick === picked ? ' checked' : ''} aria-label="${esc(plan.name[lang] ?? plan.name.en ?? plan.id)}"></div>`);
  // What a child beyond those included costs, said in the line of «what is included» that speaks of the children.
  let childrenNote = '';
  const tagline = plan.tagline[lang];
  if (tagline) lines.push(`<p class="plan-for">${esc(tagline)}</p>`);

  if (!paid) {
    lines.push(`<div class="price-block"><p class="price"><b>${esc(formatPrice(0, currency, lang))}</b> <span>${esc(say(words, 'forever'))}</span></p></div>`);
  } else {
    // The trial, said big: the first thing a parent should see on the paid card.
    if (facts.days && plan.facts.trialDays) lines.push(`<p class="trial-banner">${esc(say(words, 'freeDays', facts))}</p>`);
    // The big price is the plan's own; the children beyond those included are said apart, never added into it.
    const total = baseOf(catalog, view);
    if (total) {
      const block: string[] = [`<div class="price-block${swap(animate)}">`];
      if (view.period === 'year') {
        // Three prices, in the middle: the month as the monthly plan would charge it (crossed out), the month the year comes to
        // (the big one), and — small, under them — what is really paid, once a year.
        // On promotion (Black Friday) the first year has its own discount: the year is paid less once, then as always.
        const monthly = baseOf(catalog, { ...view, period: 'month' });
        const full = monthly ? monthly.amount * 12 : 0;
        const intro = introOf(catalog, view);
        const paidNow = intro ? intro.amount : total.amount;
        const saving = full > paidNow ? Math.round((1 - paidNow / full) * 100) : 0;
        block.push(`<p class="price-plan">${esc(say(words, 'yearPlan'))}${saving ? ` <span class="save-pill">${esc(say(words, 'save', { percent: saving }))}</span>` : ''}</p>`);
        block.push(`<p class="price">${saving && monthly ? `<s>${esc(formatPrice(monthly.amount, total.currency, lang))}</s> ` : ''}<b>${esc(formatPrice(Math.round(paidNow / 12), total.currency, lang))}</b> <span>${esc(say(words, 'perMonth'))}</span></p>`);
        block.push(
          intro
            ? `<p class="price-note price-real">${esc(formatPrice(intro.amount, intro.currency, lang))} ${esc(say(words, 'introYearFirst'))} · ${esc(say(words, 'introYearThen', { price: formatPrice(total.amount, total.currency, lang) }))}</p>`
            : `<p class="price-note price-real">${esc(formatPrice(total.amount, total.currency, lang))} ${esc(say(words, 'perYear'))}</p>`,
        );
      } else {
        // The start discount (a Stripe coupon) is what is paid first, so it is the big price; the usual month small beneath
        //.
        const intro = introOf(catalog, view);
        block.push(`<p class="price-plan">${esc(say(words, 'monthPlan'))}${intro ? ` <span class="save-pill">${esc(say(words, 'save', { percent: intro.percent }))}</span>` : ''}</p>`);
        if (intro) {
          block.push(`<p class="price price-intro"><s>${esc(formatPrice(total.amount, total.currency, lang))}</s> <b>${esc(formatPrice(intro.amount, intro.currency, lang))}</b> <span>${esc(say(words, 'introFirst'))}</span></p>`);
          block.push(`<p class="price-note price-real">${esc(say(words, 'introThen', { price: formatPrice(total.amount, total.currency, lang) }))}</p>`);
        } else {
          block.push(`<p class="price"><b>${esc(formatPrice(total.amount, total.currency, lang))}</b> <span>${esc(say(words, 'perMonth'))}</span></p>`);
        }
      }
      // EU «Omnibus»: a season's price says the lowest price of the 30 days before it.
      const lowest = lowestBeforeOf(catalog, view);
      if (lowest) block.push(`<p class="price-note">${esc(say(words, 'lowest30', { price: formatPrice(lowest.amount, lowest.currency, lang) }))}</p>`);
      // «+ …» for the children chosen beyond those included — beside the plan's price, not in it.
      const more = extraOf(catalog, view);
      if (more) {
        const kids = esc(say(words, 'extraSum', { children: counted(words, 'children', more.count, lang) }));
        const sum = view.period === 'year'
          ? `<b>+${esc(formatPrice(Math.round(more.amount / 12), more.currency, lang))}</b> ${esc(say(words, 'perMonth'))} <small>(${esc(formatPrice(more.amount, more.currency, lang))} ${esc(say(words, 'perYear'))})</small>`
          : `<b>+${esc(formatPrice(more.amount, more.currency, lang))}</b> ${esc(say(words, 'perMonth'))}`;
        block.push(`<p class="price-more">${kids} ${sum}</p>`);
      }
      if (!total.taxIncluded) block.push(`<p class="price-note">${esc(say(words, 'taxExtra'))}</p>`);
      block.push('</div>');
      lines.push(block.join(''));
      // How many children: from those the plan includes up; every one beyond is a slot of its own.
      if (total.extra) {
        const least = childrenIncluded(catalog);
        const extra = total.extra;
        childrenNote = view.period === 'year'
          ? ` — +${formatPrice(Math.round(extra.amount / 12), extra.currency, lang)} ${say(words, 'perMonth')} (${formatPrice(extra.amount, extra.currency, lang)} ${say(words, 'perYear')})`
          : ` — +${formatPrice(extra.amount, extra.currency, lang)} ${say(words, 'perMonth')}`;
        folded.push(
          `<div class="children-pick"><span class="children-label">${esc(say(words, 'children'))}</span>`,
          `<div class="stepper"><button type="button" data-children="-1" aria-label="${esc(say(words, 'fewer'))}"${view.children <= least ? ' disabled' : ''}>−</button>`,
          `<output aria-live="polite">${view.children}</output>`,
          `<button type="button" data-children="1" aria-label="${esc(say(words, 'more'))}"${view.children >= MAX_CHILDREN ? ' disabled' : ''}>+</button></div></div>`,
        );
      }
    }
  }

  lines.push('<div class="plan-more">', ...folded);
  // «Everything in Basic, plus:» for Family, without the lines Basic already says and those every plan has (said above the
  // cards) — each line its title bold and its detail beneath (`@pulsar/plans`, the same as the game's paywall).
  const base = pro ? (paidPlan(catalog, 'basic') ?? freePlan(catalog)) : paid ? freePlan(catalog) : undefined;
  const counts = featureCounts(words, lang);
  const { lines: features, plus } = cardFeatures(plan, lang, base, sharedFeatures(catalog.plans, lang, counts), counts);
  if (features.length > 0) {
    const noted = childrenNote ? features.findIndex((line) => isChildrenLine(line, childrenIncluded(catalog))) : -1;
    const heading = base && plus ? say(words, 'plus', { name: base.name[lang] ?? base.name.en ?? base.id }) : say(words, 'includes');
    const items = features.map((line, i) => {
      const [title, detail] = featureParts(i === noted ? line + childrenNote : line);
      return `<li><b>${esc(title)}</b>${detail ? `<span>${esc(detail)}</span>` : ''}</li>`;
    });
    lines.push(`<p class="plan-features-head">${esc(heading)}</p><ul class="plan-features${base && plus ? ' plan-features-plus' : ''}">${items.join('')}</ul>`);
  }
  lines.push('</div></article>');
  return lines.join('');
}

/** Which plan is chosen on the cards. */
export type Picked = 'free' | 'basic' | 'paid';

const pickOf = (plan: CatalogPlan): Picked => (plan.kind === 'free' ? 'free' : plan.tier === 'basic' ? 'basic' : 'paid');

/** What is chosen first: Family, else the last plan shown. */
export const firstPicked = (catalog: Catalog): Picked => (paidPlan(catalog) ? 'paid' : pickOf(catalog.plans[catalog.plans.length - 1]));

/** What every plan has, above the cards. */
function renderShared(catalog: Catalog, lang: string, words: Words): string {
  const shared = sharedFeatures(catalog.plans, lang, featureCounts(words, lang));
  if (shared.length === 0) return '';
  return `<div class="plans-shared"><b>${esc(say(words, 'everyPlan'))}</b>${shared.map((line) => `<span>${esc(featureParts(line)[0])}</span>`).join('')}</div>`;
}

/** The one button under the cards: on with the chosen plan. */
export function renderGo(catalog: Catalog, lang: string, words: Words, picked: Picked): string {
  const plan = catalog.plans.find((p) => pickOf(p) === picked);
  if (!plan) return '';
  return `<button type="button" class="btn btn-try" data-start="${picked}">${esc(say(words, 'continueWith', { name: plan.name[lang] ?? plan.name.en ?? plan.id }))}</button>`;
}

/** The cards for a choice; `animate` — they are drawn anew after a choice changed, and what changed fades in. */
export function renderGrid(catalog: Catalog, view: View, lang: string, words: Words, animate = false, picked: Picked = firstPicked(catalog)): string {
  const facts = factsOf(catalog, words, lang);
  return `<div class="plans-grid" style="--plans: ${catalog.plans.length}">${catalog.plans.map((plan) => planCard(plan, catalog, view, lang, words, facts, animate, picked)).join('')}</div>`;
}

/** The switch of the period — its pill slides to the period chosen (`.seg[data-period]`); kept in place while the cards are redrawn. */
export function renderPeriods(catalog: Catalog, view: View, words: Words): string {
  const paid = paidPlan(catalog);
  // With one period left (the showcase switched the other off, `/admin/showcase`) there is nothing to switch.
  if (periodsOf(catalog, view.region).length < 2) return '';
  // The year's pill — what it saves against twelve months, with its start discount on promotion (−46 %).
  const saving = paid ? yearBadge(paid, view.region) : null;
  // The month carries a pill only on promotion (Black Friday −50 %); everyday it has none.
  const monthPromo = paid?.intro?.month?.promo ? Math.round(paid.intro.month.percent) : null;
  return [
    `<div class="pricing-controls"><div class="seg" role="group" data-period="${view.period}" aria-label="${esc(say(words, 'periodLabel'))}">`,
    ...PERIODS.map((period) => {
      const percent = period === 'year' ? saving : monthPromo;
      const pill = percent ? say(words, 'save', { percent }) : '';
      return `<button type="button" data-period-pick="${period}" aria-pressed="${period === view.period}">${esc(say(words, period))}${pill ? ` <span class="save">${esc(pill)}</span>` : ''}</button>`;
    }),
    '</div></div>',
  ].join('');
}

/**
 * The plans: what every plan has, the switch of the period, the cards with the visitor's
 * region's prices and the children chosen, and one button — on with the chosen plan. Without a catalogue (Stripe or the
 * API out of reach) — a line saying the prices could not be loaded.
 */
export function renderPlans(catalog: Catalog | null, view: View | null, lang: string, words: Words, picked: Picked = catalog?.plans.length ? firstPicked(catalog) : 'paid'): string {
  // While the prices load, the Solar System of every wait turns above the words (`@pulsar/brand/space-loader`).
  if (!catalog || !view || catalog.plans.length === 0) {
    return catalog === null
      ? `<div class="lead plans-state" data-plans-state>${spaceLoaderHtml(say(words, 'loading'))}</div>`
      : `<p class="lead plans-state" data-plans-state>${esc(say(words, 'unavailable'))}</p>`;
  }
  // A form of its own: the page's plans and the window's are two groups of radios.
  return `<form class="plans-form" data-plans-form>${renderShared(catalog, lang, words)}${renderPeriods(catalog, view, words)}<div data-grid>${renderGrid(catalog, view, lang, words, false, picked)}</div><div class="plans-go" data-go>${renderGo(catalog, lang, words, picked)}</div></form>`;
}

/** The structured data of the page: the page and each plan as a `Product` with an `Offer` per price. */
export function pricingLd(catalog: Catalog | null, lang: string, url: string, site: string, title: string, description: string): string {
  const graph: unknown[] = [{ '@type': 'WebPage', '@id': `${url}#webpage`, url, name: title, description, inLanguage: lang, isPartOf: { '@id': `${site}/#website` } }];
  for (const plan of catalog?.plans ?? []) {
    const name = plan.name[lang] ?? plan.name.en ?? plan.id;
    const offers =
      plan.kind === 'free'
        ? (catalog?.regions ?? []).map((region) => ({ '@type': 'Offer', price: '0', priceCurrency: region.currency, url }))
        : plan.prices.map((price) => ({
            '@type': 'Offer',
            price: (price.amount / 100).toFixed(2),
            priceCurrency: price.currency,
            url,
            priceSpecification: { '@type': 'UnitPriceSpecification', price: (price.amount / 100).toFixed(2), priceCurrency: price.currency, valueAddedTaxIncluded: price.taxIncluded !== false, referenceQuantity: { '@type': 'QuantitativeValue', value: 1, unitCode: price.period === 'year' ? 'ANN' : 'MON' } },
          }));
    graph.push({ '@type': 'Product', '@id': `${site}/#plan-${plan.id}`, name: `Pulsar Kids ${name}`, description: plan.tagline[lang] ?? undefined, brand: { '@type': 'Brand', name: 'Pulsar Kids' }, offers });
  }
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c');
}
