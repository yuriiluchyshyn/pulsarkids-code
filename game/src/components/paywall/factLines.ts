/**
 * The values in a plan card's facts («Ціна», «Перша оплата», «Додаткові діти») are set in at most two lines, each kept
 * whole — «23,98 zł» / «на місяць», «3 грудня» / «2026 р.» — never broken where the tile happens to end, with «р.»
 * alone on the second line (the owner, 2026-11-26, `../improvements/28/IMG_2629.jpg`). The lines are joined with
 * `\n` for `.planFacts dd` (`white-space: pre-line`), the spaces inside a line made unbreakable.
 */
const NBSP = '\u00a0';

const whole = (text: string) => text.trim().replace(/\s+/g, NBSP);

/** Up to two lines, each unbroken; empty parts are left out. */
export function factLines(...parts: (string | null | undefined)[]): string {
  return parts
    .filter((part): part is string => Boolean(part && part.trim()))
    .map(whole)
    .join('\n');
}

/** A date as the day and month on the first line and the year on the second: «3 грудня» / «2026 р.», «December 3» / «2026». */
export function factDate(iso: string | null | undefined, lang: string): string {
  if (!iso) return '';
  const parts = new Intl.DateTimeFormat(lang, { dateStyle: 'long' }).formatToParts(new Date(iso));
  const year = parts.findIndex((part) => part.type === 'year');
  const text = (from: number, to?: number) => parts.slice(from, to).map((part) => part.value).join('');
  if (year <= 0) return factLines(text(0));
  return factLines(text(0, year).replace(/[\s,]+$/, ''), text(year));
}
