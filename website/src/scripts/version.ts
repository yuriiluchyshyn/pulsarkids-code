/** What API the page works with, on <html> beside the page's own version (docs/architecture/versions.md). */
import { stampApiInfo } from '@pulsar/platform/browser';
import { siteApi } from './visitor.ts';

export function stampVersions(): void {
  // The site's API is `<api>/api/site`: its root is the API's own.
  const site = siteApi('');
  if (site === null) return;
  void stampApiInfo(site.replace(/\/api\/site\/?$/, ''));
}
