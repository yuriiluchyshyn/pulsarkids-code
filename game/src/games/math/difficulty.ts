/**
 * Maps a path step to concrete math difficulty parameters, for the games that still draw their tasks one at a time.
 * The games of numbers — «Додавання», «Віднімання», «Множення», «Ділення», «Усний Рахунок» and the sums of
 * «Смачні Дроби» — take their sums from content packs (`content/<game>.ts`), graded by the score of
 * `арифметика/складність_чисел.md`: the work to do in the head, and how many digits the numbers have.
 */


/** Apples awarded per task — grows modestly with difficulty (1 → ~9). */
export function rewardForStep(step: number): number {
  return 1 + Math.floor(step / 6);
}
