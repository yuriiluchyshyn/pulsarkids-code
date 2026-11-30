import { AnimatePresence, motion } from 'framer-motion';
import {
  MAX_CHILDREN,
  baseOf,
  introOf,
  lowestBeforeOf,
  childrenIncluded,
  extraOf,
  featureParts,
  featuresOf,
  formatPrice,
  freePlan,
  isChildrenLine,
  paidPlan,
  periodsOf,
  planName,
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

/**
 * The plans of the paywall, drawn from Stripe's catalogue and only those the owner offers: the period,
 * the free plan, Basic, and Family with the trial said big, the year against
 * twelve months, and how many children. A change of period or children slides
 * the price in anew; the switch's pill slides under the period chosen. Every
 * plan has its button at the bottom of its card; the plan the parent has now
 * says so on a button that does nothing. A parent on Family (the cabinet's
 * «Змінити план») sees the other period offered on its card, and no children
 * to pick — those are added and removed on the subscription's page.
 *
 * What is offered is the showcase's (`/admin/showcase`): a period switched off has no prices and with one period
 * left there is no switch; a period on promotion (Black Friday) carries its pill — the month its −50 %, the year what
 * it saves with its −35 % against twelve months (−46 %).
 */
export function PlanCards({ catalog, view, access, currentPeriod, busy, onView, onFree, onPaid }: {
  catalog: Catalog;
  view: View;
  access: Access;
  /** How often Family is paid now, when the account has it. */
  currentPeriod?: Period | null;
  busy: boolean;
  onView: (view: View) => void;
  onFree: () => void;
  onPaid: (plan: PaidTier) => void;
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
  /** «У плані — 3 дитини»: how many children the plan holds as chosen. */
  const inPlan = (count: number) => t('billing.paywall.inPlan', { kids: t('billing.kids', { count }) });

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

      <div className={cardStyles.cards}>
        {free && (
          // «Your current plan» only once the free plan is chosen — no plan is no plan.
          <PlanCard plan={free} current={access === 'free'}>
            <p className={cardStyles.price}>
              <b>{formatPrice(0, catalog.regions.find((r) => r.id === view.region)?.currency ?? 'USD', lang)}</b> <span>{t('billing.paywall.forever')}</span>
            </p>
            {/* How many children each plan holds: a line of the list like the others. */}
            <Features plan={free} lang={lang} heading={t('billing.paywall.includes')} kids={{ line: inPlan(free.facts.childrenIncluded ?? 1), first: false }} />
            {access === 'free' ? (
              <button type="button" className={`${styles.secondary} ${cardStyles.planButton}`} disabled>
                {t('billing.paywall.current')}
              </button>
            ) : (
              <button type="button" className={`${styles.secondary} ${cardStyles.planButton}`} disabled={busy} onClick={onFree}>
                {/* Going down from Family is a change of plan, not an adventure begun. */}
                {hasPaid ? t('billing.change.toPlan', { name: planName(free, lang) }) : t('billing.paywall.start')}
              </button>
            )}
          </PlanCard>
        )}
        {basic && (
          <PlanCard plan={basic} current={tier === 'basic'}>
            <PaidPrice catalog={catalog} view={viewFor(catalog, view, 'basic')} newcomer={false} />
            <Features plan={basic} lang={lang} heading={free ? t('billing.paywall.plus', { name: planName(free, lang) }) : t('billing.paywall.includes')} base={free} kids={{ line: inPlan(basic.facts.childrenIncluded ?? 1), first: false }} />
            {tier === 'basic' && view.period === currentPeriod ? (
              <button type="button" className={`${styles.secondary} ${cardStyles.planButton}`} disabled>
                {t('billing.paywall.current')}
              </button>
            ) : tier === 'basic' ? (
              <button type="button" className={`${styles.secondary} ${cardStyles.planButton}`} disabled={busy} onClick={() => onPaid('basic')}>
                {t(view.period === 'year' ? 'billing.section.toYearly' : 'billing.section.toMonthly')}
              </button>
            ) : hasPaid ? (
              // Basic after Family: Family is cancelled first, Basic is bought when it ends.
              <p className={styles.note}>{t('billing.paywall.basicAfter', { name: paid ? planName(paid, lang) : '' })}</p>
            ) : (
              <button type="button" className={`${styles.secondary} ${cardStyles.planButton}`} disabled={busy} onClick={() => onPaid('basic')}>
                {t('billing.change.toPlan', { name: planName(basic, lang) })}
              </button>
            )}
          </PlanCard>
        )}
        {paid && (
          <PlanCard plan={paid} current={hasPaid} pro>
            {paid.facts.trialDays && !hasPaid && tier !== 'basic' ? <p className={cardStyles.trialBanner}>{t('billing.paywall.freeDays', { count: paid.facts.trialDays })}</p> : null}
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={`${view.period}:${view.children}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.2 }}>
                <PaidPrice catalog={catalog} view={view} newcomer={offerOn(view.period)} />
              </motion.div>
            </AnimatePresence>
            {!hasPaid && <ChildrenPick catalog={catalog} view={view} onView={onView} />}
            <Features
              plan={paid}
              lang={lang}
              kids={{ line: inPlan(view.children), first: true }}
              heading={base ? t('billing.paywall.plus', { name: planName(base, lang) }) : t('billing.paywall.includes')}
              base={base}
              childrenNote={childrenNoteOf(catalog, view, lang, t('billing.paywall.perMonth'), t('billing.paywall.perYear'))}
              included={childrenIncluded(catalog)}
            />
            {access === 'max' || (access === 'family' && view.period === currentPeriod) ? (
              <button type="button" className={`${styles.primary} ${cardStyles.planButton}`} disabled>
                {t('billing.paywall.current')}
              </button>
            ) : access === 'family' ? (
              <button type="button" className={`${styles.primary} ${cardStyles.planButton}`} disabled={busy} onClick={() => onPaid('family')}>
                {t(view.period === 'year' ? 'billing.section.toYearly' : 'billing.section.toMonthly')}
              </button>
            ) : (
              <button type="button" className={`${styles.primary} ${cardStyles.planButton}`} disabled={busy} onClick={() => onPaid('family')}>
                {t('billing.paywall.start')} <span className="emoji" aria-hidden>🚀</span>
              </button>
            )}
          </PlanCard>
        )}
      </div>
    </>
  );
}

function PlanCard({ plan, current, pro, children }: { plan: CatalogPlan; current: boolean; pro?: boolean; children: React.ReactNode }) {
  const t = useT();
  const lang = useLang();
  return (
    <article className={pro ? `${cardStyles.card} ${cardStyles.cardPro}` : cardStyles.card}>
      {/* The name and the badge on one line. */}
      <div className={cardStyles.planHead}>
        <h3 className={cardStyles.planName}>{planName(plan, lang)}</h3>
        {current ? <span className={cardStyles.currentTag}>{t('billing.paywall.current')}</span> : plan.badge[lang] ? <span className={cardStyles.badge}>{plan.badge[lang]}</span> : null}
      </div>
      {plan.tagline[lang] && <p className={cardStyles.tagline}>{plan.tagline[lang]}</p>}
      {children}
    </article>
  );
}

/**
 * A plan's lines (Stripe's `feature_<n>_<lang>`) under a heading — «What's included» for Basic, «Everything in
 * Basic, plus:» for Family, which then leaves out the lines Basic already says, so what is paid for stands apart.
 * A line is read as its title and its detail («No 15-minute cap: you set the screen time…» → the title bold, the
 * rest smaller beneath; `featuresOf` / `featureParts` of `@pulsar/plans`, the same as the site's). `childrenNote` — what a
 * child beyond those included costs; it goes with the line of children.
 */
function Features({ plan, lang, heading, base, childrenNote, included, kids }: {
  plan: CatalogPlan;
  lang: string;
  heading: string;
  base?: CatalogPlan;
  childrenNote?: string;
  included?: number;
  /** «У плані — 3 дитини»: a line of the list like the others — first (Family, under the stepper) or last (Basic). */
  kids?: { line: string; first: boolean };
}) {
  const t = useT();
  const lines = featuresOf(plan, lang, base, featureCounts(t, lang));
  const noted = childrenNote && included ? lines.findIndex((line) => isChildrenLine(line, included)) : -1;
  const kidsLine = kids ? <li key="in-plan"><b>{kids.line}</b></li> : null;
  return lines.length || kids ? (
    <div className={cardStyles.featureBox}>
      <p className={cardStyles.featureHead}>{heading}</p>
      <ul className={base ? `${cardStyles.features} ${cardStyles.featuresPlus}` : cardStyles.features}>
        {kids?.first && kidsLine}
        {lines.map((line, i) => {
          const [title, detail] = featureParts(i === noted ? `${line}${childrenNote}` : line);
          return (
            <li key={line}>
              <b>{title}</b>
              {detail && <span>{detail}</span>}
            </li>
          );
        })}
        {kids && !kids.first && kidsLine}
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
        <p className={cardStyles.more}>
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
