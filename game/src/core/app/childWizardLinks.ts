/**
 * The links of the activation letters (`docs/specs/features/first-child-wizard.feature`), read once at start, before
 * the router rewrites the address:
 *
 * - `/parents?openWizard=create-child` — the child's wizard opens over the cabinet. Kept through the sign-in
 *   (`sessionStorage` lives on through Auth0 and back in the same tab) until the wizard takes it.
 * - `/play?childId=<id>&autoLaunch=first-recommended[&nick=<nickname>]` — the child's first game. With the parents'
 *   session on this device the child is signed in by it; without one the child's login opens with the nickname filled in.
 *   Either way the first game starts once the child's save is there.
 *
 * And «Налаштувати пізніше»: the wizard is put away until the next sign-in (`since` of the session).
 */
const OPEN_KEY = 'pk.childWizard.open';
const SKIPPED_KEY = 'pk.childWizard.skippedFor';
const LAUNCH_KEY = 'pk.autoLaunch';
const NICK_KEY = 'pk.autoLaunch.nick';

export const OPEN_WIZARD_PARAM = 'openWizard';
export const OPEN_WIZARD_VALUE = 'create-child';
export const AUTO_LAUNCH_PARAM = 'autoLaunch';
export const AUTO_LAUNCH_VALUE = 'first-recommended';
const NICK = /^[a-z0-9_]{3,12}$/;

function get(key: string): string | null {
  try {
    return sessionStorage.getItem(key);
  } catch {
    return null;
  }
}
function put(key: string, value: string | null): void {
  try {
    if (value === null) sessionStorage.removeItem(key);
    else sessionStorage.setItem(key, value);
  } catch {
    /* storage off: the link works in this page only */
  }
}

/** What a link of a letter asks, taken out of the address; `childId` — the child the letter is about. */
export function keepWizardLinks(): { childId: string | null } {
  const url = new URL(window.location.href);
  const params = url.searchParams;
  let childId: string | null = null;
  if (params.get(OPEN_WIZARD_PARAM) === OPEN_WIZARD_VALUE) put(OPEN_KEY, '1');
  if (params.get(AUTO_LAUNCH_PARAM) === AUTO_LAUNCH_VALUE) {
    put(LAUNCH_KEY, '1');
    childId = params.get('childId');
    const nick = (params.get('nick') ?? '').toLowerCase();
    put(NICK_KEY, NICK.test(nick) ? nick : null);
  }
  const hadAny = [OPEN_WIZARD_PARAM, AUTO_LAUNCH_PARAM, 'childId', 'nick'].some((key) => params.has(key));
  if (hadAny) {
    for (const key of [OPEN_WIZARD_PARAM, AUTO_LAUNCH_PARAM, 'childId', 'nick']) params.delete(key);
    const rest = params.toString();
    window.history.replaceState(window.history.state, '', url.pathname + (rest ? `?${rest}` : '') + url.hash);
  }
  return { childId };
}

/** The letter asked for the wizard, and it has not opened yet. */
export const wizardAsked = (): boolean => get(OPEN_KEY) === '1';
export const wizardTaken = (): void => put(OPEN_KEY, null);

/** «Налаштувати пізніше» was pressed in the sign-in `since` began. */
export const wizardSkipped = (since: number | null): boolean => get(SKIPPED_KEY) === String(since);
export const skipWizard = (since: number | null): void => put(SKIPPED_KEY, String(since));

/** The first game is to start once the child's save is there. */
export const launchAsked = (): boolean => get(LAUNCH_KEY) === '1';
export const launchTaken = (): void => {
  put(LAUNCH_KEY, null);
  put(NICK_KEY, null);
};
/** The nickname the letter's link carried, for the child's login. */
export const launchNick = (): string => get(NICK_KEY) ?? '';
