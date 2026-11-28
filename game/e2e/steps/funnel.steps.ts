import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from '../fixtures';

/** The steps of docs/specs/features/funnel-events.feature (@ui): what the game tells Google Analytics, read off its requests. */
const { Given, When, Then } = createBdd(test);

// On the dev server every page is at the root (`core/app/portal.ts`, 'dev').
Given('відвідувач відкрив реєстрацію батьків', async ({ page }) => {
  await page.goto('/parent-login?signup=1');
});

When('відвідувач відкриває реєстрацію напряму, без utm і без посилання власника', async ({ page }) => {
  await page.goto('/parent-login?signup=1');
});

When('відвідувач відкриває адресу пробної гри з {string}', async ({ page }, query: string) => {
  await page.goto(`/try?${query}`);
});

Given('відвідувач прийшов з {string}', async ({ page }, query: string) => {
  await page.goto(`/try?${query}`);
});

Given('акаунт {string} уже існує', async ({ page, context, parentLogin, events }, email: string) => {
  await page.goto('/parent-login?signup=1');
  await parentLogin.signUp(email);
  await events.settle();
  // Signed out on this device: a later sign-in is to an account that is there.
  await context.clearCookies();
  await page.evaluate(() => {
    localStorage.clear();
    sessionStorage.clear();
  });
  events.sent.length = 0;
});

When('батьки входять як {string}', async ({ page }, email: string) => {
  await page.goto('/parent-login');
  const field = page.getByRole('textbox', { name: /пошт|email/i });
  await field.fill(email);
  await field.press('Enter');
  await expect(page).toHaveURL(/\/parent(\?|$|\/)/);
});

Then('рахується подія {string} з параметром {string} = {string}', async ({ events }, name: string, param: string, value: string) => {
  const event = await events.waitFor(name);
  expect(String(event.params[param])).toBe(value);
});

Then('подія {string} не містить адреси, імені чи id акаунта', async ({ events }, name: string) => {
  const event = await events.waitFor(name);
  expect(JSON.stringify(event.params)).not.toMatch(/@|example\.com/);
  expect(Object.keys(event.params).sort()).toEqual(['lang', 'method', 'portal', 'trial']);
});

Then('подія {string} не рахується', async ({ events }, name: string) => {
  await events.settle();
  expect(events.named(name)).toHaveLength(0);
});

Then('подія {string} не надсилається', async ({ events }, name: string) => {
  await events.settle();
  expect(events.named(name)).toHaveLength(0);
});

Then(
  'перша подія сесії — {string} з джерелом {string}, каналом {string} і кампанією {string}',
  async ({ events }, name: string, source: string, medium: string, campaign: string) => {
    await events.waitFor(name);
    expect(events.sent[0]).toMatchObject({ name, params: { source, medium, campaign } });
  },
);

Then('перша подія сесії — {string} з джерелом {string} і каналом {string}', async ({ events }, name: string, source: string, medium: string) => {
  await events.waitFor(name);
  expect(events.sent[0]).toMatchObject({ name, params: { source, medium } });
});

Then(
  'подія {string} рахується в тій самій сесії, що й джерело {string} з каналом {string}',
  async ({ events }, name: string, source: string, medium: string) => {
    const event = await events.waitFor(name);
    const campaign = events.named('campaign_details')[0];
    expect(campaign).toMatchObject({ params: { source, medium } });
    expect(event.session).toBe(campaign.session);
  },
);
