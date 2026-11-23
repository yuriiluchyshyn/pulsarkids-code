/**
 * The languages of the public site — its own list: a page is written per
 * language (`src/locales/<code>.json`), and the game's languages are the
 * game's business. A new language of the site is a line here, its dictionary,
 * its redirects at `/` and its slash rules in `scripts/aws/Caddyfile`.
 *
 * No DOM here: the build plugins and the tests read it too.
 */
export const SITE_LANGS = ['uk', 'en', 'pl'] as const;
export type SiteLang = (typeof SITE_LANGS)[number];

/**
 * The language at the root, and the one every other falls back to: `/`, `/pricing/`, `/games/…` are English, the others
 * live under their code (`/uk/`, `/pl/`). A link preview, a crawler and a visitor from anywhere else get the root;
 * `scripts/aws/Caddyfile` sends a person from Ukraine or Poland at `/` on to their page, and `/en/…` back to the root.
 */
export const DEFAULT_LANG: SiteLang = 'en';

export interface SiteLanguage {
  /** The language's own name for itself. */
  name: string;
  /** Its name in three letters, for the menu in the bar. */
  short: string;
  /** How Open Graph calls it. */
  ogLocale: string;
}

export const LANGUAGES: Record<SiteLang, SiteLanguage> = {
  uk: { name: 'Українська', short: 'Укр', ogLocale: 'uk_UA' },
  en: { name: 'English', short: 'Eng', ogLocale: 'en_US' },
  pl: { name: 'Polski', short: 'Pol', ogLocale: 'pl_PL' },
};

/** The address of a language's page under the site root: `''`, `'uk/'`, `'pl/'`. */
export const sitePath = (lang: SiteLang): string => (lang === DEFAULT_LANG ? '' : `${lang}/`);
