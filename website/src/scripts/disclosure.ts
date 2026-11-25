/**
 * How the page's `<details>` open and close with motion, in every browser — iOS Safari too, which animates neither
 * a `<details>`' height (`interpolate-size`) nor anything on closing (a closed `<details>` hides its content at once).
 *
 * - **The bar's menus** (☰, «Sign in», the language) open with their CSS animation (`menu-in`); closing first plays
 *   `menu-out` (the class `closing`), and only then the `<details>` closes. `closeMenu` is the one way to close one.
 * - **A parents' question** (`.faq-item`) slides open and shut: its height goes from the question's to the whole
 *   card's and back (Web Animations), the answer fading in and out with it.
 *
 * With «reduce motion» asked for, everything opens and closes at once.
 */
const still = (): boolean => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** How long a menu takes to fold away — the length of `menu-out` in `styles/langs.css`. */
const MENU_OUT_MS = 160;
/** How long a question takes to slide open or shut. */
const SLIDE_MS = 320;
const SLIDE_EASING = 'cubic-bezier(0.4, 0, 0.2, 1)';

/** Closes a bar menu: it folds away first, then it is closed. */
export function closeMenu(menu: HTMLDetailsElement): void {
  if (!menu.open || menu.classList.contains('closing')) return;
  if (still()) {
    menu.open = false;
    return;
  }
  menu.classList.add('closing');
  window.setTimeout(() => {
    menu.classList.remove('closing');
    menu.open = false;
  }, MENU_OUT_MS);
}

/** A tap on an open menu's button folds it away instead of shutting it at once. */
export function wireMenuButtons(menus: HTMLDetailsElement[]): void {
  menus.forEach((menu) => {
    menu.querySelector(':scope > summary')?.addEventListener('click', (event) => {
      if (!menu.open) return;
      event.preventDefault();
      closeMenu(menu);
    });
  });
}

/** One question that slides open and shut. */
function slide(item: HTMLDetailsElement): void {
  const summary = item.querySelector<HTMLElement>(':scope > summary');
  if (!summary || typeof item.animate !== 'function') return;
  let running: Animation | null = null;
  summary.addEventListener('click', (event) => {
    if (still()) return;
    event.preventDefault();
    // A tap in the middle of a slide turns it round from where it is.
    const opening = !item.open || item.classList.contains('closing');
    const from = item.getBoundingClientRect().height;
    running?.cancel();
    item.classList.toggle('closing', !opening);
    item.open = true;
    const border = item.offsetHeight - item.clientHeight;
    const to = opening ? item.getBoundingClientRect().height : summary.getBoundingClientRect().height + border;
    item.style.overflow = 'hidden';
    const animation = item.animate({ height: [`${from}px`, `${to}px`] }, { duration: SLIDE_MS, easing: SLIDE_EASING });
    running = animation;
    animation.onfinish = () => {
      running = null;
      item.style.overflow = '';
      if (!opening) {
        item.open = false;
        item.classList.remove('closing');
      }
    };
  });
}

/** Every parents' question on the page slides. */
export function wireQuestions(): void {
  document.querySelectorAll<HTMLDetailsElement>('details.faq-item').forEach(slide);
}
