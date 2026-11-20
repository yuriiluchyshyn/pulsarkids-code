import { useCallback, useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { adminApi, type BillingStatus, type ProductSettings, type SettingsChange, type StripeMode, type StripeSideStatus } from '@/core/account/api/client';
import { errorText } from './shared';
import { siteOrigin, trialUrl } from './links';
import { Route, Routes } from 'react-router-dom';
import { SpeechPage } from './SpeechPage';
import { AvailabilityPage } from './AvailabilityPage';
import { Tabs } from './Table';
import { StressTester } from './StressTester';
import { VoicePicker } from './VoicePicker';
import styles from './Admin.module.css';

/**
 * The trial game's voice: its own Google key and a switch. On — whoever plays
 * the trial hears the natural voice, with the stresses of the dictionary; off —
 * the browser's own voice reads, and nothing is stressed.
 */
function TrialVoice({ adminKey, settings, onSaved }: { adminKey: string; settings: ProductSettings; onSaved: (next: ProductSettings) => void }) {
  const trial = settings.trialSpeech;
  const [enabled, setEnabled] = useState(trial.enabled);
  const [key, setKey] = useState('');
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const changed = enabled !== trial.enabled || key.trim() !== '';
  const keyless = enabled && !trial.readable && key.trim() === '';

  const save = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setNote(null);
    try {
      const next = (await adminApi.saveSettings(adminKey, { trialSpeech: { enabled, key: key.trim() } })).settings;
      onSaved(next);
      setEnabled(next.trialSpeech.enabled);
      setKey('');
      setNote({ ok: true, text: '✓ Збережено' });
    } catch (err) {
      setNote({ ok: false, text: errorText(err) });
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className={styles.editor} onSubmit={save}>
      <h2>🗣️ Голос пробної гри</h2>
      <p className={styles.meta}>
        Увімкнено — усі, хто грає пробну гру, чують природний голос Google з наголосами зі словника. Вимкнено — читає
        голос браузера, і наголоси не враховуються. Кожну фразу сервер озвучує один раз і далі бере з кешу; один
        відвідувач може замовити не більше кількох сотень нових фраз на годину.
      </p>
      <div className={styles.fields}>
        <label className={styles.field}>
          <span>API-ключ Google Cloud (Text-to-Speech)</span>
          <input
            type="password"
            autoComplete="off"
            value={key}
            onChange={(e) => setKey(e.target.value)}
            placeholder={trial.readable ? `збережено ${trial.keyHint} — введи новий, щоб замінити` : 'AIza…'}
          />
        </label>
      </div>
      <label className={styles.radio}>
        <input type="checkbox" checked={enabled} onChange={(e) => setEnabled(e.target.checked)} />
        <span>
          <b>Увімкнути голос Google у пробній грі</b>
        </span>
      </label>
      {keyless && <p className={styles.noteErr}>Щоб увімкнути, введи ключ.</p>}
      <div className={styles.actions}>
        <button type="submit" className={styles.btnPrimary} disabled={busy || !changed || keyless}>
          {busy ? 'Зберігаю…' : 'Зберегти'}
        </button>
        {note && <span className={note.ok ? styles.noteOk : styles.noteErr}>{note.text}</span>}
      </div>
    </form>
  );
}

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

  const save = async (e: FormEvent) => {
    e.preventDefault();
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
    <form className={styles.editor} onSubmit={save}>
      <h2>
        💳 Білінг — {current.icon} {current.label.toLowerCase()}
      </h2>
      <p className={styles.meta}>
        Увімкнений білінг — це сторінка цін на сайті (
        <a href={`${siteOrigin()}/pricing/`} target="_blank" rel="noreferrer">
          <code>/pricing/</code>
        </a>
        ), пейвол, оплата й ліміт безкоштовного плану в грі. Зміна діє на сайті й у грі протягом пів хвилини.
      </p>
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
      <div className={styles.actions}>
        <button type="submit" className={styles.btnPrimary} disabled={busy || !changed}>
          {busy ? 'Зберігаю…' : 'Зберегти'}
        </button>
        {changed && (
          <button type="button" className={styles.btn} disabled={busy} onClick={() => setWanted(saved)}>
            Скасувати
          </button>
        )}
        {note && <span className={note.ok ? styles.noteOk : styles.noteErr}>{note.text}</span>}
      </div>
    </form>
  );
}

/**
 * The letters with invoices: after every payment Stripe makes an invoice (its
 * number, PDF, page) and the API mails its links to the family (`invoice.paid`
 * → `InvoiceService`). On by default; the owner may switch the letters off —
 * the invoices are still made and kept.
 */
function InvoiceEmails({ adminKey, settings, onSaved }: { adminKey: string; settings: ProductSettings; onSaved: (next: ProductSettings) => void }) {
  const saved = settings.invoiceEmails !== false;
  const [wanted, setWanted] = useState(saved);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const changed = wanted !== saved;

  useEffect(() => setWanted(saved), [saved]);

  const save = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setNote(null);
    try {
      const next = (await adminApi.saveSettings(adminKey, { invoiceEmails: wanted })).settings;
      onSaved(next);
      if (next.invoiceEmails !== wanted) setNote({ ok: false, text: 'Сервер не зберіг перемикач — схоже, запущено стару версію API.' });
      else setNote({ ok: true, text: '✓ Збережено' });
    } catch (err) {
      setNote({ ok: false, text: errorText(err) });
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className={styles.editor} onSubmit={save}>
      <h2>🧾 Рахунки на пошту {saved ? '— надсилаються' : '— не надсилаються'}</h2>
      <p className={styles.meta}>
        Після кожної оплати Stripe створює рахунок (номер, PDF, сторінка рахунку), і сім’я отримує лист із посиланнями
        на нього — мовою сторінки, на якій платила. Пробний період (рахунок на 0) листа не дає. Рахунки створюються й
        зберігаються в будь-якому разі; перемикач стосується лише листів.
      </p>
      <label className={styles.radio}>
        <input
          type="checkbox"
          checked={wanted}
          disabled={busy}
          onChange={(e) => {
            setWanted(e.target.checked);
            setNote(null);
          }}
        />
        <span>
          <b>Надсилати рахунок на пошту після кожної оплати</b>
        </span>
      </label>
      {changed && !wanted && <p className={styles.warn}>⚠️ Після збереження сім’ї більше не отримуватимуть листів із рахунками. Самі рахунки можна буде знайти в Stripe і в порталі клієнта.</p>}
      <div className={styles.actions}>
        <button type="submit" className={styles.btnPrimary} disabled={busy || !changed}>
          {busy ? 'Зберігаю…' : 'Зберегти'}
        </button>
        {changed && (
          <button type="button" className={styles.btn} disabled={busy} onClick={() => setWanted(saved)}>
            Скасувати
          </button>
        )}
        {note && <span className={note.ok ? styles.noteOk : styles.noteErr}>{note.text}</span>}
      </div>
    </form>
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
    <div className={chosen ? `${styles.side} ${styles.sideChosen}` : styles.side}>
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
      <h2>🔌 Stripe</h2>
      {error && <p className={styles.noteErr}>{error}</p>}
      {!status && !error && <p className={styles.meta}>Перевіряю з’єднання…</p>}
      {status && (
        <div className={styles.sides}>
          {(['test', 'live'] as const).map((mode) => (
            <StripeSide key={mode} mode={mode} side={status.modes?.[mode]} chosen={status.mode === mode} />
          ))}
        </div>
      )}
      <p className={styles.meta}>
        Плани, ціни й «що входить» живуть у Stripe, окремо в кожному режимі — сторінка цін і гра беруть їх із вибраного (за 5 хвилин після зміни).
        Ключі задаються на сервері (<code>.secrets/aws/api.env</code> → <code>./scripts/deploy.sh prod env</code>), сюди вони не потрапляють.
      </p>
      <div className={styles.actions}>
        <button type="button" className={styles.btn} onClick={() => void load()}>
          Перевірити ще раз
        </button>
      </div>
    </div>
  );
}

/**
 * `/admin/settings` — the main settings, kept in the database (`wk_settings`):
 * the paid mode (one switch for everything about paying) and the connection to Stripe,
 * the voice each language is read in, and the trial game — how long it lasts and its voice.
 */
function MainSettings({ adminKey }: { adminKey: string }) {
  const [settings, setSettings] = useState<ProductSettings | null>(null);
  const [minutes, setMinutes] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  const show = (next: ProductSettings) => {
    setSettings(next);
    setMinutes(String(next.demoMinutes));
  };

  const load = useCallback(async () => {
    setError(null);
    try {
      show((await adminApi.getSettings(adminKey)).settings);
    } catch (err) {
      setError(errorText(err));
    }
  }, [adminKey]);

  useEffect(() => {
    void load();
  }, [load]);

  const value = Number(minutes);
  const valid = settings !== null && Number.isInteger(value) && value >= settings.demoMinutesMin && value <= settings.demoMinutesMax;
  const changed = settings !== null && value !== settings.demoMinutes;

  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (!valid) return;
    setBusy(true);
    setError(null);
    setSaved(false);
    try {
      show((await adminApi.saveSettings(adminKey, { demoMinutes: value })).settings);
      setSaved(true);
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1>⚙️ Основні налаштування</h1>
      </header>

      {error && <p className={styles.noteErr}>{error}</p>}

      {settings && (
        <section className={styles.gamesSection}>
          <BillingSwitch adminKey={adminKey} settings={settings} onSaved={show} />
        </section>
      )}

      {settings && (
        <section className={styles.gamesSection}>
          <InvoiceEmails adminKey={adminKey} settings={settings} onSaved={show} />
        </section>
      )}

      <section className={styles.gamesSection}>
        <StripeStatus key={settings ? `${settings.paidMode}:${settings.stripeMode}` : ''} adminKey={adminKey} />
      </section>

      {settings && (
        <section className={styles.gamesSection}>
          <VoicePicker adminKey={adminKey} settings={settings} onSaved={show} />
        </section>
      )}

      <section className={styles.gamesSection}>
        <form className={styles.editor} onSubmit={save}>
          <h2>🚀 Пробна гра</h2>
          <p className={styles.meta}>
            Гра без акаунта за адресою <code>{trialUrl()}</code>. Коли час спливає, гра зупиняється — навіть посеред
            завдання — і дитину просять покликати батьків, щоб ті створили акаунт. Набране в пробній грі не
            зберігається.
          </p>
          <div className={styles.fields}>
            <label className={styles.field}>
              Тривалість пробної гри, хвилин
              <input
                type="number"
                inputMode="numeric"
                min={settings?.demoMinutesMin ?? 1}
                max={settings?.demoMinutesMax ?? 60}
                step={1}
                value={minutes}
                disabled={settings === null}
                onChange={(e) => {
                  setMinutes(e.target.value);
                  setSaved(false);
                }}
              />
            </label>
          </div>
          {settings && (
            <p className={styles.meta}>
              Від {settings.demoMinutesMin} до {settings.demoMinutesMax} хвилин, за замовчуванням —{' '}
              {settings.demoMinutesDefault}. Нове значення діє для тих, хто відкриє пробну гру після збереження.
            </p>
          )}
          <div className={styles.actions}>
            <button type="submit" className={styles.btnPrimary} disabled={busy || !valid || !changed}>
              {busy ? 'Зберігаю…' : 'Зберегти'}
            </button>
            {settings && value !== settings.demoMinutesDefault && (
              <button type="button" className={styles.btn} onClick={() => setMinutes(String(settings.demoMinutesDefault))}>
                Повернути {settings.demoMinutesDefault} хв
              </button>
            )}
            {saved && <span className={styles.noteOk}>✓ Збережено</span>}
          </div>
        </form>
      </section>

      {settings && (
        <section className={styles.gamesSection}>
          <TrialVoice adminKey={adminKey} settings={settings} onSaved={show} />
        </section>
      )}

      {settings && (
        <section className={styles.gamesSection}>
          <StressTester adminKey={adminKey} trialReady={settings.trialSpeech.readable} />
        </section>
      )}
    </div>
  );
}

const TABS = [
  { to: '/admin/settings', label: '⚙️ Основне' },
  { to: '/admin/settings/speech', label: '🗣️ Google Speech' },
  { to: '/admin/settings/availability', label: '🌍 Доступність' },
];

/**
 * `/admin/settings/*` — everything the owner sets for the whole product, a tab
 * each: the main settings (voices, the trial game), the Google Speech keys, what is offered where.
 */
export function SettingsPage({ adminKey }: { adminKey: string }) {
  return (
    <>
      <Tabs label="Налаштування" tabs={TABS} />
      <Routes>
        <Route index element={<MainSettings adminKey={adminKey} />} />
        <Route path="speech" element={<SpeechPage adminKey={adminKey} />} />
        <Route path="availability" element={<AvailabilityPage adminKey={adminKey} />} />
      </Routes>
    </>
  );
}
