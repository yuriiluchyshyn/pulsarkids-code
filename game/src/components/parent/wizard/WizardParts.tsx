import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { cn } from '@/core/utils/cn';
import styles from './ChildWizard.module.css';

/**
 * The wizard's progress: three small dots. The current one is lit (cyan to violet) and a little bigger, the ones passed
 * are softly filled, the ones ahead are dim. Only `transform`/colour change (browser-support.md).
 */
export function WizardProgress({ step, label }: { step: number; label: string }) {
  return (
    <div className={styles.progress} role="progressbar" aria-valuemin={1} aria-valuemax={3} aria-valuenow={step + 1} aria-label={label}>
      {[0, 1, 2].map((i) => (
        <span key={i} className={cn(styles.dot, i < step && styles.dotPassed, i === step && styles.dotCurrent)} />
      ))}
    </div>
  );
}

/** What a field says of what was typed in it: a yellow tick (all right), a red cross (wrong), or nothing yet. */
export type FieldState = 'ok' | 'bad' | null;

/** The tick or the cross at the right of a field (`FieldState`). */
export function FieldMark({ state, className }: { state: FieldState; className?: string }) {
  if (!state) return null;
  return (
    <span className={cn(styles.mark, state === 'ok' ? styles.markOk : styles.markBad, className)} aria-hidden>
      <svg viewBox="0 0 24 24" width="1em" height="1em" focusable="false">
        {state === 'ok' ? (
          <path d="M5 12.5 10 17.5 19 7" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        ) : (
          <path d="M6.5 6.5 17.5 17.5M17.5 6.5 6.5 17.5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        )}
      </svg>
    </span>
  );
}

/** How long the row must stand still after a slide before the one in the middle counts as chosen. */
const SETTLE_MS = 140;

/**
 * A row to pick one from by sliding it sideways (the years, the months of a birth), drawn as a dial: plain numbers,
 * the one in the middle big, lit and underlined, its neighbours smaller and fainter the farther they stand. The chosen
 * one is always the one in the middle: a slide snaps to the nearest and chooses it when the row stops; a tap on a side
 * one rides it to the middle. Each number passing the middle ticks (`onTick`), a tap taps (`onTap`). Nothing is chosen
 * until the parent touches the row (a guessed date would pass for the parent's answer). The size is a `transform`,
 * so the row's layout never moves.
 */
export function PickStrip<T extends number>({ options, value, onPick, label, wide = false, centre, onTick, onTap }: {
  options: readonly { value: T; label: string }[];
  value: T | null;
  onPick: (value: T) => void;
  label: string;
  wide?: boolean;
  /** Which stands in the middle while nothing is chosen (the likeliest one); none — the first. */
  centre?: T;
  onTick?: () => void;
  onTap?: () => void;
}) {
  const row = useRef<HTMLDivElement>(null);
  const indexOf = (v: T | null | undefined) => (v == null ? -1 : options.findIndex((option) => option.value === v));
  const start = Math.max(0, indexOf(value) >= 0 ? indexOf(value) : indexOf(centre));
  /** The one standing in the middle now (it moves as the row slides). */
  const [mid, setMid] = useState(start);
  const midRef = useRef(start);
  const touched = useRef(value !== null);
  /** The row is lit (the middle one big and underlined) once something is chosen or the parent touched it. */
  const [live, setLive] = useState(value !== null);
  const touch = () => {
    touched.current = true;
    setLive(true);
  };
  const settle = useRef<number | undefined>(undefined);

  const itemAt = (i: number) => row.current?.children[i] as HTMLElement | undefined;
  const bring = (i: number, smooth: boolean) => {
    const box = row.current;
    const item = itemAt(i);
    if (!box || !item) return;
    box.scrollTo({ left: item.offsetLeft + item.offsetWidth / 2 - box.clientWidth / 2, behavior: smooth ? 'smooth' : 'auto' });
  };

  // The row opens with its chosen (or likeliest) one in the middle.
  useLayoutEffect(() => {
    bring(start, false);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => window.clearTimeout(settle.current), []);

  const onScroll = () => {
    const box = row.current;
    if (!box) return;
    const centreX = box.scrollLeft + box.clientWidth / 2;
    let best = 0;
    let gap = Infinity;
    Array.from(box.children).forEach((child, i) => {
      const el = child as HTMLElement;
      const d = Math.abs(el.offsetLeft + el.offsetWidth / 2 - centreX);
      if (d < gap) {
        gap = d;
        best = i;
      }
    });
    if (best !== midRef.current) {
      midRef.current = best;
      setMid(best);
      if (touched.current) onTick?.();
    }
    window.clearTimeout(settle.current);
    settle.current = window.setTimeout(() => {
      if (!touched.current) return;
      const picked = options[midRef.current];
      if (picked && picked.value !== value) onPick(picked.value);
    }, SETTLE_MS);
  };

  const choose = (i: number) => {
    touch();
    onTap?.();
    const picked = options[i];
    if (picked && picked.value !== value) onPick(picked.value);
    bring(i, true);
  };

  return (
    <div className={styles.stripWrap}>
      <div
        ref={row}
        className={cn(styles.strip, wide && styles.stripWideRow)}
        role="radiogroup"
        aria-label={label}
        onScroll={onScroll}
        onPointerDown={touch}
        onWheel={touch}
        onKeyDown={(e) => {
          const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
          if (!step) return;
          e.preventDefault();
          const next = Math.min(options.length - 1, Math.max(0, mid + step));
          choose(next);
          itemAt(next)?.focus();
        }}
      >
        {options.map((option, i) => {
          // How far from the middle (nothing chosen and untouched yet: all stand alike, faint).
          const far = live ? Math.min(3, Math.abs(i - mid)) : 2;
          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              tabIndex={i === mid ? 0 : -1}
              data-far={far}
              aria-checked={option.value === value}
              className={cn(styles.stripItem, wide && styles.stripWide, far === 0 && styles.stripChosen)}
              onClick={() => choose(i)}
            >
              <span className={styles.stripText}>{option.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/**
 * Four cells of a PIN over one real field (`inputmode="numeric"`): the phone opens its own keyboard of digits, nothing
 * is drawn in place of it. The cells show dots, or the digits when the eye is open; the tick or the cross (`mark`)
 * stands at the cells' right corner.
 */
export function PinCells({ value, onChange, label, showLabel, hideLabel, invalid, mark, onFocusChange }: {
  value: string;
  onChange: (pin: string) => void;
  label: string;
  showLabel: string;
  hideLabel: string;
  invalid: boolean;
  mark: FieldState;
  onFocusChange?: (focused: boolean) => void;
}) {
  const [focused, setFocused] = useState(false);
  const [shown, setShown] = useState(false);
  const focus = (on: boolean) => {
    setFocused(on);
    onFocusChange?.(on);
  };
  return (
    <div className={styles.pinRow}>
      <label className={cn(styles.pin, invalid && !focused && styles.pinInvalid)}>
        <input
          className={styles.pinInput}
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={4}
          autoComplete="off"
          aria-label={label}
          aria-required="true"
          aria-invalid={invalid}
          value={value}
          onFocus={() => focus(true)}
          onBlur={() => focus(false)}
          onChange={(e) => onChange(e.target.value.replace(/\D/g, '').slice(0, 4))}
        />
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className={cn(styles.pinCell, focused && i === Math.min(value.length, 3) && styles.pinCellActive, i < value.length && styles.pinCellFull)} aria-hidden>
            {i < value.length ? (shown ? value[i] : <span className={styles.pinDot} />) : null}
          </span>
        ))}
        <FieldMark state={mark} className={styles.pinMark} />
      </label>
      <button type="button" className={styles.pinEye} onClick={() => setShown((s) => !s)} aria-label={shown ? hideLabel : showLabel} aria-pressed={shown}>
        <svg viewBox="0 0 24 24" width="1em" height="1em" aria-hidden focusable="false">
          <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="12" cy="12" r="3.2" fill="currentColor" />
          {!shown && <path d="M4 20 20 4" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />}
        </svg>
      </button>
    </div>
  );
}

/**
 * Where the screen is still seen when the phone's keyboard is up (`visualViewport`): the wizard's layer takes just
 * that part, so its sheet rides up above the keyboard and the field typed in stays in sight.
 */
export function useVisibleScreen(active: boolean): { top: number; height: number } | null {
  const [box, setBox] = useState<{ top: number; height: number } | null>(null);
  useEffect(() => {
    const vv = window.visualViewport;
    if (!active || !vv) return;
    const update = () => {
      const covered = window.innerHeight - vv.height;
      setBox(covered > 80 ? { top: vv.offsetTop, height: vv.height } : null);
    };
    update();
    vv.addEventListener('resize', update);
    vv.addEventListener('scroll', update);
    return () => {
      vv.removeEventListener('resize', update);
      vv.removeEventListener('scroll', update);
      setBox(null);
    };
  }, [active]);
  return box;
}
