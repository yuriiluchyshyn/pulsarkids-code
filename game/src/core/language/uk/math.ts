import { numberWords, ordinalWords } from './numbers.ts';
/** The signs of arithmetic and a fraction, as Ukrainian says them. */
const SIGNS: Record<string, string> = { '+': 'плюс', '−': 'мінус', '-': 'мінус', '×': 'помножити на', '÷': 'поділити на', '=': 'дорівнює', '?': 'скільки' };

export const sign = (s: string): string => SIGNS[s] ?? s;
/** «3 з 4» — the voice turns the digits into words in the right case (`voice.ts`). */
export const fraction = (n: number, d: number): string => `${n} з ${d}`;

/**
 * A fraction as a teacher says it: «одна п’ята», «дві п’ятих», «п’ять шостих». The parts are feminine («частини»),
 * and from two up they stand in the genitive plural. `acc` is for what is being coloured or added («Зафарбовано
 * одну п’яту», «додамо ще одну третю»); from two up it sounds the same as the nominative.
 */
export function fractionWords(n: number, d: number, c: 'nom' | 'acc' = 'nom'): string {
  if (n === 1) {
    const part = ordinalWords(d, 'f');
    return c === 'acc' ? `одну ${part.replace(/а$/, 'у').replace(/я$/, 'ю')}` : `одна ${part}`;
  }
  // «п’ятий» → «п’ятих», «третій» → «третіх».
  const parts = ordinalWords(d, 'm').replace(/ий$/, 'их').replace(/ій$/, 'іх');
  return `${numberWords(n, 'f')} ${parts}`;
}
