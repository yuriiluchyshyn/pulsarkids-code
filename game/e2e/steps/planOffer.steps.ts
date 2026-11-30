import { expect, type APIRequestContext, type Page } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from '../fixtures';

/** The steps of docs/specs/features/plan-offer.feature that run in the browser (@ui @stripe): the window of plans that opens by itself. */
const { Given, When, Then, After } = createBdd(test);

const ADMIN = { 'x-admin-key': 'e2e-admin-key' };
const API = 'http://localhost:4390/api';
const TIERS: Record<string, string> = { Безкоштовний: 'free', Максимальний: 'max' };
/** The family of the scenario — one worker plays one scenario at a time. */
let email = '';

const plans = (page: Page) => page.getByRole('dialog', { name: /Плани Pulsar Kids|Зміна плану|Змінити план/ });
const never = (page: Page) => page.getByRole('checkbox', { name: 'Більше не показувати ці пропозиції' });

async function owner(request: APIRequestContext, method: 'PUT' | 'GET' | 'DELETE', path: string, data?: unknown) {
  const res = await request.fetch(`${API}${path}`, { method, headers: ADMIN, data });
  expect(res.ok(), `${method} ${path}: ${await res.text()}`).toBe(true);
  return res.json();
}
const accountId = async (request: APIRequestContext): Promise<number | undefined> =>
  ((await owner(request, 'GET', '/admin/users')).accounts as { id: number; email: string }[]).find((a) => a.email === email)?.id;

/** The paid mode on, the free plan in the window of plans, a family of its own. */
async function family(request: APIRequestContext, plan: string): Promise<void> {
  // Stripe's sandbox answers slowly: the paid mode alone is fifteen seconds.
  test.setTimeout(120_000);
  await owner(request, 'PUT', '/admin/users?part=settings', { paidMode: true });
  await owner(request, 'PUT', '/admin/plans-config', { plans: { free: { onSite: true, onPaywall: true } } });
  email = `offer-${Date.now()}-${Math.floor(Math.random() * 1e6)}@example.com`;
  if (plan !== 'Безкоштовний') {
    const made = await request.post(`${API}/auth/login`, { data: { email, create: true } });
    expect(made.ok()).toBe(true);
    await owner(request, 'PUT', '/admin/users', { parentId: await accountId(request), plan: TIERS[plan], told: true });
  }
}

async function signIn(page: Page, times: number): Promise<void> {
  for (let i = 0; i < times; i += 1) {
    await page.goto('/parent-login?lang=uk');
    await page.evaluate(() => localStorage.removeItem('wonderkids-auth-v1'));
    await page.goto('/parent-login?lang=uk');
    const field = page.getByRole('textbox', { name: /пошт|email/i });
    await field.fill(email);
    await field.press('Enter');
    const create = page.getByRole('button', { name: new RegExp(email.replace(/[.+]/g, '\\$&')) });
    await Promise.race([create.waitFor().then(() => create.click()), page.waitForURL(/\/parent(\?|$|\/)/)]).catch(() => undefined);
    await expect(page).toHaveURL(/\/parent(\?|$|\/)/);
  }
}

After({ tags: '@stripe' }, async ({ request }) => {
  if (!email) return;
  const id = await accountId(request);
  if (id) await owner(request, 'DELETE', `/admin/users?id=${id}`);
  email = '';
});

Given('родина на плані {string}', async ({ request }, plan: string) => family(request, plan));
Given('родина на плані {string} ще не має дитини', async ({ request }, plan: string) => family(request, plan));
Given('вікно планів відкрилося саме', async ({ page, request }) => {
  await family(request, 'Безкоштовний');
  await signIn(page, 2);
  await expect(plans(page)).toBeVisible({ timeout: 20_000 });
});
Given('батьки закрили вікно планів без галочки', async ({ page, request }) => {
  await family(request, 'Безкоштовний');
  await signIn(page, 2);
  await expect(plans(page)).toBeVisible({ timeout: 20_000 });
  await plans(page).getByRole('button', { name: 'Закрити' }).click();
  await expect(plans(page)).toHaveCount(0);
});

When(/^батьки входять у кабінет (\d+) раз$/, async ({ page }, times: string) => signIn(page, Number(times)));
When('батьки входять вдруге', async ({ page }) => signIn(page, 2));
When('входять знову', async ({ page }) => signIn(page, 1));
When('батьки перезавантажують кабінет', async ({ page }) => void (await page.reload()));
When(/^батьки закривають його (хрестиком|клавішею Escape) (без галочки|з галочкою)$/, async ({ page }, how: string, tick: string) => {
  if (tick === 'з галочкою') {
    const saved = page.waitForResponse((res) => res.url().includes('/state/prefs') && res.ok());
    await never(page).check();
    await (how === 'хрестиком' ? plans(page).getByRole('button', { name: 'Закрити' }).click() : page.keyboard.press('Escape'));
    await saved;
  } else if (how === 'хрестиком') await plans(page).getByRole('button', { name: 'Закрити' }).click();
  else await page.keyboard.press('Escape');
  await expect(plans(page)).toHaveCount(0);
});

Then('вікно планів саме відкривається', async ({ page }) => {
  await expect(plans(page)).toBeVisible({ timeout: 20_000 });
  // The free plan is marked as the family's own; Family is chosen, and the one button goes on with it.
  await expect(plans(page).getByText('Ваш поточний план')).toBeVisible();
  await expect(plans(page).getByRole('radio', { name: 'Сімейний' })).toBeChecked();
  await expect(plans(page).getByRole('button', { name: /^Продовжити з планом/ })).toHaveCount(1);
  await expect(never(page)).not.toBeChecked();
});
Then('вікно планів саме не відкривається', async ({ page }) => {
  // The account's plan is known by now; the window would open right after it.
  await page.waitForResponse((res) => res.url().includes('/billing/plans'), { timeout: 10_000 }).catch(() => undefined);
  await page.waitForTimeout(2_000);
  await expect(plans(page)).toHaveCount(0);
});
Then('спершу відкривається вікно планів', async ({ page }) => {
  await expect(plans(page)).toBeVisible({ timeout: 20_000 });
  await expect(page.getByText('Створімо профіль дитини')).toHaveCount(0);
});
Then('після його закриття — майстер першої дитини', async ({ page }) => {
  await plans(page).getByRole('button', { name: 'Закрити' }).click();
  await expect(page.getByText('Створімо профіль дитини').first()).toBeVisible();
});
