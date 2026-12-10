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

/** The years a child's birth is picked from: ages ~3–14, the youngest first. */
export function birthYears(now: Date = new Date()): number[] {
  return Array.from({ length: 12 }, (_, i) => now.getFullYear() - 3 - i);
}
