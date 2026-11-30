import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  afterCoupon,
  formatPrice,
  maxPromoDiscountPercent,
  offeredCatalog,
  paidPlan,
  priceOf,
  yearBadge,
  type Catalog,
  type OfferChoice,
  type Offers,
  type Period,
  type ShowcaseAudience,
  type SiteTheme,
} from '@pulsar/plans';
import { adminApi, type AdminShowcase, type ShowcaseCampaign, type ShowcaseStorefront, type ShowcaseStorefronts } from '@/core/account/api/client';
import { translatorOf } from '@/core/translator/app';
import { InfoTip } from '@/components/ui/InfoTip';
import { errorText } from './shared';
import { AdminIcon } from './AdminIcon';
import { SaveBar } from './SaveBar';
import styles from './Admin.module.css';

/**
 * The showcase (`/admin/settings/plans`, the API's `/api/admin/showcase`, `docs/architecture/showcase-themes-and-offers.md`):
 * three storefronts each time — the site, an account with no plan or on Basic, an account with a paid plan — each
 * with its look (Classic / Black Friday, the ticker «up to N %») and what each period of Family offers (off / full
 * price / everyday / the season's coupon), and the campaigns that switch them by time. The owner decides who sees
 * what; nothing here knows of a season. Prices and coupons are Stripe's: only the choices are kept here.
 */

const THEMES: { id: SiteTheme; label: string }[] = [
  { id: 'classic', label: 'Classic' },
  { id: 'black_friday', label: 'Black Friday' },
];
const PERIOD_NAME: Record<Period, string> = { month: 'Місяць', year: 'Рік' };
/** The three audiences, in the order the page shows them, with what each is. */
const AUDIENCES: { id: ShowcaseAudience; title: string; info: string }[] = [
  { id: 'site', title: '🌐 Головна сторінка (сайт)', info: 'Що бачить відвідувач сайту pulsarkids.com: оформлення, стрічка й ціни на сторінці цін.' },
  { id: 'newcomers', title: '🌱 Акаунт без плану або «Базовий»', info: 'Що бачать батьки в кабінеті, поки в них немає платного плану: вікно планів, його оформлення й знижки на старт нової підписки.' },
  { id: 'members', title: '⭐ Акаунт з платним планом', info: 'Що бачать батьки з будь-яким платним планом (і подарунком): вікно «Змінити план». Знижка тут діє, коли вони переходять на інший період.' },
];
const CHOICE_NAME: Record<OfferChoice, string> = { off: 'Вимкнено', plain: 'Без знижки', standard: 'Стандарт', promo: 'Акційна' };
const PREVIEW_REGIONS = ['UA', 'PL', 'US', 'CA'];
const KYIV = 'Europe/Kyiv';
const LANGS = ['uk', 'pl', 'en'] as const;

/** The catalogue of the admin view as `@pulsar/plans` reads it. */
function catalogOf(view: AdminShowcase | null): Catalog | null {
  return view?.catalog ? { country: null, region: null, regions: view.catalog.regions, plans: view.catalog.plans } : null;
}

/** The largest discount a storefront offers — what the ticker says on «Авто». */
function autoPercent(catalog: Catalog | null, offers: Offers | undefined, storefront: ShowcaseStorefront): number {
  return catalog && offers ? maxPromoDiscountPercent(offeredCatalog(catalog, offers, { month: storefront.month, year: storefront.year })) : 0;
}

/** The ticker's words in a language, with the per cent it would say. */
export function tickerText(lang: (typeof LANGS)[number], theme: SiteTheme, percent: number): string {
  return translatorOf(lang)(theme === 'black_friday' ? 'billing.ticker.black_friday' : 'billing.ticker.classic', { percent });
}

// ---------------------------------------------------------------------------
// Kyiv time ↔ an instant (the owner plans in Kyiv's time; the API keeps instants)
// ---------------------------------------------------------------------------

/** `2026-11-27T00:00` in Kyiv for an ISO instant — the value of a `datetime-local` field. */
export function kyivLocal(iso: string): string {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-GB', { timeZone: KYIV, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
      .formatToParts(new Date(iso))
      .map((part) => [part.type, part.value]),
  );
  return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}`;
}

/** The ISO instant of `2026-11-27T00:00` in Kyiv. */
export function kyivInstant(local: string): string {
  const guess = Date.parse(`${local}:00Z`);
  // Kyiv's offset at that moment (summer +3, winter +2): what Kyiv's clock says minus UTC's, read twice around a change.
  const offset = (at: number) => Date.parse(`${kyivLocal(new Date(at).toISOString())}:00Z`) - at;
  const first = guess - offset(guess);
  return new Date(guess - offset(first)).toISOString();
}

/** «27.11.2026, 00:00» in Kyiv. */
function kyivSaid(iso: string): string {
  return new Intl.DateTimeFormat('uk', { timeZone: KYIV, dateStyle: 'short', timeStyle: 'short' }).format(new Date(iso));
}

// ---------------------------------------------------------------------------
// The look: theme, ticker, its per cent
// ---------------------------------------------------------------------------

/** The theme, the ticker and its per cent of one storefront, with the ticker's words in three languages. */
export function StyleFields({ value, auto, onChange, idPrefix }: { value: ShowcaseStorefront; auto: number; onChange: (next: ShowcaseStorefront) => void; idPrefix: string }) {
  const percent = value.discountPercent ?? auto;
  return (
    <>
      <div className={styles.fields}>
        <label className={styles.field} htmlFor={`${idPrefix}-theme`}>
          <span>
            Шаблон оформлення <InfoTip label="Шаблон оформлення" text="Як виглядають сайт і вікно планів у кабінеті: Classic — звичайно, Black Friday — темна космічна картка Family із золотом і фіолетовим. Вибір Black Friday вмикає й стрічку знижок." />
          </span>
          <select
            id={`${idPrefix}-theme`}
            value={value.theme}
            onChange={(e) => {
              const theme = e.target.value as SiteTheme;
              onChange({ ...value, theme, ticker: theme === 'black_friday' ? true : value.ticker });
            }}
          >
            {THEMES.map((theme) => (
              <option key={theme.id} value={theme.id}>
                {theme.label}
              </option>
            ))}
          </select>
        </label>
        <label className={styles.field} htmlFor={`${idPrefix}-ticker`}>
          <span>
            Промо-стрічка знижок (сайт + пейвол) <InfoTip label="Промо-стрічка" text="Стрічка «Знижки до N%» над шапкою кожної сторінки сайту і вгорі вікна планів. Показується, лише коли є відсоток: свій або найбільша акційна знижка." />
          </span>
          <span className={styles.toggleLine}>
            <input id={`${idPrefix}-ticker`} className={styles.toggle} type="checkbox" checked={value.ticker} onChange={(e) => onChange({ ...value, ticker: e.target.checked })} />
            <span className={value.ticker ? styles.pillOn : styles.pillOff}>{value.ticker ? 'Увімкнено' : 'Стрічки немає'}</span>
          </span>
        </label>
        <label className={styles.field} htmlFor={`${idPrefix}-percent`}>
          <span>
            Відсоток знижки у стрічці (%) <InfoTip label="Відсоток знижки" text={`Порожнє — «Авто»: найбільша знижка серед періодів на акції (зараз ${auto || '—'}%). Своє число — від 1 до 99.`} />
          </span>
          <span className={styles.percentLine}>
            <input
              id={`${idPrefix}-percent`}
              type="number"
              min={1}
              max={99}
              value={value.discountPercent ?? ''}
              placeholder={auto ? String(auto) : '—'}
              onChange={(e) => onChange({ ...value, discountPercent: e.target.value === '' ? null : Math.round(Number(e.target.value)) })}
            />
            <button type="button" className={styles.btn} disabled={value.discountPercent === null} onClick={() => onChange({ ...value, discountPercent: null })}>
              Авто ({auto || '—'}%)
            </button>
          </span>
        </label>
      </div>
      {value.ticker && percent > 0 ? (
        <ul className={styles.tickerPreview} aria-label="Стрічка трьома мовами">
          {LANGS.map((lang) => (
            <li key={lang}>
              <b>{lang}</b> {tickerText(lang, value.theme, percent)}
            </li>
          ))}
        </ul>
      ) : (
        <p className={styles.meta}>{value.ticker ? 'Стрічки не буде: немає акційної знижки і свого відсотка.' : 'Стрічку вимкнено.'}</p>
      )}
    </>
  );
}

// ---------------------------------------------------------------------------
// The offers of each period
// ---------------------------------------------------------------------------

/** «−30% перший місяць · FIRST_MONTH_30» — what a coupon of a period gives, as Stripe has it. */
function couponSaid(period: Period, coupon: { id: string; percent: number } | null | undefined, catalog: Catalog | null, offers: Offers | undefined): string {
  if (!coupon) return period === 'year' && catalog ? `−${yearBadge(paidPlan(catalog)!, 'US', false) ?? 0}% економії, без купона` : 'без купона';
  if (period === 'month') return `−${Math.round(coupon.percent)}% перший місяць · ${coupon.id}`;
  const plan = catalog && offers ? paidPlan(offeredCatalog(catalog, offers, { month: 'standard', year: 'promo' })) : null;
  const total = plan ? yearBadge(plan, 'US') : null;
  return `−${Math.round(coupon.percent)}% перший рік${total ? ` / −${total}% вигоди` : ''} · ${coupon.id}`;
}

export function OfferFields({ value, onChange, catalog, offers, name }: { value: ShowcaseStorefront; onChange: (next: ShowcaseStorefront) => void; catalog: Catalog | null; offers: Offers | undefined; name: string }) {
  return (
    <>
      <p className={styles.lockedLine}>
        <AdminIcon id="lock" />
        <span>
          <b>Basic</b>: безкоштовний, 15 хв на день — завжди увімкнено <InfoTip label="Basic" text="Базовий план вимкнути не можна: на ньому акаунти без плану й родини, що скасували Family." />
        </span>
      </p>
      {(['month', 'year'] as const).map((period) => (
        <div key={period}>
          <p className={styles.segmentTitle}>Family — {PERIOD_NAME[period]}</p>
          <div className={styles.segments} role="radiogroup" aria-label={`Family — ${PERIOD_NAME[period]}`}>
            {(['off', 'plain', 'standard', 'promo'] as OfferChoice[]).map((choice) => (
              <label key={choice} className={styles.segment}>
                <input type="radio" name={`${name}-${period}`} checked={value[period] === choice} onChange={() => onChange({ ...value, [period]: choice })} />
                {CHOICE_NAME[choice]}
                {(choice === 'standard' || choice === 'promo') && <small>{couponSaid(period, offers?.[period]?.[choice], catalog, offers)}</small>}
                {choice === 'promo' && !offers?.[period]?.promo && <small className={styles.modeBlocked}>у Stripe немає купона, діятиме стандарт</small>}
              </label>
            ))}
          </div>
        </div>
      ))}
    </>
  );
}

/** What a family sees in each region with this storefront: the month and the year, their prices and pills. */
export function OfferPreview({ value, catalog, offers }: { value: ShowcaseStorefront; catalog: Catalog | null; offers: Offers | undefined }) {
  const shown = useMemo(() => (catalog && offers ? offeredCatalog(catalog, offers, { month: value.month, year: value.year }) : null), [catalog, offers, value.month, value.year]);
  const plan = shown ? paidPlan(shown) : undefined;
  if (!shown || !plan) return <p className={styles.meta}>Прев’ю цін — коли API бачить Stripe.</p>;
  const cell = (region: string, period: Period) => {
    const price = priceOf(plan.prices, region, period);
    if (!price) return <td key={period}>— недоступно</td>;
    const intro = plan.intro?.[period];
    const first = intro ? afterCoupon(price.amount, intro.percent) : null;
    const badge = period === 'year' ? yearBadge(plan, region) : intro?.promo ? Math.round(intro.percent) : null;
    return (
      <td key={period}>
        {first !== null ? (
          <>
            <s>{formatPrice(price.amount, price.currency, 'uk')}</s> <b>{formatPrice(first, price.currency, 'uk')}</b> {period === 'month' ? 'перший місяць' : 'перший рік'}
          </>
        ) : (
          <b>{formatPrice(price.amount, price.currency, 'uk')}</b>
        )}
        {badge ? <span className={styles.pillOn}> −{badge}%</span> : null}
      </td>
    );
  };
  return (
    <table className={styles.offerTable}>
      <thead>
        <tr>
          <th>Регіон</th>
          <th>Місяць</th>
          <th>Рік</th>
        </tr>
      </thead>
      <tbody>
        {PREVIEW_REGIONS.filter((region) => shown.regions.some((r) => r.id === region)).map((region) => (
          <tr key={region}>
            <th>{region}</th>
            {cell(region, 'month')}
            {cell(region, 'year')}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** The three storefronts of the base or a campaign, a tab each: its look, its offers and what it shows per region. */
export function AudienceFields({ value, onChange, catalog, offers, name }: {
  value: ShowcaseStorefronts;
  onChange: (next: ShowcaseStorefronts) => void;
  catalog: Catalog | null;
  offers: Offers | undefined;
  name: string;
}) {
  const [chosen, setChosen] = useState<ShowcaseAudience>('site');
  const audience = AUDIENCES.find((one) => one.id === chosen)!;
  const part = value[chosen];
  const set = (next: ShowcaseStorefront) => onChange({ ...value, [chosen]: next });
  return (
    <>
      <div className={styles.audienceTabs} role="tablist" aria-label="Хто бачить">
        {AUDIENCES.map((one) => (
          <button key={one.id} type="button" role="tab" className={styles.audienceTab} data-audience={one.id} aria-selected={one.id === chosen} onClick={() => setChosen(one.id)}>
            {one.title}
          </button>
        ))}
      </div>
      <div key={chosen} className={styles.audiencePanel} role="tabpanel" aria-label={audience.title}>
        <div className={styles.audienceGrid}>
          <div>
            <h3>
              Вигляд і стрічка <InfoTip label={audience.title} text={audience.info} />
            </h3>
            <StyleFields idPrefix={`${name}-${chosen}`} value={part} auto={autoPercent(catalog, offers, part)} onChange={set} />
          </div>
          <div>
            <h3>Офери періодів Family</h3>
            <OfferFields name={`${name}-${chosen}`} value={part} onChange={set} catalog={catalog} offers={offers} />
          </div>
        </div>
        <h3 className={styles.previewTitle}>Прев’ю цін по регіонах</h3>
        <OfferPreview value={part} catalog={catalog} offers={offers} />
      </div>
    </>
  );
}

/** A campaign's storefronts, without its name and dates. */
function storefrontsOf(campaign: ShowcaseCampaign): ShowcaseStorefronts {
  return { site: campaign.site, newcomers: campaign.newcomers, members: campaign.members };
}

// ---------------------------------------------------------------------------
// Loading and saving
// ---------------------------------------------------------------------------

function useShowcase(adminKey: string) {
  const [view, setView] = useState<AdminShowcase | null>(null);
  const [error, setError] = useState<string | null>(null);
  const load = useCallback(async () => {
    setError(null);
    try {
      setView(await adminApi.getShowcase(adminKey));
    } catch (err) {
      setError(errorText(err));
    }
  }, [adminKey]);
  useEffect(() => {
    void load();
  }, [load]);
  return { view, setView, error, load };
}

/** What holds now: the campaign or the usual storefront. */
function NowPill({ view }: { view: AdminShowcase }) {
  const campaign = view.campaigns.find((c) => c.id === view.active.campaignId);
  return <span className={styles.pillOn}>Зараз діє: {campaign ? `акція «${campaign.name}» до ${kyivSaid(campaign.endsAt)}` : 'звичайна вітрина'}</span>;
}

/** What each audience sees now. */
function NowLine({ view }: { view: AdminShowcase }) {
  return (
    <div className={styles.meta}>
      <ul className={styles.nowList}>
        {AUDIENCES.map((audience) => {
          const part = view.active.storefronts[audience.id];
          const ticker = view.seen?.[audience.id]?.ticker;
          return (
            <li key={audience.id}>
              {audience.title}: {THEMES.find((t) => t.id === part.theme)?.label} · стрічка {ticker?.enabled ? `«до ${ticker.discountPercent}%»` : 'вимкнена'} · місяць:{' '}
              {CHOICE_NAME[part.month]}, рік: {CHOICE_NAME[part.year]}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/**
 * «🎨 Стиль сайту та пейволу» of `/admin/settings`: what holds now for each audience, and the way to
 * «🏷️ Вітрина та офери», where the look and the offers of the site, of accounts with no plan or Basic, and of
 * accounts with a paid plan are set.
 */
export function ShowcaseStyle({ adminKey }: { adminKey: string }) {
  const { view, error } = useShowcase(adminKey);
  if (error) return <p className={styles.noteErr}>{error}</p>;
  if (!view) return null;
  return (
    <div className={`${styles.editor} ${styles.neonPink}`}>
      <h2>
        🎨 Стиль сайту та пейволу
        <NowPill view={view} />
      </h2>
      <NowLine view={view} />
      <div className={styles.actions}>
        <Link className={styles.btn} to="/admin/settings/plans">🏷️ Оформлення, офери й розклад акцій →</Link>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// The page: the everyday offers, and the campaigns
// ---------------------------------------------------------------------------

const DAY = 24 * 60 * 60 * 1000;

function newCampaign(now: string, base: ShowcaseStorefronts): ShowcaseCampaign {
  const start = new Date(Date.parse(now) + DAY).toISOString();
  return {
    name: 'Нова акція',
    startsAt: kyivInstant(kyivLocal(start).slice(0, 11) + '00:00'),
    endsAt: kyivInstant(kyivLocal(new Date(Date.parse(start) + 4 * DAY).toISOString()).slice(0, 11) + '00:00'),
    // Starts as the everyday showcase: the owner sets each audience's look and offers.
    ...base,
  };
}

function stateOf(campaign: ShowcaseCampaign, now: string): { label: string; running: boolean; over: boolean } {
  const at = Date.parse(now);
  if (at >= Date.parse(campaign.endsAt)) return { label: 'завершено', running: false, over: true };
  if (at >= Date.parse(campaign.startsAt)) return { label: 'йде зараз', running: true, over: false };
  return { label: 'заплановано', running: false, over: false };
}

function CampaignEditor({ value, index, now, catalog, offers, onChange, onRemove, onEnd }: {
  value: ShowcaseCampaign;
  index: number;
  now: string;
  catalog: Catalog | null;
  offers: Offers | undefined;
  onChange: (next: ShowcaseCampaign) => void;
  onRemove: () => void;
  onEnd: () => void;
}) {
  const state = stateOf(value, now);
  return (
    <div className={styles.campaign} data-state={state.running ? 'running' : state.over ? 'over' : 'planned'}>
      <div className={styles.fields}>
        <label className={styles.field}>
          <span>Назва акції</span>
          <input value={value.name} maxLength={80} onChange={(e) => onChange({ ...value, name: e.target.value })} />
        </label>
        <label className={styles.field}>
          <span>
            Початок (Київ) <InfoTip label="Початок" text="З цієї хвилини за київським часом сайт і пейвол самі перемикаються на оформлення й офери акції." />
          </span>
          <input type="datetime-local" value={kyivLocal(value.startsAt)} onChange={(e) => e.target.value && onChange({ ...value, startsAt: kyivInstant(e.target.value) })} />
        </label>
        <label className={styles.field}>
          <span>
            Кінець (Київ) <InfoTip label="Кінець" text="З цієї хвилини вітрина сама повертається до звичайної." />
          </span>
          <input type="datetime-local" value={kyivLocal(value.endsAt)} onChange={(e) => e.target.value && onChange({ ...value, endsAt: kyivInstant(e.target.value) })} />
        </label>
      </div>
      <p className={styles.meta}>
        <span className={state.running ? styles.pillOn : styles.pillOff}>{state.label}</span> {kyivSaid(value.startsAt)} — {kyivSaid(value.endsAt)}
      </p>
      <AudienceFields name={`c${index}`} value={storefrontsOf(value)} onChange={(next) => onChange({ ...value, ...next })} catalog={catalog} offers={offers} />
      <div className={styles.actions}>
        {state.running && value.id && (
          <button type="button" className={styles.btnDanger} onClick={onEnd}>
            Завершити зараз
          </button>
        )}
        <button type="button" className={styles.btn} onClick={onRemove}>
          Видалити
        </button>
      </div>
    </div>
  );
}

/** `/admin/settings/plans` — «🏷️ Вітрина та офери». `onChanged` hears whether something is not saved yet. */
export function ShowcasePage({ adminKey, onChanged }: { adminKey: string; onChanged?: (changed: boolean) => void }) {
  const { view, setView, error } = useShowcase(adminKey);
  const [base, setBase] = useState<ShowcaseStorefronts | null>(null);
  const [campaigns, setCampaigns] = useState<ShowcaseCampaign[]>([]);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    setBase(view?.base ?? null);
    setCampaigns(view?.campaigns ?? []);
  }, [view]);
  const catalog = catalogOf(view);

  const changed = view !== null && base !== null && (JSON.stringify(base) !== JSON.stringify(view.base) || JSON.stringify(campaigns) !== JSON.stringify(view.campaigns));
  useEffect(() => onChanged?.(changed), [changed, onChanged]);

  if (error) return <p className={styles.noteErr}>{error}</p>;
  if (!view || !base) return null;

  const save = async () => {
    setNote(null);
    setSaving(true);
    try {
      setView(await adminApi.saveShowcase(adminKey, { base, campaigns }));
      setNote({ ok: true, text: '✓ Вітрину збережено. Сайт і гра побачать зміни протягом хвилини.' });
    } catch (err) {
      setNote({ ok: false, text: errorText(err) });
    } finally {
      setSaving(false);
    }
  };
  const end = async (campaign: ShowcaseCampaign) => {
    if (!campaign.id || !window.confirm(`Завершити акцію «${campaign.name}» зараз? Вітрина одразу повернеться до звичайної.`)) return;
    try {
      setView(await adminApi.endCampaign(adminKey, campaign.id));
      setNote({ ok: true, text: `✓ Акцію «${campaign.name}» завершено` });
    } catch (err) {
      setNote({ ok: false, text: errorText(err) });
    }
  };

  return (
    <>
      <h2>
        🏷️ Вітрина та офери Сімейного
        <NowPill view={view} />
      </h2>
      {note && <p className={note.ok ? styles.noteOk : styles.noteErr}>{note.text}</p>}
      <section className={styles.gamesSection}>
        <div className={styles.editor}>
          <h2>
            Звичайна вітрина <InfoTip label="Звичайна вітрина" text="Що діє, коли немає жодної акції — окремо для сайту, для акаунтів без плану або на «Базовому» і для акаунтів з платним планом. Ціни й купони — у Stripe; тут лише вибір." />
          </h2>
          <AudienceFields name="base" value={base} onChange={setBase} catalog={catalog} offers={view.offers} />
        </div>
        <div className={`${styles.editor} ${styles.neonPink}`}>
          <h2>
            🗓 Розклад акцій <InfoTip label="Розклад акцій" text="Акція сама вмикається у свій початок і вимикається у свій кінець (київський час). Дві акції не можуть іти одночасно. Під час акції діють її оформлення й офери — для кожної з трьох аудиторій свої." />
          </h2>
          {campaigns.length === 0 && <p className={styles.empty}>Акцій ще немає.</p>}
          {campaigns.map((campaign, i) => (
            <CampaignEditor
              key={campaign.id ?? `new-${i}`}
              index={i}
              value={campaign}
              now={view.now}
              catalog={catalog}
              offers={view.offers}
              onChange={(next) => setCampaigns(campaigns.map((c, j) => (j === i ? next : c)))}
              onRemove={() => {
                if (window.confirm(`Видалити акцію «${campaign.name}»? Після збереження вона не ввімкнеться.`)) setCampaigns(campaigns.filter((_, j) => j !== i));
              }}
              onEnd={() => void end(campaign)}
            />
          ))}
          <div className={styles.actions}>
            <button type="button" className={styles.btn} onClick={() => setCampaigns([...campaigns, newCampaign(view.now, view.base)])}>
              + Запланувати акцію
            </button>
          </div>
        </div>
      </section>
      {changed && (
        <SaveBar
          busy={saving}
          onSave={() => void save()}
          onCancel={() => {
            setBase(view.base);
            setCampaigns(view.campaigns);
          }}
        />
      )}
    </>
  );
}
