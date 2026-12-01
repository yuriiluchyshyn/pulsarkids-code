import { useEffect, useState } from 'react';
import { mailApi } from '@/core/account/api/client';
import { useAuthStore } from '@/core/account/auth/useAuthStore';
import { usePlan } from '@/core/account/billing/usePlan';
import { adClickToAsk } from '@/core/app/adClick';
import { FeatureIcon } from '@/components/ui/FeatureIcon';
import { useT } from '@/core/translator';
import styles from './AdConsentBar.module.css';

const SEEN_KEY = 'pk.mailConsent.seen';
/** Shown in this many sign-ins at most. */
const TIMES = 2;

function seen(): string[] {
  try {
    return JSON.parse(localStorage.getItem(SEEN_KEY) ?? '[]') as string[];
  } catch {
    return [];
  }
}

/**
 * Tips and offers by email — a bar for a new family in the cabinet while no other window or bar is open, in two sign-ins
 * at most; both buttons alike. Where the law wants a consent first it is a question; where it does not
 * (`offersByDefault`), the family is told that the letters come and may leave them: «got it» is no consent, so it is
 * kept only in this browser. An answer is the switch of «Розсилка» (`PUT /api/mail/subscriptions { offers }`): a «yes»
 * is the consent kept with its moment (`docs/architecture/emails.md`).
 */
export function MailConsentBar() {
  const t = useT();
  const token = useAuthStore((s) => s.token);
  const childId = useAuthStore((s) => s.childId);
  const since = useAuthStore((s) => s.since);
  const paywall = usePlan((s) => s.paywall);
  const [ask, setAsk] = useState<'question' | 'notice' | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!token || childId) return;
    const mine = String(since);
    const before = seen();
    if (!before.includes(mine) && before.length >= TIMES) return;
    let alive = true;
    mailApi.read({ token }).then(
      (switches) => alive && setAsk(!switches.askOffers ? null : switches.offersByDefault ? 'notice' : 'question'),
      () => undefined,
    );
    return () => {
      alive = false;
    };
  }, [token, childId, since]);

  const shown = ask !== null && paywall === null && Boolean(token) && !adClickToAsk();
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
      setAsk(null);
    } catch {
      setBusy(false);
    }
  };
  const gotIt = () => {
    setAsk(null);
    try {
      localStorage.setItem(SEEN_KEY, JSON.stringify(Array.from({ length: TIMES }, () => 'told')));
    } catch {
      // Storage is off: told again in the next sign-in.
    }
  };
  const notice = ask === 'notice';
  return (
    <div className={styles.bar} role="region" aria-label={t('mail.ask.title')}>
      <FeatureIcon id="mail" className={styles.icon} />
      <p className={styles.text}>{t(notice ? 'mail.ask.told' : 'mail.ask.text')}</p>
      <div className={styles.actions}>
        <button type="button" className={styles.button} disabled={busy} onClick={() => void answer(false)}>
          {t(notice ? 'mail.ask.leave' : 'mail.ask.no')}
        </button>
        <button type="button" className={styles.button} disabled={busy} onClick={() => (notice ? gotIt() : void answer(true))}>
          {t(notice ? 'mail.ask.gotIt' : 'mail.ask.yes')}
        </button>
      </div>
    </div>
  );
}
