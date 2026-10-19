import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { queryOfOffer } from '@pulsar/platform';
import { MAX_CHILDREN, type Period } from '@pulsar/plans';
import { adminApi, type AdminOffer, type BillingStatus, type StripeCode } from '@/core/account/api/client';
import { getPortal, portalUrl } from '@/core/app/portal';
import { errorText } from './shared';
import { CopyButton, SortTable, type Column } from './Table';
import styles from './Admin.module.css';

/** The parents' sign-in with an offer in it — what is handed out. */
function offerUrl(code: string, children: number, period: Period): string {
  const path = `/parent-login?${queryOfOffer({ plan: 'paid', period, children, promo: code })}`;
  // On a developer's machine there are no portals: the address is this origin's.
  return getPortal() === 'dev' ? `${window.location.origin}${path}` : portalUrl('parent', path);
}

/** Stripe's Dashboard of the account the server's key opens, in its mode. */
function dashboard(status: BillingStatus | null, path: string): string {
  const account = status?.account?.id ? `${status.account.id}/` : '';
  const test = status?.mode === 'live' ? '' : 'test/';
  return `https://dashboard.stripe.com/${account}${test}${path}`;
}

const PERIOD_NAME: Record<Period, string> = { year: 'рік', month: 'місяць' };

/** «−100 % назавжди», «−30 % на 3 міс.», «−20,00 zł на перший платіж». */
function discountText(code: StripeCode): string {
  const amount =
    code.percentOff != null
      ? `−${code.percentOff} %`
      : code.amountOff != null && code.currency
        ? `−${new Intl.NumberFormat('uk-UA', { style: 'currency', currency: code.currency.toUpperCase() }).format(code.amountOff / 100)}`
        : '—';
  const length = code.duration === 'forever' ? 'назавжди' : code.duration === 'repeating' ? `на ${code.durationInMonths} міс.` : 'на перший платіж';
  return `${amount} ${length}`;
}

/** What a parent who opens the link gets — said the same way in the form and in the table. */
function outcome(code: StripeCode, cardRequired: boolean): { icon: string; text: string } {
  if (!code.fullDiscount) return { icon: '💳', text: 'Оплата зі знижкою: батьки вводять картку, Stripe рахує знижку.' };
  if (!code.giftable) return { icon: '💳', text: 'Знижка лише на перший платіж — без картки не буває: батьки вводять картку, сьогодні 0.' };
  if (cardRequired) {
    return code.duration === 'forever'
      ? { icon: '💳', text: 'Батьки вводять картку, сьогодні 0 і далі 0, поки код діє. Картка вже є, якщо код вимкнеш.' }
      : { icon: '💳', text: `Батьки вводять картку, ${code.durationInMonths} міс. безкоштовно, потім Stripe списує повну ціну.` };
  }
  return code.duration === 'forever'
    ? { icon: '🎁', text: 'Подарунок без картки: «Сімейний» одразу, жодних платіжних даних. Діє, поки код активний у Stripe.' }
    : { icon: '🎁', text: `Подарунок без картки на ${code.durationInMonths} міс.: потім акаунт повертається до безкоштовного плану.` };
}

// ---------------------------------------------------------------------------
// How it works
// ---------------------------------------------------------------------------

function HowTo({ status }: { status: BillingStatus | null }) {
  return (
    <section className={styles.editor}>
      <h2>📖 Як зробити офер</h2>
      <ol className={styles.howTo}>
        <li>
          <b>Купон у Stripe.</b> Відкрий{' '}
          <a href={dashboard(status, 'coupons')} target="_blank" rel="noreferrer">
            Stripe → Product catalog → Coupons ↗
          </a>{' '}
          і натисни <b>Create coupon</b>. Обери знижку — відсоток (<code>100 %</code> — безкоштовно) або суму — і її тривалість:{' '}
          <b>Forever</b> (назавжди), <b>Multiple months</b> (кілька місяців) чи <b>Once</b> (лише перший платіж). Обмежувати продуктами не треба: знижка
          має діяти і на план, і на додаткових дітей.
        </li>
        <li>
          <b>Промокод до купона.</b> На сторінці купона — <b>Promotion codes → Create</b>. Код — це те, що потрапить у посилання: латиниця, цифри,
          дефіс, наприклад <code>SUMMER30</code> чи <code>BLOGER-ANNA</code>. Тут же можна обмежити кількість використань і дату завершення.
        </li>
        <li>
          <b>Посилання тут.</b> Впиши код нижче → <b>Перевірити</b>: сторінка покаже, що каже Stripe. Задай, скільки дітей дає офер, період і — для
          купона 100 % — чи треба вводити картку. <b>Зберегти</b> — і посилання готове.
        </li>
      </ol>
      <div className={styles.howGrid}>
        <div>
          <strong>🎁 100 %, без картки</strong>
          <span className={styles.meta}>
            Батьки входять — і в них «Сімейний» як подарунок: без форми оплати, без карток і рахунків. Скільки дітей — задаєш тут. Купон «назавжди» — поки
            код активний; «на N міс.» — N місяців, потім безкоштовний план.
          </span>
        </div>
        <div>
          <strong>💳 100 %, картка обов’язкова</strong>
          <span className={styles.meta}>
            Звичайна форма оплати, але до сплати 0. Картка зберігається: коли знижка скінчиться (купон на N міс.), Stripe почне списувати повну ціну.
          </span>
        </div>
        <div>
          <strong>💳 Знижка менше 100 %</strong>
          <span className={styles.meta}>
            Завжди з карткою. Кількість дітей у посиланні — лише підказка: батьки можуть змінити її в оплаті й заплатять за стільки, скільки обрали.
          </span>
        </div>
        <div>
          <strong>⛔ Як вимкнути</strong>
          <span className={styles.meta}>
            Деактивуй промокод у Stripe. Посилання тоді відкриває звичайні плани (батькам — нейтральне «офер не активний»), а подарунки цього коду
            зникають протягом 5 хвилин. Видалити офер тут — лише забрати налаштування; код у Stripe лишиться.
          </span>
        </div>
      </div>
      <p className={styles.meta}>
        Офери працюють лише з увімкненим платним режимом (Налаштування → «💳 Платний режим»). Посилання діє 24 години після того, як його відкрили, —
        встигнути зареєструватися.
      </p>
    </section>
  );
}

// ---------------------------------------------------------------------------
// The form: a code from Stripe → the offer → its link
// ---------------------------------------------------------------------------

interface Draft {
  code: string;
  children: number;
  period: Period;
  cardRequired: boolean;
  note: string;
}

const EMPTY: Draft = { code: '', children: 2, period: 'year', cardRequired: false, note: '' };

/** Opened anew (`key`) for every offer picked to change, with that offer in it. */
function OfferForm({ adminKey, status, initial, onSaved }: { adminKey: string; status: BillingStatus | null; initial: Draft; onSaved: (offers: AdminOffer[]) => void }) {
  const [draft, setDraft] = useState(initial);
  const [checked, setChecked] = useState<StripeCode | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedUrl, setSavedUrl] = useState<string | null>(null);
  const patch = (change: Partial<Draft>) => {
    setSavedUrl(null);
    setDraft({ ...draft, ...change });
  };

  const check = useCallback(
    async (code: string) => {
      if (!code.trim()) return;
      setBusy(true);
      setError(null);
      try {
        setChecked(await adminApi.checkOfferCode(adminKey, code.trim()));
      } catch (err) {
        setChecked(null);
        setError(errorText(err));
      } finally {
        setBusy(false);
      }
    },
    [adminKey],
  );

  // An offer picked from the table to change is checked at once.
  useEffect(() => {
    if (initial.code) void check(initial.code);
  }, [initial.code, check]);

  const cardForced = !!checked && (!checked.fullDiscount || !checked.giftable);
  const cardRequired = cardForced || draft.cardRequired;

  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (!checked) return;
    setBusy(true);
    setError(null);
    try {
      const { offers } = await adminApi.saveOffer(adminKey, { code: checked.code, cardRequired, children: draft.children, period: draft.period, note: draft.note });
      onSaved(offers);
      setSavedUrl(offerUrl(checked.code, draft.children, draft.period));
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  };

  const said = checked ? outcome(checked, cardRequired) : null;
  return (
    <form className={styles.editor} onSubmit={save}>
      <h2>🎟️ Офер і посилання</h2>
      <div className={styles.actions}>
        <input
          className={styles.codeInput}
          value={draft.code}
          maxLength={64}
          placeholder="Промокод зі Stripe, напр. SUMMER30"
          aria-label="Промокод"
          onChange={(e) => {
            setChecked(null);
            patch({ code: e.target.value.replace(/\s/g, '') });
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !checked) {
              e.preventDefault();
              void check(draft.code);
            }
          }}
        />
        <button type="button" className={checked ? styles.btn : styles.btnPrimary} disabled={busy || !draft.code.trim()} onClick={() => void check(draft.code)}>
          {busy && !checked ? 'Перевіряю…' : 'Перевірити'}
        </button>
      </div>
      {error && <p className={styles.noteErr}>{error}</p>}

      {checked && (
        <>
          <div className={styles.couponCard}>
            <div>
              <strong>{checked.code}</strong>
              <span className={checked.active ? styles.pillOn : styles.pillOff}>{checked.active ? 'активний' : 'неактивний'}</span>
            </div>
            <span className={styles.couponDiscount}>{discountText(checked)}</span>
            <span className={styles.meta}>
              {checked.couponName ? `Купон «${checked.couponName}» · ` : ''}
              використано {checked.timesRedeemed ?? 0}
              {checked.maxRedemptions ? ` з ${checked.maxRedemptions}` : ''}
              {checked.expiresAt ? ` · діє до ${new Date(checked.expiresAt).toLocaleDateString('uk-UA')}` : ''}
            </span>
            {checked.couponId && (
              <a className={styles.meta} href={dashboard(status, `coupons/${checked.couponId}`)} target="_blank" rel="noreferrer">
                Відкрити купон у Stripe ↗
              </a>
            )}
          </div>
          {!checked.active && <p className={styles.noteErr}>Код неактивний у Stripe — посилання з ним відкриє звичайні плани без знижки.</p>}

          <div className={styles.fields}>
            <label className={styles.field}>
              {checked.fullDiscount ? 'Скільки дітей безкоштовно' : 'Скільки дітей у посиланні (батьки можуть змінити)'}
              <input type="number" min={1} max={MAX_CHILDREN} value={draft.children} onChange={(e) => patch({ children: Math.max(1, Math.min(MAX_CHILDREN, Math.round(Number(e.target.value) || 1))) })} />
            </label>
            <label className={styles.field}>
              Період плану
              <select className={styles.select} value={draft.period} onChange={(e) => patch({ period: e.target.value as Period })}>
                <option value="year">Рік</option>
                <option value="month">Місяць</option>
              </select>
            </label>
            <label className={styles.field}>
              Примітка для себе
              <input value={draft.note} maxLength={300} placeholder="Блогерка Анна, жовтень" onChange={(e) => patch({ note: e.target.value })} />
            </label>
          </div>

          <label className={styles.checkRow}>
            <input type="checkbox" checked={cardRequired} disabled={cardForced} onChange={(e) => patch({ cardRequired: e.target.checked })} />
            <span>
              <b>Картка обов’язкова</b>
              <span className={styles.meta}>
                {cardForced
                  ? checked.fullDiscount
                    ? 'Купон «Once» знімає лише перший платіж — без картки не буває.'
                    : 'Знижка не 100 % — батьки завжди платять карткою.'
                  : 'Без галочки — подарунок: план «Сімейний» без жодних платіжних даних.'}
              </span>
            </span>
          </label>

          {said && (
            <p className={styles.outcome}>
              <span aria-hidden>{said.icon}</span> {said.text}
            </p>
          )}

          <div className={styles.actions}>
            <button type="submit" className={styles.btnPrimary} disabled={busy}>
              {busy ? 'Зберігаю…' : 'Зберегти офер і згенерувати посилання'}
            </button>
          </div>
          {savedUrl && (
            <div className={styles.sourceLink}>
              <div>
                <strong>✓ Посилання на офер</strong>
                <code>{savedUrl}</code>
              </div>
              <CopyButton text={savedUrl} />
            </div>
          )}
        </>
      )}
    </form>
  );
}

// ---------------------------------------------------------------------------
// The page
// ---------------------------------------------------------------------------

/**
 * «Офери» (`/admin/offers`): how to make a discount in Stripe, the offer of a
 * promotion code — how many children it gives, and whether a 100 % code still
 * asks for a card — and the link to hand out (`parents.…/parent-login?…&offer=CODE`).
 */
export function OffersPage({ adminKey }: { adminKey: string }) {
  const [offers, setOffers] = useState<AdminOffer[]>([]);
  const [status, setStatus] = useState<BillingStatus | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<{ n: number; draft: Draft }>({ n: 0, draft: EMPTY });

  const load = useCallback(async () => {
    setBusy(true);
    setError(null);
    try {
      const [list, connection] = await Promise.all([adminApi.listOffers(adminKey), adminApi.billingStatus(adminKey).catch(() => null)]);
      setOffers(list.offers);
      setStatus(connection);
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  }, [adminKey]);
  useEffect(() => {
    void load();
  }, [load]);

  const edit = (offer: AdminOffer) => {
    setEditing((now) => ({ n: now.n + 1, draft: { code: offer.code, children: offer.children ?? 2, period: offer.period ?? 'year', cardRequired: offer.cardRequired, note: offer.note } }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const remove = async (offer: AdminOffer) => {
    if (!window.confirm(`Видалити офер ${offer.code}? Код у Stripe лишиться: посилання з ним працюватиме як звичайний промокод. Уже видані подарунки залишаться.`)) return;
    try {
      setOffers((await adminApi.deleteOffer(adminKey, offer.promotionCodeId)).offers);
    } catch (err) {
      setError(errorText(err));
    }
  };

  const columns: Column<AdminOffer>[] = [
    {
      id: 'code',
      label: 'Офер',
      value: (o) => o.code,
      render: (o) => (
        <div className={styles.linkCell}>
          <strong>{o.code}</strong>
          <code>{offerUrl(o.code, o.children ?? 1, o.period ?? 'year')}</code>
          {o.note && <span className={styles.meta}>{o.note}</span>}
        </div>
      ),
    },
    { id: 'discount', label: 'Знижка', value: (o) => (o.stripe ? discountText(o.stripe) : 'немає в Stripe') },
    {
      id: 'kind',
      label: 'Як працює',
      value: (o) => (o.stripe ? outcome(o.stripe, o.cardRequired).icon : ''),
      render: (o) => (o.stripe ? <span title={outcome(o.stripe, o.cardRequired).text}>{outcome(o.stripe, o.cardRequired).icon === '🎁' ? '🎁 подарунок, без картки' : '💳 з карткою'}</span> : '—'),
    },
    { id: 'children', label: 'Дітей', value: (o) => o.children ?? 0 },
    { id: 'period', label: 'Період', value: (o) => (o.period ? PERIOD_NAME[o.period] : '—') },
    { id: 'used', label: 'Використано', value: (o) => o.stripe?.timesRedeemed ?? 0, render: (o) => `${o.stripe?.timesRedeemed ?? 0}${o.stripe?.maxRedemptions ? ` / ${o.stripe.maxRedemptions}` : ''}` },
    { id: 'gifts', label: 'Подарунків зараз', value: (o) => o.gifts },
    {
      id: 'active',
      label: 'Стан',
      value: (o) => (o.stripe?.active ? 1 : 0),
      render: (o) => <span className={o.stripe?.active ? styles.pillOn : styles.pillOff}>{o.stripe ? (o.stripe.active ? 'активний' : 'вимкнено') : 'немає'}</span>,
    },
    {
      id: 'actions',
      label: '',
      sortable: false,
      value: () => '',
      render: (o) => (
        <div className={styles.rowActions}>
          <CopyButton text={offerUrl(o.code, o.children ?? 1, o.period ?? 'year')} />
          <button type="button" className={styles.btn} onClick={() => edit(o)}>
            Змінити
          </button>
          {o.stripe?.couponId && (
            <a className={styles.btn} href={dashboard(status, `coupons/${o.stripe.couponId}`)} target="_blank" rel="noreferrer">
              Stripe ↗
            </a>
          )}
          <button type="button" className={styles.btnDanger} onClick={() => void remove(o)}>
            Видалити
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1>🎟️ Офери</h1>
        <div className={styles.totals}>
          <span>🎟️ Оферів: {offers.length}</span>
          <span>🎁 Подарунків зараз: {offers.reduce((sum, o) => sum + o.gifts, 0)}</span>
        </div>
        <button type="button" className={styles.btn} onClick={() => void load()} disabled={busy}>
          ↻ Оновити
        </button>
      </header>

      {error && <p className={styles.noteErr}>{error}</p>}

      <section className={styles.gamesSection}>
        <OfferForm key={editing.n} adminKey={adminKey} status={status} initial={editing.draft} onSaved={setOffers} />
      </section>

      <section className={styles.gamesSection}>
        <h2>Мої офери</h2>
        {offers.length > 0 ? (
          <SortTable columns={columns} rows={offers} rowKey={(o) => o.promotionCodeId} initial={{ by: 'code', desc: false }} />
        ) : (
          !busy && <p className={styles.empty}>Оферів ще немає — зроби перший вище.</p>
        )}
      </section>

      <HowTo status={status} />
    </div>
  );
}
