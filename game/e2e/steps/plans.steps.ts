import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from '../fixtures';

/** The steps of docs/specs/features/plans-configurator.feature that run in the browser (@ui). */
const { When, Then } = createBdd(test);

When('власник відкриває конфігуратор планів на телефоні', async ({ adminShowcase, page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await adminShowcase.signIn('/admin/settings/plans');
  await expect(page.getByRole('heading', { level: 1, name: /Плани/ })).toBeVisible();
});

Then('сторінка не прокручується вбік', async ({ page }) => {
  for (const tab of ['Плани й фічі', 'Ігри в планах', 'Вітрина й акції']) {
    await page.getByRole('tab', { name: new RegExp(tab) }).click();
    const wider = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(wider, `${tab}: wider than the phone`).toBeLessThanOrEqual(0);
  }
});

Then('панелі збереження немає', async ({ page }) => {
  await expect(page.getByRole('region', { name: 'Незбережені зміни' })).toHaveCount(0);
});

When('власник закриває одну гру', async ({ page }) => {
  await page.getByRole('tab', { name: /Ігри в планах/ }).click();
  await page.getByRole('searchbox', { name: 'Назва гри' }).fill('Динозаври');
  await page.getByRole('switch', { name: /Динозаври/ }).first().click();
});

Then('панель збереження каже про одну зміну', async ({ page }) => {
  await expect(page.getByRole('region', { name: 'Незбережені зміни' })).toContainText('Змінено: 1');
});
