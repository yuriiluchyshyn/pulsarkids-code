import { expect, type Locator, type Page } from '@playwright/test';

/**
 * The parents' sign-in page (`pages/auth/LoginPage.tsx`) as a person sees it. On pulsarkids.com it is
 * `/parents/parent-login`; the dev server the tests run against has every page at its root (`core/app/portal.ts`,
 * 'dev'), so here it is `/parent-login`.
 * Found by role and text only — never by class names or the shape of the markup.
 */
export class ParentLoginPage {
  /** What the page says about a code or an invitation it was opened with (`PromoBanner`, `role="status"`). */
  readonly notice: Locator;

  constructor(private readonly page: Page) {
    this.notice = page.getByRole('status');
  }

  /** A partner's link: the sign-in page with the partner's code (`?promo=`). */
  async openWithPromo(code: string): Promise<void> {
    await this.page.goto(`/parent-login?promo=${encodeURIComponent(code)}`);
  }

  async expectNotice(text: string): Promise<void> {
    await expect(this.notice).toContainText(text);
  }

  /** The page is the parents' sign-in, opened for a sign-up (`?signup=1`), with its email field. */
  async expectSignUp(): Promise<void> {
    await expect(this.page).toHaveURL(/\/parent-login\?.*signup=1/);
    await expect(this.page.getByRole('textbox', { name: /пошт|email/i })).toBeVisible();
  }

  /** What the sign-up was told of where the visitor came from: the address's query. */
  async expectSource(code: string): Promise<void> {
    await expect(this.page).toHaveURL(new RegExp(`[?&]l=${code}(&|$)`));
  }

  /** A new account by email (no Auth0 in the tests): the address, then «create» for an address with no account yet. */
  async signUp(email: string): Promise<void> {
    await this.page.getByRole('textbox', { name: /пошт|email/i }).fill(email);
    await this.page.getByRole('textbox', { name: /пошт|email/i }).press('Enter');
    await this.page.getByRole('button', { name: new RegExp(email.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')) }).click();
    await expect(this.page).toHaveURL(/\/parent(\?|$|\/)/);
  }
}
