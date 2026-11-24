import { freePlan, paidPlan, planName } from '@pulsar/plans';
import { Button } from '@/components/ui/Button';
import { FeatureIcon } from '@/components/ui/FeatureIcon';
import { Modal } from '@/components/ui/Modal';
import { usePlan } from '@/core/account/billing/usePlan';
import { useLang, useT } from '@/core/translator';
import styles from './NoPlanDialog.module.css';

/**
 * «Спершу оберіть план» (the owner, 2026-11-24): «Додати дитину» with no plan chosen opens this window first —
 * the two plans side by side with their names standing out (Family first, with its trial), then ONE way on, «Обрати план»; it cannot be put away (no ✕,
 * no Escape, no tap beside). Our drawn icons, never emoji. Names and numbers come from Stripe's catalogue.
 */
export function NoPlanDialog({ open, onChoose }: { open: boolean; onChoose: () => void }) {
  const t = useT();
  const lang = useLang();
  const catalog = usePlan((s) => s.catalog);
  const paid = catalog ? paidPlan(catalog) : undefined;
  const free = catalog ? freePlan(catalog) : undefined;

  return (
    <Modal open={open} dismissible={false} wide title={t('cm.noPlan.title')}>
      <div className={styles.body}>
        <p className={styles.lead}>{t('cm.noPlan.lead')}</p>
        <div className={styles.plans}>
          {paid && (
            <article className={`${styles.plan} ${styles.planPro}`}>
              <span className={styles.name}>{planName(paid, lang)}</span>
              <div className={styles.row}>
                <FeatureIcon id="children" className={styles.icon} />
                <div>
                  <b>{t('cm.noPlan.familyTitle', { count: paid.facts.childrenIncluded ?? 1 })}</b>
                  <span>{t('cm.noPlan.familyText')}</span>
                </div>
              </div>
              {paid.facts.trialDays ? (
                <p className={styles.trial}>
                  <FeatureIcon id="gift" className={styles.icon} />
                  {t('cm.noPlan.trial', { count: paid.facts.trialDays })}
                </p>
              ) : null}
            </article>
          )}
          {free && (
            <article className={styles.plan}>
              <span className={`${styles.name} ${styles.nameFree}`}>{planName(free, lang)}</span>
              <div className={styles.row}>
                <FeatureIcon id="free" className={styles.icon} />
                <div>
                  <b>{t('cm.noPlan.freeTitle')}</b>
                  <span>{t('cm.noPlan.freeText')}</span>
                </div>
              </div>
            </article>
          )}
        </div>
        <Button block size="lg" onClick={onChoose}>
          {t('cm.noPlan.button')}
        </Button>
        <p className={styles.note}>{t('cm.noPlan.note')}</p>
      </div>
    </Modal>
  );
}
