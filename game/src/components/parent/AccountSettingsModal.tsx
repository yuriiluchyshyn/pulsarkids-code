import { useState } from 'react';
import { Rich, useT } from '@/core/translator';
import { Button } from '@/components/ui/Button';
import { CabinetButton } from '@/components/ui/CabinetButton';
import { Modal } from '@/components/ui/Modal';
import { useAuthStore } from '@/core/account/auth/useAuthStore';
import { auth0Enabled, auth0SendPasswordReset } from '@/core/account/auth/auth0';
import { askQuickAccess } from '@/core/app/quickAccess';
import { promoApi } from '@/core/account/api/client';
import { cleanPromo } from '@/core/app/promo';
import { useNavigate } from 'react-router-dom';
import { TitleWithInfo } from '@/components/ui/InfoTip';
import { FeatureIcon } from '@/components/ui/FeatureIcon';
import { IconTitle } from '@/components/ui/IconTitle';
import styles from './Parent.module.css';

/**
 * The promo code field is hidden for now. Turn it back on here when they are.
 */
const PROMO_FIELD_SHOWN = false;

/**
 * «⚙️ Налаштування акаунта» (Spec v2.6 §5) — what concerns the parent's account
 * rather than a child, kept off the cabinet's main canvas: quick access (the
 * cabinet and the child's game on the home screen), the cabinet's language,
 * the password and a copy of the family's data (the privacy policy promises it),
 * the mail switches («Розсилка», `/parent/mail`) and a promo code typed by hand
 * (hidden while `PROMO_FIELD_SHOWN` is off), and at the bottom «Вийти».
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
  const logout = useAuthStore((s) => s.logout);
  // Only a password account has a password to change here.
  const hasPassword = useAuthStore((s) => s.user?.provider) === 'auth0';

  // «Змінити пароль»: Auth0 emails the link; nothing about passwords lives here.
  const [reset, setReset] = useState<'idle' | 'sending' | 'sent' | 'failed'>('idle');
  const navigate = useNavigate();
  const token = useAuthStore((s) => s.token);

  // «Маєте промокод?» — a partner's code typed by hand (spec v2.0 §3.3); an account takes one code, once.
  const [code, setCode] = useState('');
  const [promo, setPromo] = useState<'idle' | 'busy' | 'lifetime' | 'ok' | 'failed'>('idle');
  const takePromo = async () => {
    const clean = cleanPromo(code);
    if (!token || !clean || promo === 'busy') return setPromo(clean ? promo : 'failed');
    setPromo('busy');
    try {
      const { promo: reward } = await promoApi.take(token, clean);
      setPromo(reward === 'lifetime_free' ? 'lifetime' : reward ? 'ok' : 'failed');
    } catch {
      setPromo('failed');
    }
  };
  const sendPasswordReset = async () => {
    if (!email || reset === 'sending') return;
    setReset('sending');
    setReset((await auth0SendPasswordReset(email)) ? 'sent' : 'failed');
  };

  return (
    <Modal open={open} onClose={onClose} title={t('parent.account.settings')} icon={<FeatureIcon id="settings" />} tone="plain">
      <div className="stack">
        {/* ---- Quick access: the cabinet and the child's game on the home screen ---- */}
        <div className={styles.group}>
          <h4 className={styles.groupTitle}>
            <TitleWithInfo
              label={t('quick.section.title')}
              info={
                <>
                  {t('quick.section.hint')} {t('quick.section.kidHint')}
                </>
              }
            >
              <IconTitle icon="phone">{t('quick.section.title')}</IconTitle>
            </TitleWithInfo>
          </h4>
          <div className={styles.actions}>
            <CabinetButton icon="settings" onClick={() => askQuickAccess('parent')}>
              {t('quick.section.parent')}
            </CabinetButton>
            <CabinetButton icon="play" onClick={onAddGame}>
              {t('quick.section.kid')}
            </CabinetButton>
          </div>
        </div>

        <div className={styles.group}>{languages}</div>

        {/* ---- «Розсилка»: the weekly digest and the news ---- */}
        <div className={styles.group}>
          <h4 className={styles.groupTitle}>
            <TitleWithInfo info={t('parent.mail.hint')} label={t('parent.mail.title')}><IconTitle icon="mail">{t('parent.mail.title')}</IconTitle></TitleWithInfo>
          </h4>
          <div className={styles.actions}>
            <CabinetButton kind="open" icon="sliders" onClick={() => navigate('/parent/mail')}>
              {t('parent.mail.open')}
            </CabinetButton>
          </div>
        </div>

        {/* ---- A promo code typed by hand (hidden for now) ---- */}
        {PROMO_FIELD_SHOWN && (
        <div className={styles.group}>
          <h4 className={styles.groupTitle}>
            <TitleWithInfo info={t('parent.promo.hint')}>{t('parent.promo.title')}</TitleWithInfo>
          </h4>
          {/* What happened to the code is said in sight; what the field is for is under the «?». */}
          {promo !== 'idle' && promo !== 'busy' && (
            <p className={styles.hint} role="status">
              {promo === 'lifetime' ? t('parent.promo.lifetime') : promo === 'ok' ? t('parent.promo.ok') : t('parent.promo.failed')}
            </p>
          )}
          {promo !== 'lifetime' && promo !== 'ok' && (
            <div className={styles.buttonRow}>
              <input
                className={styles.textInput}
                value={code}
                maxLength={40}
                autoCapitalize="characters"
                placeholder={t('parent.promo.placeholder')}
                aria-label={t('parent.promo.title')}
                onChange={(e) => {
                  setCode(e.target.value);
                  if (promo === 'failed') setPromo('idle');
                }}
              />
              <Button size="sm" icon="🎟️" onClick={() => void takePromo()} disabled={promo === 'busy' || !code.trim()}>
                {t('parent.promo.apply')}
              </Button>
            </div>
          )}
        </div>
        )}

        {/* ---- Password ---- */}
        {auth0Enabled && email && hasPassword && (
          <div className={styles.group}>
            <h4 className={styles.groupTitle}><IconTitle icon="key">{t('parent.password.title')}</IconTitle></h4>
            <p className={styles.hint}>
              {reset === 'failed' ? t('parent.password.failed') : <Rich k={reset === 'sent' ? 'parent.password.sent' : 'parent.password.hint'} name="email" value={email} />}
            </p>
            <div className={styles.actions}>
              <CabinetButton icon="mail" onClick={() => void sendPasswordReset()} disabled={reset === 'sending'}>
                {reset === 'sending' ? t('parent.password.sending') : reset === 'sent' ? t('parent.password.again') : t('parent.password.change')}
              </CabinetButton>
            </div>
          </div>
        )}

        {/* ---- «Вийти»: here, with the account's other settings — no longer at the foot of the cabinet (2026-11-25) ---- */}
        <div className={styles.group}>
          <div className={styles.actions}>
            <CabinetButton icon="door" onClick={logout}>
              {t('parent.logoutBar')}
            </CabinetButton>
          </div>
        </div>
      </div>
    </Modal>
  );
}
