import { create } from 'zustand';
import { api, type QuickAccessTarget, type QuickChoice } from '@/core/account/api/client';
import { useAuthStore } from '@/core/account/auth/useAuthStore';
import { useGameStore } from '@/core/child/store/useGameStore';
import { deviceId, QUICK_STORAGE_KEY } from './device';
import { perf } from './platform';

/**
 * Quick access: an icon on the phone's home screen (or a shortcut on a
 * computer) that opens the game — or the parents' cabinet — in one tap, so a
 * family never has to look for the address again. Each portal is a web app of
 * its own (`site.webmanifest` for `play.`, `parents.webmanifest` for
 * `parents.`, chosen in `index.html`), with an icon and a name of its own.
 *
 * A page cannot pin itself anywhere: a browser only lets it ASK. Chrome, Edge
 * and Samsung Internet (Android and computers) hand over an install prompt
 * (`beforeinstallprompt`) that shows their own «Add to home screen» dialog;
 * Safari and Chrome on an iPhone, and every other browser, get the steps to do
 * it by hand. Nor can a page put itself among the tiles of Chrome's new tab —
 * the steps say how.
 *
 * **Per device, per child.** A child plays on several devices, and an icon
 * added on one is not on the others: what was answered is kept for this device
 * (`device.ts`) and this child — on the device and, once someone is signed in,
 * on the server (`/api/quick-access`, a row per device), so a device that lost
 * its storage still knows, and every other device is still asked.
 *
 * When it is offered by itself: once a session (time with no gap of
 * `SESSION_GAP_MS`) has lasted `DUE_AFTER_MS`, and only at a quiet moment — the
 * child's after a level is over or back on the hub, never during a level. Then:
 *
 * - **«Add»** (or its steps followed to «Done»): never offered by itself again
 *   on this device;
 * - **«Не показувати більше»** ticked, whatever closes the sheet: the same;
 * - **«Not now», ✕ or a tap beside it**: not again in this session — in the
 *   next one it is offered once more, until one of the above.
 *
 * The cabinet can ask for it at any time (`askQuickAccess`), answered or not.
 */
export type QuickAudience = 'kid' | 'parent';

/** How this browser adds a page: its own dialog, or the steps of one of these. */
export type QuickWay = 'prompt' | 'ios' | 'iosChrome' | 'android' | 'webview' | 'desktop';

/** How long a session has to have lasted before quick access is offered by itself. */
const DUE_AFTER_MS = 5 * 60_000;
/**
 * A gap this long between two signs of life starts a new session. It has to
 * outlast the child's rest between two tanks of play time (45 minutes by
 * default): a shorter gap made every tank a session of its own, too short to
 * ever reach `DUE_AFTER_MS` before the rest began.
 */
const SESSION_GAP_MS = 3 * 60 * 60_000;

interface Memory {
  /** Answered once, and then it is never offered by itself again on this device. */
  choice?: QuickChoice;
  /** When this session began, and when it was last seen alive. */
  since?: number;
  seen?: number;
  /** When it was last put away without an answer. */
  closedAt?: number;
}

/** Whose quick access it is now: the cabinet, or the game of the child playing (none before a child signs in). */
function targetOf(audience: QuickAudience): Omit<QuickAccessTarget, 'device'> {
  if (audience === 'parent') return { audience };
  const childId = useAuthStore.getState().childId ?? useGameStore.getState().activeChildId ?? undefined;
  return { audience, childId };
}

/** The key of the memory on this device: the cabinet's, or one child's game. */
function keyOf(audience: QuickAudience): string {
  const { childId } = targetOf(audience);
  return audience === 'kid' ? `kid:${childId ?? ''}` : audience;
}

function load(): Record<string, Memory> {
  try {
    return (JSON.parse(localStorage.getItem(QUICK_STORAGE_KEY) ?? 'null') as Record<string, Memory> | null) ?? {};
  } catch {
    return {};
  }
}

function update(audience: QuickAudience, patch: (memory: Memory) => Memory): Memory {
  const saved = load();
  const key = keyOf(audience);
  const next = patch(saved[key] ?? {});
  try {
    localStorage.setItem(QUICK_STORAGE_KEY, JSON.stringify({ ...saved, [key]: next }));
  } catch {
    /* private mode: offered again next time */
  }
  return next;
}

/** A sign of life: keeps the session going, or starts a new one after a long gap. */
export function touchQuickSession(audience: QuickAudience, now = Date.now()): Memory {
  return update(audience, (m) => (m.seen && now - m.seen < SESSION_GAP_MS ? { ...m, seen: now } : { ...m, since: now, seen: now }));
}

/** The page is already opened from a home screen (or as an installed app). */
export function openedAsApp(): boolean {
  if (typeof window === 'undefined') return false;
  const nav = navigator as Navigator & { standalone?: boolean };
  return nav.standalone === true || ['standalone', 'fullscreen', 'minimal-ui'].some((mode) => window.matchMedia(`(display-mode: ${mode})`).matches);
}

/** May quick access be offered by itself now. */
export function quickAccessDue(audience: QuickAudience, now = Date.now()): boolean {
  if (openedAsApp()) return false;
  const m = touchQuickSession(audience, now);
  if (m.choice || m.since === undefined) return false;
  if (m.closedAt !== undefined && m.closedAt >= m.since) return false;
  return now - m.since >= DUE_AFTER_MS;
}

/** Tells the server what this device answered — when someone is signed in to tell it as. */
function report(audience: QuickAudience, choice: QuickChoice): void {
  const { token } = useAuthStore.getState();
  const target = targetOf(audience);
  if (!token || (audience === 'kid' && !target.childId)) return;
  api.setQuickAccess(token, { ...target, device: deviceId() }, choice).catch(() => {
    /* offline: the device remembers, and `syncQuickAccess` tells the server later */
  });
}

/** «Add», or «Не показувати більше»: never offered by itself again on this device. */
export function chooseQuickAccess(audience: QuickAudience, choice: QuickChoice): void {
  update(audience, (m) => ({ ...m, choice }));
  report(audience, choice);
}

/** Put away without an answer: offered again in the next session. */
export function closeQuickAccess(audience: QuickAudience): void {
  update(audience, (m) => ({ ...m, closedAt: Date.now() }));
}

/**
 * Brings the device and the server to the same answer: the server's is taken
 * when the device has none (its storage was cleared), the device's is told to
 * the server when the server has none (it was answered offline, or before
 * anyone signed in).
 */
export async function syncQuickAccess(audience: QuickAudience): Promise<void> {
  const { token } = useAuthStore.getState();
  const target = targetOf(audience);
  if (!token || (audience === 'kid' && !target.childId)) return;
  try {
    const { choice } = await api.quickAccess(token, { ...target, device: deviceId() });
    const local = update(audience, (m) => (choice && !m.choice ? { ...m, choice } : m)).choice;
    if (local && !choice) report(audience, local);
  } catch {
    /* offline: next time */
  }
}

/** Chrome's install prompt — not in the DOM's types. */
interface InstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

interface QuickState {
  /** The browser's own «Add to home screen», kept until it is used. */
  install: InstallPromptEvent | null;
  /** Whose quick access is on the screen now. */
  asked: QuickAudience | null;
}

export const useQuickAccess = create<QuickState>(() => ({ install: null, asked: null }));

/** Opens the sheet now — the cabinet's buttons, or a link that asks for it. */
export function askQuickAccess(audience: QuickAudience): void {
  useQuickAccess.setState({ asked: audience });
}

/** Opens the sheet if it is due — at a quiet moment the caller has chosen. */
export function offerQuickAccess(audience: QuickAudience): void {
  if (useQuickAccess.getState().asked === null && quickAccessDue(audience)) askQuickAccess(audience);
}

export function dismissQuickAccess(): void {
  useQuickAccess.setState({ asked: null });
}

export function quickWay(install: InstallPromptEvent | null): QuickWay {
  if (install) return 'prompt';
  if (perf.browser === 'webview') return 'webview';
  // Every browser on an iPhone adds to the home screen through its Share button —
  // Safari's is at the bottom (or behind •••), Chrome's, Edge's and Firefox's beside the address.
  if (perf.os === 'ios') return perf.browser === 'safari' ? 'ios' : 'iosChrome';
  if (perf.os === 'android') return 'android';
  return 'desktop';
}

/** Shows the browser's own dialog; true — the page was added. */
export async function promptInstall(): Promise<boolean> {
  const { install } = useQuickAccess.getState();
  if (!install) return false;
  // A prompt can be shown once: the next one comes with a new event.
  useQuickAccess.setState({ install: null });
  try {
    await install.prompt();
    return (await install.userChoice).outcome === 'accepted';
  } catch {
    return false;
  }
}

/** The query a link to the game carries to open quick access on arrival (the cabinet's «add the game»). */
export const QUICK_QUERY = 'quick';

/**
 * Called once at start-up: keeps the browser's install prompt for the moment
 * the family taps «Add», and opens the sheet when the address asks for it.
 */
export function listenForQuickAccess(audience: QuickAudience): void {
  window.addEventListener('beforeinstallprompt', (event) => {
    // No mini-bar of the browser's own: the page offers it when it is due.
    event.preventDefault();
    useQuickAccess.setState({ install: event as InstallPromptEvent });
  });
  window.addEventListener('appinstalled', () => chooseQuickAccess(audience, 'added'));

  const url = new URL(window.location.href);
  if (!url.searchParams.has(QUICK_QUERY)) return;
  url.searchParams.delete(QUICK_QUERY);
  window.history.replaceState(window.history.state, '', url.pathname + url.search + url.hash);
  askQuickAccess(audience);
}
