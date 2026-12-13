import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import { createPortal } from 'react-dom';
import { cn } from '@/core/utils/cn';
import styles from './Select.module.css';

export interface SelectOption<T extends string | number> {
  value: T;
  label: string;
}

/** How tall the list may be, and how far it stays from the screen's edges. */
const LIST_MAX = 320;
const EDGE = 8;
/** Letters typed within this long are one word to look for. */
const TYPING_MS = 700;

/**
 * The drop-down of the grown-ups' pages, in our own look. The focus stays on the button: arrows, Home, End and typed
 * letters move along the list, Enter chooses, Escape closes the list alone (not the window it is in).
 */
export function Select<T extends string | number>({ value, options, label, onChange, className, placeholder, invalid }: {
  /** Null — nothing is chosen yet: the button shows `placeholder`. */
  value: T | null;
  options: readonly SelectOption<T>[];
  /** What is chosen, for a screen reader. */
  label: string;
  onChange: (value: T) => void;
  className?: string;
  /** What the button says while nothing is chosen. */
  placeholder?: string;
  /** A required choice still missing (`aria-invalid`). */
  invalid?: boolean;
}) {
  const id = useId();
  const button = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [place, setPlace] = useState<{ left: number; width: number; top?: number; bottom?: number; max: number } | null>(null);
  const typed = useRef({ text: '', at: 0 });
  const chosen = options.findIndex((o) => o.value === value);

  const show = () => {
    setActive(Math.max(0, chosen));
    setOpen(true);
  };
  const pick = (index: number) => {
    const option = options[index];
    setOpen(false);
    if (option && option.value !== value) onChange(option.value);
  };

  // Beside the button, above it when there is more room there.
  useLayoutEffect(() => {
    if (!open || !button.current) return setPlace(null);
    const box = button.current.getBoundingClientRect();
    const below = window.innerHeight - box.bottom - EDGE;
    const above = box.top - EDGE;
    const up = below < Math.min(LIST_MAX, options.length * 40) && above > below;
    const width = Math.max(box.width, 160);
    setPlace({
      left: Math.max(EDGE, Math.min(box.left, window.innerWidth - width - EDGE)),
      width,
      ...(up ? { bottom: window.innerHeight - box.top + 4 } : { top: box.bottom + 4 }),
      max: Math.min(LIST_MAX, up ? above : below),
    });
  }, [open, options.length]);

  useLayoutEffect(() => {
    if (place) list.current?.children[active]?.scrollIntoView({ block: 'nearest' });
  }, [active, place]);

  useEffect(() => {
    if (!open) return;
    const away = (e: Event) => {
      const at = e.target as Node;
      if (!button.current?.contains(at) && !list.current?.contains(at)) setOpen(false);
    };
    const close = () => setOpen(false);
    document.addEventListener('pointerdown', away);
    document.addEventListener('scroll', away, true);
    window.addEventListener('resize', close);
    return () => {
      document.removeEventListener('pointerdown', away);
      document.removeEventListener('scroll', away, true);
      window.removeEventListener('resize', close);
    };
  }, [open]);

  const onKey = (e: KeyboardEvent) => {
    const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (!open) {
      if (step || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        show();
      }
      return;
    }
    if (e.key === 'Tab') return setOpen(false);
    e.preventDefault();
    e.stopPropagation();
    if (step) setActive((at) => Math.max(0, Math.min(options.length - 1, at + step)));
    else if (e.key === 'Home') setActive(0);
    else if (e.key === 'End') setActive(options.length - 1);
    else if (e.key === 'Escape') setOpen(false);
    else if (e.key === 'Enter' || e.key === ' ') pick(active);
    else if (e.key.length === 1) {
      const now = Date.now();
      typed.current = { text: (now - typed.current.at < TYPING_MS ? typed.current.text : '') + e.key.toLocaleLowerCase(), at: now };
      const found = options.findIndex((o) => o.label.toLocaleLowerCase().replace(/^[^\p{L}\p{N}]+/u, '').startsWith(typed.current.text));
      if (found >= 0) setActive(found);
    }
  };

  return (
    <>
      <button
        ref={button}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={id}
        aria-label={label}
        aria-activedescendant={open ? `${id}-${active}` : undefined}
        aria-invalid={invalid || undefined}
        className={cn(styles.button, open && styles.open, className)}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={onKey}
      >
        <span className={cn(styles.value, chosen < 0 && styles.placeholder)}>{options[chosen]?.label ?? placeholder ?? ''}</span>
        <svg className={styles.arrow} viewBox="0 0 24 24" width="18" height="18" aria-hidden>
          <path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {open &&
        place &&
        // `modal-layer`: drawn outside the window it opens in, the list must not be paused with the page under an
        // open window (`styles/global.css`), or its entrance stops at the first, transparent frame.
        createPortal(
          <ul ref={list} id={id} role="listbox" aria-label={label} className={cn(styles.list, 'modal-layer')} style={{ left: place.left, width: place.width, top: place.top, bottom: place.bottom, maxHeight: place.max }}>
            {options.map((o, i) => (
              <li
                key={o.value}
                id={`${id}-${i}`}
                role="option"
                aria-selected={i === chosen}
                className={cn(styles.option, i === active && styles.active)}
                onPointerMove={() => setActive(i)}
                onClick={() => pick(i)}
              >
                {o.label}
              </li>
            ))}
          </ul>,
          document.body,
        )}
    </>
  );
}
