import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { adminApi, type AvailabilityRules, type BillingStatus, type ProductSettings, type SettingsChange, type StripeMode, type StripeSideStatus } from '@/core/account/api/client';
import { errorText } from './shared';
import { siteOrigin } from './links';
import { Navigate, Route, Routes } from 'react-router-dom';
import { SpeechPage } from './SpeechPage';
import { PlansPage } from './PlansPage';
import { Languages } from './availabilityParts';
import { rulesChanged, unfinished } from './availabilityDraft';
import { ShowcaseStyle } from './ShowcasePage';
import { PageHead } from './PageHead';
import { SaveBar } from './SaveBar';
import { EngagementSwitch } from './EngagementSwitch';
import { ProgrammesSwitch } from './ProgrammesSwitch';
import { DiscoverSwitch } from './DiscoverSwitch';
import { RhythmSwitch } from './RhythmSwitch';
import { InactiveSwitch } from './InactiveSwitch';
import { Spinner } from '@/components/ui/Spinner';
import { TitleWithInfo } from '@/components/ui/InfoTip';
import styles from './Admin.module.css';

/** Billing as the owner chooses it: off, or on — through the sandbox or with real money. */
type Billing = 'off' | StripeMode;

const BILLING_CHOICES: { id: Billing; icon: string; label: string; text: string }[] = [
  { id: 'off', icon: '⏸️', label: 'Вимкнено', text: 'Усе безкоштовно, про оплату ніде нічого не видно.' },
  { id: 'test', icon: '🧪', label: 'Тестовий', text: 'Пейвол і оплата працюють, але через sandbox Stripe: гроші не списуються, лише тестові картки.' },
  { id: 'live', icon: '💰', label: 'Продакшн', text: 'Справжні картки й справжні гроші на твій рахунок у Stripe.' },
];

/**
 * Billing — one choice for everything about paying. Off (the default): Pulsar
 * Kids is wholly free and nothing of paying is seen anywhere — the site has no
 * page of prices and no link to it, the API serves no plans, the game shows no
 * limit and no paywall. On, through one side of Stripe: the sandbox (test cards,
 * no money) or production (real money); a side whose keys are not all set on the
 * server cannot be chosen. The site and the game learn it within half a minute.
 */
function BillingSwitch({ adminKey, settings, onSaved }: { adminKey: string; settings: ProductSettings; onSaved: (next: ProductSettings) => void }) {
  const saved: Billing = settings.paidMode ? settings.stripeMode ?? 'test' : 'off';
  const [wanted, setWanted] = useState<Billing>(saved);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const changed = wanted !== saved;
  const ready = (mode: StripeMode) => settings.modes?.[mode] === true;
  const charging = settings.chargingSubscriptions ?? { test: 0, live: 0 };

  // What the server has is what the choice shows once it has answered.
  useEffect(() => setWanted(saved), [saved]);

  const save = async () => {
    setBusy(true);
    setNote(null);
    try {
      const change: SettingsChange = wanted === 'off' ? { paidMode: false } : { paidMode: true, stripeMode: wanted };
      const next = (await adminApi.saveSettings(adminKey, change)).settings;
      onSaved(next);
      const now: Billing = next.paidMode ? next.stripeMode ?? 'test' : 'off';
      // An API older than this choice answers without it: say so rather than pretend it was kept.
      if (now !== wanted) setNote({ ok: false, text: 'Сервер не зберіг вибір — схоже, запущено стару версію API. Перезбери й перезапусти бекенд.' });
      else setNote({ ok: true, text: wanted === 'off' ? '✓ Білінг вимкнено — усе безкоштовно' : wanted === 'live' ? '✓ Увімкнено продакшн — справжні гроші' : '✓ Увімкнено тестовий режим' });
    } catch (err) {
      setNote({ ok: false, text: errorText(err) });
    } finally {
      setBusy(false);
    }
  };

  const current = BILLING_CHOICES.find((c) => c.id === saved)!;
  return (
    <div className={styles.editor}>
      <h2>
        <TitleWithInfo
          label="Білінг"
          info={
            <>
              Увімкнений білінг — це сторінка цін на сайті (
              <a href={`${siteOrigin()}/pricing/`} target="_blank" rel="noreferrer">
                <code>/pricing/</code>
              </a>
              ), пейвол, оплата й ліміт безкоштовного плану в грі. Зміна діє на сайті й у грі протягом пів хвилини.
            </>
          }
        >
          💳 Білінг
        </TitleWithInfo>
        <span className={saved === 'off' ? styles.pillOff : styles.pillOn}>
          {current.icon} {current.label.toLowerCase()}
        </span>
      </h2>
      <div className={styles.modeChoices} role="radiogroup" aria-label="Білінг">
        {BILLING_CHOICES.map((choice) => {
          const blocked = choice.id !== 'off' && !ready(choice.id);
          return (
            <label key={choice.id} className={wanted === choice.id ? `${styles.modeChoice} ${styles.modeChoiceOn}` : styles.modeChoice} data-mode={choice.id} aria-disabled={blocked || undefined}>
              <input
                type="radio"
                name="billing"
                checked={wanted === choice.id}
                disabled={busy || blocked}
                onChange={() => {
                  setWanted(choice.id);
                  setNote(null);
                }}
              />
              <strong>
                {choice.icon} {choice.label}
                {saved === choice.id && <span className={choice.id === 'off' ? styles.pillOff : styles.pillOn}>вибрано</span>}
              </strong>
              <small>{choice.text}</small>
              {blocked && <small className={styles.modeBlocked}>Немає ключів на сервері — див. картку Stripe нижче.</small>}
            </label>
          );
        })}
      </div>
      {changed && wanted === 'live' && (
        <p className={styles.warn}>
          ⚠️ Після збереження сім’ї платитимуть <b>справжніми грошима</b>. Переконайся, що в бойовому Stripe є плани й ціни (картка нижче), акаунт
          активовано, а вебхук налаштовано. Тестові підписки й тестові офери в продакшн не переходять; вибраний безкоштовний план і подарунки від тебе (🎁)
          — переходять.
        </p>
      )}
      {changed && wanted === 'test' && saved === 'live' && (
        <p className={styles.warn}>
          ⚠️ Нові оплати підуть у sandbox, але <b>{charging.live} бойових підписок</b> і далі списуватимуть гроші — перемикання їх не зупиняє. Сім’ї з
          бойовою підпискою в тестовому режимі побачать пейвол, доки не повернеш продакшн.
        </p>
      )}
      {changed && wanted === 'off' && (
        <p className={styles.warn}>
          ⚠️ Після збереження вимкнеться все, що стосується оплати: сторінка цін і посилання на неї, вікно з планами й оплата в кабінеті батьків, вибір
          і зміна плану, портал Stripe — і Pulsar Kids стане повністю безкоштовним для всіх.
          {charging.live + charging.test > 0 && (
            <>
              {' '}
              <b>
                Але підписки в Stripe продовжать списувати гроші ({charging.live} бойових, {charging.test} тестових) — вимкнення їх не скасовує.
              </b>{' '}
              Скасуй їх у Stripe (Billing → Subscriptions), якщо треба.
            </>
          )}
        </p>
      )}
      {note && <p className={note.ok ? styles.noteOk : styles.noteErr}>{note.text}</p>}
      {changed && <SaveBar busy={busy} onSave={() => void save()} onCancel={() => setWanted(saved)} />}
    </div>
  );
}

/** The environment variables of each side of Stripe on the server (`.secrets/aws/api.env`, uploaded by `scripts/deploy.sh prod env`). */
const SIDE_VARS: Record<StripeMode, { secret: string; publishable: string; webhook: string }> = {
  test: { secret: 'STRIPE_SECRET_KEY', publishable: 'STRIPE_PUBLISHABLE_KEY', webhook: 'STRIPE_WEBHOOK_SECRET' },
  live: { secret: 'STRIPE_LIVE_SECRET_KEY', publishable: 'STRIPE_LIVE_PUBLISHABLE_KEY', webhook: 'STRIPE_LIVE_WEBHOOK_SECRET' },
};

/** One side of Stripe: its keys, the account they open, and what its catalogue holds. */
function StripeSide({ mode, side, chosen }: { mode: StripeMode; side: StripeSideStatus | undefined; chosen: boolean }) {
  const vars = SIDE_VARS[mode];
  const dashboard = `https://dashboard.stripe.com/${side?.account?.id ? `${side.account.id}/` : ''}${mode === 'live' ? '' : 'test/'}`;
  const check = (ok: boolean | undefined, text: ReactNode) => (
    <li className={ok ? styles.checkOk : styles.checkNo}>
      <span aria-hidden>{ok ? '✓' : '✗'}</span> {text}
    </li>
  );
  return (
    <div className={chosen ? `${styles.stripeSide} ${styles.stripeSideChosen}` : styles.stripeSide}>
      <h3>
        {mode === 'live' ? '💰 Продакшн' : '🧪 Тестовий (sandbox)'}
        {chosen && <span className={styles.pillOn}>вибрано</span>}
      </h3>
      <ul className={styles.checks}>
        {check(side?.keys?.secret, <>секретний ключ <code>{vars.secret}</code></>)}
        {check(side?.keys?.publishable, <>публічний ключ <code>{vars.publishable}</code></>)}
        {check(side?.keys?.webhook, <>секрет вебхука <code>{vars.webhook}</code></>)}
        {side?.configured && side.ok === false && check(false, <>Stripe не прийняв ключ: {side.detail}</>)}
        {side?.ok && check(true, <>акаунт <code>{side.account?.id}</code>{side.account?.name ? ` (${side.account.name})` : ''}{side.account?.country ? `, ${side.account.country}` : ''}</>)}
        {side?.ok && mode === 'live' && check(side.charges, side.charges ? 'акаунт активовано — Stripe приймає платежі' : <>акаунт не активовано — заверши активацію в <a href={`${dashboard}account/onboarding`} target="_blank" rel="noreferrer">Stripe ↗</a></>)}
        {side?.ok && check(!!side.plans, side.plans ? `планів у каталозі: ${side.plans}; регіони: ${side.regions?.join(', ')}` : <>немає планів — запусти <code>node scripts/stripe-setup.mjs{mode === 'live' ? ' --live' : ''}</code></>)}
      </ul>
      {side?.ok && (
        <p className={styles.meta}>
          <a href={`${dashboard}products`} target="_blank" rel="noreferrer">
            Product catalog ↗
          </a>{' '}
          ·{' '}
          <a href={`${dashboard}coupons`} target="_blank" rel="noreferrer">
            Coupons ↗
          </a>{' '}
          ·{' '}
          <a href={`${dashboard}workbench/webhooks`} target="_blank" rel="noreferrer">
            Webhooks ↗
          </a>
        </p>
      )}
    </div>
  );
}

/**
 * The connection to Stripe, read-only: both sides — the sandbox and real money —
 * with their keys, the account each opens, and what each catalogue holds; the
 * plans are edited in Stripe itself. No key ever leaves the server.
 */
function StripeStatus({ adminKey }: { adminKey: string }) {
  const [status, setStatus] = useState<BillingStatus | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    setStatus(null);
    try {
      setStatus(await adminApi.billingStatus(adminKey));
    } catch (err) {
      setError(errorText(err));
    }
  }, [adminKey]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div className={styles.editor}>
      <h2>
        <TitleWithInfo
          label="Stripe"
          info={
            <>
              Плани, ціни й «що входить» живуть у Stripe, окремо в кожному режимі — сторінка цін і гра беруть їх із вибраного (за 5 хвилин після зміни).
              Ключі задаються на сервері (<code>.secrets/aws/api.env</code> → <code>./scripts/deploy.sh prod env</code>), сюди вони не потрапляють.
            </>
          }
        >
          🔌 Stripe
        </TitleWithInfo>
      </h2>
      {error && <p className={styles.noteErr}>{error}</p>}
      {!status && !error && <p className={styles.meta}>Перевіряю з’єднання…</p>}
      {status && (
        <div className={styles.sides}>
          {(['test', 'live'] as const).map((mode) => (
            <StripeSide key={mode} mode={mode} side={status.modes?.[mode]} chosen={status.mode === mode} />
          ))}
        </div>
      )}
      <div className={styles.actions}>
        <button type="button" className={styles.btn} onClick={() => void load()}>
          Перевірити ще раз
        </button>
      </div>
    </div>
  );
}

/**
 * `/admin/settings` — the main settings, kept in the database (`wk_settings`): the paid mode (one switch for
 * everything about paying), the look of the site and the paywall (`ShowcaseStyle`) and the connection to Stripe. The trial game's length, its voice and the stress tester
 * were removed on 2026-11-26 (the owner): no guest plays since 2026-11-24.
 */
function MainSettings({ adminKey }: { adminKey: string }) {
  const [settings, setSettings] = useState<ProductSettings | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      setSettings((await adminApi.getSettings(adminKey)).settings);
    } catch (err) {
      setError(errorText(err));
    }
  }, [adminKey]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div className={styles.page}>
      <PageHead icon="gear" title="Основні налаштування" />

      {error && <p className={styles.noteErr}>{error}</p>}

      {settings && (
        <section className={styles.gamesSection}>
          <BillingSwitch adminKey={adminKey} settings={settings} onSaved={setSettings} />
          <InactiveSwitch adminKey={adminKey} />
          <ShowcaseStyle adminKey={adminKey} />
        </section>
      )}

      <section className={styles.gamesSection}>
        <StripeStatus key={settings ? `${settings.paidMode}:${settings.stripeMode}` : ''} adminKey={adminKey} />
      </section>

      <LanguageRules adminKey={adminKey} />
    </div>
  );
}

/** The languages offered by country: part of the rules of availability, which are saved whole. */
function LanguageRules({ adminKey }: { adminKey: string }) {
  const [kept, setKept] = useState<AvailabilityRules | null>(null);
  const [langRules, setLangRules] = useState<AvailabilityRules['langRules']>([]);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    adminApi.getAvailability(adminKey).then(
      ({ availability }) => {
        setKept(availability);
        setLangRules(availability.langRules);
      },
      (err) => setNote({ ok: false, text: errorText(err) }),
    );
  }, [adminKey]);

  if (!kept) return note && <p className={styles.noteErr}>{note.text}</p>;
  const dirty = rulesChanged(kept, { ...kept, langRules }) > 0;
  const save = async () => {
    setBusy(true);
    setNote(null);
    try {
      // The games' rules are another page's: sent as they are now, not as they were when this one opened.
      const { availability: now } = await adminApi.getAvailability(adminKey);
      const { availability } = await adminApi.saveAvailability(adminKey, { ...now, langRules });
      setKept(availability);
      setLangRules(availability.langRules);
      setNote({ ok: true, text: '✓ Збережено. Гра побачить зміни протягом хвилини.' });
    } catch (err) {
      setNote({ ok: false, text: errorText(err) });
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      <Languages rules={langRules} regions={kept.regions} onChange={setLangRules} />
      {note && !dirty && <p className={note.ok ? styles.noteOk : styles.noteErr}>{note.text}</p>}
      {note && dirty && !note.ok && <p className={styles.noteErr}>{note.text}</p>}
      {dirty && unfinished({ ...kept, items: {}, langRules }) && <p className={styles.warn}>Правило без місця або без жодної мови не збережеться.</p>}
      {dirty && (
        <div className={styles.actions}>
          <button type="button" className={styles.btn} disabled={busy} onClick={() => setLangRules(kept.langRules)}>
            Скасувати
          </button>
          <button type="button" className={styles.btnPrimary} disabled={busy} onClick={() => void save()}>
            {busy && <Spinner />} Зберегти мови
          </button>
        </div>
      )}
    </>
  );
}

/**
 * `/admin/settings/*` — everything the owner sets for the whole product, a page
 * each: the main settings (paying, the look, Stripe), the Google Speech keys, the plans, what is offered where and the showcase
 * (what each period of Family offers, and the campaigns that switch it by time).
 */
/** «Розсилка»: every programme of letters, each switched on or off for all accounts at once. */
function MailingSettings({ adminKey }: { adminKey: string }) {
  return (
    <div className={styles.page}>
      <PageHead icon="mail" title="Розсилка" />
      <section className={styles.gamesSection}>
        <EngagementSwitch adminKey={adminKey} />
        <ProgrammesSwitch adminKey={adminKey} />
        <DiscoverSwitch adminKey={adminKey} />
        <RhythmSwitch adminKey={adminKey} />
      </section>
    </div>
  );
}

export function SettingsPage({ adminKey }: { adminKey: string }) {
  return (
    <Routes>
      <Route index element={<MainSettings adminKey={adminKey} />} />
      <Route path="speech" element={<SpeechPage adminKey={adminKey} />} />
      <Route path="mailing" element={<MailingSettings adminKey={adminKey} />} />
      <Route path="availability" element={<Navigate to="/admin/settings/plans?tab=games" replace />} />
      <Route path="plans" element={<PlansPage adminKey={adminKey} />} />
      <Route path="showcase" element={<Navigate to="/admin/settings/plans" replace />} />
    </Routes>
  );
}
