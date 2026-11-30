import { useState, type CSSProperties, type ReactNode } from 'react';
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
  freePlan,
  isChildrenLine,
  paidPlan,
  periodsOf,
  planName,
  sharedFeatures,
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
import { paidTierOf } from './planView';

/** Which card is chosen. */
type Pick = 'free' | 'basic' | 'family';

/**
 * The plans of the paywall, drawn from Stripe's catalogue and only those the owner offers: the period,
 * the free plan, Basic, and Family with the trial said big, the year against
 * twelve months, and how many children. A change of period or children slides
 * the price in anew; the switch's pill slides under the period chosen. What every
 * plan has is said once above the cards; a card is chosen by a tap, and one button
 * under them goes on with it — for the plan the parent has now it says so and does nothing. A parent on Family (the cabinet's
 * «Змінити план») sees the other period offered on its card, and no children
 * to pick — those are added and removed on the subscription's page.
 *
 * What is offered is the showcase's (`/admin/showcase`): a period switched off has no prices and with one period
 * left there is no switch; a period on promotion (Black Friday) carries its pill — the month its −50 %, the year what
 * it saves with its −35 % against twelve months (−46 %).
 */
export function PlanCards({ catalog, view, access, currentPeriod, busy, onView, onFree, onPaid, footer }: {
  catalog: Catalog;
  view: View;
  access: Access;
  /** How often Family is paid now, when the account has it. */
  currentPeriod?: Period | null;
  busy: boolean;
  onView: (view: View) => void;
  onFree: () => void;
  onPaid: (plan: PaidTier) => void;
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
  // The month carries a pill only on promotion — everyday it has none.
  const monthPromo = paid?.intro?.month?.promo && offerOn('month') ? Math.round(paid.intro.month.percent) : null;
  const periods = periodsOf(catalog, view.region);
  // No subscription yet is the free plan too: its rights hold.
  const onFreePlan = access === 'free' || access === 'none';
  const shown = [free, basic, paid].filter((plan): plan is CatalogPlan => Boolean(plan));
  const shared = sharedFeatures(shown, lang, featureCounts(t, lang));
  // Chosen first: the family's own paid plan, else Family.
  const [picked, setPicked] = useState<Pick>(() => (tier === 'basic' && !paid ? 'basic' : paid ? 'family' : basic ? 'basic' : 'free'));
  const own = t('billing.paywall.current');
  const period = t(view.period === 'year' ? 'billing.section.toYearly' : 'billing.section.toMonthly');
  const onWith = (plan: CatalogPlan) => t('billing.paywall.continueWith', { name: planName(plan, lang) });
  /** What the one button under the cards says and does for the plan chosen; `run` absent — nothing to do (its own plan), `own` — quiet. */
  const go = ((): { label: string; run?: () => void; own?: boolean } | null => {
    if (picked === 'free' && free) {
      if (onFreePlan) return { label: own, own: true };
      // Going down from a paid plan is a change of plan, not an adventure begun.
      return { label: hasPaid || tier ? t('billing.change.toPlan', { name: planName(free, lang) }) : onWith(free), run: onFree, own: hasPaid || Boolean(tier) };
    }
    if (picked === 'basic' && basic) {
      if (tier === 'basic') return view.period === currentPeriod ? { label: own, own: true } : { label: period, run: () => onPaid('basic') };
      // Basic after Family: Family is cancelled first, Basic is bought when it ends.
      if (hasPaid) return { label: t('billing.paywall.basicAfter', { name: paid ? planName(paid, lang) : '' }), own: true };
      return { label: onWith(basic), run: () => onPaid('basic') };
    }
    if (picked === 'family' && paid) {
      if (access === 'max' || (access === 'family' && view.period === currentPeriod)) return { label: own, own: true };
      return { label: access === 'family' ? period : onWith(paid), run: () => onPaid('family') };
    }
    return null;
  })();

  return (
    <>
      {shared.length > 0 && (
        <div className={cardStyles.shared}>
          <b>{t('billing.paywall.everyPlan')}</b>
          {shared.map((line) => (
            <span key={line}>{featureParts(line)[0]}</span>
          ))}
        </div>
      )}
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

      <div className={cardStyles.cards} style={{ '--plans': shown.length } as CSSProperties} role="radiogroup" aria-label={t('billing.paywall.title')}>
        {free && (
          <PlanCard plan={free} current={onFreePlan} on={picked === 'free'} onPick={() => setPicked('free')}>
            <p className={cardStyles.price}>
              <b>{formatPrice(0, catalog.regions.find((r) => r.id === view.region)?.currency ?? 'USD', lang)}</b> <span>{t('billing.paywall.forever')}</span>
            </p>
            <Features plan={free} shared={shared} />
          </PlanCard>
        )}
        {basic && (
          <PlanCard plan={basic} current={tier === 'basic'} on={picked === 'basic'} onPick={() => setPicked('basic')}>
            <PaidPrice catalog={catalog} view={viewFor(catalog, view, 'basic')} newcomer={false} />
            <Features plan={basic} base={free} shared={shared} />
          </PlanCard>
        )}
        {paid && (
          <PlanCard
            plan={paid}
            current={hasPaid}
            on={picked === 'family'}
            onPick={() => setPicked('family')}
            pro
            banner={paid.facts.trialDays && !hasPaid && tier !== 'basic' ? t('billing.paywall.freeDays', { count: paid.facts.trialDays }) : null}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.div className={cardStyles.priceSlot} key={`${view.period}:${view.children}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.2 }}>
                <PaidPrice catalog={catalog} view={view} newcomer={offerOn(view.period)} />
              </motion.div>
            </AnimatePresence>
            {!hasPaid && (
              <div className={`${cardStyles.more} ${cardStyles.childrenSlot}`}>
                <ChildrenPick catalog={catalog} view={view} onView={onView} />
              </div>
            )}
            <Features
              plan={paid}
              base={base}
              shared={shared}
              childrenNote={childrenNoteOf(catalog, view, lang, t('billing.paywall.perMonth'), t('billing.paywall.perYear'))}
              included={childrenIncluded(catalog)}
            />
          </PlanCard>
        )}
      </div>

      <div className={cardStyles.go}>
        {go && (
          <button type="button" className={`${go.own ? styles.secondary : styles.primary} ${cardStyles.goButton}`} disabled={busy || !go.run} onClick={go.run}>
            {go.label}
          </button>
        )}
        {footer}
      </div>
    </>
  );
}

function PlanCard({ plan, current, on, onPick, pro, banner, children }: {
  plan: CatalogPlan;
  current: boolean;
  on: boolean;
  onPick: () => void;
  pro?: boolean;
  /** The trial, said on the card. */
  banner?: string | null;
  children: ReactNode;
}) {
  const t = useT();
  const lang = useLang();
  const name = planName(plan, lang);
  return (
    // A tap anywhere on the card chooses it; the radio is what the keyboard and a screen reader use.
    <article className={[cardStyles.card, pro && cardStyles.cardPro, on && cardStyles.cardOn].filter(Boolean).join(' ')} onClick={onPick}>
      {/* The name and the badge on one line. */}
      <div className={cardStyles.planHead}>
        <h3 className={cardStyles.planName}>{name}</h3>
        {current ? <span className={cardStyles.currentTag}>{t('billing.paywall.current')}</span> : plan.badge[lang] ? <span className={cardStyles.badge}>{plan.badge[lang]}</span> : null}
        <input type="radio" name="paywall-plan" checked={on} onChange={onPick} aria-label={name} />
      </div>
      {plan.tagline[lang] && <p className={cardStyles.tagline}>{plan.tagline[lang]}</p>}
      {banner && <p className={cardStyles.trialBanner}>{banner}</p>}
      {children}
    </article>
  );
}

/**
 * A plan's lines (Stripe's `feature_<n>_<lang>`) under a heading — «What's included», or «Everything in Basic, plus:»
 * without the lines Basic already says; what every plan has is said once above the cards (`cardFeatures` of
 * `@pulsar/plans`, the same as the site's). A line is its title and its detail («No 15-minute cap: you set the screen
 * time…» → the title bold, the rest smaller beneath). `childrenNote` — what a child beyond those included costs; it
 * goes with the line of children.
 */
function Features({ plan, base, shared, childrenNote, included }: { plan: CatalogPlan; base?: CatalogPlan; shared: readonly string[]; childrenNote?: string; included?: number }) {
  const t = useT();
  const lang = useLang();
  const { lines, plus } = cardFeatures(plan, lang, base, shared, featureCounts(t, lang));
  const noted = childrenNote && included ? lines.findIndex((line) => isChildrenLine(line, included)) : -1;
  return lines.length ? (
    <div className={`${cardStyles.featureBox} ${cardStyles.more}`}>
      <p className={cardStyles.featureHead}>{base && plus ? t('billing.paywall.plus', { name: planName(base, lang) }) : t('billing.paywall.includes')}</p>
      <ul className={base && plus ? `${cardStyles.features} ${cardStyles.featuresPlus}` : cardStyles.features}>
        {lines.map((line, i) => {
          const [title, detail] = featureParts(i === noted ? `${line}${childrenNote}` : line);
          return (
            <li key={line}>
              <b>{title}</b>
              {detail && <span>{detail}</span>}
            </li>
          );
        })}
      </ul>
    </div>
  ) : null;
}

/** « — +1,25 € на місяць (14,99 € на рік)»: what each child beyond those included costs, for the period chosen. */
function childrenNoteOf(catalog: Catalog, view: View, lang: string, month: string, year: string): string {
  const extra = totalOf(catalog, view)?.extra;
  if (!extra) return '';
  return view.period === 'year'
    ? ` — +${formatPrice(Math.round(extra.amount / 12), extra.currency, lang)} ${month} (${formatPrice(extra.amount, extra.currency, lang)} ${year})`
    : ` — +${formatPrice(extra.amount, extra.currency, lang)} ${month}`;
}

/**
 * The paid plan's price. `newcomer` — the account has no paid plan yet: only then is the start discount (the first month
 * −30 %, Stripe's intro coupon) shown — a family already on Family that moves to monthly billing does not get it
 *.
 */
function PaidPrice({ catalog, view, newcomer }: { catalog: Catalog; view: View; newcomer: boolean }) {
  const t = useT();
  const lang = useLang();
  // The big price is the plan's own; the children beyond those included are said apart, never added into it.
  const total = baseOf(catalog, view);
  if (!total) return null;
  const monthly = view.period === 'year' ? baseOf(catalog, { ...view, period: 'month' }) : null;
  const full = monthly ? monthly.amount * 12 : 0;
  const more = extraOf(catalog, view);
  // The start discount: the month's (−30 %, Black Friday −50 %) or — on promotion — the first year's (−35 %).
  const intro = newcomer ? introOf(catalog, view) : null;
  const lowest = newcomer ? lowestBeforeOf(catalog, view) : null;
  const yearPaid = intro && view.period === 'year' ? intro.amount : total.amount;
  const year = monthly ? { saving: full > yearPaid ? Math.round((1 - yearPaid / full) * 100) : 0 } : null;
  return (
    <div className={cardStyles.priceBlock}>
      <p className={cardStyles.pricePlan}>
        {t(view.period === 'year' ? 'billing.paywall.yearPlan' : 'billing.paywall.monthPlan')}
        {year?.saving ? <span className={cardStyles.savePill}>{t('billing.paywall.save', { percent: year.saving })}</span> : null}
        {intro && view.period === 'month' ? <span className={cardStyles.savePill}>{t('billing.paywall.save', { percent: intro.percent })}</span> : null}
      </p>
      {view.period === 'year' ? (
        <>
          {/* Three prices, in the middle: the month as the monthly plan charges it (crossed out), the month the year comes to, and — small — what is really paid, once a year. */}
          <p className={cardStyles.price}>
            {year?.saving && monthly ? <s>{formatPrice(monthly.amount, total.currency, lang)}</s> : null} <b>{formatPrice(Math.round(yearPaid / 12), total.currency, lang)}</b>{' '}
            <span>{t('billing.paywall.perMonth')}</span>
          </p>
          {intro ? (
            // The first year with its discount (Black Friday), then the everyday year (the coupon is `once`).
            <p className={cardStyles.real}>
              {formatPrice(intro.amount, intro.currency, lang)} {t('billing.paywall.introYearFirst')} · {t('billing.paywall.introYearThen', { price: formatPrice(total.amount, total.currency, lang) })}
            </p>
          ) : (
            <p className={cardStyles.real}>
              {formatPrice(total.amount, total.currency, lang)} {t('billing.paywall.perYear')}
            </p>
          )}
        </>
      ) : (
        intro ? (
          <>
            {/* The start discount (a Stripe coupon) is what is paid first, so it is the big price; the usual month is said small beneath. */}
            <p className={cardStyles.price}>
              <s>{formatPrice(total.amount, total.currency, lang)}</s> <b>{formatPrice(intro.amount, intro.currency, lang)}</b> <span>{t('billing.paywall.introFirst')}</span>
            </p>
            <p className={cardStyles.real}>{t('billing.paywall.introThen', { price: formatPrice(total.amount, total.currency, lang) })}</p>
          </>
        ) : (
          <p className={cardStyles.price}>
            <b>{formatPrice(total.amount, total.currency, lang)}</b> <span>{t('billing.paywall.perMonth')}</span>
          </p>
        )
      )}
      {/* «+ …» for the children chosen beyond those included — beside the plan's price, not in it. */}
      {more && (
        <p className={cardStyles.extra}>
          {t('billing.paywall.extraSum', { children: t('billing.kids', { count: more.count }) })}{' '}
          {view.period === 'year' ? (
            <>
              <b>+{formatPrice(Math.round(more.amount / 12), more.currency, lang)}</b> {t('billing.paywall.perMonth')}{' '}
              <small>
                ({formatPrice(more.amount, more.currency, lang)} {t('billing.paywall.perYear')})
              </small>
            </>
          ) : (
            <>
              <b>+{formatPrice(more.amount, more.currency, lang)}</b> {t('billing.paywall.perMonth')}
            </>
          )}
        </p>
      )}
      {/* EU «Omnibus»: a season's price says the lowest price of the 30 days before it. */}
      {intro && lowest && <p className={styles.note}>{t('billing.paywall.lowest30', { price: formatPrice(lowest.amount, lowest.currency, lang) })}</p>}
      {!total.taxIncluded && <p className={styles.note}>{t('billing.paywall.taxExtra')}</p>}
    </div>
  );
}

function ChildrenPick({ catalog, view, onView }: { catalog: Catalog; view: View; onView: (view: View) => void }) {
  const t = useT();
  const total = totalOf(catalog, view);
  if (!total?.extra) return null;
  const least = childrenIncluded(catalog);
  return (
    <>
      <div className={cardStyles.childrenPick}>
        <span>{t('billing.paywall.children')}</span>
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
