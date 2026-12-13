import { useState } from 'react';
import { Modal, ModalText, ModalActions } from '@/components/ui/Modal';
import { formatPrice, paidPlan, planName, totalOf, type Period } from '@pulsar/plans';
import { ApiError, billingApi } from '@/core/account/api/client';
import { useAuthStore } from '@/core/account/auth/useAuthStore';
import { blocking } from '@/core/app/busy';
import { planNameOf, usePlan } from '@/core/account/billing/usePlan';
import { useGameStore } from '@/core/child/store/useGameStore';
import { useLang, useT } from '@/core/translator';
import { Spinner } from '@/components/ui/Spinner';
import { endOf } from './endingNote';
import { ChildrenToRemove, toggled } from './TrimChildrenDialog';
import styles from './Paywall.module.css';

/**
 * Family goes down to Basic: the day Basic begins and what it costs, and — when there are more children than it has room
 * for — who of them is deleted that day. One window, one answer; until that day everything is as it is, and
 * the subscription's page takes it back.
 */
export function MoveDownDialog({ period, onClose, onDone }: { period: Period; onClose: () => void; onDone: () => void }) {
  const t = useT();
  const lang = useLang();
  const token = useAuthStore((s) => s.token);
  const { state, catalog, setState } = usePlan();
  const profiles = useGameStore((s) => s.children);
  const [gone, setGone] = useState<Set<string>>(() => new Set());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const basic = catalog ? paidPlan(catalog, 'basic') : undefined;
  const plan = state?.plan;
  if (!token || !catalog || !basic || !plan?.region) return null;

  const keep = basic.facts.childrenIncluded ?? 1;
  const tooMany = profiles.length > keep;
  const ready = profiles.length - gone.size <= keep;
  const ends = endOf(plan);
  const date = ends ? new Intl.DateTimeFormat(lang, { dateStyle: 'long' }).format(new Date(ends)) : '';
  const total = totalOf(catalog, { region: plan.region, period, children: keep, plan: 'basic' });
  const price = total ? `${formatPrice(total.amount, total.currency, lang)} ${t(period === 'year' ? 'billing.paywall.slashYear' : 'billing.paywall.slashMonth')}` : '';
  const name = planName(basic, lang);

  const move = async () => {
    setBusy(true);
    setError(null);
    try {
      await blocking(async () => setState(await billingApi.moveDown(token, { plan: 'basic', period, childrenToRemove: [...gone] })));
      onDone();
    } catch (err) {
      setError((err instanceof ApiError && err.text) || t('billing.checkout.error'));
      setBusy(false);
    }
  };

  return (
    <Modal open tone="plain" size="sm" stack title={t('billing.down.title', { name })} locked={busy} onClose={onClose}>
      <ModalText>{t('billing.down.text', { paid: planNameOf(state, lang), name, date, price })}</ModalText>
      {tooMany && (
        <>
          <ModalText>{t('billing.down.kids', { kids: t('billing.kids', { count: profiles.length }), keep: t('billing.kids', { count: keep }), name, date })}</ModalText>
          <ChildrenToRemove keep={keep} gone={gone} busy={busy} onToggle={(id) => setGone((was) => toggled(was, id))} />
        </>
      )}
      {error && <p className={styles.error}>{error}</p>}
      <ModalActions>
        <button type="button" className={styles.secondary} disabled={busy} onClick={onClose}>
          {t('billing.dialog.notNow')}
        </button>
        <button type="button" className={tooMany ? styles.danger : styles.primary} disabled={busy || !ready} onClick={() => void move()}>
          {busy && <Spinner />}
          {t(tooMany ? 'billing.down.yesKids' : 'billing.down.yes', { name })}
        </button>
      </ModalActions>
    </Modal>
  );
}
