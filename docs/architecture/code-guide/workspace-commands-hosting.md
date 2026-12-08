# Workspace, commands, hosting — повний текст

> Перенесено з `CLAUDE.md` 2026-11-27. У `CLAUDE.md` — стисло.

## Workspace layout

The git repository is `pulsar-kids/` (GitHub `yuriiluchyshyn/wonderkids`); this file is at its root. Since 2026-11-23 the code is in three folders at the root, one per deployable, plus what the two front ends share:

| Folder | What | Deployed to |
|---|---|---|
| `website/` (`@pulsar/site`) | the public site | `pulsarkids.com` |
| `game/` (`@pulsar/game`) | the child's portal, the parents' cabinet, the admin panel | `pulsarkids.com/play/…`, `/parents/…` (files under `/app/`) |
| `api/` | the API (Java, Spring Boot, Maven) | `api.pulsarkids.com` |
| `pulsar-kids-ui/` (`@pulsar/ui`) | the look `website/` and `game/` share: icons, typefaces, colours, shared styles | — |
| `pulsar-kids-mail-templates/` (`@pulsar/mail-templates`) | the letters' templates (`email-templates/`), read by the API, the scripts and the admin's preview | Resend |
| `packages/` | the code `website/` and `game/` share (npm workspaces) | — |
| `docs/` | **all documentation** (map: `docs/README.md`) | — |
| `scripts/` | dev / deploy helper scripts; `scripts/aws/` — the server (see «Hosting») | — |

The root is the npm workspaces root (`package.json`: `website`, `game`, `pulsar-kids-ui`, `pulsar-kids-mail-templates`, `packages/*`; `npm install` links each into `node_modules/@pulsar/`). `pulsar-kids/` sits in a non-git workspace folder `WonderKids/` with what every project shares (secrets `../.aws/`, `../.secrets/`, `../.gcloud/`; general skills `../.agents/skills/`; `../.claude/`, `../.kiro/`) and the separate marketing project.

- `docker-compose.yml` — local Postgres 16 on host port **54329** (`name: wonderkids` keeps the old volume).
- `docs/` — `product/` (start with `00-business-overview.md`, the core of the product), `architecture/` (technical decisions; the detailed code docs in `architecture/api-code-implementation/`, `architecture/game-code-implementation/` — game architecture, authoring guide, level design, journal games, «Мій світ», browser support —, `architecture/website-code-implementation/` — site structure, analytics, AI visibility), `games/implemented/` (each game's living description and the content packs the import scripts read), `test-cases/` (when behaviour changes, the cases that describe it change in the same task; format: its `README.md`), `inbox/` (documents waiting to be implemented — the skill `inbox-processor` takes them through plan → approval → code → `archive/<date>/`), `future/`, `archive/`, `env-aws-prod/` (not in git). `docs/docs-gemini-notebook*.md` and `.claude/skills-gemini-notebook*.md` are generated (`scripts/docs-notebook.mjs`, split into `_2`, `_3`… when one Google Doc cannot hold them) — never edit them.
- `.claude/skills/` — this project's skills (`game-task-pack`, `game-implementation`, `architecture-docs`, `pulsar-ui-rules`, `inbox-processor` — documents from `docs/inbox/`, `pulsar-voice`, `stripe-changes` — every Stripe change in the sandbox first, production only through `scripts/stripe-promote.mjs` after the owner's approval, `showcase-campaigns` — a season's campaign or a new offer and a new theme of the site and the paywall). Our own skills sit directly in `.claude/skills/<name>/` (Claude Code does not see a nested `custom/` folder); third-party ones only in `../.agents/skills/`. General third-party skills (SEO, texts, paywalls, Stripe, React) are one level up, in `../.agents/skills/`; which goes where — `../.claude/skills/README.md`. A session started inside `pulsar-kids/` lists only this project's skills (the search stops at the git root); start in `WonderKids/` to have all levels.
- `../wonderkids-marketing-handoff/` — all marketing (strategy, our marketing skills, SMM Webportal, the reel engine); a separate repository; entry: its `CLAUDE.md`.
- `docs/product/archive/` — the original PRD, Tech Spec v2.1, PRD v4.0 (it wins over the older two where they disagree — e.g. v4.0 removed the parent's "minimum tasks per level" setting) and Tech Spec v6 (the language / logic / astronomy / art game pack). Code comments cite them (`PRD §4.1`, `FR-GAME-02`, `PRD v4.0 §2.3`, …).
- `../improvements/` — screenshot batches of requested UI changes (red marks on a screenshot = what to fix).
- GitHub Actions: `.github/workflows/` (`deploy.yml`, `site-availability.yml`, `quality.yml` — the browser specifications and mutation testing); a push that changes only `docs/` or `scripts/` deploys nothing.
- `docs/specs/features/*.feature` — the business specifications (Gherkin, Ukrainian). `docs/rfc/` — RFCs with the owner's decisions (RFC-001: Document-Driven Development). `docs/inbox/` — incoming documents (skill `inbox-processor`).
- `infra/` — Terraform of production as it already is (`import` only, nothing new; state outside git) — `docs/architecture/infrastructure.md`. `.devcontainer/` — the same tools for a person and an agent (mounts the whole `WonderKids/`).

**Spec-first (RFC-001): a new feature or game starts with its business specification.** 1) Write `docs/specs/features/<feature>.feature` from what `docs/inbox/` asks and **stop for the owner's approval** before any code. 2) The API and Cucumber steps for its `@api` scenarios → `mvn test` (with ArchUnit). 3) The game/site and Playwright-BDD steps for its `@ui` scenarios → `npm run e2e -w @pulsar/game`. 4) Every scenario green on both levels, then the documents go where they belong. How it is built — `docs/architecture/testing.md`; the rules of the specification — `docs/specs/README.md`.

The repo itself is an npm-workspaces monorepo plus a Maven project — **three deployables and what the two front ends share**:

- `game/` (`@pulsar/game`) — the child's portal, the parents' cabinet and the admin panel. Serves `pulsarkids.com/play/…` and `pulsarkids.com/parents/…` (its files under `/app/`). **Every path in this file that starts with `src/`, `tests/` or `public/` is inside `game/`.**
- `api/` — the API: one Spring Boot service, not an npm workspace (Maven, `pom.xml`). Host `api.*`; runs as a plain `java -jar` service on the server. A Java class named in this file without a folder (`ScreenTime.java`, `AdminFeedbackController`) is under `api/src/main/java/com/pulsarkids/api/` — see «API».
- `website/` (`@pulsar/site`) — the public site on the root domain: one static page per language, with its own styles (`website/src/styles`), scripts (`website/src/scripts`), texts (`website/src/locales`) and list of languages (`website/src/languages.ts`).
- `packages/` — only what BOTH use; neither project imports from the other:
  - `@pulsar/i18n` — the translation engine (`createTranslator`) and the check both test suites run over their dictionaries (`dictionaryProblems`). It has no texts and no list of languages: each project brings its own.
  - `@pulsar/platform` — what the site and the game agree on: the hosts and ports (`publicUrls`, `portalHost`, `isLocalHost`, `DEV_PORT`), the cookie of a visitor's language (`LANG_COOKIE`), a visitor's source (`sourceOfQuery`), the legal pages and the address to write to (`LEGAL_DOCS`, `legalUrl`, `CONTACT_EMAIL`). The entry is pure; what touches cookies and `localStorage` is `@pulsar/platform/browser`.
  - `@pulsar/catalog` — the catalogue of games, **written by the game for the site**: `src/<lang>.json` lists every game written in that language — its card and real tasks from the first, the middle and the last step — and is made by `game/scripts/catalog.mjs` (`npm run catalog` in `game/`). Never edited by hand; `game/tests/catalog.test.mjs` fails when it is stale. See «A page for every game».
- `pulsar-kids-ui/` (`@pulsar/ui`, a dependency of the site and the game) — the look both wear. `LOGO`/`logoMarkSvg` (`src/icons/icons.ts`) — the one mark of Pulsar Kids, its orbiting star in `src/styles/logo.css`, its files written by `scripts/brand-icons.mjs`; `src/icons/`: the galaxies' drawn planets (`galaxies.ts`: `galaxyIconSvg` on the site, `GalaxyIcon` in the game — never the galaxy's emoji where it has a drawing; exported for the videos to `../wonderkids-marketing-handoff/projects/pulsar-kids/marketing-handoff/brand/galaxies/`), the icons (`brandAssets()` Vite plugin puts `/favicon.svg` and `/apple-touch-icon.png` into each build), the two typefaces as our own files (`fonts.css` — see «Legal») and the colours of the night sky (`src/styles/night-sky.css`: `--pulsar-ink`, `--pulsar-accent`, `--pulsar-sky-1`, … — used by the site, the game's login pages and the Solar System; the same values for code are `PULSAR` in `@pulsar/ui/colors`, and `tests/colors.test.ts` keeps the two equal). The admin panel's line icons are `@pulsar/ui/admin-icons`. A screen's own styles and the pictures of the tasks stay in `website/` and `game/`.
- `pulsar-kids-mail-templates/` (`@pulsar/mail-templates`) — the letters' templates: `email-templates/<lang>/<name>.html` (uk, en, pl — the sources), `email-templates/templates.json`, `email-templates/mocks/`, and `email-templates/brevo/` — generated by `scripts/brevo-templates.mjs`, each letter as Brevo gets it (never edit). The game depends on it (the admin bundles the mocks through the Vite alias `@mail-templates`); `scripts/brevo-templates.mjs` puts it into Brevo.

A package is plain TypeScript read from source (`exports` → `./src/*.ts`, no build step); inside a package relative imports carry the `.ts` extension, because Node and the Vite config load them as they are. **Something goes into `packages/` only when both projects really use it** — the site's buttons and the game's components are different things and stay where they are.

# Commands

From the repository root:

```bash
npm run dev:game   # the game — Vite on http://localhost:4321, bound to LAN; its /api is passed on to the backend on :4323 (start it: scripts/dev.sh)
npm run dev:site   # the site — Vite on http://localhost:4322 (/, /uk/, /pl/); its links and its form find the game on 4321
npm run build      # both: tsc -b && vite build in each — the only correctness check available
npm run build:game # (or build:site) one of them
npm test           # every workspace's tests
npm run check:content    # plays every game's generator at every path step and validates each task
(cd game && npm run catalog)   # writes packages/catalog — what the site's pages of games are made from; run after changing a game's card or tasks
npm run e2e -w @pulsar/game     # the business specifications tagged @ui in a real browser (Playwright-BDD, real API on a throwaway PostgreSQL); first: npm run e2e:install -w @pulsar/game
(cd api && mvn test)            # the API: ApiTest, the specifications tagged @api (Cucumber, BddTest), the architecture rules (ArchUnit)
(cd api && mvn -Ppitest test-compile org.pitest:pitest-maven:mutationCoverage)   # mutation testing; fails below the threshold in api/pom.xml
scripts/terraform.sh plan       # production in AWS vs infra/ — reads only; `apply` is the owner's; the state travels encrypted in infra/state/ (commit it)
node scripts/docs-sync.mjs backup-list   # the nightly encrypted database backups on the owner's Drive (docs/architecture/backups.md)
```

Inside `game/` or `website/` the usual `npm run dev | build | preview | test` work on that project alone. From the parent folder, `./scripts/dev.sh [game|site|api|all] [port]` does the same (and installs deps if missing) — and for the game it also builds and starts the backend (`mvn -q -DskipTests package`, then `java -jar api/target/pulsar-api.jar` on port 4323). The backend alone: `cd backend && mvn test` (unit tests + `ApiTest`, which drives every endpoint over HTTP against a PostgreSQL it starts itself — no Docker, never the production database), `mvn -q -DskipTests package`. `scripts/dev-prod.sh` runs the local API on production's database (an SSH tunnel to the server's PostgreSQL on localhost:54330) and variables — no letters sent, no site rebuilds; everything done there changes real data, and its start applies this machine's `schema.sql` to production (`docs/architecture/environment.md`). `docker compose up -d db` starts a local Postgres on 54329, used only when `DATABASE_URL` is not set in `game/.env.local`.

```bash
cd game && node --test tests/engine.test.ts   # a single test file
```

- Tests run on plain Node (≥ 22.18 for `.ts` type-stripping), so anything they import must be free of React and `@/` imports — that is why `core/game/engine/*` and `core/game/templates/validate.ts` use relative `.ts` imports. `check:content` loads modules through Vite instead, so it can import anything; run it after touching any generator or content file.
- `npm run lint` does not exist (ESLint is neither installed nor configured). `npm run build` is the type-check; `noUnusedLocals` / `noUnusedParameters` are on, so unused symbols fail the build.
- **Deploying**: `scripts/deploy.sh` (= `scripts/aws/deploy.sh`) `[dev|both|prod] [site game api templates env caddy logs ssh setup | all]` — without arguments it asks everything once, at the start (where: dev / dev + prod / prod; what; the commit message), then runs with no questions: **no tests here** — every check runs on GitHub after the push, from any branch (here only with `--no-commit` to production, where GitHub never sees the code, or with `--local-checks`), dev built from **the working tree** here and copied over (rsync), one commit of everything changed in `app/` ending with a `Deploy: dev|dev, prod|prod` line, pushed to the current branch; for production it follows GitHub's run to its end (for dev only it prints the run's link and does not wait) — every job, its step and the time left (`scripts/aws/run-progress.mjs`); local steps show a live line with the time left too (`.deploy-times`). See «Hosting». **Production's code is deployed only by GitHub Actions** (`.github/workflows/deploy.yml`): on a push to `main` it tests and builds, and only when green deploys every part changed since that part's last production deploy (the commit recorded in `/srv/pulsar[-dev]/.deployed/<part>` on the server); a head commit saying `Deploy: dev` is only checked. A push to `development` goes to dev the same way; a push to any other branch is only checked, unless its head commit's `Deploy:` line names prod — then GitHub deploys that branch to production; «Run workflow» deploys anywhere. `--no-commit` deploys production from here instead; `-m`, `-y`, `--no-ai`, `--skip-checks`. The workflow's SSH key and variables are written by `scripts/aws/github-ci-setup.sh`. `scripts/autopush.sh` commits and pushes every workspace repo whole. All of them commit with a per-command identity (`git -c user.name/user.email`, see the scripts) and push straight to `main`; don't run any of them unless asked.
- Health check: `curl https://api.pulsarkids.com/api/health` (dev: `api.dev.pulsarkids.com`; the site's domain has no `/api` — the game calls `api.` directly).

# Hosting

Since 26 October 2026 everything runs on **one AWS EC2 server** (`pulsarkids-1`, t4g.micro, eu-north-1) — Vercel paused the team for CPU and only still holds the domain's registration. **`docs/env-aws-prod/infra-aws.md` is the full picture** (diagram, accounts, DNS, monitoring, what changed from Vercel); what is left to do is `docs/env-aws-prod/aws-next-steps.md`, prices `docs/env-aws-prod/aws-pricing.md`.

- **Caddy** (`scripts/aws/Caddyfile`) serves HTTPS for every host, the two static builds and the proxy to the API, and is **the whole truth of addresses, redirects and headers** — there is no Vercel any more (removed for good on 20 November 2026: no `vercel.json`, no `@vercel/analytics`, no Vercel scripts; Vercel only still holds the domain's registration, transferable to Route 53 from 6 December 2026). Since 20 November 2026 **the site and the game share one origin**: `/` is the site, `/play/…` the child's portal, `/parents/…` the parents' portal, `/app/…` the game's files (Vite's `base` of a build — `GAME_BASE`); the old `play.` / `parents.` hosts redirect there for good, only their `/api` still answers (tabs left open). See `docs/architecture/portals.md`.
- **Two environments on the same box**: prod (`pulsarkids.com` with its `/play` and `/parents`, `api.` → systemd `pulsar-api` on :8080) and dev (`dev.pulsarkids.com` with its `/play` and `/parents`, `api.dev.` → `pulsar-api-dev` on :8081, its own Neon branch, `noindex` everywhere). Static files in `/srv/pulsar[-dev]/{site,game}`.
- **The API's variables** are files kept outside git: `../.secrets/aws/api.env` (prod) and `api.dev.env` (dev), their names in `scripts/aws/api.env.example`; `deploy.sh <env> env` uploads one and restarts the service. AWS credentials and the SSH key are in `../.aws/` (profile `pulsarkids`), never `~/.aws`.
- **The visitor's country** comes from `core/GeoIp` (DB-IP's country database, `GEOIP_DB`, refreshed monthly on the server), and from nothing else: no header a client sends is believed (no edge header — anyone could send one, and prices go by the country). Tests fix the answers with `GeoIp.fix`.
- **The database** is PostgreSQL 18 on the same box (`pulsar` / `pulsar_dev`, localhost only, dumped nightly to `/var/backups/pulsar`); it came from Neon via `scripts/aws/db-move.sh`.
- One 2 GB box (t4g.small, +2 GB swap) runs both JVMs and PostgreSQL: keep start-up and memory lean, and stop the dev service when it is not needed.
