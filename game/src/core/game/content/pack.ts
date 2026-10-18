/**
 * A task brought in from a game's content pack (`scripts/pack.mjs import`):
 * everything about it but its words, which are in the subject's JSON under
 * `<game>.tasks.<id>` — the prompt, the option labels, the three hints and
 * the facts.
 */
export interface PackTask {
  /** `T0001…`, the pack's own numbering; the key of its words. */
  id: string;
  /** What is asked (`TaskInstance.key`). */
  key: string;
  /** The path step it is new on. */
  level: number;
  /** The answers: a glyph (a sign, a number — the same in every language) or an emoji; a label is in the words. */
  options: { id: string; glyph?: string; emoji?: string }[];
  correctId: string;
  /** What each hint does on the board, rung by rung: `pulse` lights the right answer while it is said, `narrow` leaves two. */
  board: ('pulse' | 'narrow' | null)[];
  /** The task is its language's own (no twin in the voice's language). */
  own?: boolean;
}

/** A comparison «a ? b»: the two sides as written (a point for a decimal) and how they compare. */
export interface PackComparison extends PackTask {
  sides: [string, string];
  /** 1 — the left side is more, 0 — equal, −1 — less. */
  rel: 1 | 0 | -1;
}
