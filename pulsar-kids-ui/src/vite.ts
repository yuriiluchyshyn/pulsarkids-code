import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Plugin } from 'vite';

/** The brand's files and the type each is served with. */
const ASSETS: Record<string, string> = {
  'favicon.svg': 'image/svg+xml',
  'apple-touch-icon.png': 'image/png',
  // What a phone puts on its home screen when the page is added there (the web manifest).
  'icon-192.png': 'image/png',
  'icon-512.png': 'image/png',
  'icon-maskable-512.png': 'image/png',
  // The parents' cabinet has an icon of its own (a sea-green sky, a heart), so the two apps are told apart on a home screen.
  'parents-favicon.svg': 'image/svg+xml',
  'parents-apple-touch-icon.png': 'image/png',
  'parents-icon-192.png': 'image/png',
  'parents-icon-512.png': 'image/png',
  'parents-icon-maskable-512.png': 'image/png',
};

const read = (name: string): Buffer => readFileSync(new URL(`../assets/${name}`, import.meta.url));

/**
 * Puts the brand's icons at the root of a deployment (`/favicon.svg`,
 * `/apple-touch-icon.png`, the manifest's `/icon-*.png`): served by the dev server, emitted by the build.
 * The site and the game each deploy on their own, so each needs the files —
 * and they are kept once, here.
 */
export function brandAssets(): Plugin {
  return {
    name: 'pulsar-brand-assets',

    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const name = (req.url ?? '').split('?')[0].slice(1);
        if (!(name in ASSETS)) return next();
        res.setHeader('Content-Type', ASSETS[name]);
        res.end(read(name));
      });
    },

    generateBundle() {
      for (const name of Object.keys(ASSETS)) this.emitFile({ type: 'asset', fileName: name, source: read(name) });
    },
  };
}

/**
 * The version of the front end being built (its package.json, raised by scripts/version.mjs on a release —
 * docs/architecture/versions.md) and when it was built, which is in the deploy itself: `__PULSAR_VERSION__` and
 * `__PULSAR_BUILT__` in the code, `<html data-version data-built>` on every page and `version.json` beside them, so a
 * deploy can read what is live. The API's own (`data-api-*`) are written at run time (`@pulsar/platform/browser`).
 */
export function versionStamp(root: string): Plugin {
  const { name, version } = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')) as { name: string; version: string };
  const builtAt = new Date().toISOString().replace(/\.\d{3}Z$/, 'Z');
  return {
    name: 'pulsar-version',
    config: () => ({ define: { __PULSAR_VERSION__: JSON.stringify(version), __PULSAR_BUILT__: JSON.stringify(builtAt) } }),
    transformIndexHtml: (html) => html.replace(/<html\b/, `<html data-version="${version}" data-built="${builtAt}"`),
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'version.json', source: `${JSON.stringify({ name, version, builtAt })}\n` });
    },
  };
}
