/**
 * What a visitor does on a page of the site, for Google Analytics (`../docs/architecture/website-code-implementation/analytics.md`):
 *
 *   site_click     any link or button pressed — what it says (`label`), where it leads
 *                  (`target`), in which part of the page (`section`)
 *   scroll_depth   the page scrolled past 25 / 50 / 75 / 90 % (`percent`), once each
 *   section_view   a part of the page (`section`) was half on screen, once each
 *
 * Nothing a visitor types is read: a label is the text of the pressed element itself,
 * and a link's query string (where a code or an e-mail could hide) is cut off.
 */
import { AnalyticsEvent, AnalyticsParam, type AnalyticsEventName, type AnalyticsParams } from '@pulsar/analytics';

type Track = (event: AnalyticsEventName, params?: AnalyticsParams) => void;

const MAX_LABEL = 60;
const DEPTHS = [25, 50, 75, 90] as const;

/** The part of the page an element is in: its section's id, or the page's header / footer. */
function sectionOf(element: Element): string {
  const part = element.closest('section[id], header, footer, nav, [data-section]');
  if (!part) return 'page';
  return part.getAttribute('data-section') ?? (part.id || part.tagName.toLowerCase());
}

/** What a pressed element says: a `data-track` name if it has one, else its visible text or its aria label. */
function labelOf(element: HTMLElement): string {
  const named = element.dataset.track ?? element.getAttribute('aria-label') ?? element.textContent ?? '';
  const text = named.replace(/\s+/g, ' ').trim();
  return (text || element.tagName.toLowerCase()).slice(0, MAX_LABEL);
}

/** Where a link leads, without its query: `/en/pricing`, `#faq`, `play.pulsarkids.com/try`, `instagram.com`. */
function targetOf(element: HTMLElement): string {
  if (!(element instanceof HTMLAnchorElement) || !element.href) return element.tagName.toLowerCase();
  const raw = element.getAttribute('href') ?? '';
  if (raw.startsWith('#')) return raw.slice(0, 60);
  try {
    const url = new URL(element.href);
    if (url.protocol === 'mailto:') return 'mailto';
    if (url.protocol === 'tel:') return 'tel';
    return url.host === window.location.host ? url.pathname : `${url.host}${url.pathname === '/' ? '' : url.pathname}`;
  } catch {
    return 'link';
  }
}

function trackClicks(track: Track): void {
  document.addEventListener(
    'click',
    (event) => {
      const element = (event.target as Element | null)?.closest<HTMLElement>('a, button, summary, [role="button"], [data-track]');
      if (!element) return;
      track(AnalyticsEvent.SiteClick, {
        [AnalyticsParam.Label]: labelOf(element),
        [AnalyticsParam.Target]: targetOf(element),
        [AnalyticsParam.Section]: sectionOf(element),
        [AnalyticsParam.PagePath]: window.location.pathname,
      });
    },
    { capture: true, passive: true },
  );
}

function trackScroll(track: Track): void {
  const reached = new Set<number>();
  let pending = false;
  const measure = (): void => {
    pending = false;
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const percent = scrollable <= 0 ? 100 : (window.scrollY / scrollable) * 100;
    for (const depth of DEPTHS) {
      if (percent < depth || reached.has(depth)) continue;
      reached.add(depth);
      track(AnalyticsEvent.ScrollDepth, { [AnalyticsParam.Percent]: depth, [AnalyticsParam.PagePath]: window.location.pathname });
    }
    if (reached.size === DEPTHS.length) window.removeEventListener('scroll', onScroll);
  };
  const onScroll = (): void => {
    if (pending) return;
    pending = true;
    window.requestAnimationFrame(measure);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
}

function trackSections(track: Track): void {
  if (!('IntersectionObserver' in window)) return;
  const sections = document.querySelectorAll<HTMLElement>('main section[id]:not(#consent), section[id]:not(#consent)');
  if (sections.length === 0) return;
  const seen = new Set<string>();
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const id = (entry.target as HTMLElement).id;
        if (!entry.isIntersecting || seen.has(id)) continue;
        seen.add(id);
        observer.unobserve(entry.target);
        track(AnalyticsEvent.SectionView, { [AnalyticsParam.Section]: id, [AnalyticsParam.PagePath]: window.location.pathname });
      }
    },
    { threshold: 0.5 },
  );
  sections.forEach((section) => observer.observe(section));
}

export function trackInteractions(track: Track): void {
  trackClicks(track);
  trackScroll(track);
  trackSections(track);
}
