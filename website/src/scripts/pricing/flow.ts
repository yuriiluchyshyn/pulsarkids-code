/**
 * The window of prices. Every page opens it from its «Ціни» links
 * (`src/scripts/pricing-links.ts`); the page of prices also draws the plans in
 * itself. It shows the plans with the visitor's region's prices (Stripe's,
 * by `GET /api/site/plans`), the period and how many children.
 *
 * Paying is not done here: The one button leads to the parents' sign-in
 * with the choice in the link (`queryOfOffer` of `@pulsar/platform` — and a
 * promotion code the visitor came with, `?offer=…`). Once signed in, the game's
 * paywall opens at the payment of that plan (`game/src/components/paywall`).
 */
import { LANG_PARAM, OFFER_PARAMS, SIGNUP_PARAM, queryOfOffer } from '@pulsar/platform';
import { rememberLangChoice } from '@pulsar/platform/browser';
import { firstPicked, firstView, MAX_CHILDREN, childrenIncluded, paidPlan, renderGo, renderGrid, renderPlans, say, type Catalog, type Period, type Picked, type View, type Words } from '../../plans.ts';
import { siteApi } from '../visitor.ts';

const esc = (text: string): string => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/**
 * On a phone another plan opens and the one before closes: what moves slides from where it stood (transform only), instead
 * of jumping. Called before the change; the answer is called after it.
 */
function slideFrom(parts: HTMLElement[]): () => void {
  if (window.innerWidth >= 1100 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return () => undefined;
  const before = parts.map((part) => part.getBoundingClientRect().top);
  return () =>
    parts.forEach((part, i) => {
      const dy = before[i] - part.getBoundingClientRect().top;
      if (Math.abs(dy) > 1) part.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: 380, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' });
    });
}

class PricingFlow {
  private readonly lang = document.documentElement.lang;
  private readonly words = JSON.parse(document.getElementById('pricing-words')?.textContent ?? '{}') as Words;
  private catalog: Catalog | null = null;
  private view: View | null = null;
  /** The plan chosen on the cards; the button under them goes on with it. */
  private picked: Picked = 'paid';
  private loading: Promise<void> | null = null;
  private dialog: HTMLDialogElement | null = null;
  private inline: HTMLElement | null = null;

  /** The plans from the API, once per page. */
  load(): Promise<void> {
    this.loading ??= (async () => {
      const url = siteApi('/plans');
      if (!url) return;
      try {
        const response = await fetch(url);
        if (!response.ok) throw new Error(String(response.status));
        this.catalog = (await response.json()) as Catalog;
        this.view = firstView(this.catalog);
        if (this.catalog.plans.length) this.picked = firstPicked(this.catalog);
      } catch {
        this.catalog = { country: null, region: null, regions: [], plans: [] };
      }
    })();
    return this.loading;
  }

  /** Draw the plans into a part of the page too (the page of prices); the window then opens at the payment. */
  async mountInline(container: HTMLElement): Promise<void> {
    this.inline = container;
    this.listen(container);
    await this.load();
    container.innerHTML = renderPlans(this.catalog, this.view, this.lang, this.words, this.picked);
  }

  /** Open the window at the plans. */
  async open(): Promise<void> {
    this.show();
    await this.load();
    this.render();
  }

  // ---- the window ----------------------------------------------------------

  private ensureDialog(): HTMLDialogElement {
    if (this.dialog) return this.dialog;
    const dialog = document.createElement('dialog');
    dialog.className = 'pricing-modal';
    dialog.setAttribute('aria-labelledby', 'pricing-modal-title');
    dialog.innerHTML = `<div class="pricing-modal-head"><h2 id="pricing-modal-title">${esc(say(this.words, 'modalTitle'))}</h2><button type="button" class="letter-close" data-close aria-label="${esc(say(this.words, 'close'))}">✕</button></div><div class="pricing-modal-body"></div>`;
    document.body.appendChild(dialog);
    dialog.addEventListener('click', (e) => {
      if ((e.target as HTMLElement).closest('[data-close]')) this.close();
    });
    // A tap on the dimmed page around the window lands on the dialog itself.
    dialog.addEventListener('mousedown', (e) => {
      if (e.target === dialog) this.close();
    });
    dialog.addEventListener('cancel', (e) => {
      e.preventDefault();
      this.close();
    });
    this.listen(dialog);
    this.dialog = dialog;
    return dialog;
  }

  private show(): void {
    const dialog = this.ensureDialog();
    if (!dialog.open) {
      dialog.classList.remove('closing');
      dialog.showModal();
      document.documentElement.classList.add('letter-on');
    }
    this.render();
  }

  /** Fade the window out, then close it. */
  private close(): void {
    const dialog = this.dialog;
    if (!dialog?.open) return;
    const finish = (): void => {
      dialog.classList.remove('closing');
      dialog.close();
      document.documentElement.classList.remove('letter-on');
    };
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return finish();
    dialog.classList.add('closing');
    dialog.addEventListener('animationend', finish, { once: true });
  }

  private body(): HTMLElement | null {
    return this.dialog?.querySelector<HTMLElement>('.pricing-modal-body') ?? null;
  }

  private render(): void {
    const body = this.body();
    if (!body) return;
    body.innerHTML = renderPlans(this.catalog, this.view, this.lang, this.words, this.picked);
    body.scrollTo?.({ top: 0 });
  }

  /**
   * Both places that show the plans, after a choice changed: the switch of the
   * period stays (its pill slides), the cards are drawn anew and what changed
   * on them fades in.
   */
  private redraw(animate = true): void {
    const { catalog, view } = this;
    if (!catalog || !view) return;
    const places = [this.inline, this.dialog?.open ? this.body() : null];
    for (const place of places) {
      if (!place) continue;
      const seg = place.querySelector<HTMLElement>('.seg');
      if (seg) {
        seg.dataset.period = view.period;
        seg.querySelectorAll<HTMLElement>('[data-period-pick]').forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.periodPick === view.period)));
      }
      const grid = place.querySelector<HTMLElement>('[data-grid]');
      if (grid) grid.innerHTML = renderGrid(catalog, view, this.lang, this.words, animate, this.picked);
    }
  }

  /** Another plan chosen: its card is marked and the button names it; nothing is drawn anew, so the focus stays. */
  private pick(picked: Picked): void {
    const { catalog } = this;
    if (!catalog || picked === this.picked) return;
    this.picked = picked;
    for (const place of [this.inline, this.dialog?.open ? this.body() : null]) {
      if (!place) continue;
      const slide = slideFrom([...place.querySelectorAll<HTMLElement>('[data-pick], [data-go]')]);
      place.querySelectorAll<HTMLElement>('[data-pick]').forEach((card) => {
        const on = card.dataset.pick === picked;
        card.classList.toggle('plan-on', on);
        const radio = card.querySelector<HTMLInputElement>('input[type="radio"]');
        if (radio) radio.checked = on;
      });
      const go = place.querySelector<HTMLElement>('[data-go]');
      if (go) go.innerHTML = renderGo(catalog, this.lang, this.words, picked);
      slide();
    }
  }

  // ---- choices ---------------------------------------------------------------

  private listen(root: HTMLElement): void {
    root.addEventListener('submit', (e) => e.preventDefault());
    root.addEventListener('change', (e) => {
      const radio = e.target as HTMLInputElement;
      if (radio.name === 'plan') this.pick(radio.value as Picked);
    });
    root.addEventListener('click', (e) => {
      const target = e.target as HTMLElement;
      const period = target.closest<HTMLElement>('[data-period-pick]');
      const children = target.closest<HTMLElement>('[data-children]');
      if (period && this.view) {
        this.view = { ...this.view, period: period.dataset.periodPick as Period };
        this.redraw();
      } else if (children && this.view && this.catalog) {
        const next = this.view.children + Number(children.dataset.children);
        this.view = { ...this.view, children: Math.min(MAX_CHILDREN, Math.max(childrenIncluded(this.catalog), next)) };
        this.pick('paid');
        // The prices of the cards stand as they are: only the number of children and what they cost change.
        this.redraw(false);
      } else {
        const start = target.closest<HTMLElement>('[data-start]');
        const card = target.closest<HTMLElement>('[data-pick]');
        if (start) this.start(start.dataset.start === 'free' ? 'free' : start.dataset.start === 'basic' ? 'basic' : 'paid');
        else if (card) this.pick(card.dataset.pick as Picked);
      }
    });
  }

  // ---- on to the sign-in ----------------------------------------------------

  /**
   * The button under the cards: to the parents' sign-in with the choice — the plan, and
   * for the paid one the period, the children and the promotion code the
   * visitor came with; the free one is made theirs once they are signed in.
   * The parents' link of the page already knows where the portal is and
   * carries the visitor's source (`portals.ts`).
   */
  private start(kind: 'paid' | 'basic' | 'free'): void {
    const { catalog, view } = this;
    if (!catalog || !view) return;
    const basic = kind === 'basic' ? paidPlan(catalog, 'basic') : undefined;
    if ((kind === 'paid' && !paidPlan(catalog)) || (kind === 'basic' && !basic)) return;
    const portal = document.querySelector<HTMLAnchorElement>('a[data-portal="parents"]')?.href;
    if (!portal) return;
    const url = new URL(portal);
    url.pathname = '/parent-login';
    const promo = new URLSearchParams(window.location.search).get(OFFER_PARAMS.promo) ?? undefined;
    // Basic is named by its Stripe id: `plan=basic` of older links is the free plan.
    const offer = kind === 'free' ? { plan: 'free' as const } : basic ? { plan: 'paid' as const, planId: basic.id, period: view.period } : { plan: 'paid' as const, period: view.period, children: view.children, promo };
    for (const [name, value] of new URLSearchParams(queryOfOffer(offer))) url.searchParams.set(name, value);
    // A plan chosen here is a new family's way in: always Auth0's sign-up form, never its sign-in.
    url.searchParams.set(SIGNUP_PARAM, '1');
    // Going on from this page, the parent goes on in its language — Auth0, its letters and the cabinet too: remembered
    // here and named in the link (`?lang=`), so the game keeps it even where the two do not share a cookie.
    const lang = document.documentElement.lang;
    rememberLangChoice(lang);
    url.searchParams.set(LANG_PARAM, lang);
    window.location.assign(url.href);
  }
}

let one: PricingFlow | null = null;

/** The page's one window of prices. */
export const pricingFlow = (): PricingFlow => (one ??= new PricingFlow());
