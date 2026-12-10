import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { adminMailApi, MAIL_ANSWERS, type AskingLetter, type MailAnswersPage as Shown } from '@/core/account/api/client';
import { Spinner } from '@/components/ui/Spinner';
import { TitleWithInfo } from '@/components/ui/InfoTip';
import { ANSWER, ASKING_LETTER, TEMPLATE_LANG } from './mailKinds';
import { Pages } from './Pages';
import { PageHead } from './PageHead';
import { errorText, formatMoment } from './shared';
import styles from './Admin.module.css';
import mail from './Mail.module.css';

const percent = (part: number, whole: number) => (whole ? `${Math.round((part / whole) * 100)} %` : '—');

/** «Відповіді» (`/admin/mail/answers`): what families answered to the questions of the engagement letters. */
export function MailAnswersPage({ adminKey }: { adminKey: string }) {
  const [query, setQuery] = useSearchParams();
  const letter = query.get('letter') ?? '';
  const lang = query.get('lang') ?? '';
  const country = query.get('country') ?? '';
  const from = query.get('from') ?? '';
  const to = query.get('to') ?? '';
  const page = Number(query.get('page')) || 1;
  const [shown, setShown] = useState<Shown | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let gone = false;
    setShown(null);
    setError(null);
    adminMailApi.answers(adminKey, { letter, lang, country, from, to, page }).then((next) => !gone && setShown(next), (err) => !gone && setError(errorText(err)));
    return () => {
      gone = true;
    };
  }, [adminKey, letter, lang, country, from, to, page]);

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
      <PageHead icon="chart" title="Відповіді" />
      <div className={mail.filters}>
        <label>
          Лист
          <select className={styles.select} value={letter} onChange={(e) => change({ letter: e.target.value })}>
            <option value="">усі</option>
            {(Object.keys(ASKING_LETTER) as AskingLetter[]).map((id) => (
              <option key={id} value={id}>
                {ASKING_LETTER[id]}
              </option>
            ))}
          </select>
        </label>
        <label>
          Мова
          <select className={styles.select} value={lang} onChange={(e) => change({ lang: e.target.value })}>
            <option value="">усі</option>
            {Object.entries(TEMPLATE_LANG).map(([id, name]) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Країна
          <select className={styles.select} value={country} onChange={(e) => change({ country: e.target.value })}>
            <option value="">усі</option>
            {[...new Set([...(shown?.countries ?? []), ...(country ? [country] : [])])].map((id) => (
              <option key={id} value={id}>
                {id}
              </option>
            ))}
          </select>
        </label>
        <label>
          Від
          <input className={styles.search} type="date" value={from} onChange={(e) => change({ from: e.target.value })} />
        </label>
        <label>
          До
          <input className={styles.search} type="date" value={to} onChange={(e) => change({ to: e.target.value })} />
        </label>
      </div>
      {error && <p className={styles.noteErr}>{error}</p>}
      {!shown ? (
        !error && <Spinner />
      ) : (
        <>
          {shown.letters
            .filter((one) => !letter || one.letter === letter)
            .map((one) => (
              <div key={one.letter} className={styles.editor}>
                <h2>
                  <TitleWithInfo label={ASKING_LETTER[one.letter]} info="Відсоток біля кожної відповіді — від родин, що відповіли. Одна родина дає одну відповідь на лист і може її змінити; клік у листі без «Надіслати» не рахується.">
                    {ASKING_LETTER[one.letter]}
                  </TitleWithInfo>
                </h2>
                <p className={styles.meta}>
                  Відповіли родин: {one.answered}. Скільки листів дійшло — у Brevo, у звітах сценаріїв «Залучення · день N».
                </p>
                <div className={mail.box}>
                  <table className={styles.gamesTable}>
                    <thead>
                      <tr>
                        <th>Відповідь</th>
                        <th>Родин</th>
                        <th>Частка</th>
                      </tr>
                    </thead>
                    <tbody>
                      {MAIL_ANSWERS[one.letter].map((answer) => (
                        <tr key={answer}>
                          <td>{ANSWER[answer]}</td>
                          <td>{one.counts[answer] ?? 0}</td>
                          <td>{percent(one.counts[answer] ?? 0, one.answered)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          {shown.total === 0 ? (
            <p className={styles.meta}>Відповідей ще немає.</p>
          ) : (
            <>
              <div className={mail.box}>
                <table className={styles.gamesTable}>
                  <thead>
                    <tr>
                      <th>Коли</th>
                      <th>Родина</th>
                      <th>Лист</th>
                      <th>Відповідь</th>
                      <th>Коментар</th>
                      <th>Дії</th>
                    </tr>
                  </thead>
                  <tbody>
                    {shown.rows.map((row) => (
                      <tr key={`${row.parentId}-${row.letter}`}>
                        <td>{formatMoment(row.at)}</td>
                        <td>
                          {row.email} · {row.lang}
                          {row.country ? ` · ${row.country}` : ''}
                        </td>
                        <td>{ASKING_LETTER[row.letter]}</td>
                        <td>{ANSWER[row.answer]}</td>
                        <td>{row.comment ?? '—'}</td>
                        <td>
                          <Link to={`/admin?who=${encodeURIComponent(row.email)}`}>Відкрити акаунт</Link> · <Link to={`/admin/mail?who=${encodeURIComponent(row.email)}&open=${encodeURIComponent(row.email)}`}>Відповісти</Link>
                        </td>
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
