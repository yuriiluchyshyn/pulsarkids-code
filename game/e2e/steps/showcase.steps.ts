import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from '../fixtures';

/** The steps of docs/specs/features/showcase-offers.feature that run in the browser (@ui): the owner's three storefronts. */
const { When, Then } = createBdd(test);

/** The audiences as the specification names them. */
const AUDIENCES = ['Головна сторінка (сайт)', 'Акаунт без плану або «Базовий»', 'Акаунт з платним планом'];

When(/^власник відкриває «(.+)»$/, async ({ adminShowcase }, path: string) => {
  await adminShowcase.open(path);
});

Then(/^у звичайній вітрині й у кожній акції є розділи «(.+)», «(.+)» і «(.+)»$/, async ({ adminShowcase }, site: string, newcomers: string, members: string) => {
  const titles = [site, newcomers, members];
  expect(titles).toEqual(AUDIENCES);
  await adminShowcase.addCampaign();
  const counts: number[] = [];
  for (const title of titles) {
    await expect(adminShowcase.base().getByRole('tab', { name: new RegExp(title.replace(/[()]/g, '\\$&')) })).toHaveCount(1);
    counts.push(await adminShowcase.tabs(title).count());
  }
  // The usual storefront and at least the campaign just added — and as many of each audience as of the others.
  expect(counts[0]).toBeGreaterThanOrEqual(2);
  expect(new Set(counts).size, `one section of each audience per storefront: ${counts}`).toBe(1);
});

Then(/^в кожному розділі — оформлення, стрічка й для місяця та року «(.+)»$/, async ({ adminShowcase }, said: string) => {
  const choices = said.split(' / ');
  for (const title of AUDIENCES) {
    const sections = await adminShowcase.sections(title);
    expect(await sections.count()).toBe(await adminShowcase.tabs(title).count());
    for (let i = 0; i < (await sections.count()); i++) {
      const section = sections.nth(i);
      await expect(section.getByRole('combobox', { name: /Шаблон оформлення/ })).toBeVisible();
      await expect(section.getByRole('checkbox', { name: /Промо-стрічка/ })).toBeVisible();
      for (const period of ['місяць', 'рік']) {
        const row = section.getByRole('radiogroup', { name: new RegExp(`Family — ${period}`, 'i') });
        for (const choice of choices) await expect(row.getByRole('radio', { name: new RegExp(`^${choice}`) })).toHaveCount(1);
        await expect(row.getByRole('radio')).toHaveCount(choices.length);
      }
    }
  }
});
