/**
 * The language menu. A language picked here is a choice to keep: it is
 * remembered where the game reads it too, and «/» sends a returning visitor
 * to their language (`scripts/aws/Caddyfile`).
 */
import { rememberLangChoice } from '@pulsar/platform/browser';
import { visitor } from './visitor.ts';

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

export function wireLanguageMenu(): void {
  document.querySelectorAll<HTMLAnchorElement>('a[data-lang]').forEach((link) => {
    link.addEventListener('click', () => rememberLangChoice(link.dataset.lang ?? document.documentElement.lang));
  });

  void offerOnlyWhatIsHere();

  // The bar's menus (the languages, «Sign in», ☰ on a phone) close on a tap outside them; ☰ also on a tap on one of its links.
  const menus = [...document.querySelectorAll<HTMLDetailsElement>('.langs, .signin, .menu')];
  document.addEventListener('click', (e) => {
    const target = e.target as Element;
    menus.forEach((menu) => {
      if (menu.open && (!menu.contains(target) || (menu.classList.contains('menu') && target.closest('a')))) menu.open = false;
    });
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') menus.forEach((menu) => (menu.open = false));
  });
}
