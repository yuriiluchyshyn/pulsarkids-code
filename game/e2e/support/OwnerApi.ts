import { expect, type APIRequestContext } from '@playwright/test';

/** Stripe's API, and the sandbox's key the scenarios of paying (@stripe) are given (`STRIPE_SANDBOX_KEY`). */
const STRIPE = 'https://api.stripe.com/v1';
const KEY = process.env.STRIPE_SANDBOX_KEY ?? '';
/** The coupon of a partner's «free for ever» code (`scripts/stripe-setup.mjs`). */
const FREE_FOREVER = 'FREE_100_FOREVER';

/** The rewards as the specification names them → the coupon behind the code. */
const COUPONS: Record<string, string> = { 'безкоштовно назавжди': FREE_FOREVER };

/**
 * What the owner does in Stripe's Dashboard, done straight through Stripe's API in the sandbox: a partner's code is a
 * promotion code of Stripe (the owner, 2026-11-24 — nothing of codes is kept in our database). A step's «Given» sets
 * the world up; only «When» and «Then» go through the screen.
 */
export class OwnerApi {
  constructor(private readonly request: APIRequestContext) {}

  private async stripe(method: 'GET' | 'POST', path: string, form?: Record<string, string>): Promise<Record<string, unknown>> {
    expect(KEY.startsWith('sk_test_') || KEY.startsWith('rk_test_'), 'a scenario of paying needs STRIPE_SANDBOX_KEY (a sandbox key)').toBe(true);
    const res = await this.request.fetch(`${STRIPE}${path}`, {
      method,
      headers: { Authorization: `Bearer ${KEY}`, ...(form ? { 'Content-Type': 'application/x-www-form-urlencoded' } : {}) },
      data: form ? new URLSearchParams(form).toString() : undefined,
    });
    return (await res.json()) as Record<string, unknown>;
  }

  /** «The owner made the code» is a state: an active code of that text from an earlier run is switched off first. */
  async makeCode(code: string, coupon: string): Promise<void> {
    const found = (await this.stripe('GET', `/promotion_codes?code=${encodeURIComponent(code)}&active=true`)).data as { id: string }[];
    for (const old of found ?? []) await this.stripe('POST', `/promotion_codes/${old.id}`, { active: 'false' });
    const made = await this.stripe('POST', '/promotion_codes', { 'promotion[type]': 'coupon', 'promotion[coupon]': coupon, code });
    expect(made.id, `the owner's code ${code} was refused: ${JSON.stringify(made)}`).toBeTruthy();
  }

  async makeReward(code: string, reward: string): Promise<void> {
    const coupon = COUPONS[reward];
    if (!coupon) throw new Error(`unknown reward in the specification: ${reward}`);
    await this.makeCode(code, coupon);
  }

  async makeDiscount(code: string, percent: number): Promise<void> {
    const coupon = await this.stripe('POST', '/coupons', { percent_off: String(percent), duration: 'once' });
    await this.makeCode(code, String(coupon.id));
  }
}
