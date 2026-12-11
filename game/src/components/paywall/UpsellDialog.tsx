import { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';
import { cardFeatures, formatPrice, freePlan, isOffered, paidPlan, planName, priceOf, viewFor, type CatalogPlan } from '@pulsar/plans';
import { planNameOf, usePlan, type Upsell } from '@/core/account/billing/usePlan';
import { useLang, useT } from '@/core/translator';
import { LogoMark } from '@/components/ui/LogoMark';
import { featureCounts } from './featureCounts';
import { viewOf, withoutPaidPlan } from './planView';
import styles from './Upsell.module.css';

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
  const titleId = useId();
  const sheet = useRef<HTMLDivElement>(null);
  const { catalog, state, ask, open } = usePlan();
  const close = () => ask(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') ask(null);
    };
    window.addEventListener('keydown', onKey);
    sheet.current?.querySelector<HTMLElement>('[data-go]')?.focus();
    return () => window.removeEventListener('keydown', onKey);
  }, [ask]);

  const paid = catalog ? paidPlan(catalog) : undefined;
  const view = catalog ? viewOf(catalog, state) : null;
  const paidName = paid ? planName(paid, lang) : '';
  const money = (amount: number, currency: string) => formatPrice(amount, currency, lang);
  const per = (period: string) => t(period === 'year' ? 'billing.paywall.slashYear' : 'billing.paywall.slashMonth');

  let badge: string;
  let title: string;
  let facts: string[];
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
    const price = paid && view ? priceOf(paid.prices, view.region, view.period) : undefined;
    const priceText = price ? `${money(price.amount, price.currency)} ${per(view!.period)}` : '';
    /** What the family has now — the lines Family adds over it. */
    const base: CatalogPlan | undefined = catalog ? (newcomer ? freePlan(catalog) : paidPlan(catalog, 'basic')) : undefined;
    const current = planNameOf(state, lang) || (catalog && freePlan(catalog) ? planName(freePlan(catalog)!, lang) : '');
    badge =
      perk === 'children'
        ? newcomer
          ? t('billing.upsell.limitFree')
          : t('billing.upsell.limit', { name: current })
        : t('billing.upsell.inPlan', { paid: paidName });
    title = t(`billing.upsell.title.${perk ?? 'plan'}` as const, { paid: paidName });
    facts = trialDays
      ? [t('billing.paywall.freeDays', { count: trialDays }), priceText ? t('billing.upsell.then', { price: priceText }) : '', t('billing.upsell.cancel')]
      : [priceText, t('billing.upsell.cancel')];
    facts = facts.filter(Boolean);
    lines = paid ? cardFeatures(paid, lang, base, featureCounts(t, lang)).lines.slice(0, 4).map((l) => l.line) : [];
    button = trialDays ? t('billing.upsell.tryFree', { paid: paidName }) : t('billing.upsell.move', { paid: paidName });
    note = trialDays ? t('billing.upsell.noteTrial', { days: t('billing.paywall.freeDays', { count: trialDays }) }) : t('billing.upsell.note');
    go = () => {
      close();
      // Family's payment straight away; its «back» shows every plan. No Family offered — the plans themselves.
      if (catalog && view && isOffered(paid)) open({ reason: 'upgrade', step: 'checkout', view: viewFor(catalog, view, 'family'), perk });
      else open({ reason: 'upgrade', step: 'plans', view: null, perk });
    };
  }

  return createPortal(
    <motion.div
      className={styles.overlay}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <motion.div
        ref={sheet}
        className={styles.window}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 320, damping: 28 }}
      >
        <div className={styles.head}>
          <span className={styles.brand}>
            <LogoMark className={styles.logo} />
            <span>
              Pulsar <b>Kids</b>
            </span>
          </span>
          <button type="button" className={styles.close} onClick={close} aria-label={t('billing.paywall.close')}>
            ✕
          </button>
        </div>
        <p className={styles.badge}>
          <span aria-hidden>✦</span> {badge}
        </p>
        <h3 id={titleId} className={styles.title}>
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
        <button type="button" className={styles.go} onClick={go} data-go>
          {button} <span aria-hidden>→</span>
        </button>
        <p className={styles.note}>{note}</p>
      </motion.div>
    </motion.div>,
    document.body,
  );
}
