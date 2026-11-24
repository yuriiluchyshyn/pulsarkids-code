/**
 * The game a visitor chose before there was an account (a game's page on the site, a sheet's QR code, an ad that
 * names a game): kept on this device through the sign-up — Auth0 and back — so the cabinet can offer to open it for
 * the child (`components/parent/WantedGameBanner`). Since 2026-11-24 there is no trial game without an account
 * (`core/app/demo.ts`): this is how «I came for the flags» still ends in the flags.
 *
 * `localStorage` `pulsar-want-game-v1`: `{ game: "<module>:<sub>", at: <ms> }`, forgotten once the game is opened,
 * dismissed, or a week old.
 */
import type { GameRef } from '@pulsar/platform';

const STORAGE_KEY = 'pulsar-want-game-v1';
const KEEP_MS = 7 * 24 * 60 * 60 * 1000;

export function rememberWantedGame(game: GameRef): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ game: `${game.module}:${game.sub}`, at: Date.now() }));
  } catch {
    /* private mode: the cabinet simply offers no game */
  }
}

/** The game chosen before the sign-up, if it is not a week old. */
export function wantedGame(): GameRef | null {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') as { game?: unknown; at?: unknown } | null;
    if (!saved || typeof saved.game !== 'string' || typeof saved.at !== 'number' || Date.now() - saved.at > KEEP_MS) return null;
    const [module, sub] = saved.game.split(':');
    return module && sub ? { module, sub } : null;
  } catch {
    return null;
  }
}

export function forgetWantedGame(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* nothing kept */
  }
}
