import { useEffect, useState } from 'react';
import { adminMailApi, type DiscoverProgramme } from '@/core/account/api/client';
import { Spinner } from '@/components/ui/Spinner';
import { TitleWithInfo } from '@/components/ui/InfoTip';
import { errorText } from './shared';
import styles from './Admin.module.css';

/** The programme DISCOVER for every account at once (docs/specs/features/discover-programme.feature). */
export function DiscoverSwitch({ adminKey }: { adminKey: string }) {
  const [state, setState] = useState<DiscoverProgramme | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    adminMailApi.discover(adminKey).then(setState, (err) => setError(errorText(err)));
  }, [adminKey]);

  const toggle = async () => {
    const question = state?.enabled
      ? 'Вимкнути програму DISCOVER для всіх акаунтів?'
      : 'Увімкнути програму DISCOVER? Родини, чиї діти грають, почнуть отримувати лист раз на 10 днів увечері (17:00–21:00 за їхнім часом).';
    if (!window.confirm(question)) return;
    setBusy(true);
    setError(null);
    try {
      setState(await adminMailApi.setDiscover(adminKey, !state?.enabled));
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
          label="Програма DISCOVER"
          info="Родинам, чиї діти грали за останні 2 дні: раз на 10 днів лист про те, що батьки ще не налаштовували й не пробували (сімейні цілі, друга дитина, ліміти часу, швидкий вхід, тема світу, звіт, голос; галактики, де ще не грали, — лише на безкоштовному плані, платним про ігри пише PLAN_RHYTHM), а коли такого не лишилось — загальні поради. Не йде під час програми залучення, у п’ятницю, раніше ніж за 2 дні після іншого листа порад чи пропозицій і понад 2 такі листи на тиждень. Можливість, якої немає в плані родини, — з приміткою, у якому плані вона є. Листи — шаблони Brevo DISCOVER-…; новий лист додається в pulsar-kids-mail-templates/programmes/discover.json."
        >
          Програма DISCOVER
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
          <span className={styles.pillOff}>Листів у Brevo: {state.topics === null ? '—' : state.topics}</span>
        </div>
      )}
    </div>
  );
}
