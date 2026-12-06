/**
 * The evening letter's link (`/parent?openPaywall=1&games=a,b`; with no games — just the plans): the closed games it told of, kept past the sign-in
 * (`sessionStorage`) until `PaywallGate` opens the plans. Read once, before the router rewrites the address.
 */
const KEY = 'pulsar-closed-games-v1';
const GAME = /^[a-z]+:[a-z_]+$/;

export function keepGames(search: string): void {
  const params = new URLSearchParams(search);
  if (params.get('openPaywall') !== '1') return;
  const games = (params.get('games') ?? '').split(',').filter((id) => GAME.test(id));
  try {
    // No games named (the demo badge's «Відкрити всі ігри» from the hub): the plans all the same.
    sessionStorage.setItem(KEY, games.join(','));
  } catch {
    // Storage is off: the plans are one tap away in the cabinet.
  }
}

export function pendingGames(): string[] | null {
  try {
    const kept = sessionStorage.getItem(KEY);
    return kept === null ? null : kept.split(',').filter(Boolean);
  } catch {
    return null;
  }
}

export function dropGames(): void {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    // Nothing was kept.
  }
}
