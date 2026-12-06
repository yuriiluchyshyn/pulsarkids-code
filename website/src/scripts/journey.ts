/**
 * The journey button (`a[data-journey]`, journey.css): fixed at the bottom of the screen, it always leads to the next
 * section of the main page. Which one is decided by the scroll: the last section whose top has come up to the bar is
 * where the visitor is, the one after it is the next stop; past the last section (or at the page's very
 * end) the stop is the start of the page. The stop is written to `data-stop` — the colours follow it in CSS — and the
 * words and icon of that stop get `on`; the words' cell eases to the new words' width, so nothing jumps.
 * On a wide screen, once the page has moved, the button docks into the bar (`docked`): in the middle of the free space
 * between the logo and the sections' links, near the screen's middle — or, if that space is too narrow, it stays at the bottom.
 */
export function wireJourney(): void {
  const button = document.querySelector<HTMLAnchorElement>('a[data-journey]');
  if (!button) return;
  const text = button.querySelector<HTMLElement>('.journey-text');
  const stops = Array.from(button.querySelectorAll<HTMLElement>('.journey-text [data-for]')).map((el) => el.dataset.for ?? '');
  const sections = stops
    .map((id) => document.getElementById(id))
    .filter((el): el is HTMLElement => el !== null);
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let stop = '';
  const wide = window.matchMedia('(min-width: 960px)');
  const logo = document.querySelector<HTMLElement>('header .logo');
  const nav = document.querySelector<HTMLElement>('header nav');

  /** Where the docked button's middle goes: as near the screen's middle as the free space between the logo and the
   *  sections' links allows, or null when the button would not fit there. */
  const dockX = (): number | null => {
    if (!logo || !nav) return null;
    const room = 16;
    const half = ((text?.getBoundingClientRect().width ?? 0) + 70) / 2;
    const from = logo.getBoundingClientRect().right + room + half;
    const to = nav.getBoundingClientRect().left - room - half;
    if (to < from) return null;
    return Math.min(to, Math.max(from, window.innerWidth / 2));
  };

  const dock = (): void => {
    const x = wide.matches && window.scrollY > 24 ? dockX() : null;
    if (x !== null) button.style.setProperty('--dock-x', `${Math.round(x)}px`);
    button.classList.toggle('docked', x !== null);
  };

  const fitWidth = (): void => {
    const shown = text?.querySelector<HTMLElement>('span.on');
    if (text && shown) text.style.width = `${Math.ceil(shown.getBoundingClientRect().width)}px`;
  };

  const show = (next: string): void => {
    if (next === stop) return;
    stop = next;
    button.dataset.stop = next;
    button.href = next === 'top' ? '#' : `#${next}`;
    button.querySelectorAll<HTMLElement>('[data-for]').forEach((el) => {
      const on = el.dataset.for === next;
      // A word that leaves goes up, the one that comes rises from below.
      if (el.tagName === 'SPAN') {
        el.classList.toggle('off', !on && el.classList.contains('on'));
        if (on) el.classList.remove('off');
        el.toggleAttribute('aria-hidden', !on);
      }
      el.classList.toggle('on', on);
    });
    fitWidth();
  };

  const nextStop = (): string => {
    const tall = window.innerHeight;
    const atEnd = window.scrollY + tall >= document.documentElement.scrollHeight - 4;
    if (atEnd) return 'top';
    // The visitor is in the last section whose top has come up to the bar (a short section counts as soon as it
    // reaches the bar, so no stop is skipped on a tall screen).
    const line = (document.querySelector('header')?.getBoundingClientRect().bottom ?? 0) + 48;
    let here = -1;
    sections.forEach((section, i) => {
      if (section.getBoundingClientRect().top <= line) here = i;
    });
    return here + 1 < sections.length ? (sections[here + 1]?.id ?? 'top') : 'top';
  };

  let queued = false;
  const ask = (): void => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      show(nextStop());
      dock();
    });
  };

  button.addEventListener('click', (event) => {
    event.preventDefault();
    const behavior: ScrollBehavior = still ? 'auto' : 'smooth';
    const target = stop === 'top' ? null : document.getElementById(stop);
    if (target) target.scrollIntoView({ behavior, block: 'start' });
    else window.scrollTo({ top: 0, behavior });
  });
  window.addEventListener('scroll', ask, { passive: true });
  window.addEventListener('resize', () => {
    fitWidth();
    ask();
  });
  // The words are measured in the page's own font, once it is in.
  void document.fonts?.ready.then(fitWidth);
  show(nextStop());
  fitWidth();
  dock();
}
