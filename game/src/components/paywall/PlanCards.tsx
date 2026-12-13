import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  MAX_CHILDREN,
  baseOf,
  introOf,
  lowestBeforeOf,
  childrenIncluded,
  extraOf,
  featureParts,
  cardFeatures,
  formatPrice,
  isChildrenLine,
  freePlan,
  paidPlan,
  periodsOf,
  planName,
  taxWord,
  totalOf,
  yearBadge,
  type Catalog,
  type CatalogPlan,
  isOffered,
  viewFor,
  type PaidTier,
  type Period,
  type View,
} from '@pulsar/plans';
import type { Access } from '@/core/account/api/client';
import { useLang, useT } from '@/core/translator';
import styles from './Paywall.module.css';
import { featureCounts } from '@/components/paywall/featureCounts';
import cardStyles from './PlanCards.module.css';
import { CheckIcon } from '@/components/ui/NextIcon';
import { paidTierOf } from './planView';

/** Which card is chosen. */
type Pick = 'free' | 'basic' | 'family';

/**
 * The plans of the paywall, drawn from Stripe's catalogue and only those the owner offers: the period,
 * the free plan, Basic, and Family with the trial said big, the year against
 * twelve months, and how many children. A change of period or children slides
 * the price in anew; the switch's pill slides under the period chosen. A card is chosen by a tap, and one button
 * under them goes on with it — for the plan the parent has now it says so and does nothing. A parent on Family (the cabinet's
 * «Змінити план») sees the other period offered on its card, and no children
 * to pick — those are added and removed on the subscription's page.
 *
 * What is offered is the showcase's (`/admin/showcase`): a period switched off has no prices and with one period
 * left there is no switch; a period on promotion (Black Friday) carries its pill — the month its −50 %, the year what
 * it saves with its −35 % against twelve months (−46 %).
 */
export function PlanCards({ catalog, view, access, currentPeriod, busy, onView, onFree, onPaid, onDown, footer, demoEnds = null }: {
  /** A demo's week: the day it ends — the free plan comes then («З <date>»), it is not «your current plan». */
  demoEnds?: string | null;
  catalog: Catalog;
  view: View;
  access: Access;
  /** How often Family is paid now, when the account has it. */
  currentPeriod?: Period | null;
  busy: boolean;
  onView: (view: View) => void;
  onFree: () => void;
  onPaid: (plan: PaidTier) => void;
  /** Family chose Basic: it begins when the period paid for ends. */
  onDown: () => void;
  /** Under the button: «never show these offers again» of the window that opened by itself. */
  footer?: ReactNode;
}) {
  const t = useT();
  const lang = useLang();
  const offered = <T extends CatalogPlan | undefined>(plan: T) => (isOffered(plan) ? plan : undefined);
  const paid = offered(paidPlan(catalog));
  const basic = offered(paidPlan(catalog, 'basic'));
  const free = offered(freePlan(catalog));
  /** The lower plan Family is told against: «everything in Basic, plus». */
  const base = basic ?? free;
  // Family or Max: its own period as it is, no trial, no children to pick here. A family on Basic is offered Family as new.
  const tier = paidTierOf(access);
  const hasPaid = access === 'family' || access === 'max';
  // The discounts are those the API offers this account (its showcase); a paid plan's own period shows none.
  const offerOn = (period: Period) => !hasPaid || period !== currentPeriod;
  const saving = paid ? yearBadge(paid, view.region, offerOn('year')) : null;
  // The month carries its start discount (everyday −30 %, the season's on promotion), as the year carries its saving.
  const monthPercent = paid?.intro?.month && offerOn('month') ? Math.round(paid.intro.month.percent) : 0;
  const monthPromo = monthPercent > 0 ? monthPercent : null;
  const periods = periodsOf(catalog, view.region);
  // No subscription yet is the free plan too: its rights hold.
  /** From a paid plan the free one is not chosen here: only cancelling the subscription leads to it. */
  const holds = hasPaid || tier !== null;
  const onFreePlan = access === 'free' || access === 'none';
  const shown = [free, basic, paid].filter((plan): plan is CatalogPlan => Boolean(plan));
  // Chosen first: the family's own paid plan, else Family.
  const [picked, choose] = useState<Pick>(() => (tier === 'basic' && !paid ? 'basic' : paid ? 'family' : basic ? 'basic' : 'free'));
  // The plan the family has as it is chosen now: it stands as active and cannot be chosen again (its other period can).
  const ownBasic = tier === 'basic' && view.period === currentPeriod;
  const ownFamily = access === 'max' || (access === 'family' && view.period === currentPeriod);
  // On a phone another plan opens and the one before closes: what moves slides from where it stood (transform only).
  const grid = useRef<HTMLDivElement>(null);
  const stood = useRef<Map<Element, number> | null>(null);
  const setPicked = (next: Pick) => {
    if (next !== picked && window.innerWidth < 1100 && !window.matchMedia('(prefers-reduced-motion: reduce)').matches)
      stood.current = new Map([...(grid.current?.children ?? [])].map((card) => [card, card.getBoundingClientRect().top]));
    choose(next);
  };
  useLayoutEffect(() => {
    stood.current?.forEach((top, card) => {
      const dy = top - card.getBoundingClientRect().top;
      if (Math.abs(dy) > 1) card.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: 380, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' });
    });
    stood.current = null;
  }, [picked]);
  const own = t('billing.paywall.current');
  const period = t(view.period === 'year' ? 'billing.section.toYearly' : 'billing.section.toMonthly');
  const onWith = (plan: CatalogPlan) => t('billing.paywall.continueWith', { name: planName(plan, lang) });
  /** What the one button under the cards says and does for the plan chosen; `run` absent — nothing to do (its own plan), `own` — quiet. */
  const go = ((): { label: string; run?: () => void; own?: boolean } | null => {
    if (picked === 'free' && free) {
      if (onFreePlan) return { label: demoEnds ? t('billing.demo.freeFrom', { date: demoEnds }) : own, own: true };
      return { label: onWith(free), run: onFree };
    }
    if (picked === 'basic' && basic) {
      if (tier === 'basic') return ownBasic ? { label: own, own: true } : { label: period, run: () => onPaid('basic') };
      // Down from Family: Basic begins when the period paid for ends.
      if (access === 'family') return { label: t('billing.change.toPlan', { name: planName(basic, lang) }), run: onDown };
      return { label: onWith(basic), run: () => onPaid('basic') };
    }
    if (picked === 'family' && paid) {
      if (ownFamily) return { label: own, own: true };
      return { label: access === 'family' ? period : onWith(paid), run: () => onPaid('family') };
    }
    return null;
  })();

  return (
    <>
      {periods.length > 1 && (
        <div className={cardStyles.periods}>
          <div className={cardStyles.seg} role="group" data-period={view.period} aria-label={t('billing.paywall.yearly')}>
            {(['year', 'month'] as const).map((period) => (
              <button key={period} type="button" aria-pressed={view.period === period} onClick={() => onView({ ...view, period })}>
                {t(period === 'year' ? 'billing.paywall.yearly' : 'billing.paywall.monthly')}
                {period === 'year' && saving ? <span className={cardStyles.saveTag} data-pill="year">{t('billing.paywall.save', { percent: saving })}</span> : null}
                {period === 'month' && monthPromo ? <span className={cardStyles.saveTag} data-pill="month">{t('billing.paywall.save', { percent: monthPromo })}</span> : null}
              </button>
            ))}
          </div>
        </div>
      )}

      <div ref={grid} className={cardStyles.cards} style={{ '--plans': shown.length } as CSSProperties} role="radiogroup" aria-label={t('billing.paywall.title')}>
        {free && (
          <PlanCard plan={free} current={onFreePlan} tag={demoEnds ? t('billing.demo.freeFrom', { date: demoEnds }) : undefined} own={onFreePlan} locked={holds ? t('billing.change.freeByCancel') : null} on={picked === 'free'} onPick={() => setPicked('free')}>
            <div className={cardStyles.priceSlot}>
              <PriceBox big={formatPrice(0, catalog.regions.find((r) => r.id === view.region)?.currency ?? 'USD', lang)} side={t('billing.paywall.forever')} />
            </div>
            <div className={cardStyles.more}>
              <Features plan={free} />
            </div>
          </PlanCard>
        )}
        {basic && (
          <PlanCard plan={basic} current={tier === 'basic'} own={ownBasic} on={picked === 'basic'} onPick={() => setPicked('basic')}>
            <div className={cardStyles.priceSlot}>
              <PaidPrice catalog={catalog} view={viewFor(catalog, view, 'basic')} newcomer={false} />
            </div>
            <div className={cardStyles.more}>
              <Features plan={basic} base={free} />
            </div>
          </PlanCard>
        )}
        {paid && (
          <PlanCard
            plan={paid}
            current={hasPaid}
            own={ownFamily}
            on={picked === 'family'}
            onPick={() => setPicked('family')}
            pro
            trial={paid.facts.trialDays && !hasPaid && tier !== 'basic' ? t('billing.paywall.freeDays', { count: paid.facts.trialDays }) : null}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.div className={cardStyles.priceSlot} key={view.period} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.2 }}>
                <PaidPrice catalog={catalog} view={view} newcomer={offerOn(view.period)} />
              </motion.div>
            </AnimatePresence>
            <div className={cardStyles.more}>
              {!hasPaid && <ChildrenPick catalog={catalog} view={view} onView={onView} />}
              <Features
                plan={paid}
                base={base}
                childrenNote={childrenNoteOf(catalog, view, lang, t('billing.paywall.perMonth'), t('billing.paywall.perYear'))}
                included={childrenIncluded(catalog)}
              />
            </div>
          </PlanCard>
        )}
      </div>

      <div className={cardStyles.go}>
        {go && (
          <button type="button" className={`${go.own ? styles.secondary : `${styles.primary} pulsar-warm`} ${cardStyles.goButton}`} disabled={busy || !go.run} onClick={go.run}>
            {go.label}
            {!go.own && <CheckIcon className="pulsar-warm-check" />}
          </button>
        )}
        {footer}
      </div>
    </>
  );
}

function PlanCard({ plan, current, tag, own, locked, on, onPick, pro, trial, children }: {
  plan: CatalogPlan;
  /** The family's plan, whatever its period. */
  current: boolean;
  /** What the current plan's tag says instead of «your current plan» (a demo: «З <date>»). */
  tag?: string;
  /** …as it is: active, not to be chosen. */
  own: boolean;
  /** Why this plan cannot be chosen here. */
  locked?: string | null;
  on: boolean;
  onPick: () => void;
  pro?: boolean;
  /** The trial, beside the name. */
  trial?: string | null;
  children: ReactNode;
}) {
  const t = useT();
  const lang = useLang();
  const name = planName(plan, lang);
  return (
    // A tap anywhere on the card chooses it; the radio is what the keyboard and a screen reader use. The family's own plan
    // has no radio: it stands as active.
    <article className={[cardStyles.card, pro && cardStyles.cardPro, on && !own && cardStyles.cardOn, own && cardStyles.cardOwn, own && on && cardStyles.cardOpen, locked && cardStyles.cardLocked].filter(Boolean).join(' ')} onClick={own || locked ? undefined : onPick}>
      <div className={cardStyles.planHead}>
        <h3 className={cardStyles.planName}>{name}</h3>
        {current ? <span className={cardStyles.currentTag}>{tag ?? t('billing.paywall.current')}</span> : trial ? <span className={cardStyles.trialBanner}>{trial}</span> : null}
        {!own && !locked && <input type="radio" name="paywall-plan" checked={on} onChange={onPick} aria-label={name} />}
      </div>
      <p className={cardStyles.tagline}>{locked || plan.tagline[lang]}</p>
      {children}
    </article>
  );
}

/**
 * A plan's lines (Stripe's `feature_<n>_<lang>`) under a heading — «What's included», or «Everything in Basic, plus:»
 * without the lines Basic already says (`cardFeatures` of
 * `@pulsar/plans`, the same as the site's). A line is its title and its detail («No 15-minute cap: you set the screen
 * time…» → the title bold, the rest smaller beneath). `childrenNote` — what a child beyond those included costs; it
 * goes with the line of children.
 */
function Features({ plan, base, childrenNote, included }: { plan: CatalogPlan; base?: CatalogPlan; childrenNote?: string; included?: number }) {
  const t = useT();
  const lang = useLang();
  const { lines, plus } = cardFeatures(plan, lang, base, featureCounts(t, lang));
  const noted = childrenNote && included ? lines.findIndex(({ line }) => isChildrenLine(line, included)) : -1;
  return lines.length ? (
    <div className={cardStyles.featureBox}>
      <p className={cardStyles.featureHead}>{base && plus ? t('billing.paywall.plus', { name: planName(base, lang) }) : t('billing.paywall.includes')}</p>
      <ul className={base && plus ? `${cardStyles.features} ${cardStyles.featuresPlus}` : cardStyles.features}>
        {lines.map(({ line, main }, i) => {
          const [title, detail] = featureParts(i === noted ? `${line}${childrenNote}` : line);
          return (
            <li key={line} className={main ? cardStyles.featureMain : undefined}>
              <b>{title}</b>
              {detail && <span>{detail}</span>}
            </li>
          );
        })}
      </ul>
    </div>
  ) : null;
}

/** « — +14,99 € на рік»: what each child beyond those included costs, for the period chosen. */
function childrenNoteOf(catalog: Catalog, view: View, lang: string, month: string, year: string): string {
  const extra = totalOf(catalog, view)?.extra;
  if (!extra) return '';
  return ` — +${formatPrice(extra.amount, extra.currency, lang)} ${view.period === 'year' ? year : month}`;
}

/**
 * The paid plan's price. `newcomer` — the account has no paid plan yet: only then is the start discount (the first month
 * −30 %, Stripe's intro coupon) shown — a family already on Family that moves to monthly billing does not get it
 *.
 */
function PaidPrice({ catalog, view, newcomer }: { catalog: Catalog; view: View; newcomer: boolean }) {
  const t = useT();
  const lang = useLang();
  // The big price is the plan's own; the children beyond those included are said beside their number, never added into it.
  const total = baseOf(catalog, view);
  if (!total) return null;
  const money = (amount: number) => formatPrice(amount, total.currency, lang);
  const monthly = view.period === 'year' ? baseOf(catalog, { ...view, period: 'month' }) : null;
  const full = monthly ? monthly.amount * 12 : 0;
  // The start discount: the month's (−30 %, Black Friday −50 %) or — on promotion — the first year's (−35 %).
  const intro = newcomer ? introOf(catalog, view) : null;
  const lowest = newcomer ? lowestBeforeOf(catalog, view) : null;
  const paidNow = intro ? intro.amount : total.amount;
  const saving = monthly ? (full > paidNow ? Math.round((1 - paidNow / full) * 100) : 0) : (intro?.percent ?? 0);
  const tax = taxWord(total);
  const withTax = tax ? t(tax === 'vat' ? 'billing.paywall.withVat' : 'billing.paywall.withTax') : '';
  // The month the year comes to, or the month itself; crossed out — twelve months of the monthly plan.
  const big = monthly || view.period === 'year' ? Math.round(paidNow / 12) : paidNow;
  const was = view.period === 'year' && saving && monthly ? full : null;
  // What is really paid: once a year; on promotion the first year, then as always; after the first month's discount.
  const real =
    view.period === 'year'
      ? intro
        ? `${money(intro.amount)} ${t('billing.paywall.introYearFirst')} · ${t('billing.paywall.introYearThen', { price: money(total.amount) })}`
        : `${money(total.amount)} ${t('billing.paywall.perYear')}`
      : intro
        ? t('billing.paywall.introThen', { price: money(total.amount) })
        : '';
  return (
    <PriceBox
      big={money(big)}
      per={view.period === 'month' && intro ? undefined : t('billing.paywall.perMonth')}
      side={
        <>
          {was !== null && <s>{money(was)}</s>} {view.period === 'month' && intro ? t('billing.paywall.introFirst') : null}
          {saving ? <span className={cardStyles.savePill}>{t('billing.paywall.save', { percent: saving })}</span> : null}
        </>
      }
      real={[real, withTax].filter(Boolean).join(', ')}
      // EU «Omnibus»: a season's price says the lowest price of the 30 days before it.
      note={intro && lowest ? t('billing.paywall.lowest30', { price: formatPrice(lowest.amount, lowest.currency, lang) }) : ''}
    />
  );
}

/** A price in its own frame: the sum big, beside it two small lines — what it is for, and what is really paid. */
function PriceBox({ big, per, side, real, note }: { big: string; /** «/ міс», beside the sum. */ per?: string; side: ReactNode; real?: string; note?: string }) {
  return (
    <>
      <p className={cardStyles.price}>
        <b>{big}</b>
        {per && <span className={cardStyles.per}>{per}</span>}
        <span className={cardStyles.priceSide}>
          <span>{side}</span>
          {real ? <span className={cardStyles.real}>{real}</span> : null}
        </span>
      </p>
      {note ? <p className={cardStyles.priceNote}>{note}</p> : null}
    </>
  );
}

function ChildrenPick({ catalog, view, onView }: { catalog: Catalog; view: View; onView: (view: View) => void }) {
  const t = useT();
  const lang = useLang();
  const total = totalOf(catalog, view);
  if (!total?.extra) return null;
  const least = childrenIncluded(catalog);
  const more = extraOf(catalog, view);
  return (
    <>
      <div className={cardStyles.childrenPick}>
        <span>
          {t('billing.paywall.children')}
          {/* Always one line, so nothing moves when a child is added. */}
          <small>
            {more ? (
              <>
                {t('billing.paywall.extraSum', { children: t('billing.kids', { count: more.count }) })} <b>{formatPrice(more.amount, more.currency, lang)}</b> {t(view.period === 'year' ? 'billing.paywall.perYear' : 'billing.paywall.perMonth')}
              </>
            ) : (
              t('billing.paywall.childrenIn')
            )}
          </small>
        </span>
        <div className={styles.stepper}>
          <button type="button" aria-label={t('billing.paywall.fewer')} disabled={view.children <= least} onClick={() => onView({ ...view, children: view.children - 1 })}>
            −
          </button>
          <output aria-live="polite">{view.children}</output>
          <button type="button" aria-label={t('billing.paywall.more')} disabled={view.children >= MAX_CHILDREN} onClick={() => onView({ ...view, children: view.children + 1 })}>
            +
          </button>
        </div>
      </div>
    </>
  );
}
