import { useEffect, useState, type HTMLAttributes } from 'react';
import { Navigate, useSearchParams } from 'react-router-dom';
import { childrenIncluded, formatPrice, freePlan, MAX_CHILDREN, paidPlan, planName, totalOf } from '@pulsar/plans';
import { usePageMeta } from '@/core/app/seo/usePageMeta';
import { ApiError, billingApi, type BillingAddress, type BillingCard, type BillingDetails } from '@/core/account/api/client';
import { saveState } from '@/core/account/sync/saveState';
import { useAuthStore } from '@/core/account/auth/useAuthStore';
import { planNameOf, usePlan } from '@/core/account/billing/usePlan';
import { paidTierOf } from '@/components/paywall/planView';
import { useGameStore, type ChildState } from '@/core/child/store/useGameStore';
import { blocking } from '@/core/app/busy';
import { useLang, useT } from '@/core/translator';
import { SubPageHeader } from '@/components/layout/SubPageHeader';
import { AddCardDialog } from '@/components/paywall/AddCardDialog';
import { AddressDialog } from '@/components/paywall/AddressDialog';
import { AddChildrenDialog } from '@/components/paywall/AddChildrenDialog';
import { Dialog } from '@/components/paywall/Dialog';
import { PaywallGate } from '@/components/paywall/PaywallGate';
import { RemoveChildDialog } from '@/components/paywall/RemoveChildDialog';
import { OverLimitNotice } from '@/components/paywall/OverLimitNotice';
import { PlanBadge, type PlanTone } from '@/components/paywall/PlanBadge';
import { factLines } from '@/components/paywall/factLines';
import { PlanNotices, paymentNotices, type PlanNotice } from '@/components/paywall/planNotices';
import { endingNote, endOf, movingNote } from '@/components/paywall/endingNote';
import { FeatureIcon } from '@/components/ui/FeatureIcon';
import { SpaceLoader } from '@/components/ui/SpaceLoader';
import { Spinner } from '@/components/ui/Spinner';
import { ChildManager } from '@/components/parent/ChildManager';
import pStyles from '@/components/parent/Parent.module.css';
import { GenderIcon } from '@/components/ui/GenderIcon';
import { CabinetButton } from '@/components/ui/CabinetButton';
import styles from '@/components/paywall/Paywall.module.css';
import subStyles from '@/components/paywall/Subscription.module.css';

/**
 * «Керувати підпискою»: the subscription on a page of its own, in the cabinet's look.
 *
 * - The plan card at the top: its drawn badge (`PlanBadge`), its name, its state, and right under the name every
 *   message about it (a trial, an unpaid renewal, a plan that ends, what was just changed); its facts in a row —
 *   children, period, price, the next charge; and its ONE action in the card's corner: «Змінити план» (the plans in a
 *   window, `ChangePlanDialog`), or «Відновити підписку» for a plan set to end. No «what is included» list here.
 * - The children of the plan as seats — a profile in each taken one, the free ones dashed —, add a seat or remove one;
 *   a free seat opens the new child's form, a taken one asks to delete that child's profile.
 * - The cards — on Basic too (blurred and out of reach there and on a plan set to end, 2026-11-27): going down keeps them. On
 *   Family the main one comes first and is never removable; on Basic every card may go.
 * - The billing address (Stripe's, on the customer and its cards), seen and changed here.
 * - The invoices — always shown, empty until the first charge —, and at the very bottom «Скасувати підписку».
 *
 * Every wait for the server veils the window (`core/app/busy.ts`). Money is Stripe's.
 */
export function SubscriptionPage() {
  const t = useT();
  const lang = useLang();
  usePageMeta({ title: t('billing.manage.title') });
  const token = useAuthStore((s) => s.token);
  // «Змінити план» is the one paywall over this page; `?change=1` (the old address `/parent/subscription/plan`) opens it.
  const [search, setSearch] = useSearchParams();
  const { state, catalog, load, setState, open, setGiveUp } = usePlan();
  const changePlan = () => open({ reason: paidTierOf(state?.access) ? 'change' : 'upgrade', step: 'plans', view: null });
  useEffect(() => {
    if (search.get('change') !== '1' || !state) return;
    setSearch({}, { replace: true });
    if (state.paidMode && state.access !== 'max' && !state.plan?.cancelAtPeriodEnd && !state.plan?.change) changePlan();
  }, [search, state]);
  const children = useGameStore((s) => s.children);
  const profiles = children.length;
  const [details, setDetails] = useState<BillingDetails | null>(null);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  const [adding, setAdding] = useState(false);
  const [addingCard, setAddingCard] = useState(false);
  const [resuming, setResuming] = useState(false);
  const [cardToRemove, setCardToRemove] = useState<BillingCard | null>(null);
  const [editingAddress, setEditingAddress] = useState(false);
  /** A free seat was tapped: each new value opens the new child's form (`ChildManager formOnly`). */
  const [fillSeat, setFillSeat] = useState(0);
  const [childToRemove, setChildToRemove] = useState<ChildState | null>(null);
  const [removingChild, setRemovingChild] = useState(false);
  /** A free seat's ✕: that place leaves the plan (`RemoveChildDialog`). */
  const [removingPlace, setRemovingPlace] = useState(false);
  const removeChildProfile = useGameStore((s) => s.removeChild);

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
  const ownName = planNameOf(state, lang);
  const date = (iso: string | null | undefined) => (iso ? new Intl.DateTimeFormat(lang, { dateStyle: 'long' }).format(new Date(iso)) : '');
  const plan = state.plan;
  const tier = paidTierOf(state.access);
  /** A plan paid for: Basic or Family. */
  const family = tier !== null && plan !== null;
  const ending = family && plan.cancelAtPeriodEnd;
  /** A lower plan begins when this period ends (`MoveDownDialog`). */
  const moving = family && plan.change ? plan.change : null;
  const movingPlan = moving && catalog ? paidPlan(catalog, moving.tier) : undefined;
  const movingName = movingPlan ? planName(movingPlan, lang) : '';
  /** A renewal was not paid: Stripe tries again, and a new card pays it now. */
  const overdue = plan?.status === 'past_due' || plan?.status === 'unpaid';
  const kids = (count: number) => t('billing.kids', { count });
  const money = (minor: number, currency: string) => formatPrice(minor, currency.toUpperCase(), lang);
  const per = (period: string | null | undefined) => t(period === 'year' ? 'billing.paywall.perYear' : 'billing.paywall.perMonth');
  /** «49,99 $ / рік»: the price and its period on one line. */
  const slash = (period: string | null | undefined) => t(period === 'year' ? 'billing.paywall.slashYear' : 'billing.paywall.slashMonth');

  /** A change the server answered: said under the plan's name. */
  const act = async (work: () => Promise<void>, done?: string) => {
    setNote(null);
    try {
      await work();
      setNote({ ok: true, text: done ?? t('billing.section.saved') });
    } catch (err) {
      setNote({ ok: false, text: (err instanceof ApiError && err.text) || t('billing.checkout.error') });
    }
  };
  const cards = details?.cards ?? [];
  const mainCard = cards.find((card) => card.isDefault);
  /** The cards and the address are the account's while it has a plan of Stripe's (Family or Basic); a gift pays nothing. */
  const billed = family || state.access === 'free';
  /** On Family a card pays the subscription, so the main one stays; on Basic every card may go. */
  const keepsMain = family;
  /**
   * Cards, address and invoices matter only while a paid plan runs: on Basic and on a plan set to end they stay in view,
   * blurred and out of reach, so the parent sees what is kept.
   */
  const asleep = state.access === 'free' || Boolean(ending);
  const sleepy = (cls: string) => (asleep ? `${cls} ${subStyles.asleep}` : cls);
  // `inert` keeps the keyboard out too; React 18's types do not know it yet, the DOM does.
  const sleepAttrs = (asleep ? { 'aria-disabled': true, inert: '' } : {}) as unknown as HTMLAttributes<HTMLElement>;

  /** A taken seat: that child's profile is deleted for good (the seat stays free); its button spins meanwhile. */
  const deleteChild = async (child: ChildState) => {
    setRemovingChild(true);
    setNote(null);
    // What the store had, to put back if the server refuses: the page must not show a child gone that is still there.
    const { children: hadChildren, activeChildId: hadActive } = useGameStore.getState();
    try {
      await blocking(async () => {
        removeChildProfile(child.id);
        await saveState(token);
      });
      setNote({ ok: true, text: t('billing.seats.removed', { name: child.profile.name }) });
    } catch (err) {
      useGameStore.setState({ children: hadChildren, activeChildId: hadActive });
      setNote({ ok: false, text: (err instanceof ApiError && err.text) || t('billing.checkout.error') });
    } finally {
      setRemovingChild(false);
      setChildToRemove(null);
    }
  };
  const makeDefault = (card: BillingCard) => act(async () => setDetails(await billingApi.defaultCard(token, card.id)), t('billing.card.madeMain', { card: cardName(card) }));

  // ---- the plan card ----
  const price = family && catalog && plan.region && plan.period ? totalOf(catalog, { region: plan.region, period: plan.period, children: plan.children ?? 1, plan: tier ?? undefined }) : null;
  const now = planNow();
  function planNow(): { tone: PlanTone; name: string; status: 'active' | 'trial' | 'pastDue' | 'cancelled' | 'max' | 'free' | 'none'; facts: [string, string][] } {
    if (state!.access === 'max') return { tone: 'max', name: ownName, status: 'max', facts: [[t('billing.now.kids'), t('billing.now.anyKids')]] };
    if (family) {
      // The plan's own settings only; what changes with time (trial, payments, discounts, the end) is in the notices.
      const facts: [string, string][] = [];
      if (plan.children) facts.push([t('billing.now.kids'), kids(plan.children)]);
      if (price) facts.push([t('billing.now.price'), factLines(`${money(price.amount, price.currency)} ${slash(plan.period)}`)]);
      const extra = catalog && plan.children ? Math.max(0, plan.children - childrenIncluded(catalog, tier ?? undefined)) : 0;
      if (extra > 0 && price?.extra) facts.push([t('billing.now.extraKids'), factLines(`${extra} × ${money(price.extra.amount, price.extra.currency)} ${slash(plan.period)}`)]);
      // Set to end with its period: red, «Очікує скасування».
      if (plan.cancelAtPeriodEnd) return { tone: 'alert', name: ownName, status: 'cancelled', facts };
      if (overdue) return { tone: 'alert', name: ownName, status: 'pastDue', facts };
      return { tone: 'paid', name: ownName, status: plan.status === 'trialing' && !plan.giftUntil ? 'trial' : 'active', facts };
    }
    if (state!.access === 'free') {
      const facts: [string, string][] = [[t('billing.now.kids'), kids(1)]];
      if (free?.facts.dailyMinutes) facts.push([t('billing.now.perDay'), t('parent.time.minutes', { n: free.facts.dailyMinutes })]);
      return { tone: 'free', name: ownName || freeName, status: 'free', facts };
    }
    return { tone: 'none', name: t('billing.section.none'), status: 'none', facts: [] };
  }

  const notices: PlanNotice[] = [];
  if (note) notices.push({ kind: note.ok ? 'ok' : 'alert', text: note.text, live: true });
  if (family && overdue) {
    notices.push({
      kind: 'alert',
      text: (
        <>
          {t('billing.section.pastDue', { name: ownName })}{' '}
          <button type="button" className={styles.linkButton} disabled={details === null} onClick={() => setAddingCard(true)}>
            {t('billing.card.update')}
          </button>
        </>
      ),
    });
  }
  if (family && ending) {
    notices.push({ kind: 'alert', text: endingNote(t, plan, { paidName: ownName, freeName, date: date(endOf(plan)), nameOf: (id) => children.find((c) => c.id === id)?.profile.name ?? null }) });
  } else if (moving) {
    notices.push({ kind: 'price', text: movingNote(t, moving, { paidName: ownName, nextName: movingName, date: date(moving.at), nameOf: (id) => children.find((c) => c.id === id)?.profile.name ?? null }) });
  } else if (family && !overdue) {
    notices.push(...paymentNotices(t, plan, lang));
  }

  /** The card's one action, in its corner: change the plan, or keep one that is set to end. A gift has none. */
  const planAction =
    state.access === 'max' ? null : ending ? (
      <button type="button" className={styles.primary} onClick={() => setResuming(true)}>
        {t('billing.section.resume')}
      </button>
    ) : moving ? (
      <button type="button" className={styles.primary} onClick={() => setResuming(true)}>
        {t('billing.cancel.keep', { name: ownName })}
      </button>
    ) : (
      <button type="button" className={styles.primary} onClick={changePlan}>
        {state.access === 'none' ? t('billing.now.choose') : t('billing.manage.changePlan')}
      </button>
    );

  // ---- the children's seats ----
  const places = plan?.children ?? profiles;
  const included = catalog ? childrenIncluded(catalog, tier ?? undefined) : 1;
  const extraPrice = family && price?.extra ? `${money(price.extra.amount, price.extra.currency)} ${per(plan.period)}` : null;

  return (
    <div className="page stack">
      <SubPageHeader title={t('billing.manage.title')} icon={<FeatureIcon id="card" />} backTo="/parent" />

      {/* More children than the plan has room for: the children's accounts are paused until this is settled. */}
      <OverLimitNotice />

      {/* ---- The plan: its badge, its name and every message about it right under the name; its facts; its action ---- */}
      <section className={`${pStyles.section} ${styles.planNow}`} data-tone={now.tone}>
        <div className={styles.planNowHead}>
          <PlanBadge tone={now.tone} className={styles.planNowIcon} />
          <div className={styles.planNowTitle}>
            <span className={styles.planNowLabel}>{t('billing.manage.current')}</span>
            <h3>
              {now.name} <span className={styles.planNowStatus}>{t(`billing.now.status.${now.status}` as const)}</span>
            </h3>
          </div>
          {planAction && <div className={styles.planNowAction}>{planAction}</div>}
        </div>

        {state.access === 'none' && <p className={`${styles.planNowNote} ${styles.planNowLead}`}>{t('billing.now.noneText')}</p>}
        {state.access === 'max' && <p className={`${styles.planNowNote} ${styles.planNowLead}`}>{t('billing.now.noBilling')}</p>}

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

        {/* What lies ahead and what just happened — a list under the plan's facts, coloured by kind. */}
        <PlanNotices notices={notices} />
      </section>

      {/* ---- The children of the plan, as seats: a profile in each taken one, the free ones dashed ---- */}
      {tier === 'family' && plan !== null && !ending && !moving && (
        <section className={pStyles.section}>
          <div className={subStyles.sectionHead}>
            <h3 className={pStyles.sectionTitle}>
              <FeatureIcon id="children" className={subStyles.sectionIcon} /> {t('billing.manage.kidsTitle')}
            </h3>
            <span className={subStyles.seatCount}>{t('billing.seats.count', { taken: Math.min(profiles, places), places: kids(places) })}</span>
          </div>
          <ul className={subStyles.seats}>
            {Array.from({ length: places }, (_, i) => {
              const child = children[i];
              // A seat is a button: a free one opens the new child's form, a taken one asks to delete the child.
              return child ? (
                <li key={child.id}>
                  <button type="button" className={subStyles.seat} aria-label={t('billing.seats.removeChild', { name: child.profile.name })} title={t('billing.seats.removeChild', { name: child.profile.name })} onClick={() => setChildToRemove(child)}>
                    <GenderIcon gender={child.profile.gender} className={styles.childFace} />
                    <b>{child.profile.name}</b>
                    <span className={subStyles.seatRemove} aria-hidden>
                      ✕
                    </span>
                  </button>
                </li>
              ) : (
                <li key={`free-${i}`} className={subStyles.seatSlot}>
                  <button type="button" className={`${subStyles.seat} ${subStyles.seatFree}`} aria-label={t('billing.seats.fill')} title={t('billing.seats.fill')} onClick={() => setFillSeat((n) => n + 1)}>
                    <span aria-hidden>＋</span>
                    <span>{t('billing.seats.free')}</span>
                  </button>
                  {/* A place beyond the package's own can be given up. */}
                  {places > included && (
                    <button type="button" className={subStyles.seatDrop} aria-label={t('billing.seats.remove')} title={t('billing.seats.remove')} onClick={() => setRemovingPlace(true)}>
                      ✕
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
          {extraPrice && <p className={pStyles.hint}>{t('billing.seats.extra', { price: extraPrice })}</p>}
          {/* A taken seat is removed by tapping it; a free one beyond the package by its ✕. */}
          {(plan.children ?? 0) < MAX_CHILDREN && (
            <div className={pStyles.actions}>
              <CabinetButton icon="plus" onClick={() => setAdding(true)}>
                {t('billing.seats.add')}
              </CabinetButton>
            </div>
          )}
        </section>
      )}

      {/* ---- The cards: the main one first, never removable on Family; another can be made the main one or removed ---- */}
      {billed && (
        <section className={sleepy(pStyles.section)} {...sleepAttrs}>
          <h3 className={pStyles.sectionTitle}>{t('billing.manage.cardTitle')}</h3>
          {details === null ? (
            <SpaceLoader size="small" label={t('billing.manage.loading')} />
          ) : cards.length === 0 ? (
            <p className={pStyles.hint}>{t('billing.manage.noCard')}</p>
          ) : (
            <ul className={subStyles.cardList}>
              {cards.map((card) => (
                <li key={card.id} className={card.isDefault ? `${subStyles.cardItem} ${subStyles.cardItemMain}` : subStyles.cardItem}>
                  <span className={subStyles.cardBrand} aria-hidden>
                    {card.brand.toUpperCase()}
                  </span>
                  <span className={subStyles.cardInfo}>
                    <b>{cardName(card)}</b>
                    <small>{t('billing.card.expires', { date: expiry(card) })}</small>
                  </span>
                  {card.isDefault && <span className={subStyles.cardMainTag}>{t('billing.card.main')}</span>}
                  {/* On Family the main card pays the subscription: it is never removed here — another is made the main one
                      first. On Basic nothing is paid, so any card may go, the last one too. */}
                  {(!card.isDefault || !keepsMain) && (
                    <span className={subStyles.cardActions}>
                      {!card.isDefault && (
                        <button type="button" className={styles.linkButton} onClick={() => void makeDefault(card)}>
                          {t('billing.card.makeMain')}
                        </button>
                      )}
                      <button type="button" className={`${styles.linkButton} ${styles.linkDanger}`} onClick={() => setCardToRemove(card)}>
                        {t('billing.card.removeButton')}
                      </button>
                    </span>
                  )}
                </li>
              ))}
            </ul>
          )}
          <div className={pStyles.actions}>
            <CabinetButton icon="plus" disabled={details === null} onClick={() => setAddingCard(true)}>
              {t('billing.card.add')}
            </CabinetButton>
          </div>
        </section>
      )}

      {/* ---- The billing address: Stripe's, on the customer and its cards; seen and changed here ---- */}
      {billed && (
        <section className={sleepy(pStyles.section)} {...sleepAttrs}>
          <div className={subStyles.sectionHead}>
            <h3 className={pStyles.sectionTitle}>{t('billing.manage.addressTitle')}</h3>
          </div>
          {details === null ? (
            <SpaceLoader size="small" label={t('billing.manage.loading')} />
          ) : details.address ? (
            <address className={subStyles.addressCard}>{addressLines(details.address).map((line) => <span key={line}>{line}</span>)}</address>
          ) : (
            <p className={pStyles.hint}>{t('billing.manage.noAddress')}</p>
          )}
          <div className={pStyles.actions}>
            <CabinetButton icon="settings" disabled={details === null} onClick={() => setEditingAddress(true)}>
              {details?.address ? t('billing.manage.addressEdit') : t('billing.manage.addressAdd')}
            </CabinetButton>
          </div>
        </section>
      )}

      {/* ---- Invoices: always there for a plan of Stripe's, empty until the first charge ---- */}
      {(billed || (details?.invoices.length ?? 0) > 0) && (
        <section className={sleepy(pStyles.section)} {...sleepAttrs}>
          <h3 className={pStyles.sectionTitle}>{t('billing.manage.invoicesTitle')}</h3>
          {details === null ? (
            <SpaceLoader size="small" label={t('billing.manage.loading')} />
          ) : details.invoices.length === 0 ? (
            <p className={pStyles.hint}>{t('billing.manage.noInvoices')}</p>
          ) : (
          <ul className={subStyles.invoiceList}>
            {details.invoices.map((invoice) => (
              <li key={invoice.id}>
                <span className={subStyles.invoiceMain}>
                  <b>{invoice.number ?? '—'}</b>
                  <small>{date(invoice.created)}</small>
                </span>
                <span className={subStyles.invoiceSum}>{money(invoice.amount, invoice.currency)}</span>
                <span className={subStyles.invoiceStatus} data-status={invoice.status}>
                  {invoice.status === 'paid'
                    ? t('billing.invoice.paid')
                    : invoice.status === 'void'
                      ? t('billing.invoice.void')
                      : invoice.status === 'uncollectible'
                        ? t('billing.invoice.uncollectible')
                        : t('billing.invoice.open')}
                </span>
                <span className={subStyles.invoiceLinks}>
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
          )}
        </section>
      )}

      {/* ---- At the very bottom: cancelling — the only way to the free plan (reason → what goes → an offer) ---- */}
      {family && !ending && (
        <div className={subStyles.cancelRow}>
          <button type="button" className={`${styles.linkButton} ${styles.linkDanger}`} onClick={() => setGiveUp(true)}>
            {t('billing.cancel.button')}
          </button>
        </div>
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
      {addingCard && (
        <AddCardDialog
          token={token}
          // A renewal left unpaid: the new card becomes the default at once, and the server pays the open invoice with it.
          first={cards.length === 0 || overdue}
          onClose={() => setAddingCard(false)}
          onDone={(next) => {
            setDetails(next);
            setNote({ ok: true, text: t('billing.card.added') });
            if (overdue) void billingApi.me(token).then(setState).catch(() => undefined);
          }}
        />
      )}
      {editingAddress && details && (
        <AddressDialog
          token={token}
          address={details.address ?? null}
          onClose={() => setEditingAddress(false)}
          onDone={(next) => {
            setDetails(next);
            setNote({ ok: true, text: t('billing.manage.addressSaved') });
          }}
        />
      )}
      {/* The new child's form, opened by a free seat — the same window as the cabinet's «Додати дитину». */}
      <ChildManager formOnly addSignal={fillSeat} />
      {childToRemove && (
        <Dialog title={t('billing.seats.removeTitle', { name: childToRemove.profile.name })} locked={removingChild} onClose={() => setChildToRemove(null)}>
          <p className={styles.dialogText}>{t('billing.seats.removeText')}</p>
          <div className={styles.dialogActions}>
            <button type="button" className={styles.secondary} disabled={removingChild} onClick={() => setChildToRemove(null)}>
              {t('billing.seats.keep')}
            </button>
            <button type="button" className={styles.danger} disabled={removingChild} onClick={() => void deleteChild(childToRemove)}>
              {removingChild && <Spinner />}
              {t('billing.seats.removeYes')}
            </button>
          </div>
        </Dialog>
      )}
      {removingPlace && plan && (
        <RemoveChildDialog plan={plan} catalog={catalog} onClose={() => setRemovingPlace(false)} onDone={(next) => setState(next)} />
      )}

      {/* Keep Family after all: asked first, then the window is veiled until Stripe answers. */}
      {resuming && plan && (
        <Dialog title={t(moving ? 'billing.down.keepTitle' : 'billing.resume.title', { name: ownName })} onClose={() => setResuming(false)}>
          <p className={styles.dialogText}>{moving ? t('billing.down.keepText', { name: ownName, next: movingName, date: date(moving.at) }) : t('billing.resume.text', { name: paidName, date: date(endOf(plan)) })}</p>
          <div className={styles.dialogActions}>
            <button type="button" className={styles.secondary} onClick={() => setResuming(false)}>
              {t('billing.dialog.notNow')}
            </button>
            <button
              type="button"
              className={styles.primary}
              onClick={() => {
                setResuming(false);
                void act(async () => setState(await billingApi.resume(token)), t(moving ? 'billing.down.keepDone' : 'billing.resume.done', { name: ownName }));
              }}
            >
              {t(moving ? 'billing.down.keepYes' : 'billing.resume.yes')}
            </button>
          </div>
        </Dialog>
      )}

      {/* Removing a card that is not the main one: the card itself, what follows, and two plain answers. */}
      {cardToRemove && (
        <Dialog title={t('billing.card.removeTitle')} onClose={() => setCardToRemove(null)}>
          <div className={subStyles.cardItem}>
            <span className={subStyles.cardBrand} aria-hidden>
              {cardToRemove.brand.toUpperCase()}
            </span>
            <span className={subStyles.cardInfo}>
              <b>{cardName(cardToRemove)}</b>
              <small>{t('billing.card.expires', { date: expiry(cardToRemove) })}</small>
            </span>
          </div>
          <p className={styles.dialogText}>
            {mainCard ? t('billing.card.removeText', { main: cardName(mainCard) }) : t('billing.card.removeTextPlain')}
          </p>
          <div className={styles.dialogActions}>
            <button type="button" className={styles.secondary} onClick={() => setCardToRemove(null)}>
              {t('billing.card.keep')}
            </button>
            <button
              type="button"
              className={styles.danger}
              onClick={() => {
                const card = cardToRemove;
                setCardToRemove(null);
                void act(async () => setDetails(await billingApi.removeCard(token, card.id)), t('billing.card.removed', { card: cardName(card) }));
              }}
            >
              {t('billing.card.removeYes')}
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

/** The address as it is written on an envelope: the name, the street, the town with its code, the country. */
function addressLines(address: BillingAddress): string[] {
  const country = address.country ? countryName(address.country) : null;
  return [
    address.name,
    address.line1,
    address.line2,
    [address.postalCode, address.city].filter(Boolean).join(' ') || null,
    address.state,
    country,
  ].filter((line): line is string => Boolean(line));
}

function countryName(code: string): string {
  try {
    return new Intl.DisplayNames([document.documentElement.lang || 'en'], { type: 'region' }).of(code) ?? code;
  } catch {
    return code;
  }
}

/** «03/27». */
function expiry(card: BillingCard): string {
  return `${String(card.expMonth).padStart(2, '0')}/${String(card.expYear).slice(-2)}`;
}
