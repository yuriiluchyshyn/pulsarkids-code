---
name: qa-run-tests
description: Як у Pulsar Kids запускати тести — scripts/test.sh (тут на Mac або на GitHub, паралельно), які набори брати після якої зміни (types, unit, content, api, pitest, e2e, layout), як читати червоне (.test-runs/last/, звіти Playwright, Summary на GitHub) і що робить «Тести+» у deploy.sh. Використовувати, коли треба «прогнати тести», «перевірити перед деплоєм», «чому впав тест на GitHub», «запусти e2e / розкладку», або наприкінці задачі перед звітом власнику.
---

# Запуск тестів

Усе про рівні тестів: `docs/testing/README.md`. Цей скіл про те, **що запускати й де**.

## Правило власника: тестується лише змінене

- **Скрізь — лише те, що зачепила зміна**: на Mac, на кожен push і pull request на GitHub (`quality.yml`, `tests.yml` — фільтри `paths` / вибір наборів за зміненими файлами), і при звичайному деплої. PR лише з `docs/`, `.claude/` чи скриптами документації — без важких наборів (`api`, `e2e`, `pitest`, `layout`).
- **Повний прогін усіх наборів — лише при деплої на прод і лише з галочкою «Тести+»** у `deploy.sh`. Без галочки — лише змінене, навіть на прод.
- Новий набір чи workflow одразу отримує правило «що його зачіпає» (шляхи), інакше він ламає це правило.

## Після правки: лише те, що вона зачепила

| Змінив | Запусти (з `pulsar-kids/`) |
|---|---|
| Один файл гри чи сайту | `npx vitest run <файл.test.ts>` у `game/` чи `website/` |
| Типи, пропси | `scripts/test.sh here types -y` |
| Тексти, ігровий контент | `scripts/test.sh here content -y` |
| Java в `api/` | `cd api && mvn -q test -Dtest=<Клас> -Dcontract.skip=true` |
| Сценарій `.feature` (`@api`) | `cd api && mvn -q test -Dtest=BddTest -Dcontract.skip=true -Dcucumber.features=../docs/specs/features/<x>.feature` (файл з `@stripe` — ще `"-Dcucumber.filter.tags=@api and not @wip"`, бо `BddTest` сам оплату не бере) |
| Сценарії оплати (`@stripe`) | `cd api && mvn -q test -Dtest='BddPaying?Test' -Dcontract.skip=true` (три групи поруч; новий файл з `@stripe` — у `@SelectFile` однієї з груп) |
| Вигляд сторінки, поля, кнопки | `scripts/test.sh here layout --layout quick -y` (скіл `qa-ui-layout`) |
| Те, що бачить людина в браузері (`@ui`) | `scripts/test.sh here e2e -y` |

`-Dcontract.skip=true` потрібен, бо без нього `mvn test` щоразу перевіряє ще й знімок API (`ContractSnapshotTest`). Тест знімка падає, щойно відповідь API змінилась: тоді або оновити `api/src/test/resources/contract/answers.txt` (якщо зміна навмисна, і сказати власнику), або виправити код.

## Наприкінці задачі: все, чого торкались

`scripts/test.sh here <набори> -y`. Набори за замовчуванням (без аргументів, у меню) — ті, що зачепили зміни гілки. Усе йде паралельно; `layout` — після `e2e`, бо два браузерні прогони на одному Mac дають хибне червоне.

Довгі прогони (повний `layout` на 8 пристроях, `pitest`, усе разом) краще на GitHub: `scripts/test.sh github <набори>`. Там перевіряється **запушене**, тому спершу коміт і пуш (лише коли власник просив).

## Читати червоне

- Тут: `.test-runs/last/<набір>.log`; звіти `cd game && npx playwright show-report` (e2e) і `… show-report playwright-report/layout`; розкладка одним списком: `cd game && node e2e/layout/summary.mjs`.
- GitHub: `gh run view <id> -R yuriiluchyshyn/wonderkids --log-failed`; розкладка — у Summary запуску (job `layout-summary`); звіти Playwright — артефакти `e2e-report-*`, `layout-report-*`.
- Таймаут на першому кроці в браузері, коли поруч ішов інший браузерний прогін або місця на диску мало (`df -h`) — це перевантаження, не баг: повторити окремо.

## Деплой

У `deploy.sh` пункт «Тести+» (вимкнений за замовчуванням) додає `e2e layout`, і деплой чекає на них. Для dev вони йдуть тут перед збіркою, для prod — на GitHub (рядок `Checks: e2e layout` у коміті). Без «Тести+» деплой у prod усе одно чекає на `unit` і `api` в `tests.yml`. Деплої запускає власник.

Коли тести йдуть тут (деплой «Звідси»), `deploy.sh` питає обсяг: **Лише зміни** (`--changed`, `scripts/test.sh --scope changed`) або **Повний регрес** (`--full`). Для prod із «Тести+» за замовчуванням стоїть повний, інакше лише зміни. Що саме бере «лише зміни», описано в `docs/testing/README.md`, «Тести тут». Сам: `scripts/test.sh here unit api --scope changed -y`.

## Не робити

- Не оновлювати знімки (`--update-snapshots`, `answers.txt`) без розуміння, що змінилось.
- Не вимикати тест, щоб стало зелене.
- Не відкривати знімки екрана самому (лише на прохання, через `scripts/img-preview.sh`).
