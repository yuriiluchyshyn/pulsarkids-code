/**
 * The pages the law asks for — the privacy policy and the terms — live on the
 * public site, and the game links to them (its login pages, the parents'
 * area). Both sides name them the same way, so it is said once, here.
 */
export const LEGAL_DOCS = ['privacy', 'terms'] as const;
export type LegalDoc = (typeof LEGAL_DOCS)[number];

/**
 * The day each text last changed — what the site shows as «in force from», and
 * the version of the terms a parent agrees to in the game's payment form (the
 * API keeps it with the consent and on the subscription in Stripe). It is not
 * the day of the build: change it together with the text, in every language at
 * once.
 */
export const LEGAL_UPDATED: Record<LegalDoc, string> = {
  privacy: '2026-12-06',
  terms: '2026-11-29',
};

/** Where a parent writes about their data, a complaint or anything else. */
export const CONTACT_EMAIL = 'hello@pulsarkids.com';

/**
 * A legal page's address in a language: `https://pulsarkids.com/pl/privacy/`.
 * The site's root language sits at the root, and the site sends its own code
 * there (`/en/privacy/` → `/privacy/`), so whoever links need not know which
 * language that is.
 */
export const legalUrl = (site: string, lang: string, doc: LegalDoc): string => `${site}/${lang}/${doc}/`;
