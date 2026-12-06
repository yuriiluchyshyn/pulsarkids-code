/**
 * The demo button of the bar (`a[data-bar-demo]`, header.css): it slides into the bar once the first screen's
 * «Спробувати демо» has scrolled up out of sight, and leaves again while any demo button of the page is in view — so
 * there is always one way to the demo on the screen, never two. It opens the same email window (`demo.ts`).
 */
export function wireBarDemo(): void {
  const button = document.querySelector<HTMLAnchorElement>('a[data-bar-demo]');
  const header = button?.closest('header');
  const hero = document.querySelector<HTMLElement>('main a[data-demo-start]');
  if (!button || !header || !hero || !('IntersectionObserver' in window)) return;
  const others = Array.from(document.querySelectorAll<HTMLElement>('main a[data-demo-start]'));
  const seen = new Set<Element>();

  const update = (): void => {
    const on = seen.size === 0 && hero.getBoundingClientRect().bottom < header.getBoundingClientRect().bottom;
    header.classList.toggle('demo-on', on);
    button.toggleAttribute('aria-hidden', !on);
    button.tabIndex = on ? 0 : -1;
  };

  // A button hidden under the sticky bar counts as out of sight.
  const barBottom = Math.round(header.getBoundingClientRect().bottom);
  const watch = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => (entry.isIntersecting ? seen.add(entry.target) : seen.delete(entry.target)));
      update();
    },
    { rootMargin: `-${barBottom}px 0px 0px 0px` },
  );
  others.forEach((el) => watch.observe(el));
}
