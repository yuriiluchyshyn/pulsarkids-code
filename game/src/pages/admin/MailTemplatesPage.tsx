import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { adminMailApi, type MailTemplate, type MailTemplateDetail } from '@/core/account/api/client';
import { Spinner } from '@/components/ui/Spinner';
import { TEMPLATE_KIND, TEMPLATE_LANG } from './mailKinds';
import { MAIL_SCENARIOS, scenarioOf } from './mailScenarios';
import { MailTemplatePreview } from './MailTemplatePreview';
import { errorText, formatMoment } from './shared';
import { PageHead } from './PageHead';
import styles from './Admin.module.css';
import mail from './Mail.module.css';

/** A moment as the mail service wrote it (`2026-12-01 01:55:40.017+00` or ISO); a browser reads only ISO. */
const momentOf = (when: string | null) => (when ? formatMoment(when.replace(' ', 'T').replace(/([+-]\d\d)$/, '$1:00')) : '—');
const kindName = (kind: string | null) => (kind ? (TEMPLATE_KIND[kind] ?? kind) : '—');

/**
 * «Шаблони» (`/admin/mail/templates`): every letter's template as Brevo keeps it — read from Brevo on every visit, never
 * from a copy of ours (`pulsar-kids-mail-templates/email-templates/` is the source they are carried over from). Filters by language, scenario (the keyword a template's name starts with, `mailScenarios.ts`) and kind; a
 * template opens filled with example values that can be changed beside it (`MailTemplatePreview`).
 */
export function MailTemplatesPage({ adminKey }: { adminKey: string }) {
  const [query, setQuery] = useSearchParams();
  const lang = query.get('lang') ?? '';
  const kind = query.get('kind') ?? '';
  const scenario = query.get('scenario') ?? '';
  const chosen = query.get('id');
  const [all, setAll] = useState<MailTemplate[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [shown, setShown] = useState<MailTemplateDetail | null>(null);
  const [shownError, setShownError] = useState<string | null>(null);

  const load = () => {
    setAll(null);
    setError(null);
    adminMailApi.templates(adminKey).then((a) => setAll(a.templates), (err) => setError(errorText(err)));
  };
  useEffect(load, [adminKey]);
  useEffect(() => {
    setShown(null);
    setShownError(null);
    if (!chosen) return;
    let gone = false;
    adminMailApi.template(adminKey, chosen).then((one) => !gone && setShown(one), (err) => !gone && setShownError(errorText(err)));
    return () => {
      gone = true;
    };
  }, [adminKey, chosen]);

  const change = (next: Record<string, string>) => {
    const params = new URLSearchParams(query);
    for (const [key, value] of Object.entries(next)) {
      if (value) params.set(key, value);
      else params.delete(key);
    }
    setQuery(params, { replace: true });
  };

  const kinds = useMemo(() => [...new Set((all ?? []).map((t) => t.kind ?? ''))].filter(Boolean).sort((a, b) => kindName(a).localeCompare(kindName(b), 'uk')), [all]);
  const langs = useMemo(() => [...new Set((all ?? []).map((t) => t.lang ?? ''))].filter(Boolean).sort(), [all]);
  const rows = (all ?? []).filter((t) => (!lang || t.lang === lang) && (!kind || t.kind === kind) && (!scenario || scenarioOf(t.name) === scenario));

  return (
    <div className={styles.page}>
      <PageHead icon="sheet" title="Шаблони" totals={all ? <span>У Brevo: {all.length}</span> : undefined}>
        <button type="button" className={styles.btn} onClick={load} disabled={!all && !error}>
          Оновити
        </button>
      </PageHead>
      <div className={mail.filters}>
        <label>
          Мова
          <select className={styles.select} value={lang} onChange={(e) => change({ lang: e.target.value })}>
            <option value="">усі</option>
            {langs.map((one) => (
              <option key={one} value={one}>
                {TEMPLATE_LANG[one] ?? one}
              </option>
            ))}
          </select>
        </label>
        <label>
          Сценарій
          <select className={styles.select} value={scenario} onChange={(e) => change({ scenario: e.target.value })}>
            <option value="">усі</option>
            {MAIL_SCENARIOS.map((one) => (
              <option key={one.key} value={one.key}>
                {one.key}
              </option>
            ))}
          </select>
        </label>
        <label className={mail.wide}>
          Тип
          <select className={styles.select} value={kind} onChange={(e) => change({ kind: e.target.value })}>
            <option value="">усі</option>
            {kinds.map((one) => (
              <option key={one} value={one}>
                {kindName(one)}
              </option>
            ))}
          </select>
        </label>
        {(lang || kind || scenario) && (
          <button type="button" className={styles.btn} onClick={() => change({ lang: '', kind: '', scenario: '' })}>
            Скинути
          </button>
        )}
      </div>
      {error && <p className={styles.noteErr}>{error}</p>}
      {chosen && (
        <>
          {shownError && <p className={styles.noteErr}>{shownError}</p>}
          {!shown ? !shownError && <Spinner /> : <MailTemplatePreview key={shown.id} template={shown} onClose={() => change({ id: '' })} />}
        </>
      )}
      {!all ? (
        !error && <Spinner />
      ) : rows.length === 0 ? (
        <p className={styles.empty}>{all.length === 0 ? 'У Brevo немає жодного шаблону.' : 'Таких шаблонів немає.'}</p>
      ) : (
        <div className={mail.box}>
          <table className={styles.gamesTable}>
            <thead>
              <tr>
                <th>Тип</th>
                <th>Мова</th>
                <th>Назва в Brevo</th>
                <th>Стан</th>
                <th>Оновлено</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((t) => (
                <tr key={t.id} className={[mail.row, t.id === chosen && styles.rowOn].filter(Boolean).join(' ')} onClick={() => change({ id: t.id })}>
                  <td>{kindName(t.kind)}</td>
                  <td>{t.lang ? (TEMPLATE_LANG[t.lang] ?? t.lang) : '—'}</td>
                  <td>
                    {t.name ?? '—'} <span className={styles.meta}>{t.alias}</span>
                  </td>
                  <td>{t.status === 'published' ? 'опубліковано' : t.status === 'draft' ? 'чернетка' : (t.status ?? '—')}</td>
                  <td>{momentOf(t.updatedAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
