import { themeOf } from '@/core/theme/localTheme';
import { useCallback, useEffect, useMemo, useState, type MouseEvent, type ReactNode } from 'react';
import { ApiError, adminApi, type AdminAccount, type AdminChild, type AdminPlan, type GiftMonths, type SpeechKey } from '@/core/account/api/client';
import { ErasureWizard } from './ErasureWizard';
import { giftDates, giftRefusal } from './giftMonths';
import { moduleRegistry } from '@/core/game/kernel/ModuleRegistry';
import { isFreePlay } from '@/core/game/kernel/gameConfig';
import { subSteps } from '@/core/child/progress/path';
import { playsKey } from '@/core/child/progress/plays';
import { isKeyLedgerKey, isResidentKey } from '@/core/child/world/world';
import type { ThemeId } from '@/core/theme/theme.types';
import { computeAge } from '@/core/utils/age';
import { errorText, formatDate, formatMoment, lookalikes, speechStatus, timeAgo } from './shared';
import { SortTable, type Column } from './Table';
import { channelName, channelOf } from './SourcesPage';
import { AdminIcon, type AdminIconId } from './AdminIcon';
import { PageHead } from './PageHead';
import { accountKind } from './accountKind';
import { MailTimeline } from './MailTimeline';
import styles from './Admin.module.css';
import detail from './AccountDetail.module.css';

/** A child's progress grouped by subject, with every game listed. */
function ChildProgress({ child }: { child: AdminChild }) {
  return (
    <div className={styles.progress}>
      {moduleRegistry.getAll().map((module) => (
        <div key={module.id} className={styles.subject}>
          <h5 className={styles.subjectTitle}>
            {module.icon} {module.title}
          </h5>
          <ul className={styles.games}>
            {module.subCategories.map((sub) => {
              const free = isFreePlay(sub);
              const total = subSteps(sub);
              const step = Math.min(child.progress[`${module.id}:${sub.id}`] ?? 0, total);
              const plays = child.progress[playsKey(module.id, sub.id)] ?? 0;
              const started = free ? plays > 0 : step > 0;
              // The stored step is the frontier: steps below it are finished.
              const done = free ? 0 : Math.max(0, step - 1);
              return (
                <li key={sub.id} className={started ? styles.game : `${styles.game} ${styles.gameIdle}`}>
                  <span className={styles.gameName}>
                    {sub.icon} {sub.label}
                  </span>
                  {free ? (
                    <span className={styles.gameValue}>{plays > 0 ? `зіграно разів: ${plays}` : 'не грав'}</span>
                  ) : (
                    <>
                      <span className={styles.bar} aria-hidden>
                        <span className={styles.barFill} style={{ width: `${(done / total) * 100}%` }} />
                      </span>
                      <span className={styles.gameValue}>
                        {started ? `сходинка ${step} / ${total}` : 'не починав'}
                      </span>
                    </>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}

/** One number of a child with its name above it. */
function Stat({ name, hint, children }: { name: string; hint?: string; children: ReactNode }) {
  return (
    <span className={detail.stat} title={hint}>
      <span className={detail.statName}>{name}</span>
      <span>{children}</span>
    </span>
  );
}

function ChildRow({ child }: { child: AdminChild }) {
  const [open, setOpen] = useState(false);
  const age = child.birthYear ? computeAge(child.birthYear, child.birthMonth ?? 6) : null;
  const theme = child.themeId ? themeOf(child.themeId as ThemeId, 'uk') : undefined;
  const gamesStarted = Object.keys(child.progress).filter((k) => !k.includes('#') && !isResidentKey(k) && !isKeyLedgerKey(k)).length;

  return (
    <div className={detail.child}>
      <button type="button" className={detail.childHead} onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        <span className={detail.childName}>
          <strong>{child.name}</strong>
          {child.nickname && <span className={detail.nick}>@{child.nickname}</span>}
        </span>
        <span className={detail.stats}>
          <Stat name={child.gender === 'boy' ? 'Хлопчик' : 'Дівчинка'}>{age === null ? '—' : `${age} р.`}</Stat>
          <Stat name="Тема">{theme ? theme.name : 'без теми'}</Stat>
          <Stat name="Кристали" hint="Кристалів зароблено за весь час">{child.artifacts}</Stat>
          <Stat name="Завдання" hint="Завдань виконано">{child.tasksCompleted}</Stat>
          <Stat name="Підказки" hint="Підказок показано">{child.hintsSurfaced}</Stat>
          <Stat name="Ігри" hint="Ігор розпочато">{gamesStarted}</Stat>
          <Stat name="За день" hint={`Зіграно ${child.playedDay || 'сьогодні'}`}>{Math.round(child.playedTodayMinutes)} хв</Stat>
          <Stat name="Остання гра" hint={formatMoment(child.lastPlayedAt)}>
            {child.playing ? <span className={styles.pillOn}>грає зараз</span> : child.lastPlayedAt ? timeAgo(child.lastPlayedAt) : 'ще не було'}
          </Stat>
        </span>
        <span className={open ? `${detail.caret} ${detail.caretOpen}` : detail.caret}>
          <AdminIcon id="down" />
        </span>
      </button>
      {open && (
        <>
          <p className={styles.meta}>
            Створено {formatDate(child.createdAt)} · остання гра {formatMoment(child.lastPlayedAt)}
          </p>
          <ChildProgress child={child} />
        </>
      )}
    </div>
  );
}

/** A small round button of a row: a switch when `on` is given, a plain action otherwise. */
function RowButton({ icon, label, on, danger, busy, onClick }: { icon: AdminIconId; label: string; on?: boolean; danger?: boolean; busy?: boolean; onClick: () => void }) {
  const look = danger ? styles.iconBtnDanger : on === undefined ? styles.iconBtn : on ? styles.iconBtnOn : styles.iconBtnOff;
  return (
    <button
      type="button"
      className={look}
      role={on === undefined ? undefined : 'switch'}
      aria-checked={on}
      aria-label={label}
      title={label}
      disabled={busy}
      onClick={onClick}
    >
      <AdminIcon id={icon} />
    </button>
  );
}

/** When any child of the account last played; 0 — never. */
/** Whole days left until a moment, at least one while it lasts; 0 — it has passed. */
const daysLeft = (iso: string) => {
  const ms = new Date(iso).getTime() - Date.now();
  return ms <= 0 ? 0 : Math.max(1, Math.ceil(ms / 86_400_000));
};

/** The demo's every-game week: until when, or that it is over (then only the free plan's games are open). */
function demoWeekText(account: AdminAccount): string | null {
  const end = account.demoWeekEndsAt;
  if (!end) return null;
  const left = daysLeft(end);
  return left > 0 ? `усі ігри до ${formatDate(end)} (ще ${left} дн.)` : `тиждень усіх ігор скінчився ${formatDate(end)} — зараз базові ігри`;
}

/** How the account began, for its details: a demo with when its week and the demo itself end, a demo that was confirmed, or a sign-up. */
function demoFact(account: AdminAccount): ReactNode {
  const kind = accountKind(account);
  if (kind === 'demo') {
    const week = demoWeekText(account);
    return (
      <>
        Демо, пошту ще не підтвердили
        {week && <><br />Демо-тиждень: {week}</>}
        {account.demoEndsAt && (
          <>
            <br />
            Видалиться {formatDate(account.demoEndsAt)} (через {daysLeft(account.demoEndsAt)} дн.), якщо ніхто не зайде; кожен візит відсуває на 30 днів
          </>
        )}
      </>
    );
  }
  if (kind === 'demoConfirmed') return `Почали з демо · пошту підтвердили ${formatDate(account.confirmedAt ?? null)}`;
  return 'Реєстрація одразу акаунтом';
}

const lastPlayed = (account: AdminAccount) => Math.max(0, ...account.children.map((c) => c.lastPlayedAt ?? 0));
/** When the account was last here at all — seen, or a child playing; 0 — never. */
const lastActive = (account: AdminAccount) => Math.max(lastPlayed(account), account.lastSeenAt ? new Date(account.lastSeenAt).getTime() : 0);
/** How the table sorts by activity: playing now first, then online, then by the last visit. */
const activityRank = (account: AdminAccount) => (account.playing ? 2e13 : account.online ? 1e13 : 0) + lastActive(account);

/** How often the page asks again while it is open: who is online changes by the minute. */
const REFRESH_MS = 30_000;

/** Who is playing or online now, or when the account was last here. */
function ActivityCell({ account }: { account: AdminAccount }) {
  if (account.playing) {
    const who = account.children.filter((c) => c.playing).map((c) => c.name);
    return <span className={styles.pillOn} title="Дитина зараз проходить рівень">▶️ грає: {who.join(', ')}</span>;
  }
  if (account.online) return <span className={styles.pillOn} title={`Відкрито гру або кабінет · ${formatMoment(account.lastSeenAt)}`}>🟢 онлайн</span>;
  const played = lastPlayed(account);
  const active = lastActive(account);
  if (!active) return <span className={styles.meta}>—</span>;
  return (
    <span title={`Востаннє заходили: ${formatMoment(account.lastSeenAt)}\nВостаннє грали: ${formatMoment(played || null)}`}>
      {timeAgo(active)}
      {played > 0 && played < active - 60_000 && <span className={styles.meta}> · гра {timeAgo(played)}</span>}
    </span>
  );
}
const tasksDone = (account: AdminAccount) => account.children.reduce((n, c) => n + c.tasksCompleted, 0);

/** The plan as the admin page says it. */
const PLAN_NAME: Record<string, string> = { none: '— не вибрано', free: 'Безкоштовний', basic: 'Базовий', family: 'Сімейний', max: 'Максимальний' };
const GIFT_NAME: Record<GiftMonths, string> = { 1: '1 місяць', 2: '2 місяці' };
const planRank = (account: AdminAccount) => ({ max: 4, family: 3, basic: 2, free: 1, none: 0 } as Record<string, number>)[account.billing?.access ?? 'none'] ?? 0;

/** Everything the plan cell has room only to hint at. */
function planDetails(account: AdminAccount): string[] {
  const billing = account.billing;
  const access = billing?.access ?? 'none';
  return [
    billing?.status === 'trialing' && billing.trialEnd && billing.gift !== 'free_months' ? `тріал до ${formatDate(billing.trialEnd)}` : null,
    billing?.status && billing.status !== 'trialing' && (access === 'family' || access === 'basic') ? billing.status : null,
    billing?.children ? `${billing.children} діт.` : null,
    billing?.period === 'year' ? 'рік' : billing?.period === 'month' ? 'місяць' : null,
    billing?.cancelAtPeriodEnd ? `→ Безкоштовний ${formatDate(billing.periodEnd)}` : null,
    billing?.gift === 'promo' && billing.giftCode ? `код ${billing.giftCode}` : null,
    billing?.gift === 'founder' ? '🌟 засновник' : null,
    billing?.gift === 'free_months' && billing.giftUntil ? `🎁 безкоштовно до ${formatDate(billing.giftUntil)}` : null,
    billing?.gift === 'months' && billing.giftUntil ? `🎁 2 місяці до ${formatDate(billing.giftUntil)}` : null,
  ].filter((d): d is string => Boolean(d));
}

/** What «Подарувати» shows before a choice: the free months that already run. */
function giftNow(billing: AdminAccount['billing']): string {
  const runs = billing?.gift === 'free_months' || billing?.gift === 'months' ? billing.giftUntil : null;
  return runs ? `безкоштовно до ${formatDate(runs)} (зараз)` : '— обрати —';
}

function PlanCell({ account }: { account: AdminAccount }) {
  const access = account.billing?.access ?? 'none';
  const details = planDetails(account);
  return (
    <span className={styles.cellStack} title={details.join(' · ')}>
      <span className={access === 'basic' || access === 'family' || access === 'max' ? styles.pillOn : styles.pillOff}>{PLAN_NAME[access]}</span>
      {details.length > 0 && <span className={styles.cellSub}>{details.join(' · ')}</span>}
    </span>
  );
}

/**
 * Admin home: every registered parent as a row of a table — a tap on a row
 * unfolds the account (where it came from, its children and each child's
 * progress in every game), and the small buttons on the right act on it:
 * Google Speech on/off, the whole account on/off, delete. The keys of Google
 * Speech live on their own page (`/admin/settings/speech`).
 */
export function AccountsPage({ adminKey }: { adminKey: string }) {
  const [accounts, setAccounts] = useState<AdminAccount[]>([]);
  const [keys, setKeys] = useState<SpeechKey[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  /** A link of another section names an account: `?who=`. */
  const [query, setQuery] = useState(() => new URLSearchParams(window.location.search).get('who') ?? '');
  /** The account a button is working on, so it cannot be pressed twice. */
  const [busyId, setBusyId] = useState<number | null>(null);
  const [onlineOnly, setOnlineOnly] = useState(false);
  /** The account whose deletion wizard is open. */
  const [erasing, setErasing] = useState<AdminAccount | null>(null);

  const load = useCallback(async (quiet = false) => {
    if (!quiet) setLoading(true);
    setError(null);
    try {
      const [users, speech] = await Promise.all([adminApi.listAccounts(adminKey), adminApi.listSpeechKeys(adminKey)]);
      setAccounts(users.accounts);
      setKeys(speech.keys);
    } catch (err) {
      setError(errorText(err));
    } finally {
      setLoading(false);
    }
  }, [adminKey]);

  useEffect(() => {
    void load();
    // Who is online changes by the minute: the page asks again quietly while it is open and in sight.
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') void load(true);
    }, REFRESH_MS);
    return () => window.clearInterval(timer);
  }, [load]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const here = onlineOnly ? accounts.filter((a) => a.online) : accounts;
    if (!q) return here;
    return here.filter(
      (a) =>
        a.email.toLowerCase().includes(q) ||
        a.children.some((c) => c.name.toLowerCase().includes(q) || c.nickname.toLowerCase().includes(q)),
    );
  }, [accounts, query, onlineOnly]);

  /** One change of one account: the row waits, a failure is said above the table. */
  const act = async (account: AdminAccount, work: () => Promise<AdminAccount | null>) => {
    setBusyId(account.id);
    setError(null);
    try {
      const next = await work();
      setAccounts((list) => (next ? list.map((a) => (a.id === next.id ? next : a)) : list.filter((a) => a.id !== account.id)));
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusyId(null);
    }
  };

  const toggleSpeech = (account: AdminAccount) =>
    act(account, async () => ({ ...account, speechOff: (await adminApi.setSpeechEnabled(adminKey, account.id, account.speechOff)).speechOff }));

  const toggleAccount = (account: AdminAccount) => {
    if (!account.disabled && !window.confirm(`Вимкнути акаунт ${account.email}? Ні батьки, ні діти не зможуть увійти, доки не ввімкнеш його знову. Діти й прогрес залишаться.`)) return;
    void act(account, async () => ({ ...account, disabled: (await adminApi.setAccountEnabled(adminKey, account.id, account.disabled)).disabled }));
  };

  /** The plan chosen in each account's dropdown, before «Змінити». */
  const [planChoice, setPlanChoice] = useState<Record<number, '' | AdminPlan>>({});
  const changePlan = (account: AdminAccount) => {
    const plan = planChoice[account.id];
    if (!plan) return;
    if (!window.confirm(`Перевести ${account.email} на план «${PLAN_NAME[plan]}»?`)) return;
    void act(account, async () => {
      const set = async (told: boolean) => adminApi.setPlan(adminKey, account.id, plan, told);
      let answer;
      try {
        answer = await set(false);
      } catch (err) {
        if (!(err instanceof ApiError) || err.message !== 'paid_subscription_requires_notice') throw err;
        const told = window.confirm(`У користувача активний платний план. Ви не можете змінити платний план без попереднього повідомлення клієнта.\n\nКлієнта попереджено? ${plan === 'free' ? 'Платний план діятиме до кінця оплаченого періоду, потім — Безкоштовний.' : 'Максимальний почнеться одразу, залишок оплати піде на баланс клієнта в Stripe.'}`);
        if (!told) return account;
        answer = await set(true);
      }
      setPlanChoice((was) => ({ ...was, [account.id]: '' }));
      return { ...account, billing: answer.billing ?? account.billing };
    });
  };

  /** The free months chosen in each account's dropdown, before «Подарувати». */
  const [giftChoice, setGiftChoice] = useState<Record<number, GiftMonths | undefined>>({});
  const giveMonths = (account: AdminAccount) => {
    const months = giftChoice[account.id];
    const dates = months && giftDates(account.billing, months);
    if (!months || !dates) return;
    const said = `Подарувати ${account.email} ${GIFT_NAME[months]} плану «${PLAN_NAME[account.billing?.access ?? 'none']}»?`;
    if (!window.confirm(`${said}\n\nНаступна оплата перенесеться з ${formatDate(dates.from.toISOString())} на ${formatDate(dates.until.toISOString())}. План, діти й ціна лишаються ті самі. Скасувати подарунок звідси не можна.`)) return;
    void act(account, async () => {
      const answer = await adminApi.giveMonths(adminKey, account.id, months);
      setGiftChoice((was) => ({ ...was, [account.id]: undefined }));
      return { ...account, billing: answer.billing ?? account.billing };
    });
  };

  /** The wizard closed: a deleted account leaves the table. */
  const closeErasure = (gone: boolean) => {
    if (gone && erasing) setAccounts((list) => list.filter((a) => a.id !== erasing.id));
    setErasing(null);
  };

  const childCount = accounts.reduce((n, a) => n + a.children.length, 0);
  const voiceOn = accounts.filter((a) => speechStatus(a, keys).live).length;
  const off = accounts.filter((a) => a.disabled).length;
  const playingNow = accounts.filter((a) => a.playing).length;
  const onlineNow = accounts.filter((a) => a.online).length;

  const columns: Column<AdminAccount>[] = [
    {
      id: 'email',
      label: 'Акаунт',
      value: (a) => a.email,
      render: (a) => (
        <span className={styles.cellStack}>
          <span className={styles.accountCell}>
            <strong className={styles.cellCut} title={a.email}>{a.email}</strong>
            {a.disabled && <span className={styles.pillOff}>вимкнено</span>}
            {accountKind(a) === 'demo' && (
              <span className={styles.pillDemo} title={`Демо: пошту ще не підтвердили. ${demoWeekText(a) ?? ''}`}>
                {a.demoWeekEndsAt && daysLeft(a.demoWeekEndsAt) > 0 ? `демо · до ${formatDate(a.demoWeekEndsAt)}` : 'демо · базові'}
              </span>
            )}
            {(a.duplicateMailbox || lookalikes(a, accounts).length > 0) && <span title={a.duplicateMailbox ? 'Дублікат поштової скриньки' : 'Схожий на інший акаунт'}>⚠️</span>}
          </span>
          <span className={`${styles.cellSub} ${styles.cellCut}`}>
            #{a.id} · {a.signup ? channelName(channelOf(a)) : 'без джерела'}
            {a.billing?.offer && <span title="Офер (промокод Stripe) з посилання"> · 🎟️ {a.billing.offer}</span>}
            {a.billing?.promoCode && <span title="Промокод партнера (Stripe)"> · 🎫 {a.billing.promoCode}</span>}
            <span className={styles.showNarrow}> · {formatDate(a.createdAt)} · 🧒 {a.children.length} · ✅ {tasksDone(a)}</span>
          </span>
        </span>
      ),
    },
    { id: 'created', label: 'Створено', width: '7.5rem', className: styles.hideNarrow, value: (a) => new Date(a.createdAt).getTime(), render: (a) => formatDate(a.createdAt) },
    { id: 'children', label: 'Діти', width: '4.5rem', className: styles.hideNarrow, value: (a) => a.children.length },
    { id: 'tasks', label: 'Завд.', width: '4.75rem', className: styles.hideNarrow, value: tasksDone },
    { id: 'activity', label: 'Активність', width: '10.5rem', value: activityRank, render: (a) => <ActivityCell account={a} /> },
    { id: 'plan', label: 'План', width: '12rem', className: styles.hideNarrow, value: planRank, render: (a) => <PlanCell account={a} /> },
    {
      id: 'actions',
      label: 'Дії',
      width: '9.75rem',
      sortable: false,
      value: () => 0,
      render: (a) => {
        const voice = speechStatus(a, keys);
        return (
          // A button acts on the account; it must not also unfold the row.
          <div className={styles.rowActions} onClick={(e: MouseEvent) => e.stopPropagation()}>
            <RowButton icon="speech" on={!a.speechOff} busy={busyId === a.id} label={`Google Speech — ${voice.text}. ${a.speechOff ? 'Увімкнути' : 'Вимкнути'}`} onClick={() => void toggleSpeech(a)} />
            <RowButton icon="power" on={!a.disabled} busy={busyId === a.id} label={a.disabled ? 'Акаунт вимкнено — увімкнути' : 'Акаунт увімкнено — вимкнути'} onClick={() => toggleAccount(a)} />
            <RowButton icon="trash" danger busy={busyId === a.id} label="Видалити акаунт повністю (Stripe, Auth0, розсилки)" onClick={() => setErasing(a)} />
          </div>
        );
      },
    },
  ];

  const renderDetail = (account: AdminAccount) => {
    const similar = lookalikes(account, accounts);
    const { signup } = account;
    const refusal = giftRefusal(account.billing);
    return (
      <div className={detail.detail}>
        {account.disabled && <p className={`${styles.warn} ${detail.wide}`}>Акаунт вимкнено: ні батьки, ні діти не можуть увійти. Усе, що в ньому є, збережено.</p>}
        {(account.duplicateMailbox || similar.length > 0) && (
          <p className={`${styles.warn} ${detail.wide}`}>
            {account.duplicateMailbox
              ? '⚠️ Дублікат: ця адреса веде до тієї самої поштової скриньки, що й інший акаунт. Вхід уже йде в основний — цей можна видалити.'
              : `⚠️ Дуже схожий на ${similar.map((a) => a.email).join(', ')} — імовірно, одруківка тієї самої людини.${
                  account.children.length === 0 ? ' Тут немає дітей, тож його можна видалити.' : ''
                }`}
          </p>
        )}
        <section className={detail.card}>
          <h3 className={detail.title}>Акаунт</h3>
          <dl className={detail.facts}>
            <dt>Створено</dt>
            <dd>{formatDate(account.createdAt)}</dd>
            <dt>Тип</dt>
            <dd>{demoFact(account)}</dd>
            <dt>Джерело</dt>
            <dd>{signup ? [channelName(channelOf(account)), signup.medium, signup.campaign].filter(Boolean).join(' · ') : 'без мітки'}</dd>
            {signup?.link && (
              <>
                <dt>Посилання</dt>
                <dd>{signup.link}</dd>
              </>
            )}
            <dt>Google Speech</dt>
            <dd>{speechStatus(account, keys).text}</dd>
          </dl>
          <ConsoleLinks adminKey={adminKey} parentId={account.id} />
        </section>
        <section className={detail.card}>
          <h3 className={detail.title}>План</h3>
          <dl className={detail.facts}>
            <dt>Зараз</dt>
            <dd>{[PLAN_NAME[account.billing?.access ?? 'none'], ...planDetails(account)].join(' · ')}</dd>
            <dt>Офер</dt>
            <dd>{account.billing?.offer ?? '—'}</dd>
            <dt>Промокод</dt>
            <dd>{account.billing?.promoCode ?? '—'}</dd>
          </dl>
          {/* Basic and Family are bought by the family itself; the owner gives Max or puts an account on the free plan. */}
          <div className={detail.foot}>
            <label className={detail.pick}>
              Змінити план
              <select
                value={planChoice[account.id] ?? ''}
                disabled={busyId === account.id}
                onChange={(e) => setPlanChoice((was) => ({ ...was, [account.id]: e.target.value as '' | AdminPlan }))}
              >
                {/* Not chosen yet: the plan the account has. */}
                <option value="">{account.billing && account.billing.access !== 'none' ? `${PLAN_NAME[account.billing.access]} (зараз)` : '— обрати —'}</option>
                {(['free', 'max'] as const).filter((plan) => plan !== account.billing?.access).map((plan) => (
                  <option key={plan} value={plan}>
                    {PLAN_NAME[plan]}
                  </option>
                ))}
              </select>
            </label>
            <button type="button" className={styles.btnPrimary} disabled={busyId === account.id || !planChoice[account.id]} onClick={() => changePlan(account)}>
              Змінити
            </button>
          </div>
          <div className={detail.foot}>
            <label className={detail.pick}>
              Подарувати безкоштовно
              <select
                value={giftChoice[account.id] ?? ''}
                disabled={busyId === account.id || refusal !== null}
                onChange={(e) => setGiftChoice((was) => ({ ...was, [account.id]: e.target.value ? (Number(e.target.value) as GiftMonths) : undefined }))}
              >
                <option value="">{giftNow(account.billing)}</option>
                {([1, 2] as const).map((months) => (
                  <option key={months} value={months}>
                    {GIFT_NAME[months]}
                  </option>
                ))}
              </select>
            </label>
            <button type="button" className={styles.btnPrimary} disabled={busyId === account.id || refusal !== null || !giftChoice[account.id]} onClick={() => giveMonths(account)}>
              Подарувати
            </button>
          </div>
          {refusal && <p className={styles.meta}>Подарувати не можна: {refusal}</p>}
        </section>
        <section className={`${detail.card} ${detail.wide}`}>
          <h3 className={detail.title}>Діти</h3>
          {account.children.length === 0 ? (
            <p className={styles.meta}>Дітей ще не додано.</p>
          ) : (
            <div>
              {account.children.map((child) => (
                <ChildRow key={child.id} child={child} />
              ))}
            </div>
          )}
        </section>
        <MailTimeline adminKey={adminKey} parentId={account.id} />
      </div>
    );
  };

  return (
    <div className={`${styles.page} ${styles.wide}`}>
      <PageHead
        icon="users"
        title="Акаунти"
        totals={
          <>
          <span>👨‍👩‍👧 Батьків: {accounts.length}</span>
          <span>🧒 Дітей: {childCount}</span>
          <span>🗣️ Google Speech: {voiceOn}</span>
          {off > 0 && <span>⏻ Вимкнено: {off}</span>}
          <span title="Діти, що зараз проходять рівень">▶️ Грають зараз: {playingNow}</span>
          <span title="Гра або кабінет відкриті протягом останніх 5 хвилин">🟢 Онлайн: {onlineNow}</span>
          </>
        }
      >
        <button type="button" className={styles.btn} onClick={() => void load()} disabled={loading}>
          <AdminIcon id="refresh" /> Оновити
        </button>
      </PageHead>

      <input
        className={styles.search}
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Пошук за email, іменем або ніком дитини"
        aria-label="Пошук"
      />
      <label className={styles.toggleLine}>
        <input className={styles.toggle} type="checkbox" checked={onlineOnly} onChange={(e) => setOnlineOnly(e.target.checked)} />
        <span>Лише ті, хто зараз онлайн ({onlineNow})</span>
      </label>
      {error && <p className={styles.noteErr}>{error}</p>}
      {erasing && <ErasureWizard adminKey={adminKey} parentId={erasing.id} email={erasing.email} onClose={closeErasure} />}
      {!loading && visible.length === 0 && <p className={styles.empty}>Нікого не знайдено.</p>}

      {visible.length > 0 && (
        <section className={styles.gamesSection}>
          <SortTable
            columns={columns}
            rows={visible}
            rowKey={(a) => a.id}
            initial={{ by: 'created', desc: true }}
            fit
            detail={renderDetail}
            rowClass={(a) => (a.disabled ? styles.rowOff : undefined)}
          />
        </section>
      )}
    </div>
  );
}

/**
 * The two ways out to where the account lives besides here: its user in Auth0 (one per way of signing in) and its
 * customer in Stripe on the chosen side. Asked when the row unfolds (`?part=consoles`); a dashboard that has nothing of
 * the account says so on its button.
 */
function ConsoleLinks({ adminKey, parentId }: { adminKey: string; parentId: number }) {
  const [pages, setPages] = useState<{ auth0: string[]; stripe: string | null; brevo?: string | null } | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let alive = true;
    adminApi
      .accountConsoles(adminKey, parentId)
      .then((answer) => alive && setPages(answer))
      .catch(() => alive && setFailed(true));
    return () => {
      alive = false;
    };
  }, [adminKey, parentId]);
  if (failed) return <div className={detail.foot}><p className={styles.noteErr}>Посилання на Auth0, Stripe і Brevo не прочитано.</p></div>;
  if (!pages) return <div className={detail.foot}><p className={styles.meta}>Шукаю в Auth0, Stripe і Brevo…</p></div>;
  return (
    <div className={detail.foot}>
      {pages.auth0.length === 0 ? (
        <span className={`${styles.btn} ${detail.missing}`} aria-disabled="true"><AdminIcon id="lock" /> Auth0 — не знайдено</span>
      ) : (
        pages.auth0.map((url, i) => (
          <a key={url} className={styles.btn} href={url} target="_blank" rel="noreferrer">
            <AdminIcon id="lock" /> Відкрити в Auth0{pages.auth0.length > 1 ? ` (${i + 1})` : ''}
          </a>
        ))
      )}
      {pages.stripe ? (
        <a className={styles.btn} href={pages.stripe} target="_blank" rel="noreferrer">
          <AdminIcon id="card" /> Відкрити в Stripe
        </a>
      ) : (
        <span className={`${styles.btn} ${detail.missing}`} aria-disabled="true"><AdminIcon id="card" /> Stripe — клієнта немає</span>
      )}
      {pages.brevo ? (
        <a className={styles.btn} href={pages.brevo} target="_blank" rel="noreferrer">
          <AdminIcon id="mail" /> Відкрити в Brevo
        </a>
      ) : (
        <span className={`${styles.btn} ${detail.missing}`} aria-disabled="true"><AdminIcon id="mail" /> Brevo — контакту немає</span>
      )}
    </div>
  );
}
