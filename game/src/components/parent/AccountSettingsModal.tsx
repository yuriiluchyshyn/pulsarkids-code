import { useState } from 'react';
import { useT } from '@/core/translator';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { useAuthStore } from '@/core/account/auth/useAuthStore';
import { auth0Enabled, auth0SendPasswordReset } from '@/core/account/auth/auth0';
import { askQuickAccess } from '@/core/app/quickAccess';
import { FamilyData } from './FamilyData';
import styles from './Parent.module.css';

/**
 * «⚙️ Налаштування акаунта» (Spec v2.6 §5) — what concerns the parent's account
 * rather than a child, kept off the cabinet's main canvas: quick access (the
 * cabinet and the child's game on the home screen), the cabinet's language,
 * the password and a copy of the family's data (the privacy policy promises it).
 */
export function AccountSettingsModal({
  open,
  onClose,
  languages,
  onAddGame,
}: {
  open: boolean;
  onClose: () => void;
  /** The cabinet's own language chips. */
  languages: React.ReactNode;
  /** Quick access to the child's game: opened on the game's own portal. */
  onAddGame: () => void;
}) {
  const t = useT();
  const email = useAuthStore((s) => s.user?.email);
  // Only a password account has a password to change here.
  const hasPassword = useAuthStore((s) => s.user?.provider) === 'auth0';

  // «Змінити пароль»: Auth0 emails the link; nothing about passwords lives here.
  const [reset, setReset] = useState<'idle' | 'sending' | 'sent' | 'failed'>('idle');
  const sendPasswordReset = async () => {
    if (!email || reset === 'sending') return;
    setReset('sending');
    setReset((await auth0SendPasswordReset(email)) ? 'sent' : 'failed');
  };

  return (
    <Modal open={open} onClose={onClose} title={t('parent.account.settings')} icon="⚙️">
      <div className="stack">
        {/* ---- Quick access: the cabinet and the child's game on the home screen ---- */}
        <div className={styles.group}>
          <h4 className={styles.groupTitle}>
            <span className="emoji" aria-hidden>📲</span> {t('quick.section.title')}
          </h4>
          <p className={styles.hint}>{t('quick.section.hint')}</p>
          <div className={styles.buttonRow}>
            <Button block size="sm" icon="⚙️" onClick={() => askQuickAccess('parent')}>
              {t('quick.section.parent')}
            </Button>
            <Button block size="sm" variant="accent" icon="🎮" onClick={onAddGame}>
              {t('quick.section.kid')}
            </Button>
          </div>
          <p className={styles.hint} style={{ margin: '10px 0 0' }}>{t('quick.section.kidHint')}</p>
        </div>

        <div className={styles.group}>{languages}</div>

        {/* ---- Password ---- */}
        {auth0Enabled && email && hasPassword && (
          <div className={styles.group}>
            <h4 className={styles.groupTitle}>{t('parent.password.title')}</h4>
            <p className={styles.hint}>
              {reset === 'sent'
                ? t('parent.password.sent', { email })
                : reset === 'failed'
                  ? t('parent.password.failed')
                  : t('parent.password.hint', { email })}
            </p>
            <div className={styles.actions}>
              <Button size="sm" variant="ghost" icon="✉️" onClick={sendPasswordReset} disabled={reset === 'sending'}>
                {reset === 'sending' ? t('parent.password.sending') : reset === 'sent' ? t('parent.password.again') : t('parent.password.change')}
              </Button>
            </div>
          </div>
        )}

        {/* ---- A copy of everything kept for the account (GDPR art. 15, 20) ---- */}
        <FamilyData bare />
      </div>
    </Modal>
  );
}
