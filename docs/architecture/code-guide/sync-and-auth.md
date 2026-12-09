# Sync and auth (`src/core/account/sync`, `core/account/auth`, `core/account/api`)

> Перенесено з `CLAUDE.md` 2026-11-27 (розділ «Sync and auth»). Оновлюй тут, не в `CLAUDE.md`.

`useRemoteSync` loads `GET /api/state` after login (the app shows a splash until `ready`), then debounces `PUT /api/state` (700 ms) on every store change with the whole persistable state. The parent cabinet pauses auto-save via `useSyncControl` and persists on an explicit Save button.

Two login kinds, both yielding a JWT whose subject is the **parent account id**: parent = Auth0 (email only while Auth0 is not configured — see Accounts); child = nickname + PIN, token also carries `childId`, which is auto-selected after load.

**The PIN** (`docs/specs/features/child-pin.feature`): kept as `wk_children.pin_hash` — Argon2id, a salt per child, keyed with `SECRETS_KEY` (`core/child/Pins`; change that key and every PIN must be set anew). It never leaves the server: the save says `hasPin`, the cabinet sends `pin` (a new one) or `clearPin`; none sent — the kept one stays. The column `pin` is emptied by `SchemaService` at the first start and is to be dropped later; an API older than 2026-12-02 must not be started on such a database (it would read an empty PIN as «no PIN»). `ChildLoginService`: by nickname only with a PIN, 5 wrong codes per child and 20 per address, then 15 minutes (in memory).

**A child's session** gets its own profile only (`GET /api/state`), saves only its own game (`scope: game`), and holds only its own seat. «Хто грає?» reads `GET /api/auth/child-login/players` and takes a session of the picked child (`{ childId, pin }`).
