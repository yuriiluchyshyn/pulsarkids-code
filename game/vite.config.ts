import { brandAssets, versionStamp } from '@pulsar/ui/vite';
import { DEV_PORT, GAME_BASE, publicUrls } from '@pulsar/platform';
import react from '@vitejs/plugin-react';
import { createRequire } from 'node:module';
import { dirname } from 'node:path';
import { fileURLToPath, URL } from 'node:url';
import { defineConfig, loadEnv } from 'vite';
import { seo } from './seo-plugin';

const root = fileURLToPath(new URL('.', import.meta.url));

// https://vitejs.dev/config/
export default defineConfig(({ command, mode }) => {
  const env = loadEnv(mode, root, 'VITE_');
  const urls = publicUrls(env.VITE_SITE_URL, { play: env.VITE_PLAY_URL, parents: env.VITE_PARENTS_URL, api: env.VITE_API_URL });
  const { api } = urls;
  // The API is a service of its own (`../api`) on `api.` — the portals' paths have no `/api`: a build for a
  // domain (`VITE_SITE_URL`, given by `scripts/aws/deploy.sh` and CI) calls it there unless told another address;
  // the dev server passes its own `/api` on (below).
  if (command === 'build' && env.VITE_SITE_URL) process.env.VITE_API_URL ??= api;

  return {
    // A built game is served from the site's domain under /app/ (its portals are /play and /parents —
    // `@pulsar/platform`); the dev server keeps everything at its root.
    base: command === 'build' ? GAME_BASE : '/',
    // A font is a file of its own, never text inside the stylesheet: a browser then fetches only the subsets a screen uses.
    build: { assetsInlineLimit: (file: string) => (/\.woff2?$/.test(file) ? false : undefined) },
    plugins: [react(), brandAssets(), versionStamp(root), seo(urls)],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
        // The letters' templates (the dependency @pulsar/mail-templates): the admin's preview bundles their examples (`pages/admin/mailMocks.ts`).
        '@mail-templates': dirname(createRequire(import.meta.url).resolve('@pulsar/mail-templates/templates.json')),
      },
    },
    server: {
      // Avoid the commonly-occupied 5173; bind to LAN for phone/tablet testing.
      port: DEV_PORT.game,
      host: true,
      // /api is the Java backend (`../api`, started by `scripts/dev.sh`) on
      // its own port. Set VITE_API_TARGET to ask another one instead (e.g. the
      // deployed API: VITE_API_TARGET=https://api.pulsarkids.com).
      proxy: { '/api': { target: process.env.VITE_API_TARGET ?? `http://localhost:${DEV_PORT.api}`, changeOrigin: Boolean(process.env.VITE_API_TARGET), xfwd: true } },
    },
    preview: {
      port: DEV_PORT.game,
      host: true,
    },
  };
});
