import { createBdd } from 'playwright-bdd';
import { test } from '../fixtures';

/** The steps of docs/specs/features/promo-codes.feature that run in the browser (@ui). */
const { Given, When, Then } = createBdd(test);

Given('власник створив у Stripe промокод {string} з нагородою {string}', async ({ owner }, code: string, reward: string) => {
  await owner.makeReward(code, reward);
});

Given('власник створив у Stripe промокод {string} зі знижкою {int}%', async ({ owner }, code: string, percent: number) => {
  await owner.makeDiscount(code, percent);
});

When('батьки відкривають посилання партнера з кодом {string}', async ({ parentLogin }, code: string) => {
  await parentLogin.openWithPromo(code);
});

Then('батьки бачать {string}', async ({ parentLogin }, text: string) => {
  await parentLogin.expectNotice(text);
});
