import { CONSENT_KEY, CONSENT_PREFS_KEY, readPrefs, type ConsentPrefs } from '../consent.ts';

/** The visitor's cookie choice — the site's question or the parents' login's — or null when none was made. */
export function readConsent(): ConsentPrefs | null {
  try {
    return readPrefs(localStorage.getItem(CONSENT_PREFS_KEY), localStorage.getItem(CONSENT_KEY));
  } catch {
    return null;
  }
}

/** Keeps a choice where the site reads it too (and the older single answer beside it). */
export function storeConsent(prefs: ConsentPrefs): void {
  try {
    localStorage.setItem(CONSENT_PREFS_KEY, JSON.stringify(prefs));
    localStorage.setItem(CONSENT_KEY, prefs.analytics && prefs.marketing ? 'granted' : 'denied');
  } catch {
    /* private mode: asked again next time */
  }
}
