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
 *   that differs from the written one), else its visible text — in the language
 *   of `data-read-lang` when the spoken form is in another one.
 * - **What is read is what is under the finger** — also a word drawn in an SVG
 *   (a clock's numbers, a label on a picture), and a text that lets taps pass
 *   through it (`pointer-events: none`, so the tap lands on what is behind it).
 * - **A tap is a finger put down and lifted in place** (`pointerdown` →
 *   `pointerup`, not `click`): iOS Safari sends no `click` for a tap on plain
 *   text unless something on the way listens to it, so text in a sheet portalled
 *   to `<body>` stayed silent; a scroll or a drag is not a tap.
 * - **A new tap cuts whatever is being said** — the phrase of the tap before, a
 *   task being read out, an intro, a name. Only a firm phrase is left to its end
 *   (`voice.firm`: a help, a fact — «a help that has started being said is said
 *   to its end»); a tap meanwhile reads nothing.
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

/** A finger that moved further than this (px) or stayed longer than this (ms) did not tap. */
const TAP_SLOP_PX = 12;
const TAP_MAX_MS = 900;

/** How many text nodes are looked through for the one under the finger. */
const MAX_NODES = 400;

const READING_CLASS = 'tap-reading';

/** The control a tap on `target` belongs to, if any (pure of React; exported for tests in a DOM). */
export function controlOf(target: Element): Element | null {
  const control = target.closest(CONTROLS);
  if (control) return control;
  // Our clickable cards are `<div onClick>`; they all show a hand (cursor is inherited by their text).
  const cursor = window.getComputedStyle(target).cursor;
  return cursor === 'pointer' || cursor === 'grab' || cursor === 'grabbing' ? target : null;
}

/** `el` has words of its own, not only in its children (a badge, a number). */
function hasOwnWords(el: Element): boolean {
  return Array.from(el.childNodes).some((n) => n.nodeType === Node.TEXT_NODE && n.textContent?.trim());
}

/** The text element `target` is a part of, if any. */
function textOf(target: Element): Element | null {
  return target.closest(TEXTS) ?? target.closest('text') ?? (hasOwnWords(target) ? target : null);
}

/**
 * The words lying under the point (x, y) inside `box` — for a text that lets taps
 * through (`pointer-events: none`), whose tap lands on the box behind it.
 */
function textUnder(box: Element, x: number, y: number): Element | null {
  const walker = document.createTreeWalker(box, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  for (let n = walker.nextNode(), seen = 0; n && seen < MAX_NODES; n = walker.nextNode(), seen++) {
    if (!n.textContent?.trim()) continue;
    range.selectNodeContents(n);
    const hit = Array.from(range.getClientRects()).some((r) => x >= r.left && x <= r.right && y >= r.top && y <= r.bottom);
    if (hit && n.parentElement) return textOf(n.parentElement) ?? n.parentElement;
  }
  return null;
}

/** The text element a tap on `target` at (x, y) reads, if any. */
export function readableOf(target: Element, x?: number, y?: number): Element | null {
  return textOf(target) ?? (x !== undefined && y !== undefined ? textUnder(target, x, y) : null);
}

/** What is said for `el`: its spoken form, else what is seen. */
export function wordsOf(el: Element): string {
  const said = (el as HTMLElement | SVGElement).dataset?.read;
  const seen = el instanceof HTMLElement ? el.innerText : el.textContent;
  return (said ?? seen ?? el.textContent ?? '').replace(/\s+/g, ' ').trim();
}

/**
 * The language a piece of text is read in: the language of its spoken form (`data-read-lang` — a task shown in the
 * game's language and said in the voice's), else its own `lang`, else the page's.
 */
function langOf(el: Element): LangCode {
  const said = (el as HTMLElement | SVGElement).dataset?.readLang;
  const code = (said || el.closest('[lang]')?.getAttribute('lang') || document.documentElement.lang).split('-')[0].toLowerCase();
  return isLang(code) ? code : DEFAULT_LANG;
}

let lit: Element | null = null;
let taps = 0;

function unlight(): void {
  lit?.classList.remove(READING_CLASS);
  lit = null;
}

/** Reads the text under a tap on `target` at (x, y), if there is one to read. */
function readAt(target: Element, x: number, y: number): void {
  // Text being selected is not a tap.
  if (window.getSelection()?.toString()) return;
  if (controlOf(target)) return;
  const el = readableOf(target, x, y);
  if (!el || el.closest(CONTROLS)) return;
  const words = wordsOf(el);
  if (!words || words.length > MAX_CHARS || !/\p{L}|\p{N}/u.test(words)) return;
  if (!voice.allowed()) return;
  // A help or a fact is said to its end; anything else gives way to what the child asked to hear.
  if (voice.firm) return;
  unlight();
  lit = el;
  el.classList.add(READING_CLASS);
  const tap = ++taps;
  voice.speak(
    words,
    () => {
      // A cut phrase reports its end when the next one starts: only the latest tap's end counts.
      if (tap === taps && lit === el) unlight();
    },
    langOf(el),
  );
}

/** Where the finger went down — a tap only if it is lifted near there, soon. */
let down: { id: number; target: Element; x: number; y: number; at: number } | null = null;

function onDown(event: PointerEvent): void {
  down = null;
  if (!event.isPrimary || (event.pointerType === 'mouse' && event.button !== 0)) return;
  if (!(event.target instanceof Element)) return;
  down = { id: event.pointerId, target: event.target, x: event.clientX, y: event.clientY, at: event.timeStamp };
}

function onUp(event: PointerEvent): void {
  const tap = down;
  down = null;
  if (!tap || tap.id !== event.pointerId || !tap.target.isConnected) return;
  if (Math.hypot(event.clientX - tap.x, event.clientY - tap.y) > TAP_SLOP_PX || event.timeStamp - tap.at > TAP_MAX_MS) return;
  readAt(tap.target, tap.x, tap.y);
}

function onCancel(): void {
  down = null;
}

/** Turns tap-to-read on while `enabled` (the child's screens). */
export function useTapToRead(enabled: boolean): void {
  useEffect(() => {
    if (!enabled) return;
    document.addEventListener('pointerdown', onDown, { passive: true });
    document.addEventListener('pointerup', onUp, { passive: true });
    document.addEventListener('pointercancel', onCancel, { passive: true });
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('pointerup', onUp);
      document.removeEventListener('pointercancel', onCancel);
      down = null;
      unlight();
    };
  }, [enabled]);
}
