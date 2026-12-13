import { useState } from 'react';
import { Modal, ModalActions } from '@/components/ui/Modal';
import { api } from '@/core/account/api/client';
import { useAuthStore } from '@/core/account/auth/useAuthStore';
import { useT } from '@/core/translator';
import { CabinetButton } from '@/components/ui/CabinetButton';
import pStyles from '@/components/paywall/Paywall.module.css';

/**
 * «Вийти на всіх пристроях» of ONE child, in that child's card of the cabinet: the child's game
 * ends on every phone, tablet and computer and goes back to its login page; the progress is saved and the game is
 * free at once. The cabinet and the other children are not touched. Asked once more first, in a window over the page.
 */
export function LogoutEverywhere({ childId, name, block = false }: { childId: string; name: string; block?: boolean }) {
  const t = useT();
  const token = useAuthStore((s) => s.token);
  const [step, setStep] = useState<'idle' | 'asked' | 'busy' | 'done' | 'failed'>('idle');
  if (!token) return null;
  const run = async () => {
    setStep('busy');
    try {
      await api.logoutChild(token, childId);
      setStep('done');
    } catch {
      setStep('failed');
    }
  };
  return (
    <>
      <CabinetButton icon="door" block={block} onClick={() => setStep('asked')}>
        {t('parent.logoutAll.button')}
      </CabinetButton>
      {step !== 'idle' && (
        <Modal open tone="plain" size="sm" stack title={t('parent.logoutAll.title', { name })} locked={step === 'busy'} onClose={() => setStep('idle')}>
          <p className={step === 'failed' ? pStyles.error : pStyles.warn}>
            {step === 'done' ? t('parent.logoutAll.done', { name }) : step === 'failed' ? t('parent.logoutAll.failed') : t('parent.logoutAll.text', { name })}
          </p>
          <ModalActions>
            <button type="button" className={pStyles.primary} onClick={() => setStep('idle')} disabled={step === 'busy'}>
              {step === 'done' ? 'OK' : t('parent.logoutAll.no')}
            </button>
            {step !== 'done' && (
              <button type="button" className={pStyles.danger} onClick={() => void run()} disabled={step === 'busy'}>
                {step === 'busy' ? t('parent.logoutAll.busy') : t('parent.logoutAll.yes')}
              </button>
            )}
          </ModalActions>
        </Modal>
      )}
    </>
  );
}
