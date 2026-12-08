import { useCallback, useEffect, useRef, useState } from 'react';
import { adminApi, type ErasureItem, type ErasureStepId, type ErasureStepView } from '@/core/account/api/client';
import { errorText } from './shared';
import admin from './Admin.module.css';
import styles from './ErasureWizard.module.css';

/** What each step deletes and where — the owner reads it before anything is touched. */
const STEPS: Record<ErasureStepId, { title: string; where: string; what: string; manual: string }> = {
  stripe_subscriptions: {
    title: 'Підписки Stripe',
    where: 'Stripe',
    what: 'Скасовує підписки одразу (тестова й бойова сторони), щоб Stripe більше нічого не списував.',
    manual: 'Вручну: Stripe → Subscriptions → підписка → Cancel subscription → «Immediately».',
  },
  stripe_customers: {
    title: 'Клієнти Stripe',
    where: 'Stripe',
    what: 'Видаляє клієнта (картку, адресу, ім’я). Рахунки Stripe зберігає сам — цього вимагає податковий закон.',
    manual: 'Вручну: Stripe → Customers → клієнт → ⋯ → Delete customer.',
  },
  auth0: {
    title: 'Користувачі Auth0',
    where: 'Auth0',
    what: 'Видаляє всіх користувачів Auth0 з цією адресою (пароль, Google…), щоб із неї можна було зареєструватися заново.',
    manual: 'Вручну: Auth0 → User Management → Users → пошук за email → Delete.',
  },
  brevo: {
    title: 'Контакт Brevo',
    where: 'Brevo',
    what: 'Скасовує листи, які ще чекають відправки, і видаляє контакт (а з ним усі розсилки — списки «Новини», «Аркуші», «Звіт про дитину»… — і місце в сценаріях) та журнал листів Brevo до цієї адреси.',
    manual: 'Вручну: Brevo → Contacts → пошук за email → Delete.',
  },
  letters: {
    title: 'Журнал листів',
    where: 'Пошта (наша база)',
    what: 'Стирає всі листи до цієї адреси й від неї в розділі «📬 Пошта».',
    manual: 'Цей крок можна виконати лише тут.',
  },
  invitations: {
    title: 'Запрошення інших сімей',
    where: 'Наша база',
    what: 'Стирає цю адресу й ім’я із запрошень, які надсилали інші сім’ї (самі запрошення лишаються в них).',
    manual: 'Цей крок можна виконати лише тут.',
  },
  account: {
    title: 'Акаунт і діти',
    where: 'Наша база',
    what: 'Видаляє акаунт, дітей, їхній прогрес, світ, час гри, чергу листів і дайджести. Останній крок: після нього адреса тут уже невідома.',
    manual: 'Цей крок можна виконати лише тут.',
  },
};
const ORDER = Object.keys(STEPS) as ErasureStepId[];

const STATUS: Record<ErasureStepView['status'] | 'running', { icon: string; text: string; className: string }> = {
  pending: { icon: '⏳', text: 'є що видалити', className: styles.statusPending },
  done: { icon: '✅', text: 'чисто', className: styles.statusDone },
  failed: { icon: '❌', text: 'помилка', className: styles.statusFailed },
  off: { icon: '⚪', text: 'не налаштовано на сервері', className: styles.statusOff },
  running: { icon: '🔄', text: 'виконується…', className: styles.statusRunning },
};

/** Stripe's words for a subscription or a customer, as the owner reads them. */
const STRIPE_STATUS: Record<string, string> = {
  active: 'активна',
  trialing: 'тріал',
  past_due: 'прострочена',
  unpaid: 'не оплачена',
  incomplete: 'не завершена',
  incomplete_expired: 'прострочена (закрита)',
  paused: 'на паузі',
  canceled: 'скасована',
  gone: 'вже немає в Stripe',
  deleted: 'видалено',
};

function stripeLink(item: ErasureItem, kind: 'subscriptions' | 'customers'): string {
  return `https://dashboard.stripe.com/${item.mode === 'live' ? '' : 'test/'}${kind}/${item.id}`;
}

function errorWords(error: string): string {
  if (error.startsWith('steps_left')) {
    const left = error.split(':')[1]?.split(',').map((s) => STEPS[s.trim() as ErasureStepId]?.title ?? s.trim()) ?? [];
    return `Спершу мають бути чистими інші кроки: ${left.join(', ')}. Або видаліть акаунт попри це (нижче).`;
  }
  if (error === 'auth0_mgmt_not_configured') return 'На сервері не задано AUTH0_MGMT_* (scripts/auth0/mgmt-app.sh, потім deploy env). Видаліть користувача в Auth0 вручну.';
  if (error.includes('stripe_key_not_set')) return `Ключ цієї сторони Stripe на сервері не задано — видаліть вручну в Stripe. (${error})`;
  return error;
}

function StepItems({ view }: { view: ErasureStepView }) {
  if (view.step === 'stripe_subscriptions' || view.step === 'stripe_customers') {
    if (view.items.length === 0) return <p className={styles.none}>Нічого в Stripe не записано за цим акаунтом.</p>;
    const kind = view.step === 'stripe_subscriptions' ? 'subscriptions' : 'customers';
    return (
      <ul className={styles.items}>
        {view.items.map((item) => (
          <li key={`${item.mode}:${item.id}`}>
            <span className={item.mode === 'live' ? styles.live : styles.test}>{item.mode === 'live' ? 'бойовий' : 'тест'}</span>{' '}
            <a href={stripeLink(item, kind)} target="_blank" rel="noreferrer">
              <code>{item.id}</code>
            </a>{' '}
            — {item.status ? STRIPE_STATUS[item.status] ?? item.status : 'стан невідомий'}
          </li>
        ))}
      </ul>
    );
  }
  if (view.step === 'auth0') {
    if (view.status === 'off') return null;
    if (view.items.length === 0) return <p className={styles.none}>Користувачів з цією адресою в Auth0 немає.</p>;
    return (
      <ul className={styles.items}>
        {view.items.map((item) => (
          <li key={item.id}>
            <code>{item.id}</code>
          </li>
        ))}
      </ul>
    );
  }
  if (view.step === 'brevo') {
    if (view.status === 'off') return null;
    if (view.items.length === 0) return <p className={styles.none}>Контакту з цією адресою в Brevo немає.</p>;
    return (
      <p className={styles.none}>
        <code>{view.items[0].email}</code>
      </p>
    );
  }
  if (view.step === 'account') {
    const a = view.items[0];
    if (!a) return null;
    return (
      <p className={styles.none}>
        <code>{a.email}</code> · дітей: {a.children ?? 0} · листів у черзі: {a.letters ?? 0} · тижнів дайджестів: {a.digests ?? 0}
      </p>
    );
  }
  return <p className={styles.none}>{view.count ? `Записів: ${view.count}` : 'Записів немає.'}</p>;
}

interface LogLine {
  at: Date;
  step: ErasureStepId | null;
  text: string;
  ok: boolean;
}

/**
 * Deleting an account, step by step: what is deleted where, the state of every step read from Stripe, Auth0 and our
 * tables, each step taken alone or all of them in turn — stopping at the first that fails, with its reason, so it can
 * be taken again (or done by hand in Stripe's / Auth0's dashboard and checked again). The account is the last step.
 */
export function ErasureWizard({ adminKey, parentId, email, onClose }: { adminKey: string; parentId: number; email: string; onClose: (gone: boolean) => void }) {
  const [views, setViews] = useState<Partial<Record<ErasureStepId, ErasureStepView>>>({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [running, setRunning] = useState<ErasureStepId | null>(null);
  const [auto, setAuto] = useState(false);
  const [stoppedAt, setStoppedAt] = useState<ErasureStepId | null>(null);
  const [agreed, setAgreed] = useState(false);
  const [forceAgreed, setForceAgreed] = useState(false);
  const [gone, setGone] = useState(false);
  const [log, setLog] = useState<LogLine[]>([]);
  const stop = useRef(false);

  const note = (step: ErasureStepId | null, text: string, ok: boolean) => setLog((l) => [...l, { at: new Date(), step, text, ok }]);

  const reload = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const plan = await adminApi.erasurePlan(adminKey, parentId);
      setViews(Object.fromEntries(plan.steps.map((s) => [s.step, s])));
    } catch (err) {
      setLoadError(errorText(err));
    } finally {
      setLoading(false);
    }
  }, [adminKey, parentId]);

  useEffect(() => {
    void reload();
  }, [reload]);

  /** One step; answers whether it is clean now. */
  const take = async (step: ErasureStepId, force = false): Promise<boolean> => {
    setRunning(step);
    note(step, `${STEPS[step].title}: виконую…`, true);
    try {
      const { step: view, gone: accountGone } = await adminApi.erasureStep(adminKey, parentId, step, force);
      setViews((v) => ({ ...v, [step]: view }));
      if (accountGone) {
        setGone(true);
        note(step, 'Акаунт видалено.', true);
        return true;
      }
      const ok = view.status === 'done';
      note(step, ok ? `${STEPS[step].title}: ✅ чисто` : `${STEPS[step].title}: ${STATUS[view.status].icon} ${view.error ? errorWords(view.error) : STATUS[view.status].text}`, ok);
      return ok;
    } catch (err) {
      const why = errorText(err);
      setViews((v) => ({ ...v, [step]: { step, status: 'failed', items: v[step]?.items ?? [], count: v[step]?.count ?? null, error: why } }));
      note(step, `${STEPS[step].title}: ❌ ${why}`, false);
      return false;
    } finally {
      setRunning(null);
    }
  };

  /** Every step that is not clean, in order, from the first such; stops at the first failure. */
  const runAll = async () => {
    stop.current = false;
    setAuto(true);
    setStoppedAt(null);
    for (const step of ORDER) {
      if (stop.current) break;
      const view = views[step];
      if (step !== 'account' && view?.status === 'done') continue;
      if (step !== 'account' && view?.status === 'off') {
        note(step, `${STEPS[step].title}: ⚪ не налаштовано — пропущено, зупиняюся перед акаунтом`, false);
        setStoppedAt(step);
        break;
      }
      const ok = await take(step);
      if (!ok) {
        setStoppedAt(step);
        break;
      }
    }
    setAuto(false);
  };

  const steps = ORDER.map((id) => views[id]).filter((v): v is ErasureStepView => Boolean(v));
  const othersClean = steps.filter((v) => v.step !== 'account').every((v) => v.status === 'done');
  const busy = running !== null || auto;
  const unfinished = ORDER.filter((id) => id !== 'account' && views[id] && views[id]?.status !== 'done');
  const firstLeft = ORDER.find((id) => id !== 'account' && views[id] && views[id]?.status !== 'done');

  return (
    <div className={styles.backdrop} role="dialog" aria-modal="true" aria-labelledby="erasure-title">
      <div className={styles.dialog}>
        <header className={styles.head}>
          <h2 id="erasure-title">🗑️ Видалення акаунта</h2>
          <button type="button" className={admin.btn} onClick={() => onClose(gone)} disabled={busy} aria-label="Закрити">
            ✕
          </button>
        </header>
        <p className={styles.lead}>
          <strong>{email}</strong> · #{parentId}. Кожен крок перевіряється наживо в Stripe, Auth0 і нашій базі. Крок можна виконати окремо, повторити після
          помилки або зробити вручну в Stripe/Auth0 і натиснути «Перевірити ще раз». Залишаються тільки оплачені рахунки (податковий закон) і листи із
          сайту в «Зверненнях».
        </p>

        {loadError && !gone && <p className={admin.noteErr}>Не вдалося прочитати стан: {loadError}</p>}
        {gone && unfinished.length === 0 && <p className={admin.noteOk}>✅ Акаунт {email} видалено повністю.</p>}
        {gone && unfinished.length > 0 && (
          <p className={admin.noteErr}>
            Акаунт {email} видалено, але не виконано: {unfinished.map((id) => STEPS[id].title).join(', ')}. Доробіть їх вручну (підказки — у кроках нижче):
            адреса тут уже невідома, тож повторити їх звідси не можна.
          </p>
        )}

        <ol className={styles.steps}>
          {ORDER.map((id, i) => {
            const view = views[id];
            const info = STEPS[id];
            const state = running === id ? STATUS.running : view ? STATUS[view.status] : null;
            const isAccount = id === 'account';
            const doneNow = gone || view?.status === 'done';
            return (
              <li key={id} className={`${styles.step} ${stoppedAt === id ? styles.stepStopped : ''}`}>
                <div className={styles.stepHead}>
                  <span className={styles.num}>{i + 1}</span>
                  <div className={styles.stepTitle}>
                    <strong>{info.title}</strong>
                    <span className={styles.where}>{info.where}</span>
                  </div>
                  {state && (
                    <span className={`${styles.status} ${isAccount && gone ? styles.statusDone : state.className}`}>
                      {isAccount && gone ? '✅ видалено' : `${state.icon} ${isAccount && view?.status === 'pending' && running !== id ? 'чекає' : state.text}`}
                    </span>
                  )}
                </div>
                <p className={styles.what}>{info.what}</p>
                {view && !(isAccount && gone) && <StepItems view={view} />}
                {view?.error && (
                  <div className={styles.error}>
                    <strong>Причина:</strong> {errorWords(view.error)}
                    <div className={styles.manual}>{info.manual}</div>
                  </div>
                )}
                {!gone && view && !doneNow && !isAccount && (
                  <div className={styles.stepActions}>
                    <button type="button" className={admin.btn} disabled={busy || view.status === 'off'} onClick={() => void take(id)}>
                      {view.status === 'failed' ? '↻ Повторити крок' : '▶ Виконати лише цей крок'}
                    </button>
                  </div>
                )}
                {!gone && isAccount && view && (
                  <div className={styles.stepActions}>
                    <button type="button" className={admin.btnDanger} disabled={busy || !othersClean || !agreed} onClick={() => void take('account')}>
                      Видалити акаунт
                    </button>
                    {!othersClean && (
                      <label className={styles.force}>
                        <input type="checkbox" checked={forceAgreed} onChange={(e) => setForceAgreed(e.target.checked)} disabled={busy} />
                        <span>Видалити попри незавершені кроки (я доробив їх вручну або свідомо лишаю)</span>
                      </label>
                    )}
                    {!othersClean && (
                      <button type="button" className={admin.btnDanger} disabled={busy || !forceAgreed || !agreed} onClick={() => void take('account', true)}>
                        Видалити акаунт попри це
                      </button>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ol>

        {!gone && (
          <footer className={styles.foot}>
            <label className={styles.agree}>
              <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} disabled={busy} />
              <span>Розумію: видалене не повернути.</span>
            </label>
            <div className={styles.footButtons}>
              <button type="button" className={admin.btn} disabled={busy || loading} onClick={() => void reload()}>
                🔄 Перевірити ще раз
              </button>
              {auto ? (
                <button type="button" className={admin.btn} onClick={() => (stop.current = true)}>
                  ⏸ Зупинити після цього кроку
                </button>
              ) : (
                <button type="button" className={admin.btnDanger} disabled={busy || loading || !agreed || steps.length === 0} onClick={() => void runAll()}>
                  {stoppedAt ? `▶ Продовжити з кроку «${STEPS[firstLeft ?? 'account'].title}»` : '▶ Видалити все по черзі'}
                </button>
              )}
            </div>
            {stoppedAt && (
              <p className={admin.noteErr}>
                Зупинено на кроці «{STEPS[stoppedAt].title}». Причина — у кроці вище. Виправте, повторіть цей крок або зробіть його вручну й натисніть «Перевірити
                ще раз», потім — «Продовжити».
              </p>
            )}
          </footer>
        )}

        {log.length > 0 && (
          <section className={styles.log}>
            <h3>Журнал</h3>
            <ul>
              {log.map((line, i) => (
                <li key={i} className={line.ok ? undefined : styles.logBad}>
                  <time>{line.at.toLocaleTimeString('uk-UA')}</time> {line.text}
                </li>
              ))}
            </ul>
          </section>
        )}
        {gone && (
          <div className={styles.footButtons}>
            <button type="button" className={admin.btn} onClick={() => onClose(true)}>
              Готово
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
