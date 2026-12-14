
## The repositories (RFC-002 — pulsar-kids-platform `docs/rfc/RFC-002-split-into-repositories.md`)

Each is its own git repository and works on its own: it names no other repository's folder. What it takes from another comes as a package (`github:pulsar-kids/<repository>#<tag>`) or as a copy kept in it (refreshed by `WonderKids/scripts/sync.sh`).

| Repository | What | Deployed to |
|---|---|---|
| `pulsar-kids-ui` (`@pulsar/ui`) | the theme of every part (colours, sizes, typefaces, global styles), drawn icons, the loader, components that hold no logic | a package |
| `pulsar-kids-core` (`@pulsar/core`) | the logic game, cabinet and admin share: account, languages, the child, the game kernel, plans, analytics, the catalogue of games, and the components built on them | a package |
| `pulsar-kids-web` | the public site, static pages (no framework) | `pulsarkids.com` |
| `pulsar-kids-game` (`@pulsar/game`) | the child's game | `/play/…` (files `/app/`) |
| `pulsar-kids-parent` (`@pulsar/cabinet`) | the parents' cabinet and sign-in | `/parents/…` (files `/cabinet/`) |
| `pulsar-kids-admin` (`@pulsar/admin`) | the admin panel | `admin.pulsarkids.com` |
| `pulsar-kids-mail-templates` (`@pulsar/mail-templates`) | the letters: templates, programmes, pictures, Brevo scripts | Brevo |
| `pulsar-kids-api` | the Java API for all of them; one shared database for now | `api.pulsarkids.com` |
| `pulsar-kids-platform` | the server (Caddy, systemd, `server-setup.sh`), `infra/` (Terraform), shared docs and QA skills | — |

What sees all of them is `WonderKids/scripts/` (a repository of its own, `pulsar-kids-scripts`): `dev.sh` (run everything; game :4321, site :4322, API :4323, cabinet :4324, admin :4325), `deploy.sh` (only when the owner asks), `test.sh` (checks of all repositories), `link.sh` (this machine's ui/core/game/mail-templates instead of the tagged packages), `sync.sh` (the copies one repository keeps of another's files), `contracts/` (what two repositories must agree on). Team documents: `../pulsar-kids-team/`. Marketing: `../wonderkids-marketing-handoff/`.

- Something two parts need goes to `pulsar-kids-ui` (look, no logic) or `pulsar-kids-core` (logic); something only one uses stays in that part. A change there is released as a new tag and taken by the parts that need it.
- Node runs the packages' TypeScript through `tsx` (Node strips types only outside `node_modules`).
- Code and comments are English; everything a child or a parent sees exists in uk, en and pl.
- **Comments say what the code does and why**, never who asked and when. Keep them short.
- **Database — never changed without the owner's yes** (SQL writes, schema/entity changes applied by a run, restores): reading is fine. Hook `../.claude/hooks/db-write-guard.sh` asks.
- **Images**: never opened "just to look"; only on request, through pulsar-kids-platform `scripts/img-preview.sh <file>`.
- Run only the checks the change touches; the full set before a deploy.
- **After a change a person can see**: the QA document — skill `qa-handoff` (pulsar-kids-platform `.claude/skills/`) → `../pulsar-kids-team/qa/workflow-cycle/1-ready-for-qa/`.
