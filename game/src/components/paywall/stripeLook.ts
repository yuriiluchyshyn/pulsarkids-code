import { PULSAR } from '@pulsar/ui/colors';
import type { Appearance, StripeConstructorOptions } from '@stripe/stripe-js';
import type { StripeCheckoutPaymentElementOptions } from '@stripe/stripe-js';

/**
 * Stripe.js options. The «Stripe.js testing assistant» — the black «stripe ›»
 * button Stripe puts in the corner of any page with Elements while the key is
 * a sandbox's — is turned off: it is a developer's tool, not for parents (and
 * it never shows with a live key anyway).
 */
export const STRIPE_OPTIONS: StripeConstructorOptions = { developerTools: { assistant: { enabled: false } } };

/**
 * The same, in the language of the cabinet: Stripe's fields, their errors and
 * 3-D Secure speak the parent's language, not the browser's. Stripe has no
 * Ukrainian — there it is left to guess (`auto`) as before.
 */
export function stripeOptions(lang: string): StripeConstructorOptions {
  const code = lang.slice(0, 2).toLowerCase();
  return { ...STRIPE_OPTIONS, locale: code === 'en' || code === 'pl' ? code : 'auto' };
}

/**
 * The card field: the card, Google Pay and Apple Pay (where the browser has them). No Link — its «Optional · Save my
 * information for faster checkout» block asks a parent for a phone number
 * nobody needs —, and no Stripe's line of terms in English: the page says in
 * its own words what the parent agrees to (`billing.checkout.authorize`).
 * The same options serve the window that adds a card.
 */
export const PAYMENT_ELEMENT_OPTIONS = {
  // Google Pay and Apple Pay as tabs beside the card, the card first. Their terms are ours too, so Stripe's go.
  layout: { type: 'tabs' },
  paymentMethodOrder: ['card', 'apple_pay', 'google_pay'],
  wallets: { link: 'never', applePay: 'auto', googlePay: 'auto' },
  terms: { card: 'never', applePay: 'never', googlePay: 'never' },
} satisfies StripeCheckoutPaymentElementOptions;

/** A colour of the page as a `#rrggbb`, else the fallback (Stripe reads hex, rgb and hsl, but not `var()`). */
function colour(name: string, fallback: string): string {
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return /^#[0-9a-f]{6}$/i.test(value) ? value : fallback;
}

/** How light a `#rrggbb` is, 0–1. */
function lightness(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/**
 * The card and address fields in the site's own look: the colours, the font and
 * the corners of the theme the parent has now (the cabinet wears the dark one),
 * read from the page's variables when the fields are made.
 */
export function stripeAppearance(): Appearance {
  const page = colour('--bg-1', '#0b1026');
  const surface = colour('--surface', '#18213f');
  const text = colour('--text', PULSAR.ink);
  const soft = colour('--text-soft', PULSAR.soft);
  const primary = colour('--primary', PULSAR.brand);
  const radius = getComputedStyle(document.documentElement).getPropertyValue('--radius-sm').trim() || '14px';
  const dark = lightness(page) < 0.5;
  const line = dark ? 'rgba(255, 255, 255, 0.18)' : 'rgba(0, 0, 0, 0.18)';
  return {
    theme: dark ? 'night' : 'stripe',
    variables: {
      colorPrimary: primary,
      colorBackground: surface,
      colorText: text,
      colorTextSecondary: soft,
      colorTextPlaceholder: soft,
      colorDanger: '#f87171',
      fontFamily: getComputedStyle(document.body).fontFamily || 'system-ui, sans-serif',
      fontSizeBase: '16px',
      borderRadius: radius,
      spacingUnit: '4px',
    },
    rules: {
      '.Input': { backgroundColor: surface, border: `1px solid ${line}`, boxShadow: 'none', padding: '12px 14px' },
      '.Input:focus': { borderColor: primary, boxShadow: `0 0 0 2px ${primary}55` },
      '.Label': { color: soft, fontWeight: '600' },
      '.Tab': { backgroundColor: surface, border: `1px solid ${line}`, boxShadow: 'none' },
      '.Tab--selected': { borderColor: primary, boxShadow: `0 0 0 2px ${primary}55`, color: text },
      '.Block': { backgroundColor: surface, border: `1px solid ${line}`, boxShadow: 'none' },
    },
  };
}
