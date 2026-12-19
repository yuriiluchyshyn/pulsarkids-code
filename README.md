# pulsar-kids — архів (більше не використовується)

> **Код тут більше не змінюється.** 14 грудня 2026 року цей репозиторій (GitHub `yuriiluchyshyn/wonderkids`) розділено
> на окремі незалежні репозиторії організації [pulsar-kids](https://github.com/pulsar-kids). Історія змін перенесена
> в нові репозиторії (`git filter-repo`), тож `git log` кожного файлу видно і там. Цей репозиторій лишається лише як
> архів; після першого деплою з нових репозиторіїв його можна архівувати на GitHub.

Чому й як — RFC-002: `pulsar-kids-platform/docs/rfc/RFC-002-split-into-repositories.md` (копія — `docs/rfc/` тут).

## Куди що переїхало

| Було тут | Тепер |
|---|---|
| `website/` (і старе `site/`) | [pulsar-kids-web](https://github.com/pulsar-kids/pulsar-kids-web) — корінь репозиторію |
| `game/` — гра дитини, її документи, специфікації, `scripts/card-art/`, `update-catalog.sh` | [pulsar-kids-game](https://github.com/pulsar-kids/pulsar-kids-game) |
| `game/src/pages/parent/`, `components/parent/`, документи й специфікації кабінету, `scripts/stripe-*.mjs`, `scripts/auth0/` | [pulsar-kids-parent](https://github.com/pulsar-kids/pulsar-kids-parent) |
| `game/src/pages/admin/`, документи й специфікації адмінки | [pulsar-kids-admin](https://github.com/pulsar-kids/pulsar-kids-admin) — корінь репозиторію |
| `pulsar-kids-mail-templates/` (шаблони листів), `scripts/brevo-*.mjs`, `mail-*.mjs`, програми листів | [pulsar-kids-mail-templates](https://github.com/pulsar-kids/pulsar-kids-mail-templates) |
| `api/` (Java), `docker-compose.yml` (локальна база), `scripts/dev-billing.sh`, `dev-prod.sh` | [pulsar-kids-api](https://github.com/pulsar-kids/pulsar-kids-api) |
| `packages/*` (i18n, platform, plans, analytics, orbit, catalog), спільне ядро гри (`src/core`, компоненти з логікою, `locales`) | [pulsar-kids-core](https://github.com/pulsar-kids/pulsar-kids-core) — `packages/`, `app/` |
| тема, кольори, шрифти, іконки, лоадер, компоненти без логіки, `scripts/brand-icons.mjs` | [pulsar-kids-ui](https://github.com/pulsar-kids/pulsar-kids-ui) |
| `scripts/dev.sh`, `test.sh`, `deploy.sh`, `aws/deploy-*.sh`, `version.mjs`, `aws/run-progress.mjs`, `lib/tty.sh` | [pulsar-kids-scripts](https://github.com/pulsar-kids/pulsar-kids-scripts) — на машині це `WonderKids/scripts/` |
| решта `scripts/` (aws, terraform, docs-sync, img-preview…), `infra/`, `tests/smoke/`, спільні `docs/` (продукт, архітектура, RFC, тестування, юридичне, inbox, archive), скіли QA й архітектури | [pulsar-kids-platform](https://github.com/pulsar-kids/pulsar-kids-platform) |
| `.github/workflows/` | у кожного репозиторію свій `ci.yml` (лише його тести); у платформі — бекапи бази й документи |
| `.claude/skills/<скіл>` | у репозиторії тієї частини, якої скіл стосується (`pulsar-ui-rules` → ui, `mail-templates` → mail-templates, `stripe-changes` → parent, `game-*` → game, `qa-*` → platform) |
| `CLAUDE.md` | свій `CLAUDE.md` і `README.md` у кожному репозиторії |

## Як тепер працювати

```bash
cd WonderKids
scripts/dev.sh all          # усе локально: гра :4321, сайт :4322, API :4323, кабінет :4324, адмінка :4325
scripts/test.sh             # перевірки всіх репозиторіїв (або npm run verify / mvn test в одному)
scripts/deploy.sh           # деплой — лише коли просить власник
```

Репозиторії залежать один від одного лише пакетами з тегом (`github:pulsar-kids/pulsar-kids-ui#v2.0.0`), або тримають
копії потрібних файлів у собі (`scripts/sync.sh`); що копії й назви збігаються — `scripts/contracts/`.

`scripts/split-repos/` тут — інструменти, якими зроблено розділення (копія — у pulsar-kids-platform).
