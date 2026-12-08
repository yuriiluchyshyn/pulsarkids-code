/**
 * The layout of an account's timeline of letters (`MailTimeline.tsx`), with no React in it: where on the strip a
 * moment is, which marks the axis gets at a zoom, and on which row each letter's label goes so none covers another.
 */
export const DAY_MS = 86_400_000;
/** The zoom: pixels per day, from a season on one screen to an hour as wide as a label. */
export const MIN_PX_PER_DAY = 6;
export const MAX_PX_PER_DAY = 2400;
export const START_PX_PER_DAY = 90;
/** How far back the strip reaches when nothing older went. */
export const BACK_DAYS = 14;
/** The width a label takes, for the rows. */
export const LABEL_PX = 168;

export interface Span {
  from: number;
  until: number;
}

/** From the oldest point (or `BACK_DAYS` before now) to the end of the plan, whole days of the local calendar. */
export function spanOf(now: number, until: number, points: number[]): Span {
  const first = Math.min(now - BACK_DAYS * DAY_MS, ...points);
  const last = Math.max(until, now + DAY_MS, ...points);
  const start = new Date(first);
  start.setHours(0, 0, 0, 0);
  const end = new Date(last);
  end.setHours(24, 0, 0, 0);
  return { from: start.getTime(), until: end.getTime() };
}

export const xOf = (at: number, span: Span, pxPerDay: number) => ((at - span.from) / DAY_MS) * pxPerDay;
export const widthOf = (span: Span, pxPerDay: number) => xOf(span.until, span, pxPerDay);

export const clampZoom = (pxPerDay: number) => Math.min(MAX_PX_PER_DAY, Math.max(MIN_PX_PER_DAY, pxPerDay));

export interface Tick {
  at: number;
  /** A tick that starts a month (or a day at the closest zooms) is drawn stronger. */
  major: boolean;
  label: string;
}

const pad = (n: number) => String(n).padStart(2, '0');

/** The axis' marks: hours when a day is wide, days, weeks or months when it is narrow. */
export function ticksOf(span: Span, pxPerDay: number): Tick[] {
  const out: Tick[] = [];
  if (pxPerDay >= 600) {
    const step = pxPerDay >= 1600 ? 1 : 3;
    for (let at = span.from; at <= span.until; at += step * 3_600_000) {
      const d = new Date(at);
      const midnight = d.getHours() === 0;
      out.push({ at, major: midnight, label: midnight ? `${pad(d.getDate())}.${pad(d.getMonth() + 1)}` : `${pad(d.getHours())}:00` });
    }
    return out;
  }
  const every = pxPerDay >= 40 ? 1 : pxPerDay >= 14 ? 7 : 0;
  const d = new Date(span.from);
  while (d.getTime() <= span.until) {
    const first = d.getDate() === 1;
    const monday = d.getDay() === 1;
    if (every === 1 || (every === 7 && (monday || first)) || (every === 0 && first)) {
      out.push({ at: d.getTime(), major: first, label: `${pad(d.getDate())}.${pad(d.getMonth() + 1)}` });
    }
    d.setDate(d.getDate() + 1);
  }
  return out;
}

/** The row of each label (in the order given, sorted by time): the first row whose last label ends before this one begins. */
export function rowsOf(xs: number[], labelPx = LABEL_PX): number[] {
  const ends: number[] = [];
  return xs.map((x) => {
    let row = ends.findIndex((end) => end <= x);
    if (row < 0) row = ends.length;
    ends[row] = x + labelPx;
    return row;
  });
}

/** The zoom after a step in or out, keeping the moment under `anchorPx` (from the strip's left edge as seen) in place. */
export function zoomAround(pxPerDay: number, factor: number, scrollLeft: number, anchorPx: number): { pxPerDay: number; scrollLeft: number } {
  const next = clampZoom(pxPerDay * factor);
  const day = (scrollLeft + anchorPx) / pxPerDay;
  return { pxPerDay: next, scrollLeft: Math.max(0, day * next - anchorPx) };
}

/** `dd.MM.yyyy HH:mm` in the browser's time. */
export function stamp(at: number): string {
  const d = new Date(at);
  return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
