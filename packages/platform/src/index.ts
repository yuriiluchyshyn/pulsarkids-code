/**
 * What the public site and the game agree on. This entry is pure — no DOM —
 * so build plugins and `node --test` can read it; what touches the browser's
 * cookies and storage is `@pulsar/platform/browser`.
 */
export { DEFAULT_SITE_URL, DEV_PORT, GAME_BASE, LANG_COOKIE, LANG_PARAM, PORTAL_HOSTS, PORTAL_PATHS, isLocalHost, portalHost, portalOfHost, portalOfPath, publicUrls, rootHost, sharedCookieDomain, type PortalHost, type PublicUrls } from './hosts.ts';
export { ADD_CHILD_PARAM, ADD_CHILD_VALUE, DEMO_HANDOFF, DEMO_HANDOFF_SPLIT, GAME_PARAM, GOOGLE_PARAM, LINK_PARAM, LOGIN_HINT_PARAM, MAIL_OFFERS_PARAM, OTP_PARAM, SIGNUP_PARAM, TRIAL_PATH, VIA_PARAM, VISIT_VIAS, gameOfId, gameOfQuery, linkOfQuery, queryOfSource, sourceOfQuery, viaOfQuery, type GameRef, type SignupSource, type VisitVia } from './source.ts';
export { CONTACT_EMAIL, LEGAL_DOCS, LEGAL_UPDATED, legalUrl, type LegalDoc } from './legal.ts';
export { OFFER_PARAMS, OFFER_PLANS, offerOfQuery, queryOfOffer, type Offer } from './offer.ts';
export { CONSENT_KEY, CONSENT_PREFS_KEY, allowedBy, asksFirst, cleanFbclid, fbcOfClick, pixelAllowed, readPrefs, type ConsentChoice, type ConsentPrefs } from './consent.ts';
