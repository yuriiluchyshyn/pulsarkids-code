import type { TaskConfig, TaskInstance } from '@/core/game/kernel/types';
import { generateFraction } from './generators/fractions';
import { buildBalanceLevel, generateBalance } from './generators/balance';
import { generateGeometry } from './generators/geometry';
import { generateMaze } from './generators/maze';
import { generateStarPath } from './generators/star';
import { generateShop } from './generators/shop';
import { generateCompare } from './generators/compare';
import { generateClock } from './generators/clock';
import { generateWordProblem } from './generators/wordProblems';
import { MATH_SUB } from './ids';
import { buildArithmeticLevel, buildFractionsLevel, FRACTIONS_PACK_FROM, generateArithmetic, generateFractionsExtra, isArithmeticGame } from './generators/arithmetic';

/**
 * The level of a game made as a whole. «Додавання», «Віднімання», «Множення», «Ділення» and «Усний Рахунок»
 * take theirs from their packs: the step's five new sums and five twins of the steps behind it — and so do the
 * sums of «Смачні Дроби» (from `FRACTIONS_PACK_FROM`) and the scales of «Математичні ваги». The other games, and the pictures of «Смачні Дроби», make
 * their tasks one at a time (`undefined`: the shell's way).
 */
export function buildLevel(config: Omit<TaskConfig, 'index'>, count: number): TaskInstance[] | undefined {
  if (isArithmeticGame(config.subCategoryId)) return buildArithmeticLevel(config.subCategoryId, config, count);
  if (config.subCategoryId === MATH_SUB.fractions && config.step >= FRACTIONS_PACK_FROM) return buildFractionsLevel(config, count);
  if (config.subCategoryId === MATH_SUB.balance) return buildBalanceLevel(config, count);
  return undefined;
}

/**
 * Makes one task of a game: every game has its own generator in `generators/`.
 * All of them produce payloads for the shared templates.
 */
export function generateTask(config: TaskConfig): TaskInstance {
  if (isArithmeticGame(config.subCategoryId)) return generateArithmetic(config.subCategoryId, config);
  switch (config.subCategoryId) {
    case MATH_SUB.fractions:
      return config.step >= FRACTIONS_PACK_FROM ? generateFractionsExtra(config) : generateFraction(config);
    case MATH_SUB.balance:
      return generateBalance(config);
    case MATH_SUB.geometry:
      return generateGeometry(config);
    case MATH_SUB.maze:
      return generateMaze(config);
    case MATH_SUB.starPath:
      return generateStarPath(config);
    case MATH_SUB.shop:
      return generateShop(config);
    case MATH_SUB.compare:
      return generateCompare(config);
    case MATH_SUB.wordProblems:
      return generateWordProblem(config);
    case MATH_SUB.clock:
      return generateClock(config);
    default:
      throw new Error(`math: no tasks for «${config.subCategoryId}»`);
  }
}
