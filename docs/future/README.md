# docs/future — відкладене

Частини документів із `docs/inbox/`, які власник ще не погодив або відклав. Розкладені так само, як жива документація:

- `games/<гра>.md` — нові ігри й зміни ігор
- `architecture/<тема>.md` — технічні рішення
- `product/<тема>.md` — продукт і бізнес
- `architecture/web-push.md`, `architecture/unboxing-animations.md` — відкладене з документів 2026-11-20
- `architecture/docs-structure.md` — структура `inbox/` + `docs/`, GitHub Action у Google Диск (не погоджено, 2026-11-23)
- `architecture/rfc-001-deferred.md` — з RFC-001: AWS Smithy і jOOQ (відкладено), shadcn/Tailwind і перебудова фронтенду (не взято), застереження про приклади азартних механік (2026-11-23)
- `architecture/drive-vault-cloud-run.md` — шлюз Диска через Cloud Run + WIF (не взято: сервісний акаунт не може володіти файлами особистого Диска; зроблено копією від основного акаунта, 2026-11-23)
- `architecture/infrastructure-next.md` — тривога на падіння сайту/API, ролі й OIDC замість ключа `claude-deployer`, закрити SSH через Session Manager, перенести домен у Route 53 після 06.12.2026 (2026-11-23)
- `to_do.md` — беклог: аватар дитини (анімації, гардероб), приховування кількості кроків

Угорі кожного блоку — дата, документ-джерело (`docs/archive/<дата>/…`) і чому відкладено. Щоб узяти в роботу: «бери з future …» → скіл `inbox-processor`.
