/**
 * Computes a child's age in whole years from their birth month/year.
 * Month is 1–12. Uses the real current date.
 */
export function computeAge(birthYear: number, birthMonth: number, now: Date = new Date()): number {
  let age = now.getFullYear() - birthYear;
  const currentMonth = now.getMonth() + 1; // 1–12
  if (currentMonth < birthMonth) age -= 1;
  return Math.max(0, age);
}

/** «Січень» … «Грудень» — the months as the language itself names them. */
export function monthNames(lang: string): string[] {
  const format = new Intl.DateTimeFormat(lang, { month: 'long' });
  return Array.from({ length: 12 }, (_, i) => {
    const name = format.format(new Date(2021, i, 1));
    return name.charAt(0).toLocaleUpperCase(lang) + name.slice(1);
  });
}

/** The ages a child's profile may have: from 4 to 18 full years. */
export const MIN_AGE = 4;
export const MAX_AGE = 18;

/** The months (1–12) of `birthYear` a child may be born in to be MIN_AGE…MAX_AGE today. */
export function birthMonths(birthYear: number, now: Date = new Date()): number[] {
  return Array.from({ length: 12 }, (_, i) => i + 1).filter((month) => {
    const age = computeAge(birthYear, month, now);
    return age >= MIN_AGE && age <= MAX_AGE;
  });
}

/**
 * The years a child's birth is picked from, the youngest first: from the year a 4-year-old was born to the year an
 * 18-year-old was (it may be the year before `now - 18`, for those whose birthday is still ahead this year).
 */
export function birthYears(now: Date = new Date()): number[] {
  const youngest = now.getFullYear() - MIN_AGE;
  return Array.from({ length: MAX_AGE - MIN_AGE + 2 }, (_, i) => youngest - i).filter((year) => birthMonths(year, now).length > 0);
}
