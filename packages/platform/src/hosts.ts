/**
 * Where everything lives. Since 20 November 2026 the game's two portals are paths of the site's own domain (the
 * owner's decision) — one origin, no subdomains to show:
 *
 *   pulsarkids.com              the public site
 *   pulsarkids.com/play/…       the child's portal
 *   pulsarkids.com/parents/…    the parents' portal (and the admin panel)
 *   pulsarkids.com/app/…        the game's files (scripts, pictures, manifests): its build's `base`
 *   api.pulsarkids.com          the API — a deployment of its own (`api/`), asked by the game and the site
 *
 * The old subdomains `play.` and `parents.` only redirect to the paths (`scripts/aws/Caddyfile`); nothing links
 * to them. Pure: no DOM, so the build plugins and `node --test` can use it too.
 */

/** The game's portals, named by the path each lives under (and, before 20.11.2026, by its subdomain). */
export const PORTAL_HOSTS = ['play', 'parents'] as const;
export type PortalHost = (typeof PORTAL_HOSTS)[number];

/** The path each portal lives under on the site's domain. */
export const PORTAL_PATHS: Record<PortalHost, string> = { play: '/play', parents: '/parents' };

/** Where the game's build is served from on the site's domain (Vite's `base` of a production build). */
export const GAME_BASE = '/app/';

/** The portal a path of the site's domain belongs to (`/parents/parent-login` → `parents`), if any. */
export function portalOfPath(pathname: string): PortalHost | null {
  return PORTAL_HOSTS.find((portal) => pathname === PORTAL_PATHS[portal] || pathname.startsWith(`${PORTAL_PATHS[portal]}/`)) ?? null;
}

export const DEFAULT_SITE_URL = 'https://pulsarkids.com';

/** `?lang=pl` in an address of the game is a choice of language, like the cookie below (the site's links to the sign-up name it). */
export const LANG_PARAM = 'lang';

/** The cookie that carries the language a visitor chose; the site's redirects at `/` read it too (`scripts/aws/Caddyfile`). */
export const LANG_COOKIE = 'pk_lang';

/** The port each dev server takes, so a page of one can link to the other on the same machine. */
export const DEV_PORT = { game: 4321, site: 4322, api: 4323 } as const;

const LOCAL_HOST = /^(localhost$|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|\[?::1\]?$)|\.local$/;
const IPV4 = /^\d+(\.\d+){3}$/;

/** A developer's machine or a device on the same network: no subdomains exist there. */
export const isLocalHost = (host: string): boolean => LOCAL_HOST.test(host.toLowerCase());

/** The root domain of a host, without `www.` or a portal's prefix. */
export const rootHost = (host: string): string => host.toLowerCase().replace(/^(www|play|parents|api)\./, '');

/** The portal an OLD host belonged to (`play.…`, `parents.…` — redirects only now), if it is one. */
export const portalOfHost = (host: string): PortalHost | null => PORTAL_HOSTS.find((portal) => host.toLowerCase().startsWith(`${portal}.`)) ?? null;

/** The old host of a portal on the same root domain as `host`: `play.pulsarkids.com` (what redirects to its path). */
export const portalHost = (portal: PortalHost, host: string): string => `${portal}.${rootHost(host)}`;

/**
 * The cookie domain the site and both portals share (`.pulsarkids.com`), or
 * `null` where a cookie can only belong to the host itself (localhost, an IP).
 */
export function sharedCookieDomain(host: string): string | null {
  const root = rootHost(host);
  return root.includes('.') && !IPV4.test(root) ? `.${root}` : null;
}

export interface PublicUrls {
  site: string;
  /** The child's portal: `https://pulsarkids.com/play`. */
  play: string;
  /** The parents' portal: `https://pulsarkids.com/parents`. */
  parents: string;
  /** The game's files: `https://pulsarkids.com/app` (pictures the site borrows — portraits, shop goods). */
  game: string;
  /** The API's origin; its endpoints are under `/api`. */
  api: string;
}

/**
 * The public addresses of a deployment, none with a trailing slash. Only the site's is needed (`VITE_SITE_URL`): the
 * portals are its paths and the API its subdomain, unless one is given an address of its own (a developer's machine:
 * the game's dev server).
 */
export function publicUrls(siteUrl: string | undefined = DEFAULT_SITE_URL, own: Partial<Record<PortalHost | 'api' | 'game', string | undefined>> = {}): PublicUrls {
  const trim = (url: string): string => url.replace(/\/+$/, '');
  const site = trim(siteUrl || DEFAULT_SITE_URL);
  const path = (name: PortalHost): string => trim(own[name] || `${site}${PORTAL_PATHS[name]}`);
  return {
    site,
    play: path('play'),
    parents: path('parents'),
    game: trim(own.game || (own.play ? own.play : `${site}${GAME_BASE}`)),
    api: trim(own.api || site.replace('://', '://api.')),
  };
}
