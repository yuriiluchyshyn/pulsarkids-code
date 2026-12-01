import { useEffect, useState } from 'react';
import { noticesApi, type FamilyNotice } from '@/core/account/api/client';
import { useAuthStore } from '@/core/account/auth/useAuthStore';
import { FeatureIcon } from '@/components/ui/FeatureIcon';
import { Spinner } from '@/components/ui/Spinner';
import { useT } from '@/core/translator';
import styles from './NoticeBar.module.css';

/** A change of the terms, a price or the privacy policy, on top of the cabinet until «Зрозуміло» (docs/specs/features/legal-notices.feature). */
export function NoticeBar() {
  const t = useT();
  const token = useAuthStore((s) => s.token);
  const childId = useAuthStore((s) => s.childId);
  const [notices, setNotices] = useState<FamilyNotice[]>([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!token || childId) return;
    let alive = true;
    noticesApi.unread(token).then(
      (a) => alive && setNotices(a.notices),
      () => undefined,
    );
    return () => {
      alive = false;
    };
  }, [token, childId]);

  const notice = notices[0];
  if (!notice || !token) return null;
  const read = async () => {
    setBusy(true);
    try {
      await noticesApi.read(token, notice.id);
      setNotices((all) => all.slice(1));
    } catch {
      // Still unread on the server: the button stays.
    } finally {
      setBusy(false);
    }
  };
  return (
    <section className={styles.bar} role="region" aria-label={notice.subject}>
      <h3 className={styles.title}>
        <FeatureIcon id="mail" /> {notice.subject}
      </h3>
      <p className={styles.text}>{notice.text}</p>
      <p className={styles.text}>{notice.right}</p>
      <div className={styles.actions}>
        <a className={styles.link} href={notice.url} target="_blank" rel="noopener">
          {t('mail.notice.read')}
        </a>
        <button type="button" className={styles.button} disabled={busy} onClick={() => void read()}>
          {busy && <Spinner />} {t('mail.notice.gotIt')}
        </button>
      </div>
    </section>
  );
}
