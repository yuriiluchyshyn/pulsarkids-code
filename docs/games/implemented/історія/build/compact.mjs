// Короткий запис постаті чи винаходу для даних паків історії:
// P(emoji, field, year, approx, [uk, en, pl] name, [uk, en, pl] known, [[emoji, uk, en, pl] ×3] clues, [h1 ×3], [h2 ×3]).
export const t = (uk, en, pl) => ({ uk, en, pl });
export const P = (emoji, field, year, approx, name, known, clues, h1, h2) => ({
  emoji,
  field,
  year,
  ...(approx ? { approx: true } : {}),
  name: t(...name),
  known: t(...known),
  clues: clues.map(([e, ...l]) => ({ emoji: e, label: t(...l) })),
  h1: t(...h1),
  h2: t(...h2),
});
