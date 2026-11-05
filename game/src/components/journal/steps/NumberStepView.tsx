import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent as ReactPointerEvent } from 'react';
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

/** The thermometer's drawing: 110 × 300 units — the scale on the left, the tube, the value beside its top. */
const W = 110;
const H = 300;
const TUBE_X = 50;
const TOP = 18;
const BOTTOM = 246;
const BULB_Y = 268;

/**
 * A thermometer the child sets with a finger: drag up for warmer, down for colder. The column rises to the value in
 * its colour, the scale is written beside it, and the value rides along the column's top.
 */
function ThermometerSlider({ step, value, onChange, lang, label }: Props & { label: string }) {
  const { playCode } = useSound();
  const svg = useRef<SVGSVGElement>(null);
  const [held, setHeld] = useState(false);
  const color = step.color?.(value) ?? '#ef4444';
  const yOf = (v: number) => TOP + ((step.max - v) / (step.max - step.min)) * (BOTTOM - TOP);
  const level = yOf(value);
  const ticks: number[] = [];
  for (let v = Math.ceil(step.min / 10) * 10; v <= step.max; v += 10) ticks.push(v);

  const valueAt = (e: ReactPointerEvent) => {
    const box = svg.current?.getBoundingClientRect();
    if (!box) return value;
    const y = ((e.clientY - box.top) / box.height) * H;
    return clamp(roundTo(step.max - ((y - TOP) / (BOTTOM - TOP)) * (step.max - step.min), step.step), step.min, step.max);
  };
  const down = (e: ReactPointerEvent<SVGSVGElement>) => {
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // A pointer the browser no longer knows: the column still follows while the finger stays on it.
    }
    setHeld(true);
    playCode('SND_DRAG_START');
    onChange(valueAt(e));
  };
  const move = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (!held) return;
    const next = valueAt(e);
    if (next !== value) onChange(next);
  };
  const up = () => {
    if (held) playCode('SND_DROP_SLOT');
    setHeld(false);
  };
  const keys = (e: KeyboardEvent) => {
    const by = e.key === 'ArrowUp' || e.key === 'ArrowRight' ? step.step : e.key === 'ArrowDown' || e.key === 'ArrowLeft' ? -step.step : 0;
    if (!by) return;
    e.preventDefault();
    onChange(clamp(roundTo(value + by, step.step), step.min, step.max));
  };

  return (
    <svg
      ref={svg}
      viewBox={`0 0 ${W} ${H}`}
      className={styles.thermometer}
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={step.min}
      aria-valuemax={step.max}
      aria-valuenow={value}
      aria-valuetext={`${shown(value, lang)} ${step.unit}`}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      onKeyDown={keys}
    >
      {ticks.map((v) => (
        <g key={v}>
          <line x1={TUBE_X - 14} y1={yOf(v)} x2={TUBE_X - 9} y2={yOf(v)} stroke="#94a3b8" strokeWidth={v === 0 ? 3 : 2} />
          <text x={TUBE_X - 17} y={yOf(v)} className={v === 0 ? styles.tickZero : styles.tick} textAnchor="end" dominantBaseline="central">
            {shown(v, lang)}
          </text>
        </g>
      ))}
      <rect x={TUBE_X - 9} y={TOP - 10} width="18" height={BULB_Y - TOP + 10} rx="9" fill="#fff" stroke="#64748b" strokeWidth="2.5" />
      <rect x={TUBE_X - 4.5} y={level} width="9" height={BULB_Y - level} rx="4.5" fill={color} className={styles.mercury} />
      <circle cx={TUBE_X} cy={BULB_Y} r="20" fill={color} stroke="#64748b" strokeWidth="2.5" className={styles.mercury} />
      {/* The top of the column: what to hold, and the value riding beside it. */}
      <circle cx={TUBE_X} cy={level} r={held ? 12 : 10} fill="#fff" stroke={color} strokeWidth="4" />
      <text x={TUBE_X + 17} y={level} className={styles.tickValue} dominantBaseline="central" style={{ fill: color }}>
        {shown(value, lang)}
      </text>
    </svg>
  );
}

/**
 * A number to set: a thermometer to drag up and down (its column and its scale move with it), − / + by `step`, and a
 * field to type it into (with a ± key, because a phone's number pad often has no minus).
 */
export function NumberStepView({ step, value, onChange, lang }: Props) {
  const t = useT();
  const { play } = useSound();
  const [typed, setTyped] = useState<string | null>(null);
  const color = step.color?.(value) ?? 'var(--primary)';
  const set = (n: number) => onChange(clamp(roundTo(n, step.step), step.min, step.max));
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
      <div className={styles.numberSide}>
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
        <div className={styles.numberButtons}>
          <button type="button" className={styles.round} onClick={() => bump(step.step)} aria-label={t('journal.more')}>
            +
          </button>
          <button type="button" className={styles.roundSmall} onClick={() => bump(-value * 2)} aria-label={t('journal.sign')} disabled={value === 0}>
            ±
          </button>
          <button type="button" className={styles.round} onClick={() => bump(-step.step)} aria-label={t('journal.less')}>
            −
          </button>
        </div>
      </div>
      {step.gauge === 'thermometer' && <ThermometerSlider step={step} value={value} onChange={set} lang={lang} label={step.ask} />}
    </div>
  );
}
