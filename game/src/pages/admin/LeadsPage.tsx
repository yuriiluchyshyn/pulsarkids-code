import { useEffect, useState } from 'react';
import { adminApi, type SheetLead } from '@/core/account/api/client';
import { errorText, formatMoment } from './shared';
import { TitleWithInfo } from '@/components/ui/InfoTip';
import { PageHead } from './PageHead';
import styles from './Admin.module.css';

/** A CSV of the list, to load into a mailing tool. */
function csvOf(leads: SheetLead[]): string {
  const cell = (value: string | null) => `"${(value ?? '').replace(/"/g, '""')}"`;
  const head = ['email', 'created_at', 'lang', 'country', 'page', 'source', 'link'].join(',');
  return [head, ...leads.map((l) => [l.email, l.createdAt, l.lang, l.country, l.page, l.source, l.link].map(cell).join(','))].join('\n');
}

/**
 * `/admin/leads` («📩 Аркуші: пошта», a section of its own) — the addresses parents left on the site to print the worksheets
 * (`website/src/scripts/sheet-gate.ts`), newest first, with where they were left and where the visitor came from.
 */
export function LeadsPage({ adminKey }: { adminKey: string }) {
  const [leads, setLeads] = useState<SheetLead[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    adminApi
      .listSheetLeads(adminKey)
      .then((page) => setLeads(page.leads))
      .catch((err) => setError(errorText(err)));
  }, [adminKey]);

  const download = () => {
    if (!leads) return;
    const url = URL.createObjectURL(new Blob([csvOf(leads)], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `pulsar-worksheet-leads-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!leads)
    return (
      <div className={styles.page}>
        <PageHead icon="sheet" title="Аркуші: пошта" />
        <p className={error ? styles.noteErr : styles.meta}>{error ?? 'Завантаження…'}</p>
      </div>
    );
  return (
    <div className={styles.page}>
      <PageHead
        icon="sheet"
        title={<TitleWithInfo info="Адреси, які батьки залишили на сайті, щоб друкувати аркуші. Одна адреса — один рядок; зберігаються 24 місяці.">Аркуші: пошта</TitleWithInfo>}
        totals={<span>📩 Адрес: {leads.length}</span>}
      >
        <button type="button" className={styles.btn} onClick={download} disabled={leads.length === 0}>
          ⬇️ CSV
        </button>
      </PageHead>
      {leads.length === 0 ? (
        <p className={styles.empty}>Ще ніхто не залишив адреси.</p>
      ) : (
        <div className={styles.gamesScroll}>
          <table className={styles.gamesTable}>
            <thead>
              <tr>
                <th>Пошта</th>
                <th>Коли</th>
                <th>Мова</th>
                <th>Країна</th>
                <th>Сторінка</th>
                <th>Джерело</th>
                <th>Посилання</th>
              </tr>
            </thead>
            <tbody>
              {leads.map((lead) => (
                <tr key={lead.id}>
                  <td>{lead.email}</td>
                  <td>{formatMoment(lead.createdAt)}</td>
                  <td>{lead.lang ?? '—'}</td>
                  <td>{lead.country ?? '—'}</td>
                  <td>{lead.page ?? '—'}</td>
                  <td>{lead.source ?? '—'}</td>
                  <td>{lead.link ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
