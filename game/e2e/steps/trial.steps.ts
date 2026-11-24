import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from '../fixtures';

/** The steps of docs/specs/features/trial-after-signup.feature (@ui): no trial game without an account. */
const { Given, When, Then } = createBdd(test);

// On the dev server every page is at the root (`core/app/portal.ts`, 'dev'): the trial's address is `/try`.
When('відвідувач відкриває адресу пробної гри з сайту', async ({ page }) => {
  await page.goto('/try?via=site');
});

When('відвідувач відкриває адресу пробної гри з посиланням власника {string}', async ({ page }, code: string) => {
  await page.goto(`/try?l=${encodeURIComponent(code)}`);
});

Given('відвідувач відкрив адресу пробної гри для гри {string}', async ({ page }, game: string) => {
  await page.goto(`/try?game=${encodeURIComponent(game)}&via=page`);
});

Then('відкривається реєстрація батьків', async ({ parentLogin }) => {
  await parentLogin.expectSignUp();
});

Then('гра без акаунта не починається', async ({ page }) => {
  expect(await page.evaluate(() => sessionStorage.getItem('pulsar-demo-v1'))).toBeNull();
});

Then('джерело {string} передається в реєстрацію', async ({ parentLogin }, code: string) => {
  await parentLogin.expectSource(code);
});

When('батьки створюють акаунт {string}', async ({ parentLogin }, email: string) => {
  await parentLogin.signUp(email);
});

Then('кабінет нагадує про обрану гру {string}', async ({ page }, game: string) => {
  await expect(page.getByRole('status').filter({ hasText: game })).toBeVisible();
});
