import { useCallback, useEffect, useState } from 'react';
import { Route, Routes } from 'react-router-dom';
import { adminMailApi, type MailKind, type MailLetter, type MailThread } from '@/core/account/api/client';
import { MailOutboxPage } from './MailOutboxPage';
import { errorText, formatMoment } from './shared';
import { PageHead, TabbedSection, type TabLink } from './PageHead';
import styles from './Admin.module.css';

const TABS: TabLink[] = [
  { to: '/admin/mail', icon: 'letter', label: 'Листування' },
  { to: '/admin/mail/outbox', icon: 'queue', label: 'Черга' },
];

const KIND: Record<MailKind, string> = {
  digest: '📊 Щотижневий звіт',
  marketing: '📣 Новини',
  preview: '👀 Перегляд звіту',
  feedback: '✉️ Лист із сайту',
  reply: '↩️ Відповідь на лист із сайту',
  invoice: '🧾 Рахунок',
  billing: '💳 План',
  answer: '↩️ Ваша відповідь',
  inbound: '📥 Вхідний',
};

/** One conversation: every letter, oldest first; HTML in a sandboxed frame (no scripts, nothing fetched); an answer from hello@. */
function Conversation({ adminKey, address, onChanged }: { adminKey: string; address: string; onChanged: () => void }) {
  const [letters, setLetters] = useState<MailLetter[] | null>(null);
  const [html, setHtml] = useState<number | null>(null);
  const [subject, setSubject] = useState('');
  const [text, setText] = useState('');
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const { conversation } = await adminMailApi.conversation(adminKey, address);
    setLetters(conversation);
    const lastIn = [...conversation].reverse().find((l) => l.direction === 'in');
    setSubject(lastIn?.subject ?? conversation[conversation.length - 1]?.subject ?? '');
    if (conversation.some((l) => l.direction === 'in' && !l.readAt)) {
      await adminMailApi.markRead(adminKey, address).catch(() => undefined);
      onChanged();
    }
  }, [adminKey, address, onChanged]);
  useEffect(() => {
    setLetters(null);
    setNote(null);
    setText('');
    void load().catch((err) => setNote({ ok: false, text: errorText(err) }));
  }, [load]);

  const send = async () => {
    if (!text.trim()) return;
    setBusy(true);
    try {
      await adminMailApi.answer(adminKey, address, subject, text.trim());
      setText('');
      setNote({ ok: true, text: 'Відповідь надіслано з hello@pulsarkids.com.' });
      await load();
      onChanged();
    } catch (err) {
      setNote({ ok: false, text: errorText(err) });
    } finally {
      setBusy(false);
    }
  };

  if (!letters) return <p className={styles.meta}>{note?.text ?? 'Завантаження…'}</p>;
  return (
    <section className={styles.editor}>
      <h2>{address}</h2>
      {letters.map((l) => (
        <article key={l.id} className={l.direction === 'in' ? styles.mailIn : styles.mailOut}>
          <header className={styles.meta}>
            <b>{l.direction === 'in' ? `від ${address}` : `від ${l.ours ?? 'нас'}`}</b> · {KIND[l.kind] ?? l.kind} · {formatMoment(l.createdAt)}
            {l.status === 'failed' ? ` · ❌ не надіслано${l.error ? `: ${l.error}` : ''}` : ''}
          </header>
          <strong>{l.subject || '(без теми)'}</strong>
          {l.text ? <pre className={styles.mailText}>{l.text}</pre> : l.html ? null : <p className={styles.meta}>(порожній лист)</p>}
          {l.html && (
            <>
              <button type="button" className={styles.btn} onClick={() => setHtml(html === l.id ? null : l.id)}>
                {html === l.id ? 'Сховати вигляд листа' : 'Показати вигляд листа'}
              </button>
              {html === l.id && <iframe className={styles.mailFrame} sandbox="" srcDoc={l.html} title={l.subject} />}
            </>
          )}
          {l.attachments && l.attachments.length > 0 && (
            <p className={styles.meta}>📎 {l.attachments.map((a) => a.filename).join(', ')} (файли — у Gmail і 30 днів у Resend)</p>
          )}
        </article>
      ))}
      <div className={styles.fields}>
        <label className={styles.field}>
          Тема
          <input value={subject} maxLength={200} onChange={(e) => setSubject(e.target.value)} />
        </label>
      </div>
      <label className={styles.field}>
        Відповідь
        <textarea rows={5} value={text} maxLength={20000} onChange={(e) => setText(e.target.value)} placeholder="Текст листа — піде з hello@pulsarkids.com" />
      </label>
      {note && <p className={note.ok ? styles.noteOk : styles.noteErr}>{note.text}</p>}
      <div className={styles.actions}>
        <button type="button" className={styles.btnPrimary} disabled={busy || !text.trim()} onClick={() => void send()}>
          {busy ? 'Надсилаю…' : 'Надіслати відповідь'}
        </button>
      </div>
    </section>
  );
}

/** «💬 Листування»: one row per address — what we sent it and what it wrote to hello@ — and the chosen conversation. */
function Threads({ adminKey }: { adminKey: string }) {
  const [threads, setThreads] = useState<MailThread[] | null>(null);
  const [chosen, setChosen] = useState<string | null>(null);
  const [filter, setFilter] = useState('');
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    adminMailApi
      .threads(adminKey)
      .then((a) => setThreads(a.threads))
      .catch((err) => setError(errorText(err)));
  }, [adminKey]);
  useEffect(load, [load]);

  if (!threads)
    return (
      <div className={styles.page}>
        <PageHead icon="mail" title="Пошта" />
        <p className={error ? styles.noteErr : styles.meta}>{error ?? 'Завантаження…'}</p>
      </div>
    );
  const shown = threads.filter((t) => !filter || t.address.includes(filter.toLowerCase()) || t.subject.toLowerCase().includes(filter.toLowerCase()));
  return (
    <div className={styles.page}>
      <PageHead icon="mail" title="Пошта" totals={<span>Розмов: {threads.length}</span>} />
      <input className={styles.search} type="search" value={filter} placeholder="Пошук: адреса або тема" onChange={(e) => setFilter(e.target.value)} aria-label="Пошук" />
      {error && <p className={styles.noteErr}>{error}</p>}
      {chosen && <Conversation adminKey={adminKey} address={chosen} onChanged={load} />}
      {shown.length === 0 ? (
        <p className={styles.empty}>Листів ще немає.</p>
      ) : (
        <div className={styles.gamesScroll}>
          <table className={styles.gamesTable}>
            <thead>
              <tr>
                <th>Адреса</th>
                <th>Остання тема</th>
                <th>Коли</th>
                <th>Надіслано / отримано</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((t) => (
                <tr key={t.address} onClick={() => setChosen(t.address)} className={t.address === chosen ? styles.rowOn : undefined} style={{ cursor: 'pointer' }}>
                  <td>
                    {t.unread > 0 && <span className={styles.sideBadge}>{t.unread}</span>} {t.address} {t.parentId ? <span className={styles.meta}>(акаунт #{t.parentId})</span> : null}
                  </td>
                  <td>
                    {t.lastDirection === 'in' ? '📥 ' : '📤 '}
                    {t.subject}
                  </td>
                  <td>{formatMoment(t.lastAt)}</td>
                  <td>
                    {t.out} / {t.in}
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

/**
 * «📬 Пошта» (`/admin/mail`): every letter of ours (the journal `wk_mail_log`, written by `MailSender`) and every letter
 * to hello@ (Resend Inbound), as conversations per address, with an answer from hello@; and the outbox of the
 * weekly digests. Backend `mail/`, `docs/architecture/emails.md`.
 */
export function MailboxPage({ adminKey }: { adminKey: string }) {
  return (
    <TabbedSection label="Пошта" tabs={TABS}>
      <Routes>
        <Route index element={<Threads adminKey={adminKey} />} />
        <Route path="outbox" element={<MailOutboxPage adminKey={adminKey} />} />
      </Routes>
    </TabbedSection>
  );
}
