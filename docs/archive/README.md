# docs/archive — історія документів

Тут лише історія. Як застосунок працює **зараз** — у живій документації: `docs/games/implemented/`, `docs/architecture/` (і `architecture/code/`), `docs/test-cases/`, `docs/product/`. До 2026-11-23 тут було дві папки, `docs/old/` і `docs/archive/`; тепер це одна папка.

| Папка | Що там |
|---|---|
| `<YYYY-MM-DD>/` | Оригінали документів із `docs/new/`, які опрацював скіл `pulsar-new-docs` того дня, у тих самих підпапках, що були в `new/`, і `IMPLEMENTATION.md`: як документ розклали, що зроблено, відхилення, перевірки, яку документацію оновлено |
| `legacy/` | Застарілі матеріали до 28.10.2026. Правил із них не беріть без звірки з чинними документами |

## legacy/

| Файл | Що це | Чим замінено |
|---|---|---|
| `react-animation-rules.md` | Правила React-анімацій з `Docs/skills/handoff/` (жовтень 2026) | `docs/architecture/code/browser-support.md`: там пояснено, яке правило свідомо не взяли (CSS `@keyframes` для циклів замість framer-motion) |
| `update_animation-prompt.txt` | Промпт «переписати всі анімації на framer-motion / GSAP» з `Docs/frontend-game/` | Те саме: `docs/architecture/code/browser-support.md`. Промпт суперечить чинним правилам (`will-change`, цикли framer-motion, GSAP заборонені або не потрібні) |
