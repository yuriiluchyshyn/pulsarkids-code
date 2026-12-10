/**
 * The demo by a parent's email (`docs/specs/features/email-demo-access.feature`, `docs/architecture/demo-access.md`).
 *
 * Every way in — «Спробувати демо ✓» on the first screen and at the end of the main page (`a[data-demo-start]`), a game
 * page's «Грати в цю гру» (`a[data-trial]`, naming its game) — opens one email window (`dialog[data-demo]`). Sent, the
 * window breaks into stars (`starburst.ts`) while the API makes the account; ready, the stars streak away and the
 * parents' cabinet opens. A refusal gathers the stars back into the window, which says why.
 *
 * `POST /api/demo/start` makes an account to be confirmed later, with no child, and its session goes to the cabinet in
 * the fragment (`#demo=<parents'>~`, read by the game's `adoptDemoHandoff`): the form of the first child opens at once
 * (`?add=child`); made, the child's card lights up «Відкрити гру», and a game's page's game is offered there. An address with an account leads to the parents' sign-in; one whose demo was begun
 * elsewhere (or confirmed by the code only) goes straight on to Auth0's one-time code by email for that address
 * (`?otp=1`), where the code is typed. Without this script the links still
 * lead to the sign-up.
 *
 * «Don't want letters» under the address, unticked by default, goes with the address (`mailOffers`) and on the Google
 * button (`?mailOffers=`): unticked is the consent to tips and offers, ticked turns them and the news off.
 */
import { ADD_CHILD_PARAM, ADD_CHILD_VALUE, DEMO_HANDOFF, DEMO_HANDOFF_SPLIT, GAME_PARAM, LANG_PARAM, LOGIN_HINT_PARAM, MAIL_OFFERS_PARAM, OTP_PARAM, gameOfId, sourceOfQuery } from '@pulsar/platform';
import { readSource } from '@pulsar/platform/browser';
import { localGameOrigin } from './portals.ts';
import { burst } from './starburst.ts';
import { siteApi } from './visitor.ts';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
/** The API's address of the demo, beside the site's own (`/api/site`). */
const START = '/api/demo/start';
/** On the page while the email window is open: the falling star rests (`cue.ts`). */
export const DEMO_OPEN = 'demo-open';

interface Begun {
  token: string;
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

/**
 * Where a begun demo opens: the parents' cabinet with the form of the first child (`?add=child`) — the parents make
 * their child, and then the cabinet lights up «Відкрити гру». A game's page passes its game on (`?game=`), and the
 * cabinet offers to open that very game once the child is there.
 */
function cabinetUrl(parents: string, game: string | null): string {
  const local = localGameOrigin();
  const url = new URL(local ? `${local}/parent` : `${parents.replace(/\/+$/, '')}/parent`);
  url.searchParams.set(ADD_CHILD_PARAM, ADD_CHILD_VALUE);
  const ref = gameOfId(game);
  if (ref) url.searchParams.set(GAME_PARAM, `${ref.module}:${ref.sub}`);
  url.searchParams.set(LANG_PARAM, document.documentElement.lang);
  return url.toString();
}

/**
 * The parents' login with the address filled in: for a demo begun elsewhere (`code`) — Auth0's one-time code by email
 * (`?otp=1`, six digits, no password); for a confirmed account — its sign-in (password or Google).
 */
function parentsUrl(parents: string, email: string, code: boolean): string {
  const local = localGameOrigin();
  const url = new URL(local ? `${local}/parent-login` : `${parents.replace(/\/+$/, '')}/parent-login`);
  if (code) url.searchParams.set(OTP_PARAM, '1');
  url.searchParams.set(LOGIN_HINT_PARAM, email);
  url.searchParams.set(LANG_PARAM, document.documentElement.lang);
  return url.toString();
}

/** Warms the game's page while the stars fly (the document only; the sessions go in the fragment later). */
function prefetch(url: string): void {
  const link = document.createElement('link');
  link.rel = 'prefetch';
  link.href = url;
  document.head.append(link);
}

const plainClick = (e: MouseEvent): boolean => !(e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0);

export function wireDemo(): void {
  const box = document.querySelector<HTMLDialogElement>('dialog[data-demo]');
  const site = siteApi('');
  const form = box?.querySelector('form');
  if (!box || !site || !form) return;
  const words = box.dataset as Words;
  const api = site.replace(/\/api\/site\/?$/, START);
  /** The game the window was opened for (a game's page), or null — the hub. */
  let game: string | null = null;
  /** The stars of the last sending, until the page leaves or the window is back. */
  let stars: ReturnType<typeof burst> | null = null;

  const input = form.querySelector<HTMLInputElement>('input[type="email"]');
  const error = form.querySelector<HTMLElement>('[data-demo-error]');
  const next = form.querySelector<HTMLAnchorElement>('[data-demo-next]');
  const submit = form.querySelector<HTMLButtonElement>('[data-demo-submit]');
  const submitHtml = submit?.innerHTML ?? '';
  const noLetters = form.querySelector<HTMLInputElement>('[data-demo-no-letters]');
  const google = form.querySelector<HTMLAnchorElement>('a.btn-google');
  /** The tick's answer as the API takes it: true — tips and offers are welcome. */
  const mailOffers = (): boolean => !noLetters?.checked;
  const markGoogle = (): void => {
    if (!google || !noLetters) return;
    const url = new URL(google.href);
    url.searchParams.set(MAIL_OFFERS_PARAM, mailOffers() ? '1' : '0');
    google.href = url.href;
  };
  noLetters?.addEventListener('change', markGoogle);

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
  const open = (again: boolean): void => {
    box.classList.toggle('demo-reformed', again);
    // The portal links are pointed at their portals by now: the Google button carries the tick from the start.
    markGoogle();
    box.showModal();
    document.documentElement.classList.add(DEMO_OPEN);
  };

  box.querySelector('[data-demo-close]')?.addEventListener('click', () => box.close());
  // A tap on the dark around the window closes it.
  box.addEventListener('click', (e) => e.target === box && box.close());
  box.addEventListener('close', () => {
    // The window closes under the stars too: the falling star rests while they fly.
    if (!stars) document.documentElement.classList.remove(DEMO_OPEN);
  });
  // Back from the game by the browser's «back» (the back/forward cache): the page as it was before the window.
  window.addEventListener('pageshow', (e) => {
    if (!e.persisted || !stars) return;
    stars.dispose();
    stars = null;
    busy(false);
    document.documentElement.classList.remove(DEMO_OPEN);
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (stars) return;
    const email = input?.value.trim() ?? '';
    if (!EMAIL.test(email)) {
      say(words.invalid ?? '');
      input?.focus();
      return;
    }
    busy(true);
    say(null);
    const target = cabinetUrl(words.parents ?? '', game);
    prefetch(target);
    const flying = burst(box, words.starting ?? '');
    stars = flying;
    document.documentElement.classList.add(DEMO_OPEN);
    const source = sourceOfQuery(window.location.search) ?? readSource();
    const lang = document.documentElement.lang;
    const begun = fetch(api, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept-Language': lang },
      body: JSON.stringify({ email, lang, ...(source ? { source } : {}), ...(noLetters ? { mailOffers: mailOffers() } : {}) }),
    }).then(async (res) => ({ ok: res.ok, body: (await res.json().catch(() => ({}))) as Partial<Begun> & { error?: string; message?: string; byCode?: boolean } }));

    // The stars fly for their whole flight however fast the API answers; then they leave, or come back.
    Promise.all([begun, flying.settled])
      .then(async ([{ ok, body }]) => {
        if (ok && body.token) {
          await flying.warp();
          window.location.assign(`${target}${DEMO_HANDOFF}${body.token}${DEMO_HANDOFF_SPLIT}`);
          return;
        }
        const parents = words.parents ?? '';
        // A demo begun elsewhere, or an account confirmed by the code by email only (`byCode`, no password to sign in
        // with): there is nothing to choose here, so the stars leave for Auth0's code by email for this address at once.
        if (body.error === 'demo_exists' || (body.error === 'account_exists' && body.byCode)) {
          await flying.warp();
          window.location.assign(parentsUrl(parents, email, true));
          return;
        }
        // The API's own words say what happened, in the page's language; the button leads on.
        if (body.error === 'account_exists') say(body.message ?? '', { href: parentsUrl(parents, email, false), text: words.signIn ?? '' });
        else if (body.error === 'invalid_email') say(words.invalid ?? '');
        else say(body.message ?? words.failed ?? '');
        await back(flying);
      })
      .catch(async () => {
        say(words.failed ?? '');
        await back(flying);
      });
  });

  /** The stars gather into the window, which is there again with what went wrong. */
  const back = async (flying: ReturnType<typeof burst>): Promise<void> => {
    busy(false);
    await flying.gather();
    stars = null;
    open(true);
  };

  // Every way in: the window.
  document.querySelectorAll<HTMLAnchorElement>('a[data-demo-start], a[data-trial]').forEach((link) => {
    link.addEventListener('click', (e) => {
      if (!plainClick(e)) return;
      e.preventDefault();
      game = 'trial' in link.dataset ? new URL(link.href, window.location.href).searchParams.get(GAME_PARAM) : null;
      say(null);
      busy(false);
      open(false);
      input?.focus();
    });
  });
}
