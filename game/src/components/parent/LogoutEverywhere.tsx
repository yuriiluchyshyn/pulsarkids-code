import { useState } from 'react';
import { api } from '@/core/account/api/client';
import { useAuthStore } from '@/core/account/auth/useAuthStore';
import { useT } from '@/core/translator';
import { Dialog } from '@/components/paywall/Dialog';
import pStyles from '@/components/paywall/Paywall.module.css';
import styles from './Parent.module.css';

/**
 * «Вийти на всіх пристроях» (docs/specs/features/one-game-session.feature): every other session of the family —
 * the children's games and the cabinet elsewhere — ends and goes back to its login page; the children's progress is
 * saved, and every child's game is free at once. This device stays signed in with the new token the server gives.
 * Asked once more first, in a window over the page.
 */
export function LogoutEverywhere() {
  const t = useT();
  const token = useAuthStore((s) => s.token);
  const [step, setStep] = useState<'idle' | 'asked' | 'busy' | 'done' | 'failed'>('idle');
  if (!token) return null;
  const run = async () => {
    setStep('busy');
    try {
      const { token: fresh } = await api.logoutAll(token);
      useAuthStore.setState({ token: fresh, since: Date.now() });
      setStep('done');
    } catch {
      setStep('failed');
    }
  };
  return (
    <>
      <button type="button" className={styles.logoutButton} onClick={() => setStep('asked')}>
        {t('parent.logoutAll.button')}
      </button>
      {step !== 'idle' && (
        <Dialog title={t('parent.logoutAll.title')} locked={step === 'busy'} onClose={() => setStep('idle')}>
          <p className={step === 'failed' ? pStyles.error : pStyles.warn}>
            {step === 'done' ? t('parent.logoutAll.done') : step === 'failed' ? t('parent.logoutAll.failed') : t('parent.logoutAll.text')}
          </p>
          <div className={pStyles.dialogActions}>
            <button type="button" className={pStyles.primary} onClick={() => setStep('idle')} disabled={step === 'busy'}>
              {step === 'done' ? 'OK' : t('parent.logoutAll.no')}
            </button>
            {step !== 'done' && (
              <button type="button" className={pStyles.danger} onClick={() => void run()} disabled={step === 'busy'}>
                {step === 'busy' ? t('parent.logoutAll.busy') : t('parent.logoutAll.yes')}
              </button>
            )}
          </div>
        </Dialog>
      )}
    </>
  );
}
