import { useT } from '@/core/translator';
import { useEffect, useState } from 'react';
import { useGameStore } from '@/core/child/store/useGameStore';
import { useAuthStore } from '@/core/account/auth/useAuthStore';
import { Button } from '@/components/ui/Button';
import { CabinetButton } from '@/components/ui/CabinetButton';
import { FeatureIcon } from '@/components/ui/FeatureIcon';
import { GenderIcon } from '@/components/ui/GenderIcon';
import { Modal } from '@/components/ui/Modal';
import { AddChildrenDialog } from '@/components/paywall/AddChildrenDialog';
import { usePlan, useAllowance } from '@/core/account/billing/usePlan';
import styles from './Parent.module.css';
import { ParentsIcon } from '@/components/ui/ParentsIcon';
import { TitleWithInfo } from '@/components/ui/InfoTip';
import { ChildWizard } from './wizard/ChildWizard';
import { countWizardOpen, type WizardReason } from './FirstChildWizard';

/**
 * Multi-child management (Tech Spec v2.1 US-1): the family roster with
 * "+ Додати дитину" in its header (Spec v2.6 §3). Each child has a unique nickname (validated live
 * against the whole platform) and a simple PIN. Tapping a child selects it so
 * the settings below edit that child.
 */
export function ChildManager({
  onCreated,
  onRemove,
  addSignal = 0,
  addReason = 'add',
  formOnly = false,
}: {
  /** The profile was made and saved on the server. */
  onCreated?: () => void;
  /** Deletes the confirmed child for good (the cabinet saves it on the server at once); without it the profile only leaves the store. */
  onRemove?: (id: string) => Promise<void> | void;
  /** Each new value opens the form of a new child (the first child's wizard, `FirstChildWizard`; a free seat of the subscription's page). */
  addSignal?: number;
  /** Why the latest signal opens it, as counted: by itself at a sign-in, by the letter's link, or asked for. */
  addReason?: WizardReason;
  /** Only the windows (the new child's form and what may come before it), with no roster — the subscription's page. */
  formOnly?: boolean;
} = {}) {
  const t = useT();
  const children = useGameStore((s) => s.children);
  const activeChildId = useGameStore((s) => s.activeChildId);
  const removeChild = useGameStore((s) => s.removeChild);
  const setActiveChild = useGameStore((s) => s.setActiveChild);
  const token = useAuthStore((s) => s.token);

  const [adding, setAdding] = useState(false);
  const [confirmRemove, setConfirmRemove] = useState<string | null>(null);
  /** The places the plan had when the window for more of them was opened; null — it is not open. */
  const [toppingUp, setToppingUp] = useState<number | null>(null);
  // With the paid mode on, a child beyond the plan is the plan's to give (the server holds the same limit: a save that adds
  // one is refused). No plan and the free plan are the same: one child — the offer shows the plans. Family has as many
  // as it has places — when they are full the parent chooses how many to add, and pays the difference.
  const { state: plan, catalog, ask, setState: setPlanState } = usePlan();
  const { children: room } = useAllowance();
  const restricted = plan?.access !== 'family';

  /** The wizard of a new child (`wizard/ChildWizard`). */
  const startAdd = (reason: WizardReason = 'add') => {
    countWizardOpen(reason);
    setAdding(true);
  };

  const openAdd = (reason: WizardReason = 'add') => {
    if (room !== null && children.length >= room) {
      // First the window of what the step gives (`UpsellDialog`), then the payment or the window of more places.
      if (restricted) ask({ kind: 'upgrade', perk: 'children' });
      else if (plan?.plan) {
        const places = plan.plan.children ?? room;
        ask({ kind: 'seat', nth: children.length + 1, go: () => setToppingUp(places) });
      }
      return;
    }
    startAdd(reason);
  };

  useEffect(() => {
    if (addSignal > 0) openAdd(addReason);
  }, [addSignal]); // eslint-disable-line react-hooks/exhaustive-deps

  // The windows are portals: a roster-less mount draws nothing of its own on the page.
  return (
    <section className={formOnly ? undefined : styles.section}>
      {!formOnly && (
      <>
      {/* The section's own header: its title, and «+ Додати дитину» at its right (Spec v2.6 §3). */}
      <div className={styles.sectionHead}>
        <h3 className={styles.sectionTitle}>
          <TitleWithInfo label={t('cm.title')} info={t('cm.hint')}>
            <ParentsIcon /> {t('cm.title')}
          </TitleWithInfo>
        </h3>
        <CabinetButton icon="plus" onClick={() => openAdd()}>
          {t('cm.add')}
        </CabinetButton>
      </div>

      <div className={styles.childrenGrid}>
        {children.map((c) => (
          <div
            key={c.id}
            className={`${styles.childCard} ${c.id === activeChildId ? styles.childCardActive : ''}`}
          >
            <button
              type="button"
              className={styles.childPick}
              onClick={() => setActiveChild(c.id)}
              title={t('cm.edit', { name: c.profile.name })}
            >
              <GenderIcon gender={c.profile.gender} className={styles.childAvatar} />
              <span className={styles.childName}>{c.profile.name}</span>
              {c.profile.nickname && <span className={styles.childNick}>@{c.profile.nickname}</span>}
              {c.id === activeChildId && <span className={styles.activeTag}>{t('cm.editing')}</span>}
            </button>
            <button
              type="button"
              className={styles.childRemove}
              onClick={() => setConfirmRemove(c.id)}
              aria-label={t('cm.remove', { name: c.profile.name })}
            >
              <FeatureIcon id="trash" />
            </button>
          </div>
        ))}
      </div>
      </>
      )}

      {/* ---- Family, every place taken: how many more children? (then the amount due, then the payment) ---- */}
      {toppingUp !== null && token && plan?.plan && (
        <AddChildrenDialog
          token={token}
          current={plan.plan.children ?? toppingUp}
          period={plan.plan.period ?? 'year'}
          region={plan.plan.region}
          catalog={catalog}
          onClose={() => {
            const before = toppingUp;
            setToppingUp(null);
            // The places grew: on to the new child's form.
            if ((usePlan.getState().state?.plan?.children ?? 0) > before) startAdd();
          }}
          onDone={(next) => setPlanState(next)}
        />
      )}

      {/* ---- No plan chosen yet: what the family gets, one button, no ✕ ---- */}

      {/* ---- Add child: the wizard (name · country · gender → birth · hero → nickname · PIN → the first game) ---- */}
      <ChildWizard open={adding} onClose={() => setAdding(false)} onCreated={() => onCreated?.()} />

      {/* ---- Remove confirm ---- */}
      <Modal open={confirmRemove !== null} onClose={() => setConfirmRemove(null)} title={t('cm.removeTitle')} icon={<FeatureIcon id="trash" />} tone="plain">
        <p className={styles.hint}>{t('cm.removeHint')}</p>
        <div className="stack">
          <Button
            block
            size="sm"
            icon={<FeatureIcon id="trash" />}
            onClick={() => {
              const id = confirmRemove;
              setConfirmRemove(null);
              if (id) void (onRemove ? onRemove(id) : removeChild(id));
            }}
          >
            {t('cm.removeYes')}
          </Button>
          <Button block size="sm" variant="ghost" onClick={() => setConfirmRemove(null)}>
            {t('common.cancel')}
          </Button>
        </div>
      </Modal>
    </section>
  );
}
