/**
 * The journey button (`a[data-journey]`, journey.css): a quiet pill fixed at the bottom of the screen that names what
 * comes next on the main page and leads there. Which section that is is decided by the scroll: the last section whose
 * top has come up to the bar is where the visitor is, the one after it is the next stop; past the last section (or at
 * the page's very end) the stop is the start of the page. The stop is written to `data-stop` and its words get `on`;
 * the words' cell eases to the new words' width, so nothing jumps. It stays at the bottom: the bar holds the demo
 * button (`bar-demo.ts`), the one that sells.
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
}
