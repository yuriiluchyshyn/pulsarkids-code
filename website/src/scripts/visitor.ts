/**
 * The site's API (`api/…/site`, every address under `/api/site`): the base
 * every page is built with (`<body data-api="__API_URL__/api/site">`), and what
 * it says about this reader — `GET /api/site/visitor`: their country, the
 * site's languages the owner offers there, and whether the paid mode is on.
 * Asked once per page, whoever needs it.
 */
import type { ShowcaseState } from '@pulsar/plans';
import { localGameOrigin } from './portals.ts';

export interface Visitor {
  /** ISO alpha-2, or null when unknown (local dev). */
  country: string | null;
  /** The site's languages offered here (`/admin/settings/availability`); null — all. */
  langs: string[] | null;
  /** The owner's switch (`/admin/settings`): the page of prices is offered. */
  paid: boolean;
  /** The theme the pages wear and the ribbon over the header (`/admin/showcase`; `ticker.ts`). */
  showcase?: ShowcaseState;
}

/**
 * An address of the site's API: `siteApi('/visitor')`. As the page was built
 * with it — or, on a developer's machine, the same path on the game's dev
 * server, which passes `/api` on to the backend. Null when the page names no API.
 */
export function siteApi(path: string): string | null {
  const base = document.body.dataset.api;
  if (!base) return null;
  const built = `${base.replace(/\/+$/, '')}${path}`;
  const local = localGameOrigin();
  return local ? local + new URL(built, window.location.href).pathname : built;
}

let asked: Promise<Visitor | null> | null = null;

/** The API's answer, or null — offline, the API is down, or the page names no API. */
export function visitor(): Promise<Visitor | null> {
  asked ??= (async () => {
    const api = siteApi('/visitor');
    if (!api) return null;
    try {
      return (await (await fetch(api, { cache: 'no-store' })).json()) as Visitor;
    } catch {
      return null;
    }
  })();
  return asked;
}

/** The links to the page of prices (`[data-pricing-link]`) are built hidden and shown only while the paid mode is on. */
export async function showPricingLinks(): Promise<void> {
  if (!(await visitor())?.paid) return;
  document.querySelectorAll<HTMLElement>('[data-pricing-link]').forEach((link) => (link.hidden = false));
}
