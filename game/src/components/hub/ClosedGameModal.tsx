import { useEffect } from 'react';
import { api } from '@/core/account/api/client';
import { useAuthStore } from '@/core/account/auth/useAuthStore';
import { useSayT } from '@/core/audio/useSpeech';
import { useLimits } from '@/core/account/billing/useLimits';
import { useGameStore } from '@/core/child/store/useGameStore';
import { FeatureIcon } from '@/components/ui/FeatureIcon';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { useLang, useT } from '@/core/translator';
import styles from './ClosedGameModal.module.css';

/** A second touch of the same game within this is the same touch. */
const SAME_TOUCH_MS = 5000;
const touched = new Map<string, number>();

function tellTouch(gameId: string): void {
  const now = Date.now();
  if (now - (touched.get(gameId) ?? 0) < SAME_TOUCH_MS) return;
  touched.set(gameId, now);
  const { token } = useAuthStore.getState();
  const childId = useGameStore.getState().activeChildId;
  if (token && childId) api.lockedGame(token, childId, gameId).catch(() => {});
}

/**
 * A game closed in the family's plan, as the child meets it: what is said to the child is spoken, the line for the parents
 * never is. The child is sent to the parents for help; no prices and no way to
 * paying (skill `game-implementation`, NO_PAYWALL_IN_CHILD_MODE).
 */
export function ClosedGameModal({ gameId, open, onClose }: { gameId: string; open: boolean; onClose: () => void }) {
  const t = useT();
  const lang = useLang();
  const say = useSayT('selections', lang);
  const names = useLimits((s) => s.limits?.planName);
  const plan = names?.[lang] ?? names?.en;

  useEffect(() => {
    if (!open) return;
    tellTouch(gameId);
    say('hub.closed.child');
  }, [open, gameId]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <Modal open={open} onClose={onClose}>
      <div className={styles.body}>
        <FeatureIcon id="lock" className={styles.icon} />
        <h2 className={styles.title}>{t('hub.closed.title')}</h2>
        <p className={styles.child}>{t('hub.closed.child')}</p>
        <Button block onClick={onClose}>
          {t('hub.closed.ok')}
        </Button>
        <p className={styles.parents} data-no-read>
          {plan ? t('hub.closed.parents', { plan }) : t('hub.closed.parentsAny')}
        </p>
      </div>
    </Modal>
  );
}
