import { useEffect, useId, useRef, useState } from 'react';
import { useT } from '@/core/translator';
import styles from './InfoTip.module.css';

/**
 * A small «?» beside the title of a field: a tap opens a bubble with what the field is for, a tap again,
 * a tap elsewhere or Escape closes it. **Every explanation of a field on the grown-ups' pages is this** —
 * never a grey paragraph between the title and the field (the owner's rule, 2026-11-21). What the page
 * must say right now (a status: «saved», «the code did not fit») stays a visible line.
 */
export function InfoTip({ text, label }: { text: React.ReactNode; /** What the field is called, for the button's name. */ label?: string }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const id = useId();
  const box = useRef<HTMLSpanElement>(null);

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
        className={styles.button}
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
        <span id={id} role="tooltip" className={styles.bubble}>
          {text}
        </span>
      )}
    </span>
  );
}

/** A title with its «?»: the usual way a field of the grown-ups' pages is headed. */
export function TitleWithInfo({ children, info, label }: { children: React.ReactNode; info: React.ReactNode; label?: string }) {
  return (
    <span className={styles.title}>
      <span>{children}</span>
      <InfoTip text={info} label={label ?? (typeof children === 'string' ? children : undefined)} />
    </span>
  );
}
