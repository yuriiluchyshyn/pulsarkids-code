import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { adminMailApi, type Mailing, type MailingPage, type MailingId } from '@/core/account/api/client';
import { Spinner } from '@/components/ui/Spinner';
import { MAIL_BLOCK, MAILING } from './mailKinds';
import { Pages } from './Pages';
import { errorText, formatMoment } from './shared';
import { PageHead } from './PageHead';
import styles from './Admin.module.css';
import mail from './Mail.module.css';

const PLAN: Record<string, string> = { free: 'Безкоштовний', basic: 'Базовий', family: 'Сімейний', max: 'Максимальний' };

/** «Розсилки» (`/admin/mail/mailings`): each mailing and who is subscribed to it. The families' switches are their own: nothing is changed here. */
export function MailingsPage({ adminKey }: { adminKey: string }) {
  const [query, setQuery] = useSearchParams();
  const id = query.get('id') as MailingId | null;
  const who = query.get('who') ?? '';
  const subscribed = query.get('subscribed') ?? '';
  const page = Number(query.get('page')) || 1;
  const [mailings, setMailings] = useState<Mailing[] | null>(null);
  const [shown, setShown] = useState<MailingPage | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    adminMailApi.mailings(adminKey).then((a) => setMailings(a.mailings), (err) => setError(errorText(err)));
  }, [adminKey]);

  useEffect(() => {
    if (!id) return;
    let gone = false;
    setShown(null);
    const timer = window.setTimeout(() => {
      adminMailApi.mailing(adminKey, id, { who, subscribed, page }).then((next) => !gone && setShown(next), (err) => !gone && setError(errorText(err)));
    }, 250);
    return () => {
      gone = true;
      window.clearTimeout(timer);
    };
  }, [adminKey, id, who, subscribed, page]);

  const change = (next: Record<string, string>) => {
    const params = new URLSearchParams(query);
    params.delete('page');
    for (const [key, value] of Object.entries(next)) {
      if (value) params.set(key, value);
      else params.delete(key);
    }
    setQuery(params, { replace: true });
  };

  return (
    <div className={styles.page}>
      <PageHead icon="mail" title="Розсилки" />
      {error && <p className={styles.noteErr}>{error}</p>}
      {!mailings ? (
        !error && <Spinner />
      ) : (
        <div className={mail.mailings}>
          {mailings.map((one) => (
            <button key={one.id} type="button" className={one.id === id ? `${mail.mailing} ${mail.mailingOn}` : mail.mailing} aria-pressed={one.id === id} onClick={() => change({ id: one.id })}>
              <strong>
                {MAILING[one.id].title} <span className={one.enabled ? styles.pillOn : styles.pillOff}>{one.soon ? 'скоро' : one.enabled ? 'увімкнено' : 'вимкнено'}</span>
              </strong>
              <small>{MAILING[one.id].when}</small>
              <span>
                Підписано: {one.subscribed} із {one.total}
              </span>
            </button>
          ))}
        </div>
      )}
      {id && (
        <>
          <div className={mail.filters}>
            <label className={mail.wide}>
              Пошук
              <input className={styles.search} type="search" value={who} placeholder="Пошта або номер акаунта" onChange={(e) => change({ who: e.target.value })} />
            </label>
            <label>
              Показати
              <select className={styles.select} value={subscribed} onChange={(e) => change({ subscribed: e.target.value })}>
                <option value="">усі акаунти</option>
                <option value="true">підписані</option>
                <option value="false">не підписані</option>
              </select>
            </label>
          </div>
          {!shown ? (
            !error && <Spinner />
          ) : (
            <>
              <div className={mail.box}>
                <table className={styles.gamesTable}>
                  <thead>
                    <tr>
                      <th>Пошта</th>
                      <th>Акаунт</th>
                      <th>Мова</th>
                      <th>План</th>
                      <th>Підписка</th>
                      <th>Останній лист</th>
                    </tr>
                  </thead>
                  <tbody>
                    {shown.rows.map((row) => (
                      <tr key={row.parentId}>
                        <td>{row.email}</td>
                        <td>#{row.parentId}</td>
                        <td>{row.lang}</td>
                        <td>{row.plan ? (PLAN[row.plan] ?? row.plan) : '—'}</td>
                        <td>
                          {row.block ? MAIL_BLOCK[row.block] : 'підписаний'}
                          {row.existing && !row.block ? ' (наявний акаунт, згоди не питали)' : ''}
                        </td>
                        <td>{formatMoment(row.lastAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Pages page={page} pageSize={shown.pageSize} total={shown.total} onPage={(next) => change({ page: String(next) })} />
            </>
          )}
        </>
      )}
    </div>
  );
}
