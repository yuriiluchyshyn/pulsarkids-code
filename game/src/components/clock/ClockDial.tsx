import { useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';
import { useSound } from '@/core/audio/useSound';
import { cn } from '@/core/utils/cn';
import styles from './ClockDial.module.css';

/** A time on a twelve-hour face: `h` 0–11 (0 is the 12 at the top), `m` 0–59. */
export interface DialTime {
  h: number;
  m: number;
}

/** A stretch of the rim painted a colour, in minutes round the twelve-hour face (0–720). */
export interface DialArc {
  from: number;
  to: number;
  color: string;
}

/** A picture stood outside the rim at a minute of the face (0–720), drawn into the box it is given (SVG units). */
export interface DialMarker {
  at: number;
  draw: (box: { x: number; y: number; size: number }) => ReactNode;
}

type Hand = 'hour' | 'minute';

interface ClockDialProps {
  value: DialTime;
  /** Without it the clock only shows the time. */
  onChange?: (next: DialTime) => void;
  /** The minute hand snaps to this many minutes when dragged. */
  dragStep?: number;
  arcs?: DialArc[];
  markers?: DialMarker[];
  /** Says what the clock shows (for a screen reader). */
  label: string;
  className?: string;
}

const C = 50;
const RIM = 47;
const hourAngle = (t: DialTime) => (t.h % 12) * 30 + t.m * 0.5;
const minuteAngle = (t: DialTime) => t.m * 6;
const polar = (deg: number, r: number) => {
  const rad = ((deg - 90) * Math.PI) / 180;
  return { x: C + Math.cos(rad) * r, y: C + Math.sin(rad) * r };
};
/** The gap between two directions, 0–180°. */
const gap = (a: number, b: number) => {
  const d = Math.abs(a - b) % 360;
  return d > 180 ? 360 - d : d;
};
const mod = (n: number, by: number) => ((n % by) + by) % by;

/** The arc of the rim from one minute of the face to another. */
function arcPath(from: number, to: number, r: number): string {
  const a = (from / 720) * 360;
  const b = (to / 720) * 360;
  const start = polar(a, r);
  const end = polar(b, r);
  return `M ${start.x} ${start.y} A ${r} ${r} 0 ${b - a > 180 ? 1 : 0} 1 ${end.x} ${end.y}`;
}

/** The time after one hand was moved to point at `deg` (0° at 12, clockwise). */
export function moveHand(time: DialTime, hand: Hand, deg: number, step = 1): DialTime {
  if (hand === 'hour') return { h: mod(Math.round((deg - time.m * 0.5) / 30), 12), m: time.m };
  const m = mod(Math.round(deg / 6 / step) * step, 60);
  // Past the 12 the hour moves on with the minutes, the way a real clock's does.
  let h = time.h;
  if (time.m >= 45 && m < 15) h += 1;
  else if (time.m < 15 && m >= 45) h -= 1;
  return { h: mod(h, 12), m };
}

/**
 * A big analogue clock whose hands a child sets with a finger: the short hand moves the
 * hours, the long one the minutes (and carries the hour past 12, like a real clock).
 * Drawn like the clocks of «Котра година?» (`templates/ClockFace`). The rim can be painted
 * by parts of the day (`arcs`) and carry pictures outside it (`markers`: the Moon at night,
 * the rising Sun). Reusable for any game that asks a time.
 */
export function ClockDial({ value, onChange, dragStep = 1, arcs = [], markers = [], label, className }: ClockDialProps) {
  const { playCode } = useSound();
  const svg = useRef<SVGSVGElement>(null);
  const [held, setHeld] = useState<Hand | null>(null);
  const live = Boolean(onChange);

  /** Where the finger is: the direction from the centre (0° at 12) and how far out, in the face's units. */
  const aim = (e: ReactPointerEvent) => {
    const box = svg.current?.getBoundingClientRect();
    if (!box) return null;
    // The view box is −10…110: 120 units across.
    const x = ((e.clientX - box.left) / box.width) * 120 - 10;
    const y = ((e.clientY - box.top) / box.height) * 120 - 10;
    return { deg: mod((Math.atan2(x - C, C - y) * 180) / Math.PI, 360), r: Math.hypot(x - C, y - C) };
  };

  const down = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (!onChange) return;
    const at = aim(e);
    if (!at) return;
    // The hand under the finger; else the nearer one — the long hand when the finger is far out.
    const named = (e.target as Element).closest('[data-hand]')?.getAttribute('data-hand') as Hand | null;
    const toHour = gap(at.deg, hourAngle(value));
    const toMinute = gap(at.deg, minuteAngle(value));
    const hand: Hand = named ?? (at.r > 30 && toMinute < 40 ? 'minute' : toHour <= toMinute ? 'hour' : 'minute');
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // A pointer the browser no longer knows: the hand still follows while the finger stays on the face.
    }
    setHeld(hand);
    playCode('SND_DRAG_START');
    onChange(moveHand(value, hand, at.deg, dragStep));
  };

  const move = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (!held || !onChange) return;
    const at = aim(e);
    if (!at) return;
    const next = moveHand(value, held, at.deg, dragStep);
    if (next.h !== value.h || next.m !== value.m) onChange(next);
  };

  const up = () => {
    if (held) playCode('SND_DROP_SLOT');
    setHeld(null);
  };

  return (
    <svg
      ref={svg}
      className={cn(styles.dial, live && styles.live, held && styles.holding, className)}
      viewBox="-10 -10 120 120"
      role="img"
      aria-label={label}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
    >
      <circle cx={C} cy={C} r={RIM} fill="#fff" stroke="#334155" strokeWidth="4" />
      {arcs.map((arc) =>
        arc.to - arc.from >= 720 ? (
          <circle key={`${arc.from}-${arc.to}`} cx={C} cy={C} r={RIM} fill="none" stroke={arc.color} strokeWidth="5" />
        ) : (
          <path key={`${arc.from}-${arc.to}`} d={arcPath(arc.from, arc.to, RIM)} fill="none" stroke={arc.color} strokeWidth="5" />
        ),
      )}
      {markers.map((marker) => {
        const p = polar((marker.at / 720) * 360, RIM + 8);
        return (
          <g key={marker.at} className={styles.marker}>
            {marker.draw({ x: p.x - 6, y: p.y - 6, size: 12 })}
          </g>
        );
      })}
      {Array.from({ length: 60 }, (_, i) => {
        const big = i % 5 === 0;
        const a = polar(i * 6, big ? 39.5 : 42);
        const b = polar(i * 6, 44);
        return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#64748b" strokeWidth={big ? 1.6 : 0.6} />;
      })}
      {Array.from({ length: 12 }, (_, i) => {
        const p = polar((i + 1) * 30, 33.5);
        return (
          <text key={i} x={p.x} y={p.y} fontSize="10" fontWeight="800" fill="#0f172a" textAnchor="middle" dominantBaseline="central">
            {i + 1}
          </text>
        );
      })}
      {/* The hour hand: short and thick, a knob at its tip to hold it by. */}
      <g className={cn(styles.hand, held === 'hour' && styles.handHeld)} style={{ transform: `rotate(${hourAngle(value)}deg)` }} data-hand="hour">
        {live && <line x1={C} y1={C} x2={C} y2={28} stroke="transparent" strokeWidth="14" strokeLinecap="round" />}
        <line x1={C} y1={C + 2} x2={C} y2={31} stroke="#0f172a" strokeWidth="5" strokeLinecap="round" />
        {live && <circle cx={C} cy={31} r="3.6" className={styles.knobHour} />}
      </g>
      {/* The minute hand: long and thin, red. */}
      <g className={cn(styles.hand, held === 'minute' && styles.handHeld)} style={{ transform: `rotate(${minuteAngle(value)}deg)` }} data-hand="minute">
        {live && <line x1={C} y1={C} x2={C} y2={17} stroke="transparent" strokeWidth="12" strokeLinecap="round" />}
        <line x1={C} y1={C + 2} x2={C} y2={21} stroke="#ef4444" strokeWidth="3" strokeLinecap="round" />
        {live && <circle cx={C} cy={21} r="3.2" className={styles.knobMinute} />}
      </g>
      <circle cx={C} cy={C} r="3.4" fill="#0f172a" />
    </svg>
  );
}
