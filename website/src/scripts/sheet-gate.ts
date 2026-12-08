/**
 * The worksheets ask for an address before they are printed or saved (`build/extras.ts` → `gate()`).
 *
 * «Print» / «Save as PDF», Ctrl/⌘+P, Ctrl/⌘+S and the PrintScreen key open a blocking window: the address
 * (`POST /api/site/leads`), or the way to a free account and the game. Once an address was left on this
 * device, or a parent or child is signed in on it (the game shares this origin), nothing is asked again. A tap
 * on «create an account» alone unlocks nothing: a visitor who leaves the sign-up half-way is asked again
 * (it used to unlock the device for good, and a phone never saw the window again). Until then the page carries
 * `html.sheets-locked`, and a print-out made another way (the browser's menu) shows only a note
 * (`@media print` in `printables.css`). The Meta pixel hears a `Lead` where it may count.
 */
import { linkOfQuery, sourceOfQuery } from '@pulsar/platform';
import { readSource } from '@pulsar/platform/browser';
import { siteApi } from './visitor.ts';

const KEY = 'pulsar-sheets-unlocked-v1';
/** An old device's mark of a tap on «create an account», which no longer unlocks by itself. */
const BY_SIGNUP = 'signup';
const LOCKED = 'sheets-locked';
/** The game's sessions on this origin (`game/src/core/account/auth/useAuthStore.ts`): parents', child's. */
const SESSIONS = ['wonderkids-auth-v1', 'wonderkids-auth-kid-v1'];

interface Words {
  invalid: string;
  failed: string;
  sending: string;
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** A session of the game kept on this device: someone of an account is here. */
function signedIn(): boolean {
  return SESSIONS.some((key) => {
    try {
      const saved = JSON.parse(localStorage.getItem(key) ?? 'null') as { state?: { token?: unknown } } | null;
      return typeof saved?.state?.token === 'string' && saved.state.token.length > 0;
    } catch {
      return false;
    }
  });
}

function unlocked(): boolean {
  try {
    const how = localStorage.getItem(KEY);
    return (how !== null && how !== BY_SIGNUP) || signedIn();
  } catch {
    return false;
  }
}

function unlock(how: 'email'): void {
  try {
    localStorage.setItem(KEY, how);
  } catch {
    /* private mode: asked again next time */
  }
  document.documentElement.classList.remove(LOCKED);
}

let dialog: HTMLDialogElement | null = null;
let pending: (() => void) | null = null;

/** Runs `action` at once on a device that left an address; otherwise asks first and runs it after. */
export function gated(action: () => void): void {
  if (unlocked() || !dialog) {
    action();
    return;
  }
  pending = action;
  if (!dialog.open) dialog.showModal();
  dialog.querySelector<HTMLInputElement>('input[type="email"]')?.focus();
}

export function wireSheetGate(): void {
  dialog = document.querySelector<HTMLDialogElement>('[data-sheet-gate]');
  if (!dialog || unlocked()) return;
  const box = dialog;
  document.documentElement.classList.add(LOCKED);
  const words = JSON.parse(document.getElementById('sheet-gate-words')?.textContent ?? '{}') as Words;
  const form = box.querySelector('form');
  const input = box.querySelector<HTMLInputElement>('input[type="email"]');
  const trap = box.querySelector<HTMLInputElement>('input[name="website"]');
  const noNews = box.querySelector<HTMLInputElement>('[data-gate-no-news]');
  const error = box.querySelector<HTMLElement>('[data-gate-error]');
  const submit = box.querySelector<HTMLButtonElement>('[data-gate-submit]');
  const submitText = submit?.textContent ?? '';

  const say = (text: string | null): void => {
    if (!error) return;
    error.textContent = text ?? '';
    error.hidden = !text;
  };
  const close = (): void => {
    pending = null;
    say(null);
    box.close();
  };
  const done = (): void => {
    box.close();
    const action = pending;
    pending = null;
    // Let the window close before the browser's print window takes the screen.
    if (action) setTimeout(action, 50);
  };

  box.querySelector('[data-gate-close]')?.addEventListener('click', close);
  box.addEventListener('cancel', (e) => {
    e.preventDefault();
    close();
  });

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = input?.value.trim() ?? '';
    if (!EMAIL.test(email)) {
      say(words.invalid);
      input?.focus();
      return;
    }
    const api = siteApi('/leads');
    if (submit) {
      submit.disabled = true;
      submit.textContent = words.sending;
    }
    // Where the visitor came from: this page's labels, or those kept from the visit's first page (`portals.ts`).
    const search = window.location.search;
    const source = sourceOfQuery(search) ?? readSource();
    const body = {
      email,
      lang: document.documentElement.lang,
      page: window.location.pathname,
      source,
      link: linkOfQuery(search) ?? source?.link,
      trap: trap?.value ?? '',
      // The address joins Brevo's «Аркуші» and, unless ticked away, its news.
      news: !noNews?.checked,
    };
    const sent = api
      ? fetch(api, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept-Language': document.documentElement.lang }, body: JSON.stringify(body) })
      : Promise.resolve(new Response('{}'));
    sent
      .then(async (res) => {
        if (res.status === 400) {
          say(words.invalid);
          return;
        }
        if (!res.ok) throw new Error(String(res.status));
        unlock('email');
        // The pixel is there only where it may count (`pixel.ts`); elsewhere this does nothing.
        window.fbq?.('track', 'Lead', { content_name: 'worksheets' });
        done();
      })
      .catch(() => say(words.failed))
      .finally(() => {
        if (submit) {
          submit.disabled = false;
          submit.textContent = submitText;
        }
      });
  });

  // The keyboard's ways to print or save the page.
  document.addEventListener(
    'keydown',
    (e) => {
      if (unlocked()) return;
      const key = e.key.toLowerCase();
      if ((e.ctrlKey || e.metaKey) && (key === 'p' || key === 's')) {
        e.preventDefault();
        gated(key === 'p' ? () => window.print() : () => undefined);
      }
    },
    { capture: true },
  );
  // A screenshot cannot be stopped; the window still asks right after it.
  document.addEventListener('keyup', (e) => {
    if (!unlocked() && e.key === 'PrintScreen') gated(() => undefined);
  });
}
