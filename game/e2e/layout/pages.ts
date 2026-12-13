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

/** The child wizard's first step in a fresh account («Додати дитину»). */
const childForm = async (page: Page, base: string): Promise<void> => {
  await signedUp(page, base);
  await page.getByRole('button', { name: 'Додати дитину' }).click();
  await expect(page.getByRole('dialog', { name: 'Створімо профіль дитини' })).toBeVisible();
};

const pick = async (page: Page, field: string, option: string | RegExp): Promise<void> => {
  await page.getByRole('combobox', { name: field }).click();
  await page.getByRole('option', { name: option }).first().click();
};

/** The cabinet with one child, made through the wizard's three steps: every settings group of the child is on the page. */
const withChild = async (page: Page, base: string): Promise<void> => {
  await childForm(page, base);
  const wizard = page.getByRole('dialog');
  // The steps slide sideways: while one leaves, two «Далі» stand in the window — wait for the old one to go.
  const next = async (): Promise<void> => {
    const button = wizard.getByRole('button', { name: 'Далі' });
    await expect(button).toHaveCount(1);
    await button.click();
  };
  // Step 1: name, country, gender.
  await wizard.getByRole('textbox', { name: "Ім'я дитини" }).fill('Оля');
  const country = wizard.getByRole('combobox', { name: 'Країна' });
  if (!(await country.textContent())?.includes('Україна')) await pick(page, 'Країна', 'Україна');
  await wizard.getByRole('radio', { name: 'Дівчинка' }).click();
  await next();
  // Step 2: year, month, hero.
  await expect(wizard.getByRole('radiogroup', { name: 'Стать дитини' })).toHaveCount(0);
  await wizard.getByRole('radiogroup', { name: 'Рік народження' }).getByRole('radio', { name: '2020' }).click();
  await wizard.getByRole('radiogroup', { name: 'Місяць народження' }).getByRole('radio', { name: /трав/i }).click();
  await wizard.getByRole('radio', { name: 'Герой 1' }).click();
  await next();
  // Step 3: nickname and PIN.
  await wizard.getByRole('textbox', { name: 'Унікальний нікнейм' }).fill(`olia${Date.now().toString(36)}`);
  await wizard.getByRole('textbox', { name: 'PIN-код для входу' }).fill('1234');
  await expect(wizard.getByRole('button', { name: 'Далі' })).toHaveCount(0);
  await wizard.getByRole('button', { name: 'Створити профіль' }).click();
  // «Готово!» — back to the cabinet; wait for the window to be gone, or it is scanned half-transparent (low contrast).
  await page.getByRole('button', { name: 'Залишитись у кабінеті батьків' }).click({ timeout: 20_000 });
  await expect(page.getByRole('dialog')).toHaveCount(0, { timeout: 20_000 });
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
