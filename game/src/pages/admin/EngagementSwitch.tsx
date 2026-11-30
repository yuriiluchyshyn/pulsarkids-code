import { useEffect, useState } from 'react';
import { adminMailApi } from '@/core/account/api/client';
import { Spinner } from '@/components/ui/Spinner';
import { TitleWithInfo } from '@/components/ui/InfoTip';
import { errorText, formatMoment } from './shared';
import styles from './Admin.module.css';

/** The engagement programme for every account at once. */
export function EngagementSwitch({ adminKey }: { adminKey: string }) {
  const [state, setState] = useState<{ enabled: boolean; since: string | null } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    adminMailApi.engagement(adminKey).then(setState, (err) => setError(errorText(err)));
  }, [adminKey]);

  const toggle = async () => {
    if (!state) return;
    const on = !state.enabled;
    if (!window.confirm(on ? 'Увімкнути програму залучення для всіх акаунтів? Наявні акаунти отримають перший лист наступного вечора.' : 'Вимкнути програму залучення для всіх акаунтів?')) return;
    setBusy(true);
    setError(null);
    try {
      setState(await adminMailApi.setEngagement(adminKey, on));
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={styles.editor}>
      <h2>
        <TitleWithInfo label="Програма залучення" info="Чотири вечірні листи родинам на Безкоштовному плані. Вимкнена програма не надсилає нічого нікому; уже видані коди діють до свого строку.">
          Програма залучення
        </TitleWithInfo>
        {state && <span className={state.enabled ? styles.pillOn : styles.pillOff}>{state.enabled ? `увімкнено з ${formatMoment(state.since)}` : 'вимкнено'}</span>}
      </h2>
      {error && <p className={styles.noteErr}>{error}</p>}
      {!state ? (
        !error && <Spinner />
      ) : (
        <div className={styles.actions}>
          <button type="button" className={state.enabled ? styles.btnDanger : styles.btnPrimary} disabled={busy} onClick={() => void toggle()}>
            {busy && <Spinner />} {state.enabled ? 'Вимкнути для всіх' : 'Увімкнути для всіх'}
          </button>
        </div>
      )}
    </div>
  );
}
