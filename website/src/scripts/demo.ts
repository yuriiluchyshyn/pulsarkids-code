/**
 * The demo by a parent's email (`docs/specs/features/email-demo-access.feature`, `docs/architecture/demo-access.md`).
 *
 * Two steps: the first screen shows one button, «Спробувати демо →» (`[data-demo-inline]`); pressed, it turns in its
 * place into one email field with the line of trust and consent. The other ways in — the button at the end of the main
 * page (`a[data-demo-start]`) and a game page's «Грати в цю гру» (`a[data-trial]`, naming its game) — open the same
 * field in a window (`dialog[data-demo]`).
 *
 * `POST /api/demo/start` makes an account to be confirmed later, with a demo child, and its two sessions go to the game
 * in the fragment (`#demo=<parents'>~<child's>`, read by the game's `adoptDemoHandoff`): the hub opens at once, or the
 * game the page is about. An address with an account leads to the parents' sign-in; one whose demo was begun
 * elsewhere — to the confirmation (Auth0's sign-up with the address filled in). Without this script the links still
 * lead to the sign-up.
 */
import { DEMO_HANDOFF, DEMO_HANDOFF_SPLIT, GAME_PARAM, LANG_PARAM, LOGIN_HINT_PARAM, SIGNUP_PARAM, gameOfId, sourceOfQuery } from '@pulsar/platform';
import { readSource } from '@pulsar/platform/browser';
import { localGameOrigin } from './portals.ts';
import { siteApi } from './visitor.ts';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
/** The API's address of the demo, beside the site's own (`/api/site`). */
const START = '/api/demo/start';
/** On the page while the email field is open: the falling star rests (`cue.ts`). */
export const DEMO_OPEN = 'demo-open';

interface Begun {
  token: string;
  childToken: string;
}

/** The words and addresses the page was built with (`dialog[data-demo]`'s data). */
interface Words {
  play?: string;
  parents?: string;
  invalid?: string;
  failed?: string;
  starting?: string;
  signIn?: string;
  confirm?: string;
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

/** One email form — the window's or the first screen's: checks the address, starts the demo, says what went wrong. */
function wireForm(form: HTMLFormElement, api: string, words: Words, game: () => string | null): { reset: () => void; focus: () => void } {
  const input = form.querySelector<HTMLInputElement>('input[type="email"]');
  const error = form.querySelector<HTMLElement>('[data-demo-error]');
  const next = form.querySelector<HTMLAnchorElement>('[data-demo-next]');
  const submit = form.querySelector<HTMLButtonElement>('[data-demo-submit]');
  const submitHtml = submit?.innerHTML ?? '';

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
    if (on) submit.textContent = words.starting ?? '';
    else submit.innerHTML = submitHtml;
  };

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
          window.location.assign(`${gameUrl(words.play ?? '', game())}${DEMO_HANDOFF}${body.token}${DEMO_HANDOFF_SPLIT}${body.childToken}`);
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

  return {
    reset: () => {
      say(null);
      busy(false);
    },
    focus: () => input?.focus(),
  };
}

const plainClick = (e: MouseEvent): boolean => !(e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0);

export function wireDemo(): void {
  const box = document.querySelector<HTMLDialogElement>('dialog[data-demo]');
  const site = siteApi('');
  if (!box || !site) return;
  const words = box.dataset as Words;
  const api = site.replace(/\/api\/site\/?$/, START);
  /** The game the window was opened for (a game's page), or null — the hub. */
  let game: string | null = null;

  const boxForm = box.querySelector('form');
  const windowed = boxForm ? wireForm(boxForm, api, words, () => game) : null;
  box.querySelector('[data-demo-close]')?.addEventListener('click', () => box.close());
  // A tap on the dark around the window closes it.
  box.addEventListener('click', (e) => e.target === box && box.close());
  box.addEventListener('close', () => document.documentElement.classList.remove(DEMO_OPEN));

  // The first screen: the button gives its place to the field.
  const inline = document.querySelector<HTMLElement>('[data-demo-inline]');
  const inlineForm = inline?.querySelector<HTMLFormElement>('form.demo-inline');
  const inlineButton = inline?.querySelector<HTMLAnchorElement>('a[data-demo-start]');
  const inPlace = inlineForm ? wireForm(inlineForm, api, words, () => null) : null;
  inlineButton?.addEventListener('click', (e) => {
    if (!plainClick(e) || !inlineForm || !inPlace) return;
    e.preventDefault();
    // The button stays the same button: same height and size, it only slides aside to make room for the field.
    const from = inlineButton.getBoundingClientRect();
    inline?.classList.add('open');
    inlineButton.hidden = true;
    inlineForm.hidden = false;
    document.documentElement.classList.add(DEMO_OPEN);
    inPlace.reset();
    inPlace.focus();
    slideAside(inlineForm.querySelector<HTMLElement>('[data-demo-submit]'), from);
  });

  // The other ways in: the window.
  document.querySelectorAll<HTMLAnchorElement>('a[data-demo-start], a[data-trial]').forEach((link) => {
    if (link === inlineButton) return;
    link.addEventListener('click', (e) => {
      if (!plainClick(e) || !windowed) return;
      e.preventDefault();
      game = 'trial' in link.dataset ? new URL(link.href, window.location.href).searchParams.get(GAME_PARAM) : null;
      windowed.reset();
      box.showModal();
      document.documentElement.classList.add(DEMO_OPEN);
      windowed.focus();
    });
  });
}

/** The field's button starts where the first button was and slides to its own place (FLIP: `transform` only). */
function slideAside(button: HTMLElement | null, from: DOMRect): void {
  if (!button || typeof button.animate !== 'function' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const to = button.getBoundingClientRect();
  const dx = from.left - to.left;
  const dy = from.top - to.top;
  if (!dx && !dy) return;
  button.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' });
}
