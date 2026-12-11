import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
import { GAME_PORT, SITE_PORT } from '../../playwright.layout.config';
import { LAYOUT_PAGES } from './pages';
import { SCAN_DEFAULTS, scanLayout, type Violation } from './scan';

/**
 * Every page of LAYOUT_PAGES on every device of playwright.layout.config.ts (docs/testing/ui-layout.md):
 *   1. geometry  — scan.ts: overflow, fields and buttons on one line, overlaps, clipped text, finger targets;
 *   2. access    — axe-core, WCAG 2.2 A/AA (contrast, names, labels, target size);
 *   3. picture   — a full-page screenshot against the owner-approved one (`layout.spec.ts-snapshots/`).
 * Text results go to test-results-layout/json/<page>.<device>.json (what Claude reads); pictures — to the HTML report
 * (what the owner looks at).
 */
const BASE = { site: `http://localhost:${SITE_PORT}`, game: `http://localhost:${GAME_PORT}` };
const OUT = 'test-results-layout/json';

for (const p of LAYOUT_PAGES) {
  test(p.id, async ({ page }, info) => {
    await p.open(page, BASE[p.server]);
    await page.waitForLoadState('networkidle');
    await page.evaluate(() => document.fonts.ready);

    const geometry: Violation[] = await page.evaluate(scanLayout, { ...SCAN_DEFAULTS, comfortableTarget: p.comfortableTarget ?? SCAN_DEFAULTS.comfortableTarget });
    const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
    const access = axe.violations.map((v) => ({
      rule: v.id,
      impact: v.impact,
      help: v.help,
      where: v.nodes.slice(0, 5).map((n) => n.target.join(' ')),
      count: v.nodes.length,
    }));

    const report = { page: p.id, device: info.project.name, viewport: page.viewportSize(), url: page.url(), geometry, access };
    mkdirSync(OUT, { recursive: true });
    writeFileSync(`${OUT}/${p.id}.${info.project.name}.json`, JSON.stringify(report, null, 2));
    await info.attach('layout.json', { body: JSON.stringify(report, null, 2), contentType: 'application/json' });

    const errors = geometry.filter((v) => v.severity === 'error').map((v) => `${v.rule}: ${v.detail} — ${v.where}`);
    const blocking = access.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => `axe ${v.rule} (${v.impact}, ${v.count}): ${v.help}`);

    // The picture last, so a broken layout is reported by its numbers, not only by a diff. The approved pictures
    // are drawn on macOS: Linux draws type differently, so elsewhere only the numbers are checked.
    if (process.platform === 'darwin') {
      await expect
        .soft(page)
        .toHaveScreenshot(`${p.id}.png`, { fullPage: true, animations: 'disabled', mask: [page.locator('canvas, video')], maxDiffPixelRatio: 0.01 });
    }

    expect.soft(errors, 'geometry (scan.ts)').toEqual([]);
    expect.soft(blocking, 'accessibility (axe-core, serious/critical)').toEqual([]);
  });
}
