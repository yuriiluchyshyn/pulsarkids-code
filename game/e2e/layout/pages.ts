import { expect, type Page } from '@playwright/test';
import { ParentLoginPage } from '../pages/ParentLoginPage';

/**
 * The pages the layout check opens on every device (docs/testing/ui-layout.md). A new screen for parents or
 * visitors gets a row here in the same task.
 *
 * `site` — the public site's dev server; `game` — the game's (parents' cabinet, sign-in). `open` brings the page
 * to the state to check; it may sign up a fresh account first (no Auth0 in the tests, the real API behind).
 */
export interface LayoutPage {
  /** Name of the screenshot and of the report's row: `<area>-<page>`. */
  id: string;
  server: 'site' | 'game';
  /** Size a finger's target should have here: 56 px where a child taps (CLAUDE.md), 44 px for adults. */
  comfortableTarget?: number;
  open: (page: Page, base: string) => Promise<void>;
}

const signedUp = async (page: Page, base: string): Promise<void> => {
  await page.goto(`${base}/parent-login?signup=1`);
  await new ParentLoginPage(page).signUp(`layout-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@example.com`);
};

/** The form of a new child in a fresh account («Додати дитину»). */
const childForm = async (page: Page, base: string): Promise<void> => {
  await signedUp(page, base);
  await page.getByRole('button', { name: 'Додати дитину' }).click();
  await expect(page.getByRole('button', { name: 'Створити профіль' })).toBeVisible();
};

const pick = async (page: Page, field: string, option: string | RegExp): Promise<void> => {
  await page.getByRole('combobox', { name: field }).click();
  await page.getByRole('option', { name: option }).first().click();
};

/** The cabinet with one child: every settings group of the child is on the page. */
const withChild = async (page: Page, base: string): Promise<void> => {
  await childForm(page, base);
  await page.getByRole('textbox', { name: "Ім'я дитини" }).fill('Оля');
  await page.getByRole('textbox', { name: 'Унікальний нік' }).fill(`olia${Date.now().toString(36)}`);
  await page.getByRole('textbox', { name: 'PIN дитини' }).fill('1234');
  const country = page.getByRole('combobox', { name: 'Країна' });
  if ((await country.count()) && !(await country.textContent())?.includes('Україна')) await pick(page, 'Країна', 'Україна');
  await pick(page, 'Місяць народження', /травень/i);
  await pick(page, 'Рік народження', '2020');
  await page.getByRole('button', { name: 'Дівчинка' }).click();
  await page.getByRole('button', { name: 'Створити профіль' }).click();
  // The button turns into «saving…» while the server answers, and the window then fades out:
  // wait for the form itself to be gone, or it is scanned half-transparent (low contrast).
  await expect(page.getByPlaceholder('напр. Марко')).toHaveCount(0, { timeout: 20_000 });
};

export const LAYOUT_PAGES: LayoutPage[] = [
  { id: 'site-home', server: 'site', open: (p, b) => p.goto(`${b}/uk/`).then(() => undefined) },
  { id: 'site-pricing', server: 'site', open: (p, b) => p.goto(`${b}/uk/pricing/`).then(() => undefined) },
  { id: 'site-games', server: 'site', open: (p, b) => p.goto(`${b}/uk/games/`).then(() => undefined) },
  { id: 'parents-login', server: 'game', open: (p, b) => p.goto(`${b}/parent-login`).then(() => undefined) },
  { id: 'parents-signup', server: 'game', open: (p, b) => p.goto(`${b}/parent-login?signup=1`).then(() => undefined) },
  { id: 'parents-cabinet-first', server: 'game', open: signedUp },
  { id: 'parents-child-form', server: 'game', open: childForm },
  { id: 'parents-cabinet-child', server: 'game', open: withChild },
  {
    id: 'parents-subscription',
    server: 'game',
    open: async (p, b) => {
      await signedUp(p, b);
      await p.goto(`${b}/parent/subscription`);
    },
  },
];
