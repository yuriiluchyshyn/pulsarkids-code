# CLAUDE.md — pulsar-kids-parent (`@pulsar/cabinet`)

The parents' cabinet and the parents' sign-in (Vite + React 18 + TS): children, play time, languages, the plan and payment (Stripe), letters' settings. Served at `/parents/…`, files under `/cabinet/`. It registers the game's modules (`@pulsar/game/games`) to read a child's progress by the game's rules; `@/` in its files is its own `src/`, in the game's files the game's (`scopedAtAlias`).

## Commands

```bash
npm run dev        # :4324, /api → :4323
npm run build      # tsc -b && vite build
```

## Docs — `docs/architecture/code-guide/`

`state.md`, `sync-and-auth.md`, `accounts.md`, `account-sources.md`, `pricing-and-stripe.md`, `availability.md`, `screen-time.md`; business specs `docs/specs/features/` (the API runs them), test cases `docs/test-cases/parents/`.

## Stripe and Auth0

- Stripe: changes only in the sandbox; production only through `scripts/stripe-promote.mjs` (dry run → the owner's yes → `--apply`). Skill `stripe-changes`. Nothing about plans is kept in our database.
- Auth0: `scripts/auth0/` (actions, letters, the login page). The tenant is Pulsar Kids' own: always pass `--tenant`.
- Services send their own letters and run their own flows; our code only does what no service can.
