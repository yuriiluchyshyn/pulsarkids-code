import { useEffect, useState } from 'react';
import { adminMailApi, type InfoProgrammes } from '@/core/account/api/client';
import { Spinner } from '@/components/ui/Spinner';
import { TitleWithInfo } from '@/components/ui/InfoTip';
import { errorText } from './shared';
import styles from './Admin.module.css';

const count = (n: number | null) => (n === null ? '—' : String(n));

/** The information programmes START_PROGRAM / RETURN_PROGRAM for every account at once. */
export function ProgrammesSwitch({ adminKey }: { adminKey: string }) {
  const [state, setState] = useState<InfoProgrammes | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    adminMailApi.programmes(adminKey).then(setState, (err) => setError(errorText(err)));
  }, [adminKey]);

  const toggle = async () => {
    const question = state?.enabled
      ? 'Вимкнути інформаційні програми для всіх акаунтів?'
      : 'Увімкнути інформаційні програми? Родини, чиї діти не грають, почнуть отримувати по одному листу ввечері (17:00–21:00 за їхнім часом).';
    if (!window.confirm(question)) return;
    setBusy(true);
    setError(null);
    try {
      setState(await adminMailApi.setProgrammes(adminKey, !state?.enabled));
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={styles.editor}>
      <h2>
        <TitleWithInfo
          label="Інформаційні програми"
          info="Лише родинам на безкоштовному плані: платним пише DISCOVER. START_PROGRAM — дитина грала менше ніж у 3 дні: лист кожні 3 дні без гри. RETURN_PROGRAM — дитина грала й перестала: лист кожні 5 днів без гри. Лист обирається випадково, кожен — лише раз. Листи — шаблони Brevo з назвою START_PROGRAM-… чи RETURN_PROGRAM-…; вимкнений у Brevo шаблон не надсилається. Новий лист додається в pulsar-kids-mail-templates/programmes і переноситься деплоєм «Шаблони листів»."
        >
          Інформаційні програми
        </TitleWithInfo>
        {state && <span className={state.enabled ? styles.pillOn : styles.pillOff}>{state.enabled ? 'увімкнено' : 'вимкнено'}</span>}
      </h2>
      {error && <p className={styles.noteErr}>{error}</p>}
      {!state ? (
        !error && <Spinner />
      ) : (
        <div className={styles.actions}>
          <button type="button" className={state.enabled ? styles.btnDanger : styles.btnPrimary} disabled={busy} onClick={() => void toggle()}>
            {busy && <Spinner />} {state.enabled ? 'Вимкнути для всіх' : 'Увімкнути для всіх'}
          </button>
          <span className={styles.pillOff}>
            Листів у Brevo: START_PROGRAM {count(state.startTopics)} · RETURN_PROGRAM {count(state.returnTopics)}
          </span>
        </div>
      )}
    </div>
  );
}
