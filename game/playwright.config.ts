import { defineConfig, devices } from '@playwright/test';
import { defineBddConfig } from 'playwright-bdd';

/**
 * Browser tests of the business specifications (docs/testing/business-specs-and-code.md): every scenario tagged @ui in
 * docs/specs/features/*.feature — the same files the API's Cucumber runs (@api) — played in a real browser against
 * the game's dev server and the REAL API on a throwaway PostgreSQL (`api/…/support/E2eServer`). Nothing is mocked.
 *
 *   npm run e2e -w @pulsar/game          # from pulsar-kids/
 *
 * The ports are their own (4390 the API, 4391 the game), so a developer's running servers are never touched.
 */
export const API_PORT = 4390;
const GAME_PORT = 4391;

const testDir = defineBddConfig({
  featuresRoot: '../docs/specs/features',
  features: '../docs/specs/features/**/*.feature',
  steps: ['e2e/fixtures.ts', 'e2e/steps/**/*.ts'],
  // A scenario of paying (@stripe) needs Stripe's sandbox — plans live in Stripe alone: it runs only with
  // STRIPE_SANDBOX_KEY (a sk_test_ key), given to the API too.
  // @wip — a scenario written and agreed whose steps are not there yet (docs/specs/README.md): not run.
  tags: process.env.STRIPE_SANDBOX_KEY ? '@ui and not @wip' : '@ui and not @stripe and not @wip',
  outputDir: '.features-gen',
});

export default defineConfig({
  testDir,
  timeout: 30_000,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: `http://localhost:${GAME_PORT}`,
    locale: 'uk-UA',
    trace: 'retain-on-failure',
  },
  // A phone first: the game is mobile-first (CLAUDE.md, «Conventions»).
  projects: [{ name: 'phone', use: { ...devices['Pixel 7'] } }],
  webServer: [
    {
      // The API with its own database: compiled and started by Maven, ready when /api/health answers.
      // From api/: Maven reads its settings (public registries only) from api/.mvn there.
      command: 'mvn -q -Pe2e test-compile exec:java',
      cwd: '../api',
      url: `http://localhost:${API_PORT}/api/health`,
      env: { PORT: String(API_PORT), ...(process.env.STRIPE_SANDBOX_KEY ? { STRIPE_SANDBOX_KEY: process.env.STRIPE_SANDBOX_KEY } : {}) },
      timeout: 240_000,
      reuseExistingServer: !process.env.CI,
      stdout: 'ignore',
    },
    {
      // The game's dev server, its /api passed on to that API.
      command: `npx vite --port ${GAME_PORT} --strictPort`,
      url: `http://localhost:${GAME_PORT}`,
      env: { VITE_API_TARGET: `http://localhost:${API_PORT}`, VITE_AUTH0_DOMAIN: '', VITE_AUTH0_CLIENT_ID: '' },
      timeout: 120_000,
      reuseExistingServer: !process.env.CI,
    },
  ],
});
