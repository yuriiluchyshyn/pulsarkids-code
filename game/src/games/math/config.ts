import { Mechanics } from '@/core/game/kernel/mechanics';
import type { LearningModule, SubCategory } from '@/core/game/kernel/types';
import type { LangCode } from '@/core/language';
import type { Theme } from '@/core/theme/theme.types';
import { fractionsIntro } from './generators/fractions';
import { GEOMETRY_STEPS, geometryIntro } from './generators/geometry';
import { MAZE_STEPS, mazeIntro } from './generators/maze';
import { COMPARE_STEPS } from './generators/compare';
import { BALANCE_STEPS, balanceIntro } from './generators/balance';
import { STAR_STEPS, starIntro } from './generators/star';
import { SHOP_STEPS, shopStage } from './generators/shop';
import { WORD_PROBLEM_STEPS } from './generators/wordProblems';
import { arithmeticIntro, arithmeticSteps, FRACTIONS_STEPS } from './generators/arithmetic';
import type { SubjectDef } from '../shared/templateModule';
import { MATH_SUB } from './ids';
import { MATH_LANGS, mathTexts } from './grammar';
import WORDS from '@/locales/app/uk/games/math.json';

const J = WORDS.config;

/** The subject as the hub shows it. */
export const SUBJECT: SubjectDef = {
  id: 'math',
  title: J.SUBJECT.title,
  description: J.SUBJECT.description,
  icon: '🧮',
  accent: '#a855f7',
};

/**
 * Catalog cards exposed by the Math module, each with its declarative game
 * config (PRD v4.0 §1.2). `steps` is the path length; `tasksPerLevel` how many
 * tasks one level asks — every game states its own.
 */
/** Publication date of the PRD v4.0 game pack (drives the "NEW" badge). */
const V4_RELEASE = '2026-10-06T00:00:00Z';
/** «Більше, менше, дорівнює» (and «Котра година?», now of the Logic galaxy). */
const COMPARE_CLOCK_RELEASE = '2026-10-06T00:00:00Z';
/** «Зоряна Стежка». */
const STAR_PATH_RELEASE = '2026-10-26T00:00:00Z';

/**
 * The games of this subject — their catalog cards, in the order the hub lists
 * them. How each game makes its tasks lives in `tasks.ts` under the same id.
 */
const CARDS: SubCategory[] = [
  {
    id: MATH_SUB.add,
    demo: { kind: 'row', items: ['*', '*', '➕', '*', '🟰', '*', '*', '*'] },
    label: J.CARDS[0].label,
    icon: '➕',
    blurb: J.CARDS[0].blurb,
    // The pack's levels: whole numbers → below zero → decimals → fractions → a mix of them.
    steps: arithmeticSteps('add'),
    difficulty: [1, 3],
    tasksPerLevel: 10,
    /** The last rung of hints leaves four answers of nine (the owner, 2026-11-21). */
    hintAnswersLeft: 4,
    mechanics: Mechanics.GridChoice,
  },
  {
    id: MATH_SUB.sub,
    demo: { kind: 'row', items: ['*', '*', '*', '➖', '*', '🟰', '*', '*'] },
    label: J.CARDS[1].label,
    icon: '➖',
    blurb: J.CARDS[1].blurb,
    steps: arithmeticSteps('sub'),
    difficulty: [1, 3],
    tasksPerLevel: 10,
    /** The last rung of hints leaves four answers of nine (the owner, 2026-11-21). */
    hintAnswersLeft: 4,
    mechanics: Mechanics.GridChoice,
  },
  {
    id: MATH_SUB.mul,
    demo: { kind: 'groups', groups: [2, 2], caption: J.CARDS[2].demo.caption },
    label: J.CARDS[2].label,
    icon: '✖️',
    blurb: J.CARDS[2].blurb,
    steps: arithmeticSteps('mul'),
    difficulty: [2, 3],
    tasksPerLevel: 10,
    /** The last rung of hints leaves four answers of nine (the owner, 2026-11-21). */
    hintAnswersLeft: 4,
    mechanics: Mechanics.GridChoice,
  },
  {
    id: MATH_SUB.div,
    demo: { kind: 'groups', groups: [2, 2], caption: J.CARDS[3].demo.caption },
    label: J.CARDS[3].label,
    icon: '➗',
    blurb: J.CARDS[3].blurb,
    steps: arithmeticSteps('div'),
    difficulty: [2, 3],
    tasksPerLevel: 10,
    /** The last rung of hints leaves four answers of nine (the owner, 2026-11-21). */
    hintAnswersLeft: 4,
    mechanics: Mechanics.GridChoice,
  },
  {
    id: MATH_SUB.mixed,
    demo: { kind: 'row', items: ['*', '*', '➕', '*', '🟰', '*', '*', '*'] },
    label: J.CARDS[4].label,
    icon: '🧮',
    blurb: J.CARDS[4].blurb,
    steps: arithmeticSteps('mixed'),
    difficulty: [1, 3],
    tasksPerLevel: 10,
    /** The last rung of hints leaves four answers of nine (the owner, 2026-11-21). */
    hintAnswersLeft: 4,
    mechanics: Mechanics.GridChoice,
  },
  {
    // Seven stages: read a fraction off a pie → find or colour a pie for a fraction → + − × ÷ of two fractions →
    // several → unlike bottoms → whole and mixed numbers → negative fractions (`docs/games/implemented/смачні_дроби`).
    id: MATH_SUB.fractions,
    demo: { kind: 'pie', food: '🍕', denom: 4, filled: 1 },
    gameId: 'math_tasty_fractions',
    label: J.CARDS[5].label,
    icon: '🍕',
    blurb: J.CARDS[5].blurb,
    steps: FRACTIONS_STEPS,
    // Fractions start at school age and go on to negative ones: 6–10 (★★–★★★).
    difficulty: [2, 3],
    tasksPerLevel: 10,
    /** The last rung of hints leaves four answers of nine (the owner, 2026-11-21). */
    hintAnswersLeft: 4,
    mechanics: [Mechanics.GridChoice, Mechanics.PiePaint],
    hasText: true,
  },
  {
    id: MATH_SUB.balance,
    gameId: 'math_balance_scale',
    label: J.CARDS[6].label,
    icon: '⚖️',
    blurb: J.CARDS[6].blurb,
    intro: J.CARDS[6].intro,
    // The path of «Усний рахунок» on the scales: whole numbers → balloons below zero → decimals → fractions → lines with brackets.
    steps: BALANCE_STEPS,
    difficulty: [1, 3],
    publishDate: V4_RELEASE,
    tasksPerLevel: 10,
    mechanics: Mechanics.BalanceScale,
  },
  {
    id: MATH_SUB.geometry,
    gameId: 'math_geometry_builder',
    label: J.CARDS[7].label,
    icon: '📐',
    blurb: J.CARDS[7].blurb,
    intro: J.CARDS[7].intro,
    steps: GEOMETRY_STEPS,
    difficulty: [1, 3],
    publishDate: V4_RELEASE,
    tasksPerLevel: 10,
    mechanics: Mechanics.DragMatch,
  },
  {
    id: MATH_SUB.maze,
    gameId: 'math_number_maze',
    label: J.CARDS[8].label,
    icon: '🧭',
    blurb: J.CARDS[8].blurb,
    intro: J.CARDS[8].intro,
    // 200 steps, ten rules: multiples, even and odd, ranges, problems, fractions, two rules, negatives, squares, primes.
    steps: MAZE_STEPS,
    difficulty: [2, 3],
    publishDate: V4_RELEASE,
    // One maze is a dozen steps of its own — five make a full level.
    tasksPerLevel: 5,
    mechanics: Mechanics.GridChoice,
  },
  {
    // A sister of the maze with no grid: rays from a star to two–six stars, the rule leading on (`generators/star.ts`).
    id: MATH_SUB.starPath,
    gameId: 'math_star_path',
    label: J.CARDS[13].label,
    icon: '✨',
    blurb: J.CARDS[13].blurb,
    intro: J.CARDS[13].intro,
    steps: STAR_STEPS,
    difficulty: [1, 3],
    publishDate: STAR_PATH_RELEASE,
    // Ten constellations to a level (TRS 2.1): five new paths and one from each of the five steps behind.
    tasksPerLevel: 10,
    mechanics: Mechanics.StarPath,
    hasText: true,
  },
  {
    id: MATH_SUB.shop,
    gameId: 'math_shop_money',
    label: J.CARDS[9].label,
    icon: '🛒',
    blurb: J.CARDS[9].blurb,
    intro: J.CARDS[9].intro,
    // Five stages on a path of 50 (TRS 2.6): whole money → small change → big sums with it → change → story problems.
    steps: SHOP_STEPS,
    difficulty: [1, 3],
    publishDate: V4_RELEASE,
    tasksPerLevel: 8,
    mechanics: [Mechanics.CashTray, Mechanics.GridChoice],
    hasText: true,
  },
  {
    id: MATH_SUB.compare,
    gameId: 'math_compare',
    label: J.CARDS[10].label,
    icon: '🐥',
    blurb: J.CARDS[10].blurb,
    intro: J.CARDS[10].intro,
    // The content pack's 100 steps: whole numbers → «≥» and «≤» → negatives → decimals → fractions.
    steps: COMPARE_STEPS,
    difficulty: [1, 3],
    publishDate: COMPARE_CLOCK_RELEASE,
    tasksPerLevel: 10,
    mechanics: Mechanics.GridChoice,
    hasText: true,
  },
  {
    id: MATH_SUB.wordProblems,
    gameId: 'math_word_problems',
    label: J.CARDS[12].label,
    icon: '📖',
    blurb: J.CARDS[12].blurb,
    intro:
      J.CARDS[12].intro,
    steps: WORD_PROBLEM_STEPS,
    difficulty: [1, 3],
    publishDate: COMPARE_CLOCK_RELEASE,
    tasksPerLevel: 10,
    mechanics: Mechanics.GridChoice,
    hasText: true,
  },
];

/** The games of the galaxy: every one is written in every language of `grammar/`. */
export const GAMES: SubCategory[] = CARDS.map((game) => ({ ...game, langs: MATH_LANGS }));

/**
 * Short, concrete, 6-year-old-level explanation for each adventure — and, in the games that grow a new kind of task
 * along the path, what is new at the step the child has reached.
 */
export function getIntro(subCategoryId: string, _theme: Theme, step: number, lang?: LangCode): string | undefined {
  const T = mathTexts(lang);
  // The game's own intro, as its card has it in this language.
  const own = (lang && T.cards?.games[subCategoryId]?.intro) || GAMES.find((sc) => sc.id === subCategoryId)?.intro;
  switch (subCategoryId) {
    // Each new kind of fraction task is explained when the path reaches it.
    case MATH_SUB.fractions:
      return fractionsIntro(step, lang) ?? T.intro.fractions;
    case MATH_SUB.geometry:
      return geometryIntro(step, lang);
    case MATH_SUB.maze:
      return mazeIntro(step, own, lang);
    case MATH_SUB.starPath:
      return starIntro(step, lang) ?? own;
    case MATH_SUB.balance:
      return balanceIntro(step, lang) ?? own;
    case MATH_SUB.shop:
      // The game's own intro opens the path; every stage after it says what it brings.
      return shopStage(step) === 1 ? own : (T.shop.introAt(shopStage(step)) ?? own);
    case MATH_SUB.compare:
    case MATH_SUB.wordProblems:
      return own;
    // What is new at the step, told when the path reaches it (the pack's intros).
    case MATH_SUB.add:
    case MATH_SUB.sub:
    case MATH_SUB.mul:
    case MATH_SUB.div:
      return arithmeticIntro(subCategoryId, step, lang) ?? own;
    case MATH_SUB.mixed:
      return arithmeticIntro(MATH_SUB.mixed, step, lang) ?? T.intro.mixed;
    default:
      return T.intro.other;
  }
}

/** The words of the galaxy's cards in the languages other than Ukrainian. */
export const TEXTS: LearningModule['texts'] = Object.fromEntries(MATH_LANGS.flatMap((lang) => (mathTexts(lang).cards ? [[lang, mathTexts(lang).cards]] : [])));
