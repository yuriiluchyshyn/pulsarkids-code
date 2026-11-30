import { useEffect, useState } from 'react';
import { mailApi } from '@/core/account/api/client';
import { useAuthStore } from '@/core/account/auth/useAuthStore';
import { usePlan } from '@/core/account/billing/usePlan';
import { adClickToAsk } from '@/core/app/adClick';
import { useT } from '@/core/translator';
import styles from './AdConsentBar.module.css';

const SEEN_KEY = 'pk.mailConsent.seen';
/** Asked in this many sign-ins at most. */
const TIMES = 2;

function seen(): string[] {
  try {
    return JSON.parse(localStorage.getItem(SEEN_KEY) ?? '[]') as string[];
  } catch {
    return [];
  }
}

/**
 * «Tips and offers by email?» — asked of a new family in the cabinet while no other window or bar is open, in two sign-ins
 * at most; both answers alike. The answer is the switch of «Розсилка» (`PUT /api/mail/subscriptions { offers }`): a «yes»
 * is the consent kept with its moment (`docs/architecture/emails.md`).
 */
export function MailConsentBar() {
  const t = useT();
  const token = useAuthStore((s) => s.token);
  const childId = useAuthStore((s) => s.childId);
  const since = useAuthStore((s) => s.since);
  const paywall = usePlan((s) => s.paywall);
  const [ask, setAsk] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!token || childId) return;
    const mine = String(since);
    const before = seen();
    if (!before.includes(mine) && before.length >= TIMES) return;
    let alive = true;
    mailApi.read({ token }).then(
      (switches) => alive && setAsk(switches.askOffers),
      () => undefined,
    );
    return () => {
      alive = false;
    };
  }, [token, childId, since]);

  const shown = ask && paywall === null && Boolean(token) && !adClickToAsk();
  useEffect(() => {
    if (!shown) return;
    const before = seen();
    if (before.includes(String(since))) return;
    try {
      localStorage.setItem(SEEN_KEY, JSON.stringify([...before, String(since)]));
    } catch {
      // Storage is off: asked again in the next sign-in.
    }
  }, [shown, since]);

  if (!shown || !token) return null;
  const answer = async (offers: boolean) => {
    setBusy(true);
    try {
      await mailApi.save({ token }, { offers });
      setAsk(false);
    } catch {
      setBusy(false);
    }
  };
  return (
    <div className={styles.bar} role="region" aria-label={t('mail.ask.title')}>
      <p className={styles.text}>{t('mail.ask.text')}</p>
      <div className={styles.actions}>
        <button type="button" className={styles.button} disabled={busy} onClick={() => void answer(false)}>
          {t('mail.ask.no')}
        </button>
        <button type="button" className={styles.button} disabled={busy} onClick={() => void answer(true)}>
          {t('mail.ask.yes')}
        </button>
      </div>
    </div>
  );
}
