/**
 * The language menu. A language picked here is a choice to keep: it is
 * remembered where the game reads it too, and «/» sends a returning visitor
 * to their language (`scripts/aws/Caddyfile`).
 */
import { LINK_PARAM } from '@pulsar/platform';
import { readLangChoice, rememberLangChoice } from '@pulsar/platform/browser';
import { DEFAULT_LANG, SITE_LANGS, sitePath, type SiteLang } from '../languages.ts';
import { visitor } from './visitor.ts';
import { closeMenu, wireMenuButtons } from './disclosure.ts';

/**
 * The owner may offer only some languages in a country (the admin panel's
 * «Доступність»; the site's API, `GET /api/site/visitor`, tells which). The others leave
 * the menu — never the language of the page being read, and nobody is sent
 * anywhere: a page opened by its address stays, for a reader and a crawler alike.
 * With one language left there is nothing to choose, and the menu goes too.
 */
async function offerOnlyWhatIsHere(): Promise<void> {
  try {
    const offered = (await visitor())?.langs;
    const links = [...document.querySelectorAll<HTMLAnchorElement>('a[data-lang]')];
    // A rule that names none of this site's languages says nothing here.
    if (!Array.isArray(offered) || !links.some((link) => offered.includes(link.dataset.lang ?? ''))) return;
    const here = document.documentElement.lang;
    const left = new Set<string>();
    for (const link of links) {
      const lang = link.dataset.lang ?? '';
      const stays = lang === here || offered.includes(lang);
      (link.closest('li') ?? link).toggleAttribute('hidden', !stays);
      if (stays) left.add(lang);
    }
    document.querySelectorAll('.langs, .menu-head, .menu-langs').forEach((el) => el.toggleAttribute('hidden', left.size < 2));
  } catch {
    /* offline, or the game is down: every language stays */
  }
}

/** The language of a country where we have one of our own; elsewhere the browser's decides (`Caddyfile`). */
const COUNTRY_LANG: Record<string, SiteLang> = { UA: 'uk', PL: 'pl' };

/**
 * The country before the browser. `/` is sent on by `scripts/aws/Caddyfile`, which knows the browser's
 * language but not the country; here, on a language's MAIN page reached from outside the site, a visitor who has
 * chosen no language yet (no `pk_lang`) and is in a country with a language of its own (Ukraine, Poland) is taken to
 * that language's main page — the prices go by the country too, so the page and its prices agree. A choice in the
 * menu is kept and never overruled; inner pages stay what their address says; crawlers ask from abroad and stay.
 */
async function countryFirst(): Promise<void> {
  if (readLangChoice()) return;
  const here = document.documentElement.lang as SiteLang;
  if (window.location.pathname !== `/${sitePath(here)}`) return;
  // An ad's or a campaign's link names its language on purpose (a Ukrainian ad shown in Poland opens `/uk/`): the
  // page keeps it and remembers it as the visitor's choice, so the game and the sign-up speak it too.
  if (campaignLink(window.location.search)) {
    rememberLangChoice(here);
    return;
  }
  try {
    if (document.referrer && new URL(document.referrer).origin === window.location.origin) return;
  } catch {
    /* an unreadable referrer: from outside */
  }
  const answer = await visitor();
  const wanted = answer?.country ? COUNTRY_LANG[answer.country] : undefined;
  if (!wanted || wanted === here || !SITE_LANGS.includes(wanted)) return;
  if (Array.isArray(answer?.langs) && !answer.langs.includes(wanted)) return;
  window.location.replace(`/${wanted === DEFAULT_LANG ? '' : sitePath(wanted)}${window.location.search}${window.location.hash}`);
}

/** Whether the address came from an ad or a campaign: its labels (`utm_*`), an ad's click (`fbclid`, `gclid`) or an owner's link (`l`). */
export const campaignLink = (search: string): boolean => {
  const query = new URLSearchParams(search);
  return [...query.keys()].some((key) => key.startsWith('utm_') || key === 'fbclid' || key === 'gclid' || key === LINK_PARAM);
};

export function wireLanguageMenu(): void {
  void countryFirst();

  document.querySelectorAll<HTMLAnchorElement>('a[data-lang]').forEach((link) => {
    link.addEventListener('click', () => rememberLangChoice(link.dataset.lang ?? document.documentElement.lang));
  });

  void offerOnlyWhatIsHere();

  // The bar's menus (the languages, «Sign in», ☰ on a phone) close on a tap outside them; ☰ also on a tap on one of its links.
  // Every way of closing one folds it away first (`disclosure.ts`).
  const menus = [...document.querySelectorAll<HTMLDetailsElement>('.langs, .signin, .menu')];
  wireMenuButtons(menus);
  document.addEventListener('click', (e) => {
    const target = e.target as Element;
    menus.forEach((menu) => {
      if (menu.open && (!menu.contains(target) || (menu.classList.contains('menu') && target.closest('a')))) closeMenu(menu);
    });
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') menus.forEach(closeMenu);
  });
}
