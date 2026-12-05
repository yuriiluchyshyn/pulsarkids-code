/**
 * The demo by a parent's email (`docs/specs/features/email-demo-access.feature`, `docs/architecture/demo-access.md`).
 * «Почати безкоштовно» and a game page's «Грати в цю гру» open a window with one field — the address — and the line
 * that pressing means agreeing to the terms and the privacy policy. `POST /api/demo/start` makes an account to be
 * confirmed later with a demo child, and its two sessions go to the game in the fragment
 * (`#demo=<parents'>~<child's>`, read by the game's `adoptDemoHandoff`): the hub opens at once, or the game the page
 * is about. An address with an account leads to the parents' sign-in; one whose demo was begun elsewhere — to the
 * confirmation (Auth0's sign-up with the address filled in). Without this script the links still lead to the sign-up.
 */
import { DEMO_HANDOFF, DEMO_HANDOFF_SPLIT, GAME_PARAM, LANG_PARAM, LOGIN_HINT_PARAM, SIGNUP_PARAM, gameOfId, sourceOfQuery } from '@pulsar/platform';
import { readSource } from '@pulsar/platform/browser';
import { localGameOrigin } from './portals.ts';
import { siteApi } from './visitor.ts';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
/** The API's address of the demo, beside the site's own (`/api/site`). */
const START = '/api/demo/start';

interface Begun {
  token: string;
  childToken: string;
}

/** Where the game opens: a game's own page (`/play/math/add` in the game's router), else the hub. */
function gameUrl(play: string, game: string | null): string {
  const ref = gameOfId(game);
  const path = ref ? `/play/${ref.module}/${ref.sub}` : '/';
  const local = localGameOrigin();
  const url = new URL(local ? local + path : `${play.replace(/\/+$/, '')}${path}`);
  url.searchParams.set(LANG_PARAM, document.documentElement.lang);
  return url.toString();
}

/** The parents' login: its sign-up form with the address filled in (`confirm`), or its sign-in. */
function parentsUrl(parents: string, email: string, confirm: boolean): string {
  const local = localGameOrigin();
  const url = new URL(local ? `${local}/parent-login` : `${parents.replace(/\/+$/, '')}/parent-login`);
  if (confirm) url.searchParams.set(SIGNUP_PARAM, '1');
  url.searchParams.set(LOGIN_HINT_PARAM, email);
  url.searchParams.set(LANG_PARAM, document.documentElement.lang);
  return url.toString();
}

export function wireDemo(): void {
  const box = document.querySelector<HTMLDialogElement>('dialog[data-demo]');
  const form = box?.querySelector('form');
  const site = siteApi('');
  if (!box || !form || !site) return;
  const words = box.dataset;
  const input = form.querySelector<HTMLInputElement>('input[type="email"]');
  const error = form.querySelector<HTMLElement>('[data-demo-error]');
  const next = form.querySelector<HTMLAnchorElement>('[data-demo-next]');
  const submit = form.querySelector<HTMLButtonElement>('[data-demo-submit]');
  const submitText = submit?.textContent ?? '';
  const api = site.replace(/\/api\/site\/?$/, START);
  /** The game the window was opened for (a game's page), or null — the hub. */
  let game: string | null = null;

  const say = (text: string | null, link?: { href: string; text: string }): void => {
    if (error) {
      error.textContent = text ?? '';
      error.hidden = !text;
    }
    if (next) {
      next.hidden = !link;
      if (link) {
        next.href = link.href;
        next.textContent = link.text;
      }
    }
  };
  const busy = (on: boolean): void => {
    if (!submit) return;
    submit.disabled = on;
    submit.textContent = on ? (words.starting ?? submitText) : submitText;
  };

  // The ways to start: the main page's buttons (`data-signup`) and a game page's (`data-trial` naming its game).
  document.querySelectorAll<HTMLAnchorElement>('a[data-signup], a[data-trial]').forEach((link) => {
    link.addEventListener('click', (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
      e.preventDefault();
      game = 'trial' in link.dataset ? new URL(link.href, window.location.href).searchParams.get(GAME_PARAM) : null;
      say(null);
      busy(false);
      box.showModal();
      input?.focus();
    });
  });
  box.querySelector('[data-demo-close]')?.addEventListener('click', () => box.close());
  // A tap on the dark around the window closes it.
  box.addEventListener('click', (e) => e.target === box && box.close());

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = input?.value.trim() ?? '';
    if (!EMAIL.test(email)) {
      say(words.invalid ?? '');
      input?.focus();
      return;
    }
    busy(true);
    say(null);
    const source = sourceOfQuery(window.location.search) ?? readSource();
    const lang = document.documentElement.lang;
    fetch(api, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept-Language': lang },
      body: JSON.stringify({ email, lang, ...(source ? { source } : {}) }),
    })
      .then(async (res) => {
        const body = (await res.json().catch(() => ({}))) as Partial<Begun> & { error?: string; message?: string };
        if (res.ok && body.token && body.childToken) {
          const play = gameUrl(words.play ?? '', game);
          window.location.assign(`${play}${DEMO_HANDOFF}${body.token}${DEMO_HANDOFF_SPLIT}${body.childToken}`);
          return;
        }
        busy(false);
        const parents = words.parents ?? '';
        // The API's own words say what happened, in the page's language; the button leads on.
        if (body.error === 'account_exists') say(body.message ?? '', { href: parentsUrl(parents, email, false), text: words.signIn ?? '' });
        else if (body.error === 'demo_exists') say(body.message ?? '', { href: parentsUrl(parents, email, true), text: words.confirm ?? '' });
        else if (body.error === 'invalid_email') say(words.invalid ?? '');
        else say(body.message ?? words.failed ?? '');
      })
      .catch(() => {
        busy(false);
        say(words.failed ?? '');
      });
  });
}
