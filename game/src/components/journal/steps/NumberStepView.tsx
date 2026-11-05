import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import type { NumberStep } from '@/core/game/journal/types';
import type { LangCode } from '@/core/language';
import { useT } from '@/core/translator';
import { useSound } from '@/core/audio/useSound';
import styles from '../Journal.module.css';

interface Props {
  step: NumberStep;
  value: number;
  onChange: (value: number) => void;
  lang: LangCode;
}

const roundTo = (n: number, step: number) => Math.round(n / step) * step;
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

/** A number as the language writes it, with its sign: «−5,5», «+12», «0». */
function shown(n: number, lang: LangCode): string {
  const number = new Intl.NumberFormat(lang, { maximumFractionDigits: 1 }).format(Math.abs(n));
  return `${n > 0 ? '+' : n < 0 ? '−' : ''}${number}`;
}

/** What the child typed, as a number: a comma or a dot, a hyphen or a minus sign. */
function parsed(text: string): number | null {
  const n = Number(text.trim().replace(',', '.').replace(/[−–]/g, '-').replace(/^\+/, ''));
  return text.trim() !== '' && Number.isFinite(n) ? n : null;
}

/** A thermometer whose column rises with the value, in the value's colour. */
function Thermometer({ share, color }: { share: number; color: string }) {
  const top = 10;
  const bottom = 92;
  const level = bottom - (bottom - top) * share;
  return (
    <svg viewBox="0 0 40 120" className={styles.thermometer} aria-hidden>
      <rect x="13" y="4" width="14" height="96" rx="7" fill="#fff" stroke="#64748b" strokeWidth="2.5" />
      {[0.25, 0.5, 0.75].map((s) => (
        <line key={s} x1="27" y1={bottom - (bottom - top) * s} x2="33" y2={bottom - (bottom - top) * s} stroke="#94a3b8" strokeWidth="2" />
      ))}
      <rect x="17" y={level} width="6" height={Math.max(0, 100 - level)} rx="3" fill={color} className={styles.mercury} />
      <circle cx="20" cy="104" r="12" fill={color} stroke="#64748b" strokeWidth="2.5" className={styles.mercury} />
    </svg>
  );
}

/**
 * A number to set: a slider the colour of the scale, − / + by `step`, and a field to type
 * it into (with a ± key, because a phone's number pad often has no minus).
 */
export function NumberStepView({ step, value, onChange, lang }: Props) {
  const t = useT();
  const { play } = useSound();
  const [typed, setTyped] = useState<string | null>(null);
  const color = step.color?.(value) ?? 'var(--primary)';
  const set = (n: number) => onChange(clamp(roundTo(n, step.step), step.min, step.max));
  // The slider's track shows the whole scale in its colours.
  const track = useMemo(() => {
    if (!step.color) return undefined;
    const stops = Array.from({ length: 11 }, (_, i) => {
      const v = step.min + ((step.max - step.min) * i) / 10;
      return `${step.color?.(v)} ${i * 10}%`;
    });
    return `linear-gradient(to right, ${stops.join(', ')})`;
  }, [step]);
  useEffect(() => setTyped(null), [value]);

  const bump = (by: number) => {
    play('tap');
    set(value + by);
  };

  const commit = () => {
    if (typed === null) return;
    const n = parsed(typed);
    if (n !== null) set(n);
    setTyped(null);
  };

  return (
    <div className={styles.number}>
      <div className={styles.numberTop}>
        {step.gauge === 'thermometer' && <Thermometer share={(value - step.min) / (step.max - step.min)} color={color} />}
        <div className={styles.numberValue} style={{ '--value-color': color } as CSSProperties}>
          <input
            className={styles.numberInput}
            inputMode="decimal"
            enterKeyHint="done"
            aria-label={t('journal.typeValue')}
            value={typed ?? shown(value, lang)}
            onFocus={(e) => {
              setTyped(new Intl.NumberFormat(lang, { maximumFractionDigits: 1, useGrouping: false }).format(value));
              e.currentTarget.select();
            }}
            onChange={(e) => setTyped(e.target.value)}
            onBlur={commit}
            onKeyDown={(e) => {
              if (e.key === 'Enter') e.currentTarget.blur();
            }}
          />
          <span className={styles.numberUnit}>{step.unit}</span>
        </div>
      </div>
      <input
        type="range"
        className={styles.slider}
        min={step.min}
        max={step.max}
        step={step.step}
        value={value}
        style={track ? ({ '--track': track } as CSSProperties) : undefined}
        aria-label={step.ask}
        onChange={(e) => set(Number(e.target.value))}
      />
      <div className={styles.numberButtons}>
        <button type="button" className={styles.round} onClick={() => bump(-step.step)} aria-label={t('journal.less')}>
          −
        </button>
        <button type="button" className={styles.roundSmall} onClick={() => bump(-value * 2)} aria-label={t('journal.sign')} disabled={value === 0}>
          ±
        </button>
        <button type="button" className={styles.round} onClick={() => bump(step.step)} aria-label={t('journal.more')}>
          +
        </button>
      </div>
    </div>
  );
}
