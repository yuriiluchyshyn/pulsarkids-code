import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';
import { firstView, freePlan, paidPlan, planName, type Catalog, type View } from '@pulsar/plans';
import { ApiError, billingApi, type PlanState } from '@/core/account/api/client';
import { useAuthStore } from '@/core/account/auth/useAuthStore';
import { usePlan } from '@/core/account/billing/usePlan';
import { useGameStore } from '@/core/child/store/useGameStore';
import { useLang, useT } from '@/core/translator';
import { SpaceLoader } from '@/components/ui/SpaceLoader';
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
  return { region: plan.region ?? first.region, period: plan.period ?? first.period, children: plan.children ?? first.children };
}

/**
 * «Змінити план»: the plans in a window over the subscription's page (the owner,
 * 2026-11-24 — a window, not a page of its own). Up — Basic to Family, through the
 * paywall's payment (this window closes and the paywall opens at its payment);
 * Family's other period — after a confirmation; down — Family to Basic, on a second
 * step that says what the family will lose: the children beyond the one Basic has
 * room for (ticked here, deleted for good) and what Family gives that Basic does not.
 * Basic then begins when the paid period ends. Closed by ✕, Escape or a tap outside.
 */
export function ChangePlanDialog({ onClose }: { onClose: () => void }) {
  const t = useT();
  const token = useAuthStore((s) => s.token);
  const { state, catalog, load, setState, open } = usePlan();
  const [view, setView] = useState<View | null>(null);
  const [step, setStep] = useState<'plans' | 'basic'>('plans');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [askPeriod, setAskPeriod] = useState(false);

  useEffect(() => {
    if (token && !state) void load(token);
  }, [token, state, load]);

  useEffect(() => {
    if (catalog && state && !view) setView(viewOf(catalog, state));
  }, [catalog, state, view]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !busy) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [busy, onClose]);

  // A gift and a plan already on its way to Basic have nothing to change here; the paid mode off — nothing of paying.
  if (!token || (state && (!state.paidMode || state.access === 'gift' || state.plan?.cancelAtPeriodEnd))) return null;

  const words = (err: unknown) => (err instanceof ApiError && err.text) || t('billing.checkout.error');
  const run = async (work: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    try {
      await work();
      onClose();
    } catch (err) {
      setError(words(err));
    } finally {
      setBusy(false);
    }
  };

  const onFree = () => {
    if (state?.access === 'family') setStep('basic');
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

  return createPortal(
    <motion.div
      className={styles.overlay}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !busy) onClose();
      }}
    >
      <motion.div
        className={styles.sheet}
        role="dialog"
        aria-modal="true"
        aria-labelledby="change-plan-title"
        initial={{ opacity: 0, y: 30, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 300, damping: 28 }}
      >
        <div className={styles.head}>
          <h2 id="change-plan-title">{t('billing.change.title')}</h2>
          <button type="button" className={styles.close} disabled={busy} onClick={onClose} aria-label={t('billing.paywall.close')}>
            ✕
          </button>
        </div>
        <div className={styles.body}>
      {!state || !catalog || !view ? (
        <section className={pStyles.section}>
          <SpaceLoader size="small" label={t('billing.paywall.loading')} />
        </section>
      ) : step === 'basic' ? (
        <ToBasic catalog={catalog} state={state} busy={busy} error={error} onBack={() => setStep('plans')} onConfirm={(gone) => void run(async () => {
          if (gone.size) await removeChildren(token, gone);
          setState(await billingApi.change(token, { cancel: true }));
        })} />
      ) : (
        <section className={pStyles.section}>
          <p className={pStyles.hint}>{t('billing.change.hint')}</p>
          <PlanCards
            catalog={catalog}
            view={view}
            access={state.access}
            currentPeriod={state.plan?.period ?? null}
            busy={busy}
            onView={setView}
            onFree={onFree}
            onPaid={onPaid}
          />
          {error && <p className={styles.error}>{error}</p>}
        </section>
      )}

      {askPeriod && view && (
        <Dialog title={t('billing.change.title')} onClose={() => setAskPeriod(false)}>
          <p className={styles.dialogText}>{t('billing.section.confirmPeriod')}</p>
          <div className={styles.dialogActions}>
            <button type="button" className={styles.secondary} onClick={() => setAskPeriod(false)}>
              {t('billing.dialog.cancel')}
            </button>
            <button
              type="button"
              className={styles.primary}
              onClick={() => {
                setAskPeriod(false);
                void run(async () => setState(await billingApi.change(token, { period: view.period })));
              }}
            >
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

/**
 * The second page of going down to Basic: when it begins, which children stay
 * (with more than one, those to delete are ticked — Basic has room for one),
 * and what Family gives that Basic does not (the lines of «what is included»
 * Family has and Basic lacks, as Stripe's catalogue words them).
 */
function ToBasic({ catalog, state, busy, error, onBack, onConfirm }: {
  catalog: Catalog;
  state: PlanState;
  busy: boolean;
  error: string | null;
  onBack: () => void;
  onConfirm: (gone: Set<string>) => void;
}) {
  const t = useT();
  const lang = useLang();
  const profiles = useGameStore((s) => s.children.length);
  const [gone, setGone] = useState<Set<string>>(() => new Set());
  const free = freePlan(catalog);
  const paid = paidPlan(catalog);
  const freeName = free ? planName(free, lang) : '';
  const paidName = paid ? planName(paid, lang) : '';
  const keep = free?.facts.childrenIncluded ?? 1;
  const ready = profiles - gone.size <= keep;
  const ends = state.plan?.periodEnd ?? state.plan?.trialEnd;
  const date = ends ? new Intl.DateTimeFormat(lang, { dateStyle: 'long' }).format(new Date(ends)) : '';
  const freeLines = free?.features[lang] ?? free?.features.en ?? [];
  const lost = (paid?.features[lang] ?? paid?.features.en ?? []).filter((line) => !freeLines.includes(line));

  return (
    <>
      <section className={pStyles.section}>
        <h3 className={pStyles.sectionTitle}>{t('billing.change.downTitle', { name: freeName })}</h3>
        <p className={pStyles.hint}>{date ? t('billing.change.downWhen', { paid: paidName, name: freeName, date }) : t('billing.change.downNow', { name: freeName })}</p>
      </section>

      <section className={pStyles.section}>
        <h3 className={pStyles.sectionTitle}>{t('billing.change.kidsTitle')}</h3>
        {profiles > keep ? (
          <>
            <p className={pStyles.hint}>{t('billing.change.kidsMany', { kids: t('billing.kids', { count: profiles }), name: freeName, keep: t('billing.kids', { count: keep }) })}</p>
            <ChildrenToRemove keep={keep} gone={gone} busy={busy} onToggle={(id) => setGone((was) => toggled(was, id))} />
          </>
        ) : (
          <p className={pStyles.hint}>{t('billing.change.kidsOne', { name: freeName })}</p>
        )}
      </section>

      {lost.length > 0 && (
        <section className={pStyles.section}>
          <h3 className={pStyles.sectionTitle}>{t('billing.change.lostTitle')}</h3>
          <ul className={styles.lostList}>
            {lost.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
          <p className={pStyles.hint}>{t('billing.change.lostNote', { paid: paidName })}</p>
        </section>
      )}

      {error && <p className={styles.error}>{error}</p>}
      <div className={styles.dialogActions}>
        <button type="button" className={styles.secondary} disabled={busy} onClick={onBack}>
          {t('billing.add.back')}
        </button>
        <button type="button" className={styles.danger} disabled={!ready || busy} onClick={() => onConfirm(gone)}>
          {busy ? t('billing.trim.working') : t('billing.manage.downgradeYes', { name: freeName })}
        </button>
      </div>
    </>
  );
}
