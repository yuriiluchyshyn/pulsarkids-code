import { brandAssets, scopedAtAlias, sharedCore, versionStamp } from '@pulsar/ui/vite';
import { CABINET_BASE, DEV_PORT, GAME_BASE, publicUrls } from '@pulsar/ui/platform';
import react from '@vitejs/plugin-react';
import { realpathSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath, URL } from 'node:url';
import { defineConfig, loadEnv } from 'vite';
import { seo } from './seo-plugin';

const root = fileURLToPath(new URL('.', import.meta.url));
// The game (a dependency): its games are registered here too, so the child's progress is read by the same rules.
const game = dirname(realpathSync(createRequire(import.meta.url).resolve('@pulsar/game/package.json')));

// https://vitejs.dev/config/
export default defineConfig(({ command, mode }) => {
  const env = loadEnv(mode, root, 'VITE_');
  const urls = publicUrls(env.VITE_SITE_URL, { play: env.VITE_PLAY_URL, parents: env.VITE_PARENTS_URL, api: env.VITE_API_URL });
  // The API (`../api`) answers on `api.`: a build for a domain calls it there; the dev server passes `/api` on (below).
  if (command === 'build' && env.VITE_SITE_URL) process.env.VITE_API_URL ??= urls.api;

  return {
    // A built cabinet is served from the site's domain under /cabinet/ (its pages are /parents/…); the dev server
    // keeps everything at its root.
    base: command === 'build' ? CABINET_BASE : '/',
    // The game's pictures the cabinet shows (avatars, games) are the game's own files (`gameFile`).
    define: {
      'import.meta.env.VITE_GAME_FILES': JSON.stringify(command === 'build' ? GAME_BASE : `http://localhost:${DEV_PORT.game}/`),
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
    // `@/…` is resolved by scopedAtAlias: the cabinet's own src/, or the game's for the game's files.
    server: {
      port: DEV_PORT.parents,
      host: true,
      fs: { allow: [root, game] },
      proxy: { '/api': { target: process.env.VITE_API_TARGET ?? `http://localhost:${DEV_PORT.api}`, changeOrigin: Boolean(process.env.VITE_API_TARGET), xfwd: true } },
    },
    preview: { port: DEV_PORT.parents, host: true },
  };
});
