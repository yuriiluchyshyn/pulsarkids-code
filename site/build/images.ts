import type { SiteLang } from '../src/languages.ts';

/**
 * The site's own link picture in `lang` (`public/og/<lang>/pulsar-kids.jpg`, its words in that language): rendered at twice
 * 1200×630 from `scripts/ads/creative/og.html` (`SCALE=2 node render.mjs "og.html?lang=pl" 1200 630 out.png`, then JPEG 90),
 * so a phone's screen shows it sharp. Facebook keeps a picture by its address: a new picture needs a new file name.
 */
export const SITE_IMAGE = { width: 2400, height: 1260 } as const;
export const siteImage = (site: string, lang: SiteLang): string => `${site}/og/${lang}/pulsar-kids.jpg`;
