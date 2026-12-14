<!-- Зібрано скриптом scripts/docs-notebook.mjs. НЕ РЕДАГУВАТИ ВРУЧНУ: перезбирається перед кожним комітом. -->

# Pulsar Kids — Skills Gemini Notebook (частина 2 з 2)

Усі наші скіли: як Claude Code робить роботу в Pulsar Kids — ігри та їхній імпорт, документацію, голос, правила інтерфейсу, маркетинг і портал. Його читає блокнот Gemini поруч із «Docs Gemini Notebook».

- Скіли — по рівнях: загальні для всіх проєктів (`WonderKids/`), скіли сайту й гри (`pulsar-kids/.claude/skills/`), маркетингу (`wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/`) і порталу. Шляхи нижче — від `WonderKids/`.
- Сторонні скіли (встановлені `npx skills`, у `.agents/skills/`) сюди не входять: вони не наші.
- Щоб змінити скіл, опишіть зміну в документі й покладіть його в `Pulsar Kids/inbox_NotebookLM` на Диску.
- Як працювати з блокнотами — джерело «Gemini Skill Pulsar Kids».
- Версія вмісту: `4cf17a9120fa` · Оновлено: 2026-12-14 13:16 UTC.
- Документ розбито на 2 файли, бо в один Google Doc він не вміщається: підключіть до блокнота Gemini всі частини. Мапа навігації — однакова в кожній частині.


## 🧭 Мапа навігації

Як шукати: кожен документ у цьому блокноті починається заголовком `📄 <шлях файлу>` (рівень 2), розділи — заголовки рівня 1, власні заголовки документа опущено на два рівні (його `#` тут `###`). Знайдіть потрібний документ у мапі, потім шукайте в тексті рядок `📄 <шлях>`. «ч. N» — у якій частині («Skills Gemini Notebook», «Skills Gemini Notebook_2»…) лежить документ.


### 1. Карта скілів — 1 · ч. 1

- `.claude/skills/README.md` — **Де який скіл**: Читай це перед тим, як додати, перенести чи встановити скіл. Покрокові команди — скіл pulsar-skills. Один скіл живе в одному місці; копій і дзеркал…

### 2. Pulsar Kids: сайт, гра, документація — 37 · ч. 1

- `pulsar-kids/.claude/skills/add-language/SKILL.md` — **add-language**: Як додати в Pulsar Kids нову мову (зараз uk, en, pl) — повний перелік місць, де потрібні тексти й код, у правильному порядку — гра, сайт, API, листи…
- `pulsar-kids/.claude/skills/architecture-docs/SKILL.md` — **architecture-docs**: Як у Pulsar Kids пишуться архітектурні документи — документ технічного рішення (docs/architecture/тема.md, роль ADR), RFC великої зміни (docs/rfc/),…
- `pulsar-kids/.claude/skills/architecture-docs/references/c4-mermaid.md` — **Діаграми C4 у Mermaid**: GitHub і Gemini малюють Mermaid прямо з Markdown. Діаграма — блок mermaid усередині документа, не картинка й не окремий файл. Підписи — українською,…
- `pulsar-kids/.claude/skills/architecture-docs/templates/decision.md` — **<Назва рішення>**: Що є зараз (посилання на код і документи).
- `pulsar-kids/.claude/skills/architecture-docs/templates/infra-change.md` — **Зміна інфраструктури: <що>**: 1. Правка infra/environments/prod/.tf (або нового модуля).
- `pulsar-kids/.claude/skills/architecture-docs/templates/rfc.md` — **RFC-<NNN>: <Назва>**: Статус: чернетка | погоджено <дата> | виконується | виконано <дата>
- `pulsar-kids/.claude/skills/card-art/SKILL.md` — **card-art**: Як у Pulsar Kids робляться картинки для карток ігор (пригод) у хабі й інші картинки-іконки гри в тому самому стилі — гладкий глянцевий 3D у бузковій…
- `pulsar-kids/.claude/skills/game-implementation/SKILL.md` — **game-implementation**: Як Pulsar Kids додає гру — від документа гри до гри в застосунку. Паспорт і бізнес-специфікація гри в Gherkin…
- `pulsar-kids/.claude/skills/game-implementation/references/catalog.md` — **Галактики та ігри Pulsar Kids**: Розділів (галактик): 10, ігор: 56. Мова назв — українська.
- `pulsar-kids/.claude/skills/game-implementation/references/check-document.md` — **Етап 1. Прочитати і перевірити документ**: Скрипт уже є: game/scripts/pack.mjs (node scripts/pack.mjs check <file.md> [--sides]). Він розбирає документ:
- `pulsar-kids/.claude/skills/game-implementation/references/content-to-code.md` — **Етап 3. Перенести вміст у код — скриптом**: Жодного тексту в .ts (правило CLAUDE.md): тексти — у JSON мов, у коді — лише ідентифікатори,
- `pulsar-kids/.claude/skills/game-implementation/references/difficulty.md` — **Етап 1а. Складність: бал завдання, а не кількість цифр**: Це про ігри, де завдання будують із чисел чи символів (арифметика, дроби, вирази), а рівні мають рости плавно на сотні сходинок. Для ігор зі списком…
- `pulsar-kids/.claude/skills/game-implementation/references/hints.md` — **Етап 2. Підказки по драбині — рушій уже вміє**: Драбина зроблена один раз для всіх шаблонів (жовтень 2026, з «Більше, менше, дорівнює»):
- `pulsar-kids/.claude/skills/game-implementation/references/placement.md` — **Етап 0. Місце гри і що спитати**: Місце бери з паспорта (місце:) і звір його зі списком ігор (catalog.md) та кодом:
- `pulsar-kids/.claude/skills/game-implementation/references/post-implementation.md` — **Етап 6. Post-implementation — перевірити, що гру видно на сайті**: Гра не готова, поки її не видно на сайті. Після етапу 5 (і ще раз — після деплою) пройди цей список. Кожен пункт —
- `pulsar-kids/.claude/skills/game-task-pack/SKILL.md` — **game-task-pack**: Генерує повний пакет вмісту для нової гри Pulsar Kids — завдання з рівнями складності, по три логічні підказки й по три цікаві факти на кожне…
- `pulsar-kids/.claude/skills/game-task-pack/references/document-template.md` — **7. Документ, що виходить**: Один файл <gameId>.md, у такому порядку: паспорт (§7.1) → завдання за рівнями (§7.2) →
- `pulsar-kids/.claude/skills/game-task-pack/references/facts.md` — **5. Цікаві факти**: Правило власника для будь-якої гри (2026-11-21): на одне завдання, одну правильну відповідь —
- `pulsar-kids/.claude/skills/game-task-pack/references/generation.md` — **8. Як генерувати такий обсяг**: Сотні завдань не вміщаються в одну відповідь, тому один файл заповнюється частинами.
- `pulsar-kids/.claude/skills/game-task-pack/references/hints.md` — **4. Підказки — драбина з трьох**: Підказка має допомогти дитині здогадатися самій, а не зробити завдання за неї.
- `pulsar-kids/.claude/skills/game-task-pack/references/images.md` — **6а. Зображення**: Ти не завантажуєш і не малюєш картинки — ти описуєш кожну так, щоб її можна було знайти
- `pulsar-kids/.claude/skills/game-task-pack/references/interview.md` — **1. Інтерв’ю — питай по черзі, не все разом**: Став по одному-два запитання за раз. На кожне запропонуй варіант за замовчуванням,
- `pulsar-kids/.claude/skills/game-task-pack/references/math.md` — **2. Математика — рахуй завжди однаково**: Позначення: L — рівнів, T — завдань на рівень, N = T / 2 — нових на рівень,
- `pulsar-kids/.claude/skills/game-task-pack/references/mechanics.md` — **6. Механіки (дошки), що вже є в грі**: Малюнки геометрії (плоскі фігури з позначками, кути, сітки, об’ємні тіла, розгортки, будиночки з кубиків) — GeoArt (Card.geo, stimulus.geo, сцена…
- `pulsar-kids/.claude/skills/game-task-pack/references/task-rules.md` — **3. Правила завдання**: Опис гри на картці (blurb) — одне коротке мотиваційне речення про те, що це за гра (власник, 2026-11-21):
- `pulsar-kids/.claude/skills/inbox-processor/SKILL.md` — **inbox-processor**: Як Pulsar Kids (WonderKids) опрацьовує нові документи — docs/inbox → розкласти кожен документ на ігрові й технічні частини (карта розкладання) →…
- `pulsar-kids/.claude/skills/mail-templates/SKILL.md` — **mail-templates**: Як у Pulsar Kids створити чи змінити шаблон листа в Brevo (раніше Resend) — HTML трьома мовами в стилі сайту, змінні, тексти в…
- `pulsar-kids/.claude/skills/pulsar-ui-rules/SKILL.md` — **pulsar-ui-rules**: Правила інтерфейсу Pulsar Kids, які власник уже раз виправляв на скриншотах — пояснення поля під «?» біля назви (не сірим текстом під нею), ряди…
- `pulsar-kids/.claude/skills/pulsar-ui-rules/references/billing-ui.md` — **4ґ. План, оплата, підписка (власник, 2026-11-24, 2026-11-25)**: Картка плану: намальований значок (PlanBadge), назва й стан на одному рядку, під назвою — усі повідомлення про план (тріал, неоплачене поновлення,…
- `pulsar-kids/.claude/skills/pulsar-ui-rules/references/waiting.md` — **5а. Очікування бекенду: лоадер завжди, але двох видів (власник, 2026-11-25)**: Будь-яка кнопка, після якої людина чекає відповіді сервера, показує, що йде робота, і не дає натиснути щось іще. Не вирішуй це в кожному компоненті…
- `pulsar-kids/.claude/skills/pulsar-voice/SKILL.md` — **pulsar-voice**: Як голоси Pulsar Kids читають текст — паузи на кожному розділовому знаку й правильний наголос, у грі (Google TTS) і в роликах (ElevenLabs). Паузи й…
- `pulsar-kids/.claude/skills/qa-handoff/SKILL.md` — **qa-handoff**: Документ для QA після імплементації в Pulsar Kids — один файл на зміну типу feature, fix чи improvement (або перевірка наявного — check, розбита на…
- `pulsar-kids/.claude/skills/qa-handoff/template.md` — **<type>: <Назва>**: Бізнес-ціль: <яку метрику / проблему продукту рухає: реєстрації, оплати, повернення дітей, менше звернень…>
- `pulsar-kids/.claude/skills/qa-run-tests/SKILL.md` — **qa-run-tests**: Як у Pulsar Kids запускати тести — scripts/test.sh (тут на Mac або на GitHub, паралельно), які набори брати після якої зміни (types, unit, content,…
- `pulsar-kids/.claude/skills/qa-ui-layout/SKILL.md` — **qa-ui-layout**: QA — як перевіряти розкладку сторінок Pulsar Kids на різних екранах і в різних браузерах. Вісім пристроїв (iPhone SE і iPhone 15 у Safari, Galaxy S8…
- `pulsar-kids/.claude/skills/showcase-campaigns/SKILL.md` — **showcase-campaigns**: Як у Pulsar Kids завести сезонну акцію чи новий офер (знижка на старт, купон Stripe) і нову тему оформлення сайту та вікна планів (Classic, Black…
- `pulsar-kids/.claude/skills/stripe-changes/SKILL.md` — **stripe-changes**: Як Pulsar Kids змінює Stripe — будь-яка зміна (продукт, ціна, рядок «що входить», купон, промокод, портал, ціна Basic) робиться ЛИШЕ в пісочниці…

### 3. Pulsar Kids: маркетинг — 116 · ч. 1

- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/facebook-page/SKILL.md` — **facebook-page**: Правила допису на сторінках Facebook Pulsar Kids (UA, PL, EN) — допис, карусель 2:3, рілс до 20 с, сторіс, допис у групі; довжина тексту, посилання…
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/facebook-page/README.md` — **Facebook**: Роль (05 §3): дім бренду для батьків 28–45 років, де живуть відгуки й коментарі. Звідси реклама: найкращі органічні дописи йдуть у «Просувати».…
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/facebook-page/_formats/carousel.md` — **Facebook — карусель (кілька фото)**: «Вгадай прапор / планету / відповідь» і покрокові поради. На Facebook це сітка з 2–5 фото, а не горталка, як в Instagram: перші фото видно одразу,…
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/facebook-page/_formats/group.md` — **Facebook — допис у групі батьків**: Найдешевший вхід до батьків на всіх ринках і найризикованіший: спам у групах закінчується баном сторінки, від імені якої йде реклама (05 §5).
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/facebook-page/_formats/post.md` — **Facebook — допис (картинка або текст)**: Порада, факт, «за лаштунками», голос батьків. Facebook — єдина мережа, де батьки читають 500–900 знаків, тому тут допис може бути корисним сам по…
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/facebook-page/_formats/reel.md` — **Facebook — рілс (відео)**: Головний формат game: Facebook показує рілси тим, хто ще не підписаний, тож це найдешевше охоплення. Найкращі рілси йдуть у рекламу, тому правила…
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/facebook-page/_formats/story.md` — **Facebook — сторіс**: Нагадування для тих, хто вже підписаний: питання дня, «нова гра», серія «вгадай» з відповіддю в наступному кадрі. Живе 24 години.
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/facebook-page/ca/carousel.md` — **Facebook · CA · Carousel**: Спершу: ../formats/carousel.md · ринок: ../../shared/markets/ca.md
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/facebook-page/ca/group.md` — **Facebook · CA · Group post**: Спершу: ../formats/group.md · ринок: ../../shared/markets/ca.md · список: config/groups.json (market ca)
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/facebook-page/ca/post.md` — **Facebook · CA · Post**: Спершу: ../formats/post.md · ринок: ../../shared/markets/ca.md
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/facebook-page/ca/reel.md` — **Facebook · CA · Reel**: Спершу: ../formats/reel.md · ринок: ../../shared/markets/ca.md · відео: ../../shared/video.md
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/facebook-page/ca/story.md` — **Facebook · CA · Story**: Спершу: ../formats/story.md · ринок: ../../shared/markets/ca.md
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/facebook-page/pl/carousel.md` — **Facebook · PL · Карусель**: Спершу: ../formats/carousel.md · ринок: ../../shared/markets/pl.md
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/facebook-page/pl/group.md` — **Facebook · PL · Допис у групі**: Спершу: ../formats/group.md · ринок: ../../shared/markets/pl.md · список: config/groups.json (market pl)
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/facebook-page/pl/post.md` — **Facebook · PL · Допис**: Спершу: ../formats/post.md · ринок: ../../shared/markets/pl.md
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/facebook-page/pl/reel.md` — **Facebook · PL · Рілс**: Спершу: ../formats/reel.md · ринок: ../../shared/markets/pl.md · відео: ../../shared/video.md
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/facebook-page/pl/story.md` — **Facebook · PL · Сторіс**: Спершу: ../formats/story.md · ринок: ../../shared/markets/pl.md
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/facebook-page/ua/carousel.md` — **Facebook · UA · Карусель**: Спершу: ../formats/carousel.md · ринок: ../../shared/markets/ua.md
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/facebook-page/ua/group.md` — **Facebook · UA · Допис у групі**: Спершу: ../formats/group.md · ринок: ../../shared/markets/ua.md · список: config/groups.json (market ua)
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/facebook-page/ua/post.md` — **Facebook · UA · Допис**: Спершу: ../formats/post.md · ринок: ../../shared/markets/ua.md
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/facebook-page/ua/reel.md` — **Facebook · UA · Рілс**: Спершу: ../formats/reel.md · ринок: ../../shared/markets/ua.md · відео: ../../shared/video.md
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/facebook-page/ua/story.md` — **Facebook · UA · Сторіс**: Спершу: ../formats/story.md · ринок: ../../shared/markets/ua.md
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/facebook-page/us/carousel.md` — **Facebook · US · Carousel**: Спершу: ../formats/carousel.md · ринок: ../../shared/markets/us.md
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/facebook-page/us/group.md` — **Facebook · US · Group post**: Спершу: ../formats/group.md · ринок: ../../shared/markets/us.md · список: config/groups.json (market us)
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/facebook-page/us/post.md` — **Facebook · US · Post**: Спершу: ../formats/post.md · ринок: ../../shared/markets/us.md
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/facebook-page/us/reel.md` — **Facebook · US · Reel**: Спершу: ../formats/reel.md · ринок: ../../shared/markets/us.md · відео: ../../shared/video.md
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/facebook-page/us/story.md` — **Facebook · US · Story**: Спершу: ../formats/story.md · ринок: ../../shared/markets/us.md
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/instagram/SKILL.md` — **instagram**: Правила Instagram Pulsar Kids (@pulsarkids, @pulsarkids.ua, @pulsarkids.pl) — рілс 15–30 с, карусель 4:5, одне фото, сторіс; сітка 3:4, «посилання в…
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/instagram/README.md` — **Instagram**: Роль (05 §3): рілси з геймплеєм і довіра. Батьки перевіряють профіль перед реєстрацією: сітка має виглядати як серйозний продукт, а не як випадкові…
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/instagram/_formats/carousel.md` — **Instagram — карусель**: Збереження й дочитування. Карусель — формат для порад і «вгадай»: люди гортають, повертаються, зберігають. Instagram показує карусель ще раз з іншим…
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/instagram/_formats/post.md` — **Instagram — одне фото**: Рідко: анонс нової гри, справжня цитата батьків (proof, лише від власника), важлива новина (наприклад, у день запуску оплати, за…
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/instagram/_formats/reel.md` — **Instagram — рілс**: Головне охоплення й перше враження про продукт. Рілс має бути таким, щоб батьки надіслали його іншому («подивись, твій теж так рахує?»), бо sends —…
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/instagram/_formats/story.md` — **Instagram — сторіс**: Розмова з тими, хто вже підписаний: опитування, «питання дня», «новий рілс ↓», за лаштунками. Сторіс з наліпками підвищують показ наступних дописів…
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/instagram/ca/carousel.md` — **Instagram · CA · Carousel**: Спершу: ../formats/carousel.md · ринок: ../../shared/markets/ca.md
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/instagram/ca/post.md` — **Instagram · CA · Single photo**: Спершу: ../formats/post.md · ринок: ../../shared/markets/ca.md
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/instagram/ca/reel.md` — **Instagram · CA · Reel**: Спершу: ../formats/reel.md · ринок: ../../shared/markets/ca.md · відео: ../../shared/video.md
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/instagram/ca/story.md` — **Instagram · CA · Story**: Спершу: ../formats/story.md · ринок: ../../shared/markets/ca.md
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/instagram/pl/carousel.md` — **Instagram · PL · Карусель**: Спершу: ../formats/carousel.md · ринок: ../../shared/markets/pl.md
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/instagram/pl/post.md` — **Instagram · PL · Одне фото**: Спершу: ../formats/post.md · ринок: ../../shared/markets/pl.md
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/instagram/pl/reel.md` — **Instagram · PL · Рілс**: Спершу: ../formats/reel.md · ринок: ../../shared/markets/pl.md · відео: ../../shared/video.md
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/instagram/pl/story.md` — **Instagram · PL · Сторіс**: Спершу: ../formats/story.md · ринок: ../../shared/markets/pl.md
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/instagram/ua/carousel.md` — **Instagram · UA · Карусель**: Спершу: ../formats/carousel.md · ринок: ../../shared/markets/ua.md
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/instagram/ua/post.md` — **Instagram · UA · Одне фото**: Спершу: ../formats/post.md · ринок: ../../shared/markets/ua.md
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/instagram/ua/reel.md` — **Instagram · UA · Рілс**: Спершу: ../formats/reel.md · ринок: ../../shared/markets/ua.md · відео: ../../shared/video.md
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/instagram/ua/story.md` — **Instagram · UA · Сторіс**: Спершу: ../formats/story.md · ринок: ../../shared/markets/ua.md
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/instagram/us/carousel.md` — **Instagram · US · Carousel**: Спершу: ../formats/carousel.md · ринок: ../../shared/markets/us.md
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/instagram/us/post.md` — **Instagram · US · Single photo**: Спершу: ../formats/post.md · ринок: ../../shared/markets/us.md
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/instagram/us/reel.md` — **Instagram · US · Reel**: Спершу: ../formats/reel.md · ринок: ../../shared/markets/us.md · відео: ../../shared/video.md
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/instagram/us/story.md` — **Instagram · US · Story**: Спершу: ../formats/story.md · ринок: ../../shared/markets/us.md
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/pulsar-ai-video/SKILL.md` — **pulsar-ai-video**: Як робити мультяшні ШІ-ролики й рекламу Pulsar Kids у Kling — від плану й сценарію до кадрів, анімації, переходів, звуку, голосів ElevenLabs,…
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/pulsar-ai-video/lessons.md` — **Граблі мультяшних роликів Pulsar Kids — і як їх обходити**: Зібрано з «Zoo trip» (12–17.11.2026) і реклами «Стрічка → Pulsar Kids» (video-kit/ads/scroll-xmas, 25.11.2026). Читати перед кожним кадром і кліпом.…
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/pulsar-ai-video/template.md` — **Шаблон нового мультяшного рекламного ролика Pulsar Kids**: Заготовка на основі затвердженої реклами «Стрічка → Pulsar Kids» (marketing-handoff/video-kit/ads/scroll-xmas/, 25.11.2026). Порядок і правила —…
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/pulsar-child-psychology/SKILL.md` — **"pulsar-child-psychology"**: Як говорити про поведінку дітей 4–10 років, екранний час, фрустрацію й агресію: що стверджувати, що ні, і як подати м'який дизайн Pulsar Kids без…
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/pulsar-community-and-tags/SKILL.md` — **"pulsar-community-and-tags"**: Як знаходити й досліджувати групи Facebook та спільноти батьків, за якими словами шукати, як писати, і як підбирати теги по регіонах, не порушуючи…
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/pulsar-content-scripts/SKILL.md` — **"pulsar-content-scripts"**: Готові сценарії рілсів, сторіс, каруселей і серій Pulsar Kids для батьків 4–10: структура, емоційна дуга, приклади в uk/pl/en, у межах guardrails.
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/pulsar-image/SKILL.md` — **pulsar-image**: Як зробити картинку для допису Pulsar Kids — HTML-сторінка в стилі бренду з кадром справжньої гри, відрендерена в PNG інструментами…
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/pulsar-meta-campaign/SKILL.md` — **pulsar-meta-campaign**: Повний сценарій нової рекламної кампанії Pulsar Kids у Facebook та Instagram — від брифу й ролика до готової кампанії на паузі в кабінеті Meta.…
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/pulsar-parent-activities/SKILL.md` — **"pulsar-parent-activities"**: Корисні дописи для батьків дітей 4–10 поза продуктом: ігри без екрана для дому й дороги, як грати разом, мотивація до навчання, розвиток мислення. З…
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/pulsar-parent-research/SKILL.md` — **"pulsar-parent-research"**: Як чесно дізнаватись, чого хочуть батьки дітей 4–10: інтерв'ю, опитування, аналіз коментарів, правила етики і як це перетворити на рішення.
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/pulsar-parent-topics/SKILL.md` — **"pulsar-parent-topics"**: Банк тем і кутів для дописів, сторіс і відео Pulsar Kids для батьків 4–10 років: болі й ситуації поза самим продуктом, у межах правил Meta і…
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/pulsar-playbook-meta/SKILL.md` — **"pulsar-playbook-meta"**: Довідник Facebook, Instagram і Threads для Pulsar Kids: довжина, перші 1/3/10 секунд, що писати в підписі й на екрані, що вмикати й чого уникати,…
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/pulsar-playbook-tiktok-youtube/SKILL.md` — **"pulsar-playbook-tiktok-youtube"**: Довідник TikTok і YouTube (Shorts, довге відео) для Pulsar Kids: довжина, перші секунди, текст, звук, що вмикати й чого уникати, YouTube «made for…
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/pulsar-post-make/SKILL.md` — **pulsar-post-make**: Зробити готовий допис Pulsar Kids за затвердженим планом — фінальний текст, картинку або відео у папці posts/ID/. Використовувати, коли студія…
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/pulsar-post-plan/SKILL.md` — **pulsar-post-plan**: План допису Pulsar Kids для одного ресурсу (сторінки, акаунта, каналу) за брифом власника — що буде в тексті, на картинці чи в кожній секунді відео.…
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/pulsar-sales-funnel/SKILL.md` — **"pulsar-sales-funnel"**: Воронка і продаж Pulsar Kids: від першого контакту до реєстрації, акаунта і платного плану Family з 11.11.2026, з заперечуваннями батьків, етичним…
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/pulsar-skills/SKILL.md` — **pulsar-skills**: Де в проєкті Pulsar Kids (WonderKids) лежать скіли і як додати новий — власний чи сторонній — так, щоб його бачили і Claude Code, і Kiro.…
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/pulsar-social/SKILL.md` — **pulsar-social**: Спільна база знань соцмереж Pulsar Kids (правила, ціна, ігри, ринки, ремесло) і вхід у бізнес-документ продукту…
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/pulsar-social/calendar.md` — **Частота, години, рубрики, сезон**: Тижневий план раннера — config/content-plan.json (05 §4.2). Тут описано, за якою логікою його складати й міняти. Через 4 тижні після старту…
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/pulsar-social/connections.md` — **Дані з API та MCP**: Цей файл читай перед планом допису, контент-планом, звітом, рекламою й описом ресурсу. Реальні цифри мають перевагу над припущеннями в інших файлах:…
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/pulsar-social/copy.md` — **Текст допису: структура, заклики, хештеги, посилання**: 1. Зачіпка — перший рядок (hooks.md).
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/pulsar-social/games.md` — **Які ігри справді є**: Довідник, щоб дописи не обіцяли ігор, яких немає. Зібрано з локалей гри game/src/locales/app/<мова>/games/.json 28.10.2026. id — це те, що приймають…
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/pulsar-social/hooks.md` — **Зачіпки: перший рядок тексту і перші 2 секунди відео**: Найважливіше рішення в кожному дописі. Людина вирішує, гортати чи ні, за 1–2 секунди відео або за перший рядок тексту (до ~125 знаків видно до «See…
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/pulsar-social/images.md` — **Картинки, каруселі, сторіс: ремесло**: Технічно картинка = HTML-сторінка в стилі бренду → PNG через ../projects/pulsar-kids/engine/render.mjs (скіл pulsar-image). Тут описано, якою вона…
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/pulsar-social/measurement.md` — **Що міряти і як вирішувати**: Головна метрика (05 §8): нові акаунти, де дитина зіграла хоча б одне завдання за 7 днів. Переходи на реєстрацію з органіки (/try) — головний ранній…
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/pulsar-social/open-questions.md` — **Відкриті питання до власника**: Дописуйте сюди все, що скіли не можуть вирішити самі. Вирішене переносьте у відповідний файл з датою рішення і видаляйте звідси.
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/pulsar-social/pricing-messaging.md` — **Як говорити про ціну**: Рішення власника 28.10.2026: зараз уся гра безкоштовна, реєстрація й гра не потребують оплати. З 11.11.2026 запускається оплата. Пробної гри без…
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/pulsar-social/README.md` — **Соцмережі Pulsar Kids — база знань для постів, рілсів і відео**: Тут записано, як робити й публікувати контент у кожній соцмережі для кожного ринку. Цю папку читають студія постів (Claude у SMM Webportal,…
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/pulsar-social/rules.md` — **Що можна і чого не можна — для кожного допису, у кожній мережі**: Цей файл читається першим, завжди, одразу після бізнес-документа pulsar-kids/docs/product/00-business-overview.md (ядро продукту). Він не замінює…
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/pulsar-social/video.md` — **Коротке відео: ремесло для всіх мереж**: Як зробити рілс / Short / TikTok, який дивляться до кінця. Технічно відео збирає рушій ../projects/pulsar-kids/engine/ (скіл pulsar-video). Тут…
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/pulsar-social/markets/ca.md` — **Ринок CA — Канада (без Квебеку)**: Мова: англійська, Canadian spelling (colour, favourite, centre, neighbour), але «math» · Пояс: America/Toronto (ET), західні провінції —…
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/pulsar-social/markets/pl.md` — **Ринок PL — Польща**: Мова: польська · Пояс: Europe/Warsaw · Сайт: pulsarkids.com/pl/ · Код ринку: pl
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/pulsar-social/markets/ua.md` — **Ринок UA — Україна**: Мова: українська · Пояс: Europe/Kyiv · Сайт: pulsarkids.com/ · Код ринку: ua
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/pulsar-social/markets/us.md` — **Ринок US — США**: Мова: англійська, American spelling (color, favorite, math, center) · Пояси: ET (America/NewYork), CT (America/Chicago) · Сайт: pulsarkids.com/en/ ·…
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/pulsar-video/SKILL.md` — **pulsar-video**: Як зробити відео для допису Pulsar Kids рушієм ../projects/pulsar-kids/engine — записи справжньої гри в телефоні, титри, голос і музика; тривалість…
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/pulsar-video-languages/SKILL.md` — **pulsar-video-languages**: Як додати нову мову (озвучку) до мультяшного ролика Pulsar Kids, зібраного з шматків Kling («Zoo trip» і наступні), — сценарій під рухи губ, хто що…
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/threads/SKILL.md` — **threads**: Правила Threads Pulsar Kids — допис до 500 знаків, розмовний, з питанням до батьків, одна тема, посилання у відповіді-продовженні; текст, фото,…
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/threads/README.md` — **Threads**: Роль (05 §3): короткі текстові дописи (порада, факт, питання батькам) і розмова. Threads винагороджує відповіді й обговорення, а не картинки.
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/threads/_formats/post.md` — **Threads — допис**: Одна думка, на яку хочеться відповісти. Не реклама і не анонс: питання до батьків, порада в двох реченнях, дивний факт.
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/threads/ca/post.md` — **Threads · CA · Post**: Спершу: ../formats/post.md · ринок: ../../shared/markets/ca.md
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/threads/pl/post.md` — **Threads · PL · Допис**: Спершу: ../formats/post.md · ринок: ../../shared/markets/pl.md
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/threads/ua/post.md` — **Threads · UA · Допис**: Спершу: ../formats/post.md · ринок: ../../shared/markets/ua.md
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/threads/us/post.md` — **Threads · US · Post**: Спершу: ../formats/post.md · ринок: ../../shared/markets/us.md
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/tiktok/SKILL.md` — **tiktok**: Правила TikTok Pulsar Kids (@pulsarkids, @pulsarkidsua, @pulsarkidspl) — відео 15–35 с з ключовими словами для пошуку, фото-карусель 9:16,…
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/tiktok/README.md` — **TikTok**: Роль (05 §3): охоплення коротким відео майже безкоштовно, зокрема серед батьків 25–35 років. Пошук TikTok використовують як пошуковик («learning…
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/tiktok/_formats/photo.md` — **TikTok — фото-карусель (Photo Mode)**: Свайп-формат «вгадай» і покрокові поради. TikTok активно просуває фото-каруселі, а зробити їх дешевше, ніж відео: це ті самі слайди, що для…
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/tiktok/_formats/video.md` — **TikTok — відео**: Охоплення нових батьків. На TikTok батьки шукають ідеї («learning games for 5 year olds») і зупиняються на тому, що виглядає як від людини, а не як…
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/tiktok/ca/photo.md` — **TikTok · CA · Photo carousel**: Спершу: ../formats/photo.md · ринок: ../../shared/markets/ca.md
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/tiktok/ca/video.md` — **TikTok · CA · Video**: Спершу: ../formats/video.md · ринок: ../../shared/markets/ca.md · відео: ../../shared/video.md
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/tiktok/pl/photo.md` — **TikTok · PL · Фото-карусель**: Спершу: ../formats/photo.md · ринок: ../../shared/markets/pl.md
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/tiktok/pl/video.md` — **TikTok · PL · Відео**: Спершу: ../formats/video.md · ринок: ../../shared/markets/pl.md · відео: ../../shared/video.md
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/tiktok/ua/photo.md` — **TikTok · UA · Фото-карусель**: Спершу: ../formats/photo.md · ринок: ../../shared/markets/ua.md
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/tiktok/ua/video.md` — **TikTok · UA · Відео**: Спершу: ../formats/video.md · ринок: ../../shared/markets/ua.md · відео: ../../shared/video.md
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/tiktok/us/photo.md` — **TikTok · US · Photo carousel**: Спершу: ../formats/photo.md · ринок: ../../shared/markets/us.md
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/tiktok/us/video.md` — **TikTok · US · Video**: Спершу: ../formats/video.md · ринок: ../../shared/markets/us.md · відео: ../../shared/video.md
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/youtube/SKILL.md` — **youtube**: Правила YouTube Pulsar Kids (канали UA, PL, EN) — Shorts 20–45 с з назвою для пошуку; довгі відео 16:9 — лише спільною творчою роботою з власником,…
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/youtube/README.md` — **YouTube**: Роль (05 §3): Shorts, які довго живуть у пошуку, і з місяця 2 довгі відео для батьків: що це за гра, як вона влаштована, порада й чесний показ.…
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/youtube/_formats/long.md` — **YouTube — довге відео**: Для кого: для батьків, не для дітей. Аудиторія відео — «Не для дітей».
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/youtube/_formats/short.md` — **YouTube — Short**: Пошук і нові підписники. Short про конкретне вміння («як навчити дитину годинника») знаходять тижнями після публікації.
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/youtube/ca/long.md` — **YouTube · CA · Довге відео**: Заглушка: довге відео — спільна творча робота власника з Claude, без готового сценарію. Див. ../formats/long.md і ринок ../../shared/markets/ca.md.
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/youtube/ca/short.md` — **YouTube · CA · Short**: Спершу: ../formats/short.md · ринок: ../../shared/markets/ca.md · відео: ../../shared/video.md
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/youtube/pl/long.md` — **YouTube · PL · Довге відео**: Заглушка: довге відео — спільна творча робота власника з Claude, без готового сценарію. Див. ../formats/long.md і ринок ../../shared/markets/pl.md.
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/youtube/pl/short.md` — **YouTube · PL · Short**: Спершу: ../formats/short.md · ринок: ../../shared/markets/pl.md · відео: ../../shared/video.md
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/youtube/ua/long.md` — **YouTube · UA · Довге відео**: Заглушка: довге відео — спільна творча робота власника з Claude, без готового сценарію. Див. ../formats/long.md і ринок ../../shared/markets/ua.md.
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/youtube/ua/short.md` — **YouTube · UA · Short**: Спершу: ../formats/short.md · ринок: ../../shared/markets/ua.md · відео: ../../shared/video.md
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/youtube/us/long.md` — **YouTube · US · Довге відео**: Заглушка: довге відео — спільна творча робота власника з Claude, без готового сценарію. Див. ../formats/long.md і ринок ../../shared/markets/us.md.
- `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/youtube/us/short.md` — **YouTube · US · Short**: Спершу: ../formats/short.md · ринок: ../../shared/markets/us.md · відео: ../../shared/video.md

### 4. SMM Webportal: спільні скіли — 59 · ч. 1–2

- `wonderkids-marketing-handoff/.claude/skills/autopilot/SKILL.md` — **autopilot**: Як Автопілот налаштовує зовнішні сервіси в браузері власника разом зі звичайним користувачем: кроки, зупинки на дію людини, заборони, формат ходу.… · ч. 1
- `wonderkids-marketing-handoff/.claude/skills/autopilot/assistants.md` — **Спільне для AI-асистентів**: Портал додає цей файл до завдання для кожного AI-асистента. Сценарій асистента каже, які етапи звідси виконувати. · ч. 1
- `wonderkids-marketing-handoff/.claude/skills/autopilot/README.md` — **Автопілот**: Сценарії, за якими Автопілот SMM Webportal працює в браузері власника. · ч. 1
- `wonderkids-marketing-handoff/.claude/skills/autopilot/bing/SKILL.md` — **autopilot-bing**: Сценарій Автопілота для Bing: додати сайт у Bing Webmaster Tools, отримати від власника ключ API й перевірити, що sitemap і сторінки дійшли до Bing. · ч. 1
- `wonderkids-marketing-handoff/.claude/skills/autopilot/brave/SKILL.md` — **autopilot-brave**: Сценарій Автопілота для Brave Search: кабінет API, ключ у захищеному полі, перевірка й офіційний MCP Brave. · ч. 1
- `wonderkids-marketing-handoff/.claude/skills/autopilot/chat/SKILL.md` — **autopilot-chat**: Вільна сесія власника з Claude у консолі Автопілота (вкладка «+»): відповіді на питання про маркетинг Pulsar Kids, ідеї, тексти й чернетки дописів;… · ч. 1
- `wonderkids-marketing-handoff/.claude/skills/autopilot/chatgpt/SKILL.md` — **autopilot-chatgpt**: Повний сценарій Автопілота для ChatGPT: розмови від імені різних батьків, налаштування Bing, подання в каталоги й технічний документ для підняття… · ч. 1
- `wonderkids-marketing-handoff/.claude/skills/autopilot/checks/SKILL.md` — **autopilot-checks**: Як Автопілот складає сценарії перевірки видимості для однієї пошукової системи чи AI-асистента: читає скіли й документи проєкту, за потреби питає… · ч. 1
- `wonderkids-marketing-handoff/.claude/skills/autopilot/claude/SKILL.md` — **autopilot-claude**: Повний сценарій Автопілота для Claude: стан Brave Search, перевірка ботів, розмови від імені різних батьків, подання в каталоги й технічний документ… · ч. 1
- `wonderkids-marketing-handoff/.claude/skills/autopilot/diagnostics/SKILL.md` — **autopilot-diagnostics**: «Діагностика» SMM Webportal: портал збирає дані всіх підключених джерел (Facebook, Instagram, Threads, TikTok, Search Console, GA4, Bing, Brave,… · ч. 1
- `wonderkids-marketing-handoff/.claude/skills/autopilot/explain/SKILL.md` — **autopilot-explain**: «AI-дослідження» помилки чи стану в SMM Webportal: власник натиснув кнопку біля помилки (допис студії, оновлення даних ресурсу, запуск Автопілота).… · ч. 1
- `wonderkids-marketing-handoff/.claude/skills/autopilot/google-ai/SKILL.md` — **autopilot-google-ai**: Повний сценарій Автопілота для Google AI Overviews, AI Mode і Gemini: стан Google, звіт Search Console про генеративний AI, перемикач «Search… · ч. 1
- `wonderkids-marketing-handoff/.claude/skills/autopilot/google/SKILL.md` — **autopilot-google**: Сценарій Автопілота для Google: вхід порталу, Search Console API, Google Analytics Data API, стан застосунку OAuth і MCP, щоб кнопка «Оновити… · ч. 1
- `wonderkids-marketing-handoff/.claude/skills/autopilot/mcp/SKILL.md` — **autopilot-mcp**: Сценарій Автопілота для одного сервера MCP: портал додає й вмикає його скриптом, а Автопілот читає результат і пояснює власнику. · ч. 1
- `wonderkids-marketing-handoff/.claude/skills/autopilot/media-engine/SKILL.md` — **autopilot-media-engine**: Як Автопілот додає в підключений проєкт GitHub модуль контенту за документом MEDIA-ENGINE.md: читає бренд, пропонує склад модуля, після згоди… · ч. 1
- `wonderkids-marketing-handoff/.claude/skills/autopilot/perplexity/SKILL.md` — **autopilot-perplexity**: Повний сценарій Автопілота для Perplexity: кредити й ключ API в захищеному полі, офіційний MCP, доступ ботів, розмови від імені різних батьків,… · ч. 1
- `wonderkids-marketing-handoff/.claude/skills/autopilot/project/SKILL.md` — **autopilot-project**: Як Автопілот читає підключений проєкт GitHub, пропонує маркетингові зміни й вносить підтверджені власником. Працює без браузера й без терміналу,… · ч. 1
- `wonderkids-marketing-handoff/.claude/skills/autopilot/research/SKILL.md` — **autopilot-research**: Дослідження сайту підключеного проєкту: Автопілот читає код, дані розділів «Видимість» і «Ресурси» та пише докладний технічний документ, що… · ч. 1
- `wonderkids-marketing-handoff/.claude/skills/autopilot/research/checks.md` — **Перевірки дослідження сайту**: Живий перелік: усе, що ми навчились перевіряти. Портал додає цей файл до завдання «Дослідити сайт» для будь-якого підключеного проєкту, тому правила… · ч. 1
- `wonderkids-marketing-handoff/.claude/skills/autopilot/threads/SKILL.md` — **autopilot-threads**: Сценарій Автопілота для Threads: три профілі Pulsar Kids (UA, PL, EN) з Instagram-акаунтів продукту, а не з особистого профілю власника, профіль і… · ч. 1
- `wonderkids-marketing-handoff/.claude/skills/autopilot/tiktok/SKILL.md` — **autopilot-tiktok**: Сценарій Автопілота для TikTok: спершу визначає з контексту accounts (проєкт, ринки, документи, акаунти в інших мережах і реєстр), скільки й яких… · ч. 1
- `wonderkids-marketing-handoff/.claude/skills/autopilot/verify/SKILL.md` — **autopilot-verify**: Як Автопілот виконує вибрані власником сценарії перевірки в одній пошуковій системі чи AI-асистенті: ставить запит, читає відповідь, записує… · ч. 1
- `wonderkids-marketing-handoff/.claude/skills/autopilot/youtube/SKILL.md` — **autopilot-youtube**: Сценарій Автопілота для YouTube: три канали Pulsar Kids (UA, PL, EN) на бренд-акаунтах Google, а не на особистому каналі власника; аудиторія «не для… · ч. 1
- `wonderkids-marketing-handoff/.claude/skills/connect-project/SKILL.md` — **connect-project**: Як підключити новий зовнішній проєкт GitHub до SMM Webportal: підготовка репозиторію, токен, що портал налаштовує сам, чого не налаштовує, перевірка… · ч. 1
- `wonderkids-marketing-handoff/.claude/skills/studio/SKILL.md` — **studio**: Правила студії дописів для підключеного проєкту, який не має власних скілів порталу. Портал додає їх до завдання сам. · ч. 1
- `wonderkids-marketing-handoff/.claude/skills/ux-research-analysis/SKILL.md` — **ux-research-analysis**: Глибокий аналіз скріншотів сайту чи застосунку очима потенційного клієнта: перше враження, куди падає погляд, когнітивне навантаження, тексти,… · ч. 1
- `wonderkids-marketing-handoff/.claude/skills/ux-research-analysis/criteria.md` — **Критерії оцінки екрана**: Кожен перший екран і кожен ключовий екран шляху оцінюй за 8 вимірами, бал 1–5 (5 — відмінно). Бал завжди з поясненням одним реченням і доказом. · ч. 1
- `wonderkids-marketing-handoff/.claude/skills/ux-research-analysis/report-template.md` — **Шаблони результату**: Обидва файли — у папці запуску. Посилання на кадри — відносні (previews/mobile/landing/01-hero-s1.jpg), портал показує їх як картинки. · ч. 1
- `wonderkids-marketing-handoff/.claude/skills/ux-research-analysis/science.md` — **Наукова база аналізу**: Зібрано 2026-12-04 з першоджерел і оглядів; у кожного пункту є сила доказу й межа: що з дослідження можна стверджувати, а що ні. Цитуй у звіті… · ч. 1
- `wonderkids-marketing-handoff/.claude/skills/ux-research-baseline/SKILL.md` — **ux-research-baseline**: Попередня діагностика сайту перед UX-дослідженнями: з фактів probe.mjs (robots.txt, sitemap, як головна відповідає різним мовам браузера й ботам,… · ч. 1
- `wonderkids-marketing-handoff/.claude/skills/ux-research-funnels/SKILL.md` — **ux-research-funnels**: Після UX-дослідження: 3–4 альтернативні воронки продажів для A/B-тесту, побудовані на тих самих кадрах і сценаріях. Для кожної — шлях від реклами чи… · ч. 1
- `wonderkids-marketing-handoff/.claude/skills/ux-research-goal-purchase/SKILL.md` — **ux-research-goal-purchase**: Як досліджувати мету «Покупка» в майстрі «Дослідження» для будь-якого сайту й моделі оплати: разова покупка, підписка з пробним періодом, freemium,… · ч. 1
- `wonderkids-marketing-handoff/.claude/skills/ux-research-goal-registration/SKILL.md` — **ux-research-goal-registration**: Як досліджувати мету «Реєстрація» в майстрі «Дослідження» для будь-якого сайту: SaaS, e-commerce, медіа й розсилки, стрімінг, дитячі й сімейні… · ч. 1
- `wonderkids-marketing-handoff/.claude/skills/ux-research-improvements/SKILL.md` — **ux-research-improvements**: Останній крок UX-дослідження: зі звітів (REPORT.md, TECHNICAL.md, GOAL.md, звіти сценаріїв) — список конкретних правок сайту improvements.json: що… · ч. 1
- `wonderkids-marketing-handoff/.claude/skills/ux-research-map-builder/SKILL.md` — **ux-research-map-builder**: Скласти карту сайту для дослідження UX — перший крок майстра «Дослідження»: перевірити, чи карта вже є й свіжа, а якщо ні — зібрати її з sitemap.xml… · ч. 1
- `wonderkids-marketing-handoff/.claude/skills/ux-research-persona/SKILL.md` — **ux-research-persona**: Як створити портрет відвідувача (персону) для дослідження UX сайту — з документів проєкту, реклами, аналітики й реальних слів клієнтів, без вигадок;… · ч. 1
- `wonderkids-marketing-handoff/.claude/skills/ux-research-persona-walk/SKILL.md` — **ux-research-persona-walk**: Пройти сайт від імені потенційного клієнта — завантажити портрет персони, стати нею і йти сайтом кадр за кадром (walk.mjs: подивитись на екран,… · ч. 2
- `wonderkids-marketing-handoff/.claude/skills/ux-research-sale-booking/SKILL.md` — **ux-research-sale-booking**: Тип продажу «Бронювання й послуги» (готелі, лікарі, майстри, події) для майстра «Дослідження»: що вважати досягненням, сценарії, особливі перевірки… · ч. 2
- `wonderkids-marketing-handoff/.claude/skills/ux-research-sale-freemium/SKILL.md` — **ux-research-sale-freemium**: Тип продажу «Freemium → платний план» (безкоштовний план назавжди + платні плани) для майстра «Дослідження»: що вважати досягненням, сценарії,… · ч. 2
- `wonderkids-marketing-handoff/.claude/skills/ux-research-sale-in-game/SKILL.md` — **ux-research-sale-in-game**: Тип продажу «Ігрова валюта й внутрішні покупки» (F2P-ігри, вебмагазин гри) для майстра «Дослідження»: що вважати досягненням, сценарії, особливі… · ч. 2
- `wonderkids-marketing-handoff/.claude/skills/ux-research-sale-kids-family/SKILL.md` — **ux-research-sale-kids-family**: Тип продажу «Дитячий і сімейний продукт (платять батьки)» (ігри й навчання для дітей, сімейні підписки) для майстра «Дослідження»: що вважати… · ч. 2
- `wonderkids-marketing-handoff/.claude/skills/ux-research-sale-marketplace/SKILL.md` — **ux-research-sale-marketplace**: Тип продажу «Маркетплейс» (товари чи послуги різних продавців) для майстра «Дослідження»: що вважати досягненням, сценарії, особливі перевірки й… · ч. 2
- `wonderkids-marketing-handoff/.claude/skills/ux-research-sale-membership/SKILL.md` — **ux-research-sale-membership**: Тип продажу «Членство, донати, підтримка автора» (спільноти, Patreon, NGO, клуби) для майстра «Дослідження»: що вважати досягненням, сценарії,… · ч. 2
- `wonderkids-marketing-handoff/.claude/skills/ux-research-sale-metered/SKILL.md` — **ux-research-sale-metered**: Тип продажу «Обмежений доступ (медіа, новини)» (N безкоштовних матеріалів, далі підписка) для майстра «Дослідження»: що вважати досягненням,… · ч. 2
- `wonderkids-marketing-handoff/.claude/skills/ux-research-sale-one-time/SKILL.md` — **ux-research-sale-one-time**: Тип продажу «Разова покупка (інтернет-магазин)» (товар, квиток, цифровий товар назавжди) для майстра «Дослідження»: що вважати досягненням,… · ч. 2
- `wonderkids-marketing-handoff/.claude/skills/ux-research-sale-seats-b2b/SKILL.md` — **ux-research-sale-seats-b2b**: Тип продажу «Місця й B2B-плани» (командні інструменти з ціною за користувача) для майстра «Дослідження»: що вважати досягненням, сценарії, особливі… · ч. 2
- `wonderkids-marketing-handoff/.claude/skills/ux-research-sale-subscription-box/SKILL.md` — **ux-research-sale-subscription-box**: Тип продажу «Коробки й регулярна доставка» (D2C, харчування, косметика, корм) для майстра «Дослідження»: що вважати досягненням, сценарії, особливі… · ч. 2
- `wonderkids-marketing-handoff/.claude/skills/ux-research-sale-subscription-trial/SKILL.md` — **ux-research-sale-subscription-trial**: Тип продажу «Підписка з пробним періодом» (SaaS, застосунки, сервіси з N днів безкоштовно) для майстра «Дослідження»: що вважати досягненням,… · ч. 2
- `wonderkids-marketing-handoff/.claude/skills/ux-research-sale-tiers-ads/SKILL.md` — **ux-research-sale-tiers-ads**: Тип продажу «Рівні з рекламою й без (стрімінг)» (відео, музика, ігри з дешевшим рівнем з рекламою) для майстра «Дослідження»: що вважати… · ч. 2
- `wonderkids-marketing-handoff/.claude/skills/ux-research-sale-usage/SKILL.md` — **ux-research-sale-usage**: Тип продажу «Оплата за використання (кредити, API)» (кредити, токени, хвилини, генерації, хмара) для майстра «Дослідження»: що вважати досягненням,… · ч. 2
- `wonderkids-marketing-handoff/.claude/skills/ux-research-signup-account-free/SKILL.md` — **ux-research-signup-account-free**: Тип реєстрації «Акаунт для безкоштовного продукту» (інструменти, ігри, соцмережі) для майстра «Дослідження»: що вважати досягненням, сценарії,… · ч. 2
- `wonderkids-marketing-handoff/.claude/skills/ux-research-signup-b2b-demo/SKILL.md` — **ux-research-signup-b2b-demo**: Тип реєстрації «Заявка на демо чи дзвінок (B2B)» (дорогі B2B-продукти) для майстра «Дослідження»: що вважати досягненням, сценарії, особливі… · ч. 2
- `wonderkids-marketing-handoff/.claude/skills/ux-research-signup-community/SKILL.md` — **ux-research-signup-community**: Тип реєстрації «Спільнота й маркетплейс-профіль» (форуми, клуби, продавці, майстри) для майстра «Дослідження»: що вважати досягненням, сценарії,… · ч. 2
- `wonderkids-marketing-handoff/.claude/skills/ux-research-signup-family-account/SKILL.md` — **ux-research-signup-family-account**: Тип реєстрації «Сімейний акаунт (батьки за дитину)» (дитячі ігри, навчання, сімейні сервіси) для майстра «Дослідження»: що вважати досягненням,… · ч. 2
- `wonderkids-marketing-handoff/.claude/skills/ux-research-signup-guest-checkout/SKILL.md` — **ux-research-signup-guest-checkout**: Тип реєстрації «Акаунт при покупці (інтернет-магазин)» (e-commerce, квитки) для майстра «Дослідження»: що вважати досягненням, сценарії, особливі… · ч. 2
- `wonderkids-marketing-handoff/.claude/skills/ux-research-signup-newsletter-lead/SKILL.md` — **ux-research-signup-newsletter-lead**: Тип реєстрації «Розсилка або лід-магніт» (медіа, блоги, B2B-контент) для майстра «Дослідження»: що вважати досягненням, сценарії, особливі перевірки… · ч. 2
- `wonderkids-marketing-handoff/.claude/skills/ux-research-signup-trial/SKILL.md` — **ux-research-signup-trial**: Тип реєстрації «Пробний період (з карткою чи без)» (SaaS, стрімінг, застосунки) для майстра «Дослідження»: що вважати досягненням, сценарії,… · ч. 2
- `wonderkids-marketing-handoff/.claude/skills/ux-research-site-map/SKILL.md` — **ux-research-site-map**: Технічна карта сайту для AI-тестувальника: які сторінки є, що на кожній клікабельне, що відбувається після кожної дії, які дії безпечні, а які… · ч. 2
- `wonderkids-marketing-handoff/.claude/skills/ux-research-workflow/SKILL.md` — **ux-research-workflow**: Перевірка модуля знімків і user workflow дослідження UX: на кадрах кожної дії сценарію виділено все, що модуль розпізнав як клікабельне, і елемент,… · ч. 2


# Олена, 34, Київ — донька 6 років, прийшла з рілса ввечері

**Хто:** вік, сім'я, робота, досвід з подібними продуктами.

**Момент:** коли, де, що в руках, скільки часу на сайт.

**Що хоче:** її словами; що для неї «вийшло».

**Що питає себе (за порядком):**
1. …

**Що відлякує:** конкретні тригери.

**Що переконує:** докази, які на неї діють.

**Гроші:** скільки готова платити й коли.

**Ціль у дослідженні:** від чого до чого, на якому пристрої, за скільки часу (мірило).

**Джерела:** звідки взято факти (документ, дані, опитування); що припущення.
```

Обсяг — до однієї сторінки. Без фото, справжніх імен клієнтів і персональних даних.

#### Перевірка якості (перед збереженням)

- [ ] Можна сказати, на яку сторінку вона приходить і що бачить першим.
- [ ] Є момент (час, пристрій, руки, хвилини).
- [ ] Питання записано за порядком і її словами.
- [ ] Тригери «піде» й «переконає» конкретні, їх можна побачити на екрані.
- [ ] Факти про продукт — з документів; припущення позначені.
- [ ] Вона відрізняється від інших портретів у `personas/` точкою входу, завданням або пристроєм.
- [ ] Є мірило в «Ціль у дослідженні».

#### Правила

- Один портрет — одна людина, один файл. Для рішення про сторінку беруть щонайменше два портрети з різним завданням.
- Портрет не вигадує продукт: якщо функції немає в документах, персона її не шукає як факт (може лише сумніватися).
- Портал зберігає портрет лише з front matter, у якому є `name:`. Нічого, крім файлу портрета, не пиши.
- Як персона проходить сайт — скіл `ux-research-persona-walk`. Як її бачення стає аналізом — `ux-research-analysis`.


## 📄 wonderkids-marketing-handoff/.claude/skills/ux-research-persona-walk/SKILL.md

---
name: ux-research-persona-walk
description: "Пройти сайт від імені потенційного клієнта — завантажити портрет персони, стати нею і йти сайтом кадр за кадром (walk.mjs: подивитись на екран, самому знайти потрібний елемент, натиснути чи заповнити, подивитись на новий екран), або зняти сторінки модулем capture.mjs, у правильну папку запуску. Використовувати перед аналізом UX (скіл ux-research-analysis), коли треба «пройти сайт як мама», «зробити скріншоти сторінки», «записати шлях клієнта», «нове дослідження сторінки», або коли портал запускає дослідження."
---

### Прохід сайтом від імені персони

Ти не тестувальник, який натискає все підряд. Ти — **конкретна людина з персони**: зі своїм завданням, втомою, сумнівами, телефоном в одній руці. Твоє завдання — дійти до цілі персони так, як дійшла б вона, і зняти кожну зупинку для аналізу.

Що можна натискати, а що ні, і як знайти елемент, — технічний скіл [`ux-research-site-map`](../ux-research-site-map/SKILL.md). Аналіз кадрів — [`ux-research-analysis`](../ux-research-analysis/SKILL.md).

#### Що де

| Що | Де |
|---|---|
| Персони проєкту | `projects/<проєкт>/research/personas/<id>.md` |
| Карта кліків і сторінок | `projects/<проєкт>/research/site-map.md` (+ сирі `map/*.json`) |
| Готові потоки (маршрути) | `projects/<проєкт>/research/flows/<id>.json` |
| Запуски (історія) | `projects/<проєкт>/research/runs/<YYYY-MM-DD-HHmm>-<що>/` |
| Прохід кадр за кадром (AI веде браузер) | `smm-webportal/tools/ux-research/walk.mjs` |
| Модуль знімків сторінок | `smm-webportal/tools/ux-research/capture.mjs` |

Папка запуску завжди одна на дослідження. Нічого не клади поза нею: портал показує історію саме з `runs/`.

```
runs/2026-12-04-1530-landing/
  run.json          що досліджуємо (сторінки, пристрої, персона, мова, примітка)
  flows/            потоки, які ти склав або взяв для цього запуску
  screens/          оригінали PNG (не відкривати)
  previews/         кадри ≤ 1000 px для аналізу
  metrics/          факти сторінок
  journal.jsonl     кожен крок: що зроблено, чи вдалося, думка персони
  manifest.json     зведення для порталу й аналізу
  REPORT.md, TECHNICAL.md     — після аналізу; improvements.json → IMPROVEMENTS.md, FIX-PROMPT.md — останній крок
```

#### Порядок

1. **Стань персоною.** Прочитай файл персони повністю: хто, звідки прийшла (реклама, пошук, друг), що в руках, скільки часу, яке завдання («зрозуміти, чи це для мого сина», «спробувати зараз», «порівняти ціну»), що відлякує. Запиши в `run.json` поле `goal` її словами.
2. **Розвідай, потім дій.** Не вгадуй селектори: спершу карта кліків (`site-map.md`; якщо сторінки там немає — `capture.mjs --map <сторінка>`). Вибирай елементи за тим, що бачить людина: роль + текст (`"role": "link", "name": "Ціни"`), а не CSS-класи. Не шукай посилання за шматком адреси з параметрами (`a[href*="login?signup=1"]`): сайт дописує в посилання utm-мітки з реклами, і такий селектор перестає збігатися.
3. **Склади потік** (`flows/<id>.json`) — кроки так, як ішла б персона:
   - починай з тієї адреси, куди вона потрапляє (з реклами — головна мовою ринку з `?utm`; з пошуку — сторінка гри);
   - `shot` (`"screens": 1`) на кожній новій сторінці **до** будь-якої дії — це перше враження;
   - якщо персона гортала б — `screens` (`"max": N`), стільки екранів, скільки вона реально прогорнула б;
   - кожному кроку дай `note` — думку персони першою особою, коротко: «Шукаю, скільки це коштує…», «Не розумію, що буде після кнопки»;
   - на сумнівному місці роби те, що зробила б персона (повернутися, відкрити FAQ, піти) — це теж дані.
4. **Зніми** на потрібних пристроях (типово `mobile,desktop`; для гри — ще `landscape`):
   ```bash
   node smm-webportal/tools/ux-research/capture.mjs --flow runs/<id>/flows/landing.json --out runs/<id> --devices mobile,desktop
   ```
   Кілька потоків — через кому. `--base` — інший сайт (типово `https://pulsarkids.com`); `--storage <файл>` — увійдений стан (лише з `.secrets/`, ніколи не в git).
5. **Перевір журнал.** `journal.jsonl`: крок з `"ok": false` — або виправ селектор (за картою), або це знахідка («кнопку не знайти» — теж результат, якщо її справді не видно). `blocked: payment/write` — так і має бути.
6. **Передай аналізу**: скіл `ux-research-analysis` у тій самій папці.

#### Правила

- Типово нічого справжнього не змінюємо: модуль блокує запис на сайт, аналітику й оплату. Кроки «оплатити», «надіслати», «видалити» не робимо; форму email заповнюємо лише тестовою адресою й **не надсилаємо**.
- **Справжня реєстрація й оплата — лише з дозволу власника для проєкту** (`project.json` → `research.real`, мети «реєстрація» й «покупка»). Тоді сценарій з `"real": true` іде до кінця: `{{email}}` (окрема адреса @yopmail.com на кожен сценарій і пристрій) і `{{password}}` у полях, надсилання й оплата — з `"risky": true`, лист — крок `mail`, картка — крок `card` (тестова картка Stripe). Аналітика й далі заглушена. Усі використані адреси — у `accounts.jsonl` запуску: власник прибирає ці акаунти (адмінка гри → користувачі → видалення).
- Вхід через Auth0 і Stripe Checkout — лише зі збереженим станом власника (`--storage`) або разом із власником; паролі не пишемо в потоки, скіли й звіти.
- Персона не знає того, що знаємо ми: не відкривай прихованих меню, адрес чи якорів, про які вона не дізналася б з екрана.
- Одна персона — один погляд. Для рішення про сторінку бери щонайменше дві персони з різним завданням (наприклад, «з реклами, телефон» і «порівнює ціни, комп'ютер»).
- Кадри відкриває лише аналіз і лише `previews/`.

#### Сценарій — це план

Сценарій (`flows/scn-*.json`) у майстрі — **план персони, а не скрипт**: звідки вона приходить (`goto` — точка входу), чого хоче (`goal`), що вважати досягненням (`done`) і її наміри по черзі (`click`/`fill` з `text` — як елемент зветься на екрані, `note` — думка, `expect` — що вона чекає). Селектори й `href` не потрібні: на кроці «User workflow» AI іде сайтом сам і шукає елементи очима. Справжня реєстрація — `"real": true` (лише з дозволу власника).

**Одна мова.** Якщо власник вибрав мову дослідження (або вона випливає з персони) — усе лише нею: точки входу з адресами цієї мови, тексти елементів — як на сайті цією мовою, жодних варіантів іншими мовами. Сайт сам відкрив іншу мову — це знахідка; персона переходить на свою мову так, як зробила б людина.

#### Прохід кадр за кадром (крок «User workflow»)

Портал відкриває браузер на точці входу сценарію (`walk.mjs start`) і дає тобі перший екран. Далі цикл, поки персона не дійде до мети або не здасться:

1. **Подивись на кадр** — відкрий `previews/<пристрій>/<сценарій>/NN.jpg` з відповіді. Що бачить персона, що їй зрозуміло, що бентежить, куди падає погляд.
2. **Виріши, як вона.** Наступна дія — за тим, що на екрані: номер зі списку відповіді (`click 9`) або слова на елементі (`click "Створити акаунт"`). Не знає прихованого — не відкриває меню, про яке не здогадалась б, не набирає адрес.
3. **Одна команда** — і нова відповідь: кадр, адреса, текст екрана, пронумерований список того, що можна натиснути чи заповнити.

```bash
node smm-webportal/tools/ux-research/walk.mjs click 9 --note "Тисну головну кнопку" --expect "форму реєстрації"
node …/walk.mjs fill 1 "{{email}}" --note "Вводжу пошту"      # {{email}}/{{password}} — лише в справжньому проході
node …/walk.mjs select 4 "uk" · check 5 [--off] · press Enter · scroll · scroll up · back · goto /uk/pricing/ · wait 3000 · look
node …/walk.mjs mail [--link "verify"] · card                      # лист у yopmail, тестова картка Stripe — лише в справжньому проході
node …/walk.mjs end --reached yes|partly|no --why "…"
```

- Кадр знімається **один на дію**, лише видимий екран (як бачить людина). Нічого не змінилось — «Екран не змінився», нового кадру немає: це теж знахідка («кнопка не реагує»), спробуй інакше.
- Неправильний номер — дія не виконується й не пишеться в прохід; `look` показує список ще раз.
- `goto` — лише точка входу або адреса, яку людина справді набрала б; усе інше — натисканнями.
- Три спроби поспіль без руху вперед — персона здається: `end --reached no --why "…"`. Більше 45 дій модуль не приймає.
- Кнопку, що надсилає чи платить, модуль тисне лише з `--risky` — і лише в справжньому проході.
- Наприкінці — `end`, потім `walks/<сценарій>-<пристрій>.md`: на кожен кадр (номер, дія) — що бачить персона, її думка, сумнів чи вихід (⚠), вади вигляду й тексту на цьому кадрі (відступи, обрізане, перекрите, помилки, суміш мов, контраст, зайве); і «Чи дійшла до мети: так / частково / ні — чому».

Модуль сам пише те, що читають наступні кроки: `screens/`, `previews/`, `metrics/` (перший кадр кожної сторінки), `journal.jsonl` і прохід у `manifest.json` (`trace` — кожна дія з кадром до, елементом і кадром після; `reached`, `why`). З них `workflow.mjs` малює картинки кроків.

#### Ролі з акаунтом (кабінет, гра, пейвол)

Кабінет батьків, портал дитини й пейвол видно лише після входу. Для них — тестові акаунти власника, а не нова реєстрація:

1. Власник один раз заповнює `WonderKids/.secrets/audit-accounts.env` за зразком `tools/ux-research/audit-accounts.env.example`: `AUDIT_FREE_*` — підтверджений акаунт на Безкоштовному плані, `AUDIT_FAMILY_*` — акаунт із «Сімейним» **лише на dev із пісочницею Stripe** (на проді оплата справжня). Паролі не пишуться ні в скіли, ні в документи, ні в git, ні в команду.
2. `node login-state.mjs --role free --env ../../../../.secrets/audit-accounts.env --base <сайт> --out ../../../../.secrets/ux-research/free.json` входить один раз і зберігає стан браузера (cookie й `localStorage`, де гра тримає сесію). Пароль не друкується.
3. Прохід із цим станом: `walk.mjs start … --storage ../../../../.secrets/ux-research/free.json` (так само `capture.mjs --storage`). Сесія сплила — повтори крок 2.

Портал поки не передає `--storage` сам: роль із акаунтом запускається вручну цими командами. У звіті пиши, під якою роллю знято кадри.

#### Формат потоку

```json
{
  "id": "landing-ad-mobile",
  "title": "З реклами Facebook на головну",
  "persona": "oksana-ua-ad",
  "goal": "Зрозуміти, чи це корисно для доньки 6 років, і спробувати сьогодні ввечері",
  "steps": [
    { "do": "goto", "url": "/uk/?utm_source=facebook&utm_medium=paid", "note": "Перейшла з реклами, телефон в одній руці" },
    { "do": "shot", "name": "hero", "note": "Що це і чи для мене?" },
    { "do": "screens", "name": "scroll", "max": 6, "note": "Гортаю, шукаю, як виглядає гра і скільки коштує" },
    { "do": "click", "role": "link", "name": "Ціни", "note": "Хочу знати ціну до реєстрації" },
    { "do": "shot", "name": "pricing" }
  ]
}
```

Кроки: `goto {url}`, `shot {name, screens?, full?}`, `screens {name, max}`, `click {role+name | role+nameRe | text | label | selector, risky?, optional?}`, `fill {label|placeholder|selector, value}`, `select {label|selector, value}` (вибрати у списку), `check {label|selector, value?: false}` (позначка), `press {key}`, `scroll {to | by}`, `wait {ms}`, `back`; лише в сценарії з `"real": true` — `mail {link?: regex посилання, from?: regex відправника, timeout?: мс}` (відкрити лист у yopmail і перейти за посиланням) і `card {}` (ввести тестову картку в поле Stripe). У `value` можна `{{email}}` і `{{password}}`. Будь-який крок: `note`, `expect` (що персона очікує побачити після дії — його перевіряє скіл `ux-research-workflow`), `devices` (лише на цих пристроях), `optional`.

#### Портрет відвідувача

Портрети належать проєкту: `projects/<проєкт>/research/personas/<id>.md`. Як його створити (джерела, формат, перевірка якості) — окремий скіл [`ux-research-persona`](../ux-research-persona/SKILL.md). Цей скіл лише читає готовий портрет і стає цією людиною.

#### Сценарії від мети (крок «Сценарії» майстра)

Сценарій — план для проходу кадр за кадром (розділ вище): у браузері його тут не перевіряємо, AI на кроці «User workflow» сам знайде елементи на екрані. Мова — лише мова дослідження.

Майстер дає мету продавця (реєстрація, покупка, контакт, відвідування) і персону. Склади 2–4 сценарії `flows/scn-<назва>.json`:
1. **Найкоротший очікуваний шлях** до мети з точки входу персони (реклама → головна → головна дія).
2. **З сумнівом**: персона спершу шукає ціну, FAQ чи приклади, потім вирішує.
3. **Інша точка входу**: пошук на внутрішню сторінку, інша мова, інший пристрій.

У кожного наміру — `note` (думка) і `expect` (що вона очікує: «форму реєстрації», «ціну за місяць», «гру»), і `done` — що вважати досягненням. Без дозволу на справжню реєстрацію мета досягнута, коли відкрилась форма реєстрації чи оплати — далі нічого не надсилаємо й не платимо; з дозволом (`"real": true`) — коли акаунт створено чи оплата дійшла до відповіді Stripe.


## 📄 wonderkids-marketing-handoff/.claude/skills/ux-research-sale-booking/SKILL.md

---
name: ux-research-sale-booking
description: "Тип продажу «Бронювання й послуги» (готелі, лікарі, майстри, події) для майстра «Дослідження»: що вважати досягненням, сценарії, особливі перевірки й рядки матриці «має бути / не має бути». Доповнює загальний скіл ux-research-goal-purchase; використовувати, коли в дослідженні вибрано цей тип."
---

### Бронювання й послуги

Тип продажу для мети «Покупка». Загальний порядок, етика й шаблон `GOAL.md` — у скілі `ux-research-goal-purchase`; тут лише те, що особливе для цього типу. Правила проєкту (`research/rules.md`) важать більше.

**Що це:** готелі, лікарі, майстри, події.

**Досягнуто, коли** людина вибрала дату й час і бачить повну ціну, передоплату й умови скасування.

#### Сценарії
1. Послуга → календар → бронювання.
2. Порівняння варіантів (номер, майстер).
3. Умови скасування.

#### Особливі перевірки
- Реальні вільні слоти в календарі.
- Повна ціна, передоплата, збори — до кнопки.
- Умови скасування й що буде, якщо не прийти.

#### Рядок матриці

| Категорія | ✅ Має бути | ❌ Не має бути |
|---|---|---|
| Бронювання й послуги | Календар зі слотами, повна ціна, умови скасування | Дзвінок як єдиний шлях, приховані збори |


## 📄 wonderkids-marketing-handoff/.claude/skills/ux-research-sale-freemium/SKILL.md

---
name: ux-research-sale-freemium
description: "Тип продажу «Freemium → платний план» (безкоштовний план назавжди + платні плани) для майстра «Дослідження»: що вважати досягненням, сценарії, особливі перевірки й рядки матриці «має бути / не має бути». Доповнює загальний скіл ux-research-goal-purchase; використовувати, коли в дослідженні вибрано цей тип."
---

### Freemium → платний план

Тип продажу для мети «Покупка». Загальний порядок, етика й шаблон `GOAL.md` — у скілі `ux-research-goal-purchase`; тут лише те, що особливе для цього типу. Правила проєкту (`research/rules.md`) важать більше.

**Що це:** безкоштовний план назавжди + платні плани.

**Досягнуто, коли** людина бачить, чого їй бракує в безкоштовному плані, і дійшла до оплати платного.

#### Сценарії
1. Сторінка цін: безкоштовний проти платних.
2. Людина вперлася в ліміт у продукті → вікно плану.
3. Лендинг → «почати безкоштовно» → де видно платний план.

#### Особливі перевірки
- Що є безкоштовно назавжди — чесно й видно (не схований план).
- Різниця планів за 10 секунд; рекомендований виділено одним акцентом.
- Пейвол у продукті з'являється в момент цінності, а не раніше; пояснює, що відкриє план саме зараз.

#### Рядок матриці

| Категорія | ✅ Має бути | ❌ Не має бути |
|---|---|---|
| Freemium → платний план | Таблиця різниці, рекомендований план, ліміт пояснено в момент, коли він потрібен | Безкоштовний план схований, плани без різниці, нав'язливий пейвол |


## 📄 wonderkids-marketing-handoff/.claude/skills/ux-research-sale-in-game/SKILL.md

---
name: ux-research-sale-in-game
description: "Тип продажу «Ігрова валюта й внутрішні покупки» (F2P-ігри, вебмагазин гри) для майстра «Дослідження»: що вважати досягненням, сценарії, особливі перевірки й рядки матриці «має бути / не має бути». Доповнює загальний скіл ux-research-goal-purchase; використовувати, коли в дослідженні вибрано цей тип."
---

### Ігрова валюта й внутрішні покупки

Тип продажу для мети «Покупка». Загальний порядок, етика й шаблон `GOAL.md` — у скілі `ux-research-goal-purchase`; тут лише те, що особливе для цього типу. Правила проєкту (`research/rules.md`) важать більше.

**Що це:** F2P-ігри, вебмагазин гри.

**Досягнуто, коли** людина бачить ціну в реальних грошах і що саме отримає, і дійшла до оплати.

#### Сценарії
1. Магазин → набір → оплата.
2. Гравець без валюти → пропозиція.
3. Батьківський контроль витрат (якщо гравці — діти).

#### Особливі перевірки
- Ціна в реальних грошах поруч із валютою.
- Що саме в наборі; ймовірності для випадкових нагород (де це вимагає закон).
- Ліміти витрат; для дітей — дорослий шлюз.

#### Рядок матриці

| Категорія | ✅ Має бути | ❌ Не має бути |
|---|---|---|
| Ігрова валюта й внутрішні покупки | Реальна ціна, вміст набору, ліміти витрат | Лутбокси без імовірностей, «пакети-пастки», тиск таймером, покупки дитиною без дорослого |


## 📄 wonderkids-marketing-handoff/.claude/skills/ux-research-sale-kids-family/SKILL.md

---
name: ux-research-sale-kids-family
description: "Тип продажу «Дитячий і сімейний продукт (платять батьки)» (ігри й навчання для дітей, сімейні підписки) для майстра «Дослідження»: що вважати досягненням, сценарії, особливі перевірки й рядки матриці «має бути / не має бути». Доповнює загальний скіл ux-research-goal-purchase; використовувати, коли в дослідженні вибрано цей тип."
---

### Дитячий і сімейний продукт (платять батьки)

Тип продажу для мети «Покупка». Загальний порядок, етика й шаблон `GOAL.md` — у скілі `ux-research-goal-purchase`; тут лише те, що особливе для цього типу. Правила проєкту (`research/rules.md`) важать більше.

**Що це:** ігри й навчання для дітей, сімейні підписки.

**Досягнуто, коли** дорослий дійшов до оплати за батьківським шлюзом і знає, що купує для дитини, за скільки і як скасувати.

#### Сценарії
1. Лендинг для батьків → ціни → оплата.
2. Ліміт у дитячій зоні → як дорослий дізнається про план (дитина сама не платить).
3. Кабінет батьків → план.

#### Особливі перевірки
- Покупка показана як розвиток і безпека дитини, а не «більше розваг»; провину за екранний час знімає чесно (контроль часу, без реклами).
- Оплата лише за батьківським шлюзом; у зоні дитини немає цін і кнопок оплати.
- «Без реклами й покупок у грі», прозоре автосписання, скасування в кабінеті.
- Дані дитини мінімальні; відповідність COPPA / GDPR-K.

#### Рядок матриці

| Категорія | ✅ Має бути | ❌ Не має бути |
|---|---|---|
| Дитячий і сімейний продукт (платять батьки) | Цінність для дитини, батьківський шлюз, без реклами, прозоре списання | Ціни в зоні дитини, тиск на дитину («купи, бо втратиш»), ігрова валюта для дітей, темні патерни |


## 📄 wonderkids-marketing-handoff/.claude/skills/ux-research-sale-marketplace/SKILL.md

---
name: ux-research-sale-marketplace
description: "Тип продажу «Маркетплейс» (товари чи послуги різних продавців) для майстра «Дослідження»: що вважати досягненням, сценарії, особливі перевірки й рядки матриці «має бути / не має бути». Доповнює загальний скіл ux-research-goal-purchase; використовувати, коли в дослідженні вибрано цей тип."
---

### Маркетплейс

Тип продажу для мети «Покупка». Загальний порядок, етика й шаблон `GOAL.md` — у скілі `ux-research-goal-purchase`; тут лише те, що особливе для цього типу. Правила проєкту (`research/rules.md`) важать більше.

**Що це:** товари чи послуги різних продавців.

**Досягнуто, коли** людина знає, хто продавець, які гарантії платформи, і дійшла до оплати.

#### Сценарії
1. Пошук → оголошення → оплата через платформу.
2. Порівняння продавців.
3. Гарантія й повернення.

#### Особливі перевірки
- Рейтинг і історія продавця.
- Гарантія платформи й захищена оплата.
- Доставка й повернення — хто відповідає.

#### Рядок матриці

| Категорія | ✅ Має бути | ❌ Не має бути |
|---|---|---|
| Маркетплейс | Рейтинг продавця, захищена оплата, гарантія | Оплата поза платформою, анонімний продавець |


## 📄 wonderkids-marketing-handoff/.claude/skills/ux-research-sale-membership/SKILL.md

---
name: ux-research-sale-membership
description: "Тип продажу «Членство, донати, підтримка автора» (спільноти, Patreon, NGO, клуби) для майстра «Дослідження»: що вважати досягненням, сценарії, особливі перевірки й рядки матриці «має бути / не має бути». Доповнює загальний скіл ux-research-goal-purchase; використовувати, коли в дослідженні вибрано цей тип."
---

### Членство, донати, підтримка автора

Тип продажу для мети «Покупка». Загальний порядок, етика й шаблон `GOAL.md` — у скілі `ux-research-goal-purchase`; тут лише те, що особливе для цього типу. Правила проєкту (`research/rules.md`) важать більше.

**Що це:** спільноти, Patreon, NGO, клуби.

**Досягнуто, коли** людина розуміє, що отримає, і дійшла до оплати рівня чи суми.

#### Сценарії
1. Сторінка автора → рівні → оплата.
2. Закритий матеріал → пропозиція членства.
3. Разовий донат проти регулярного.

#### Особливі перевірки
- Що отримає на кожному рівні; приклади закритого вмісту.
- Куди йдуть гроші (для NGO — звітність).
- Гнучка сума й легка зміна чи скасування.

#### Рядок матриці

| Категорія | ✅ Має бути | ❌ Не має бути |
|---|---|---|
| Членство, донати, підтримка автора | Приклади вмісту, прозорість, гнучка сума | Тиск провиною («інакше закриємось») |


## 📄 wonderkids-marketing-handoff/.claude/skills/ux-research-sale-metered/SKILL.md

---
name: ux-research-sale-metered
description: "Тип продажу «Обмежений доступ (медіа, новини)» (N безкоштовних матеріалів, далі підписка) для майстра «Дослідження»: що вважати досягненням, сценарії, особливі перевірки й рядки матриці «має бути / не має бути». Доповнює загальний скіл ux-research-goal-purchase; використовувати, коли в дослідженні вибрано цей тип."
---

### Обмежений доступ (медіа, новини)

Тип продажу для мети «Покупка». Загальний порядок, етика й шаблон `GOAL.md` — у скілі `ux-research-goal-purchase`; тут лише те, що особливе для цього типу. Правила проєкту (`research/rules.md`) важать більше.

**Що це:** N безкоштовних матеріалів, далі підписка.

**Досягнуто, коли** людина вперлася в стіну чи лічильник і бачить вступну й постійну ціну та що відкриє підписка.

#### Сценарії
1. Стаття з пошуку → стіна чи лічильник.
2. Головна → кілька статей → пропозиція підписки.
3. Сторінка підписки → вибір періоду.

#### Особливі перевірки
- Лічильник безкоштовних матеріалів видно заздалегідь.
- Вступна ціна й ціна після неї — поруч.
- Що дає підписка понад статті (архів, без реклами, розсилки).

#### Рядок матриці

| Категорія | ✅ Має бути | ❌ Не має бути |
|---|---|---|
| Обмежений доступ (медіа, новини) | Лічильник, вступна й постійна ціна поруч, скасування онлайн | Стіна до того, як людина побачила цінність; «1 € за місяць» без ціни після |


## 📄 wonderkids-marketing-handoff/.claude/skills/ux-research-sale-one-time/SKILL.md

---
name: ux-research-sale-one-time
description: "Тип продажу «Разова покупка (інтернет-магазин)» (товар, квиток, цифровий товар назавжди) для майстра «Дослідження»: що вважати досягненням, сценарії, особливі перевірки й рядки матриці «має бути / не має бути». Доповнює загальний скіл ux-research-goal-purchase; використовувати, коли в дослідженні вибрано цей тип."
---

### Разова покупка (інтернет-магазин)

Тип продажу для мети «Покупка». Загальний порядок, етика й шаблон `GOAL.md` — у скілі `ux-research-goal-purchase`; тут лише те, що особливе для цього типу. Правила проєкту (`research/rules.md`) важать більше.

**Що це:** товар, квиток, цифровий товар назавжди.

**Досягнуто, коли** людина в кошику чи на оформленні й знає фінальну ціну з доставкою й податками, коли отримає і як повернути.

#### Сценарії
1. Товар → кошик → оформлення (гість).
2. Порівняння двох товарів або варіантів (розмір, колір).
3. Пошук → картка товару → кошик на телефоні.

#### Особливі перевірки
- Фінальна ціна з доставкою й податками видна до останнього кроку (головна причина покинутих кошиків — додаткові витрати, Baymard).
- Гостьове оформлення; акаунт — після покупки одним кліком.
- Наявність, строки доставки, повернення — на картці товару й біля кнопки.
- Фото й опис відповідають на типові питання (розмір, сумісність, склад).

#### Рядок матриці

| Категорія | ✅ Має бути | ❌ Не має бути |
|---|---|---|
| Разова покупка (інтернет-магазин) | Фінальна ціна рано, гостьове оформлення, Apple/Google Pay, повернення біля кнопки | Обов'язковий акаунт, сюрпризи з доставкою на останньому кроці, 15 полів |


## 📄 wonderkids-marketing-handoff/.claude/skills/ux-research-sale-seats-b2b/SKILL.md

---
name: ux-research-sale-seats-b2b
description: "Тип продажу «Місця й B2B-плани» (командні інструменти з ціною за користувача) для майстра «Дослідження»: що вважати досягненням, сценарії, особливі перевірки й рядки матриці «має бути / не має бути». Доповнює загальний скіл ux-research-goal-purchase; використовувати, коли в дослідженні вибрано цей тип."
---

### Місця й B2B-плани

Тип продажу для мети «Покупка». Загальний порядок, етика й шаблон `GOAL.md` — у скілі `ux-research-goal-purchase`; тут лише те, що особливе для цього типу. Правила проєкту (`research/rules.md`) важать більше.

**Що це:** командні інструменти з ціною за користувача.

**Досягнуто, коли** людина (менеджер) бачить ціну за місце, мінімум і умови рахунку й дійшла до оплати чи заявки.

#### Сценарії
1. Ціни → план для команди → оплата.
2. «Зв'язатися з продажами» → форма.
3. Порівняння місячної й річної оплати.

#### Особливі перевірки
- Ціна за місце й мінімум місць; місяць і рік поруч.
- Хто платить, рахунок-фактура, безпека й відповідність (SOC 2, GDPR) — для того, хто погоджує.
- Ціна видна для малих планів; «зв'язатися» — лише для великих.

#### Рядок матриці

| Категорія | ✅ Має бути | ❌ Не має бути |
|---|---|---|
| Місця й B2B-плани | Ціна за місце, рахунок-фактура, безпека для погоджувача | «Зв'яжіться з продажами» замість будь-якої ціни |


## 📄 wonderkids-marketing-handoff/.claude/skills/ux-research-sale-subscription-box/SKILL.md

---
name: ux-research-sale-subscription-box
description: "Тип продажу «Коробки й регулярна доставка» (D2C, харчування, косметика, корм) для майстра «Дослідження»: що вважати досягненням, сценарії, особливі перевірки й рядки матриці «має бути / не має бути». Доповнює загальний скіл ux-research-goal-purchase; використовувати, коли в дослідженні вибрано цей тип."
---

### Коробки й регулярна доставка

Тип продажу для мети «Покупка». Загальний порядок, етика й шаблон `GOAL.md` — у скілі `ux-research-goal-purchase`; тут лише те, що особливе для цього типу. Правила проєкту (`research/rules.md`) важать більше.

**Що це:** D2C, харчування, косметика, корм.

**Досягнуто, коли** людина знає частоту, ціну першої й наступних доставок і як пропустити чи скасувати.

#### Сценарії
1. Квіз підбору → коробка → оформлення.
2. Ціни → частота → оплата.
3. Людина шукає, як пропустити доставку.

#### Особливі перевірки
- Ціна першої коробки й наступних поруч.
- Частота, пропуск, зміна, скасування — до оплати.
- Що в коробці (приклад).

#### Рядок матриці

| Категорія | ✅ Має бути | ❌ Не має бути |
|---|---|---|
| Коробки й регулярна доставка | Пропуск і скасування онлайн, ціна наступних коробок | Знижка на першу без ціни наступних |


## 📄 wonderkids-marketing-handoff/.claude/skills/ux-research-sale-subscription-trial/SKILL.md

---
name: ux-research-sale-subscription-trial
description: "Тип продажу «Підписка з пробним періодом» (SaaS, застосунки, сервіси з N днів безкоштовно) для майстра «Дослідження»: що вважати досягненням, сценарії, особливі перевірки й рядки матриці «має бути / не має бути». Доповнює загальний скіл ux-research-goal-purchase; використовувати, коли в дослідженні вибрано цей тип."
---

### Підписка з пробним періодом

Тип продажу для мети «Покупка». Загальний порядок, етика й шаблон `GOAL.md` — у скілі `ux-research-goal-purchase`; тут лише те, що особливе для цього типу. Правила проєкту (`research/rules.md`) важать більше.

**Що це:** SaaS, застосунки, сервіси з N днів безкоштовно.

**Досягнуто, коли** людина на сторінці оплати чи старту пробного періоду й знає, скільки днів безкоштовно, чи потрібна картка, коли й скільки спишуть і як скасувати.

#### Сценарії
1. Ціни → план → старт пробного періоду.
2. Людина шукає, як скасувати (умови до кнопки).
3. Сторінка продукту → «спробувати» → форма.

#### Особливі перевірки
- Тривалість пробного періоду, потрібна картка чи ні, дата й сума першого списання — біля кнопки.
- Нагадування до списання (якщо є) й скасування онлайн в один-два кліки (FTC click-to-cancel, права споживачів ЄС).
- Що буде після пробного періоду, якщо не платити.

#### Рядок матриці

| Категорія | ✅ Має бути | ❌ Не має бути |
|---|---|---|
| Підписка з пробним періодом | «Без картки» (якщо так), дата списання, «скасування будь-коли» біля кнопки | Умови автосписання лише в підвалі, скасування телефоном |


## 📄 wonderkids-marketing-handoff/.claude/skills/ux-research-sale-tiers-ads/SKILL.md

---
name: ux-research-sale-tiers-ads
description: "Тип продажу «Рівні з рекламою й без (стрімінг)» (відео, музика, ігри з дешевшим рівнем з рекламою) для майстра «Дослідження»: що вважати досягненням, сценарії, особливі перевірки й рядки матриці «має бути / не має бути». Доповнює загальний скіл ux-research-goal-purchase; використовувати, коли в дослідженні вибрано цей тип."
---

### Рівні з рекламою й без (стрімінг)

Тип продажу для мети «Покупка». Загальний порядок, етика й шаблон `GOAL.md` — у скілі `ux-research-goal-purchase`; тут лише те, що особливе для цього типу. Правила проєкту (`research/rules.md`) важать більше.

**Що це:** відео, музика, ігри з дешевшим рівнем з рекламою.

**Досягнуто, коли** людина порівняла рівні й дійшла до оплати вибраного.

#### Сценарії
1. Головна → плани → вибір рівня.
2. Каталог → «дивитися» → вимога підписки.
3. Сімейний план: профілі, кількість екранів.

#### Особливі перевірки
- Таблиця рівнів: реклама, якість, кількість екранів, профілі, завантаження.
- Каталог або приклади видно до вимоги оплатити.
- Ціни в одній валюті й одному періоді.

#### Рядок матриці

| Категорія | ✅ Має бути | ❌ Не має бути |
|---|---|---|
| Рівні з рекламою й без (стрімінг) | Порівняння рівнів, сімейний план, пробний період, каталог до оплати | Змішані періоди й валюти, приховане підвищення ціни |


## 📄 wonderkids-marketing-handoff/.claude/skills/ux-research-sale-usage/SKILL.md

---
name: ux-research-sale-usage
description: "Тип продажу «Оплата за використання (кредити, API)» (кредити, токени, хвилини, генерації, хмара) для майстра «Дослідження»: що вважати досягненням, сценарії, особливі перевірки й рядки матриці «має бути / не має бути». Доповнює загальний скіл ux-research-goal-purchase; використовувати, коли в дослідженні вибрано цей тип."
---

### Оплата за використання (кредити, API)

Тип продажу для мети «Покупка». Загальний порядок, етика й шаблон `GOAL.md` — у скілі `ux-research-goal-purchase`; тут лише те, що особливе для цього типу. Правила проєкту (`research/rules.md`) важать більше.

**Що це:** кредити, токени, хвилини, генерації, хмара.

**Досягнуто, коли** людина розуміє одиницю ціни, бачить приклад рахунку й ліміти й дійшла до поповнення чи плану.

#### Сценарії
1. Ціни → калькулятор → поповнення.
2. Документація → ціна запиту.
3. Безкоштовні кредити → що далі.

#### Особливі перевірки
- Одиниця ціни й приклад типового рахунку («100 генерацій ≈ 5 $»).
- Ліміти витрат і що станеться при перевищенні.
- Безкоштовні кредити й строк їхньої дії.

#### Рядок матриці

| Категорія | ✅ Має бути | ❌ Не має бути |
|---|---|---|
| Оплата за використання (кредити, API) | Калькулятор, приклад рахунку, ліміт витрат | Ціна лише в незрозумілих одиницях, рахунок-сюрприз |


## 📄 wonderkids-marketing-handoff/.claude/skills/ux-research-signup-account-free/SKILL.md

---
name: ux-research-signup-account-free
description: "Тип реєстрації «Акаунт для безкоштовного продукту» (інструменти, ігри, соцмережі) для майстра «Дослідження»: що вважати досягненням, сценарії, особливі перевірки й рядки матриці «має бути / не має бути». Доповнює загальний скіл ux-research-goal-registration; використовувати, коли в дослідженні вибрано цей тип."
---

### Акаунт для безкоштовного продукту

Тип реєстрації для мети «Реєстрація». Загальний порядок, етика й шаблон `GOAL.md` — у скілі `ux-research-goal-registration`; тут лише те, що особливе для цього типу. Правила проєкту (`research/rules.md`) важать більше.

**Що це:** інструменти, ігри, соцмережі.

**Досягнуто, коли** людина відкрила й зрозуміла форму створення акаунта.

#### Сценарії
1. Лендинг → «почати» → форма.
2. Сторінка продукту з пошуку → форма.
3. Вхід замість реєстрації: чи легко перейти.

#### Особливі перевірки
- Продукт у дії видно до форми.
- Соцвхід або одне поле email.
- Що буде одразу після реєстрації.

#### Рядок матриці

| Категорія | ✅ Має бути | ❌ Не має бути |
|---|---|---|
| Акаунт для безкоштовного продукту | Цінність до форми, соцвхід, мінімум полів | 8 полів, пароль з правилами на першому кроці |


## 📄 wonderkids-marketing-handoff/.claude/skills/ux-research-signup-b2b-demo/SKILL.md

---
name: ux-research-signup-b2b-demo
description: "Тип реєстрації «Заявка на демо чи дзвінок (B2B)» (дорогі B2B-продукти) для майстра «Дослідження»: що вважати досягненням, сценарії, особливі перевірки й рядки матриці «має бути / не має бути». Доповнює загальний скіл ux-research-goal-registration; використовувати, коли в дослідженні вибрано цей тип."
---

### Заявка на демо чи дзвінок (B2B)

Тип реєстрації для мети «Реєстрація». Загальний порядок, етика й шаблон `GOAL.md` — у скілі `ux-research-goal-registration`; тут лише те, що особливе для цього типу. Правила проєкту (`research/rules.md`) важать більше.

**Що це:** дорогі B2B-продукти.

**Досягнуто, коли** людина бачить коротку форму й знає, що буде далі.

#### Сценарії
1. Лендинг → «замовити демо» → форма.
2. Ціни → «зв'язатися».
3. Календар вільних слотів.

#### Особливі перевірки
- 3–5 полів; хто зв'яжеться й коли.
- Можна вибрати час у календарі.
- Альтернатива без дзвінка (відео, пісочниця).

#### Рядок матриці

| Категорія | ✅ Має бути | ❌ Не має бути |
|---|---|---|
| Заявка на демо чи дзвінок (B2B) | Коротка форма, що буде далі, календар | 12 полів, «бюджет» на першому кроці |


## 📄 wonderkids-marketing-handoff/.claude/skills/ux-research-signup-community/SKILL.md

---
name: ux-research-signup-community
description: "Тип реєстрації «Спільнота й маркетплейс-профіль» (форуми, клуби, продавці, майстри) для майстра «Дослідження»: що вважати досягненням, сценарії, особливі перевірки й рядки матриці «має бути / не має бути». Доповнює загальний скіл ux-research-goal-registration; використовувати, коли в дослідженні вибрано цей тип."
---

### Спільнота й маркетплейс-профіль

Тип реєстрації для мети «Реєстрація». Загальний порядок, етика й шаблон `GOAL.md` — у скілі `ux-research-goal-registration`; тут лише те, що особливе для цього типу. Правила проєкту (`research/rules.md`) важать більше.

**Що це:** форуми, клуби, продавці, майстри.

**Досягнуто, коли** людина розуміє правила, що бачать інші і що треба для перевірки.

#### Сценарії
1. Головна → «приєднатися».
2. Профіль продавця чи майстра → вимоги.
3. Публічність даних.

#### Особливі перевірки
- Що публічне, що ні.
- Скільки триває перевірка і які документи.

#### Рядок матриці

| Категорія | ✅ Має бути | ❌ Не має бути |
|---|---|---|
| Спільнота й маркетплейс-профіль | Правила й публічність зрозумілі заздалегідь | Документи раніше, ніж людина зрозуміла умови |


## 📄 wonderkids-marketing-handoff/.claude/skills/ux-research-signup-family-account/SKILL.md

---
name: ux-research-signup-family-account
description: "Тип реєстрації «Сімейний акаунт (батьки за дитину)» (дитячі ігри, навчання, сімейні сервіси) для майстра «Дослідження»: що вважати досягненням, сценарії, особливі перевірки й рядки матриці «має бути / не має бути». Доповнює загальний скіл ux-research-goal-registration; використовувати, коли в дослідженні вибрано цей тип."
---

### Сімейний акаунт (батьки за дитину)

Тип реєстрації для мети «Реєстрація». Загальний порядок, етика й шаблон `GOAL.md` — у скілі `ux-research-goal-registration`; тут лише те, що особливе для цього типу. Правила проєкту (`research/rules.md`) важать більше.

**Що це:** дитячі ігри, навчання, сімейні сервіси.

**Досягнуто, коли** дорослий бачить форму для себе, а не для дитини, і знає, що буде з даними дитини.

#### Сценарії
1. Лендинг для батьків → створення акаунта.
2. Дитина натискає «грати» → як кличуть дорослого.
3. Реєстрація → профіль дитини.

#### Особливі перевірки
- Офер у два шари: дитині — що цікаво, батькам — що корисно й безпечно.
- Реєструється дорослий; від дитини — лише ім'я чи нікнейм.
- Дружній батьківський шлюз; «без реклами», «безпечно для дітей»; COPPA / GDPR-K.

#### Рядок матриці

| Категорія | ✅ Має бути | ❌ Не має бути |
|---|---|---|
| Сімейний акаунт (батьки за дитину) | Дорослий реєструється сам, мінімум даних дитини, дружній шлюз | Email чи дані від дитини, соцвхід у зоні дитини, тиск на дитину |


## 📄 wonderkids-marketing-handoff/.claude/skills/ux-research-signup-guest-checkout/SKILL.md

---
name: ux-research-signup-guest-checkout
description: "Тип реєстрації «Акаунт при покупці (інтернет-магазин)» (e-commerce, квитки) для майстра «Дослідження»: що вважати досягненням, сценарії, особливі перевірки й рядки матриці «має бути / не має бути». Доповнює загальний скіл ux-research-goal-registration; використовувати, коли в дослідженні вибрано цей тип."
---

### Акаунт при покупці (інтернет-магазин)

Тип реєстрації для мети «Реєстрація». Загальний порядок, етика й шаблон `GOAL.md` — у скілі `ux-research-goal-registration`; тут лише те, що особливе для цього типу. Правила проєкту (`research/rules.md`) важать більше.

**Що це:** e-commerce, квитки.

**Досягнуто, коли** людина розуміє, чи можна купити як гість, і навіщо акаунт.

#### Сценарії
1. Кошик → оформлення як гість.
2. «Створити акаунт» після покупки.
3. Вхід для повторного покупця.

#### Особливі перевірки
- Гостьове оформлення видно першим.
- Акаунт пропонують після покупки одним кліком з поясненням вигоди.

#### Рядок матриці

| Категорія | ✅ Має бути | ❌ Не має бути |
|---|---|---|
| Акаунт при покупці (інтернет-магазин) | Гостьове оформлення, акаунт після покупки | Обов'язкова реєстрація до кошика (~19–26 % кидають, Baymard) |


## 📄 wonderkids-marketing-handoff/.claude/skills/ux-research-signup-newsletter-lead/SKILL.md

---
name: ux-research-signup-newsletter-lead
description: "Тип реєстрації «Розсилка або лід-магніт» (медіа, блоги, B2B-контент) для майстра «Дослідження»: що вважати досягненням, сценарії, особливі перевірки й рядки матриці «має бути / не має бути». Доповнює загальний скіл ux-research-goal-registration; використовувати, коли в дослідженні вибрано цей тип."
---

### Розсилка або лід-магніт

Тип реєстрації для мети «Реєстрація». Загальний порядок, етика й шаблон `GOAL.md` — у скілі `ux-research-goal-registration`; тут лише те, що особливе для цього типу. Правила проєкту (`research/rules.md`) важать більше.

**Що це:** медіа, блоги, B2B-контент.

**Досягнуто, коли** людина бачить форму email і знає, що й як часто отримає.

#### Сценарії
1. Стаття → форма підписки.
2. Лід-магніт (гайд) → форма.
3. Спливне вікно: коли й як з'являється.

#### Особливі перевірки
- Що й як часто надішлють, приклад листа.
- Відписка в один клік; одне поле email.

#### Рядок матриці

| Категорія | ✅ Має бути | ❌ Не має бути |
|---|---|---|
| Розсилка або лід-магніт | Приклад листа, частота, одне поле | Спливне вікно через 2 секунди, присоромлення «Ні, я не хочу вчитися» |


## 📄 wonderkids-marketing-handoff/.claude/skills/ux-research-signup-trial/SKILL.md

---
name: ux-research-signup-trial
description: "Тип реєстрації «Пробний період (з карткою чи без)» (SaaS, стрімінг, застосунки) для майстра «Дослідження»: що вважати досягненням, сценарії, особливі перевірки й рядки матриці «має бути / не має бути». Доповнює загальний скіл ux-research-goal-registration; використовувати, коли в дослідженні вибрано цей тип."
---

### Пробний період (з карткою чи без)

Тип реєстрації для мети «Реєстрація». Загальний порядок, етика й шаблон `GOAL.md` — у скілі `ux-research-goal-registration`; тут лише те, що особливе для цього типу. Правила проєкту (`research/rules.md`) важать більше.

**Що це:** SaaS, стрімінг, застосунки.

**Досягнуто, коли** людина бачить форму пробного періоду й знає, чи потрібна картка і що буде після.

#### Сценарії
1. Ціни → «спробувати» → форма.
2. Лендинг → пробний період.
3. Умови після пробного періоду.

#### Особливі перевірки
- «Без картки» — якщо так, великим.
- Ціна після пробного періоду поруч з формою.
- Як скасувати до списання.

#### Рядок матриці

| Категорія | ✅ Має бути | ❌ Не має бути |
|---|---|---|
| Пробний період (з карткою чи без) | Без картки (якщо так), ціна після, скасування | Картка без пояснення, реєстрація до показу продукту |


## 📄 wonderkids-marketing-handoff/.claude/skills/ux-research-site-map/SKILL.md

---
name: ux-research-site-map
description: "Технічна карта сайту для AI-тестувальника: які сторінки є, що на кожній клікабельне, що відбувається після кожної дії, які дії безпечні, а які заборонені (оплата, відправка, видалення), як знайти елемент (роль + текст), і як покрити всі сценарії й стани. Використовувати, коли треба скласти чи оновити карту кліків (`capture.mjs --map`), спланувати покриття сценаріїв, зрозуміти, на що натиснути в потоці дослідження, або коли крок потоку не знаходить елемента."
---

### Карта кліків і покриття сценаріїв

Ти — уважний технічний тестувальник. Твоя карта потрібна персоні (`ux-research-persona-walk`), щоб вона натискала правильні речі, і аналізу (`ux-research-analysis`), щоб знати, що на сторінці взагалі є.

Як карту **скласти** (перевірити, чи є; з sitemap.xml чи AI) — скіл [`ux-research-map-builder`](../ux-research-map-builder/SKILL.md). Чи модуль знімків правильно розпізнає клікабельне — перевіряє скіл [`ux-research-workflow`](../ux-research-workflow/SKILL.md) (CHECK.md).

#### Як знімається карта

```bash
node smm-webportal/tools/ux-research/capture.mjs --map /,/uk/,/pl/,/pricing/,/games/ --out runs/<id> --devices mobile,desktop
```

Результат: `map/<пристрій>.json` (усі видимі клікабельні елементи: тег, роль, текст, адреса, секція, екран, розмір, «мало» < 44 px, контраст, ⚠ ризик) і `map/<пристрій>.md` (таблиця). Елементи шукаються за: `a[href]`, `button`, `input`, `select`, `textarea`, `summary`, `[role=button|link|tab|checkbox|switch]`, `[onclick]`, `[tabindex]`.

#### Карта проєкту

Постійна карта — `projects/<проєкт>/research/site-map.md`. Оновлюй її, коли сторінка змінилась (після правок сайту) чи коли знайшов новий стан. На кожну сторінку в ній:

1. **Адреса й мови** (`/`, `/uk/`, `/pl/`; що відкривається за мовою чи країною).
2. **Звідки сюди приходять** (реклама, пошук, посилання з іншої сторінки).
3. **Що клікабельне** — групами: шапка, головна дія, вторинні дії, навігація по сторінці, підвал, вікна (cookie, меню).
4. **Що стається після кліку**: перехід (куди), відкриття вікна / розгортання, дія на сервері.
5. **Клас безпеки** (нижче).
6. **Стани**, які треба побачити: перший візит (банер cookie), повторний, гість / увійшов, мобільне меню відкрите, помилка форми, порожній стан.

#### Класи безпеки

| Клас | Що | Чи натискає AI |
|---|---|---|
| **Перегляд** | посилання, якорі, вкладки, розгортання, меню, перемикач мови, «Детальніше», FAQ | так, вільно |
| **Згода** | банер cookie | так: «Відхилити» (не даємо згоди за власника); перший кадр — до натискання |
| **Вхід** | «Увійти», Auth0 | лише відкрити й зняти сторінку входу; увійти — тільки збереженим станом (`--storage`) |
| **Форма** | email, контакт, промокод | заповнити тестовими даними можна; **надіслати — ні**, без окремого дозволу власника. Дозвіл — `project.json` → `research.real`: тоді в сценарії з `"real": true` реєстрація справжня (`{{email}}` @yopmail.com, `{{password}}`, кнопка з `"risky": true`, лист — крок `mail`) |
| **Гроші** | «Оплатити», вибір плану з переходом у Stripe, «Купити» | ні (модуль блокує Stripe); лише кадр сторінки до кнопки. З дозволом `research.real` і `"real": true` — крок `card` (тестова картка Stripe 4242…) і кнопка оплати з `"risky": true`; на живому Stripe картку відхилять — це кінець сценарію |
| **Незворотне** | видалити, скасувати підписку, надіслати лист | ніколи |

Модуль сам відмовляє кліку з текстом на зразок «оплат/pay/zapłać/видал/delete/надіс/send/підпис…» без `"risky": true` і глушить запис на сайт (не-GET запити), аналітику (GA4, Meta Pixel) та сторінки оплати. `"risky": true` ставить лише власник.

#### Як знайти елемент (від надійного до крихкого)

1. `role` + `name` — як бачить людина й скрінрідер: `{ "role": "link", "name": "Ціни" }`, `{ "role": "button", "name": "Почати безкоштовно" }`.
2. `label` / `placeholder` — для полів.
3. `text` — видимий текст (`"exact": true`, якщо збігів кілька).
4. `selector` — лише якщо нічого іншого немає (`#consent button:has-text("Відхилити")`). У карті познач, чому.

Елемент без тексту й `aria-label` (іконка-посилання) — **знахідка доступності**: персона й скрінрідер не знають, що це. Внеси в карту й передай аналізу.

#### Покриття сценаріїв

Для кожної важливої сторінки мінімум:

| Сценарій | Пристрої |
|---|---|
| Перший візит: перший екран до будь-якої дії | mobile, mobile-small, desktop |
| Прогорнути всю сторінку | mobile, desktop |
| Головна дія → наступна сторінка (до межі «Вхід/Гроші») | mobile, desktop |
| Кожна вторинна дія першого екрана | mobile |
| Мобільне меню й перемикач мови | mobile |
| Та сама сторінка іншою мовою (uk/en/pl) | mobile |
| Гра / дитячий екран | mobile, landscape, tablet |

Таблиця покриття проєкту — у кінці `site-map.md`: сценарій → потік → дата останнього знімка. Сценарій без потоку — прогалина: склади потік.

#### Коли крок не спрацював

- `strict mode violation` / кілька збігів → додай `exact` або уточни роль.
- `timeout` → елемент поза екраном чи в закритому меню: спершу відкрий меню / прогорни (`scroll {to}`).
- Елемент є в карті desktop, але не mobile → він схований у меню на телефоні: так і запиши в карту.


## 📄 wonderkids-marketing-handoff/.claude/skills/ux-research-workflow/SKILL.md

---
name: ux-research-workflow
description: "Перевірка модуля знімків і user workflow дослідження UX: на кадрах кожної дії сценарію виділено все, що модуль розпізнав як клікабельне, і елемент, який він натиснув; скіл перевіряє, чи розпізнано правильно й чи дія привела туди, куди очікувала персона, і для кожного сценарію пише картку (для чого, що покриває, проблеми, добрі рішення), аналітичний і технічний звіт на весь сценарій і на кожен крок окремо — плюс CHECK.md про сам модуль. Використовувати на кроці «User workflow» майстра «Дослідження», або коли треба «показати, що за чим натискалось», «перевірити, чи скріншотер правильно знаходить кнопки», «звіт по сценарію»."
---

### User workflow і перевірка модуля знімків

Крок «User workflow» спершу проходить сценарії: AI як персона веде браузер кадр за кадром (`walk.mjs`, скіл `ux-research-persona-walk`), і на кожну дію є кадр **до** (зі списком усього клікабельного на екрані й елементом, який вона натиснула) і кадр **після**; що персона думала на кожному кадрі — у `walks/<сценарій>-<пристрій>.md`. Інструмент `workflow.mjs` малює з них картинку кроку й пише `workflow/workflow.json`. Твоя робота — **прочитати це як тестувальник і як продавець**.

#### Що на вході

| Файл | Що там |
|---|---|
| `workflow/workflow.json` | процеси (потік × пристрій) → кроки: `action` («Натиснути «Ціни»»), `note` (думка персони), `expect` (що вона очікує), `ok`/`error`, `urlBefore` → `urlAfter`, `identified` (скільки клікабельного розпізнано на кадрі), `target` (рамка натиснутого), `checks` (факти: елемент не знайдено, не серед розпізнаних, ціль < 44 px, адреса не змінилась, перехід на інший сайт) |
| `workflow-previews/<пристрій>/<потік>/NN.jpg` | картинка кроку: ліворуч «до» — блакитний пунктир = розпізнане клікабельне (з номерами), жовта рамка = натиснуте (червона — не вдалося), підпис дії; праворуч «після»; знизу результат |
| `flows/<потік>.json` | сам сценарій: що мало статися на кожному кроці |
| `journal.jsonl`, `manifest.json` | хід проходу, помилки консолі |
| `persona.md`, `run.json` | хто йде й до якої мети продавця |

Відкривай лише `workflow-previews/` (≤ 1000 px). Бюджет — до 30 картинок; спершу кроки з `checks` рівня `bad`/`warn` і кроки, де `urlAfter` несподіваний.

#### Що перевірити на кожному кроці

1. **Розпізнання.** Чи всі видимі кнопки й посилання на кадрі «до» мають блакитну рамку? Пропущене (картка-посилання, іконка без тексту, елемент на `div` з обробником) — знахідка для CHECK.md і для доступності (людина з екранним читачем теж його не знайде). Зайве (декор у рамці) — теж.
2. **Ціль.** Чи жовта рамка стоїть на тому, що мав на увазі сценарій (`flows/…` → `name`/`text`), а не на сусідньому елементі з тим самим текстом?
3. **Результат.** Чи кадр «після» відповідає `expect`? Розбіжність — головна знахідка: «кнопка "Грати в цю гру" відкрила вхід із паролем, а персона чекала гру» — це і UX, і технічна проблема.
4. **Тертя.** Скільки кроків і рішень до мети; де персона мусить читати, шукати, повертатися; малі цілі; перехід на інший сайт (інший вигляд — менше довіри).

#### Звіти (на кожен процес = потік)

Власник дивиться звіти згори вниз: спершу **картка сценарію** (для чого він, що покриває, проблеми й добрі рішення), потім **кожен крок окремо** з двома звітами. Тому на кожен потік — чотири види файлів.

##### 1. `workflow/<потік>/summary.json` — картка сценарію

```json
{
  "title": "З реклами до реєстрації",
  "purpose": "Для чого цей сценарій: що перевіряємо одним реченням",
  "covers": ["головна /uk/", "кнопка «Почати безкоштовно»", "екран входу Auth0"],
  "persona": "olena-ua-ad",
  "reached": "yes | no | partly",
  "reachedNote": "Дійшла до входу, а не до реєстрації (крок 2)",
  "score": 2,
  "problems": [{ "step": 2, "level": "P0 | P1 | P2", "text": "Кнопка «Почати безкоштовно» веде на вхід із паролем, а не на реєстрацію" }],
  "good": [{ "step": 1, "text": "Перший екран одразу каже, для якого віку й якими мовами" }],
  "steps": [{ "n": 1, "verdict": "ok | doubt | fail", "short": "Одним рядком, що сталося й що це означає" }]
}
```

- `score` — зручність шляху до мети від 1 до 5.
- `steps[]` — по одному рядку на кожен крок `workflow.json`, номери ті самі.
- Пиши валідний JSON: портал читає його як є.

##### 2. `workflow/<потік>/steps/NN-analytic.md` і `NN-technical.md` — кожен крок

`NN` — номер кроку з двома цифрами (`01`, `02`…). Обидва файли короткі (5–20 рядків).

`NN-analytic.md` — для власника:
```markdown
# Крок N. <дія>
**Що бачить персона:** … · **Що думає:** «…» · **Очікує:** … · **Отримала:** …
**Оцінка:** ✓ легко / ⚠ сумнів / ✕ вихід
## Чому так (з доказом)
- … (кадр ![підпис](workflow-previews/<пристрій>/<потік>/NN.jpg); дослідження з science.md)
## Що змінити
- … (тексти «Було → Стало» мовою сайту, якщо стосується)
```

`NN-technical.md` — для розробника:
```markdown
# Крок N. <дія> — технічно
| Елемент | Знайдено як | Ціль дотику | Адреса до → після | Перевірки |
## Що не так
- … (або «Технічних проблем немає»)
## Як відтворити / перевірити
- пристрій, адреса, дія; що має статися після правки
```

##### 3. `workflow/<потік>/ANALYTIC.md` — увесь сценарій для власника

```markdown
# <назва сценарію> — аналітичний звіт
**Для чого:** … · **Мета продавця:** … · **Персона:** … · **Дійшла до мети:** так / ні / частково (крок N)
## Що покриває
## Шлях
| # | Дія | Що побачила | Думка | Оцінка |   ← ✓ легко / ⚠ сумнів / ✕ вихід
## Проблеми (від найважливішої)
- Крок N: … (доказ: ![підпис](workflow-previews/<пристрій>/<потік>/NN.jpg)), чому (science.md), що змінити
## Добрі рішення (зберегти)
## Зручність для мети: N/5 — кроків до мети X, рішень Y; найбільший виграш — …
```

##### 4. `workflow/<потік>/TECHNICAL.md` — увесь сценарій для розробника

```markdown
# <назва сценарію> — технічний звіт
| # | Дія | Елемент (роль/текст/селектор) | Очікувалось | Сталося (urlBefore → urlAfter) | Пристрій | Пріоритет |
## Проблеми
### T1. <коротко>
- Як відтворити: адреса, пристрій, кроки
- Очікувалось / сталося; помилки консолі
- Де шукати (якщо видно: переадресація, параметр, що загубився)
- Як перевірити після правки: той самий сценарій, крок N має привести на …
```

`workflow/CHECK.md` — необов’язково, коли модуль поводився дивно: **перевірка модуля знімків** (один на запуск): скільки кроків, скільки елементів розпізнано, що пропущено чи розпізнано зайве (з номером кадру), чи траплялось, що натиснуто не те; що змінити в `capture.mjs` (селектор пошуку клікабельного, очікування переходу), або в сценаріях (локатор). Це скіл-тест для скіла скріншотів: висновок «модулю можна довіряти на цьому сайті» чи «ні, бо …».

#### Правила

- Факти — з `workflow.json` і кадрів; висновки — з `science.md` (скіл `ux-research-analysis`). Не вигадуй, що було на кадрі, якого не відкривав.
- `checks` рівня `info` — не знахідка самі собою (адреса не змінилась, бо розгорнувся блок, — нормально); дивись кадр.
- Помилка кроку через наш сценарій (неточний локатор) — це CHECK.md, а не проблема сайту. Проблема сайту — коли людина, дивлячись на екран, зробила б те саме й отримала те саме.
- Пиши лише у `workflow/`.

