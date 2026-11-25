import { useEffect, useRef, useState, type FormEvent } from 'react';
import type { StripeAddressElement } from '@stripe/stripe-js';
import { ApiError, billingApi, type BillingAddress, type BillingDetails } from '@/core/account/api/client';
import { usePlan } from '@/core/account/billing/usePlan';
import { SpaceLoader } from '@/components/ui/SpaceLoader';
import { Spinner } from '@/components/ui/Spinner';
import { useLang, useT } from '@/core/translator';
import { stripeModule } from './CheckoutStep';
import { Dialog } from './Dialog';
import { stripeAppearance, stripeOptions } from './stripeLook';
import styles from './Paywall.module.css';

/**
 * «Платіжна адреса»: Stripe's own Address Element in the cabinet's window (the owner, 2026-11-26: the address bound to
 * the card must be seen and changed on our page — Stripe's portal has no Ukrainian). It opens filled with the address
 * Stripe keeps; «Зберегти» sends it to the API, which writes it on the Stripe customer and on its cards.
 */
export function AddressDialog({ token, address, onClose, onDone }: {
  token: string;
  address: BillingAddress | null;
  onClose: () => void;
  onDone: (details: BillingDetails) => void;
}) {
  const t = useT();
  const lang = useLang();
  const fieldRef = useRef<HTMLDivElement>(null);
  const element = useRef<StripeAddressElement | null>(null);
  const [ready, setReady] = useState(false);
  const [complete, setComplete] = useState(Boolean(address?.line1 && address.country));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const words = (err: unknown) => (err instanceof ApiError && err.text) || t('billing.manage.addressError');

  useEffect(() => {
    let gone = false;
    (async () => {
      const key = usePlan.getState().state?.publishableKey;
      const { loadStripe } = await stripeModule();
      const stripe = key ? await loadStripe(key, stripeOptions(lang)) : null;
      if (gone) return;
      if (!stripe || !fieldRef.current) throw new Error('stripe');
      const made = stripe.elements({ appearance: stripeAppearance() }).create('address', {
        mode: 'billing',
        defaultValues: address
          ? {
              name: address.name ?? '',
              address: {
                line1: address.line1 ?? '',
                line2: address.line2 ?? '',
                city: address.city ?? '',
                state: address.state ?? '',
                postal_code: address.postalCode ?? '',
                country: address.country ?? '',
              },
            }
          : undefined,
      });
      made.on('ready', () => setReady(true));
      made.on('change', (e) => setComplete(e.complete));
      made.mount(fieldRef.current);
      element.current = made;
    })().catch((err: unknown) => {
      if (!gone) setError(words(err));
    });
    return () => {
      gone = true;
      element.current?.destroy();
    };
    // One field per opening of the window.
  }, []);

  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (!element.current || saving) return;
    const { complete: done, value } = await element.current.getValue();
    if (!done) return;
    setSaving(true);
    setError(null);
    try {
      const a = value.address;
      onDone(
        await billingApi.setAddress(token, {
          name: value.name || null,
          address: { line1: a.line1, line2: a.line2 ?? null, city: a.city || null, state: a.state || null, postalCode: a.postal_code || null, country: a.country },
        }),
      );
      onClose();
    } catch (err) {
      setError(words(err));
      setSaving(false);
    }
  };

  const loading = !ready && !error;
  return (
    <Dialog title={t('billing.manage.addressTitle')} locked={saving} onClose={onClose}>
      <form className={styles.cardForm} onSubmit={save}>
        {loading && <SpaceLoader size="small" label={t('billing.card.loading')} />}
        {/* Mounted out of sight until Stripe's field is ready, so the window shows one wait, not an empty box. */}
        <div ref={fieldRef} className={loading ? `${styles.stripeField} ${styles.fieldLoading}` : styles.stripeField} />
        {error && <p className={styles.error}>{error}</p>}
        <p className={styles.dialogText}>{t('billing.manage.addressNote')}</p>
        <div className={styles.dialogActions}>
          <button type="button" className={styles.secondary} disabled={saving} onClick={onClose}>
            {t('billing.dialog.cancel')}
          </button>
          <button type="submit" className={styles.primary} disabled={!ready || !complete || saving}>
            {saving && <Spinner />}
            {t('billing.manage.addressSave')}
          </button>
        </div>
      </form>
    </Dialog>
  );
}
