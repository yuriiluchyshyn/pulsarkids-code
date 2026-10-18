import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { firstView, freePlan, paidPlan, planName, type Catalog, type View } from '@pulsar/plans';
import { usePageMeta } from '@/core/app/seo/usePageMeta';
import { ApiError, billingApi, type PlanState } from '@/core/account/api/client';
import { useAuthStore } from '@/core/account/auth/useAuthStore';
import { usePlan } from '@/core/account/billing/usePlan';
import { useGameStore } from '@/core/child/store/useGameStore';
import { useLang, useT } from '@/core/translator';
import { SubPageHeader } from '@/components/layout/SubPageHeader';
import { SpaceLoader } from '@/components/ui/SpaceLoader';
import { Dialog } from '@/components/paywall/Dialog';
import { PaywallGate } from '@/components/paywall/PaywallGate';
import { PlanCards } from '@/components/paywall/PlanCards';
import { ChildrenToRemove, removeChildren, toggled } from '@/components/paywall/TrimChildrenDialog';
import pStyles from '@/components/parent/Parent.module.css';
import styles from '@/components/paywall/Paywall.module.css';

const SUBSCRIPTION = '/parent/subscription';

/** The plans as the account has them now: Family's own period, region and children. */
function viewOf(catalog: Catalog, state: PlanState, lang: string): View | null {
  const first = firstView(catalog, lang);
  const plan = state.plan;
  if (!first || state.access !== 'family' || !plan) return first;
  return { region: plan.region ?? first.region, period: plan.period ?? first.period, children: plan.children ?? first.children };
}

/**
 * «Змінити план»: the plans on a page of their own, reached from the
 * subscription's page. Up — Basic to Family, through the paywall's payment;
 * Family's other period — after a confirmation; down — Family to Basic, on a
 * second page that says what the family will lose: the children beyond the one
 * Basic has room for (ticked here, deleted for good) and what Family gives
 * that Basic does not. Basic then begins when the paid period ends.
 */
export function ChangePlanPage() {
  const t = useT();
  const lang = useLang();
  const navigate = useNavigate();
  usePageMeta({ title: t('billing.change.title') });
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
    if (catalog && state && !view) setView(viewOf(catalog, state, lang));
  }, [catalog, state, view, lang]);

  if (state && !state.paidMode) return <Navigate to="/parent" replace />;
  // A gift and a plan already on its way to Basic have nothing to change here.
  if (state && (state.access === 'gift' || state.plan?.cancelAtPeriodEnd)) return <Navigate to={SUBSCRIPTION} replace />;
  if (!token) return null;

  const words = (err: unknown) => (err instanceof ApiError && err.text) || t('billing.checkout.error');
  const run = async (work: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    try {
      await work();
      navigate(SUBSCRIPTION);
    } catch (err) {
      setError(words(err));
      setBusy(false);
    }
  };

  const onFree = () => {
    if (state?.access === 'family') {
      setStep('basic');
      window.scrollTo({ top: 0 });
    } else void run(async () => setState(await billingApi.chooseFree(token)));
  };
  const onPaid = () => {
    if (!view) return;
    if (state?.access === 'family') setAskPeriod(true);
    else open({ reason: 'upgrade', step: 'checkout', view });
  };

  return (
    <div className="page stack">
      <SubPageHeader title={t('billing.change.title')} icon="🔄" backTo={SUBSCRIPTION} onBack={step === 'basic' ? () => setStep('plans') : undefined} />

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
            mustChoose={false}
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

      {/* The payment of Family opens here, over the plans. */}
      <PaywallGate />
    </div>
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
