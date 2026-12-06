import { useCallback, useEffect, useMemo, useState } from 'react';
import { adminApi, type AdminAccount } from '@/core/account/api/client';
import { errorText } from './shared';
import { accountKind, type AccountKind } from './accountKind';
import { AdminIcon } from './AdminIcon';
import { PageHead } from './PageHead';
import styles from './Admin.module.css';

/** Channels with a name of their own; anything else is shown as its label. */
const CHANNELS: Record<string, string> = {
  facebook: '📘 Facebook',
  instagram: '📸 Instagram',
  youtube: '▶️ YouTube',
  tiktok: '🎵 TikTok',
  messenger: '💬 Messenger',
  'audience-network': '🌐 Audience Network',
};

/** Meta's ads fill `utm_source` with short codes of where the ad was shown. */
const META_CODES: Record<string, string> = { fb: 'facebook', ig: 'instagram', msg: 'messenger', an: 'audience-network' };

const NO_SOURCE = '';

/** The channel an account came through; hosts of Meta's link shims count as their network. */
export function channelOf(account: AdminAccount): string {
  const source = account.signup?.source;
  if (!source) return NO_SOURCE;
  if (META_CODES[source]) return META_CODES[source];
  for (const name of ['facebook', 'instagram', 'youtube', 'tiktok']) {
    if (source === `${name}.com` || source.endsWith(`.${name}.com`)) return name;
  }
  return source;
}

export const channelName = (channel: string) => (channel === NO_SOURCE ? '— без мітки' : CHANNELS[channel] ?? channel);

type Period = 7 | 30 | 0;
const PERIODS: [Period, string][] = [
  [7, '7 днів'],
  [30, '30 днів'],
  [0, 'Весь час'],
];

interface Row {
  key: string;
  label: string;
  accounts: number;
  /** How the accounts began (`accountKind`). */
  kinds: Record<AccountKind, number>;
  withChildren: number;
  children: number;
  playing: number;
  tasks: number;
}

/** Accounts grouped by `keyOf`, biggest group first. */
function group(accounts: AdminAccount[], keyOf: (a: AdminAccount) => string, labelOf: (key: string) => string): Row[] {
  const rows = new Map<string, Row>();
  for (const account of accounts) {
    const key = keyOf(account);
    const row = rows.get(key) ?? { key, label: labelOf(key), accounts: 0, kinds: { demo: 0, demoConfirmed: 0, account: 0 }, withChildren: 0, children: 0, playing: 0, tasks: 0 };
    row.accounts += 1;
    row.kinds[accountKind(account)] += 1;
    if (account.children.length > 0) row.withChildren += 1;
    row.children += account.children.length;
    row.playing += account.children.filter((c) => c.tasksCompleted > 0).length;
    row.tasks += account.children.reduce((n, c) => n + c.tasksCompleted, 0);
    rows.set(key, row);
  }
  return [...rows.values()].sort((a, b) => b.accounts - a.accounts || a.label.localeCompare(b.label));
}

function StatsTable({ first, rows, total }: { first: string; rows: Row[]; total: number }) {
  return (
    <div className={styles.gamesScroll}>
      <table className={styles.gamesTable}>
        <thead>
          <tr>
            <th>{first}</th>
            <th>Акаунтів</th>
            <th>Частка</th>
            <th title="Почали демо за поштою й ще не підтвердили акаунт">Демо</th>
            <th title="Почали з демо, потім підтвердили пошту через вхід">Демо → підтвердили</th>
            <th title="Зареєструвалися одразу, без демо">Одразу акаунт</th>
            <th>З дітьми</th>
            <th>Дітей</th>
            <th>Діти, що грали</th>
            <th>Виконано завдань</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.key}>
              <td>
                <strong>{row.label}</strong>
              </td>
              <td>{row.accounts}</td>
              <td>{total > 0 ? `${Math.round((row.accounts / total) * 100)}%` : '—'}</td>
              <td>{row.kinds.demo}</td>
              <td>{row.kinds.demoConfirmed}</td>
              <td>{row.kinds.account}</td>
              <td>{row.withChildren}</td>
              <td>{row.children}</td>
              <td>{row.playing}</td>
              <td>{row.tasks}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/**
 * `/admin/reports` — which channel and campaign bring families. Counted in the
 * browser from the accounts list: an account remembers the utm_* labels of the
 * link its parent arrived by (see `core/app/attribution.ts`), and the
 * children's progress shows whether the family stayed to play. What each of
 * the owner's own links brought is on `/admin/links`.
 */
export function SourcesPage({ adminKey }: { adminKey: string }) {
  const [accounts, setAccounts] = useState<AdminAccount[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState<Period>(30);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setAccounts((await adminApi.listAccounts(adminKey)).accounts);
    } catch (err) {
      setError(errorText(err));
    } finally {
      setLoading(false);
    }
  }, [adminKey]);

  useEffect(() => {
    void load();
  }, [load]);

  const inPeriod = useMemo(() => {
    if (period === 0) return accounts;
    const since = Date.now() - period * 24 * 60 * 60 * 1000;
    return accounts.filter((a) => new Date(a.createdAt).getTime() >= since);
  }, [accounts, period]);

  const campaigns = useMemo(
    () =>
      group(
        inPeriod.filter((a) => a.signup),
        (a) => [channelOf(a), a.signup?.medium ?? '', a.signup?.campaign ?? ''].join(' / '),
        (key) => {
          const [channel, medium, campaign] = key.split(' / ');
          return [channelName(channel), medium || '—', campaign || '—'].join(' · ');
        },
      ),
    [inPeriod],
  );
  const labelled = inPeriod.filter((a) => a.signup).length;
  const kinds = useMemo(() => {
    const counts: Record<AccountKind, number> = { demo: 0, demoConfirmed: 0, account: 0 };
    for (const a of inPeriod) counts[accountKind(a)] += 1;
    return counts;
  }, [inPeriod]);

  return (
    <div className={styles.page}>
      <PageHead
        icon="chart"
        title="Звіти: джерела"
        totals={
          <>
          <span>👨‍👩‍👧 Нових акаунтів: {inPeriod.length}</span>
          <span>🏷️ З міткою: {labelled}</span>
          <span>✉️ Демо: {kinds.demo}</span>
          <span>✅ Демо → підтвердили: {kinds.demoConfirmed}</span>
          <span>👤 Одразу акаунт: {kinds.account}</span>
          </>
        }
      >
        <button type="button" className={styles.btn} onClick={() => void load()} disabled={loading}>
          <AdminIcon id="refresh" /> Оновити
        </button>
      </PageHead>

      <div className={`${styles.actions} ${styles.empty} ${styles.filters}`}>
        {PERIODS.map(([days, label]) => (
          <button
            key={days}
            type="button"
            className={period === days ? styles.btnPrimary : styles.btn}
            aria-pressed={period === days}
            onClick={() => setPeriod(days)}
          >
            {label}
          </button>
        ))}
      </div>

      {error && <p className={styles.noteErr}>{error}</p>}

      <section className={styles.gamesSection}>
        <h2>Кампанії</h2>
        <p className={styles.meta}>
          Канал · тип переходу · кампанія — за мітками <code>utm_*</code> посилання, яким прийшли батьки, що створили
          акаунт за цей час. «Демо» — почали демо за поштою й ще не підтвердили; «Демо → підтвердили» — почали з демо, потім
          увійшли й підтвердили пошту; «Одразу акаунт» — зареєструвалися без демо. Акаунти без мітки (зайшли напряму чи з пошуку) сюди не потрапляють. Що принесло кожне
          твоє посилання — у розділі «Посилання».
        </p>
        {campaigns.length > 0 ? (
          <StatsTable first="Канал · тип · кампанія" rows={campaigns} total={labelled} />
        ) : (
          !loading && <p className={styles.empty}>За цей час акаунтів із міткою немає.</p>
        )}
      </section>
    </div>
  );
}
