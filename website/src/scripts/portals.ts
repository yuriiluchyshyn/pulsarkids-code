/**
 * The way from this page into the game. The game is a deployment of its own:
 * the links to its portals are written into the page when it is built
 * (`build/seo.ts`), and here they only learn two things — where the game is
 * when both run on a developer's machine, and where the visitor came from.
 */
import { DEV_PORT, SIGNUP_PARAM, TRIAL_PATH, VIA_PARAM, type VisitVia, isLocalHost, queryOfSource, rootHost, sourceOfQuery, type PortalHost, type SignupSource } from '@pulsar/platform';
import { readSource, rememberLangChoice, saveSource } from '@pulsar/platform/browser';

/** Where each portal lets a visitor in when the game runs on one origin. */
const LOCAL_ENTRY: Record<PortalHost, string> = { play: '/login', parents: '/parent-login' };

/** The game's dev server on this machine — or `null` on a real host, where the built addresses are right. */
export function localGameOrigin(): string | null {
  const { protocol, hostname } = window.location;
  return isLocalHost(hostname) ? `${protocol}//${hostname}:${DEV_PORT.game}` : null;
}

/**
 * Where the visitor came from: the `utm_*` labels of the link, or what was
 * remembered from an earlier visit, or else the site that sent them.
 */
function visitorSource(): SignupSource | undefined {
  const named = sourceOfQuery(window.location.search);
  if (named) return named;
  const remembered = readSource();
  if (remembered) return remembered;
  try {
    const sender = rootHost(new URL(document.referrer).hostname);
    if (sender && !sender.endsWith(rootHost(window.location.hostname))) return { source: sender, medium: 'referral' };
  } catch {
    /* no referrer */
  }
  return undefined;
}

/**
 * Points every `[data-portal]` link at its portal, carrying the visitor's
 * source and language along. A link marked `data-trial` leads into the trial
 * game (no account) and says that it was this site's button that led there —
 * or, on a game's own page, that page's button (the link already names the
 * game and says `via=page`; what it says is kept). A link marked `data-signup`
 * opens the parents' login on its sign-up form.
 */
export function wirePortalLinks(): void {
  const source = visitorSource();
  if (source) saveSource(source);
  const from = source ? queryOfSource(source) : '';
  const local = localGameOrigin();

  document.querySelectorAll<HTMLAnchorElement>('a[data-portal]').forEach((link) => {
    const portal = link.dataset.portal as PortalHost;
    const trial = 'trial' in link.dataset;
    const built = new URL(link.href);
    // On the dev server the game is at the root: a link to a page of a portal (`/parents/parent`) keeps that page, a link to the portal's door gets its entry.
    const page = built.pathname.replace(/^\/(?:parents|play)(?=\/|$)/, '');
    const localPath = trial ? TRIAL_PATH : page.length > 1 ? page : LOCAL_ENTRY[portal];
    const url = local ? new URL(local + localPath) : built;
    // What the link itself says (a game's page names its game) goes along to the dev server too; then the visitor's source.
    for (const [name, value] of [...built.searchParams, ...new URLSearchParams(from)]) url.searchParams.set(name, value);
    if (trial && !url.searchParams.has(VIA_PARAM)) url.searchParams.set(VIA_PARAM, 'site' satisfies VisitVia);
    // «Create a parent account»: the parents' login, opened on Auth0's sign-up form.
    if ('signup' in link.dataset) url.searchParams.set(SIGNUP_PARAM, '1');
    link.href = url.href;
    // Going on from this page, the visitor goes on in its language.
    link.addEventListener('click', () => rememberLangChoice(document.documentElement.lang));
  });
}
