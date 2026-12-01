import { useEffect, useMemo, useState } from 'react';
import { useLang, useT } from '@/core/translator';
import { usePageMeta } from '@/core/app/seo/usePageMeta';
import { ApiError, MAIL_ANSWERS, mailApi, type AskingLetter, type MailAnswer } from '@/core/account/api/client';
import { portalUrl, siteOrigin } from '@/core/app/portal';
import { SubPageHeader } from '@/components/layout/SubPageHeader';
import styles from './MailPage.module.css';

const HELP = 'mailto:hello@pulsarkids.com';
const MAX_COMMENT = 1000;

/** The letter an answer belongs to, or null — the link names none of ours. */
function letterOf(answer: string | null): AskingLetter | null {
  for (const [letter, answers] of Object.entries(MAIL_ANSWERS)) if ((answers as readonly string[]).includes(answer ?? '')) return letter as AskingLetter;
  return null;
}

/**
 * The question of an engagement letter (`docs/architecture/emails.md`): an answer tapped in the letter opens here, picked,
 * with no sign-in. Only «Send» records it — the scanners of mail servers open every link of a letter.
 */
export function MailAnswerPage() {
  const t = useT();
  const lang = useLang();
  usePageMeta({ title: t('mail.answer.title') });
  const query = useMemo(() => new URLSearchParams(window.location.search), []);
  const link = query.get('t');
  const letter = letterOf(query.get('answer'));
  const [picked, setPicked] = useState<MailAnswer | null>(letter ? (query.get('answer') as MailAnswer) : null);
  const [comment, setComment] = useState('');
  const [state, setState] = useState<'ask' | 'sending' | 'done' | 'failed' | 'bad'>(link && letter ? 'ask' : 'bad');
  const [stop, setStop] = useState<'no' | 'busy' | 'done' | 'failed'>('no');

  useEffect(() => {
    if (!link || !letter) return;
    let gone = false;
    mailApi.answered(link, letter).then(
      ({ given }) => !gone && given?.comment && setComment((now) => now || given.comment!),
      // Only a link that is not ours is bad: a server out of reach still lets the family try.
      (err) => !gone && err instanceof ApiError && err.status < 500 && setState('bad'),
    );
    return () => {
      gone = true;
    };
  }, [link, letter]);

  const send = async () => {
    if (!link || !letter || !picked) return;
    setState('sending');
    try {
      await mailApi.answer(link, letter, picked, comment.trim());
      setState('done');
    } catch {
      setState('failed');
    }
  };

  const stopLetters = async () => {
    if (!link) return;
    setStop('busy');
    try {
      await mailApi.save({ link }, { offers: false });
      setStop('done');
    } catch {
      setStop('failed');
    }
  };

  const games = `${siteOrigin()}/${lang === 'en' ? '' : `${lang}/`}games/`;
  return (
    <div className="page stack">
      <SubPageHeader title={t('mail.answer.title')} icon="✉️" backTo={null} />
      <div className={styles.card}>
        {state === 'bad' || !letter ? (
          <p>{t('mail.answer.badLink')}</p>
        ) : state === 'done' ? (
          <>
            <p role="status">{t('mail.answer.done')}</p>
            {(picked === 'no_time' || picked === 'other') && (
              <a className={styles.button} href={portalUrl('parent', '/parent')}>
                {t('mail.answer.nextPlay')}
              </a>
            )}
            {picked === 'no_sign_in' && (
              <a className={styles.button} href={HELP}>
                {t('mail.answer.nextHelp')}
              </a>
            )}
            {picked === 'no_game' && (
              <a className={styles.button} href={games}>
                {t('mail.answer.nextGames')}
              </a>
            )}
            {picked === 'not_now' &&
              (stop === 'done' ? (
                <p role="status">{t('mail.answer.stopped')}</p>
              ) : (
                <button type="button" className={styles.button} disabled={stop === 'busy'} aria-busy={stop === 'busy'} onClick={() => void stopLetters()}>
                  {t('mail.answer.nextStop')}
                </button>
              ))}
            {stop === 'failed' && <p role="alert">{t('mail.answer.failed')}</p>}
          </>
        ) : (
          <form
            className={styles.question}
            onSubmit={(e) => {
              e.preventDefault();
              void send();
            }}
          >
            <fieldset className={styles.answers}>
              <legend>{t(`mail.answer.ask_${letter}`)}</legend>
              {MAIL_ANSWERS[letter].map((one) => (
                <label key={one} className={picked === one ? `${styles.answer} ${styles.answerOn}` : styles.answer}>
                  <input type="radio" name="answer" value={one} checked={picked === one} onChange={() => setPicked(one)} />
                  {t(`mail.answers.is_${one}`)}
                </label>
              ))}
            </fieldset>
            <label className={styles.comment}>
              {t('mail.answer.more')}
              <textarea rows={3} maxLength={MAX_COMMENT} value={comment} onChange={(e) => setComment(e.target.value)} />
            </label>
            {state === 'failed' && <p role="alert">{t('mail.answer.failed')}</p>}
            <button type="submit" className={styles.button} disabled={!picked || state === 'sending'}>
              {t('mail.answer.send')} {state === 'sending' && <span className={styles.wait} role="status" aria-label={t('mail.saving')} />}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
