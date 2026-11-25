import { beat } from '@/core/game/hints/script';
import { Mechanics } from '@/core/game/kernel/mechanics';
import type { TaskInstance } from '@/core/game/kernel/types';
import type { ReadingStage, TemplatePayload } from '@/core/game/templates/types';
import type { LangCode } from '@/core/language';
import { fill } from '@/core/language/fill';
import { templateTask, type GameTasks } from '../shared/templateModule';
import UK from '@/locales/app/uk/games/language.json';
import PL from '@/locales/app/pl/games/language.json';
import type { LangPack } from './tasks';

/**
 * «Читайко» (Game Spec & Speech Architecture v1.0): the child reads aloud into the microphone — letters, sounds,
 * syllables, words of two, three and four syllables, sentences: seven stages of twenty steps. A pack's own content
 * (`reading.content` of its `language.json`), in its own language only: what is read, what is asked, the help — all
 * one language. No fact after a right answer (§5.1): the rhythm of reading is kept. The help reads only the start
 * (§5.2): the sound of a letter, the first sound of a syllable, the first syllable(s) of a word, the first word.
 */

/** The game id of «Читайко» within a pack (after the pack's prefix). */
export const READING = 'reading';
/** The packs that have it: the languages read syllable by syllable. */
export const READING_LANGS: LangCode[] = ['uk', 'pl'];
export const READING_STAGES: ReadingStage[] = ['letter', 'sound', 'syllable', 'word_2', 'word_3', 'word_4', 'sentence'];
/** Steps of each stage. */
export const STAGE_STEPS = 20;
/** What the first step of a stage opens at once. */
const FIRST_OPEN = 4;

/** The first step of a stage. */
export const stageStart = (stage: ReadingStage) => READING_STAGES.indexOf(stage) * STAGE_STEPS + 1;

interface ReadingContent {
  items: Record<ReadingStage, string[]>;
  ask: Record<'letter' | 'sound' | 'syllable' | 'word' | 'sentence', string>;
  hint: Record<'letter' | 'syllable' | 'word' | 'sentence', string>;
  said: { correct: string; word: string; wordShort: string; sentence: string; again: string; failed: string };
}
const CONTENT: Partial<Record<LangCode, ReadingContent>> = {
  uk: UK.reading.content as unknown as ReadingContent,
  pl: PL.reading.content as unknown as ReadingContent,
};

/** One thing to read, and the step it is met on. */
interface Item {
  stage: ReadingStage;
  /** The step it opens on. */
  step: number;
  display: string;
  expected: string;
  syllables?: string[];
  accepted?: string[];
  prefix: string;
  /** The help, said aloud. */
  hint: string;
}

const lower = (text: string, lang: LangCode) => text.toLocaleLowerCase(lang);

/** Everything a pack gives to read, in path order. */
function itemsOf(lang: LangCode): Item[] {
  const C = CONTENT[lang];
  if (!C) return [];
  return READING_STAGES.flatMap((stage) => {
    const list = C.items[stage];
    const start = stageStart(stage);
    return list.map((raw, i): Item => {
      // The first step of a stage opens four, so a level has something to ask; the rest spread over its steps.
      const step = i < FIRST_OPEN ? start : start + Math.max(1, Math.floor(((i - FIRST_OPEN + 1) * (STAGE_STEPS - 1)) / (list.length - FIRST_OPEN + 1)));
      if (stage === 'letter' || stage === 'sound') {
        const [shown, forms, sound] = raw.split('|');
        return { stage, step, display: shown, expected: lower(shown, lang), accepted: forms.split(','), prefix: shown, hint: fill(C.hint.letter, { sound }) };
      }
      if (stage === 'syllable') {
        return { stage, step, display: raw, expected: lower(raw, lang), prefix: raw[0], hint: fill(C.hint.syllable, { first: raw[0] }) };
      }
      if (stage === 'sentence') {
        const first = raw.split(' ')[0];
        return { stage, step, display: raw, expected: raw, prefix: first, hint: fill(C.hint.sentence, { prefix: first }) };
      }
      const syllables = raw.split('-');
      // On the first half of a stage the word is shown cut into syllables; then whole (§3).
      const cut = step < start + STAGE_STEPS / 2;
      const prefix = stage === 'word_4' ? syllables.slice(0, 2).join('-') : syllables[0];
      return { stage, step, display: cut ? raw : syllables.join(''), expected: lower(syllables.join(''), lang), syllables, prefix, hint: fill(C.hint.word, { prefix }) };
    });
  });
}

const ITEMS: Partial<Record<LangCode, Item[]>> = Object.fromEntries(READING_LANGS.map((lang) => [lang, itemsOf(lang)]));

/**
 * The path of a pack's «Читайко»: up to the last step that opens something new to read (`docs/architecture/path-length.md`).
 * A word met twice counts where it is met first.
 */
export function readingSteps(lang: LangCode): number {
  const first = new Map<string, number>();
  for (const item of ITEMS[lang] ?? []) {
    const key = `${item.stage}:${item.expected}`;
    first.set(key, Math.min(first.get(key) ?? Infinity, item.step));
  }
  return Math.max(1, ...first.values());
}

const askOf = (C: ReadingContent, stage: ReadingStage) => (stage.startsWith('word') ? C.ask.word : C.ask[stage as keyof ReadingContent['ask']]);

function readTask(item: Item, lang: LangCode, step: number): TaskInstance<TemplatePayload> {
  const C = CONTENT[lang]!;
  const task = templateTask(
    `read:${item.stage}:${item.expected}`,
    askOf(C, item.stage),
    {
      template: Mechanics.VoiceRead,
      stage: item.stage,
      display: item.display,
      expected: item.expected,
      syllables: item.syllables,
      accepted: item.accepted,
      hintPrefix: item.prefix,
      readLang: lang,
      said: C.said,
      // The start only — never the whole word or sentence (§5.2).
      hints: [beat(item.hint)],
    },
    step,
  );
  // The pack's own language through and through: no twin in another one.
  return { ...task, own: true };
}

/** «Читайко» of a pack: every item opened by `step` — the new half of a level is what this step opened. */
export function readingTasks(pack: LangPack): GameTasks {
  const items = ITEMS[pack.lang] ?? [];
  return { pool: (step) => items.filter((item) => item.step <= step).map((item) => readTask(item, pack.lang, step)) };
}
