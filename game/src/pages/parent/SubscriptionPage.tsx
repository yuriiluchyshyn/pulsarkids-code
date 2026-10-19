import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { formatPrice, freePlan, MAX_CHILDREN, paidPlan, planName } from '@pulsar/plans';
import { usePageMeta } from '@/core/app/seo/usePageMeta';
import { ApiError, billingApi, type BillingCard, type BillingDetails } from '@/core/account/api/client';
import { useAuthStore } from '@/core/account/auth/useAuthStore';
import { usePlan } from '@/core/account/billing/usePlan';
import { useGameStore } from '@/core/child/store/useGameStore';
import { useLang, useT } from '@/core/translator';
import { SubPageHeader } from '@/components/layout/SubPageHeader';
import { AddCardDialog } from '@/components/paywall/AddCardDialog';
import { AddChildrenDialog } from '@/components/paywall/AddChildrenDialog';
import { Dialog } from '@/components/paywall/Dialog';
import { PaywallGate } from '@/components/paywall/PaywallGate';
import { OverLimitNotice } from '@/components/paywall/OverLimitNotice';
import { RemoveChildDialog } from '@/components/paywall/RemoveChildDialog';
import { SpaceLoader } from '@/components/ui/SpaceLoader';
import pStyles from '@/components/parent/Parent.module.css';
import styles from '@/components/paywall/Paywall.module.css';

interface Question {
  text: string;
  yes: string;
  danger?: boolean;
  run: () => Promise<void>;
}

/**
 * «Керувати підпискою»: the subscription on a page of its own, in the cabinet's
 * look — the children in the plan (add one, remove one), the plan (one button:
 * «Змінити план» opens the plans, `ChangePlanPage`), the cards it is paid with
 * (add one; with more than one, choose the main one or remove one), and the
 * invoices. Money is Stripe's; what is asked here is asked in the cabinet's
 * own windows.
 */
export function SubscriptionPage() {
  const t = useT();
  const lang = useLang();
  usePageMeta({ title: t('billing.manage.title') });
  const token = useAuthStore((s) => s.token);
  const navigate = useNavigate();
  const { state, catalog, load, setState } = usePlan();
  const profiles = useGameStore((s) => s.children.length);
  const [details, setDetails] = useState<BillingDetails | null>(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  const [adding, setAdding] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [addingCard, setAddingCard] = useState(false);
  const [asked, setAsked] = useState<Question | null>(null);

  useEffect(() => {
    if (token && !state) void load(token);
  }, [token, state, load]);

  // The card and the invoices are Stripe's; if they cannot be read the rest of the page still works.
  const paidMode = state?.paidMode;
  const kept = state?.plan?.children;
  useEffect(() => {
    if (!token || !paidMode) return;
    billingApi.details(token).then(setDetails).catch(() => setDetails({ card: null, cards: [], invoices: [] }));
  }, [token, paidMode, kept]);

  if (state && !state.paidMode) return <Navigate to="/parent" replace />;
  if (!token || !state) return null;

  const paid = catalog ? paidPlan(catalog) : undefined;
  const free = catalog ? freePlan(catalog) : undefined;
  const paidName = paid ? planName(paid, lang) : '';
  const freeName = free ? planName(free, lang) : '';
  const date = (iso: string | null | undefined) => (iso ? new Intl.DateTimeFormat(lang, { dateStyle: 'long' }).format(new Date(iso)) : '');
  const plan = state.plan;
  const kids = (count: number) => t('billing.kids', { count });
  const money = (minor: number, currency: string) => formatPrice(minor, currency.toUpperCase(), lang);

  const act = async (work: () => Promise<void>) => {
    setBusy(true);
    setNote(null);
    try {
      await work();
      setNote({ ok: true, text: t('billing.section.saved') });
    } catch (err) {
      setNote({ ok: false, text: (err instanceof ApiError && err.text) || t('billing.checkout.error') });
    } finally {
      setBusy(false);
    }
  };
  const change = (body: { cancel: boolean }) => act(async () => setState(await billingApi.change(token, body)));
  const cards = details?.cards ?? [];
  const makeDefault = (card: BillingCard) => act(async () => setDetails(await billingApi.defaultCard(token, card.id)));
  const askRemove = (card: BillingCard) =>
    setAsked({
      text: t(card.isDefault ? 'billing.card.removeDefault' : 'billing.card.remove', { card: cardName(card) }),
      yes: t('billing.card.removeYes'),
      danger: true,
      run: () => act(async () => setDetails(await billingApi.removeCard(token, card.id))),
    });

  const now = planNow();
  /** What the card at the top shows: its look, the plan's name, its state and the facts that matter for it. */
  function planNow(): { tone: string; icon: string; name: string; status: 'active' | 'trial' | 'pastDue' | 'cancelled' | 'gift' | 'free' | 'none'; facts: [string, string][] } {
    if (state!.access === 'gift') {
      const gift = state!.gift;
      const facts: [string, string][] = [];
      if (gift?.children) facts.push([t('billing.now.kids'), kids(gift.children)]);
      if (gift?.until) facts.push([t('billing.now.giftEnds'), date(gift.until)]);
      if (gift?.code) facts.push([t('billing.now.code'), gift.code]);
      return { tone: 'gift', icon: '🎁', name: paidName, status: 'gift', facts };
    }
    if (state!.access === 'family' && plan) {
      const facts: [string, string][] = [];
      if (plan.children) facts.push([t('billing.now.kids'), kids(plan.children)]);
      if (plan.period) facts.push([t('billing.now.period'), t(plan.period === 'year' ? 'billing.paywall.yearly' : 'billing.paywall.monthly')]);
      if (plan.cancelAtPeriodEnd) {
        if (plan.periodEnd) facts.push([t('billing.now.ends'), date(plan.periodEnd)]);
        return { tone: 'warn', icon: '⏳', name: paidName, status: 'cancelled', facts };
      }
      if (plan.status === 'trialing' && plan.trialEnd) facts.push([t('billing.now.trialEnd'), date(plan.trialEnd)]);
      else if (plan.periodEnd) facts.push([t('billing.now.next'), date(plan.periodEnd)]);
      if (plan.status === 'past_due') return { tone: 'warn', icon: '⚠️', name: paidName, status: 'pastDue', facts };
      return { tone: 'paid', icon: '🚀', name: paidName, status: plan.status === 'trialing' ? 'trial' : 'active', facts };
    }
    if (state!.access === 'free') {
      const facts: [string, string][] = [[t('billing.now.kids'), kids(1)]];
      if (free?.facts.dailyMinutes) facts.push([t('billing.now.perDay'), t('parent.time.minutes', { n: free.facts.dailyMinutes })]);
      return { tone: 'free', icon: '🌱', name: freeName, status: 'free', facts };
    }
    return { tone: 'none', icon: '🪐', name: t('billing.section.none'), status: 'none', facts: [] };
  }

  return (
    <div className="page stack">
      <SubPageHeader title={t('billing.manage.title')} icon="💳" backTo="/parent" />

      {/* More children than the plan has room for: the children's accounts are paused until this is settled. */}
      <OverLimitNotice />

      {/* ---- What the account has: the plan as a card of its own — name, state, and its facts in a row ---- */}
      <section className={`${pStyles.section} ${styles.planNow}`} data-tone={now.tone}>
        <div className={styles.planNowHead}>
          <span className={styles.planNowIcon} aria-hidden>
            {now.icon}
          </span>
          <div className={styles.planNowTitle}>
            <span className={styles.planNowLabel}>{t('billing.manage.current')}</span>
            <h3>{now.name}</h3>
          </div>
          <span className={styles.planNowStatus}>{t(`billing.now.status.${now.status}` as const)}</span>
        </div>
        {now.facts.length > 0 && (
          <dl className={styles.planFacts}>
            {now.facts.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        )}
        {state.access === 'none' && (
          <>
            <p className={pStyles.hint}>{t('billing.now.noneText')}</p>
            <div className={pStyles.chipRow}>
              <button type="button" className={styles.primary} onClick={() => navigate('/parent/subscription/plan')}>
                {t('billing.now.choose')}
              </button>
            </div>
          </>
        )}
        {state.access === 'gift' && <p className={styles.planNowNote}>{t('billing.now.noBilling')}</p>}
        {plan?.status === 'past_due' && <p className={styles.warn}>{t('billing.section.pastDue', { name: paidName })}</p>}
        {state.access === 'family' && plan?.cancelAtPeriodEnd && <p className={styles.warn}>{t('billing.section.cancelled', { date: date(plan.periodEnd) })}</p>}
        {note && <p className={note.ok ? pStyles.hint : styles.error}>{note.text}</p>}
      </section>

      {/* ---- Children: add one, remove one ---- */}
      {state.access === 'family' && plan && !plan.cancelAtPeriodEnd && (
        <section className={pStyles.section}>
          <h3 className={pStyles.sectionTitle}>{t('billing.manage.kidsTitle')}</h3>
          <p className={pStyles.hint}>{t('billing.manage.kidsLine', { places: kids(plan.children ?? profiles), profiles })}</p>
          <div className={pStyles.chipRow}>
            {(plan.children ?? 0) < MAX_CHILDREN && (
              <button type="button" className={styles.primary} disabled={busy} onClick={() => setAdding(true)}>
                <span className="emoji" aria-hidden>➕</span> {t('billing.section.addChild')}
              </button>
            )}
            <button type="button" className={styles.secondary} disabled={busy} onClick={() => setRemoving(true)}>
              <span className="emoji" aria-hidden>➖</span> {t('billing.manage.removeChild')}
            </button>
          </div>
        </section>
      )}

      {/* ---- The plan: one way in — the plans, where it goes up, down or changes its period ---- */}
      <section className={pStyles.section}>
        <h3 className={pStyles.sectionTitle}>{t('billing.manage.planTitle')}</h3>
        {state.access === 'gift' ? (
          <p className={pStyles.hint}>{t('billing.manage.giftNote')}</p>
        ) : plan?.cancelAtPeriodEnd ? (
          <div className={pStyles.chipRow}>
            <button type="button" className={styles.primary} disabled={busy} onClick={() => void change({ cancel: false })}>
              {t('billing.section.resume')}
            </button>
          </div>
        ) : (
          <div className={pStyles.chipRow}>
            <button type="button" className={styles.primary} disabled={busy} onClick={() => navigate('/parent/subscription/plan')}>
              {t('billing.manage.changePlan')}
            </button>
          </div>
        )}
      </section>

      {/* ---- The cards: the main one first; with more than one, choose the main one or remove one ---- */}
      {state.access === 'family' && (
        <section className={pStyles.section}>
          <h3 className={pStyles.sectionTitle}>{t('billing.manage.cardTitle')}</h3>
          {details === null ? (
            <SpaceLoader size="small" label={t('billing.manage.loading')} />
          ) : cards.length === 0 ? (
            <p className={pStyles.hint}>{t('billing.manage.noCard')}</p>
          ) : (
            <ul className={styles.cardList}>
              {cards.map((card) => (
                <li key={card.id} className={card.isDefault ? `${styles.cardItem} ${styles.cardItemMain}` : styles.cardItem}>
                  <span className={styles.cardBrand} aria-hidden>
                    {card.brand.toUpperCase()}
                  </span>
                  <span className={styles.cardInfo}>
                    <b>{cardName(card)}</b>
                    <small>{t('billing.card.expires', { date: `${String(card.expMonth).padStart(2, '0')}/${String(card.expYear).slice(-2)}` })}</small>
                  </span>
                  {card.isDefault && <span className={styles.cardMainTag}>{t('billing.card.main')}</span>}
                  {cards.length > 1 && (
                    <span className={styles.cardActions}>
                      {!card.isDefault && (
                        <button type="button" className={styles.linkButton} disabled={busy} onClick={() => void makeDefault(card)}>
                          {t('billing.card.makeMain')}
                        </button>
                      )}
                      <button type="button" className={`${styles.linkButton} ${styles.linkDanger}`} disabled={busy} onClick={() => askRemove(card)}>
                        {t('billing.card.removeButton')}
                      </button>
                    </span>
                  )}
                </li>
              ))}
            </ul>
          )}
          <div className={pStyles.chipRow}>
            <button type="button" className={styles.secondary} disabled={busy || details === null} onClick={() => setAddingCard(true)}>
              <span aria-hidden>＋</span> {t('billing.card.add')}
            </button>
          </div>
        </section>
      )}

      {/* ---- Invoices ---- */}
      {details && details.invoices.length > 0 && (
        <section className={pStyles.section}>
          <h3 className={pStyles.sectionTitle}>{t('billing.manage.invoicesTitle')}</h3>
          <ul className={styles.invoiceList}>
            {details.invoices.map((invoice) => (
              <li key={invoice.id}>
                <span className={styles.invoiceMain}>
                  <b>{invoice.number ?? '—'}</b>
                  <small>{date(invoice.created)}</small>
                </span>
                <span className={styles.invoiceSum}>{money(invoice.amount, invoice.currency)}</span>
                <span className={styles.invoiceStatus} data-status={invoice.status}>
                  {invoice.status === 'paid'
                    ? t('billing.invoice.paid')
                    : invoice.status === 'void'
                      ? t('billing.invoice.void')
                      : invoice.status === 'uncollectible'
                        ? t('billing.invoice.uncollectible')
                        : t('billing.invoice.open')}
                </span>
                <span className={styles.invoiceLinks}>
                  {invoice.hostedUrl && (
                    <a href={invoice.hostedUrl} target="_blank" rel="noreferrer">
                      {t('billing.invoice.view')}
                    </a>
                  )}
                  {invoice.pdfUrl && (
                    <a href={invoice.pdfUrl} target="_blank" rel="noreferrer">
                      PDF
                    </a>
                  )}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {adding && plan && (
        <AddChildrenDialog
          token={token}
          current={plan.children ?? 1}
          period={plan.period ?? 'year'}
          region={plan.region}
          catalog={catalog}
          onClose={() => setAdding(false)}
          onDone={(next) => setState(next)}
        />
      )}
      {removing && plan && <RemoveChildDialog plan={plan} catalog={catalog} onClose={() => setRemoving(false)} onDone={(next) => setState(next)} />}
      {addingCard && (
        <AddCardDialog
          token={token}
          first={cards.length === 0}
          onClose={() => setAddingCard(false)}
          onDone={(next) => {
            setDetails(next);
            setNote({ ok: true, text: t('billing.card.added') });
          }}
        />
      )}
      {asked && (
        <Dialog title={t('billing.manage.title')} onClose={() => setAsked(null)}>
          <p className={asked.danger ? styles.warn : styles.dialogText}>{asked.text}</p>
          <div className={styles.dialogActions}>
            <button type="button" className={styles.secondary} onClick={() => setAsked(null)}>
              {t('billing.dialog.cancel')}
            </button>
            <button
              type="button"
              className={asked.danger ? styles.danger : styles.primary}
              onClick={() => {
                const { run } = asked;
                setAsked(null);
                void run();
              }}
            >
              {asked.yes}
            </button>
          </div>
        </Dialog>
      )}

      {/* The paywall, for whatever asks for it on this page (a link's offer). */}
      <PaywallGate />
    </div>
  );
}

/** «Visa •••• 4242» — a card as the parent knows it, never its number. */
function cardName(card: BillingCard): string {
  return `${card.brand.charAt(0).toUpperCase()}${card.brand.slice(1)} •••• ${card.last4}`;
}
