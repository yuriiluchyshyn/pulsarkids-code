import { useEffect } from 'react';
import { DEFAULT_LANG, isLang, type LangCode } from '@/core/language';
import { voice } from './voice';

/**
 * «Tap-to-Read» (PRD v4.1 §1.1): a child who cannot read yet taps any piece of
 * plain text — a heading, a caption, a label, a badge, a sum — and hears it.
 *
 * - **Controls are never read.** A button, a link, a field, a list, a switch, a
 *   slider, a drop target, a draggable card — and anything drawn as tappable
 *   (`cursor: pointer` / `grab`, which every clickable card of ours has) — only
 *   does its own job. `data-no-read` opts a piece of text out.
 * - **What is said** is the element's `data-read` when it has one (a spoken form
 *   that differs from the written one), else its visible text.
 * - **A new tap cuts the phrase of the tap before** (`voice.speak` cancels).
 *   A phrase the GAME is saying (a task, a help) is left to its end — the
 *   product's rule «a help that has started being said is said to its end».
 * - **Feedback**: the text gets a soft golden ring while it is read
 *   (`.tap-reading` in `styles/global.css`).
 *
 * The voices already reading by themselves (the task, the hints, the facts)
 * are not touched by this.
 */

/** Elements whose tap belongs to them, not to reading. */
const CONTROLS = [
  'button',
  'a[href]',
  'input',
  'select',
  'textarea',
  'option',
  'summary',
  'label:has(input, select, textarea)',
  '[role="button"]',
  '[role="link"]',
  '[role="checkbox"]',
  '[role="radio"]',
  '[role="switch"]',
  '[role="tab"]',
  '[role="option"]',
  '[role="slider"]',
  '[role="menuitem"]',
  '[role="combobox"]',
  '[contenteditable]',
  '[data-drop]',
  '[draggable="true"]',
  '[data-no-read]',
].join(',');

/** Text elements that are read as a whole. */
const TEXTS = 'h1,h2,h3,h4,h5,h6,p,label,li,dt,dd,figcaption,caption,th,td,[data-read]';

/** Longer than this is not a label but a page — not read by a tap. */
const MAX_CHARS = 600;

const READING_CLASS = 'tap-reading';

/** The control a tap on `target` belongs to, if any (pure of React; exported for tests in a DOM). */
export function controlOf(target: Element): Element | null {
  const control = target.closest(CONTROLS);
  if (control) return control;
  // Our clickable cards are `<div onClick>`; they all show a hand (cursor is inherited by their text).
  const cursor = window.getComputedStyle(target).cursor;
  return cursor === 'pointer' || cursor === 'grab' || cursor === 'grabbing' ? target : null;
}

/** The text element a tap on `target` reads, if any. */
export function readableOf(target: Element): HTMLElement | null {
  const text = target.closest<HTMLElement>(TEXTS);
  if (text) return text;
  // A bare `<span>` / `<div>` with words of its own (a badge, a number).
  const own = Array.from(target.childNodes).some((n) => n.nodeType === Node.TEXT_NODE && n.textContent?.trim());
  return own && target instanceof HTMLElement ? target : null;
}

/** What is said for `el`: its spoken form, else what is seen. */
export function wordsOf(el: HTMLElement): string {
  return (el.dataset.read ?? el.innerText ?? el.textContent ?? '').replace(/\s+/g, ' ').trim();
}

/** The language a piece of text is in: its own `lang`, else the page's. */
function langOf(el: Element): LangCode {
  const code = (el.closest('[lang]')?.getAttribute('lang') ?? document.documentElement.lang).split('-')[0].toLowerCase();
  return isLang(code) ? code : DEFAULT_LANG;
}

let lit: HTMLElement | null = null;
/** The phrase of the latest tap, while it sounds (0 — none). */
let reading = 0;
let taps = 0;

function unlight(): void {
  lit?.classList.remove(READING_CLASS);
  lit = null;
}

function onTap(event: MouseEvent): void {
  const target = event.target;
  if (!(target instanceof Element) || event.button !== 0) return;
  // Text being selected is not a tap.
  if (window.getSelection()?.toString()) return;
  if (controlOf(target)) return;
  const el = readableOf(target);
  if (!el || el.closest(CONTROLS)) return;
  const words = wordsOf(el);
  if (!words || words.length > MAX_CHARS || !/\p{L}|\p{N}/u.test(words)) return;
  if (!voice.allowed()) return;
  // The game's own phrase (a task, a help) is said to its end; a phrase of an earlier tap is cut.
  if (voice.busy && reading === 0) return;
  unlight();
  lit = el;
  el.classList.add(READING_CLASS);
  const tap = ++taps;
  voice.speak(
    words,
    () => {
      // A cut phrase reports its end when the next one starts: only the latest tap's end counts.
      if (tap !== taps) return;
      reading = 0;
      if (lit === el) unlight();
    },
    langOf(el),
  );
  if (tap === taps && voice.busy) reading = tap;
}

/** Turns tap-to-read on while `enabled` (the child's screens). */
export function useTapToRead(enabled: boolean): void {
  useEffect(() => {
    if (!enabled) return;
    document.addEventListener('click', onTap);
    return () => {
      document.removeEventListener('click', onTap);
      unlight();
    };
  }, [enabled]);
}
