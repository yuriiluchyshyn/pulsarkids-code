/**
 * What parents can talk about with a child after a week of a game — the weekly letter's «Ідея для розмови»
 * (`docs/architecture/emails.md`, `scripts/talk.mjs` writes it out for the API). A path is told in blocks of five
 * levels; every block has five sets of five sentences, and a letter picks one set at random, so a child who stays
 * in one block for weeks still gets new words.
 *
 * A sentence is written once per game (or per stage of it) and filled by the script with the block itself:
 *
 * - `{name}` — the child's name, **in the nominative only** (`Нехай {name} пояснить…`, never «Попросіть {name}…»);
 * - `[вивчив|вивчила]` — the boy's and the girl's word (Ukrainian, Polish); English needs none;
 * - `{ex1}`, `{ex2}` — real tasks of the block's levels, quoted in the language's marks (only where `examples`);
 * - `{from}`, `{to}` — the block's first and last level.
 *
 * Parents read it: lead with what was learned, ask open questions, propose something to do together away from the
 * screen, keep the content rules (no «не» to the child, no guilt, no screen-time pressure).
 */
export type TalkLang = 'uk' | 'en' | 'pl';

export const TALK_LANGS: readonly TalkLang[] = ['uk', 'en', 'pl'];

/** Sets a block has: a letter picks one of them. */
export const TALK_SETS = 5;

/** Five sentences: what was learned, a question, another question, something to do together, a topic to talk about. */
export type TalkSet = readonly [learned: string, ask: string, ask2: string, together: string, topic: string];

export interface TalkStage {
  /** The first path level the stage's sets are for; the first stage starts at 1. */
  from: number;
  sets: Record<TalkLang, readonly TalkSet[]>;
}

export interface GameTalk {
  /** The game's tasks are told by name in its sets (`{ex1}`, `{ex2}`): false where every task asks the same words. */
  examples?: boolean;
  stages: readonly TalkStage[];
}

/** A game whose words are the same along its whole path. */
export const talk = (sets: Record<TalkLang, readonly TalkSet[]>, examples = false): GameTalk => ({ examples, stages: [{ from: 1, sets }] });
