/**
 * The cookie question (`#consent`, in every template) and the footer's «cookie settings» that asks it again: a bar
 * across the bottom with one sentence, «Manage», «Accept» and × to close it; where the GDPR asks first, «Decline»
 * between them, as easy as «Accept». × keeps nothing: what counts stays as it was, and the next page asks again.
 * «Manage» opens a switch for each kind — analytics (Google Analytics) and marketing (the Meta pixel); the essential
 * storage is always on.
 * Who is asked first and what may count is decided by `../consent.ts`; the choice is kept in local storage
 * (`CONSENT_PREFS_KEY`, the older single answer under `CONSENT_KEY` still read). The country comes from the API
 * (`visitor.ts`), so a visitor whose choice is unknown waits for that answer.
 */
import { isLocalHost } from '@pulsar/platform';
import { CONSENT_KEY, CONSENT_PREFS_KEY, allowedBy, asksFirst, readPrefs, type ConsentPrefs } from '../consent.ts';
import { visitor } from './visitor.ts';
import { startPixel, stopPixel } from './pixel.ts';
import { startGoogleAnalytics, stopGoogleAnalytics } from './analytics/google.ts';
declare global {
  interface Navigator {
    /** Global Privacy Control — a «do not sell or share» set in the browser. */
    globalPrivacyControl?: boolean;
  }
}
/** Each kind starts or stops on its own: the pixel for marketing, Google Analytics for analytics. */
function apply(prefs: ConsentPrefs): void {
  if (prefs.marketing) startPixel();
  else stopPixel();
  if (prefs.analytics) startGoogleAnalytics();
  else stopGoogleAnalytics();
}
function storedPrefs(): ConsentPrefs | null {
  try {
    return readPrefs(localStorage.getItem(CONSENT_PREFS_KEY), localStorage.getItem(CONSENT_KEY));
  } catch {
    return null;
  }
}
function storePrefs(prefs: ConsentPrefs): void {
  try {
    localStorage.setItem(CONSENT_PREFS_KEY, JSON.stringify(prefs));
    // The single answer, for a page still running the older script in another tab.
    localStorage.setItem(CONSENT_KEY, prefs.analytics && prefs.marketing ? 'granted' : 'denied');
  } catch {
    /* private mode: the page asks again next time */
  }
}
/** The switches of «Manage preferences», set to what counts now. */
function showPrefs(banner: HTMLElement, prefs: ConsentPrefs): void {
  banner.querySelectorAll<HTMLInputElement>('[data-consent-pref]').forEach((input) => {
    input.checked = prefs[input.dataset.consentPref as keyof ConsentPrefs] === true;
  });
}
/**
 * Shows the question; its buttons are wired once, by `wireBanner`. Where the GDPR asks first, «Decline» stands
 * next to «Manage» as plain text, as easy as «Accept»; elsewhere a «no» is made in «Manage».
 */
function ask(banner: HTMLElement, prefs: ConsentPrefs, withDecline: boolean): void {
  showPrefs(banner, prefs);
  const decline = banner.querySelector<HTMLButtonElement>('[data-consent="denied"]');
  if (decline) decline.hidden = !withDecline;
  banner.hidden = false;
  banner.querySelector<HTMLButtonElement>('[data-consent="granted"]')?.focus({ preventScroll: true });
}
function wireBanner(banner: HTMLElement, current: () => ConsentPrefs, withDecline: () => boolean): void {
  const choose = (prefs: ConsentPrefs) => {
    storePrefs(prefs);
    banner.hidden = true;
    apply(prefs);
  };
  banner.querySelectorAll<HTMLButtonElement>('[data-consent]').forEach((button) => {
    button.addEventListener('click', () => {
      const yes = button.dataset.consent === 'granted';
      choose({ analytics: yes, marketing: yes });
    });
  });
  banner.querySelector<HTMLButtonElement>('[data-consent-close]')?.addEventListener('click', () => {
    banner.hidden = true;
  });
  const manage = banner.querySelector<HTMLButtonElement>('[data-consent-manage]');
  const panel = banner.querySelector<HTMLElement>('#consent-prefs');
  manage?.addEventListener('click', () => {
    if (!panel) return;
    panel.hidden = !panel.hidden;
    manage.setAttribute('aria-expanded', String(!panel.hidden));
  });
  banner.querySelector<HTMLButtonElement>('[data-consent-save]')?.addEventListener('click', () => {
    const on = (kind: keyof ConsentPrefs) => banner.querySelector<HTMLInputElement>(`[data-consent-pref="${kind}"]`)?.checked === true;
    choose({ analytics: on('analytics'), marketing: on('marketing') });
  });
  document.querySelectorAll<HTMLElement>('[data-consent-open]').forEach((link) => {
    link.hidden = false;
    link.addEventListener('click', (event) => {
      event.preventDefault();
      ask(banner, current(), withDecline());
    });
  });
}
export async function wireConsent(): Promise<void> {
  const banner = document.getElementById('consent');
  if (!banner || isLocalHost(window.location.hostname)) return;
  const gpc = navigator.globalPrivacyControl === true;
  let country: string | null | undefined = null;
  wireBanner(
    banner,
    () => allowedBy(storedPrefs(), country, gpc),
    () => asksFirst(country),
  );
  const chosen = storedPrefs();
  if (chosen) {
    apply(chosen);
    return;
  }
  country = (await visitor())?.country;
  apply(allowedBy(null, country, gpc));
  if (asksFirst(country) && !gpc) ask(banner, allowedBy(null, country, gpc), true);
}
