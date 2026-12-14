# CLAUDE.md — pulsar-kids-platform

Pulsar Kids (pulsarkids.com; formerly WonderKids / ДивоСвіт — the database, the localStorage key and the `wonderkids.secrets.v1` salt keep the old name; the salt must never change) — a mobile-first learning playground for kids 4–10. This repository holds what is not one part's: the server (Caddy, systemd, `scripts/aws/server-setup.sh`), `infra/` (Terraform, `import` only), the shared docs and the QA skills. Running, testing and deploying all parts is `WonderKids/scripts/`. **This file is an index (≤ 20 KB)**; details in `docs/`.

## Commands

```bash
../scripts/dev.sh [game|parents|admin|site|api|all]   # WonderKids/scripts: local servers of all parts
../scripts/test.sh                                    # checks of all repositories (skill qa-run-tests)
../scripts/deploy.sh                                  # deploy — only when the owner asks
node ../scripts/version.mjs                           # every part's version (tagged in its own repository)
scripts/terraform.sh, scripts/aws/*                   # the server and infra/
```

## Hosting

One AWS EC2 box (`pulsarkids-1`, eu-north-1), Caddy (`scripts/aws/Caddyfile` — the whole truth of addresses): `/` site, `/play/…` game (`/app/`), `/parents/…` cabinet (`/cabinet/`), `admin.` admin panel, `api.` the API; prod and dev on the same box (dev's API capped at 256 MB, off unless started). PostgreSQL local. No Vercel. Secrets `../.secrets/aws/api*.env`, AWS creds `../.aws/` (profile `pulsarkids`). Full picture: `docs/env-aws-prod/infra-aws.md`, `docs/architecture/code-guide/workspace-commands-hosting.md`.

## Docs

`docs/README.md` is the map: `product/` (start `00-business-overview.md`), `architecture/` (environment, infrastructure, versions, backups, docs-sync), `rfc/`, `testing/`, `legal/`, `inbox/` (skill `inbox-processor`), `future/`, `archive/`. Each part's own docs are in its repository. `docs/*gemini-notebook*.md` are generated — never edit. Skills: `architecture-docs`, `inbox-processor`, `qa-handoff`, `qa-run-tests`, `qa-ui-layout`.
