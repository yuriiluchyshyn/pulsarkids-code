import { LEGAL_DOCS, LEGAL_UPDATED, type LegalDoc } from '@pulsar/platform';
import { sitePath, type SiteLang } from './languages.ts';

/**
 * The site's legal pages: the privacy policy and the terms, each written per
 * language in `src/legal/<lang>/<doc>.md` and built into a page of its own
 * (`build/legal.ts`): `/privacy/`, `/uk/privacy/`, `/pl/terms/`…
 *
 * No DOM here: the build plugins and the tests read it too.
 */
/** `LEGAL_UPDATED` — the day each text last changed — lives in `@pulsar/platform`: the game's payment form names it too. */
export { LEGAL_DOCS, LEGAL_UPDATED, type LegalDoc };

/** The address of a legal page under the site root: `'privacy/'`, `'uk/terms/'`. */
export const legalPath = (lang: SiteLang, doc: LegalDoc): string => `${sitePath(lang)}${doc}/`;
