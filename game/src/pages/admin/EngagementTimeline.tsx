import { Fragment, useEffect, useState } from 'react';
import { adminMailApi, type BrevoState, type EngagementAction, type EngagementStep, type MailStatus, type Timeline } from '@/core/account/api/client';
import { Spinner } from '@/components/ui/Spinner';
import { TitleWithInfo } from '@/components/ui/InfoTip';
import { MAIL_BLOCK, MAIL_KIND } from './mailKinds';
import { errorText } from './shared';
import styles from './Admin.module.css';
import detail from './AccountDetail.module.css';
import mail from './Mail.module.css';

const STEPS: Record<EngagementStep, string> = { day_0: 'день 0', day_1: 'день 1', day_3: 'день 3', day_7: 'день 7', day_14: 'день 14' };

/** How a letter of the journal stands. */
const STATUS: Partial<Record<MailStatus, string>> = { sent: 'надіслано', failed: 'не надіслано', skipped: 'пропущено' };

/** Why a letter was skipped, in words: the API's codes. */
const SKIP_REASONS: Record<string, string> = { mail_sending_off: 'пошту на сервері вимкнено' };

const BREVO_STATES: Record<BrevoState, string> = {
  requests: 'прийнято Brevo',
  deferred: 'відкладено',
  delivered: 'доставлено',
  opened: 'відкрито',
  clicks: 'натиснули посилання',
  softBounces: 'тимчасово не доставлено',
  hardBounces: 'не доставлено',
  blocked: 'заблоковано',
  spam: 'позначено як спам',
  invalid: 'неправильна адреса',
  unsubscribed: 'відписалися',
  error: 'помилка',
};
const BREVO_GOOD: BrevoState[] = ['requests', 'deferred', 'delivered', 'opened', 'clicks'];

/** Every letter of an account — sent, refused, planned — and the owner's buttons of the engagement programme. */
export function EngagementTimeline({ adminKey, parentId }: { adminKey: string; parentId: number }) {
  const [line, setLine] = useState<Timeline | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [step, setStep] = useState<EngagementStep | ''>('');

  useEffect(() => {
    let gone = false;
    adminMailApi.timeline(adminKey, parentId).then((next) => !gone && setLine(next), (err) => !gone && setError(errorText(err)));
    return () => {
      gone = true;
    };
  }, [adminKey, parentId]);

  const act = async (action: EngagementAction, which?: EngagementStep) => {
    setBusy(true);
    setError(null);
    try {
      setLine(await adminMailApi.engage(adminKey, parentId, action, which));
      setStep('');
    } catch (err) {
      setError(errorText(err));
      setLine(await adminMailApi.timeline(adminKey, parentId).catch(() => line));
    } finally {
      setBusy(false);
    }
  };

  const when = (iso: string) => (line ? new Date(iso).toLocaleString('uk-UA', { dateStyle: 'medium', timeStyle: 'short', timeZone: line.timeZone }) : '');
  const consent = line && (line.consent.at ? `дали ${when(line.consent.at)}${line.consent.basis === 'signup' ? ' — при реєстрації (галочку «Не хочу листів» не відмітили)' : ''}` : line.consent.existing ? 'наявний акаунт, згоди не питали' : line.consent.needed ? 'немає' : 'у цій країні не потрібна');
  const running = line && !line.stoppedAt;
  // A letter refused is sent again only while nothing of that step has gone after it.
  const again = (id: number, which: EngagementStep | null) => which !== null && !line!.letters.some((one) => one.id > id && one.step === which);

  return (
    <section className={`${detail.card} ${detail.wide}`}>
      <h3 className={detail.title}>
        <TitleWithInfo label="Листи" info="Усі листи акаунта: наші (надіслані, не надіслані, пропущені) і ті, що надіслав Brevo, зі станом доставки. Програма залучення: п’ять листів родині на Безкоштовному плані: дні 0, 1, 3, 7, 14. Текст залежить від того, чи грала родина. Час — за часовим поясом родини.">
          Листи
        </TitleWithInfo>
      </h3>
      {error && <p className={styles.noteErr}>{error}</p>}
      {!line ? (
        !error && <Spinner />
      ) : (
        <>
          <dl className={detail.facts}>
            <dt>Програма залучення</dt>
            <dd>{line.block ? MAIL_BLOCK[line.block] : 'триває'}</dd>
            <dt>Згода на пропозиції</dt>
            <dd>{consent}</dd>
            <dt>Часовий пояс</dt>
            <dd>{line.timeZone}</dd>
            {line.codes.map((one) => (
              <Fragment key={one.period}>
                <dt>{one.period === 'year' ? 'Код на рік' : 'Код на місяць'}</dt>
                <dd>
                  {one.code} · {one.active ? 'діє' : 'не діє'}
                  {one.until ? ` · до ${when(one.until)}` : ''}
                </dd>
              </Fragment>
            ))}
          </dl>
          {line.brevo && (
            <div className={detail.foot}>
              {line.brevo.contact ? (
                <a className={styles.btnPrimary} href={line.brevo.contact} target="_blank" rel="noreferrer">
                  Відкрити в Brevo →
                </a>
              ) : (
                <>
                  <button type="button" className={styles.btn} disabled>
                    Відкрити в Brevo
                  </button>
                  <span className={styles.meta}>Контакту в Brevo ще немає: з’явиться з найближчим проходом (до 10 хвилин).</span>
                </>
              )}
            </div>
          )}
          {line.brevo?.failure && (
            <p className={styles.noteErr}>
              Brevo не прийняв дані родини ({when(line.brevo.failure.at)}): {line.brevo.failure.error}. Наступна спроба — за 10 хвилин.
            </p>
          )}
          <ol className={mail.line}>
            {line.letters.length === 0 && line.planned.length === 0 && !line.brevo?.history.length && <li className={mail.item}>Листів ще не було.</li>}
            {line.letters.map((one) => (
              <li key={one.id} className={mail.item}>
                <span>{when(one.createdAt)}</span>
                <strong>{MAIL_KIND[one.kind] ?? one.kind}</strong>
                <span className={one.status === 'failed' ? styles.pillBad : one.status === 'skipped' ? styles.pillOff : styles.pillOn}>{STATUS[one.status] ?? one.status}</span>
                <p>{one.subject}</p>
                {one.status === 'skipped' && one.error && <p>{SKIP_REASONS[one.error] ?? one.error}</p>}
                {one.status === 'failed' && (
                  <p className={styles.noteErr}>
                    {one.error}{' '}
                    {again(one.id, one.step) && (
                      <button type="button" className={styles.btn} disabled={busy} onClick={() => void act('send', one.step!)}>
                        Переслати
                      </button>
                    )}
                  </p>
                )}
              </li>
            ))}
            {line.brevo?.history.map((one, i) => (
              <li key={`brevo-${i}`} className={mail.item}>
                <span>{when(one.at)}</span>
                <strong>Brevo</strong>
                <span className={BREVO_GOOD.includes(one.state) ? styles.pillOn : styles.pillBad}>{BREVO_STATES[one.state] ?? one.state}</span>
                <p>{one.subject}</p>
                {one.error && <p className={styles.noteErr}>{one.error}</p>}
              </li>
            ))}
            {line.planned.map((one) => (
              <li key={one.step} className={`${mail.item} ${mail.planned}`}>
                <span>{when(one.at)}</span>
                <strong>Залучення · {STEPS[one.step]}</strong>
                <span>заплановано</span>
              </li>
            ))}
          </ol>
          <div className={detail.foot}>
            <button type="button" className={styles.btnPrimary} disabled={busy} onClick={() => void act('start')}>
              Розпочати з початку
            </button>
            {running ? (
              <button type="button" className={styles.btn} disabled={busy} onClick={() => void act('stop')}>
                Зупинити
              </button>
            ) : (
              <button type="button" className={styles.btn} disabled={busy} onClick={() => void act('resume')}>
                Продовжити
              </button>
            )}
            <label className={detail.pick}>
              Надіслати зараз
              <select value={step} disabled={busy} onChange={(e) => setStep(e.target.value as EngagementStep | '')}>
                <option value="">— обрати —</option>
                {(Object.keys(STEPS) as EngagementStep[]).map((id) => (
                  <option key={id} value={id}>
                    {STEPS[id]}
                  </option>
                ))}
              </select>
            </label>
            <button type="button" className={styles.btn} disabled={busy || !step} onClick={() => step && void act('send', step)}>
              {busy && <Spinner />} Надіслати
            </button>
          </div>
        </>
      )}
    </section>
  );
}
