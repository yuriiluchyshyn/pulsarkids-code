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
}
