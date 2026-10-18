import { useState } from 'react';
import { api, ApiError } from '@/core/account/api/client';
import { useAuthStore } from '@/core/account/auth/useAuthStore';
import { selectPersistable, useGameStore } from '@/core/child/store/useGameStore';
import { useT } from '@/core/translator';
import { Dialog } from './Dialog';
import styles from './Paywall.module.css';

const AVATAR: Record<string, string> = { girl: '👧', boy: '👦' };

/**
 * Which children stay. The parent ticks those to delete; «Підтвердити» is
 * enabled only when exactly `keep` are left (one, on the free plan). Their
 * profiles and everything of theirs are deleted for good, at once. Used when
 * there are more children than the plan has room for (then the children's
 * accounts are paused until this is done); moving to Basic asks the same on
 * its own page (`ChangePlanPage`).
 */
export function TrimChildrenDialog({ keep, onClose, onDone }: {
  /** How many children may be left. */
  keep: number;
  onClose: () => void;
  onDone: () => void;
}) {
  const t = useT();
  const token = useAuthStore((s) => s.token);
  const profiles = useGameStore((s) => s.children);
  const [gone, setGone] = useState<Set<string>>(() => new Set());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const left = profiles.length - gone.size;
  const target = Math.min(keep, profiles.length);
  const ready = left === target;

  const toggle = (id: string) => setGone((was) => toggled(was, id));

  const approve = async () => {
    if (!token || !ready) return;
    setBusy(true);
    setError(null);
    try {
      await removeChildren(token, gone);
      onDone();
    } catch (err) {
      setError((err instanceof ApiError && err.text) || t('billing.checkout.error'));
      setBusy(false);
    }
  };

  return (
    <Dialog title={t('billing.trim.title')} locked={busy} onClose={onClose}>
      <p className={styles.dialogText}>{t('billing.trim.over', { kids: t('billing.kids', { count: keep }) })}</p>
      <ChildrenToRemove keep={target} gone={gone} busy={busy} onToggle={toggle} />
      {error && <p className={styles.error}>{error}</p>}
      <div className={styles.dialogActions}>
        <button type="button" className={styles.secondary} disabled={busy} onClick={onClose}>
          {t('billing.dialog.cancel')}
        </button>
        <button type="button" className={styles.danger} disabled={!ready || busy} onClick={() => void approve()}>
          {busy ? t('billing.trim.working') : t('billing.trim.approve')}
        </button>
      </div>
    </Dialog>
  );
}

/** The set with `id` added, or taken out if it was there. */
export function toggled(set: Set<string>, id: string): Set<string> {
  const next = new Set(set);
  if (!next.delete(id)) next.add(id);
  return next;
}

/** The ticked children's profiles deleted, and the account saved without them. */
export async function removeChildren(token: string, ids: Set<string>): Promise<void> {
  const { removeChild } = useGameStore.getState();
  for (const id of ids) removeChild(id);
  await api.putState(token, selectPersistable(useGameStore.getState()));
}

/**
 * The children, each with a box to tick for deleting, how many are left
 * against how many may stay, and — once one is ticked — that it is for good.
 * The window above and the page of moving to the free plan both use it.
 */
export function ChildrenToRemove({ keep, gone, busy, onToggle }: { keep: number; gone: Set<string>; busy: boolean; onToggle: (id: string) => void }) {
  const t = useT();
  const profiles = useGameStore((s) => s.children);
  const left = profiles.length - gone.size;
  return (
    <>
      <div className={styles.pickList}>
        {profiles.map((c) => {
          const marked = gone.has(c.id);
          return (
            <label key={c.id} className={marked ? `${styles.pickItem} ${styles.pickItemOn}` : styles.pickItem}>
              <input type="checkbox" checked={marked} disabled={busy} onChange={() => onToggle(c.id)} aria-label={t('billing.trim.mark', { name: c.profile.name })} />
              <span className="emoji" aria-hidden>
                {AVATAR[c.profile.gender] ?? AVATAR.girl}
              </span>
              <span>
                <b>{c.profile.name}</b>
                {c.profile.nickname && <small> @{c.profile.nickname}</small>}
              </span>
              <small style={{ marginLeft: 'auto' }}>{marked ? t('billing.trim.willGo') : t('billing.trim.stays')}</small>
            </label>
          );
        })}
      </div>
      <p className={left === keep ? styles.dialogText : styles.warn}>{t('billing.trim.left', { left, keep })}</p>
      {gone.size > 0 && <p className={styles.warn}>{t('billing.trim.warn')}</p>}
    </>
  );
}
