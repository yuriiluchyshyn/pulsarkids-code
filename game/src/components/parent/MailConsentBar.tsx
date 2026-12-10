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
 * Tips and offers by email for a family whose sign-up had no tick (made past the site's demo window): the same unticked
 * «don't want letters» and «Confirm», in every country — in a new family's cabinet while no other window or bar is open,
 * in two sign-ins at most. «Confirm» unticked is the consent (`PUT /api/mail/subscriptions { offers: true }`, kept with
 * its moment); ticked turns tips, offers and the news off (`docs/architecture/emails.md`).
 */
export function MailConsentBar() {
  const t = useT();
  const token = useAuthStore((s) => s.token);
  const childId = useAuthStore((s) => s.childId);
  const since = useAuthStore((s) => s.since);
  const paywall = usePlan((s) => s.paywall);
  const [ask, setAsk] = useState(false);
  const [noLetters, setNoLetters] = useState(false);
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
  const confirm = async () => {
    setBusy(true);
    try {
      await mailApi.save({ token }, noLetters ? { offers: false, marketing: false } : { offers: true });
      setAsk(false);
    } catch {
      setBusy(false);
    }
  };
  return (
    <div className={styles.bar} role="region" aria-label={t('mail.ask.title')}>
      <FeatureIcon id="mail" className={styles.icon} />
      <div className={styles.text}>
        <label className={styles.tick}>
          <input type="checkbox" checked={noLetters} disabled={busy} onChange={(e) => setNoLetters(e.target.checked)} />
          <span>{t('mail.ask.tick')}</span>
        </label>
        <p className={styles.hint}>{t('mail.ask.hint')}</p>
      </div>
      <div className={styles.actions}>
        <button type="button" className={styles.button} disabled={busy} onClick={() => void confirm()}>
          {t('mail.ask.confirm')}
        </button>
      </div>
    </div>
  );
}
