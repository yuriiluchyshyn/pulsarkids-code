# State (`src/core/child/store/useGameStore.ts`)

> Перенесено з `CLAUDE.md` 2026-11-27 (розділ «State»). Оновлюй тут, не в `CLAUDE.md`.

One Zustand store. The persisted shape is only `{ children: ChildState[], activeChildId, parentLang }` — a parent account holds several children. The active child's fields (`profile`, `themeId`, `settings`, `progress`, …) are **mirrored** onto the store root so components read `s.settings` directly; every mutation must go through `patchActive` / `commit` so `children[]` and the mirror stay consistent. `hydrate` → `fromPersisted` → `migrateChild` fills defaults for missing fields; a new field needs a default there.
