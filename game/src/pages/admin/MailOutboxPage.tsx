import { useCallback, useEffect, useState } from 'react';
import { adminApi, adminMailApi, type AdminAccount, type AdminMailOverview, type MailStatus } from '@/core/account/api/client';
import { errorText, formatMoment } from './shared';
import { PageHead } from './PageHead';
import styles from './Admin.module.css';

const STATUS: Record<MailStatus, string> = { pending: '⏳ чекає', sent: '✅ надіслано', failed: '❌ не вдалося', skipped: '🚫 відписались', received: '📥 отримано' };
const KIND: Record<string, string> = { digest: 'Дайджест', marketing: 'Новини', preview: 'Перегляд' };

/**
 * `/admin/mail/outbox` — the outbox of the mail module (backend `mail/`, `docs/architecture/emails.md`): whether this
 * server sends, the day's limit, the latest letters and their state; a failed one can be tried again, and the owner can
 * have any account's digest, as it would be now, mailed to their own mailbox.
 */
export function MailOutboxPage({ adminKey }: { adminKey: string }) {
  const [overview, setOverview] = useState<AdminMailOverview | null>(null);
  const [accounts, setAccounts] = useState<AdminAccount[]>([]);
  const [parentId, setParentId] = useState('');
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);

  const load = useCallback(async () => {
    try {
      setOverview(await adminMailApi.overview(adminKey));
    } catch (err) {
      setNote({ ok: false, text: errorText(err) });
    }
  }, [adminKey]);
  useEffect(() => {
    void load();
    adminApi.listAccounts(adminKey).then((a) => setAccounts(a.accounts)).catch(() => undefined);
  }, [adminKey, load]);

  const preview = async () => {
    const id = Number(parentId);
    if (!id) return;
    try {
      const { queued } = await adminMailApi.preview(adminKey, id);
      setNote(queued ? { ok: true, text: 'Дайджест поставлено в чергу на вашу пошту (FEEDBACK_TO).' } : { ok: false, text: 'Нема що показати: діти цього акаунта ще не грали, або на сервері не задано FEEDBACK_TO.' });
      void load();
    } catch (err) {
      setNote({ ok: false, text: errorText(err) });
    }
  };

  const retry = async (id: number) => {
    await adminMailApi.retry(adminKey, id).catch(() => undefined);
    void load();
  };

  if (!overview)
    return (
      <div className={styles.page}>
        <PageHead icon="mail" title="Пошта: черга" />
        <p className={styles.meta}>{note?.text ?? 'Завантаження…'}</p>
      </div>
    );
  return (
    <div className={styles.page}>
      <PageHead
        icon="mail"
        title="Пошта: черга"
        totals={
          <>
            <span>⏳ Чекає: {overview.counts.pending}</span>
            <span>✅ Надіслано: {overview.counts.sent}</span>
            <span>❌ Не вдалося: {overview.counts.failed}</span>
            <span>🚫 Відписались: {overview.counts.skipped}</span>
            <span>Ліміт на добу: {overview.dailyLimit}</span>
          </>
        }
      />
      <p className={styles.gamesNote}>
        Відправник: <b>{overview.from}</b>. {overview.receiving ? '📥 Вхідні листи підключено.' : '📥 Вхідні не підключено (RESEND_INBOUND_SECRET).'}{' '}
        {overview.sending ? '🟢 Цей сервер надсилає листи (MAIL_SENDING=on).' : '⚪ Цей сервер не надсилає листи за розкладом (MAIL_SENDING не on): вони лише чекають у черзі.'}
      </p>
      <section className={styles.editor}>
        <h2>👀 Переглянути дайджест акаунта</h2>
        <div className={styles.actions}>
          <select className={`${styles.select} ${styles.inline}`} value={parentId} onChange={(e) => setParentId(e.target.value)} aria-label="Акаунт">
            <option value="">Оберіть акаунт…</option>
            {accounts.map((a) => (
              <option key={a.id} value={a.id}>
                {a.email}
              </option>
            ))}
          </select>
          <button type="button" className={styles.btnPrimary} disabled={!parentId} onClick={() => void preview()}>
            Надіслати мені
          </button>
        </div>
        {note && <p className={note.ok ? styles.noteOk : styles.noteErr}>{note.text}</p>}
      </section>
      {overview.letters.length === 0 ? (
        <p className={styles.empty}>Листів ще не було.</p>
      ) : (
        <div className={styles.gamesScroll}>
          <table className={styles.gamesTable}>
            <thead>
              <tr>
                <th>Коли</th>
                <th>Що</th>
                <th>Кому</th>
                <th>Тема</th>
                <th>Стан</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {overview.letters.map((l) => (
                <tr key={l.id}>
                  <td>{formatMoment(l.sentAt ?? l.createdAt)}</td>
                  <td>{KIND[l.kind] ?? l.kind}</td>
                  <td>{l.to}</td>
                  <td>{l.subject}</td>
                  <td title={l.error ?? undefined}>
                    {STATUS[l.status]}
                    {l.attempts > 0 && l.status !== 'sent' ? ` (спроб: ${l.attempts})` : ''}
                  </td>
                  <td>
                    {(l.status === 'failed' || l.status === 'skipped') && (
                      <button type="button" className={styles.btn} onClick={() => void retry(l.id)}>
                        Ще раз
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
