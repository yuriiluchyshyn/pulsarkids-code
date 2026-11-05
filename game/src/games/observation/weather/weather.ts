import type { ClockAnswer, DialPhase, JournalEntry } from '@/core/game/journal/types';
import type { SunDay } from './sun';

/**
 * What a morning's weather is made of — the ids the entries keep. No words here: they are
 * in `locales/app/<lang>/games/observation.json` (`weather.*`).
 */

/** The answers of an entry, by step. */
export const STEP = { time: 'time', sky: 'sky', fall: 'fall', temp: 'temp', phase: 'phase' } as const;

/** What the sky looks like: the whole Sun, the Sun with clouds, only clouds. */
export const SKIES = ['clear', 'partly', 'cloudy'] as const;
export type Sky = (typeof SKIES)[number];

/** What falls from the sky — any of them at once (rain and snow, rain and hail) — or nothing. */
export const FALLS = ['rain', 'snow', 'hail'] as const;
export type Fall = (typeof FALLS)[number];
export const NOTHING = 'none';

/** The part of the morning the clock says: still night, the Sun rising, day. */
export type Phase = 'night' | 'dawn' | 'day';

/** The thermometer's scale, in °C: halves of a degree. */
export const TEMP = { min: -40, max: 45, step: 0.5, initial: 0 } as const;

/** Dawn begins this long before sunrise (civil twilight, about) and is over this long after. */
const DAWN_BEFORE = 30;
const DAWN_AFTER = 20;
/** The morning clock: midnight to noon. */
const NOON = 720;

export interface Weather {
  time: ClockAnswer;
  phase: Phase;
  sky: Sky;
  falls: Fall[];
  temp: number;
}

const isSky = (v: unknown): v is Sky => SKIES.includes(v as Sky);
const isFall = (v: unknown): v is Fall => FALLS.includes(v as Fall);
const isPhase = (v: unknown): v is Phase => v === 'night' || v === 'dawn' || v === 'day';

/** An entry read as weather; null when it is not one (an entry from a later version, a broken one). */
export function weatherOf(entry: JournalEntry | undefined): Weather | null {
  if (!entry) return null;
  const a = entry.answers;
  const time = a[STEP.time];
  const temp = a[STEP.temp];
  const sky = a[STEP.sky];
  if (!time || typeof time !== 'object' || Array.isArray(time) || typeof temp !== 'number' || !isSky(sky)) return null;
  const falls = Array.isArray(a[STEP.fall]) ? (a[STEP.fall] as string[]).filter(isFall) : [];
  const phase = isPhase(a[STEP.phase]) ? (a[STEP.phase] as Phase) : 'day';
  return { time, phase, sky, falls, temp };
}

export const minutesOf = (t: ClockAnswer): number => t.h * 60 + t.m;

/** The part of the morning at `minutes` from midnight, on a day whose Sun is `sun`. */
export function phaseAt(minutes: number, sun: SunDay): Phase {
  if (sun.polar) return sun.polar === 'night' ? 'night' : 'day';
  const rise = sun.sunrise ?? 0;
  if (minutes < rise - DAWN_BEFORE) return 'night';
  if (minutes < rise + DAWN_AFTER) return 'dawn';
  return 'day';
}

/** The morning clock painted by the parts of the day (`labels` — what each part is called). */
export function morningPhases(sun: SunDay, labels: Record<Phase, string>, polar: { night: string; day: string }): DialPhase[] {
  if (sun.polar === 'night') return [{ from: 0, to: NOON, tone: 'night', icon: 'art:moon', label: polar.night }];
  if (sun.polar === 'day') return [{ from: 0, to: NOON, tone: 'day', icon: 'art:sun', label: polar.day }];
  const rise = sun.sunrise ?? 0;
  const cut = (n: number) => Math.max(0, Math.min(NOON, n));
  const parts: DialPhase[] = [
    { from: 0, to: cut(rise - DAWN_BEFORE), tone: 'night', icon: 'art:moon', label: labels.night },
    { from: cut(rise - DAWN_BEFORE), to: cut(rise + DAWN_AFTER), tone: 'dawn', icon: 'art:sunrise', label: labels.dawn },
    { from: cut(rise + DAWN_AFTER), to: NOON, tone: 'day', icon: 'art:sun', label: labels.day },
  ];
  return parts.filter((p) => p.to > p.from);
}

/** The picture of a sky: the Sun by day, the Moon by night. */
export function skyIcon(sky: Sky, phase: Phase): string {
  const night = phase === 'night';
  if (sky === 'clear') return night ? 'art:moon' : phase === 'dawn' ? 'art:sunrise' : 'art:sun';
  if (sky === 'partly') return night ? 'art:moonCloud' : 'art:sunCloud';
  return 'art:cloud';
}

export const FALL_ICONS: Record<Fall | typeof NOTHING, string> = { rain: 'art:rain', snow: 'art:snow', hail: 'art:hail', none: 'art:noFall' };

/**
 * The colour of a temperature: the colder, the deeper the blue; above zero it warms through
 * yellow and orange to red.
 */
const STOPS: [number, [number, number, number]][] = [
  [-30, [30, 58, 138]],
  [-15, [37, 99, 235]],
  [-5, [96, 165, 250]],
  [0, [125, 211, 252]],
  [5, [134, 239, 172]],
  [12, [250, 204, 21]],
  [20, [251, 146, 60]],
  [28, [234, 88, 12]],
  [35, [220, 38, 38]],
];

export function tempColor(t: number): string {
  if (t <= STOPS[0][0]) return rgb(STOPS[0][1]);
  for (let i = 1; i < STOPS.length; i += 1) {
    const [to, b] = STOPS[i];
    const [from, a] = STOPS[i - 1];
    if (t <= to) {
      const k = (t - from) / (to - from);
      return rgb([0, 1, 2].map((c) => Math.round(a[c] + (b[c] - a[c]) * k)) as [number, number, number]);
    }
  }
  return rgb(STOPS[STOPS.length - 1][1]);
}

const rgb = ([r, g, b]: [number, number, number]) => `rgb(${r}, ${g}, ${b})`;
