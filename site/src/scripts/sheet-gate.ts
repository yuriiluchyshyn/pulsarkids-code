/**
 * The worksheets ask for an address before they are printed or saved (`build/extras.ts` → `gate()`).
 *
 * «Print» / «Save as PDF», Ctrl/⌘+P, Ctrl/⌘+S and the PrintScreen key open a blocking window: the address
 * (`POST /api/site/leads`), or the way to a free account and the game. Once an address was left on this
 * device (or the visitor went to make an account) nothing is asked again. Until then the page carries
 * `html.sheets-locked`, and a print-out made another way (the browser's menu) shows only a note
 * (`@media print` in `printables.css`). The Meta pixel hears a `Lead` where it may count.
 */
import { linkOfQuery, sourceOfQuery } from '@pulsar/platform';
import { readSource } from '@pulsar/platform/browser';
import { siteApi } from './visitor.ts';

const KEY = 'pulsar-sheets-unlocked-v1';
const LOCKED = 'sheets-locked';

interface Words {
  invalid: string;
  failed: string;
  sending: string;
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function unlocked(): boolean {
  try {
    return localStorage.getItem(KEY) !== null;
  } catch {
    return false;
  }
}

function unlock(how: 'email' | 'signup'): void {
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
  box.querySelector('[data-gate-signup]')?.addEventListener('click', () => unlock('signup'));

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
