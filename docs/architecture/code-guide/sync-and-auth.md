# Sync and auth (`src/core/account/sync`, `core/account/auth`, `core/account/api`)

> Перенесено з `CLAUDE.md` 2026-11-27 (розділ «Sync and auth»). Оновлюй тут, не в `CLAUDE.md`.

`useRemoteSync` loads `GET /api/state` after login (the app shows a splash until `ready`), then debounces `PUT /api/state` (700 ms) on every store change with the whole persistable state. The parent cabinet pauses auto-save via `useSyncControl` and persists on an explicit Save button.

Two login kinds, both yielding a JWT whose subject is the **parent account id**: parent = Auth0 (email only while Auth0 is not configured — see Accounts); child = nickname + PIN, token also carries `childId`, which is auto-selected after load.
