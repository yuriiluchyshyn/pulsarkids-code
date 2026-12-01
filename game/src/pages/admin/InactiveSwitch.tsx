import { useEffect, useState } from 'react';
import { noticesApi, type InactiveAccounts, type InactiveStatus } from '@/core/account/api/client';
import { Spinner } from '@/components/ui/Spinner';
import { TitleWithInfo } from '@/components/ui/InfoTip';
import { errorText, formatMoment } from './shared';
import styles from './Admin.module.css';

const STATUS: Record<InactiveStatus, string> = {
  warn: 'лист піде',
  queued: 'лист у черзі',
  warned: 'попереджено',
  delete: 'буде видалено',
  undelivered: 'лист не дійшов',
};

/** Accounts nobody opens: the switch for everyone and who is next. */
export function InactiveSwitch({ adminKey }: { adminKey: string }) {
  const [state, setState] = useState<InactiveAccounts | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    noticesApi.inactive(adminKey).then(setState, (err) => setError(errorText(err)));
  }, [adminKey]);

  const run = async (what: () => Promise<InactiveAccounts>) => {
    setBusy(true);
    setError(null);
    try {
      setState(await what());
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  };
  const toggle = () => {
    if (!state) return;
    const on = !state.enabled;
    if (!window.confirm(on ? 'Увімкнути? Акаунти, які ніхто не відкривав 23 місяці, отримають лист, а через 24 місяці (не раніше ніж за 30 днів після листа) будуть видалені назавжди.' : 'Вимкнути видалення неактивних акаунтів?')) return;
    void run(() => noticesApi.setInactive(adminKey, on));
  };

  return (
    <div className={styles.editor}>
      <h2>
        <TitleWithInfo label="Неактивні акаунти" info="Після 23 місяців без відкриття — лист; після 24 місяців і не раніше ніж через 30 днів після листа — повне видалення. Платні, подаровані й засновницькі плани не чіпаємо.">
          Неактивні акаунти
        </TitleWithInfo>
        {state && <span className={state.enabled ? styles.pillOn : styles.pillOff}>{state.enabled ? `увімкнено з ${formatMoment(state.since)}` : 'вимкнено'}</span>}
      </h2>
      {error && <p className={styles.noteErr}>{error}</p>}
      {!state ? (
        !error && <Spinner />
      ) : (
        <>
          <div className={styles.actions}>
            <button type="button" className={state.enabled ? styles.btnDanger : styles.btnPrimary} disabled={busy} onClick={toggle}>
              {busy && <Spinner />} {state.enabled ? 'Вимкнути' : 'Увімкнути'}
            </button>
          </div>
          {state.rows.length === 0 ? (
            <p className={styles.meta}>Немає акаунтів, які не відкривали 23 місяці.</p>
          ) : (
            <div className={styles.gamesScroll}>
              <table className={styles.gamesTable}>
                <thead>
                  <tr>
                    <th>Пошта</th>
                    <th>Востаннє</th>
                    <th>Стан</th>
                    <th>Видалення</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {state.rows.map((r) => (
                    <tr key={r.parentId}>
                      <td>
                        {r.address} (#{r.parentId})
                      </td>
                      <td>{formatMoment(r.lastAt)}</td>
                      <td>{r.kept ? 'не чіпаємо: план не Безкоштовний або не прочитано' : STATUS[r.status]}</td>
                      <td>{r.kept || !r.dueAt ? '—' : formatMoment(r.dueAt)}</td>
                      <td>
                        {r.status === 'undelivered' && !r.kept && (
                          <button type="button" className={styles.btn} disabled={busy} onClick={() => void run(() => noticesApi.warnAgain(adminKey, r.parentId))}>
                            Надіслати ще раз
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
}
