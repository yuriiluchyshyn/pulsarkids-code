import { CATALOG_LANGS, loadCatalog, type CatalogGalaxy } from '@pulsar/catalog';
import type { PublicUrls } from '@pulsar/platform';
import type { SiteLang } from '../src/languages.ts';

/**
 * What the owner offers, as the public site is built from it — set on
 * `/admin/settings/availability` and told by `GET /api/health/site`
 * (`Availability.forSite`): the games and galaxies put away everywhere, and
 * those not open yet. Such a game has no page, is in no list, no
 * `sitemap.xml`, no `llms.txt`, and is not counted in any number the site
 * says; a galaxy left with no game goes too.
 *
 * The site is static, so this is read once, when it is built. A save in the
 * admin panel that changes it orders a new build, and the day a game opens on
 * is caught by a nightly one (`SiteBuild.java`, `.github/workflows/site-availability.yml`).
 *
 * `SITE_AVAILABILITY`:
 *   required   the build fails when the API does not answer (CI, deploys) — a site
 *              built without the rules would show what is put away
 *   off        the whole catalogue, no asking (tests, offline work)
 *   (unset)    asks; without an answer builds the whole catalogue, with a warning
 */
interface Listed {
  hidden: string[];
  soon: string[];
  opens: Record<string, string>;
}
export interface SiteVisibility {
  /** Keys `module:sub` — as a game of the catalogue is named (`CatalogGame.id`). */
  games: Listed;
  /** Galaxy ids. */
  galaxies: Listed;
}

/**
 * The rules a build used, written into `dist/` beside the pages. The deploy
 * takes it out of what is served and keeps it as `.deployed/site-availability.json`.
 */
export const AVAILABILITY_FILE = '.availability.json';

let visibility: SiteVisibility | null = null;
const full = new Map<SiteLang, CatalogGalaxy[]>();
const shown = new Map<SiteLang, CatalogGalaxy[]>();

/** The rules the next pages are built with; null — none, the whole catalogue. */
export function setSiteVisibility(next: SiteVisibility | null): void {
  visibility = next;
  shown.clear();
}

export const siteVisibility = (): SiteVisibility | null => visibility;

/** Everything the game has written in `lang`, rules or not. */
export function fullCatalog(lang: SiteLang): CatalogGalaxy[] {
  if (!full.has(lang)) full.set(lang, loadCatalog(lang));
  return full.get(lang) as CatalogGalaxy[];
}

const off = (list: Listed, key: string): boolean => list.hidden.includes(key) || list.soon.includes(key);

/** What the site shows in `lang`: the catalogue without what is not open everywhere, and without a galaxy left empty. */
export function siteCatalog(lang: SiteLang): CatalogGalaxy[] {
  const cached = shown.get(lang);
  if (cached) return cached;
  const rules = visibility;
  const galaxies = rules
    ? fullCatalog(lang)
        .filter((galaxy) => !off(rules.galaxies, galaxy.id))
        .map((galaxy) => ({ ...galaxy, games: galaxy.games.filter((game) => !off(rules.games, game.id)) }))
        .filter((galaxy) => galaxy.games.length > 0)
    : fullCatalog(lang);
  shown.set(lang, galaxies);
  return galaxies;
}

/** The galaxies the game has in `lang` that the site does not show now. */
export const galaxiesOffSite = (lang: SiteLang): string[] => {
  const on = new Set(siteCatalog(lang).map((galaxy) => galaxy.id));
  return fullCatalog(lang).filter((galaxy) => !on.has(galaxy.id)).map((galaxy) => galaxy.id);
};

const strings = (value: unknown): string[] => (Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : []);
function listed(value: unknown): Listed {
  const raw = (value ?? {}) as Record<string, unknown>;
  const opens = raw.opens && typeof raw.opens === 'object' ? Object.fromEntries(Object.entries(raw.opens as Record<string, unknown>).filter((pair): pair is [string, string] => typeof pair[1] === 'string')) : {};
  return { hidden: strings(raw.hidden), soon: strings(raw.soon), opens };
}

/** The address the rules are asked at. */
export const visibilityUrl = (urls: PublicUrls): string => `${urls.api}/api/health/site`;

const FETCH_WAIT_MS = 10000;

/** Asks the API once, before the pages are made (`vite.config.ts`). */
export async function loadSiteVisibility(urls: PublicUrls, mode: string | undefined = process.env.SITE_AVAILABILITY): Promise<void> {
  if (mode === 'off') return setSiteVisibility(null);
  try {
    const response = await fetch(visibilityUrl(urls), { signal: AbortSignal.timeout(FETCH_WAIT_MS) });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const raw = (await response.json()) as { games?: unknown; galaxies?: unknown };
    if (!raw.games || !raw.galaxies) throw new Error('the answer has no games or galaxies');
    const next = { games: listed(raw.games), galaxies: listed(raw.galaxies) };
    setSiteVisibility(next);
    const left = CATALOG_LANGS.map((lang) => `${lang} ${siteCatalog(lang).flatMap((galaxy) => galaxy.games).length}`).join(', ');
    console.log(`[availability] ${visibilityUrl(urls)}: off the site ${next.games.hidden.length + next.games.soon.length} games, ${next.galaxies.hidden.length + next.galaxies.soon.length} galaxies; games left — ${left}`);
  } catch (err) {
    if (mode === 'required') throw new Error(`[availability] ${visibilityUrl(urls)} did not answer (${(err as Error).message}): the site is not built without the owner's rules`);
    console.warn(`[availability] ${visibilityUrl(urls)} did not answer (${(err as Error).message}): the whole catalogue is built`);
    setSiteVisibility(null);
  }
}
