# Generators that tell a story: draw once, tell in any language

> Перенесено з `CLAUDE.md` 2026-11-27 (розділ «Generators that tell a story: draw once, tell in any language»). Оновлюй тут, не в `CLAUDE.md`.

«Логічні задачі» (`logic/content/riddles.ts`) and «Задачі» (`math/generators/wordProblems.ts`) make their text out of names, numbers and grammar. They are split in two:

- the generator **draws** — which skin, which names (by their place in a list), which numbers, what the pictures show — and holds no words. Every roll of the dice is made here, in the same order whatever the language; a card's id is a place in a list, never a word;
- a language's file **tells** the draw (`logic/grammar/riddles/<lang>.ts`, `math/grammar/stories/<lang>.ts`) and may not roll dice or decide anything.

That is what lets one draw be told on the screen in one language and by the voice in another. Ukrainian builds its sentences in code (the original ones, moved as they were); English and Polish story problems are lines with holes (`math/grammar/stories/fill.ts`): `{A}` is «5 apples», `{a?leżą|leży}` picks the verb a Polish number asks for, `{b~}` is a bare number said the way its thing wants («dwie», «czterech»).
