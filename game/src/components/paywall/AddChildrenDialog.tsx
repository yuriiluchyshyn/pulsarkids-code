import { useState } from 'react';
import { Modal, ModalText, ModalActions } from '@/components/ui/Modal';
import { MAX_CHILDREN, formatPrice, paidPlan, priceOf, type Period } from '@pulsar/plans';
import type { Catalog } from '@pulsar/plans';
import { ApiError, billingApi, type ChildrenQuote, type PlanState } from '@/core/account/api/client';
import { Spinner } from '@/components/ui/Spinner';
import { usePlan } from '@/core/account/billing/usePlan';
import { useLang, useT } from '@/core/translator';
import styles from './Paywall.module.css';
import cardStyles from './PlanCards.module.css';

type Stage = 'pick' | 'review' | 'done';

/**
 * Adding children to the paid plan, in two windows. First the parent chooses
 * how many and presses «Додати»; then the amount due now (Stripe's prorations
 * for the days left — nothing in a trial) is shown and only the parent's
 * approval charges it. The amount shown is sent back with the approval: if it
 * is no longer what Stripe would charge, the server refuses and it is shown anew.
 * Each wait turns a spinner on the button that was pressed — «Додати» while the
 * sum is counted, «Підтвердити й сплатити» while Stripe charges —, never a loader
 * over the window.
 */
export function AddChildrenDialog({ token, current, period, region, catalog, minAdd = 1, onClose, onDone }: {
  token: string;
  /** Children in the plan now. */
  current: number;
  /** The fewest that may be added (the children that do not fit the plan yet). */
  minAdd?: number;
  period: Period;
  region: string | null;
  catalog: Catalog | null;
  onClose: () => void;
  /** The account's plan after the children were added. */
  onDone: (state: PlanState) => void;
}) {
  const t = useT();
  const lang = useLang();
  /** The owner's free months: the extra children cost nothing until they end. */
  const giftUntil = usePlan((s) => s.state?.plan?.giftUntil ?? null);
  const room = Math.max(0, MAX_CHILDREN - current);
  const [add, setAdd] = useState(Math.max(1, minAdd));
  const [stage, setStage] = useState<Stage>('pick');
  const [quote, setQuote] = useState<ChildrenQuote | null>(null);
  const [charged, setCharged] = useState(0);
  const [busy, setBusy] = useState(false);
  /** The sum is being counted: «Додати» spins and the window stays as it is. */
  const [counting, setCounting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const kids = (count: number) => t('billing.kids', { count });
  const money = (minor: number, currency: string) => formatPrice(minor, currency.toUpperCase(), lang);
  const date = (iso: string | null) => (iso ? new Intl.DateTimeFormat(lang, { dateStyle: 'long' }).format(new Date(iso)) : '');
  const words = (err: unknown) => (err instanceof ApiError && err.text) || t('billing.checkout.error');

  const paid = catalog ? paidPlan(catalog) : undefined;
  const extra = paid && region ? priceOf(paid.extraChild, region, period) : undefined;

  const review = async (notice?: string) => {
    setCounting(true);
    setError(null);
    try {
      setQuote(await billingApi.previewChildren(token, add));
      setError(notice ?? null);
      setStage('review');
    } catch (err) {
      setError(words(err));
      setStage('pick');
    } finally {
      setCounting(false);
    }
  };

  const approve = async () => {
    if (!quote) return;
    setBusy(true);
    setError(null);
    try {
      const done = await billingApi.addChildren(token, { add: quote.add, prorationDate: quote.prorationDate, amount: quote.amount });
      setCharged(done.charged.amount);
      onDone(done);
      setStage('done');
    } catch (err) {
      if (err instanceof ApiError && err.code === 'price_changed') await review(words(err));
      else {
        // A declined card and the rest: said, and nothing was added.
        setError(words(err));
        setStage('pick');
      }
    } finally {
      setBusy(false);
    }
  };

  if (stage === 'done' && quote) {
    return (
      <Modal open tone="plain" size="sm" stack title={t('billing.add.doneTitle')} onClose={onClose}>
        <ModalText>
          {charged > 0
            ? t('billing.add.doneText', { kids: kids(quote.childrenAfter), amount: money(charged, quote.currency) })
            : t('billing.add.doneTrial', { kids: kids(quote.childrenAfter) })}
        </ModalText>
        <ModalActions>
          <button type="button" className={styles.primary} onClick={onClose}>
            {t('billing.add.close')}
          </button>
        </ModalActions>
      </Modal>
    );
  }

  if (stage === 'review' && quote) {
    const due = quote.amount > 0;
    return (
      <Modal open tone="plain" size="sm" stack title={t('billing.add.reviewTitle')} locked={busy} onClose={onClose}>
        <dl className={styles.dialogLines}>
          <div>
            <dt>{t('billing.add.changeLine')}</dt>
            <dd>
              {quote.children} → <b>{quote.childrenAfter}</b>
            </dd>
          </div>
          <div className={styles.dialogDue}>
            <dt>{due ? t('billing.add.due') : t('billing.add.dueNothing')}</dt>
            {due && <dd>{money(quote.amount, quote.currency)}</dd>}
          </div>
        </dl>
        <ModalText>{quote.trialing ? t(giftUntil ? 'billing.add.freeNote' : 'billing.add.trialNote', { date: date(quote.nextCharge) }) : t('billing.add.prorated', { date: date(quote.nextCharge) })}</ModalText>
        {error && <p className={styles.error}>{error}</p>}
        <ModalActions>
          <button type="button" className={styles.secondary} disabled={busy} onClick={() => setStage('pick')}>
            {t('billing.add.back')}
          </button>
          <button type="button" className={styles.primary} disabled={busy || counting} onClick={() => void approve()}>
            {(busy || counting) && <Spinner label={t(counting ? 'billing.add.loading' : due ? 'billing.add.paying' : 'billing.add.saving')} />}
            {due ? t('billing.add.confirm', { amount: money(quote.amount, quote.currency) }) : t('billing.add.confirmTrial')}
          </button>
        </ModalActions>
      </Modal>
    );
  }

  return (
    <Modal open tone="plain" size="sm" stack title={t('billing.add.title')} locked={counting} onClose={onClose}>
      <ModalText>{t('billing.add.pickHint')}</ModalText>
      <div className={cardStyles.childrenPick}>
        <span>{t('billing.add.now', { kids: kids(current) })}</span>
        <div className={styles.stepper}>
          <button type="button" aria-label={t('billing.paywall.fewer')} disabled={add <= Math.max(1, minAdd)} onClick={() => setAdd(add - 1)}>
            −
          </button>
          <output aria-live="polite">{add}</output>
          <button type="button" aria-label={t('billing.paywall.more')} disabled={add >= room} onClick={() => setAdd(add + 1)}>
            +
          </button>
        </div>
      </div>
      <ModalText>{t('billing.add.after', { kids: kids(current + add) })}</ModalText>
      {extra && (
        <ModalText>
          {t('billing.add.each', { price: formatPrice(extra.amount, extra.currency, lang), per: t(period === 'year' ? 'billing.paywall.perYear' : 'billing.paywall.perMonth') })}
        </ModalText>
      )}
      {error && <p className={styles.error}>{error}</p>}
      <ModalActions>
        <button type="button" className={styles.secondary} disabled={counting} onClick={onClose}>
          {t('billing.dialog.cancel')}
        </button>
        <button type="button" className={styles.primary} disabled={room < 1 || counting} onClick={() => void review()}>
          {counting && <Spinner label={t('billing.add.loading')} />}
          {t('billing.add.submit')}
        </button>
      </ModalActions>
    </Modal>
  );
}
