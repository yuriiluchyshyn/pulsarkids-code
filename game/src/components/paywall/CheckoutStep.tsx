import { useEffect, useRef, useState } from 'react';
import { AnalyticsEvent, AnalyticsParam, track } from '@/core/app/analytics';
import type { StripeCheckoutElementsSdk, StripeCheckoutLoadActionsSuccess, StripeCheckoutSession } from '@stripe/stripe-js';
import { afterCoupon, featureParts, featuresOf, formatPrice, paidPlan, planName, totalOf, type Catalog, type View } from '@pulsar/plans';
import { LEGAL_UPDATED, LOGIN_HINT_PARAM, OTP_PARAM, SIGNUP_PARAM, legalUrl, queryOfOffer } from '@pulsar/platform';
import { portalUrl, siteOrigin } from '@/core/app/portal';
import { useAuthStore } from '@/core/account/auth/useAuthStore';
import { blocking } from '@/core/app/busy';
import { ApiError, billingApi, type CheckoutBegun } from '@/core/account/api/client';
import { usePlan } from '@/core/account/billing/usePlan';
import { BackIcon } from '@/components/ui/BackIcon';
import { FeatureIcon } from '@/components/ui/FeatureIcon';
import { VeilWait } from '@/components/busy/VeilWait';
import { Spinner } from '@/components/ui/Spinner';
import { useLang, useT } from '@/core/translator';
import { PAYMENT_ELEMENT_OPTIONS, STRIPE_OPTIONS, stripeAppearance, stripeOptions } from './stripeLook';
import styles from './Paywall.module.css';
import { featureCounts } from '@/components/paywall/featureCounts';
import checkoutStyles from './Checkout.module.css';
import cardStyles from './PlanCards.module.css';
import { CheckIcon } from '@/components/ui/NextIcon';

/** Stripe.js from js.stripe.com — as PCI asks, never bundled — and only once per page. */
let stripeJs: Promise<typeof import('@stripe/stripe-js/pure')> | null = null;
/** The module that loads Stripe.js — asked for once, by the payment and by the window that adds a card. */
export const stripeModule = () => (stripeJs ??= import('@stripe/stripe-js/pure'));
export function preloadStripe(): void {
  void stripeModule();
  // With the key of the side of Stripe the owner chose (`GET /api/billing/me`) the script itself is fetched now,
  // while the parent looks at the plans — never a key built in: the owner moves between the sandbox and real money.
  const key = usePlan.getState().state?.publishableKey ?? undefined;
  if (key) void stripeModule().then(({ loadStripe }) => loadStripe(key, STRIPE_OPTIONS));
}

/**
 * Paying for the paid plan: Stripe's Checkout in `elements` mode — on the
 * left Stripe's own fields (the card — a card the account already has is
 * offered there by Stripe —, then the billing address, required for VAT), on
 * the right the summary drawn here from the session Stripe keeps (what was
 * chosen and what it includes, lines, discount, tax, the trial with the day of
 * the first charge) and, under it, the consent and the order button (the owner,
 * 2026-11-26). The amounts are always Stripe's: the page names a plan, a period
 * and the children, never a price. A promotion code comes by a link
 * or is typed here («Маєте промокод?», checked by the server); a new code begins a new
 * session (the step is mounted anew by `Paywall`). A code of a coupon 100 % off for ever makes the
 * plan a gift and there is nothing to pay (`onGift`).
 *
 * The order button stays shut until the parent ticks the consent (EU consumer
 * law): the terms and the privacy policy, and that the service begins at once —
 * the rest (renewal, the 14 days) is in the terms the box links to. The consent
 * is told to the API (`billingApi.consent`, kept with the day of the terms shown)
 * before the payment is confirmed with Stripe; the button says plainly that
 * ordering means paying («Замовляю з обов'язком оплати»), and turns a spinner
 * until Stripe answers — then «done» is shown at once (`onDone`).
 */
export function CheckoutStep({ token, catalog, view, promo, onPromo, onBack, onDone, onGift }: {
  token: string;
  catalog: Catalog;
  view: View;
  promo?: string;
  /** A code was typed and taken, or (null) taken off: the order begins again with it. */
  onPromo: (code: string | null) => void;
  /** Back to the plans; none when a link chose the plan (the parent came to pay for it). */
  onBack?: () => void;
  /** Stripe took the payment; `trialEnd` — when the trial ends (seconds), if there is one. */
  onDone: (trialEnd: number | null) => void;
  onGift: () => void;
}) {
  const t = useT();
  const lang = useLang();
  const addressRef = useRef<HTMLDivElement>(null);
  const paymentRef = useRef<HTMLDivElement>(null);
  const [session, setSession] = useState<StripeCheckoutSession | null>(null);
  const [actions, setActions] = useState<StripeCheckoutLoadActionsSuccess | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [offerNote, setOfferNote] = useState<string | null>(null);
  const [typing, setTyping] = useState(false);
  const [typed, setTyped] = useState('');
  const [checking, setChecking] = useState(false);
  const [promoError, setPromoError] = useState<string | null>(null);
  const [paying, setPaying] = useState(false);
  const [agreed, setAgreed] = useState(false);
  /** A demo account: its address is to be confirmed (Auth0) before it may pay (`email-demo-access.feature`). */
  const [confirm, setConfirm] = useState(false);
  const sessionId = useRef<string | null>(null);
  /** The plan's start discount is on the session: its line says so in our words. */
  const [intro, setIntro] = useState(false);
  const plan = paidPlan(catalog, view.plan);
  // The session is asked for once per opening of this step — React may run the effect below twice.
  const begun = useRef<Promise<CheckoutBegun> | null>(null);

  useEffect(() => {
    let gone = false;
    let sdk: StripeCheckoutElementsSdk | null = null;
    preloadStripe();
    (async () => {
      const body = { plan: plan?.id ?? '', period: view.period, children: view.children, region: view.region, lang };
      begun.current ??= billingApi.checkout(token, promo ? { ...body, promo } : body).catch((err: unknown) => {
        // A code Stripe does not have active: said neutrally, and the plan is offered without it (spec §3.5).
        if (err instanceof ApiError && (err.code === 'offer_inactive' || err.code.startsWith('promo_'))) {
          setOfferNote(err.code === 'offer_inactive' ? t('billing.checkout.promoInvalid') : (err.text ?? t('billing.checkout.promoInvalid')));
          return billingApi.checkout(token, body);
        }
        throw err;
      });
      const started = await begun.current;
      if (gone) return;
      if (started.gift) return onGift();
      const total = totalOf(catalog, view);
      track(AnalyticsEvent.BeginCheckout, {
        [AnalyticsParam.Plan]: view.plan ?? 'family',
        [AnalyticsParam.Period]: view.period,
        ...(total ? { [AnalyticsParam.Currency]: total.currency.toUpperCase(), [AnalyticsParam.Value]: total.amount / 100 } : {}),
      });
      sessionId.current = started.sessionId ?? null;
      setIntro(Boolean(started.intro));
      const { loadStripe } = await stripeModule();
      const stripe = await loadStripe(started.publishableKey ?? '', stripeOptions(lang));
      if (!stripe || gone || !started.clientSecret) throw new Error('stripe');
      sdk = stripe.initCheckoutElementsSdk({
        clientSecret: started.clientSecret,
        elementsOptions: { appearance: stripeAppearance() },
      });
      sdk.on('change', (next) => setSession(next));
      if (paymentRef.current) sdk.createPaymentElement(PAYMENT_ELEMENT_OPTIONS).mount(paymentRef.current);
      if (addressRef.current) sdk.createBillingAddressElement().mount(addressRef.current);
      const loaded = await sdk.loadActions();
      if (gone) return;
      if (loaded.type === 'error') throw new Error(loaded.error.message);
      setActions(loaded.actions);
      setSession(loaded.actions.getSession());
    })().catch((err: unknown) => {
      if (gone) return;
      if (err instanceof ApiError && err.code === 'confirm_required') setConfirm(true);
      else setError(t('billing.checkout.error'));
    });
    return () => {
      gone = true;
      sdk?.getPaymentElement()?.destroy();
      sdk?.getBillingAddressElement()?.destroy();
    };
    // One session per choice: the choice cannot change while this step is open.
  }, []);

  const applyPromo = async () => {
    const code = typed.trim().toUpperCase();
    if (!code || checking) return;
    setChecking(true);
    setPromoError(null);
    try {
      onPromo((await billingApi.checkPromo(token, code, view.period)).code);
    } catch (err) {
      setPromoError((err instanceof ApiError && err.text) || t('billing.checkout.error'));
      setChecking(false);
    }
  };

  const pay = async () => {
    if (!actions || !agreed || !sessionId.current || paying) return;
    setPaying(true);
    setError(null);
    // Taps are held until Stripe answers; the spinner on the button is the only loader.
    const result = await blocking(async () => {
      // The evidence first: a payment the API was not told the consent of is never confirmed.
      await billingApi.consent(token, { session: sessionId.current ?? '', terms: LEGAL_UPDATED.terms, lang });
      return actions.confirm({ redirect: 'if_required' });
    }).catch(() => null);
    if (result?.type === 'success') {
      // «Done» at once — the button keeps spinning until it takes this step's place, so no emptied form is seen.
      onDone(session?.recurring?.trial?.trialEnd ?? null);
      return;
    }
    setPaying(false);
    setError(result?.type === 'error' ? result.error.message : t('billing.checkout.error'));
  };

  /**
   * «Підтвердити акаунт»: to Auth0's one-time code by email for the demo's address (`?otp=1` — six digits, no password;
   * with no address known, Auth0's sign-up), and the choice — plan, period,
   * children, code — in the address as an offer (`@pulsar/platform` offer), so the payment opens again just as it was.
   * Our session of the demo is let go first, so the parents' login goes on to Auth0; the account stays the same.
   */
  const confirmAccount = () => {
    const email = useAuthStore.getState().user?.email ?? '';
    const offer = queryOfOffer({ plan: 'paid', ...(plan ? { planId: plan.id } : {}), period: view.period, children: view.children, ...(promo ? { promo } : {}) });
    const way = email ? `${OTP_PARAM}=1&${LOGIN_HINT_PARAM}=${encodeURIComponent(email)}` : `${SIGNUP_PARAM}=1`;
    useAuthStore.getState().expire();
    window.location.assign(`${portalUrl('parent', '/parent-login')}?${way}&${offer}`);
  };

  const date = (seconds: number) => new Intl.DateTimeFormat(lang, { dateStyle: 'long' }).format(new Date(seconds * 1000));
  /** A line in the cabinet's language (Stripe has no Ukrainian): the extra children by their price, else the plan. */
  const extraAmount = totalOf(catalog, view)?.extra?.amount;
  const lineName = (amount: number) => (amount === extraAmount ? t('billing.now.extraKids') : plan ? t('billing.checkout.planLine', { name: planName(plan, lang) }) : '');
  const trial = session?.recurring?.trial;
  const discounts = session?.discountAmounts ?? [];
  const introPercent = catalog.plans.find((p) => p.kind === 'paid')?.intro?.[view.period]?.percent;
  const loading = !actions && !error;
  /** «Due today: 0» in a trial says nothing the banner does not. */
  const nothingToday = Boolean(trial) && session?.total.total.minorUnitsAmount === 0;
  /** The code a link brought, as Stripe applied it. */
  const appliedCode = discounts.find((discount) => discount.promotionCode)?.promotionCode ?? null;
  const currency = session?.currency.toUpperCase() ?? '';
  /**
   * In a trial nothing is paid today, so Stripe's discount of today is 0: the parent must still see the real
   * discount and what the first charge comes to. Stripe's own `dueNext` when it has the
   * discount in it; else counted the way Stripe counts a coupon (`afterCoupon`).
   */
  const firstCharge = (() => {
    if (!session || !trial) return null;
    const next = session.recurring?.dueNext;
    const subtotal = next?.subtotal.minorUnitsAmount || session.lineItems.reduce((sum, line) => sum + line.unitAmount.minorUnitsAmount * line.quantity, 0);
    const percent = discounts.length === 1 ? (discounts[0].percentOff ?? (intro ? introPercent : null) ?? null) : null;
    const counted = percent ? subtotal - afterCoupon(subtotal, percent) : 0;
    const discount = next && next.discount.minorUnitsAmount > 0 ? next.discount.minorUnitsAmount : counted;
    const total = next && next.discount.minorUnitsAmount === discount ? next.total.minorUnitsAmount : subtotal - discount + (next?.taxExclusive.minorUnitsAmount ?? 0);
    return { discount, total };
  })();
  /** The start discount in our words: «Перший місяць −30 %», for the year «Перший рік −35 %». */
  const introLabel = (percent: number | null | undefined) =>
    t(view.period === 'year' ? 'billing.checkout.introYearLine' : 'billing.checkout.introLine', { percent: percent ? Math.round(percent) : '' });

  if (confirm) {
    return (
      <div className={checkoutStyles.confirmBox}>
        <FeatureIcon id="badge" className={checkoutStyles.confirmIcon} />
        <h3>{t('billing.checkout.confirmTitle')}</h3>
        <p>{t('billing.checkout.confirmText')}</p>
        <button type="button" className={styles.primary} onClick={confirmAccount}>
          {t('billing.checkout.confirmButton')}
        </button>
        {onBack && (
          <button type="button" className={styles.secondary} onClick={onBack}>
            {t('billing.checkout.confirmBack')}
          </button>
        )}
      </div>
    );
  }

  return (
    <div className={checkoutStyles.checkout}>
      {onBack && (
        <div className={checkoutStyles.checkoutHead}>
          <button type="button" className={checkoutStyles.back} disabled={paying} onClick={onBack}>
            <BackIcon /> {t('billing.checkout.back')}
          </button>
        </div>
      )}
      {offerNote && <p className={styles.warn}>{offerNote}</p>}
      {/* One wait for the whole step: Stripe's fields are mounted out of sight and the page shows once they are ready. */}
      {loading && <VeilWait label={t('billing.checkout.loading')} />}
      <div className={loading ? `${checkoutStyles.checkoutGrid} ${checkoutStyles.checkoutLoading}` : checkoutStyles.checkoutGrid} aria-hidden={loading || undefined}>
        <div className={checkoutStyles.formSide}>
          <h3>{t('billing.checkout.card')}</h3>
          <div ref={paymentRef} className={styles.stripeField} />
          <h3>{t('billing.checkout.address')}</h3>
          <div ref={addressRef} className={styles.stripeField} />
        </div>

        <aside className={checkoutStyles.summary}>
          <h3>{t('billing.checkout.summary')}</h3>
          {/* What was chosen and what it includes — the plan in short, before the sums. */}
          {plan && (
            <div className={checkoutStyles.chosen}>
              <div className={checkoutStyles.chosenHead}>
                <FeatureIcon id="badge" className={checkoutStyles.chosenIcon} />
                <span>
                  <b>{planName(plan, lang)}</b>
                  <small>
                    {t(view.period === 'year' ? 'billing.paywall.yearPlan' : 'billing.paywall.monthPlan')} · {t('billing.kids', { count: view.children })}
                  </small>
                </span>
              </div>
              <ul className={checkoutStyles.chosenList} aria-label={t('billing.paywall.includes')}>
                {featuresOf(plan, lang, undefined, featureCounts(t, lang)).map((line) => (
                  <li key={line}>
                    <span aria-hidden>✓</span> {featureParts(line)[0]}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {session ? (
            <>
              {trial ? <p className={cardStyles.trialBanner}>{t('billing.paywall.freeDays', { count: trial.trialPeriodDays })}</p> : null}
              <ul className={checkoutStyles.lines}>
                {/* The plan's own price, then the children beyond those included, each apart.
                    In a trial today's sum is nothing: a line shows what it costs a period. */}
                {session.lineItems.map((line) => (
                  <li key={line.id}>
                    <span className={checkoutStyles.lineName}>
                      <span>{lineName(line.unitAmount.minorUnitsAmount)}</span>
                      <small>
                        {line.quantity > 1 ? `${line.quantity} × ` : ''}
                        {formatPrice(line.unitAmount.minorUnitsAmount, currency, lang)}
                        {line.recurring ? ` ${t(line.recurring.interval === 'year' ? 'billing.paywall.slashYear' : 'billing.paywall.slashMonth')}` : ''}
                      </small>
                    </span>
                    <span>{formatPrice(line.unitAmount.minorUnitsAmount * line.quantity, currency, lang)}</span>
                  </li>
                ))}
                {discounts.map((discount) => (
                  <li key={discount.displayName} className={checkoutStyles.discountLine}>
                    <span>{intro ? introLabel(discount.percentOff ?? introPercent) : discount.displayName}</span>
                    <span>−{firstCharge && discounts.length === 1 ? formatPrice(firstCharge.discount, currency, lang) : discount.amount}</span>
                  </li>
                ))}
                {session.total.taxExclusive.minorUnitsAmount > 0 && (
                  <li>
                    <span>{t('billing.checkout.tax')}</span>
                    <span>{session.total.taxExclusive.amount}</span>
                  </li>
                )}
              </ul>
              {!nothingToday && (
                <p className={checkoutStyles.totalLine}>
                  <span>{t('billing.checkout.todayDue')}</span>
                  <b>{session.total.total.amount}</b>
                </p>
              )}
              {/* In a trial: what the first charge, on the day the trial ends, comes to. */}
              {trial && firstCharge && (
                <p className={checkoutStyles.totalLine}>
                  <span>{t('billing.checkout.dueOn', { date: date(trial.trialEnd) })}</span>
                  <b>{formatPrice(firstCharge.total, currency, lang)}</b>
                </p>
              )}
              {appliedCode && (
                <p className={checkoutStyles.promoApplied}>
                  <FeatureIcon id="gift" className={checkoutStyles.promoAppliedIcon} />
                  <span>{t('billing.checkout.promoApplied', { code: appliedCode })}</span>
                  <button type="button" className={checkoutStyles.promoRemove} disabled={paying} aria-label={t('billing.checkout.promoRemove')} onClick={() => onPromo(null)}>
                    ✕
                  </button>
                </p>
              )}
              {!appliedCode &&
                (typing ? (
                  <form
                    className={checkoutStyles.promoForm}
                    onSubmit={(e) => {
                      e.preventDefault();
                      void applyPromo();
                    }}
                  >
                    <input value={typed} maxLength={40} autoFocus autoComplete="off" autoCapitalize="characters" aria-label={t('billing.checkout.promoLabel')} placeholder={t('billing.checkout.promoLabel')} onChange={(e) => setTyped(e.target.value)} />
                    <button type="submit" disabled={!typed.trim() || checking || paying}>
                      {checking && <Spinner />} {t('billing.checkout.promoApply')}
                    </button>
                    {promoError && <p className={styles.error}>{promoError}</p>}
                  </form>
                ) : (
                  <button type="button" className={checkoutStyles.promoOpen} disabled={paying} onClick={() => setTyping(true)}>
                    {t('billing.checkout.promoHave')}
                  </button>
                ))}
              {/* The terms of the trial — with the day of the first charge — are said here, where the parent pays. */}
              {trial && <p className={checkoutStyles.trialTerms}>{t('billing.checkout.trialTerms', { days: t('billing.days', { count: trial.trialPeriodDays }), date: date(trial.trialEnd) })}</p>}
            </>
          ) : null}
        </aside>

        {/* The order, under the summary on the right; on a phone after the card and the address. */}
        <div className={checkoutStyles.orderBox}>
          <label className={checkoutStyles.consent}>
            <input type="checkbox" checked={agreed} disabled={paying} onChange={(e) => setAgreed(e.target.checked)} />
            <span>
              {t('billing.checkout.consentBefore')}
              <a href={legalUrl(siteOrigin(), lang, 'terms')} target="_blank" rel="noopener">{t('billing.checkout.consentTerms')}</a>
              {t('billing.checkout.consentAnd')}
              <a href={legalUrl(siteOrigin(), lang, 'privacy')} target="_blank" rel="noopener">{t('billing.checkout.consentPrivacy')}</a>
              {t('billing.checkout.consentAfter')}
            </span>
          </label>
          {error && <p className={styles.error}>{error}</p>}
          <button type="button" className={`${styles.primary} pulsar-warm`} aria-busy={paying || undefined} disabled={!actions || !agreed || paying || session?.canConfirm === false} onClick={() => void pay()}>
            {paying && <Spinner label={t('billing.checkout.paying')} />}
            {t('billing.checkout.pay')}
            {!paying && <CheckIcon className="pulsar-warm-check" />}
          </button>
          <p className={styles.note}>{t('billing.checkout.authorize')}</p>
        </div>
      </div>
    </div>
  );
}
