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
  await page.getByRole('switch', { name: /Динозаври: Безкоштовний/ }).click();
});

Then('панель збереження каже про одну зміну', async ({ page }) => {
  await expect(page.getByRole('region', { name: 'Незбережені зміни' })).toContainText('Змінено: 1');
});

When(/^власник (?:вимикає|вмикає) доступність гри "(.+)"$/, async ({ page }, game: string) => {
  await page.getByRole('tab', { name: /Ігри в планах/ }).click();
  await page.getByRole('searchbox', { name: 'Назва гри' }).fill(game);
  await page.getByRole('switch', { name: `Доступність: ${game}` }).click();
});

Then(/^плани для гри "(.+)" (активні|неактивні)$/, async ({ page }, game: string, state: string) => {
  const plan = page.getByRole('switch', { name: `${game}: Безкоштовний` });
  if (state === 'активні') await expect(plan).toBeEnabled();
  else await expect(plan).toBeDisabled();
});

When(/^власник лишає гру "(.+)" лише в Польщі$/, async ({ page }, game: string) => {
  await page.getByRole('tab', { name: /Ігри в планах/ }).click();
  await page.getByRole('searchbox', { name: 'Назва гри' }).fill(game);
  await page.getByRole('button', { name: `Країни: ${game}` }).click();
  await page.getByLabel(`Де видно: ${game}`).selectOption('only');
  await page.getByRole('checkbox', { name: /Польща/ }).check();
  await page.getByRole('button', { name: 'Готово' }).click();
});

Then(/^у стовпці країн гри "(.+)" написано "(.+)"$/, async ({ page }, game: string, text: string) => {
  await expect(page.getByRole('button', { name: `Країни: ${game} — ${text}` })).toBeVisible();
});
