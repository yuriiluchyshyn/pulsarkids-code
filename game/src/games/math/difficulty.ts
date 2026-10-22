/**
 * Maps a path step to concrete math difficulty parameters, for the games that still draw their tasks one at a time
 * («Смачні Дроби» and the rest). The games of numbers — «Додавання», «Віднімання», «Множення», «Ділення» and
 * «Усний Рахунок» — take their sums from content packs (`content/<game>.ts`), graded by the score of
 * `арифметика/складність_чисел.md`: the work to do in the head, and how many digits the numbers have.
 */

/**
 * Denominator ceiling for «Смачні Дроби» at a given step (4 → 8). The game is
 * an introduction (PRD v4.0: ⭐, 10 levels), so it grows one slice at a time.
 */
export function fractionDenomMax(step: number): number {
  // Starts at quarters so even the first level has six different fractions.
  return Math.min(8, 4 + Math.floor((step - 1) * 0.45));
}

/** Apples awarded per task — grows modestly with difficulty (1 → ~9). */
export function rewardForStep(step: number): number {
  return 1 + Math.floor(step / 6);
}
