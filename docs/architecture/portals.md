# Адреси: сайт і гра на одному домені

З 20.11.2026 (рішення власника) гра живе не на піддоменах, а на шляхах домену сайту. Vercel із проєкту видалено назовсім.

| Адреса | Що | Звідки береться |
|---|---|---|
| `pulsarkids.com/` | публічний сайт | `/srv/pulsar/site` (`website/dist`) |
| `pulsarkids.com/play/…` | портал дитини: хаб, ігри (`/play/play/math/add`), «Мій світ», вхід `/play/login`, `/play/try` (пробну гру вимкнено 2026-11-24: веде на реєстрацію батьків) | `index.html` гри; `/play/login` — оболонка `login.html` |
| `pulsarkids.com/parents/…` | кабінет батьків (`/parents/parent`), вхід `/parents/parent-login`, адмінка `/parents/admin`, «Розсилка» `/parents/parent/mail` | `index.html` гри; `/parents/parent-login` — `parent-login.html` |
| `pulsarkids.com/app/…` | файли гри: скрипти, картинки, маніфести | `/srv/pulsar/game` (`game/dist`, Vite `base: '/app/'`) |
| `api.pulsarkids.com` | API | `pulsar-api` :8080 |
| `play.pulsarkids.com`, `parents.pulsarkids.com` | лише переадресація 301 на `/play…`, `/parents…` (шлях і параметри зберігаються); `/api` там ще відповідає — для старих відкритих вкладок | Caddy, `(oldportal)` |

Dev — те саме на `dev.pulsarkids.com`. На машині розробника (`localhost`, LAN) гра, як і раніше, працює в корені свого dev-сервера (портал `dev`).

## Як влаштовано

- **Спільна домовленість** — `packages/platform/src/hosts.ts`: `PORTAL_PATHS`, `GAME_BASE`, `portalOfPath`, `publicUrls()` (`play`, `parents`, `game` — шляхи; `api` — піддомен).
- **Гра** (`game/src/core/app/portal.ts`): портал — за першим сегментом адреси (`getPortal`); роутер працює під шляхом порталу (`BrowserRouter basename={portalBase()}`), тому маршрути всередині не змінились; `portalUrl` — адреса на іншому порталі, `addressOf` / `appPath` — шлях для `history` і навпаки, `gameFile` — файл із `public/` під `/app/`. Збірка з `VITE_SITE_URL` сама кличе API на `api.` (на шляхах порталів `/api` немає).
- **Одне сховище на два портали**: сесія кожного порталу — під своїм ключем (`wonderkids-auth-v1` — батьки, `wonderkids-auth-kid-v1` — дитина), тож кабінет і гра дитини в сусідніх вкладках не витісняють одне одного; «Відкрити гру дитини» не стирає сесію батьків того самого акаунта. Вихід або вхід іншим акаунтом, як і раніше, чистить пристрій і лишає позначку `wk-auth`.
- **Сайт** будує посилання в гру з `publicUrls()` (`/play/login`, `/play/try`, `/parents/parent-login`); портрети й товари для сторінок ігор бере з `/app/`.
- **Сервер** (`api/…/core/Portals.java`): адреса кабінету в листах і для повернення з оплати — `https://pulsarkids.com/parents` (`PARENTS_URL`, якщо задано); відписка одним кліком — на `api.`; посилання «Відповісти» в пересланому листі — `/parents/admin/feedback`.
- **Caddy** (`scripts/aws/Caddyfile`) — єдине джерело правди про адреси, переадресації й заголовки: `handle_path /app/*`, оболонки `/play/login` і `/parents/parent-login`, `/play*` і `/parents*` → `index.html` гри, старі шляхи кореня (`/login`, `/try`, `/world`, `/parent…`, `/admin…`, `/register`) → їхній портал, `X-Robots-Tag: noindex` на особистих шляхах.

## Що зробити при деплої (власнику)

1. **Auth0** — додати нові адреси в застосунок «Pulsar Kids Parents» (старі лишаються): `./scripts/auth0/app-urls.sh` (спершу `auth0 login --scopes read:clients,update:clients`). Додає callback `…/parents/parent-login`, logout `…/play/login`, origins `https://pulsarkids.com` і dev.
2. **Деплой**: `./scripts/deploy.sh` → both → `caddy site game api` (Caddyfile, обидві збірки й API разом — інакше старі збірки гри шукатимуть себе на піддоменах).
3. **Stripe** (коли вмикатимете оплату): домен для Apple Pay / Google Pay тепер `pulsarkids.com` — `node scripts/stripe-setup.mjs` (та `--live`) зареєструє його.
4. **Перевірка**: `pulsarkids.com/play/login`, `pulsarkids.com/parents/parent-login` → вхід через Auth0 → кабінет; «Відкрити гру дитини»; `play.pulsarkids.com/try` → `pulsarkids.com/play/try`.

Після переїзду всім доведеться увійти ще раз: старі сесії лежали в сховищах піддоменів, а новий домен їх не бачить.

## Vercel

Видалено 20.11.2026: `vercel.json` (сайт, гра, API), `backend/Dockerfile.vercel`, `@vercel/analytics` і скрипт `/_vercel/insights` на сайті, `scripts/deploy-vercel.sh`, `scripts/setup-vercel-*.sh`, `scripts/aws/vercel-dns-to-ec2.sh`; тести, що звіряли `vercel.json`. DNS — Route 53. У Vercel лишилась тільки реєстрація домену (Name.com через Vercel): перенести в Route 53 можна з 06.12.2026 — `docs/env-aws-prod/infra-aws.md` → «Домен». Проєкти в кабінеті vercel.com можна видалити вручну.

Тест-кейси: `docs/test-cases/platform/portals.md`.
