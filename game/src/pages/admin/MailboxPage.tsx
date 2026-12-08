import { useCallback, useEffect, useState } from 'react';
import { Route, Routes, useSearchParams } from 'react-router-dom';
import { adminMailApi, type MailLetter, type MailLogPage } from '@/core/account/api/client';
import { Spinner } from '@/components/ui/Spinner';
import { MAIL_KIND } from './mailKinds';
import { MailTemplatesPage } from './MailTemplatesPage';
import { MailScenariosPage } from './MailScenariosPage';
import { MailAnswersPage } from './MailAnswersPage';
import { MailingsPage } from './MailingsPage';
import { NoticesPage } from './NoticesPage';
import { Pages } from './Pages';
import { MailOutboxPage } from './MailOutboxPage';
import { errorText, formatMoment } from './shared';
import { PageHead } from './PageHead';
import styles from './Admin.module.css';
import mail from './Mail.module.css';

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
            <b>{l.direction === 'in' ? `від ${address}` : `від ${l.ours ?? 'нас'}`}</b> · {MAIL_KIND[l.kind] ?? l.kind} · {formatMoment(l.createdAt)}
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
            <p className={styles.meta}>📎 {l.attachments.map((a) => a.filename).join(', ')} (файли — у Gmail)</p>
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

/** «Листування»: every letter by type, period and recipient, a page at a time (kept in the address); a letter opens its conversation. */
function Letters({ adminKey }: { adminKey: string }) {
  const [query, setQuery] = useSearchParams();
  const kinds = query.get('kinds') ?? '';
  const from = query.get('from') ?? '';
  const to = query.get('to') ?? '';
  const who = query.get('who') ?? '';
  const page = Number(query.get('page')) || 1;
  const [shown, setShown] = useState<MailLogPage | null>(null);
  const [chosen, setChosen] = useState<string | null>(query.get('open'));
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(
    () =>
      adminMailApi.log(adminKey, { kinds, from, to, who, page }).then(
        (next) => {
          setShown(next);
          setError(null);
        },
        (err) => setError(errorText(err)),
      ),
    [adminKey, kinds, from, to, who, page],
  );
  // A pause after the last letter typed, not a request for each.
  useEffect(() => {
    const timer = window.setTimeout(() => void load(), 250);
    return () => window.clearTimeout(timer);
  }, [load]);

  const change = (next: Record<string, string>) => {
    const params = new URLSearchParams(query);
    params.delete('page');
    for (const [key, value] of Object.entries(next)) {
      if (value) params.set(key, value);
      else params.delete(key);
    }
    setQuery(params, { replace: true });
  };
  const picked = kinds ? kinds.split(',') : [];
  const toggle = (kind: string) => change({ kinds: (picked.includes(kind) ? picked.filter((one) => one !== kind) : [...picked, kind]).join(',') });
  const reload = useCallback(() => void load(), [load]);

  return (
    <div className={styles.page}>
      <PageHead icon="mail" title="Пошта" totals={shown && shown.unread > 0 ? <span>Непрочитаних: {shown.unread}</span> : undefined} />
      <div className={mail.filters}>
        <div className={mail.field}>
          <span>Типи листів</span>
          <details className={mail.kinds}>
            <summary>{picked.length === 0 ? 'усі' : picked.length === 1 ? (MAIL_KIND[picked[0] as keyof typeof MAIL_KIND] ?? picked[0]) : `вибрано: ${picked.length}`}</summary>
            <div className={mail.kindList}>
              {Object.entries(MAIL_KIND).map(([kind, name]) => (
                <label key={kind}>
                  <input type="checkbox" checked={picked.includes(kind)} onChange={() => toggle(kind)} /> {name}
                </label>
              ))}
            </div>
          </details>
        </div>
        <label>
          Від
          <input className={styles.search} type="date" value={from} max={to || undefined} onChange={(e) => change({ from: e.target.value })} />
        </label>
        <label>
          До
          <input className={styles.search} type="date" value={to} min={from || undefined} onChange={(e) => change({ to: e.target.value })} />
        </label>
        <label className={mail.wide}>
          Кому
          <input className={styles.search} type="search" value={who} placeholder="Пошта або №; кілька через кому" onChange={(e) => change({ who: e.target.value })} />
        </label>
        {(kinds || from || to || who) && (
          <button type="button" className={styles.btn} onClick={() => setQuery({}, { replace: true })}>
            Скинути
          </button>
        )}
      </div>
      {error && <p className={styles.noteErr}>{error}</p>}
      {chosen && <Conversation adminKey={adminKey} address={chosen} onChanged={reload} />}
      {!shown ? (
        !error && <Spinner />
      ) : shown.total === 0 ? (
        <p className={styles.empty}>Таких листів немає.</p>
      ) : (
        <>
          <div className={mail.box}>
            <table className={styles.gamesTable}>
              <thead>
                <tr>
                  <th>Адреса</th>
                  <th>Тип</th>
                  <th>Тема</th>
                  <th>Коли</th>
                  <th>Стан</th>
                </tr>
              </thead>
              <tbody>
                {shown.rows.map((row) => (
                  <tr key={row.id} className={[mail.row, row.direction === 'in' && !row.readAt && mail.unread, row.address === chosen && styles.rowOn].filter(Boolean).join(' ')} onClick={() => setChosen(row.address)}>
                    <td>
                      {row.address} {row.parentId ? <span className={styles.meta}>(акаунт #{row.parentId})</span> : null}
                    </td>
                    <td>{MAIL_KIND[row.kind] ?? row.kind}</td>
                    <td>{row.subject || '(без теми)'}</td>
                    <td>{formatMoment(row.createdAt)}</td>
                    <td title={row.error ?? undefined}>{row.status === 'failed' ? 'не надіслано' : row.direction === 'in' ? 'отримано' : 'надіслано'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pages page={page} pageSize={shown.pageSize} total={shown.total} onPage={(next) => change({ page: String(next) })} />
        </>
      )}
    </div>
  );
}

/**
 * «📬 Пошта» (`/admin/mail`): every letter of ours (the journal `wk_mail_log`, written by `MailSender`) and every letter
 * to hello@ (Brevo Inbound), by filters, a letter's conversation with an answer from hello@; the mailings and who is subscribed; and the outbox of the
 * weekly digests; the letters' templates as Brevo keeps them. Backend `mail/`, `docs/architecture/emails.md`.
 */
export function MailboxPage({ adminKey }: { adminKey: string }) {
  return (
    <Routes>
      <Route index element={<Letters adminKey={adminKey} />} />
      <Route path="answers" element={<MailAnswersPage adminKey={adminKey} />} />
      <Route path="mailings" element={<MailingsPage adminKey={adminKey} />} />
      <Route path="notices" element={<NoticesPage adminKey={adminKey} />} />
      <Route path="outbox" element={<MailOutboxPage adminKey={adminKey} />} />
      <Route path="scenarios" element={<MailScenariosPage adminKey={adminKey} />} />
      <Route path="templates" element={<MailTemplatesPage adminKey={adminKey} />} />
    </Routes>
  );
}
