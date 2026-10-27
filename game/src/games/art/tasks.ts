import { Mechanics } from '@/core/game/kernel/mechanics';
import type { TaskConfig, TaskInstance } from '@/core/game/kernel/types';
import type { Card, TemplatePayload } from '@/core/game/templates/types';
import { shuffle } from '@/core/utils/random';
import { templateTask, type GameTasks } from '../shared/templateModule';
import type { PackColorMix } from '@/core/game/content/pack';
import { beat } from '@/core/game/hints/script';
import { MAX_DROPS, type GlitterId } from '@/core/game/templates/colorMix';
import { own } from '@/core/language/marks';
import { COLORS, LEARN_STEPS, TUBES, type ColorId } from './content/data';
import { TASKS as MIXES } from './content/mixer';
import { artTexts } from './grammar';

type Tasks = TaskInstance<TemplatePayload>[];

/** «Змішувач Кольорів» by the path step a task is new on. */
const MIX_BY_STEP = new Map<number, PackColorMix[]>();
for (const task of MIXES) MIX_BY_STEP.set(task.level, [...(MIX_BY_STEP.get(task.level) ?? []), task]);

/** The mixer's path: as long as its content pack. */
export const MIX_STEPS = Math.max(...MIX_BY_STEP.keys());

/** What each rung of a pack's ladder blinks while it is said: the tubes (and glitter) of a `pulse`. */
const focusOf = (board: string): string[] | undefined =>
  board.startsWith('pulse:') ? board.slice('pulse:'.length).split(',').map((id) => (id.startsWith('glitter:') ? id : `tube:${id}`)) : undefined;

/**
 * «Змішувач Кольорів» (UI_COLOR_MIX): the content pack's 300 colours
 * (`content/mixer.ts`, 50 steps) in the four stages of the update spec
 * (TRS 2.7): two base paints → three drops → four drops (proportions, tone)
 * → five drops and more, and glitter; within a stage familiar names come
 * first and the table fills up. The pool of a step is every colour opened so far;
 * the shell splits it into new and recalled. Each task brings its ladder of
 * three hints, each also a picture on the board (`boards`), and one fact.
 */
function mixer(step: number, config: Pick<TaskConfig, 'lang'>): Tasks {
  const T = artTexts(config.lang);
  return MIXES.filter((task) => task.level <= step).map((task) => {
    const words = T.mixTask(task.id);
    return templateTask(
      task.key,
      task.own ? own(words.prompt) : words.prompt,
      {
        template: Mechanics.ColorMix,
        target: { name: words.name, color: task.hex, emoji: task.emoji, ...(task.glitter ? { glitter: task.glitter as GlitterId } : {}) },
        tubes: task.tubes.map((id) => ({ id, name: T.tubes[id], color: TUBES[id] })),
        glitters: task.glitters.map((id) => ({ id: id as GlitterId, name: T.glitters[id] })),
        recipe: task.recipe,
        maxDrops: task.maxDrops ?? MAX_DROPS,
        boards: task.board,
        hint: words.hints[0],
        hints: words.hints.map((text, i) => beat(text, focusOf(task.board[i]))),
      },
      step,
      words.facts.map((fact, i) => (task.ownFacts?.includes(i) ? own(fact) : fact)),
    );
  });
}

/** Answers on a colour board. */
const CHOICES = 6;

/** How far apart two colours look (plain RGB distance; a sparkle against none counts as far). */
function distance(a: ColorId, b: ColorId): number {
  const rgb = (id: ColorId) => {
    const hex = COLORS[id].hex;
    return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  };
  const [x, y] = [rgb(a), rgb(b)];
  const shine = (id: ColorId) => Boolean((COLORS[id] as { shine?: boolean }).shine);
  return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]) + (shine(a) === shine(b) ? 0 : 120);
}

/**
 * The five other colours on a board: early on any of the colours learnt so
 * far; the further the path, the more of them are the colours that look most
 * like the one asked (sky blue beside blue and turquoise).
 */
function others(color: ColorId, opened: readonly ColorId[], step: number): ColorId[] {
  const rest = opened.filter((c) => c !== color);
  const near = step <= 2 ? 0 : Math.min(CHOICES - 1, Math.ceil(step / 4));
  const close = [...rest].sort((a, b) => distance(color, a) - distance(color, b)).slice(0, near);
  const far = shuffle(rest.filter((c) => !close.includes(c))).slice(0, CHOICES - 1 - close.length);
  return [...close, ...far];
}

/**
 * «Вивчаємо кольори» (UI_GRID_CHOICE): «Вибери жовтий колір» — six blobs of
 * colour, no names; or «Який це колір?» — a splash of it and six names. Every
 * step opens new colours (`LEARN_STEPS`), and the boards fill with colours
 * that look more and more alike. No facts: the next task follows at once.
 */
function colors(step: number, config: Pick<TaskConfig, 'lang'>): Tasks {
  const T = artTexts(config.lang);
  const opened = LEARN_STEPS.slice(0, step).flat();
  const swatch = (id: ColorId): Card['swatch'] => ({ color: COLORS[id].hex, shine: (COLORS[id] as { shine?: boolean }).shine });
  return opened.flatMap((color) => {
    const board = shuffle([color, ...others(color, opened, step)]);
    const named = shuffle([color, ...others(color, opened, step)]);
    return [
      templateTask(
        `color:pick:${color}`,
        T.pickColor(color),
        {
          template: Mechanics.GridChoice,
          cols: 3,
          // No names and no speaker: they would say which one it is.
          options: board.map((id) => ({ id, swatch: swatch(id) })),
          correctId: color,
        },
        step,
      ),
      templateTask(
        `color:name:${color}`,
        T.nameColor,
        {
          template: Mechanics.GridChoice,
          cols: 3,
          stimulus: { swatch: swatch(color) },
          options: named.map((id) => ({ id, label: T.colors[id] })),
          correctId: color,
        },
        step,
      ),
    ];
  });
}

/** Task generators of every game, by game id (the cards are in `config.ts`). */
export const TASKS: Record<string, GameTasks> = {
  mixer: { pool: mixer },
  colors: { pool: colors },
};
