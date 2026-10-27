import { useEffect, useState, type CSSProperties } from 'react';
import { useT } from '@/core/translator';
import type { ClockTime } from '@/core/game/templates/types';
import { useHintFocus } from '@/components/hints/HintStage';
import { cn } from '@/core/utils/cn';
import styles from './ClockFace.module.css';

/** How far round the face a hand points, in degrees from 12. */
const minuteAngle = (t: ClockTime) => t.m * 6;
const hourAngle = (t: ClockTime) => (t.h % 12) * 30 + t.m * 0.5;
/** How long the hands take to walk from `from` to `time`. */
const MOVE_MS = 2200;

/**
 * An analogue clock: twelve numbers, a short hour hand and a long minute hand.
 * The hour hand creeps between numbers as the minutes pass, like a real one.
 *
 * A clock the help reads (`hints`) makes the hand its beat is about stand out while it is said (TRS §4.2): the
 * short hour hand grows thicker and pulses in a bright halo; the long minute hand turns a bright colour and sends
 * pulses running along its length. The clocks on answer cards never do. A clock of the help may also write the
 * minutes round its face (`labels`: 5, 10, 15…) and walk its hands from `from` to `time`.
 */
export function ClockFace({ time, className, hints = false, labels = false, from }: { time: ClockTime; className?: string; hints?: boolean; labels?: boolean; from?: ClockTime }) {
  const t = useT();
  const hourLit = useHintFocus('hand:hour');
  const minuteLit = useHintFocus('hand:minute');
  const hourOn = hints && hourLit !== null;
  const minuteOn = hints && minuteLit !== null;
  // The hands start where `from` says and walk to the time, once, a moment after the clock appears.
  const [shown, setShown] = useState<ClockTime>(from ?? time);
  useEffect(() => {
    if (!from) {
      setShown(time);
      return;
    }
    setShown(from);
    const id = window.setTimeout(() => setShown(time), 400);
    return () => window.clearTimeout(id);
  }, [from?.h, from?.m, time.h, time.m]); // eslint-disable-line react-hooks/exhaustive-deps
  // The minute hand walks forward a whole turn's share; the hour hand creeps with it.
  const turn = (angle: number): CSSProperties => ({ transform: `rotate(${angle}deg)`, transitionDuration: from ? `${MOVE_MS}ms` : '0ms' });
  const delay = (order: number | null): CSSProperties => ({ '--blink-delay': `${(order ?? 0) * 0.22}s` }) as CSSProperties;

  return (
    <svg className={cn(className, labels && styles.withLabels)} viewBox={labels ? '-12 -12 124 124' : '0 0 100 100'} role="img" aria-label={t('tpl.clock')}>
      <circle cx="50" cy="50" r="47" fill="#fff" stroke="#334155" strokeWidth="4" />
      {Array.from({ length: 60 }, (_, i) => {
        const big = i % 5 === 0;
        const rad = ((i * 6 - 90) * Math.PI) / 180;
        const start = big ? 39.5 : 42;
        return (
          <line
            key={i}
            x1={50 + Math.cos(rad) * start}
            y1={50 + Math.sin(rad) * start}
            x2={50 + Math.cos(rad) * 44}
            y2={50 + Math.sin(rad) * 44}
            stroke="#64748b"
            strokeWidth={big ? 1.6 : 0.6}
          />
        );
      })}
      {Array.from({ length: 12 }, (_, i) => {
        const n = i + 1;
        const rad = ((n * 30 - 90) * Math.PI) / 180;
        return (
          <g key={n}>
            <text x={50 + Math.cos(rad) * 33.5} y={50 + Math.sin(rad) * 33.5} fontSize="10" fontWeight="800" fill="#0f172a" textAnchor="middle" dominantBaseline="central">
              {n}
            </text>
            {labels && (
              <text className={styles.label} x={50 + Math.cos(rad) * 55} y={50 + Math.sin(rad) * 55} textAnchor="middle" dominantBaseline="central" style={{ animationDelay: `${i * 0.06}s` }}>
                {(n * 5) % 60 === 0 ? '00' : n * 5}
              </text>
            )}
          </g>
        );
      })}
      {/* The hour hand: short and thick; lit — 18 % thicker, in a pulsing halo. */}
      <g className={styles.hand} style={turn(hourAngle(shown))}>
        {hourOn && <line className={styles.halo} x1="50" y1="52" x2="50" y2="31" strokeWidth="10" strokeLinecap="round" style={delay(hourLit)} />}
        <line className={cn(hourOn && styles.hourOn)} x1="50" y1="52" x2="50" y2="32" stroke={hourOn ? '#b45309' : '#0f172a'} strokeWidth={hourOn ? 5.3 : 4.5} strokeLinecap="round" style={delay(hourLit)} />
      </g>
      {/* The minute hand: long and thin; lit — a bright colour, and pulses running out along it. */}
      <g className={styles.hand} style={turn(minuteAngle(shown))}>
        {minuteOn && <line className={styles.trail} x1="50" y1="52" x2="50" y2="23.5" strokeWidth="6" strokeLinecap="round" />}
        <line x1="50" y1="52" x2="50" y2="23.5" stroke={minuteOn ? '#0891b2' : '#ef4444'} strokeWidth={minuteOn ? 3.3 : 2.8} strokeLinecap="round" />
        {minuteOn &&
          [44, 37, 30, 24].map((y, i) => <circle key={y} className={styles.pulse} cx="50" cy={y} r="2.2" style={{ animationDelay: `${(minuteLit ?? 0) * 0.22 + i * 0.16}s` }} />)}
      </g>
      <circle cx="50" cy="50" r="3.2" fill="#0f172a" />
    </svg>
  );
}
