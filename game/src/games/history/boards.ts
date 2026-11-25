import { Mechanics } from '@/core/game/kernel/mechanics';
import type { LangCode } from '@/core/language';
import type { TaskInstance } from '@/core/game/kernel/types';
import type { Card, TemplatePayload, TilePuzzleGrid, TilePuzzleMode } from '@/core/game/templates/types';
import type { PackBoardTask, PackCard } from '@/core/game/content/pack';
import { beat } from '@/core/game/hints/script';
import { asCue } from '@/core/game/cues/cues';
import { progressOf, templateTask } from '../shared/templateModule';
import UK from '@/locales/app/uk/games/history.json';
import EN from '@/locales/app/en/games/history.json';
import PL from '@/locales/app/pl/games/history.json';

/**
 * The history games' boards made from data (`docs/architecture/history-interactive-boards.md`): the portrait and
 * invention puzzles every person and invention brings (UI_TILE_PUZZLE), and the tasks of the content packs
 * (`content/pack_<game>.ts`, words under `pack_<game>.tasks` of the subject's JSON) on all six boards.
 */

type Json = typeof UK;
const BY_LANG: Record<LangCode, Json> = { uk: UK, en: EN as unknown as Json, pl: PL as unknown as Json };
const json = (lang: LangCode | undefined): Json => BY_LANG[lang ?? 'uk'] ?? UK;

/** The puzzles' own words: what is asked and the three hints, by board mode. */
export const boardTexts = (lang?: LangCode) => json(lang).boards;

/** The words of a pack's task in a language, by their path in the task (`prompt`, `options[0].label`, `hints[2].text`). */
function packWords(lang: LangCode | undefined, game: string, id: string): Record<string, string | string[]> {
  const all = json(lang) as unknown as Record<string, { tasks?: Record<string, Record<string, string | string[]>> }>;
  return all[game]?.tasks?.[id] ?? {};
}

/**
 * A pack's picture ids, as files of `public/`: the portraits and inventions already there (with their licences in
 * `public/people/CREDITS.md`, `public/things/CREDITS.md`). An id not listed stays its emoji.
 */
const PICTURES: Record<string, string> = {
  portrait_leonardo: '/people/davinci.webp',
  portrait_armstrong: '/people/armstrong.webp',
  portrait_newton: '/people/newton.webp',
  portrait_einstein: '/people/einstein.webp',
  portrait_shevchenko: '/people/shevchenko.webp',
  portrait_copernicus: '/people/copernicus.webp',
  portrait_curie: '/people/curie.webp',
  portrait_kadeniuk: '/people/kadeniuk.webp',
  inv_printing_press: '/things/inv_press.webp',
  inv_an225_mriya: '/things/inv_mriya.webp',
  inv_pl_kerosene_lamp: '/things/inv_pl_lamp.webp',
  inv_helicopter: '/things/inv_helicopter.webp',
  inv_airplane: '/things/inv_plane.webp',
};
/** A pack's picture: an id of `PICTURES`, or a file of `public/` named straight (`people/einstein` → `/people/einstein.webp`). */
export const pictureOf = (id: string | undefined): string | undefined => {
  if (!id) return undefined;
  if (/^(people|things)\/[a-z0-9_]+$/.test(id)) return `/${id}.webp`;
  return PICTURES[id];
};

/** How a puzzle is cut along the path (the five degrees of `docs/games/implemented/історія/`): bigger pieces first. */
export function puzzleShape(step: number, steps: number): { grid: TilePuzzleGrid; mode: TilePuzzleMode; showOutlines: boolean } {
  const p = progressOf(step, steps);
  if (p < 0.2) return { grid: '2x2', mode: 'tray', showOutlines: true };
  if (p < 0.4) return { grid: '3x2', mode: 'tray', showOutlines: true };
  if (p < 0.6) return { grid: '3x2', mode: 'tray', showOutlines: false };
  if (p < 0.8) return { grid: '3x3', mode: 'tray', showOutlines: false };
  return { grid: '3x3', mode: 'board_shuffle', showOutlines: false };
}

/** A stable number from a key: the same task cuts the same pieces, in every language. */
export function seedOf(key: string): number {
  let h = 2166136261;
  for (let i = 0; i < key.length; i += 1) h = Math.imul(h ^ key.charCodeAt(i), 16777619);
  return h >>> 0;
}

const BOARD_OF: Record<TilePuzzleMode, string[]> = {
  tray: ['pulse:tile_0', 'arrow:tile_0->slot_0', 'ghost:answer'],
  board_shuffle: ['pulse:tile_0', 'arrow:tile_0->slot_0', 'ghost:answer'],
};

/**
 * A puzzle of a picture: a person's portrait or an invention, cut as the step asks. Its name is the task's `outro`,
 * shown and read once the picture is whole.
 */
export function puzzleTask(key: string, prompt: string, picture: Card, step: number, steps: number, lang: LangCode | undefined): TaskInstance<TemplatePayload> {
  const shape = puzzleShape(step, steps);
  const T = boardTexts(lang);
  const hints = (shape.mode === 'tray' ? T.trayHints : T.fieldHints).map((text) => beat(text));
  return templateTask(
    key,
    prompt,
    {
      template: Mechanics.TilePuzzle,
      ...shape,
      picture,
      initialOrder: [],
      seed: seedOf(key),
      boards: BOARD_OF[shape.mode],
      hints,
      // On the field nothing can be put in a wrong place: a long silence opens the hints instead.
      hintsOnIdle: shape.mode === 'board_shuffle',
    },
    step,
    picture.label,
  );
}

/** Whether a pack's task is asked of a child of `country` (`only`). */
export const forCountry = (task: Pick<PackBoardTask, 'only'>, country: string | undefined): boolean => !task.only || (country !== undefined && task.only.includes(country.toLowerCase()));

/** A card of a pack's task with its words. */
function cardOf(c: PackCard, label: string | undefined): Card {
  const image = pictureOf(c.img);
  return { id: c.id, emoji: c.emoji, label, ...(image ? { image } : {}) };
}

/** A pack's task as the board plays it, in a language. `game` is the words' section (`pack_world_figures`). */
export function packTask(game: string, t: PackBoardTask, step: number, lang: LangCode | undefined): TaskInstance<TemplatePayload> {
  const W = packWords(lang, game, t.id);
  const text = (path: string) => (typeof W[path] === 'string' ? (W[path] as string) : undefined);
  const list = (cards: PackCard[] | undefined, at: string) => (cards ?? []).map((c, i) => cardOf(c, text(`${at}[${i}].label`)));
  const hints = (t.board ?? []).map((_, i) => text(`hints[${i}].text`)).filter((s): s is string => Boolean(s)).map((s) => beat(s));
  const prompt = text('prompt') ?? '';
  const boards = (t.board ?? []).map((b) => b ?? '');
  switch (t.mechanic) {
    case Mechanics.TilePuzzle: {
      const picture: Card = { id: 'picture', emoji: t.fallbackEmoji, label: text('caption'), ...(pictureOf(t.image) ? { image: pictureOf(t.image) } : {}) };
      return templateTask(
        t.key,
        prompt,
        {
          template: Mechanics.TilePuzzle,
          grid: t.grid ?? '2x2',
          mode: t.mode ?? 'tray',
          showOutlines: t.showOutlines ?? true,
          picture,
          initialOrder: t.initialOrder ?? [],
          seed: seedOf(t.key),
          boards,
          hints,
          hintsOnIdle: t.mode === 'board_shuffle',
        },
        step,
        picture.label,
      );
    }
    case Mechanics.MysteryCase:
      return templateTask(
        t.key,
        prompt,
        {
          template: Mechanics.MysteryCase,
          caseTheme: t.caseTheme ?? 'suitcase',
          clues: (t.clues ?? []).map((c, i) => ({ ...cardOf(c, text(`clues[${i}].label`)), ...(c.sealed ? { sealed: true } : {}) })),
          options: list(t.options, 'options'),
          correctId: t.correctId ?? '',
          boards,
          hints,
        },
        step,
      );
    case Mechanics.GridChoice:
      return templateTask(t.key, prompt, { template: Mechanics.GridChoice, cols: 3, options: list(t.options, 'options').map(asCue), correctId: t.correctId ?? '', hints }, step);
    case Mechanics.DragMatch:
      return templateTask(t.key, prompt, { template: Mechanics.DragMatch, items: list(t.items, 'items'), slots: list(t.slots, 'slots'), pairs: t.pairs ?? {}, hints }, step);
    case Mechanics.ChronoSequence: {
      const ends = W.ends;
      return templateTask(
        t.key,
        prompt,
        {
          template: Mechanics.ChronoSequence,
          cards: list(t.cards, 'cards'),
          initial: t.initial ?? [],
          orientation: 'horizontal',
          timelineTheme: t.timelineTheme ?? 'history_portal',
          ...(Array.isArray(ends) && ends.length === 2 ? { ends: [ends[0], ends[1]] as [string, string] } : {}),
          hints,
        },
        step,
      );
    }
    case Mechanics.SorterBins:
      return templateTask(
        t.key,
        prompt,
        { template: Mechanics.SorterBins, item: cardOf(t.item ?? { id: 'item' }, text('item.label')), bins: list(t.bins, 'bins'), correctBinId: t.correctBinId ?? '', hints },
        step,
      );
    default:
      throw new Error(`history pack task ${t.key}: unknown board ${t.mechanic}`);
  }
}

/** A pack's tasks by the learning step they are new on, for a child of `country`. */
export function packAt(tasks: readonly PackBoardTask[], step: number, country: string | undefined): PackBoardTask[] {
  return tasks.filter((t) => t.level === step && forCountry(t, country));
}
/** A pack's tasks opened by `step`. */
export function packUpTo(tasks: readonly PackBoardTask[], step: number, country: string | undefined): PackBoardTask[] {
  return tasks.filter((t) => t.level <= step && forCountry(t, country));
}
