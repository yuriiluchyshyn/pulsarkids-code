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
import { VeilWait } from '@/components/busy/VeilWait';
import { PromoTicker } from './PromoTicker';
import { Spinner } from '@/components/ui/Spinner';
import { Dialog } from '@/components/paywall/Dialog';
import { PlanCards } from '@/components/paywall/PlanCards';
import { ChildrenToRemove, toggled } from '@/components/paywall/TrimChildrenDialog';
import pStyles from '@/components/parent/Parent.module.css';
import styles from '@/components/paywall/Paywall.module.css';
import flowStyles from '@/components/paywall/ChangePlan.module.css';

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
 * Where giving Family up leads: `down` — to Basic (the plans' «Перейти на план «Базовий»»); `cancel` — to no plan at
 * all («Скасувати підписку» at the bottom of the page), and then every child of the account is deleted.
 */
type Aim = 'down' | 'cancel';

/**
 * «Змінити план»: the plans in a window over the subscription's page. Up — Basic to Family, through the paywall's
 * payment (this window closes and the paywall opens at its payment); Family's other period — after a confirmation.
 *
 * Down — Family to Basic — and «Скасувати підписку» at the bottom of the page (`start="cancel"`) go one way, in this
 * order:
 *  1. **why** — Stripe's own reasons (`CancelReason`), a few words of their own for «other»;
 *  2. **what changes** — Family works until the end of its paid period and charges nothing more (said plainly, with the day), and what
 *     becomes unavailable: what Basic lacks, or — cancelling — everything Family gave;
 *  3. **an offer to stay** — the next payment −30 % (the plan's coupon in Stripe), once per subscription; taking it keeps Family;
 *  4. **the children, last, in a window of its own** — down: Basic has room for fewer, so the parent ticks who is
 *     deleted; cancelling: every child is deleted, named one by one. Only then Family ends — to Basic, or to no plan.
 * The children who go are deleted for good on Family's last day, by the server (the webhook of its end; the privacy policy, §7).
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
   * plans) must not stretch it before the eyes.
   */
  const [moved, setMoved] = useState(false);
  const goTo = (next: Step) => {
    setMoved(true);
    setStep(next);
  };
  /** Which button the server is answering — its spinner turns, the window stays as it is. */
  const [working, setWorking] = useState<'cancel' | 'stay' | 'period' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [askPeriod, setAskPeriod] = useState(false);
  const [reason, setReason] = useState<CancelReason | null>(null);
  const [comment, setComment] = useState('');
  const [gone, setGone] = useState<Set<string>>(() => new Set());
  const [aim, setAim] = useState<Aim>(start === 'cancel' ? 'cancel' : 'down');
  /** The last windows before Family ends: who of the children is deleted, then «are you sure» about exactly them. */
  const [askKids, setAskKids] = useState(false);
  const [sure, setSure] = useState(false);
  const profiles = useGameStore((s) => s.children);

  // Read anew on opening: the plan, and the plans with today's campaign (Black Friday switched on a minute ago).
  useEffect(() => {
    if (token) void load(token);
  }, [token, load]);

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
    if (state?.access === 'family') {
      setAim('down');
      goTo('reason');
    } else void run(async () => setState(await billingApi.chooseFree(token)));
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

  const keep = free?.facts.childrenIncluded ?? 1;
  /** Whether the last window must ask about the children: more than Basic has room for, or any at all when cancelling. */
  const kidsToAsk = aim === 'cancel' ? profiles.length > 0 : profiles.length > keep;

  /**
   * Family is set to end with its paid period; the pressed button spins meanwhile. Nothing is deleted now: the
   * children stay until that day, and then the server deletes the ticked ones (down to Basic) or all (no plan).
   */
  const cancelNow = () =>
    void run(
      async () => {
        const said = { reason: reason ?? 'other', comment: reason === 'other' && comment.trim() ? comment.trim() : undefined };
        setState(await billingApi.cancel(token, aim === 'down' ? { ...said, then: 'free', childrenToRemove: [...gone] } : { ...said, then: 'none' }));
      },
      'cancelled',
      'cancel',
    );
  /** The day Family ends — the trial's last day in a trial, else the end of the paid period. */
  const plan = state?.plan;
  const until = plan?.status === 'trialing' ? plan?.trialEnd : plan?.periodEnd;
  const endDate = until ? new Intl.DateTimeFormat(lang, { dateStyle: 'long' }).format(new Date(until)) : '';
  /** The last answer before Family ends: the window about the children when there are any to lose, else at once. */
  const finish = () => {
    setError(null);
    if (kidsToAsk) {
      setSure(false);
      setAskKids(true);
    } else cancelNow();
  };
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
        // The season's look and ribbon on the plans, as in the paywall.
        data-site-theme={wide && catalog?.showcase?.siteTheme === 'black_friday' ? 'black-friday' : undefined}
        role="dialog"
        aria-modal="true"
        aria-labelledby="change-plan-title"
        initial={{ opacity: 0, y: 30, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      >
        {wide && <PromoTicker showcase={catalog?.showcase} />}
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
                <VeilWait label={t('billing.paywall.loading')} />
              ) : step === 'reason' ? (
                <Reason reason={reason} comment={comment} onReason={setReason} onComment={setComment} onStay={onClose} onNext={() => goTo('lose')} />
              ) : step === 'lose' ? (
                <Lose
                  catalog={catalog}
                  state={state}
                  aim={aim}
                  error={askKids ? null : error}
                  working={working === 'cancel' && !askKids}
                  onStay={onClose}
                  onNext={() => (offered ? goTo('offer') : finish())}
                />
              ) : step === 'offer' ? (
                <Offer catalog={catalog} state={state} error={askKids ? null : error} working={askKids ? null : working} onStay={stay} onCancel={finish} />
              ) : step === 'cancelled' ? (
                <div className={styles.done}>
                  <FeatureIcon id="sprout" className={styles.doneIcon} />
                  <h3>{t('billing.cancel.doneTitle')}</h3>
                  <p>{aim === 'cancel' ? t('billing.cancel.doneTextNone', { paid: paidName, date: endDate }) : t('billing.cancel.doneText', { free: freeName, paid: paidName, date: endDate })}</p>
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

          {askKids && !sure && step !== 'cancelled' && (
            <KidsToGo
              aim={aim}
              keep={keep}
              freeName={freeName}
              date={endDate}
              gone={gone}
              onToggle={(id) => setGone((was) => toggled(was, id))}
              onBack={() => setAskKids(false)}
              onNext={() => {
                setError(null);
                setSure(true);
              }}
            />
          )}

          {askKids && sure && step !== 'cancelled' && (
            <SureToDelete
              names={profiles.filter((c) => aim === 'cancel' || gone.has(c.id)).map((c) => c.profile.name)}
              date={endDate}
              error={error}
              working={working === 'cancel'}
              onBack={() => setSure(false)}
              onConfirm={cancelNow}
            />
          )}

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
    <div className={flowStyles.flowStep}>
      <h3 className={flowStyles.flowTitle}>{t('billing.cancel.reasonTitle')}</h3>
      <p className={flowStyles.flowHint}>{t('billing.cancel.reasonHint')}</p>
      <div className={flowStyles.reasons} role="radiogroup" aria-label={t('billing.cancel.reasonTitle')}>
        {CANCEL_REASONS.map((code) => (
          <label key={code} className={reason === code ? `${flowStyles.reason} ${flowStyles.reasonOn}` : flowStyles.reason}>
            <input type="radio" name="cancel-reason" checked={reason === code} onChange={() => onReason(code)} />
            <span>{t(`billing.cancel.reason_${code}` as const)}</span>
          </label>
        ))}
      </div>
      {reason === 'other' && (
        <textarea
          className={flowStyles.reasonText}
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
 * Step 2: what changes. Said first and plainly: Family works until its last day — then Basic, or no plan —, and
 * nothing more is charged (in a trial, nothing at all). Then what
 * becomes unavailable — the lines of Family that Basic lacks, or, cancelling, all of Family's —, as Stripe words them.
 * Who of the children goes is asked last, in a window of its own (`KidsToGo`).
 */
function Lose({ catalog, state, aim, error, working, onStay, onNext }: {
  catalog: Catalog;
  state: PlanState;
  aim: Aim;
  error: string | null;
  /** The cancelling is being done (no offer to stay and no children to ask about came first): the confirm button spins. */
  working: boolean;
  onStay: () => void;
  onNext: () => void;
}) {
  const t = useT();
  const lang = useLang();
  const free = freePlan(catalog);
  const paid = paidPlan(catalog);
  const freeName = free ? planName(free, lang) : '';
  const paidName = paid ? planName(paid, lang) : '';
  const plan = state.plan;
  const trial = plan?.status === 'trialing';
  const until = trial ? plan?.trialEnd : plan?.periodEnd;
  const date = until ? new Intl.DateTimeFormat(lang, { dateStyle: 'long' }).format(new Date(until)) : '';
  const lost = paid ? (aim === 'cancel' ? featuresOf(paid, lang) : featuresOf(paid, lang, free)) : [];

  return (
    <div className={flowStyles.flowStep}>
      <div className={flowStyles.flowNotice}>
        <FeatureIcon id="hourglass" className={flowStyles.flowNoticeIcon} />
        <div>
          <b>{aim === 'cancel' ? t('billing.cancel.nowTitleNone', { name: paidName, date }) : t('billing.cancel.nowTitle', { name: paidName, free: freeName, date })}</b>
          <p>{trial ? t('billing.cancel.untilTrial', { date }) : t('billing.cancel.untilPaid', { date })}</p>
        </div>
      </div>

      {lost.length > 0 && (
        <>
          <h3 className={flowStyles.flowTitle}>{t('billing.change.lostTitle')}</h3>
          <ul className={flowStyles.lostTiles}>
            {lost.map((line) => {
              const [title, detail] = featureParts(line);
              return (
                <li key={line}>
                  <span className={flowStyles.lostMark} aria-hidden>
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

      {error && <p className={styles.error}>{error}</p>}
      <div className={styles.dialogActions}>
        <button type="button" className={styles.secondary} disabled={working} onClick={onStay}>
          {t('billing.cancel.keep', { name: paidName })}
        </button>
        <button type="button" className={styles.danger} disabled={working} onClick={onNext}>
          {working && <Spinner label={t('billing.cancel.working')} />}
          {t('billing.cancel.confirm')}
        </button>
      </div>
    </div>
  );
}

/**
 * The last window before Family ends: the children who go with it. Down to Basic — it has
 * room for fewer, so the parent ticks who is deleted, and the button waits until enough are; cancelling — every child
 * is deleted, named one by one. Its button does the cancelling and spins while the server answers.
 */
function KidsToGo({ aim, keep, freeName, date, gone, onToggle, onBack, onNext }: {
  aim: Aim;
  keep: number;
  freeName: string;
  /** The day Family ends — and the children go. */
  date: string;
  gone: Set<string>;
  onToggle: (id: string) => void;
  onBack: () => void;
  /** On to the last question (`SureToDelete`); nothing is deleted yet. */
  onNext: () => void;
}) {
  const t = useT();
  const children = useGameStore((s) => s.children);
  const all = aim === 'cancel';
  const ready = all || children.length - gone.size <= keep;
  const names = children.map((c) => c.profile.name).join(', ');
  return (
    <Dialog title={all ? t('billing.kidsGone.titleNone') : t('billing.kidsGone.titleDown', { free: freeName, keep: t('billing.kids', { count: keep }) })} onClose={onBack}>
      {all ? (
        <p className={styles.dialogText}>{t('billing.kidsGone.textNone', { names, date })}</p>
      ) : (
        <>
          <p className={styles.dialogText}>{t('billing.kidsGone.textDown', { kids: t('billing.kids', { count: children.length }), keep: t('billing.kids', { count: keep }), date })}</p>
          <ChildrenToRemove keep={keep} gone={gone} busy={false} onToggle={onToggle} />
        </>
      )}
      <div className={styles.dialogActions}>
        <button type="button" className={styles.secondary} onClick={onBack}>
          {t('billing.kidsGone.back')}
        </button>
        <button type="button" className={styles.danger} disabled={!ready} onClick={onNext}>
          {all ? t('billing.kidsGone.confirmNone') : t('billing.kidsGone.confirmDown', { free: freeName })}
        </button>
      </div>
    </Dialog>
  );
}

/**
 * The very last question: «do you really want to delete …» with the very children who go,
 * and that on Family's last day everything of theirs is lost for good. Only its button sets Family to end; it spins
 * while the server answers.
 */
function SureToDelete({ names, date, error, working, onBack, onConfirm }: {
  names: string[];
  /** The day they are deleted: Family's last day. */
  date: string;
  error: string | null;
  working: boolean;
  onBack: () => void;
  onConfirm: () => void;
}) {
  const t = useT();
  return (
    <Dialog title={t('billing.kidsGone.sureTitle')} locked={working} onClose={onBack}>
      <p className={styles.dialogText}>{t('billing.kidsGone.sureText', { names: names.join(', '), date })}</p>
      {error && <p className={styles.error}>{error}</p>}
      <div className={styles.dialogActions}>
        <button type="button" className={styles.secondary} disabled={working} onClick={onBack}>
          {t('billing.kidsGone.back')}
        </button>
        <button type="button" className={styles.danger} disabled={working} onClick={onConfirm}>
          {working && <Spinner label={t('billing.cancel.working')} />}
          {t('billing.kidsGone.sureConfirm')}
        </button>
      </div>
    </Dialog>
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
    <div className={`${flowStyles.flowStep} ${flowStyles.offerStep}`}>
      <span className={flowStyles.offerBadge}>−{percent}%</span>
      <h3 className={flowStyles.flowTitle}>{t(period === 'year' ? 'billing.stay.titleYear' : 'billing.stay.titleMonth', { percent })}</h3>
      <p className={flowStyles.flowHint}>{t('billing.stay.text', { name: paid ? planName(paid, lang) : '' })}</p>
      {total && (
        <p className={flowStyles.offerPrice}>
          <s>{money(total.amount)}</s> <b>{money(Math.round(total.amount * (1 - percent / 100)))}</b>{' '}
          <small>{t(period === 'year' ? 'billing.stay.forYear' : 'billing.stay.forMonth')}</small>
        </p>
      )}
      {error && <p className={styles.error}>{error}</p>}
      <div className={flowStyles.offerActions}>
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
