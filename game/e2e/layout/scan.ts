/**
 * The geometry of a page as a person sees it — rules every correct layout keeps, whatever its design
 * (docs/testing/ui-layout.md, «Інваріанти»). Runs INSIDE the page (`page.evaluate(scanLayout, …)`), so it must
 * stay self-contained: no imports, no closures over this module.
 *
 *   page-overflow  the page scrolls sideways: something sticks out past the screen's right edge (WCAG 1.4.10)
 *   field-row      fields side by side (input, select, textarea) with a different top or height
 *   button-row     buttons side by side in one container with a different top or height
 *   overlap        two controls one over the other (neither inside the other)
 *   clipped-text   text cut off by its box (overflow hidden, no «…», no line clamp)
 *   tap-target     a control on a touch screen smaller than 24 px with a neighbour too close (error, WCAG 2.5.8),
 *                  or smaller than the comfortable size (warn: 44 px Apple HIG for adults, 56 px where a child taps)
 */
export type Severity = 'error' | 'warn';
export interface Violation {
  rule: 'page-overflow' | 'field-row' | 'button-row' | 'overlap' | 'clipped-text' | 'tap-target';
  severity: Severity;
  /** What is wrong, in numbers. */
  detail: string;
  /** Which elements: tag, class, label or text — enough to find them in the code. */
  where: string;
}

export interface ScanOptions {
  /** Pixels two edges may differ and still count as «on one line». */
  tolerance: number;
  /** The comfortable size of a finger's target (Apple HIG 44 pt; Material 48 dp). */
  comfortableTarget: number;
  /** The least size of a target (WCAG 2.2 SC 2.5.8, AA). */
  minimumTarget: number;
}

export const SCAN_DEFAULTS: ScanOptions = { tolerance: 1, comfortableTarget: 44, minimumTarget: 24 };

export function scanLayout(opt: ScanOptions): Violation[] {
  const out: Violation[] = [];
  const vw = document.documentElement.clientWidth;
  const tol = opt.tolerance;

  const name = (el: Element): string => {
    const tag = el.tagName.toLowerCase();
    const cls = typeof el.className === 'string' && el.className ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.') : '';
    const label = el.getAttribute('aria-label') || el.getAttribute('placeholder') || el.getAttribute('name') || (el.textContent || '').trim().replace(/\s+/g, ' ');
    return `${tag}${cls}${label ? ` «${label.slice(0, 40)}»` : ''}`;
  };
  const visible = (el: Element): boolean => {
    const r = el.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) return false;
    // The content of a closed <details>, a parent with display:none / visibility:hidden / opacity:0.
    const check = (el as Element & { checkVisibility?: (o: object) => boolean }).checkVisibility;
    if (check && !check.call(el, { checkOpacity: true, checkVisibilityCSS: true, contentVisibilityAuto: true })) return false;
    for (let p: Element | null = el; p; p = p.parentElement) {
      const cs = getComputedStyle(p);
      if (cs.display === 'none' || Number(cs.opacity) < 0.05) return false;
      if (p.tagName === 'DETAILS' && !(p as HTMLDetailsElement).open && p !== el && !el.matches('summary') && el.closest('summary')?.parentElement !== p) return false;
    }
    if (getComputedStyle(el).visibility === 'hidden') return false;
    return !el.closest('[aria-hidden="true"], [inert]');
  };
  /** A box that scrolls or clips sideways on purpose (a carousel): what is past its edge is not the page's overflow. */
  const clippedSideways = (el: Element): boolean => {
    for (let p = el.parentElement; p && p !== document.body && p !== document.documentElement; p = p.parentElement) {
      const o = getComputedStyle(p).overflowX;
      if (o === 'auto' || o === 'scroll' || o === 'hidden' || o === 'clip') return true;
    }
    return false;
  };
  const sideBySide = (a: DOMRect, b: DOMRect): boolean =>
    a.top < b.bottom - tol && b.top < a.bottom - tol && (a.right <= b.left + tol || b.right <= a.left + tol);
  // With a window open, only the window is in front of the person: what is under it is not checked.
  const dialogs = Array.from(document.querySelectorAll('dialog[open], [role=dialog], [role=alertdialog], [aria-modal=true]')).filter(visible);
  const scope: ParentNode = dialogs.length ? dialogs[dialogs.length - 1] : document;
  const all = (sel: string): Element[] => Array.from(scope.querySelectorAll(sel)).filter(visible);
  /** Fixed or sticky: it floats over the page on purpose, so it may cover what scrolls under it. */
  const floating = (el: Element): boolean => {
    for (let p: Element | null = el; p && p !== document.body; p = p.parentElement) {
      const pos = getComputedStyle(p).position;
      if (pos === 'fixed' || pos === 'sticky') return true;
    }
    return false;
  };

  // page-overflow: report the outermost boxes past the right edge, not every child inside them.
  if (document.documentElement.scrollWidth > vw + tol) {
    const past = Array.from(document.body.querySelectorAll('*')).filter(
      (el) => visible(el) && el.getBoundingClientRect().right > vw + tol && !clippedSideways(el),
    );
    const outer = past.filter((el) => !past.includes(el.parentElement as Element));
    for (const el of outer.slice(0, 5)) {
      const r = el.getBoundingClientRect();
      out.push({ rule: 'page-overflow', severity: 'error', detail: `right edge ${Math.round(r.right)} px > screen ${vw} px`, where: name(el) });
    }
    if (!outer.length) out.push({ rule: 'page-overflow', severity: 'error', detail: `page width ${document.documentElement.scrollWidth} px > screen ${vw} px`, where: 'html' });
  }

  // field-row: fields on one line share the top and the height.
  const fields = all('input:not([type=checkbox]):not([type=radio]):not([type=hidden]):not([type=range]):not([type=file]), select, textarea, [role=combobox]');
  for (let i = 0; i < fields.length; i++) {
    for (let j = i + 1; j < fields.length; j++) {
      const a = fields[i].getBoundingClientRect();
      const b = fields[j].getBoundingClientRect();
      if (!sideBySide(a, b)) continue;
      const dTop = Math.abs(a.top - b.top);
      const dH = Math.abs(a.height - b.height);
      if (dTop > tol || dH > tol) {
        out.push({ rule: 'field-row', severity: 'error', detail: `top differs by ${Math.round(dTop)} px, height by ${Math.round(dH)} px`, where: `${name(fields[i])} | ${name(fields[j])}` });
      }
    }
  }

  // button-row: buttons side by side in one container share the top and the height.
  const buttons = all('button, [role=button], a[class*=button i], a[class*=btn i]');
  for (let i = 0; i < buttons.length; i++) {
    for (let j = i + 1; j < buttons.length; j++) {
      if (buttons[i].parentElement !== buttons[j].parentElement) continue;
      const a = buttons[i].getBoundingClientRect();
      const b = buttons[j].getBoundingClientRect();
      if (!sideBySide(a, b)) continue;
      const dTop = Math.abs(a.top - b.top);
      const dH = Math.abs(a.height - b.height);
      if (dTop > tol || dH > tol) {
        out.push({ rule: 'button-row', severity: 'error', detail: `top differs by ${Math.round(dTop)} px, height by ${Math.round(dH)} px`, where: `${name(buttons[i])} | ${name(buttons[j])}` });
      }
    }
  }

  // overlap: two controls one over the other.
  const controls = all('a[href], button, input:not([type=hidden]), select, textarea, [role=button], [role=link], [role=tab], [role=checkbox], [role=switch]');
  for (let i = 0; i < controls.length; i++) {
    for (let j = i + 1; j < controls.length; j++) {
      const x = controls[i];
      const y = controls[j];
      if (x.contains(y) || y.contains(x)) continue;
      // A control and its own label's input (a hidden checkbox under a drawn switch) is one target.
      if (x.closest('label') && x.closest('label') === y.closest('label')) continue;
      if (floating(x) !== floating(y)) continue;
      const a = x.getBoundingClientRect();
      const b = y.getBoundingClientRect();
      const w = Math.min(a.right, b.right) - Math.max(a.left, b.left);
      const h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
      if (w > 2 && h > 2) {
        out.push({ rule: 'overlap', severity: 'error', detail: `${Math.round(w)}×${Math.round(h)} px over each other`, where: `${name(x)} | ${name(y)}` });
      }
    }
  }

  // clipped-text: a box with its own text that hides part of it.
  for (const el of all('body *')) {
    const own = Array.from(el.childNodes).some((n) => n.nodeType === Node.TEXT_NODE && (n.textContent || '').trim());
    if (!own) continue;
    const cs = getComputedStyle(el);
    const hidesX = (cs.overflowX === 'hidden' || cs.overflowX === 'clip') && cs.textOverflow !== 'ellipsis';
    const hidesY = (cs.overflowY === 'hidden' || cs.overflowY === 'clip') && cs.getPropertyValue('-webkit-line-clamp') === 'none';
    if (hidesX && el.scrollWidth > el.clientWidth + tol) {
      out.push({ rule: 'clipped-text', severity: 'error', detail: `text ${el.scrollWidth} px wide in a box of ${el.clientWidth} px`, where: name(el) });
    } else if (hidesY && el.scrollHeight > el.clientHeight + tol + 2) {
      out.push({ rule: 'clipped-text', severity: 'error', detail: `text ${el.scrollHeight} px high in a box of ${el.clientHeight} px`, where: name(el) });
    }
  }

  // tap-target: only where the screen is touched.
  if (matchMedia('(pointer: coarse)').matches) {
    for (const el of controls) {
      // A link inside a sentence is exempt (WCAG 2.5.8, «inline»).
      if (el.tagName === 'A' && Array.from(el.parentElement?.childNodes ?? []).some((n) => n.nodeType === Node.TEXT_NODE && (n.textContent || '').trim())) continue;
      // A checkbox or radio inside its label: the label is the target.
      if (el.matches('input[type=checkbox], input[type=radio]') && el.closest('label')) continue;
      const r = el.getBoundingClientRect();
      const small = Math.min(r.width, r.height);
      // WCAG 2.5.8 spacing exception: a smaller target passes when a circle of 24 px around its centre touches
      // no other target — then it is a warning (too small for a child's finger), not an error.
      const cx = (r.left + r.right) / 2;
      const cy = (r.top + r.bottom) / 2;
      const spaced = controls.every((o) => {
        if (o === el || o.contains(el) || el.contains(o)) return true;
        const b = o.getBoundingClientRect();
        const dx = Math.max(b.left - cx, 0, cx - b.right);
        const dy = Math.max(b.top - cy, 0, cy - b.bottom);
        return Math.hypot(dx, dy) >= opt.minimumTarget / 2;
      });
      if (small < opt.minimumTarget && !spaced) {
        out.push({ rule: 'tap-target', severity: 'error', detail: `${Math.round(r.width)}×${Math.round(r.height)} px < ${opt.minimumTarget} px`, where: name(el) });
      } else if (small < opt.comfortableTarget) {
        out.push({ rule: 'tap-target', severity: 'warn', detail: `${Math.round(r.width)}×${Math.round(r.height)} px < ${opt.comfortableTarget} px`, where: name(el) });
      }
    }
  }

  return out;
}
