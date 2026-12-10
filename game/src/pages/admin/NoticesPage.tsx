import { useCallback, useEffect, useState } from 'react';
import { adminMailApi, noticesApi, type Notice, type NoticeKind, type NoticeRow } from '@/core/account/api/client';
import { Spinner } from '@/components/ui/Spinner';
import { errorText, formatMoment } from './shared';
import { PageHead } from './PageHead';
import styles from './Admin.module.css';

const KIND: Record<NoticeKind, { label: string; days: number }> = {
  terms: { label: 'Умови користування', days: 14 },
  price: { label: 'Ціна плану', days: 30 },
  privacy: { label: 'Політика конфіденційності', days: 1 },
};
const LANGS = ['uk', 'en', 'pl'] as const;
type Texts = Record<(typeof LANGS)[number], string>;
const EMPTY: Texts = { uk: '', en: '', pl: '' };
/** What a letter's variable holds (a Brevo template). */
const MAX_TEXT = 2000;
const LETTER: Record<string, string> = { pending: 'у черзі', sent: 'надіслано', failed: 'не надіслано', skipped: 'пропущено' };

/** The earliest day a notice of this kind may take effect, made today. */
function earliest(kind: NoticeKind): string {
  const at = new Date();
  at.setDate(at.getDate() + KIND[kind].days);
  return `${at.getFullYear()}-${String(at.getMonth() + 1).padStart(2, '0')}-${String(at.getDate()).padStart(2, '0')}`;
}

function Told({ adminKey, id }: { adminKey: string; id: string }) {
  const [rows, setRows] = useState<NoticeRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const load = useCallback(() => noticesApi.told(adminKey, id).then((a) => setRows(a.rows), (err) => setError(errorText(err))), [adminKey, id]);
  useEffect(() => void load(), [load]);
  const again = async (letter: number) => {
    try {
      await adminMailApi.retry(adminKey, letter);
      await load();
    } catch (err) {
      setError(errorText(err));
    }
  };
  if (error) return <p className={styles.noteErr}>{error}</p>;
  if (!rows) return <Spinner />;
  return (
    <div className={styles.gamesScroll}>
      <table className={styles.gamesTable}>
        <thead>
          <tr>
            <th>Пошта</th>
            <th>Лист</th>
            <th>Надіслано</th>
            <th>«Зрозуміло»</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.parentId}>
              <td>
                {r.address ?? '—'} (#{r.parentId})
              </td>
              <td title={r.error ?? undefined}>{r.status ? (LETTER[r.status] ?? r.status) : '—'}</td>
              <td>{formatMoment(r.sentAt)}</td>
              <td>{formatMoment(r.readAt)}</td>
              <td>
                {r.status === 'failed' && r.letter !== null && (
                  <button type="button" className={styles.btn} onClick={() => void again(r.letter!)}>
                    Переслати
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** «Зміни умов» (`/admin/mail/notices`): the owner tells the families of a change, and sees who was told and who read it. */
export function NoticesPage({ adminKey }: { adminKey: string }) {
  const [notices, setNotices] = useState<Notice[] | null>(null);
  const [kind, setKind] = useState<NoticeKind>('terms');
  const [plan, setPlan] = useState<'family' | 'basic'>('family');
  const [effective, setEffective] = useState(earliest('terms'));
  const [text, setText] = useState<Texts>(EMPTY);
  const [open, setOpen] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => noticesApi.list(adminKey).then((a) => setNotices(a.notices), (err) => setError(errorText(err))), [adminKey]);
  useEffect(() => void load(), [load]);

  const run = async (what: () => Promise<unknown>) => {
    setBusy(true);
    setError(null);
    try {
      await what();
      await load();
      return true;
    } catch (err) {
      setError(errorText(err));
      return false;
    } finally {
      setBusy(false);
    }
  };
  const create = async () => {
    const made = await run(() => noticesApi.create(adminKey, { kind, effective, text, ...(kind === 'price' ? { plan } : {}) }));
    if (made) setText(EMPTY);
  };
  const send = (n: Notice) => {
    if (window.confirm(`Надіслати лист ${n.total} родинам? Скасувати після цього не можна.`)) void run(() => noticesApi.send(adminKey, n.id));
  };
  const ready = LANGS.every((l) => text[l].trim() !== '');

  return (
    <div className={styles.page}>
      <PageHead icon="letter" title="Зміни умов" />
      {error && <p className={styles.noteErr}>{error}</p>}
      <section className={styles.editor}>
        <h2>Нове повідомлення</h2>
        <div className={styles.fields}>
          <label className={styles.field}>
            Що змінюється
            <select
              className={styles.select}
              value={kind}
              onChange={(e) => {
                const next = e.target.value as NoticeKind;
                setKind(next);
                setEffective(earliest(next));
              }}
            >
              {(Object.keys(KIND) as NoticeKind[]).map((k) => (
                <option key={k} value={k}>
                  {KIND[k].label}
                </option>
              ))}
            </select>
          </label>
          {kind === 'price' && (
            <label className={styles.field}>
              План
              <select className={styles.select} value={plan} onChange={(e) => setPlan(e.target.value as 'family' | 'basic')}>
                <option value="family">Сімейний</option>
                <option value="basic">Базовий</option>
              </select>
            </label>
          )}
          <label className={styles.field}>
            Діє з (не раніше ніж через {KIND[kind].days} дн.)
            <input className={styles.search} type="date" min={earliest(kind)} value={effective} onChange={(e) => setEffective(e.target.value)} />
          </label>
        </div>
        {LANGS.map((l) => (
          <label key={l} className={styles.field}>
            Що саме змінюється ({l})
            <textarea className={styles.search} rows={4} maxLength={MAX_TEXT} value={text[l]} onChange={(e) => setText((all) => ({ ...all, [l]: e.target.value }))} />
          </label>
        ))}
        <div className={styles.actions}>
          <button type="button" className={styles.btnPrimary} disabled={busy || !ready || !effective} onClick={() => void create()}>
            {busy && <Spinner />} Створити чернетку
          </button>
        </div>
      </section>
      {!notices ? (
        !error && <Spinner />
      ) : notices.length === 0 ? (
        <p className={styles.empty}>Повідомлень ще не було.</p>
      ) : (
        notices.map((n) => (
          <section key={n.id} className={styles.editor}>
            <h2>
              {KIND[n.kind].label}
              {n.plan ? ` · ${n.plan === 'family' ? 'Сімейний' : 'Базовий'}` : ''} · з {n.effective}{' '}
              <span className={n.sentAt ? styles.pillOn : styles.pillOff}>{n.sentAt ? `надіслано ${formatMoment(n.sentAt)}` : 'чернетка'}</span>
            </h2>
            {n.sentAt ? (
              <p className={styles.meta}>
                Родин: {n.total} · надіслано: {n.out} · не надіслано: {n.failed} · прочитали: {n.read}
              </p>
            ) : (
              <>
                <p className={styles.meta}>Піде родинам: {n.total}</p>
                {LANGS.map((l) => (
                  <details key={l}>
                    <summary>Лист ({l})</summary>
                    <pre className={styles.mailText}>{n.preview[l]}</pre>
                  </details>
                ))}
              </>
            )}
            <div className={styles.actions}>
              {n.sentAt ? (
                <button type="button" className={styles.btn} onClick={() => setOpen(open === n.id ? null : n.id)}>
                  {open === n.id ? 'Сховати список' : 'Кому надіслано'}
                </button>
              ) : (
                <>
                  <button type="button" className={styles.btnPrimary} disabled={busy || n.total === 0} onClick={() => send(n)}>
                    {busy && <Spinner />} Надіслати
                  </button>
                  <button type="button" className={styles.btnDanger} disabled={busy} onClick={() => void run(() => noticesApi.drop(adminKey, n.id))}>
                    Видалити чернетку
                  </button>
                </>
              )}
            </div>
            {open === n.id && <Told adminKey={adminKey} id={n.id} />}
          </section>
        ))
      )}
    </div>
  );
}
