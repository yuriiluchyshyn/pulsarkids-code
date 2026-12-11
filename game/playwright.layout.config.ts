import { defineConfig, devices } from '@playwright/test';

/**
 * The layout check: the parents' and visitors' pages on phones, a tablet and desktops, in three engines
 * (docs/testing/ui-layout.md, skill qa-ui-layout). Separate from the business scenarios (playwright.config.ts),
 * which play on one phone.
 *
 *   npm run e2e:layout -w @pulsar/game                        # every device
 *   npm run e2e:layout -w @pulsar/game -- --project=iphone-se  # one device
 *   npm run e2e:layout -w @pulsar/game -- -g site-home          # one page
 *
 * The real API on a throwaway PostgreSQL (4393), the game's (4394) and the site's (4392) dev servers — on their own ports.
 */
// Their own ports, apart from the business scenarios' (4390, 4391): scripts/test.sh runs both side by side, each
// against its own throwaway API.
export const API_PORT = Number(process.env.LAYOUT_API_PORT ?? 4393);
export const GAME_PORT = 4394;
export const SITE_PORT = 4392;

export default defineConfig({
  testDir: 'e2e/layout',
  testMatch: '*.spec.ts',
  // Apart from the business scenarios' test-results/: Playwright empties its output folder when it starts, and
  // scripts/test.sh runs both side by side.
  outputDir: 'test-results-layout/run',
  timeout: 60_000,
  fullyParallel: true,
  retries: 0,
  reporter: [['list'], ['html', { open: 'never', outputFolder: 'playwright-report/layout' }]],
  // A missing approved picture is written, not failed: a new page's first picture waits for the owner's look
  // (skill qa-ui-layout, «Еталонні знімки»).
  updateSnapshots: 'missing',
  snapshotPathTemplate: '{testDir}/snapshots/{projectName}/{arg}{ext}',
  use: {
    locale: 'uk-UA',
    reducedMotion: 'reduce',
    trace: 'retain-on-failure',
  },
  expect: { toHaveScreenshot: { animations: 'disabled', caret: 'hide', scale: 'css' } },
  // Why these: the narrowest phone still sold (375), the common iPhone and Android, the narrowest Android (360),
  // a tablet, and desktops in all three engines. iPhone and iPad = WebKit, as every browser on iOS is.
  projects: [
    { name: 'iphone-se', use: { ...devices['iPhone SE (3rd gen)'] } },
    { name: 'iphone-15', use: { ...devices['iPhone 15'] } },
    { name: 'galaxy-s8', use: { ...devices['Galaxy S8'] } },
    { name: 'pixel-7', use: { ...devices['Pixel 7'] } },
    { name: 'ipad-mini', use: { ...devices['iPad Mini'] } },
    { name: 'desktop-chrome', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    { name: 'desktop-safari', use: { ...devices['Desktop Safari'], viewport: { width: 1440, height: 900 } } },
    { name: 'desktop-firefox', use: { ...devices['Desktop Firefox'], viewport: { width: 1280, height: 800 } } },
  ],
  webServer: [
    {
      command: 'mvn -q -Pe2e test-compile exec:java',
      cwd: '../api',
      url: `http://localhost:${API_PORT}/api/health`,
      env: { PORT: String(API_PORT) },
      timeout: 240_000,
      reuseExistingServer: !process.env.CI,
      stdout: 'ignore',
    },
    {
      command: `npx vite --port ${GAME_PORT} --strictPort`,
      url: `http://localhost:${GAME_PORT}`,
      env: { VITE_API_TARGET: `http://localhost:${API_PORT}`, VITE_AUTH0_DOMAIN: '', VITE_AUTH0_CLIENT_ID: '' },
      timeout: 120_000,
      reuseExistingServer: !process.env.CI,
    },
    {
      command: `npx vite --port ${SITE_PORT} --strictPort`,
      cwd: '../website',
      url: `http://localhost:${SITE_PORT}/uk/`,
      env: {
        VITE_SITE_URL: `http://localhost:${SITE_PORT}`,
        VITE_PLAY_URL: `http://localhost:${GAME_PORT}`,
        VITE_PARENTS_URL: `http://localhost:${GAME_PORT}`,
        VITE_API_URL: `http://localhost:${API_PORT}`,
      },
      timeout: 120_000,
      reuseExistingServer: !process.env.CI,
    },
  ],
});
