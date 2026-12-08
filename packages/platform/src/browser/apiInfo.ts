/** What API a page works with (`GET /api/info`, docs/architecture/versions.md). */
export interface ApiInfo {
  name: string;
  version: string | null;
  /** When the API was built — in its deploy. */
  builtAt: string | null;
  /** When the API's process started (a deploy, or a restart). */
  startedAt: string | null;
}

let asked: Promise<ApiInfo | null> | null = null;

/** The API's `/api/info` (`apiRoot` — its address, '' for this origin), once per page; null — it does not answer. */
export function apiInfo(apiRoot: string): Promise<ApiInfo | null> {
  asked ??= fetch(`${apiRoot.replace(/\/+$/, '')}/api/info`, { cache: 'no-store' })
    .then((r) => (r.ok ? (r.json() as Promise<ApiInfo>) : null))
    .catch(() => null);
  return asked;
}

/**
 * Writes the API's version and times beside the page's own on `<html>` (`data-api-version`, `data-api-built`,
 * `data-api-started`; the page's `data-version` and `data-built` come from its build).
 */
export async function stampApiInfo(apiRoot: string): Promise<void> {
  const info = await apiInfo(apiRoot);
  const html = document.documentElement;
  html.dataset.apiVersion = info?.version ?? 'unknown';
  if (info?.builtAt) html.dataset.apiBuilt = info.builtAt;
  if (info?.startedAt) html.dataset.apiStarted = info.startedAt;
}
