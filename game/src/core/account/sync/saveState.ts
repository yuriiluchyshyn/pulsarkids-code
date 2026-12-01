import { ApiError, api, type SaveScope } from '@/core/account/api/client';
import { gameTabId, seatTaken, useGameSeat } from '@/core/account/sync/gameSeat';
import { getPortal } from '@/core/app/portal';
import { selectPersistable, useGameStore, withPinsKept, type PersistableState } from '@/core/child/store/useGameStore';

/**
 * The one way this tab writes the account's save (docs/specs/features/one-game-session.feature).
 *
 *  - The child's portal saves the play of the active child only (`scope: game`), and only while this tab holds
 *    that child's game (`gameSeat.ts`). Taken by another tab, it saves nothing more.
 *  - The cabinet saves the family (`scope: cabinet`): profiles, settings, goals, the children listed — never a
 *    child's play, but the steps the parents moved themselves (`steps`). It names the version it loaded; when
 *    another cabinet saved since, the server refuses (409 `state_conflict`), and the cabinet loads what the server
 *    has and says so — the parent makes the change once more.
 *
 * Nothing is sent when nothing changed since the copy last loaded or saved (`base`).
 *
 * Before 26.11.2026 every save replaced everything, and a cabinet tab opened before the child played put the
 * child's progress back to what it was when the tab opened.
 */
let base: PersistableState | null = null;
let version: number | null = null;
let queue: Promise<unknown> = Promise.resolve();

/** What the server has now, as loaded (`useRemoteSync`) — the store already hydrated from it. */
export function adoptLoaded(state: PersistableState, at: number | null | undefined): void {
  base = state;
  version = typeof at === 'number' ? at : null;
}

/** Signed out: nothing of the account stays. */
export function forgetSaved(): void {
  base = null;
  version = null;
}

/** The parents' cabinet (on a developer's machine, where both portals share one origin: its `/parent` pages). */
function inCabinet(): boolean {
  const portal = getPortal();
  return portal === 'parent' || (portal === 'dev' && window.location.pathname.startsWith('/parent'));
}

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/** The steps the parents moved since `base`: `{ childId: { "module:sub": step } }` (children already saved only). */
function movedSteps(local: PersistableState): Record<string, Record<string, number>> {
  const moved: Record<string, Record<string, number>> = {};
  for (const child of local.children) {
    const before = base?.children.find((c) => c.id === child.id);
    if (!before) continue;
    for (const [key, step] of Object.entries(child.progress)) {
      if (before.progress[key] !== step) (moved[child.id] ??= {})[key] = step;
    }
  }
  return moved;
}

/** Another cabinet saved first: show what the server has, so the parent edits that. */
async function reload(token: string): Promise<void> {
  const fresh = await api.getState<PersistableState>(token);
  useGameStore.getState().hydrate(fresh.state ?? {});
  adoptLoaded(selectPersistable(useGameStore.getState()), fresh.version);
}

async function send(token: string, keepalive: boolean): Promise<PersistableState> {
  const local = selectPersistable(useGameStore.getState());
  if (base && same(local, base)) return local;
  let how: SaveScope;
  if (inCabinet()) {
    how = { scope: 'cabinet', steps: movedSteps(local), ...(version === null ? {} : { version }) };
  } else {
    const childId = local.activeChildId;
    const seat = useGameSeat.getState();
    // No child playing, or the game is another tab's: nothing of the play is this tab's to save.
    if (!childId || seat.status === 'busy' || seat.status === 'taken') return local;
    how = { scope: 'game', childId, sessionId: gameTabId() };
  }
  try {
    const saved = await api.putState(token, local, how, keepalive);
    base = withPinsKept(local);
    useGameStore.getState().pinsSaved(local);
    if (how.scope === 'cabinet' && typeof saved.version === 'number') version = saved.version;
    return base;
  } catch (err) {
    if (err instanceof ApiError && err.code === 'game_busy') seatTaken();
    if (err instanceof ApiError && err.code === 'state_conflict' && !keepalive) await reload(token).catch(() => undefined);
    throw err;
  }
}

/**
 * Save the store now. Saves of this tab go one after another (each needs the version the one before it got); a
 * save on the way out of the page (`keepalive`) does not wait in that line. Answers what is on the server
 * afterwards; a refusal (another cabinet saved first, no room for a child in the plan, …) is thrown as it came.
 */
export function saveState(token: string, { keepalive = false }: { keepalive?: boolean } = {}): Promise<PersistableState> {
  if (keepalive) return send(token, true);
  const next = queue.then(() => send(token, false));
  queue = next.catch(() => undefined);
  return next;
}
