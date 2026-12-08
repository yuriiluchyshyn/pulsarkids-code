import { useEffect, useState } from 'react';
import { adminMailApi, type EngagementProgramme } from '@/core/account/api/client';
import { Spinner } from '@/components/ui/Spinner';
import { TitleWithInfo } from '@/components/ui/InfoTip';
import { errorText, formatMoment } from './shared';
import styles from './Admin.module.css';

/** The engagement programme for every account at once. */
export function EngagementSwitch({ adminKey }: { adminKey: string }) {
  const [state, setState] = useState<EngagementProgramme | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    adminMailApi.engagement(adminKey).then(setState, (err) => setError(errorText(err)));
  }, [adminKey]);

  const change = async (question: string, next: { enabled?: boolean; euDiscounts?: boolean }) => {
    if (!window.confirm(question)) return;
    setBusy(true);
    setError(null);
    try {
      setState(await adminMailApi.setEngagement(adminKey, next));
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  };

  const toggle = () =>
    change(
      state?.enabled ? 'Вимкнути програму залучення для всіх акаунтів?' : 'Увімкнути програму залучення для всіх акаунтів? Наявні акаунти на Безкоштовному отримають перший лист через 15 хвилин (удень, 9:00–20:30).',
      { enabled: !state?.enabled },
    );
  const toggleEu = () =>
    change(
      state?.euDiscounts ? 'Вимкнути знижки в листах для ЄС?' : 'Увімкнути знижки в листах для ЄС? Лист каже найнижчу ціну за 30 днів за звичайною знижкою сайту: вмикайте, коли за останні 30 днів там не було дешевшої акції.',
      { euDiscounts: !state?.euDiscounts },
    );

  return (
    <div className={styles.editor}>
      <h2>
        <TitleWithInfo label="Програма залучення" info="П’ять листів родинам на Безкоштовному плані: дні 0, 1, 3, 7, 14. Вимкнена програма не надсилає нічого нікому, а кожна родина пам’ятає, на якому листі зупинилась: після вмикання вона продовжує з наступного. Уже видані коди діють до свого строку.">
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
          <button type="button" className={styles.btn} disabled={busy} onClick={() => void toggleEu()}>
            {state.euDiscounts ? 'Вимкнути знижки для ЄС' : 'Увімкнути знижки для ЄС'}
          </button>
          <TitleWithInfo label="Знижки для ЄС" info="Дні 7 і 14. Увімкнено: особисті коди, ціна без відсотка й найнижча ціна за 30 днів під нею. Вимкнено: ті самі листи зі звичайною ціною й пробним періодом, без кодів.">
            <span className={state.euDiscounts ? styles.pillOn : styles.pillOff}>{state.euDiscounts ? 'знижки для ЄС увімкнено' : 'знижки для ЄС вимкнено'}</span>
          </TitleWithInfo>
        </div>
      )}
    </div>
  );
}
