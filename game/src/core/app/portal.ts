import { DEFAULT_SITE_URL, PORTAL_PATHS, isLocalHost, portalOfHost, portalOfPath, type PortalHost } from '@pulsar/platform';

/**
 * Which "face" of the game is running. Since 20 November 2026 the portals are paths of the site's own domain
 * (`@pulsar/platform` → `PORTAL_PATHS`), so the face is read from the address's first segment:
 *
 *   pulsarkids.com/parents/…   → 'parent'  only the parent portal (+ admin)
 *   pulsarkids.com/play/…      → 'kid'     only the child portal
 *   localhost, a LAN address,
 *                              → 'dev'     everything on one origin, at its root
 *
 * The router of a portal runs under its path (`portalBase` → `BrowserRouter basename`), so every route inside the
 * app is written as before (`/parent`, `/login`, `/world`). The same bundle behaves correctly on each; the game's
 * files themselves are served from `/app/` (Vite's `base`). The old subdomains (`play.`, `parents.`) only redirect.
 */
export type Portal = 'parent' | 'kid' | 'dev';

const PORTAL_OF: Record<PortalHost, Portal> = { parents: 'parent', play: 'kid' };
const PATH_OF: Record<'kid' | 'parent', PortalHost> = { kid: 'play', parent: 'parents' };

export function getPortal(): Portal {
  if (typeof window === 'undefined') return 'dev';
  const { hostname, pathname } = window.location;
  if (isLocalHost(hostname)) return 'dev';
  const byPath = portalOfPath(pathname);
  if (byPath) return PORTAL_OF[byPath];
  // An old subdomain, should a page of it still be open (they redirect to the paths now).
  const byHost = portalOfHost(hostname);
  return byHost ? PORTAL_OF[byHost] : 'dev';
}

/** The path the app's router runs under: `/play`, `/parents`, or nothing on a developer's machine. */
export function portalBase(): string | undefined {
  const portal = getPortal();
  if (portal === 'dev' || typeof window === 'undefined') return undefined;
  // On an old subdomain (no path prefix in the address) the app still runs at its root.
  return portalOfPath(window.location.pathname) ? PORTAL_PATHS[PATH_OF[portal]] : undefined;
}

/** Absolute URL of a path on the child's or the parents' portal; where there are no portals, the path as is. */
export function portalUrl(portal: 'kid' | 'parent', path = '/'): string {
  if (getPortal() === 'dev') return path;
  return `${window.location.origin}${PORTAL_PATHS[PATH_OF[portal]]}${path}`;
}

/** The public site's address, without a trailing slash — this origin itself, or the real site where there are no portals. */
export function siteOrigin(): string {
  if (getPortal() === 'dev') return DEFAULT_SITE_URL;
  const { protocol, hostname } = window.location;
  // An old subdomain: its root domain.
  return `${protocol}//${hostname.replace(/^(play|parents)\./, '')}`;
}

/**
 * The sheet maker of the public site (`/worksheets/`, PRD v4.1 §6) in a language — it is the site's, open to
 * everyone, not a page of the parents' portal (`/en/…` is redirected by the site to its root).
 */
export const worksheetsUrl = (lang: string): string => `${siteOrigin()}/${lang}/worksheets/`;

/**
 * The game's version, stamped on every file of `public/` (`?v=1.6.1`). Browsers keep those pictures a week
 * (scripts/aws/Caddyfile), and a redrawn picture keeps its name: a new version gives it a new address, so after
 * a deploy every browser fetches it again. See docs/architecture/browser-cache.md.
 */
const FILE_VERSION = typeof __PULSAR_VERSION__ === 'string' ? __PULSAR_VERSION__ : '';

/** A file of the game's own (`public/`): under Vite's base, with the game's version — `/app/people/x.webp?v=1.6.1` in a production build. */
export function gameFile(path: string): string {
  const url = `${import.meta.env.BASE_URL}${path.replace(/^\/+/, '')}`;
  return FILE_VERSION ? `${url}${url.includes('?') ? '&' : '?'}v=${FILE_VERSION}` : url;
}

/** A path of the address as the app's routes see it — without the portal's base (`/play/try` → `/try`). */
export function appPath(pathname: string): string {
  const base = portalBase();
  return base && pathname.startsWith(base) ? pathname.slice(base.length) || '/' : pathname;
}

/** An app path as the address bar needs it — under the portal's base (`/try` → `/play/try`). */
export const addressOf = (path: string): string => `${portalBase() ?? ''}${path}`;
