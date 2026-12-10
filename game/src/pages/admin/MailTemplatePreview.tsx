import { useMemo, useState } from 'react';
import type { MailTemplateDetail } from '@/core/account/api/client';
import { mockOf } from './mailMocks';
import { fill, fillText, startingValues, valuesOf, variablesOf } from './mailPreview';
import { TEMPLATE_KIND, TEMPLATE_LANG } from './mailKinds';
import styles from './Admin.module.css';
import mail from './Mail.module.css';

const WIDTHS = [
  { px: 640, label: 'Десктоп 600' },
  { px: 375, label: 'Мобільний 375' },
];
/** The choice that shows the template as Brevo keeps it, every variable shown as `{{{VARIABLE}}}`, unfilled. */
const RAW = '';
const isAddress = (name: string) => /_URL$/.test(name);
const isLong = (value: string) => value.length > 60 || value.includes('\n');

/**
 * One template of «Шаблони»: the letter on the left, filled with an example (`pulsar-kids-mail-templates/email-templates/mocks/<kind>.json`), and on
 * the right a panel of every variable the template has, each value changeable — the letter follows at once. Nothing is
 * saved: a changed value lives until another template or example is chosen (the page mounts it with `key={template.id}`).
 * Engine — `mailPreview.ts`.
 */
export function MailTemplatePreview({ template, onClose }: { template: MailTemplateDetail; onClose: () => void }) {
  const html = template.html ?? '';
  const mock = mockOf(template.kind);
  const examples = mock?.examples ?? [];
  const variables = useMemo(() => {
    const out = [...template.variables];
    for (const name of variablesOf(html)) if (!out.includes(name)) out.push(name);
    return out;
  }, [template.variables, html]);
  const [exampleId, setExampleId] = useState(examples[0]?.id ?? RAW);
  const example = examples.find((one) => one.id === exampleId);
  const [values, setValues] = useState<Record<string, string>>(() => startingValues(variables, example, template.lang));
  const [width, setWidth] = useState(WIDTHS[0].px);
  const [copied, setCopied] = useState(false);

  /** Another example starts from its own values; what was typed before is let go. */
  const choose = (id: string) => {
    setExampleId(id);
    setValues(id === RAW ? {} : startingValues(variables, examples.find((one) => one.id === id), template.lang));
  };

  const filled = useMemo(() => (exampleId === RAW ? { html, missing: [], unused: [] } : fill(html, values)), [html, values, exampleId]);
  const subject = exampleId === RAW ? template.subject : fillText(template.subject ?? '', values);
  const stale = Object.keys(valuesOf(example, template.lang)).filter((name) => !variables.includes(name));
  const given = valuesOf(example, template.lang);
  const changed = example ? variables.some((name) => values[name] !== given[name]) : Object.keys(values).length > 0;

  const copy = async () => {
    const lang = template.lang ?? 'all';
    await navigator.clipboard.writeText(JSON.stringify({ [lang]: values }, null, 2));
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <section className={mail.template}>
      <div className={mail.templateHead}>
        <div>
          <p className={styles.meta}>
            {template.kind ? (TEMPLATE_KIND[template.kind] ?? template.kind) : '—'} · {template.lang ? (TEMPLATE_LANG[template.lang] ?? template.lang) : 'без мови'} · <code>{template.alias}</code>
          </p>
          <h3 className={mail.templateSubject}>{subject || '(без теми)'}</h3>
          <p className={styles.meta}>Тема шаблону в Brevo; API може дати листу свою.</p>
        </div>
        <div className={mail.templateTools}>
          <div className={styles.tabs}>
            {WIDTHS.map((w) => (
              <button key={w.px} type="button" className={w.px === width ? `${styles.tab} ${styles.tabOn}` : styles.tab} aria-pressed={w.px === width} onClick={() => setWidth(w.px)}>
                {w.label}
              </button>
            ))}
          </div>
          <a className={styles.btn} href="https://app.brevo.com/templates/listing" target="_blank" rel="noreferrer">
            Відкрити в Brevo
          </a>
          <button type="button" className={styles.btn} onClick={onClose}>
            Закрити
          </button>
        </div>
      </div>
      <div className={mail.previewGrid}>
        {html ? (
          <iframe className={mail.templateFrame} style={{ maxWidth: width }} sandbox="" srcDoc={filled.html} title={subject ?? template.alias ?? ''} />
        ) : (
          <p className={styles.empty}>У шаблона немає HTML.</p>
        )}
        <aside className={mail.mockPanel} aria-label="Дані для перегляду">
          <label className={mail.mockField}>
            <span>Приклад</span>
            <select className={styles.select} value={exampleId} onChange={(e) => choose(e.target.value)}>
              {examples.map((one) => (
                <option key={one.id} value={one.id}>
                  {one.name}
                </option>
              ))}
              <option value={RAW}>Як у Brevo, без даних</option>
            </select>
          </label>
          {mock?.about && <p className={styles.meta}>{mock.about}</p>}
          {!mock && (
            <p className={styles.noteErr}>
              Для цього типу ще немає прикладів: додайте <code>pulsar-kids-mail-templates/email-templates/mocks/{template.kind ?? '…'}.json</code> (скіл <code>mail-templates</code>). Поки що значення можна ввести руками.
            </p>
          )}
          {exampleId !== RAW && (
            <>
              {filled.missing.length > 0 && <p className={styles.noteErr}>Без значення (у листі підсвічено): {filled.missing.join(', ')}</p>}
              {stale.length > 0 && <p className={styles.meta}>У прикладі є змінні, яких шаблон не має: {stale.join(', ')}</p>}
              <div className={mail.mockFields}>
                {variables.map((name) => {
                  const value = values[name] ?? '';
                  const hint = mock?.hints?.[name];
                  const set = (next: string) => setValues((was) => ({ ...was, [name]: next }));
                  return (
                    <label key={name} className={mail.mockField}>
                      <span>
                        <code>{name}</code>
                        {hint && <small>{hint}</small>}
                      </span>
                      {isAddress(name) || !isLong(value) ? (
                        <input className={styles.search} type={isAddress(name) ? 'url' : 'text'} value={value} placeholder="порожньо" onChange={(e) => set(e.target.value)} />
                      ) : (
                        <textarea className={mail.mockText} rows={Math.min(8, Math.max(3, value.split('\n').length + 1))} value={value} onChange={(e) => set(e.target.value)} />
                      )}
                    </label>
                  );
                })}
              </div>
              <div className={mail.templateTools}>
                <button type="button" className={styles.btn} disabled={!changed} onClick={() => setValues(startingValues(variables, example, template.lang))}>
                  Повернути приклад
                </button>
                <button type="button" className={styles.btn} onClick={copy}>
                  {copied ? 'Скопійовано ✓' : 'Скопіювати як JSON'}
                </button>
              </div>
            </>
          )}
        </aside>
      </div>
    </section>
  );
}
