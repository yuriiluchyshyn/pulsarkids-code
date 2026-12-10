import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { useT } from '@/core/translator';
import styles from './InfoTip.module.css';

/** How far a bubble stays from the edge of what it is seen in. */
const EDGE = 10;

/** Where a bubble may be: the screen, less whatever of it a scrolling or clipping box around the «?» cuts off. */
function room(of: HTMLElement): { left: number; right: number; top: number; bottom: number } {
  const seen = { left: 0, right: document.documentElement.clientWidth, top: 0, bottom: window.innerHeight };
  for (let box = of.parentElement; box && box !== document.body; box = box.parentElement) {
    const { overflowX, overflowY } = getComputedStyle(box);
    const rect = box.getBoundingClientRect();
    if (overflowX !== 'visible') {
      seen.left = Math.max(seen.left, rect.left);
      seen.right = Math.min(seen.right, rect.right);
    }
    if (overflowY !== 'visible') {
      seen.top = Math.max(seen.top, rect.top);
      seen.bottom = Math.min(seen.bottom, rect.bottom);
    }
  }
  return seen;
}

/**
 * A small «?» beside the title of a field: a tap opens a bubble with what the field is for, a tap again,
 * a tap elsewhere or Escape closes it. **Every explanation of a field on the grown-ups' pages is this** —
 * never a grey paragraph between the title and the field (the owner's rule, 2026-11-21). What the page
 * must say right now (a status: «saved», «the code did not fit») stays a visible line.
 */
export function InfoTip({ text, label, alert = false }: {
  text: React.ReactNode;
  /** What the field is called, for the button's name. */
  label?: string;
  /** The field has something wrong in it: the «?» turns red, and the bubble says what (`text`). */
  alert?: boolean;
}) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const id = useId();
  const box = useRef<HTMLSpanElement>(null);
  const bubble = useRef<HTMLSpanElement>(null);

  // The bubble is moved until it is whole within what can be seen: sideways, and over the «?» where there is no room under it.
  useLayoutEffect(() => {
    const el = bubble.current;
    if (!open || !el || !box.current) return;
    const put = () => {
      el.style.maxWidth = '';
      el.style.left = '0';
      el.style.top = '';
      el.style.bottom = '';
      const seen = room(el);
      el.style.maxWidth = `${Math.min(320, seen.right - seen.left - 2 * EDGE)}px`;
      const from = box.current!.getBoundingClientRect();
      const { width, height } = el.getBoundingClientRect();
      const left = Math.max(seen.left + EDGE, Math.min(from.left + from.width / 2 - width / 2, seen.right - EDGE - width));
      el.style.left = `${left - from.left}px`;
      if (from.bottom + 8 + height > seen.bottom && from.top - 8 - height > seen.top) {
        el.style.top = 'auto';
        el.style.bottom = 'calc(100% + 8px)';
      }
    };
    put();
    window.addEventListener('resize', put);
    return () => window.removeEventListener('resize', put);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', away);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('pointerdown', away);
      document.removeEventListener('keydown', esc);
    };
  }, [open]);

  return (
    <span ref={box} className={styles.box}>
      <button
        type="button"
        className={alert ? `${styles.button} ${styles.alert}` : styles.button}
        aria-expanded={open}
        aria-controls={id}
        aria-label={label ? t('ui.infoAbout', { name: label }) : t('ui.info')}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setOpen((was) => !was);
        }}
      >
        ?
      </button>
      {open && (
        <span ref={bubble} id={id} role="tooltip" className={styles.bubble}>
          {text}
        </span>
      )}
    </span>
  );
}

/** A title with its «?»: the usual way a field of the grown-ups' pages is headed. */
export function TitleWithInfo({ children, info, label, alert }: { children: React.ReactNode; info: React.ReactNode; label?: string; alert?: boolean }) {
  return (
    <span className={styles.title}>
      <span>{children}</span>
      <InfoTip text={info} alert={alert} label={label ?? (typeof children === 'string' ? children : undefined)} />
    </span>
  );
}
