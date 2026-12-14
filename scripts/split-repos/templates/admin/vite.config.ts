import { brandAssets, scopedAtAlias, sharedCore, versionStamp } from '@pulsar/ui/vite';
import { DEV_PORT, GAME_BASE, publicUrls } from '@pulsar/ui/platform';
import react from '@vitejs/plugin-react';
import { realpathSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath, URL } from 'node:url';
import { defineConfig, loadEnv } from 'vite';
import { seo } from './seo-plugin';

const root = fileURLToPath(new URL('.', import.meta.url));
// The game (a dependency): its games are registered here too — the admin lists and configures them.
const game = dirname(realpathSync(createRequire(import.meta.url).resolve('@pulsar/game/package.json')));

// https://vitejs.dev/config/
export default defineConfig(({ command, mode }) => {
  const env = loadEnv(mode, root, 'VITE_');
  const urls = publicUrls(env.VITE_SITE_URL, { play: env.VITE_PLAY_URL, parents: env.VITE_PARENTS_URL, api: env.VITE_API_URL });
  // The API (pulsar-kids-parent/api) answers on `api.`: a build for a domain calls it there; the dev server passes `/api` on (below).
  if (command === 'build' && env.VITE_SITE_URL) process.env.VITE_API_URL ??= urls.api;

  return {
    // The admin has a host of its own (`admin.pulsarkids.com`): its files at the root.
    base: '/',
    // The game's pictures the admin shows are the game's own files on the site's domain (`gameFile`).
    define: {
      'import.meta.env.VITE_GAME_FILES': JSON.stringify(command === 'build' ? `${urls.site}${GAME_BASE}` : `http://localhost:${DEV_PORT.game}/`),
    },
    build: { assetsInlineLimit: (file: string) => (/\.woff2?$/.test(file) ? false : undefined) },
    plugins: [
      react(),
      scopedAtAlias({ [root]: join(root, 'src'), [game]: join(game, 'src') }),
      sharedCore(),
      brandAssets(),
      versionStamp(root),
      seo(urls),
    ],
    // `@/…` is resolved by scopedAtAlias: the admin's own src/, or the game's for the game's files.
    // The letters' templates of this repository (mail-templates/): the preview bundles their examples (`pages/admin/mailMocks.ts`).
    resolve: { alias: { '@mail-templates': fileURLToPath(new URL('../mail-templates/email-templates', import.meta.url)) } },
    server: {
      port: DEV_PORT.admin,
      host: true,
      fs: { allow: [root, game, fileURLToPath(new URL('../mail-templates', import.meta.url))] },
      proxy: { '/api': { target: process.env.VITE_API_TARGET ?? `http://localhost:${DEV_PORT.api}`, changeOrigin: Boolean(process.env.VITE_API_TARGET), xfwd: true } },
    },
    preview: { port: DEV_PORT.admin, host: true },
  };
});
