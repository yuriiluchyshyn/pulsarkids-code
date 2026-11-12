import { CONTACT_EMAIL } from '@pulsar/platform';
import { useState } from 'react';
import { api } from '@/core/account/api/client';
import { useAuthStore } from '@/core/account/auth/useAuthStore';
import { useT } from '@/core/translator';
import { Button } from '@/components/ui/Button';
import { LegalLinks } from '@/components/legal/LegalLinks';
import styles from './Parent.module.css';

/**
 * The cabinet's small print, below everything: the privacy policy, the terms
 * and deleting the account with every child's profile and progress. Deleting
 * asks once more first: there is no way back.
 */
export function CabinetFooter() {
  const t = useT();
  const token = useAuthStore((s) => s.token);
  const email = useAuthStore((s) => s.user?.email) ?? '';
  const logout = useAuthStore((s) => s.logout);
  const [removal, setRemoval] = useState<'idle' | 'asked' | 'busy' | 'failed'>('idle');

  const remove = async () => {
    if (!token) return;
    setRemoval('busy');
    try {
      await api.deleteAccount(token);
      // Nothing is left to be signed in to: the device is wiped like after a sign-out.
      logout();
    } catch {
      setRemoval('failed');
    }
  };

  return (
    <footer className={styles.footer}>
      <LegalLinks>
        {token && (
          <button type="button" className={styles.footerLink} onClick={() => setRemoval('asked')} disabled={removal !== 'idle'}>
            {t('parent.data.delete')}
          </button>
        )}
      </LegalLinks>

      {removal !== 'idle' && (
        <div role="alert" className={styles.removal}>
          <p className={styles.hint} style={{ margin: 0 }}>
            {removal === 'failed' ? t('parent.data.deleteFailed', { contact: CONTACT_EMAIL }) : t('parent.data.confirm', { email })}
          </p>
          <div className={styles.buttonRow}>
            <Button size="sm" icon="↩️" onClick={() => setRemoval('idle')} disabled={removal === 'busy'}>
              {t('parent.data.confirmNo')}
            </Button>
            <Button size="sm" variant="ghost" icon="🗑️" onClick={remove} disabled={removal === 'busy'}>
              {removal === 'busy' ? t('parent.data.deleting') : t('parent.data.confirmYes')}
            </Button>
          </div>
        </div>
      )}
    </footer>
  );
}
