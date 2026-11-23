import { expect, type APIRequestContext } from '@playwright/test';

/** The API the browser tests start (playwright.config.ts) and the owner's key it is given (`api/…/support/TestEnv`). */
const API = 'http://localhost:4390';
const ADMIN_KEY = 'e2e-admin-key';

/** The rewards as the specification names them → as the API writes them (`PromoReward`). */
const REWARDS: Record<string, string> = { 'довічний VIP': 'lifetime_vip' };

/**
 * What the owner does in the admin panel, done straight through the API: a step's «Given» sets the world up,
 * only «When» and «Then» go through the screen.
 */
export class OwnerApi {
  constructor(private readonly request: APIRequestContext) {}

  async makeCode(code: string, fields: Record<string, unknown>): Promise<void> {
    const res = await this.request.put(`${API}/api/admin/promocodes`, {
      headers: { 'x-admin-key': ADMIN_KEY },
      data: { code, ...fields },
    });
    const body = (await res.json()) as { codes?: unknown; error?: string };
    // «The owner made the code» is a state: a code an earlier run made is that state too.
    expect(body.codes !== undefined || body.error === 'promo_taken', `the owner's code ${code} was refused: ${JSON.stringify(body)}`).toBe(true);
  }

  async makeReward(code: string, reward: string): Promise<void> {
    const wire = REWARDS[reward];
    if (!wire) throw new Error(`unknown reward in the specification: ${reward}`);
    await this.makeCode(code, { audience: 'blogger', reward: wire });
  }

  async makeDiscount(code: string, percent: number): Promise<void> {
    await this.makeCode(code, { audience: 'subscriber_promo', reward: 'percent_discount', discountPercent: percent });
  }
}
