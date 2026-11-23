import { defineConfig, devices } from '@playwright/test';
import { defineBddConfig } from 'playwright-bdd';

/**
 * Browser tests of the business specifications (docs/architecture/testing.md): every scenario tagged @ui in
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
  tags: '@ui',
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
  // A phone first: the game is mobile-first (CLAUDE.md, «Platforms»).
  projects: [{ name: 'phone', use: { ...devices['Pixel 7'] } }],
  webServer: [
    {
      // The API with its own database: compiled and started by Maven, ready when /api/health answers.
      // From api/: Maven reads its settings (public registries only) from api/.mvn there.
      command: 'mvn -q -Pe2e test-compile exec:java',
      cwd: '../api',
      url: `http://localhost:${API_PORT}/api/health`,
      env: { PORT: String(API_PORT) },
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
