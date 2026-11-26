import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { firstView, freePlan, offeredView, paidPlan, planName, type View } from '@pulsar/plans';
import { billingApi } from '@/core/account/api/client';
import { useAuthStore } from '@/core/account/auth/useAuthStore';
import { usePlan } from '@/core/account/billing/usePlan';
import { useLang, useT } from '@/core/translator';
import { FeatureIcon } from '@/components/ui/FeatureIcon';
import { SpaceLoader } from '@/components/ui/SpaceLoader';
import { CheckoutStep, preloadStripe } from './CheckoutStep';
import { PlanCards } from './PlanCards';
import { PromoTicker } from './PromoTicker';
import styles from './Paywall.module.css';

/**
 * The paywall of the parents' portal (billing spec §3): the plans, then the
 * payment of the paid one, then «done». Opened by `PaywallGate` — when a link
 * offered a plan, when a parent with no plan signs in for the second time (then
 * it cannot be closed: a plan, free or paid, must be chosen), or from the
 * cabinet's «Підписка». Shown only in the paid mode.
 */
export function Paywall() {
  const t = useT();
  const lang = useLang();
  const token = useAuthStore((s) => s.token);
  const { paywall, catalog, state, update, close, setState, load } = usePlan();
  const [busy, setBusy] = useState(false);
  const [trialEnd, setTrialEnd] = useState<string | null>(null);

  useEffect(() => {
    if (paywall) preloadStripe();
  }, [paywall]);

  // Opened by the parent (a button) — ✕ or Escape puts it away; the one that must be answered (`mustChoose`) stays.
  const closable = Boolean(paywall) && !(paywall?.reason === 'mustChoose' && paywall.step !== 'done' && paywall.step !== 'gift');
  useEffect(() => {
    if (!closable) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [closable, close]);

  const mandatory = paywall?.reason === 'mustChoose' && paywall.step !== 'done' && paywall.step !== 'gift';
  // A view kept from before is moved to a period still offered (the showcase may switch one off).
  const kept: View | null = paywall?.view ?? (catalog ? firstView(catalog) : null);
  const view: View | null = kept && catalog ? offeredView(catalog, kept) : kept;
  const paid = catalog ? paidPlan(catalog) : undefined;
  const free = catalog ? freePlan(catalog) : undefined;
  const freeName = free ? planName(free, lang) : '';
  const freeMinutes = free?.facts.dailyMinutes ?? 15;
  const upsell = paywall?.reason === 'upsell' && paywall.step === 'plans';
  /** «Done»: a small window with no title bar — what happened and one button (the owner, 2026-11-25). */
  const finale = paywall?.step === 'done' || paywall?.step === 'gift';
  /** A link chose the plan (the site's «Розпочати пригоду», an owner's offer): its payment has no way back to the plans. */
  const fromLink = paywall?.reason === 'offer';

  const chooseFree = async () => {
    if (!token) return;
    setBusy(true);
    try {
      setState(await billingApi.chooseFree(token));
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
    void (async () => {
      for (let i = 0; i < 6; i += 1) {
        const next = await load(token).catch(() => null);
        if (next?.access === 'family') return;
        await new Promise((resolve) => setTimeout(resolve, 1500));
      }
    })();
  };

  const gifted = async () => {
    if (token) await load(token);
    update({ step: 'gift' });
  };

  return createPortal(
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
                  {mandatory
                    ? t('billing.paywall.chooseTitle')
                    : upsell
                      ? t('billing.paywall.upsellTitle', { name: paid ? planName(paid, lang) : '' })
                      : paywall.step === 'checkout'
                        ? t('billing.checkout.title')
                        : t('billing.paywall.title')}
                </h2>
                {!mandatory && (
                  <button type="button" className={styles.close} onClick={close} aria-label={t('billing.paywall.close')}>
                    ✕
                  </button>
                )}
              </div>
            )}
            <div className={styles.body}>
              {paywall.step === 'plans' &&
                (catalog && view && catalog.plans.length ? (
                  <>
                    {/* The owner's 2 months over: why a plan must be chosen now (the owner, 2026-11-26). */}
                    {mandatory && <p className={styles.hint}>{state?.giftOver ? t('billing.giftOver.text') : t('billing.paywall.chooseHint')}</p>}
                    {/* The offer: which plan the parent has now, and what the plan they reached for would give. */}
                    {paywall.perk && !mandatory && (
                      <p className={styles.offer}>
                        <b>{t('billing.offer.current', { name: freeName })}</b> {t(`billing.offer.${paywall.perk}` as const, { paid: paid ? planName(paid, lang) : '', minutes: t('parent.time.minutes', { n: freeMinutes }) })}
                      </p>
                    )}
                    {upsell && <p className={styles.hint}>{t('billing.paywall.upsellHint', { free: free ? planName(free, lang) : '', name: paid ? planName(paid, lang) : '' })}</p>}
                    <PlanCards
                      catalog={catalog}
                      view={view}
                      access={state?.access ?? 'none'}
                      busy={busy}
                      onView={(next) => update({ view: next })}
                      onFree={() => void chooseFree()}
                      onPaid={() => update({ step: 'checkout', view })}
                    />
                  </>
                ) : (
                  catalog ? <p className={styles.hint}>{t('billing.paywall.unavailable')}</p> : <SpaceLoader size="small" label={t('billing.paywall.loading')} />
                ))}
              {paywall.step === 'checkout' && token && catalog && view && (
                <CheckoutStep
                  token={token}
                  catalog={catalog}
                  view={view}
                  promo={paywall.promo}
                  onBack={fromLink ? undefined : () => update({ step: 'plans', promo: undefined })}
                  onDone={finished}
                  onGift={() => void gifted()}
                />
              )}
              {(paywall.step === 'done' || paywall.step === 'gift') && (
                <div className={styles.done}>
                  <FeatureIcon id={paywall.step === 'gift' ? 'gift' : 'badge'} className={styles.doneIcon} />
                  <h3 id="paywall-title">{paywall.step === 'gift' ? t('billing.gift.title', { name: paid ? planName(paid, lang) : '' }) : t('billing.done.title')}</h3>
                  <p>
                    {paywall.step === 'gift'
                      ? t('billing.gift.text', { name: paid ? planName(paid, lang) : '', code: state?.gift?.code ?? paywall.promo ?? '' })
                      : trialEnd
                        ? t('billing.done.trialText', { date: new Intl.DateTimeFormat(lang, { dateStyle: 'long' }).format(new Date(trialEnd)) })
                        : t('billing.done.text', { name: paid ? planName(paid, lang) : '' })}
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
    </AnimatePresence>,
    document.body,
  );
}
