# Адреси порталів на домені сайту

Область: platform
Код: `packages/platform/src/hosts.ts`, `game/src/core/app/portal.ts`, `game/src/core/account/auth/useAuthStore.ts`, `api/…/core/Portals.java`, `scripts/aws/Caddyfile`
Опис: `docs/architecture/portals.md`

## TC-PORTAL-001 — портали відкриваються на шляхах домену

- **Пріоритет:** P1
- **Тип:** e2e
- **Кроки:**
  1. Відкрити `pulsarkids.com/play/login`, `pulsarkids.com/parents/parent-login`, `pulsarkids.com/play/try` (з 2026-11-24 веде на реєстрацію батьків, `trial-after-signup.feature`).
- **Очікування:**
  - Вхід дитини, вхід батьків (Auth0 повертає на `/parents/parent-login`), пробна гра; файли гри вантажаться з `/app/…`.
  - Гра за глибокою адресою (`/play/play/math/add`) відкривається після перезавантаження сторінки.
- **Автоматизація:** `packages/platform/tests/platform.test.ts` (адреси); браузер — немає

## TC-PORTAL-002 — старі адреси переадресовують назавжди

- **Пріоритет:** P1
- **Тип:** e2e
- **Кроки:**
  1. Відкрити `play.pulsarkids.com/try?l=abc`, `parents.pulsarkids.com/parent-login?offer=X`, `pulsarkids.com/login`, `pulsarkids.com/admin`.
- **Очікування:**
  - 301 на `pulsarkids.com/play/try?l=abc`, `pulsarkids.com/parents/parent-login?offer=X`; `/login` → `/play/login`, `/admin` → `/parents/admin`.
- **Автоматизація:** немає

## TC-PORTAL-003 — кабінет і гра дитини в сусідніх вкладках не заважають одне одному

- **Пріоритет:** P1
- **Тип:** e2e
- **Кроки:**
  1. Увійти в кабінет, натиснути «Відкрити гру дитини».
  2. Повернутися на вкладку кабінету й перезавантажити її.
- **Очікування:**
  - Дитина грає у своїй вкладці; кабінет лишається відкритим під батьками, без нового входу.
- **Автоматизація:** немає

## TC-PORTAL-004 — посилання в листах ведуть на нові адреси

- **Пріоритет:** P2
- **Тип:** api
- **Кроки:**
  1. Отримати щотижневий звіт або запрошення.
- **Очікування:**
  - Кнопки ведуть на `pulsarkids.com/parents/…`, відписка одним кліком — на `api.pulsarkids.com/api/mail/unsubscribe`.
- **Автоматизація:** `api/…/mail/MailRulesTest.thePortalsArePathsOfTheSitesDomainAndTheApiItsSubdomain`, `ApiTest`

## Історія змін

| Дата | Кейси | Що | Джерело |
|---|---|---|---|
| 2026-11-20 | TC-PORTAL-001…004 | створено: портали на шляхах, без Vercel | прохання власника 2026-11-20 |
