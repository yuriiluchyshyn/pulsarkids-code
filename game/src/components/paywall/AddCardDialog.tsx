import { useEffect, useRef, useState, type FormEvent } from 'react';
import type { Stripe, StripeElements } from '@stripe/stripe-js';
import { ApiError, billingApi, type BillingDetails } from '@/core/account/api/client';
import { SpaceLoader } from '@/components/ui/SpaceLoader';
import { Spinner } from '@/components/ui/Spinner';
import { useLang, useT } from '@/core/translator';
import { stripeModule } from './CheckoutStep';
import { Dialog } from './Dialog';
import { PAYMENT_ELEMENT_OPTIONS, stripeAppearance, stripeOptions } from './stripeLook';
import styles from './Paywall.module.css';

/**
 * «Додати картку»: Stripe's own card field in the cabinet's window. The server
 * opens a SetupIntent of the account's customer, Stripe confirms it here (a
 * bank's 3-D Secure, if it asks, opens over the page) and the card joins the
 * account; the card number never reaches the API. An account with no card yet
 * pays with the new one from now on (`first`); otherwise the parent chooses
 * which card is the main one on the page.
 */
export function AddCardDialog({ token, first, onClose, onDone }: {
  token: string;
  /** The account has no card: the new one becomes the one the subscription is paid with. */
  first: boolean;
  onClose: () => void;
  /** The cards of the account, with the new one among them. */
  onDone: (details: BillingDetails) => void;
}) {
  const t = useT();
  const lang = useLang();
  const fieldRef = useRef<HTMLDivElement>(null);
  const [stripe, setStripe] = useState<Stripe | null>(null);
  const [elements, setElements] = useState<StripeElements | null>(null);
  const [ready, setReady] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const words = (err: unknown) => (err instanceof ApiError && err.text) || t('billing.card.error');

  useEffect(() => {
    let gone = false;
    (async () => {
      const { clientSecret, publishableKey } = await billingApi.setupCard(token);
      const { loadStripe } = await stripeModule();
      const loaded = await loadStripe(publishableKey ?? '', stripeOptions(lang));
      if (gone) return;
      if (!loaded || !fieldRef.current) throw new Error('stripe');
      const made = loaded.elements({ clientSecret, appearance: stripeAppearance() });
      const field = made.create('payment', PAYMENT_ELEMENT_OPTIONS);
      field.on('ready', () => setReady(true));
      field.mount(fieldRef.current);
      setStripe(loaded);
      setElements(made);
    })().catch((err: unknown) => {
      if (!gone) setError(words(err));
    });
    return () => {
      gone = true;
    };
    // One SetupIntent per opening of the window.
  }, []);

  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements) return;
    setSaving(true);
    setError(null);
    try {
      const result = await stripe.confirmSetup({ elements, redirect: 'if_required' });
      if (result.error) {
        setError(result.error.message ?? t('billing.card.error'));
        setSaving(false);
        return;
      }
      const method = result.setupIntent.payment_method;
      const id = typeof method === 'string' ? method : method?.id;
      onDone(first && id ? await billingApi.defaultCard(token, id) : await billingApi.details(token));
      onClose();
    } catch (err) {
      setError(words(err));
      setSaving(false);
    }
  };

  const loading = !ready && !error;
  return (
    <Dialog title={t('billing.card.addTitle')} locked={saving} onClose={onClose}>
      <form className={styles.cardForm} onSubmit={save}>
        {loading && <SpaceLoader size="small" label={t('billing.card.loading')} />}
        {/* Mounted out of sight until Stripe's field is ready, so the window shows one wait, not an empty box. */}
        <div ref={fieldRef} className={loading ? `${styles.stripeField} ${styles.fieldLoading}` : styles.stripeField} />
        {error && <p className={styles.error}>{error}</p>}
        <p className={styles.dialogText}>{t('billing.card.note')}</p>
        <div className={styles.dialogActions}>
          <button type="button" className={styles.secondary} disabled={saving} onClick={onClose}>
            {t('billing.dialog.cancel')}
          </button>
          <button type="submit" className={styles.primary} disabled={!ready || saving}>
            {saving && <Spinner label={t('billing.card.saving')} />}
            {t('billing.card.save')}
          </button>
        </div>
      </form>
    </Dialog>
  );
}
