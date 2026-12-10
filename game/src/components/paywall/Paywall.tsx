import { useCallback, useEffect, useState } from 'react';
import { AnalyticsEvent, AnalyticsParam, track } from '@/core/app/analytics';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { freePlan, offeredView, paidPlan, planName, viewFor, type PaidTier, type View } from '@pulsar/plans';
import { ApiError, api, billingApi } from '@/core/account/api/client';
import { useAuthStore } from '@/core/account/auth/useAuthStore';
import { planNameOf, useDemoWeek, usePlan } from '@/core/account/billing/usePlan';
import { useGameStore } from '@/core/child/store/useGameStore';
import { useLang, useT } from '@/core/translator';
import { FeatureIcon } from '@/components/ui/FeatureIcon';
import { VeilWait } from '@/components/busy/VeilWait';
import { Spinner } from '@/components/ui/Spinner';
import { CheckoutStep, preloadStripe } from './CheckoutStep';
import { ChangePlanDialog } from './ChangePlanDialog';
import { MoveDownDialog } from './MoveDownDialog';
import { Dialog } from './Dialog';
import { viewOf } from './planView';
import { PlanCards } from './PlanCards';
import { PromoTicker } from './PromoTicker';
import styles from './Paywall.module.css';

/**
 * The one paywall of the parents' portal (billing spec §3): the plans, then the
 * payment of the paid one, then «done». Opened by `PaywallGate` — when a link
 * offered a plan, or the evening letter led here — or by any button
 * that offers the plans (the cabinet, «Змінити план» of the subscription's page).
 * Whatever opened it, what it shows follows the account: the API answers the plans
 * with the showcase the owner set for this account's audience (`/admin/settings/showcase`:
 * no plan or Basic, or a paid plan) — its look, ribbon and discounts, nothing decided here;
 * a parent with Family sees its own period and children, Basic leads into the
 * steps of giving Family up (`ChangePlanDialog`), the other period is switched
 * after a confirmation. Shown only in the paid mode.
 */
export function Paywall() {
  const t = useT();
  const lang = useLang();
  // A demo's week: «Демо», and the day it ends — not the free plan Stripe has for it.
  const demoWeek = useDemoWeek();
  const demoEnds = demoWeek ? new Intl.DateTimeFormat(lang, { day: 'numeric', month: 'long' }).format(new Date(demoWeek.ends)) : null;
  const token = useAuthStore((s) => s.token);
  const { paywall, catalog, state, update, close: shut, setState, load, giveUp, setGiveUp } = usePlan();
  const [busy, setBusy] = useState(false);
  /** «Never show these offers again», in the window that opened by itself; kept with the account when the window closes. */
  const [never, setNever] = useState(false);
  const reminder = paywall?.reason === 'reminder';
  const close = useCallback(() => {
    if (reminder && never && token) {
      useGameStore.getState().setPlanOfferOff(true);
      void api.savePrefs(token, { planOfferOff: true }).catch(() => undefined);
    }
    setNever(false);
    shut();
  }, [reminder, never, token, shut]);
  /** A parent with Family chose its other period: asked first, the button spins while Stripe switches it. */
  const [askPeriod, setAskPeriod] = useState(false);
  const [switching, setSwitching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [trialEnd, setTrialEnd] = useState<string | null>(null);

  useEffect(() => {
    if (paywall) preloadStripe();
  }, [paywall]);

  const closable = Boolean(paywall);
  useEffect(() => {
    if (!closable) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [closable, close]);

  // A view kept from before is moved to a period still offered (the showcase may switch one off).
  const kept: View | null = paywall?.view ?? (catalog ? viewOf(catalog, state) : null);
  const view: View | null = kept && catalog ? offeredView(catalog, kept) : kept;
  const paid = catalog ? paidPlan(catalog) : undefined;
  const free = catalog ? freePlan(catalog) : undefined;
  const freeName = free ? planName(free, lang) : '';
  const freeMinutes = free?.facts.dailyMinutes ?? 15;
  /** Family chose Basic: asked first, with the day, the price and the children. */
  const [movingDown, setMovingDown] = useState(false);
  /** The plan being paid for. */
  const bought = catalog ? paidPlan(catalog, view?.plan) : undefined;
  /** «Done»: a small window with no title bar — what happened and one button. */
  const finale = paywall?.step === 'done' || paywall?.step === 'gift';
  /** A link chose the plan (the site's «Розпочати пригоду», an owner's offer): its payment has no way back to the plans. */
  const fromLink = paywall?.reason === 'offer';
  /** The account has Family: the window is «Змінити план». */
  const holder = state?.access === 'family' || state?.access === 'basic';

  const onPaid = (plan: PaidTier) => {
    if (!view || !catalog) return;
    track(AnalyticsEvent.PlanChoose, { [AnalyticsParam.Plan]: plan, [AnalyticsParam.Period]: view.period });
    // Its own plan — the other period, asked first; another plan — its payment (what is left of Basic goes to the balance).
    if (state?.access === plan) setAskPeriod(true);
    else update({ step: 'checkout', view: viewFor(catalog, view, plan) });
  };
  const switchPeriod = async () => {
    if (!token || !view) return;
    setSwitching(true);
    setError(null);
    try {
      setState(await billingApi.change(token, { period: view.period }));
      setAskPeriod(false);
      close();
    } catch (err) {
      setError((err instanceof ApiError && err.text) || t('billing.checkout.error'));
    } finally {
      setSwitching(false);
    }
  };

  const chooseFree = async () => {
    if (!token) return;
    setBusy(true);
    try {
      setState(await billingApi.chooseFree(token));
      track(AnalyticsEvent.PlanChoose, { [AnalyticsParam.Plan]: 'free' });
      close();
    } finally {
      setBusy(false);
    }
  };

  /**
   * Stripe took the payment: «done» at once, with the end of the trial as Stripe's session told it (the owner,
   * 2026-11-26: no seconds of an emptied form). The account's plan is made by Stripe's webhook; it is asked for in
   * the background until it lands, so the cabinet behind the window shows Family when the parent closes it.
   */
  const finished = (trialEndSeconds: number | null) => {
    setTrialEnd(trialEndSeconds ? new Date(trialEndSeconds * 1000).toISOString() : null);
    update({ step: 'done' });
    if (!token) return;
    const bought = view?.plan ?? 'family';
    void (async () => {
      for (let i = 0; i < 6; i += 1) {
        const next = await load(token).catch(() => null);
        if (next?.access === bought) return;
        await new Promise((resolve) => setTimeout(resolve, 1500));
      }
    })();
  };

  const gifted = async () => {
    if (token) await load(token);
    update({ step: 'gift' });
  };

  return createPortal(
    <>
    <AnimatePresence>
      {/* Never while the paid mode is off — whoever asked for the paywall. */}
      {paywall && state?.paidMode && (
        <motion.div className={styles.overlay} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <motion.div
            layout
            className={finale ? `${styles.sheet} ${styles.sheetSmall}` : styles.sheet}
            data-site-theme={catalog?.showcase?.siteTheme === 'black_friday' ? 'black-friday' : undefined}
            role="dialog"
            aria-modal="true"
            aria-labelledby="paywall-title"
            initial={{ opacity: 0, y: 30, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 300, damping: 28 }}
          >
            {!finale && paywall.step === 'plans' && <PromoTicker showcase={catalog?.showcase} />}
            {!finale && (
              <div className={styles.head}>
                <h2 id="paywall-title">
                  {paywall.step === 'checkout' ? t('billing.checkout.title') : holder ? t('billing.change.title') : t('billing.paywall.title')}
                </h2>
                  <button type="button" className={styles.close} onClick={close} aria-label={t('billing.paywall.close')}>
                  ✕
                </button>
              </div>
            )}
            <div className={styles.body}>
              {paywall.step === 'plans' &&
                (catalog && view && catalog.plans.length ? (
                  <>
                    {paywall.games?.length ? <p className={styles.offer}>{t('billing.paywall.gamesHint', { plans: [paidPlan(catalog, 'basic'), paid].filter((p) => p && p.offered !== false).map((p) => planName(p!, lang)).join(' / ') })}</p> : null}
                    {/* The offer: which plan the parent has now, and what the plan they reached for would give. */}
                    {paywall.perk && (
                      <p className={styles.offer}>
                        <b>{demoEnds ? t('billing.demo.current', { date: demoEnds }) : t('billing.offer.current', { name: planNameOf(state, lang) || freeName })}</b> {t(`billing.offer.${paywall.perk}` as const, { paid: paid ? planName(paid, lang) : '', minutes: t('parent.time.minutes', { n: freeMinutes }) })}
                      </p>
                    )}
                    {holder && <p className={styles.hint}>{t('billing.change.hint')}</p>}
                    <PlanCards
                      catalog={catalog}
                      view={view}
                      access={state?.access ?? 'none'}
                      currentPeriod={state?.plan?.period ?? null}
                      busy={busy}
                      onView={(next) => update({ view: next })}
                      onFree={() => void chooseFree()}
                      onPaid={onPaid}
                      onDown={() => setMovingDown(true)}
                      demoEnds={demoEnds}
                      footer={
                        reminder ? (
                          <label className={styles.never}>
                            <input type="checkbox" checked={never} onChange={(e) => setNever(e.target.checked)} />
                            {t('billing.paywall.never')}
                          </label>
                        ) : null
                      }
                    />
                    {error && !askPeriod && <p className={styles.error}>{error}</p>}
                  </>
                ) : (
                  catalog ? <p className={styles.hint}>{t('billing.paywall.unavailable')}</p> : <VeilWait label={t('billing.paywall.loading')} />
                ))}
              {paywall.step === 'checkout' && token && catalog && view && (
                <CheckoutStep
                  token={token}
                  catalog={catalog}
                  view={view}
                  key={paywall.promo ?? ''}
                  promo={paywall.promo}
                  onPromo={(code) => update({ promo: code ?? undefined, view })}
                  onBack={fromLink ? undefined : () => update({ step: 'plans', promo: undefined, view: viewFor(catalog, view, 'family') })}
                  onDone={finished}
                  onGift={() => void gifted()}
                />
              )}
              {(paywall.step === 'done' || paywall.step === 'gift') && (
                <div className={styles.done}>
                  <FeatureIcon id={paywall.step === 'gift' ? 'gift' : 'badge'} className={styles.doneIcon} />
                  <h3 id="paywall-title">{paywall.step === 'gift' ? t('billing.gift.title', { name: planNameOf(state, lang) }) : t('billing.done.title')}</h3>
                  <p>
                    {paywall.step === 'gift'
                      ? t('billing.gift.text', { name: planNameOf(state, lang), code: paywall.promo ?? '' })
                      : trialEnd
                        ? t('billing.done.trialText', { date: new Intl.DateTimeFormat(lang, { dateStyle: 'long' }).format(new Date(trialEnd)) })
                        : t('billing.done.text', { name: bought ? planName(bought, lang) : '' })}
                  </p>
                  <button type="button" className={styles.primary} onClick={close}>
                    {t('billing.done.cta')}
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
    {paywall && askPeriod && view && (
      <Dialog title={t('billing.change.title')} locked={switching} onClose={() => setAskPeriod(false)}>
        <p className={styles.dialogText}>{t('billing.section.confirmPeriod')}</p>
        {error && <p className={styles.error}>{error}</p>}
        <div className={styles.dialogActions}>
          <button type="button" className={styles.secondary} disabled={switching} onClick={() => setAskPeriod(false)}>
            {t('billing.dialog.cancel')}
          </button>
          <button type="button" className={styles.primary} disabled={switching} onClick={() => void switchPeriod()}>
            {switching && <Spinner />}
            {t(view.period === 'year' ? 'billing.section.toYearly' : 'billing.section.toMonthly')}
          </button>
        </div>
      </Dialog>
    )}
    {paywall && movingDown && view && (
      <MoveDownDialog
        period={view.period}
        onClose={() => setMovingDown(false)}
        onDone={() => {
          setMovingDown(false);
          close();
        }}
      />
    )}
    {giveUp && <ChangePlanDialog onClose={() => setGiveUp(false)} />}
    </>,
    document.body,
  );
}
