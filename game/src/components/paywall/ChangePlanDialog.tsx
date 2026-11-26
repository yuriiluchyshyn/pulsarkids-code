import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { featureParts, featuresOf, firstView, offeredView, formatPrice, freePlan, paidPlan, planName, totalOf, type Catalog, type View } from '@pulsar/plans';
import { ApiError, billingApi, CANCEL_REASONS, type CancelReason, type PlanState } from '@/core/account/api/client';
import { useAuthStore } from '@/core/account/auth/useAuthStore';
import { blocking } from '@/core/app/busy';
import { usePlan } from '@/core/account/billing/usePlan';
import { useGameStore } from '@/core/child/store/useGameStore';
import { useLang, useT } from '@/core/translator';
import { FeatureIcon } from '@/components/ui/FeatureIcon';
import { SpaceLoader } from '@/components/ui/SpaceLoader';
import { Spinner } from '@/components/ui/Spinner';
import { Dialog } from '@/components/paywall/Dialog';
import { PlanCards } from '@/components/paywall/PlanCards';
import { ChildrenToRemove, removeChildren, toggled } from '@/components/paywall/TrimChildrenDialog';
import pStyles from '@/components/parent/Parent.module.css';
import styles from '@/components/paywall/Paywall.module.css';

/** The plans as the account has them now: Family's own period, region and children. */
function viewOf(catalog: Catalog, state: PlanState): View | null {
  const first = firstView(catalog);
  const plan = state.plan;
  if (!first || state.access !== 'family' || !plan) return first;
  // A period the showcase switched off (`/admin/showcase`) is not shown: the other one is offered instead.
  return offeredView(catalog, { region: plan.region ?? first.region, period: plan.period ?? first.period, children: plan.children ?? first.children });
}

/** Where the window is: the plans, or one of the steps of giving Family up, and how that ended. */
type Step = 'plans' | 'reason' | 'lose' | 'offer' | 'cancelled' | 'stayed';

/**
 * «Змінити план»: the plans in a window over the subscription's page. Up — Basic to Family, through the paywall's
 * payment (this window closes and the paywall opens at its payment); Family's other period — after a confirmation.
 *
 * Down — Family to Basic, and «Скасувати підписку» at the bottom of the page (`start="cancel"`), are one way, in this
 * order (the owner, 2026-11-25):
 *  1. **why** — Stripe's own reasons (`CancelReason`), a few words of their own for «other»;
 *  2. **what changes** — Family ends AT ONCE and the days already paid are not refunded (said plainly), what Family
 *     gives that Basic does not, and the children beyond the one Basic has room for (ticked here, deleted for good);
 *  3. **an offer to stay** — the next payment −30 % (the plan's coupon in Stripe), once per subscription; taking it keeps Family;
 *  4. otherwise Family is cancelled now and Basic begins.
 * The window narrows to the steps and widens back to the plans with an animation. Closed by ✕, Escape or a tap outside.
 */
export function ChangePlanDialog({ onClose, start = 'plans' }: { onClose: () => void; start?: 'plans' | 'cancel' }) {
  const t = useT();
  const lang = useLang();
  const token = useAuthStore((s) => s.token);
  const { state, catalog, load, setState, open } = usePlan();
  const [view, setView] = useState<View | null>(null);
  const [step, setStep] = useState<Step>(start === 'cancel' ? 'reason' : 'plans');
  /**
   * The window animates its size only once the parent moves between steps: opening it (its loader giving way to the
   * plans) must not stretch it before the eyes (the owner, 2026-11-26).
   */
  const [moved, setMoved] = useState(false);
  const goTo = (next: Step) => {
    setMoved(true);
    setStep(next);
  };
  /** Which button the server is answering — its spinner turns, the window stays as it is (the owner, 2026-11-26). */
  const [working, setWorking] = useState<'cancel' | 'stay' | 'period' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [askPeriod, setAskPeriod] = useState(false);
  const [reason, setReason] = useState<CancelReason | null>(null);
  const [comment, setComment] = useState('');
  const [gone, setGone] = useState<Set<string>>(() => new Set());

  useEffect(() => {
    if (token && !state) void load(token);
  }, [token, state, load]);

  useEffect(() => {
    if (catalog && state && !view) setView(viewOf(catalog, state));
  }, [catalog, state, view]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !working) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, working]);

  const ended = step === 'cancelled' || step === 'stayed';
  // A gift and a plan already on its way to Basic have nothing to change here; the paid mode off — nothing of paying.
  if (!token || (!ended && state && (!state.paidMode || state.access === 'gift' || state.plan?.cancelAtPeriodEnd))) return null;

  const paid = catalog ? paidPlan(catalog) : undefined;
  const free = catalog ? freePlan(catalog) : undefined;
  const paidName = paid ? planName(paid, lang) : '';
  const freeName = free ? planName(free, lang) : '';
  const period = state?.plan?.period ?? 'month';
  const retention = paid?.retention?.[period];
  /** The offer to stay is made once per subscription, and only where Stripe has its coupon. */
  const offered = Boolean(retention && state?.plan && !state.plan.retentionTaken);

  const words = (err: unknown) => (err instanceof ApiError && err.text) || t('billing.checkout.error');
  const run = async (work: () => Promise<void>, next?: Step, button?: 'cancel' | 'stay' | 'period') => {
    setError(null);
    if (button) setWorking(button);
    try {
      // Blocked while the server answers, but not veiled: the pressed button shows the wait.
      await blocking(work);
      if (next) goTo(next);
      else onClose();
    } catch (err) {
      setError(words(err));
    } finally {
      if (button) setWorking(null);
    }
  };

  const onFree = () => {
    if (state?.access === 'family') goTo('reason');
    else void run(async () => setState(await billingApi.chooseFree(token)));
  };
  const onPaid = () => {
    if (!view) return;
    if (state?.access === 'family') setAskPeriod(true);
    else {
      // The payment is the paywall's: this window gives way to it.
      onClose();
      open({ reason: 'upgrade', step: 'checkout', view });
    }
  };

  /** Family ends now: the ticked children first (Basic has room for one), then Stripe; the pressed button spins meanwhile. */
  const cancelNow = () =>
    void run(async () => {
      if (gone.size) await removeChildren(token, gone);
      setState(await billingApi.cancel(token, { reason: reason ?? 'other', comment: reason === 'other' && comment.trim() ? comment.trim() : undefined }));
    }, 'cancelled', 'cancel');
  const stay = () => void run(async () => setState(await billingApi.takeRetention(token)), 'stayed', 'stay');

  const wide = step === 'plans';
  const title = step === 'plans' ? t('billing.change.title') : ended ? '' : t('billing.cancel.title', { name: paidName });

  return createPortal(
    <motion.div
      className={styles.overlay}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !working) onClose();
      }}
    >
      {/* The window changes its size with the step: wide for the plans, narrow for the steps of giving Family up. */}
      <motion.div
        layout={moved}
        className={wide ? styles.sheet : `${styles.sheet} ${styles.sheetNarrow}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="change-plan-title"
        initial={{ opacity: 0, y: 30, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      >
        <motion.div layout="position" className={ended ? `${styles.head} ${styles.headBare}` : styles.head}>
          {title && <h2 id="change-plan-title">{title}</h2>}
          <button type="button" className={styles.close} onClick={onClose} aria-label={t('billing.paywall.close')}>
            ✕
          </button>
        </motion.div>
        <div className={styles.body}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={step} layout="position" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.18 }}>
              {!state || !catalog || !view ? (
                <section className={pStyles.section}>
                  <SpaceLoader size="small" label={t('billing.paywall.loading')} />
                </section>
              ) : step === 'reason' ? (
                <Reason reason={reason} comment={comment} onReason={setReason} onComment={setComment} onStay={onClose} onNext={() => goTo('lose')} />
              ) : step === 'lose' ? (
                <Lose
                  catalog={catalog}
                  state={state}
                  gone={gone}
                  error={error}
                  working={working === 'cancel'}
                  onToggle={(id) => setGone((was) => toggled(was, id))}
                  onStay={onClose}
                  onNext={() => (offered ? goTo('offer') : cancelNow())}
                />
              ) : step === 'offer' ? (
                <Offer catalog={catalog} state={state} error={error} working={working} onStay={stay} onCancel={cancelNow} />
              ) : step === 'cancelled' ? (
                <div className={styles.done}>
                  <FeatureIcon id="sprout" className={styles.doneIcon} />
                  <h3>{t('billing.cancel.doneTitle')}</h3>
                  <p>{t('billing.cancel.doneText', { free: freeName, paid: paidName })}</p>
                  <button type="button" className={styles.primary} onClick={onClose}>
                    {t('billing.done.cta')}
                  </button>
                </div>
              ) : step === 'stayed' ? (
                <div className={styles.done}>
                  <FeatureIcon id="gift" className={styles.doneIcon} />
                  <h3>{t('billing.stay.stayedTitle')}</h3>
                  <p>{t(period === 'year' ? 'billing.stay.stayedYear' : 'billing.stay.stayedMonth', { percent: Math.round(retention?.percent ?? 0), name: paidName })}</p>
                  <button type="button" className={styles.primary} onClick={onClose}>
                    {t('billing.done.cta')}
                  </button>
                </div>
              ) : (
                <section className={pStyles.section}>
                  <p className={pStyles.hint}>{t('billing.change.hint')}</p>
                  <PlanCards catalog={catalog} view={view} access={state.access} currentPeriod={state.plan?.period ?? null} busy={false} onView={setView} onFree={onFree} onPaid={onPaid} />
                  {error && <p className={styles.error}>{error}</p>}
                </section>
              )}
            </motion.div>
          </AnimatePresence>

          {askPeriod && view && (
            <Dialog title={t('billing.change.title')} locked={working === 'period'} onClose={() => setAskPeriod(false)}>
              <p className={styles.dialogText}>{t('billing.section.confirmPeriod')}</p>
              <div className={styles.dialogActions}>
                <button type="button" className={styles.secondary} disabled={working === 'period'} onClick={() => setAskPeriod(false)}>
                  {t('billing.dialog.cancel')}
                </button>
                <button
                  type="button"
                  className={styles.primary}
                  disabled={working === 'period'}
                  onClick={() => void run(async () => setState(await billingApi.change(token, { period: view.period })), undefined, 'period')}
                >
                  {working === 'period' && <Spinner />}
                  {t(view.period === 'year' ? 'billing.section.toYearly' : 'billing.section.toMonthly')}
                </button>
              </div>
            </Dialog>
          )}
        </div>
      </motion.div>
    </motion.div>,
    document.body,
  );
}

/** Step 1: why — one of Stripe's reasons, and for «other» a few words of the parent's own. */
function Reason({ reason, comment, onReason, onComment, onStay, onNext }: {
  reason: CancelReason | null;
  comment: string;
  onReason: (reason: CancelReason) => void;
  onComment: (text: string) => void;
  onStay: () => void;
  onNext: () => void;
}) {
  const t = useT();
  return (
    <div className={styles.flowStep}>
      <h3 className={styles.flowTitle}>{t('billing.cancel.reasonTitle')}</h3>
      <p className={styles.flowHint}>{t('billing.cancel.reasonHint')}</p>
      <div className={styles.reasons} role="radiogroup" aria-label={t('billing.cancel.reasonTitle')}>
        {CANCEL_REASONS.map((code) => (
          <label key={code} className={reason === code ? `${styles.reason} ${styles.reasonOn}` : styles.reason}>
            <input type="radio" name="cancel-reason" checked={reason === code} onChange={() => onReason(code)} />
            <span>{t(`billing.cancel.reason_${code}` as const)}</span>
          </label>
        ))}
      </div>
      {reason === 'other' && (
        <textarea
          className={styles.reasonText}
          value={comment}
          maxLength={500}
          rows={3}
          placeholder={t('billing.cancel.commentPlaceholder')}
          aria-label={t('billing.cancel.commentPlaceholder')}
          onChange={(e) => onComment(e.target.value)}
        />
      )}
      <div className={styles.dialogActions}>
        <button type="button" className={styles.secondary} onClick={onStay}>
          {t('billing.cancel.stay')}
        </button>
        <button type="button" className={styles.primary} disabled={!reason} onClick={onNext}>
          {t('billing.cancel.next')}
        </button>
      </div>
    </div>
  );
}

/**
 * Step 2: what changes. Said first and plainly: Family ends at once, and what was paid for the rest of the period is
 * not returned (in a trial nothing was paid, so nothing is lost but the days). Then what Basic does not have — the
 * lines of Family that Basic lacks, as Stripe words them — and, with more children than Basic has room for, who goes.
 */
function Lose({ catalog, state, gone, error, working, onToggle, onStay, onNext }: {
  catalog: Catalog;
  state: PlanState;
  gone: Set<string>;
  error: string | null;
  /** The cancelling is being done (no offer to stay came first): the confirm button spins. */
  working: boolean;
  onToggle: (id: string) => void;
  onStay: () => void;
  onNext: () => void;
}) {
  const t = useT();
  const lang = useLang();
  const profiles = useGameStore((s) => s.children.length);
  const free = freePlan(catalog);
  const paid = paidPlan(catalog);
  const freeName = free ? planName(free, lang) : '';
  const paidName = paid ? planName(paid, lang) : '';
  const keep = free?.facts.childrenIncluded ?? 1;
  const ready = profiles - gone.size <= keep;
  const plan = state.plan;
  const trial = plan?.status === 'trialing';
  const until = trial ? plan?.trialEnd : plan?.periodEnd;
  const date = until ? new Intl.DateTimeFormat(lang, { dateStyle: 'long' }).format(new Date(until)) : '';
  const lost = paid ? featuresOf(paid, lang, free) : [];

  return (
    <div className={styles.flowStep}>
      <div className={styles.flowNotice}>
        <FeatureIcon id="hourglass" className={styles.flowNoticeIcon} />
        <div>
          <b>{t('billing.cancel.nowTitle', { name: paidName, free: freeName })}</b>
          <p>{trial ? t('billing.cancel.nowTrial', { date }) : date ? t('billing.cancel.noRefund', { date }) : t('billing.cancel.noRefundPlain')}</p>
        </div>
      </div>

      {lost.length > 0 && (
        <>
          <h3 className={styles.flowTitle}>{t('billing.change.lostTitle')}</h3>
          <ul className={styles.lostTiles}>
            {lost.map((line) => {
              const [title, detail] = featureParts(line);
              return (
                <li key={line}>
                  <span className={styles.lostMark} aria-hidden>
                    ✕
                  </span>
                  <span>
                    <b>{title}</b>
                    {detail && <small>{detail}</small>}
                  </span>
                </li>
              );
            })}
          </ul>
        </>
      )}

      {profiles > keep && (
        <>
          <h3 className={styles.flowTitle}>{t('billing.change.kidsTitle')}</h3>
          <p className={styles.flowHint}>{t('billing.change.kidsMany', { kids: t('billing.kids', { count: profiles }), name: freeName, keep: t('billing.kids', { count: keep }) })}</p>
          <ChildrenToRemove keep={keep} gone={gone} busy={false} onToggle={onToggle} />
        </>
      )}

      {error && <p className={styles.error}>{error}</p>}
      <div className={styles.dialogActions}>
        <button type="button" className={styles.secondary} disabled={working} onClick={onStay}>
          {t('billing.cancel.keep', { name: paidName })}
        </button>
        <button type="button" className={styles.danger} disabled={!ready || working} onClick={onNext}>
          {working && <Spinner label={t('billing.cancel.working')} />}
          {t('billing.cancel.confirm')}
        </button>
      </div>
    </div>
  );
}

/** Step 3: an offer to stay — the next payment −30 % (Stripe's coupon), what it comes to, two answers. */
function Offer({ catalog, state, error, working, onStay, onCancel }: {
  catalog: Catalog;
  state: PlanState;
  error: string | null;
  /** Which answer the server is working on: its button spins, the other waits. */
  working: 'cancel' | 'stay' | 'period' | null;
  onStay: () => void;
  onCancel: () => void;
}) {
  const t = useT();
  const lang = useLang();
  const paid = paidPlan(catalog);
  const plan = state.plan;
  const period = plan?.period ?? 'month';
  const percent = Math.round(paid?.retention?.[period]?.percent ?? 0);
  const total = plan?.region ? totalOf(catalog, { region: plan.region, period, children: plan.children ?? 1 }) : null;
  const money = (minor: number) => (total ? formatPrice(minor, total.currency, lang) : '');
  return (
    <div className={`${styles.flowStep} ${styles.offerStep}`}>
      <span className={styles.offerBadge}>−{percent}%</span>
      <h3 className={styles.flowTitle}>{t(period === 'year' ? 'billing.stay.titleYear' : 'billing.stay.titleMonth', { percent })}</h3>
      <p className={styles.flowHint}>{t('billing.stay.text', { name: paid ? planName(paid, lang) : '' })}</p>
      {total && (
        <p className={styles.offerPrice}>
          <s>{money(total.amount)}</s> <b>{money(Math.round(total.amount * (1 - percent / 100)))}</b>{' '}
          <small>{t(period === 'year' ? 'billing.stay.forYear' : 'billing.stay.forMonth')}</small>
        </p>
      )}
      {error && <p className={styles.error}>{error}</p>}
      <div className={styles.offerActions}>
        <button type="button" className={styles.primary} disabled={working !== null} onClick={onStay}>
          {working === 'stay' && <Spinner />}
          {t('billing.stay.take', { percent })}
        </button>
        <button type="button" className={`${styles.linkButton} ${styles.linkDanger}`} disabled={working !== null} onClick={onCancel}>
          {working === 'cancel' && <Spinner label={t('billing.cancel.working')} />}
          {t('billing.stay.decline')}
        </button>
      </div>
    </div>
  );
}
