# «Мій світ»

> Перенесено з `CLAUDE.md` 2026-11-27 (розділ ««Мій світ»»). Оновлюй тут, не в `CLAUDE.md`.

Ukrainian is the content itself (`planetFacts.ts`, `stations.ts`, `themeWorlds.ts`); `core/child/world/words/<lang>.ts` lays another language over it by position. The words of all three are in `src/locales/app/<lang>/world.json` (these files run under `node --test`, so they import it by a relative path `with { type: 'json' }`). `useWorld(planet, lang)` names the world in a language; `components/world/useTell.ts` speaks — it makes every phrase from the VOICE's dictionary and the voice's world, so a screen in English with a Polish voice hears Polish.
