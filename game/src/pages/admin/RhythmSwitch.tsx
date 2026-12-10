import { useEffect, useState } from 'react';
import { adminMailApi, type RhythmProgramme } from '@/core/account/api/client';
import { Spinner } from '@/components/ui/Spinner';
import { TitleWithInfo } from '@/components/ui/InfoTip';
import { errorText } from './shared';
import styles from './Admin.module.css';

/** PLAN_RHYTHM for every account at once (docs/specs/features/plan-rhythm-programme.feature). */
export function RhythmSwitch({ adminKey }: { adminKey: string }) {
  const [state, setState] = useState<RhythmProgramme | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    adminMailApi.rhythm(adminKey).then(setState, (err) => setError(errorText(err)));
  }, [adminKey]);

  const toggle = async () => {
    const question = state?.enabled
      ? 'Вимкнути програму PLAN_RHYTHM для всіх акаунтів?'
      : 'Увімкнути програму PLAN_RHYTHM? Родини на платному плані почнуть отримувати листи про ігри за тим, як грають діти, увечері (17:00–21:00 за їхнім часом).';
    if (!window.confirm(question)) return;
    setBusy(true);
    setError(null);
    try {
      setState(await adminMailApi.setRhythm(adminKey, !state?.enabled));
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
          label="Програма PLAN_RHYTHM"
          info="Лише родинам на платному плані, по одній грі, у яку діти ще не грали; стан родини (на всю родину) обирає тему й перший рядок. Затихли — через 5, 12 і 26 днів без гри; рідко (1–2 дні гри за 14, щойно грали) — раз на 14 днів; регулярно (по 3 дні гри два тижні поспіль) — раз на 30 днів; перед продовженням (за 7 днів, а за 30 днів грали менше ніж 4 дні) — раз за період, без знижки. Увечері, не в п’ятницю, щонайменше через 2 дні після іншого листа порад, не більше 2 таких листів на тиждень. Листи — шаблони Brevo PLAN_RHYTHM-<гра>; новий додається в pulsar-kids-mail-templates/programmes/rhythm.json."
        >
          Програма PLAN_RHYTHM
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
          <span className={styles.pillOff}>Ігор у Brevo: {state.topics === null ? '—' : state.topics}</span>
        </div>
      )}
    </div>
  );
}
