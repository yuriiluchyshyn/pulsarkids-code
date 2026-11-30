import { expect, type Locator, type Page } from '@playwright/test';

/** The owner's key the API of the browser tests is started with (`api/…/support/TestEnv.ADMIN_KEY`). */
const ADMIN_KEY = 'e2e-admin-key';
/** Where the admin panel keeps the key it was given (`pages/admin/shared.ts`, ADMIN_KEY_STORAGE). */
const ADMIN_KEY_STORAGE = 'wk-admin-key';

/**
 * The owner's «Вітрина та офери» (`pages/admin/ShowcasePage.tsx`) as the owner sees it: the usual storefront and every
 * campaign, each with its three audiences. Found by role and text only — never by class names.
 */
export class AdminShowcasePage {
  constructor(private readonly page: Page) {}

  /** Opens a page of the admin panel already signed in with the owner's key, as after the key was typed once. */
  async signIn(path: string): Promise<void> {
    await this.page.addInitScript(([storage, key]) => sessionStorage.setItem(storage, key), [ADMIN_KEY_STORAGE, ADMIN_KEY]);
    await this.page.goto(path);
  }

  /** The showcase: part of «Плани», where its old address leads. */
  async open(path: string): Promise<void> {
    await this.signIn(path);
    await this.page.getByRole('tab', { name: /Вітрина й акції/ }).click();
    await expect(this.page.getByRole('heading', { level: 2, name: /Вітрина та офери/ })).toBeVisible();
  }

  /** At least one campaign on the screen (unsaved), so «every campaign» is never an empty claim. */
  async addCampaign(): Promise<void> {
    await this.page.getByRole('button', { name: '+ Запланувати акцію' }).click();
  }

  /** The editor of the usual storefront (`Звичайна вітрина`). */
  base(): Locator {
    return this.page.getByRole('heading', { level: 2, name: /Звичайна вітрина/ }).locator('xpath=..');
  }

  /** The tabs of one audience on the page: one in the usual storefront and one in each campaign. */
  tabs(title: string): Locator {
    return this.page.getByRole('tab', { name: new RegExp(escape(title)) });
  }

  /** The sections of one audience, each opened by its tab. */
  async sections(title: string): Promise<Locator> {
    for (const tab of await this.tabs(title).all()) await tab.click();
    return this.page.getByRole('tabpanel', { name: new RegExp(escape(title)) });
  }
}

function escape(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
