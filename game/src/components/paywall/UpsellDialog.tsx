import { useEffect, type ReactNode } from 'react';
import { Modal } from '@/components/ui/Modal';
import { cardFeatures, formatPrice, freePlan, isOffered, paidPlan, planName, priceOf, viewFor, type CatalogPlan } from '@pulsar/plans';
import { planNameOf, usePlan, type Upsell } from '@/core/account/billing/usePlan';
import { useLang, useT } from '@/core/translator';
import { LogoMark } from '@/components/ui/LogoMark';
import { featureCounts } from './featureCounts';
import { viewOf, withoutPaidPlan } from './planView';
import styles from './Upsell.module.css';
import { CheckIcon } from '@/components/ui/NextIcon';

/** «4-ї», «4th», «4.» — the place of a child in the plan, as the language writes it. */
function nthOf(n: number, lang: string): string {
  if (lang === 'en') {
    const suffix = { one: 'st', two: 'nd', few: 'rd', other: 'th' } as Record<string, string>;
    return `${n}${suffix[new Intl.PluralRules('en', { type: 'ordinal' }).select(n)] ?? 'th'}`;
  }
  return lang === 'pl' ? `${n}.` : `${n}-ї`;
}

/** A green tick before each line of what the step gives. */
function Tick() {
  return (
    <svg className={styles.tick} viewBox="0 0 24 24" aria-hidden>
      <circle cx="12" cy="12" r="11" />
      <path d="M7 12.5l3.2 3.2L17 9" />
    </svg>
  );
}

/**
 * The window before any step the plan does not cover — a child beyond the plan's places, a perk of a higher plan:
 * why it is asked (the badge), what the step gives, its price, and one button to it. The words follow the step
 * (`Upsell`): a free family adding a second child reads of the limit and Family's trial, a family whose places are
 * taken — of the place for the 4th child and its price. The button leads on: Family's payment (the plans are one step
 * back from it), or the window of more places. Mounted once, beside the paywall (`PaywallGate`).
 */
export function UpsellDialog() {
  const upsell = usePlan((s) => s.upsell);
  return upsell ? <UpsellWindow upsell={upsell} /> : null;
}

function UpsellWindow({ upsell }: { upsell: Upsell }) {
  const t = useT();
  const lang = useLang();
  const { catalog, state, ask, open } = usePlan();
  const close = () => ask(null);

  // The focus waits on the window's one button.
  useEffect(() => {
    document.querySelector<HTMLElement>('[role="dialog"] [data-go]')?.focus();
  }, []);

  const paid = catalog ? paidPlan(catalog) : undefined;
  const view = catalog ? viewOf(catalog, state) : null;
  const paidName = paid ? planName(paid, lang) : '';
  const money = (amount: number, currency: string) => formatPrice(amount, currency, lang);
  const per = (period: string) => t(period === 'year' ? 'billing.paywall.slashYear' : 'billing.paywall.slashMonth');

  let badge: string;
  let title: ReactNode;
  let facts: string[];
  /** Family's offer: the trial, then its prices for both periods from Stripe's catalogue, set out on their own lines. */
  let offer: { trial: string; prices: { amount: string; per: string }[] } | null = null;
  let lines: string[];
  let button: string;
  let note: string;
  let go: () => void;

  if (upsell.kind === 'seat') {
    const period = state?.plan?.period ?? view?.period ?? 'month';
    const region = state?.plan?.region ?? view?.region ?? null;
    const extra = paid && region ? priceOf(paid.extraChild, region, period) : undefined;
    badge = t('billing.upsell.seat.badge', { kids: t('billing.kids', { count: upsell.nth - 1 }) });
    title = t('billing.upsell.seat.title', { nth: nthOf(upsell.nth, lang) });
    facts = extra ? [t('billing.upsell.seat.price', { price: `${money(extra.amount, extra.currency)} ${per(period)}` })] : [];
    lines = [t('billing.upsell.seat.line1'), t('billing.upsell.seat.line2'), t('billing.upsell.seat.line3')];
    button = t('billing.upsell.seat.go');
    note = t('billing.upsell.seat.note');
    go = () => {
      close();
      upsell.go();
    };
  } else {
    const perk = upsell.perk;
    const newcomer = withoutPaidPlan(state?.access);
    const trialDays = newcomer ? (paid?.facts.trialDays ?? 0) : 0;
    // Both periods, from Stripe's catalogue: the chosen one first, then the other («49,99 $/р. або 4,99 $/міс.»).
    const periods = view ? ([view.period, view.period === 'year' ? 'month' : 'year'] as const) : [];
    const prices = periods.flatMap((period) => {
      const price = paid && view ? priceOf(paid.prices, view.region, period) : undefined;
      return price ? [{ amount: money(price.amount, price.currency), per: t(`billing.upsell.short.${period}` as const) }] : [];
    });
    /** What the family has now — the lines Family adds over it. */
    const base: CatalogPlan | undefined = catalog ? (newcomer ? freePlan(catalog) : paidPlan(catalog, 'basic')) : undefined;
    const current = planNameOf(state, lang) || (catalog && freePlan(catalog) ? planName(freePlan(catalog)!, lang) : '');
    // Only the limit of children says why it is asked; a perk of a higher plan goes straight to the title.
    badge = perk === 'children' ? (newcomer ? t('billing.upsell.limitFree') : t('billing.upsell.limit', { name: current })) : '';
    // «Перейдіть на план Сімейний»: the plan's name dressed apart from the words around it.
    const [before = '', after = ''] = t('billing.upsell.headline', { paid: '\u0001' }).split('\u0001');
    title = (
      <>
        {before}
        <span className={styles.plan}>{paidName}</span>
        {after}
      </>
    );
    offer = { trial: trialDays ? t('billing.paywall.freeDays', { count: trialDays }) : '', prices };
    facts = [];
    lines = paid ? cardFeatures(paid, lang, base, featureCounts(t, lang)).lines.slice(0, 3).map((l) => l.line) : [];
    button = trialDays ? t('billing.upsell.tryFree', { paid: paidName }) : t('billing.upsell.move', { paid: paidName });
    // The trial's terms are already in the offer above; only a move to a paid plan says where the sum is shown.
    note = trialDays ? '' : t('billing.upsell.note');
    go = () => {
      close();
      // Family's payment straight away; its «back» shows every plan. No Family offered — the plans themselves.
      if (catalog && view && isOffered(paid)) open({ reason: 'upgrade', step: 'checkout', view: viewFor(catalog, view, 'family'), perk });
      else open({ reason: 'upgrade', step: 'plans', view: null, perk });
    };
  }

  return (
    <Modal
      open
      onClose={close}
      size="lg"
      stack
      className={styles.window}
      label={typeof title === 'string' ? title : paidName}
      head={
        <span className={styles.brand}>
          <LogoMark className={styles.logo} />
          <span>
            Pulsar <b>Kids</b>
          </span>
        </span>
      }
    >
        {badge && (
          <p className={styles.badge}>
            <span aria-hidden>✦</span> {badge}
          </p>
        )}
        <h3 className={styles.title}>
          {title}
        </h3>
        {facts.length > 0 && (
          <p className={styles.facts}>
            {facts.map((fact, i) => (
              <span key={fact} className={i === 0 ? styles.factMain : undefined}>
                {fact}
              </span>
            ))}
          </p>
        )}
        {offer && (
          <div className={styles.offer}>
            {offer.trial && (
              <p className={styles.trial}>
                <span>{offer.trial}</span>
                <span className={styles.cancel}>{t('billing.upsell.cancel')}</span>
              </p>
            )}
            {offer.prices.length > 0 && (
              <p className={styles.prices}>
                {offer.trial && <span className={styles.word}>{t('billing.upsell.thenWord')}</span>}
                {offer.prices.map((price, i) => (
                  <span key={price.per} className={styles.price}>
                    {i > 0 && <span className={styles.word}>{t('billing.upsell.orWord')}</span>}
                    <b>{price.amount}</b>
                    <span className={styles.per}>{price.per}</span>
                  </span>
                ))}
              </p>
            )}
            {!offer.trial && <p className={styles.cancel}>{t('billing.upsell.cancel')}</p>}
          </div>
        )}
        {lines.length > 0 && (
          <ul className={styles.lines}>
            {lines.map((line) => (
              <li key={line}>
                <Tick />
                <span>{line}</span>
              </li>
            ))}
          </ul>
        )}
        <button type="button" className={`${styles.go} pulsar-warm`} onClick={go} data-go>
          <span>{button}</span>
          <CheckIcon className="pulsar-warm-check" />
        </button>
        {note && <p className={styles.note}>{note}</p>}
    </Modal>
  );
}
