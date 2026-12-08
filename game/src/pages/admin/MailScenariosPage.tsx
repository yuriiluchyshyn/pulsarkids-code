import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminMailApi, type MailTemplate } from '@/core/account/api/client';
import { Spinner } from '@/components/ui/Spinner';
import { MAIL_SCENARIOS, SCENARIO_BY, scenarioOf } from './mailScenarios';
import { errorText } from './shared';
import { PageHead } from './PageHead';
import styles from './Admin.module.css';
import mail from './Mail.module.css';

/** One row a template of Brevo, its languages and variants folded: `ENGAGEMENT-day-one` for `ENGAGEMENT-day-one-played-uk`. */
const nameOf = (t: MailTemplate) => t.name ?? t.kind ?? t.alias ?? '';

/**
 * «Сценарії» (`/admin/mail/scenarios`): every scenario our letters go out by — who sends it, when, to whom, what switches
 * it — and its templates in Brevo, found by the keyword their names start with (`mailScenarios.ts`). A template whose
 * name starts with no known keyword is listed at the end, to be renamed.
 */
export function MailScenariosPage({ adminKey }: { adminKey: string }) {
  const [all, setAll] = useState<MailTemplate[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = () => {
    setAll(null);
    setError(null);
    adminMailApi.templates(adminKey).then((a) => setAll(a.templates), (err) => setError(errorText(err)));
  };
  useEffect(load, [adminKey]);

  const byScenario = useMemo(() => {
    const out = new Map<string, string[]>();
    for (const t of all ?? []) {
      const name = nameOf(t);
      const key = MAIL_SCENARIOS.some((s) => s.key === scenarioOf(name)) ? scenarioOf(name)! : '';
      const names = out.get(key) ?? [];
      if (!names.includes(name)) names.push(name);
      out.set(key, names);
    }
    for (const names of out.values()) names.sort();
    return out;
  }, [all]);
  const strays = byScenario.get('') ?? [];

  return (
    <div className={styles.page}>
      <PageHead icon="tools" title="Сценарії" totals={<span>Сценаріїв: {MAIL_SCENARIOS.length}</span>}>
        <button type="button" className={styles.btn} onClick={load} disabled={!all && !error}>
          Оновити
        </button>
      </PageHead>
      <p className={styles.meta}>
        Сценарій — група листів. Назва кожного шаблону в Brevo починається з ключового слова його сценарію й дефіса: <code>START_PROGRAM-first-game</code>,{' '}
        <code>ENGAGEMENT-day-one</code>. Шаблони нижче — такі, як вони зараз у Brevo.
      </p>
      {error && <p className={styles.noteErr}>{error}</p>}
      <div className={mail.scenarios}>
        {MAIL_SCENARIOS.map((s) => {
          const names = byScenario.get(s.key) ?? [];
          return (
            <section key={s.key} className={mail.scenario}>
              <header>
                <code className={mail.scenarioKey}>{s.key}-</code>
                <h3>{s.title}</h3>
                <span className={mail.scenarioBy}>{SCENARIO_BY[s.by]}</span>
              </header>
              <p>{s.about}</p>
              <dl>
                <dt>Коли</dt>
                <dd>{s.when}</dd>
                <dt>Кому</dt>
                <dd>{s.who}</dd>
                <dt>Вмикає</dt>
                <dd>{s.switch}</dd>
                <dt>Шаблони</dt>
                <dd>
                  {!all ? (
                    !error && <Spinner />
                  ) : names.length === 0 ? (
                    <span className={styles.noteErr}>у Brevo немає жодного шаблону {s.key}-…</span>
                  ) : (
                    <details>
                      <summary>{names.length} у Brevo</summary>
                      <ul className={mail.scenarioTemplates}>
                        {names.map((name) => (
                          <li key={name}>{name}</li>
                        ))}
                      </ul>
                      <Link to={`/admin/mail/templates?scenario=${s.key}`}>Переглянути в «Шаблонах»</Link>
                    </details>
                  )}
                </dd>
              </dl>
            </section>
          );
        })}
      </div>
      {strays.length > 0 && (
        <section className={mail.scenario}>
          <header>
            <h3>Шаблони без сценарію</h3>
          </header>
          <p>Їхня назва не починається з ключового слова сценарію: старі копії або шаблони, створені в самому Brevo.</p>
          <ul className={mail.scenarioTemplates}>
            {strays.map((name) => (
              <li key={name}>{name}</li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
