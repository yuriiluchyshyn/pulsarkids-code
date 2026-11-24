import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { ChildIcon } from '@/components/ui/ChildIcon';
import { api } from '@/core/account/api/client';
import { useAuthStore } from '@/core/account/auth/useAuthStore';
import { usePlan } from '@/core/account/billing/usePlan';
import { useGameStore } from '@/core/child/store/useGameStore';
import { useT } from '@/core/translator';
import styles from './FirstChildWizard.module.css';

/** «Skip» lasts until the next sign-in: the sign-in it was pressed in (`since` of the session), kept for reloads. */
const SKIPPED_KEY = 'pk.childWizard.skippedFor';

function skippedFor(): string | null {
  try {
    return sessionStorage.getItem(SKIPPED_KEY);
  } catch {
    return null;
  }
}
function skip(since: number | null): void {
  try {
    sessionStorage.setItem(SKIPPED_KEY, String(since));
  } catch {
    /* storage off — the window then stays away while this page lives */
  }
}

/**
 * The first child's wizard (`docs/specs/features/first-child-wizard.feature`, the owner, 2026-11-24): a parent
 * signed in to an account with no child gets a window that tells how to make a profile — «Створити» opens the
 * form of `ChildManager` (`onCreate`), «Пропустити» puts it away until the next sign-in, and with «Більше не
 * показувати» ticked never again (`childWizardOff`, kept with the account on the server).
 *
 * Nothing opens by itself on the first sign-in (the owner, 2026-11-24): the wizard comes from the second one
 * on, after the plan — with the paid mode on and no plan chosen the paywall comes first (`PaywallGate`).
 */
export function FirstChildWizard({ onCreate }: { onCreate: () => void }) {
  const t = useT();
  const token = useAuthStore((s) => s.token);
  const childId = useAuthStore((s) => s.childId);
  const since = useAuthStore((s) => s.since);
  const children = useGameStore((s) => s.children.length);
  const off = useGameStore((s) => s.childWizardOff === true);
  const logins = useGameStore((s) => s.logins ?? 0);
  const setOff = useGameStore((s) => s.setChildWizardOff);
  const plan = usePlan((s) => s.state);
  const paywall = usePlan((s) => s.paywall);
  const [never, setNever] = useState(false);
  const [gone, setGone] = useState(() => skippedFor() === String(since));

  // A new sign-in on the same page is a new chance.
  useEffect(() => setGone(skippedFor() === String(since)), [since]);

  const planReady = plan !== null && (!plan.paidMode || plan.access !== 'none');
  // From the second sign-in on, like the paywall (`mustChoose`): the first is left to the parent.
  const open = Boolean(token) && !childId && logins >= 2 && children === 0 && !off && !gone && planReady && paywall === null;

  const close = () => {
    skip(since);
    setGone(true);
    if (never && token) {
      setOff(true);
      void api.savePrefs(token, { childWizardOff: true }).catch(() => undefined);
    }
  };

  return (
    <Modal open={open} onClose={close} title={t('parent.wizard.title')} icon={<ChildIcon />}>
      <div className="stack">
        <p className={styles.text}>{t('parent.wizard.text')}</p>
        <ol className={styles.steps}>
          <li>{t('parent.wizard.step1')}</li>
          <li>{t('parent.wizard.step2')}</li>
          <li>{t('parent.wizard.step3')}</li>
        </ol>
        <label className={styles.never}>
          <input type="checkbox" checked={never} onChange={(e) => setNever(e.target.checked)} />
          {t('parent.wizard.never')}
        </label>
        <div className={styles.actions}>
          <Button
            block
            size="lg"
            icon="➕"
            onClick={() => {
              close();
              onCreate();
            }}
          >
            {t('parent.wizard.create')}
          </Button>
          <Button block variant="ghost" onClick={close}>
            {t('parent.wizard.skip')}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
