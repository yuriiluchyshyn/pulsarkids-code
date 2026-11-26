import { usePlan } from '@/core/account/billing/usePlan';
import { useLang, useT } from '@/core/translator';
import pStyles from '@/components/parent/Parent.module.css';
import styles from './Paywall.module.css';

/**
 * The owner's 2 months of Family are over and no plan was chosen (the owner, 2026-11-26): every child's account is
 * stopped, and the parents are told to choose a plan and pay — Basic may be chosen too. Its button opens the plans.
 * It stands above everything else in the cabinet and on the subscription's page; the over-limit notice is not shown
 * meanwhile (the reason is the plan, not the number of children).
 */
export function GiftOverNotice() {
  const t = useT();
  const lang = useLang();
  const state = usePlan((s) => s.state);
  const open = usePlan((s) => s.open);
  if (!state?.paidMode || !state.giftOver) return null;
  const date = state.giftUntil ? new Intl.DateTimeFormat(lang, { dateStyle: 'long' }).format(new Date(state.giftUntil)) : null;
  return (
    <section className={pStyles.section} role="alert">
      <h3 className={pStyles.sectionTitle}>
        <span className="emoji" aria-hidden>⚠️</span> {t('billing.giftOver.title')}
      </h3>
      <p>{date ? t('billing.giftOver.textOn', { date }) : t('billing.giftOver.text')}</p>
      <div className={pStyles.chipRow}>
        <button type="button" className={styles.primary} onClick={() => open({ reason: 'mustChoose', step: 'plans', view: null })}>
          {t('billing.giftOver.choose')}
        </button>
      </div>
    </section>
  );
}
