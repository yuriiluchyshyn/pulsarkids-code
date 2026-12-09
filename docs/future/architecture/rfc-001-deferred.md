# RFC-001: що відкладено або не взято (2026-11-23)

**Джерело:** `docs/rfc/RFC-001-ai-driven-document-driven-development.md` (Етап 0, звірка з репозиторієм). Рішення власника — по пунктах звірки, 2026-11-23.

## Відкладено (п. 8): контракти AWS Smithy

Що пропонує RFC: `contracts/` з `smithy-build.json` і `model/*.smithy`; із них генерується Java-інтерфейс сервера, TypeScript-клієнт (обгорнутий у TanStack Query в `src/api/`) і OpenAPI 3.1. Контролери API імплементують згенеровані інтерфейси.

Як зараз: Spring MVC-контролери в `api/…/web/`, рукописний клієнт `game/src/core/account/api/client.ts`, маршрути гри — в `Routes.java`.

Що треба з'ясувати, коли повернемось:
- наскільки готовий серверний генератор Smithy для Java саме під Spring Boot (на момент рішення не перевірено);
- альтернатива з тим самим принципом contract-first і меншою ціною: OpenAPI (`springdoc-openapi` + `openapi-typescript`);
- як переводити наявні маршрути поступово, не ламаючи гру й сайт.

## Відкладено (п. 9): jOOQ замість JPA

Що пропонує RFC: `DSLContext` поверх наявного `DataSource`, генерація класів таблиць (Testcontainers + Flyway/Liquibase), новий код лише на jOOQ, JPA мігрується поступово.

Як зараз: Spring Data JPA (30 `@Entity`), Lombok, схема в `api/src/main/resources/db/schema.sql` без інструмента міграцій. Конвенція власника — Spring Data/Hibernate.

Передумова, якщо повернемось: спершу перейти на Flyway (окремий крок), потім генерація jOOQ, потім правило ArchUnit «`DSLContext` лише в `..persistence..`».

## Не взято (п. 11): shadcn/ui і Tailwind CSS

Гра має власний космічний дизайн для дітей (CSS-модулі, framer-motion, `browser-support.md`), а сайт — статичний HTML. Друга дизайн-система не потрібна. Рішення власника: без Tailwind.

## Не взято (п. 2): перебудова фронтенду під `src/{api,app,components/ui,features,games,hooks,lib,pages}`

Гра лишається у своїй структурі (`components/`, `core/`, `games/<предмет>/`, `pages/`), сайт — у своїй.

## Застереження (п. 16): приклади з RFC не для Pulsar Kids

Приклади в RFC — «правила виплат/балансу», ігри `crash` і `roulette`, B2B-знижки — це механіки азартних ігор і торгівлі. Вони суперечать правилам вмісту Pulsar Kids (`CLAUDE.md` → «Content rules»: без програшу, без тиску, без азарту). У шаблонах скілів, `.feature`-файлах і документах беремо приклади з наших ігор і кабінету батьків.
