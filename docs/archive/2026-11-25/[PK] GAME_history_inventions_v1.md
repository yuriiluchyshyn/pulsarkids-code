<!-- game-task-pack v1 -->
# Видатні Винаходи Світу

- місце: rewrite (повна заміна вмісту наявної гри `history:inventions`, id, gameId і прогрес дітей зберігаються)
- галактика: history
- гра: inventions
- gameId: history_inventions, вік: 6–10, зірочки: 1–3
- країна / локація: світовий пул (`all`) + пріоритет рідних винаходів обраної в акаунті країни дитини (`levelOverrides[country]` для `ua`, `pl`, `us`, `ca`)
- опис (blurb) uk: Дізнайся, хто й що винайшов для світу, складай пазли механізмів і розставляй їх у часі!
- опис (blurb) en: Discover who invented what for the world, build machine puzzles, and place them in time!
- опис (blurb) pl: Dowiedz się, kto i co wynalazł dla świata, układaj puzzle wynalazków i porządkuj je w czasie!
- progression: path, рівнів (steps): 250 (200 навчальних + 50 контрольних рівнів закріплення на кроках 5, 10, 15, …, 250 з окремою іконкою на шляху), tasksPerLevel: 10 (звичайний рівень: 5 нових + 5 повторення; кожен 5-й рівень: 0 нових + 10 випадкових повторень з усіх попередніх неконтрольних рівнів), вікно повторення: 5 (контрольні рівні — випадково з усіх попередніх неконтрольних)
- механіка: UI_GRID_CHOICE, UI_DRAG_MATCH, UI_CHRONO_SEQUENCE, UI_SORTER_BINS, UI_TILE_PUZZLE, UI_MYSTERY_CASE, hasText: true
- hintAnswersLeft: 4
- мови: uk, en, pl (основна — uk)
- зображення: так — фото та історичні зображення винаходів і приладів (source: commons, 224×224 WebP, резервний emoji, cue: true)
- підказки: драбина з 3 сходинок (1 — як працює винахід або перший предмет-доказ; 2 — ключова деталь чи стрілка пазла; 3 — зменшення кількості варіантів відповідей на дошці до 4, силует пазла або підсвічування першого місця на часовій лінії)
- факти: ні

## Вступи (intro / introFor)
- **intro (uk):** «Кожна річ навколо нас колись була сміливою ідеєю! Відкривай історію великих винаходів світу — складай фігурні пазли механізмів, розгадуй валізи винахідників, сортуй епохи та розставляй відкриття на часовій лінії.»
- **intro (en):** "Everything around us was once a bold idea! Explore the history of great world inventions—assemble jigsaw machine puzzles, crack inventors' mystery cases, sort eras, and arrange discoveries on the timeline."
- **intro (pl):** „Każda rzecz wokół nas była kiedyś śmiałym pomysłem! Odkryj historię wielkich wynalazków świata — układaj puzzle urządzeń, otwieraj walizki wynalazców, sortuj epoki i układaj odkrycia na osi czasu.”

## Категорії
- `ancient_mechanics` — Давні винаходи, прості механізми, папір, компас і книгодрукування
- `energy_transport` — Парові машини, електрика, автомобілі, літаки та транспорт
- `communication_media` — Телеграф, телефон, радіо, фотографія, кіно та телебачення
- `medicine_science_it` — Оптичні прилади, медичні відкриття, електроніка та інтернет

## Механізм повторення, контрольних рівнів та персоналізації за країною (250 рівнів)
- **Звичайні рівні (`step % 5 !== 0`):** містять **10 завдань: 5 нових (`role: "new"`) + 5 на повторення (`role: "recall"`)** із попередніх неконтрольних рівнів (по одному з кожного з попередніх 5 навчальних кроків), чергуючи нове й повторення.
- **Контрольні рівні закріплення (`step % 5 === 0`: рівні 5, 10, 15, 20, 25, …, 250):** позначаються на карті шляху окремою іконкою закріплення (`PathMap`) і містять **0 нових + 10 випадково вибраних завдань на повторення з усіх попередніх рівнів, які не є контрольними** (`prevStep < step && prevStep % 5 !== 0`, без повторів `task.key` у межах рівня).
- У пулі зібрані всі світові винаходи разом; для країни дитячого акаунта (`TaskConfig.country` — з IP-геолокації батьків або перевизначена батьками в кабінеті) винаходи цієї країни отримують пріоритет ранньої появи через `levelOverrides`.
- У кожному рівні поєднуються **6 інтерактивних механік**: `UI_GRID_CHOICE`, `UI_TILE_PUZZLE` (фігурні пазли `2×2`, `3×2`, `3×3`, режими `tray` та `board_shuffle`, `showOutlines`), `UI_MYSTERY_CASE`, `UI_DRAG_MATCH`, `UI_SORTER_BINS`, `UI_CHRONO_SEQUENCE`.
- На 3-й сходинці підказки в `UI_GRID_CHOICE` та `UI_MYSTERY_CASE` залишається **4 варіанти відповідей** (`hintAnswersLeft: 4`).

## План 250 рівнів (5 ступенів складності; кожен 5-й рівень — контрольний `0 нових + 10 випадкових повторень`)

### Ступінь 1. Базові та повсякденні винаходи людства (Рівні 1–50, контрольні: 5, 10, 15, …, 50)
*Винаходи світу (+ ранній пріоритет рідних винаходів обраної країни дитини). Фігурні пазли `2×2` (`mode: "tray"`, `showOutlines: true`), детективні валізи винахідників та хронологічні трійки.*
- **Рівні 1–12 (контрольні 5, 10):** Колесо, компас, папір, друкарський верстат (Йоганн Гутенберг), телескоп (Галілео Галілей), паровоз (Джордж Стефенсон), телефон (Александер Белл), електрична лампочка (Томас Едісон), літак (брати Райт), інтернет (+ ранній старт через `levelOverrides`: для `ua` — гелікоптер Сікорського, літак «Мрія»; для `pl` — гасова лампа Лукасевича, вітаміни Функа; для `us` — телефон Белла, лампочка Едісона).
- **Рівні 13–25 (контрольні 15, 20, 25):** Мікроскоп, термометр, громовідвід (Бенджамін Франклін), повітряна куля (брати Монгольф’є), фотоапарат, велосипед, автомобіль (Карл Бенц), радіо (Гульєльмо Марконі / Нікола Тесла), рентгенівський апарат, холодильник.
- **Рівні 26–37 (контрольні 30, 35):** Порох, механічний годинник, окуляри, парашут, швейна машинка, динаміт (Альфред Нобель), фонограф, кінематограф (брати Люм’єр), підводний човен, супутник Землі.
- **Рівні 38–50 (контрольні 40, 45, 50):** Вітрильник, водяний млин, барометр, парова машина (Джеймс Ватт), батарейка (Алессандро Вольта), телеграф (Семюел Морзе), метрополітен, трактор, пральна машина, смартфон.

### Ступінь 2. Винахідники та їхні великі відкриття (Рівні 51–100, контрольні: 55, 60, 65, …, 100)
*Поєднання винахідника й приладу, пазли `3×2` (`showOutlines: true`), сортування за середовищем і епохою (`UI_SORTER_BINS`), 4-елементні часові лінії.*
- **Рівні 51–62 (контрольні 55, 60):** Винаходи Стародавнього світу та Середньовіччя (писемність, гончарний круг, плуг, арка, акведук, папірус, пергамент, вітряк, астролябія, друкарський рухомий шрифт).
- **Рівні 63–75 (контрольні 65, 70, 75):** Винаходи промислової революції (прялка «Дженні», ткацький верстат, пароплав Роберта Фултона, бессемерівська сталь, портландцемент, асфальт, гумова шина Джона Данлопа, залізничний семафор, ліфт Еліші Отіса, ескалатор).
- **Рівні 76–87 (контрольні 80, 85):** Оптичні та вимірювальні прилади (лупа, підзорна труба, телескоп-рефлектор Ньютона, спектроскоп, секстант, хронометр Джона Гаррісона, барометр Торрічеллі, маятниковий годинник Гюйгенса, лінзи Френеля, лазер).
- **Рівні 88–100 (контрольні 90, 95, 100):** Електротехніка та енергетика XIX–XX століть (електродвигун Майкла Фарадея, динамо-машина, трансформатор, змінний струм Ніколи Тесли, лампочка розжарювання, сонячна батарея, вітрогенератор, люмінесцентна лампа, світлодіод, літій-іонний акумулятор).

### Ступінь 3. Тематичне поглиблення за галузями техніки (Рівні 101–150, контрольні: 105, 110, 115, …, 150)
*Складніші дистрактори з однієї галузі, пазли `3×2` без внутрішніх контурів (`showOutlines: false`) та хронологія розвитку однієї технології.*
- **Рівні 101–112 (контрольні 105, 110):** Еволюція засобів зв’язку та запису інформації (поштовий голуб, оптичний телеграф, азбука Морзе, телефон, грамофон, магнітофон, радіомовлення, кольорове телебачення, факс, Wi-Fi та Bluetooth).
- **Рівні 113–125 (контрольні 115, 120, 125):** Великі винаходи в медицині та біології (стетоскоп Рене Лаеннека, вакцинація Едварда Дженнера, наркоз, антисептика, термометр медичний, пеніцилін Олександра Флемінга, електрокардіограф, апарат УЗД, томограф МРТ, штучний кардіостимулятор).
- **Рівні 126–137 (контрольні 130, 135):** Еволюція транспорту та авіації (дирижабль, планер Отто Лілієнталя, біплан братів Райт, моноплан, гелікоптер, реактивний двигун, надзвуковий літак, швидкісний поїзд сінкансен, електромобіль, марсохід).
- **Рівні 138–150 (контрольні 140, 145, 150):** Побутові та повсякденні винаходи (сірники, консервна банка, застібка-блискавка, липучка велкро, кулькова ручка Ласло Біро, скотч, мікрохвильова піч, пилосос, посудомийна машина, 3D-принтер).

### Ступінь 4. Інформатика, космонавтика та точні технології (Рівні 151–200, контрольні: 155, 160, 165, …, 200)
*Поглиблене знайомство з обчислювальною технікою, матеріалами та науковими приладами; фігурні пазли `3×3` (`mode: "board_shuffle"`, `showOutlines: false`) та 5-елементні часові лінії.*
- **Рівні 151–162 (контрольні 155, 160):** Від абака до суперкомп’ютера (абак, рахівниця, паскаліна, арифмометр Лейбніца, аналітична машина Беббіджа, перфокарти, транзистор, мікропроцесор, персональний комп’ютер, комп’ютерна миша Дугласа Енгельбарта).
- **Рівні 163–175 (контрольні 165, 170, 175):** Космічні технології та астрономічні інструменти (багатоступенева ракета, штучний супутник, скафандр, місяцехід, орбітальна станція, космічний шатл, телескоп «Габбл», супутникова навігація GPS, міжпланетний зонд «Вояджер», багаторазовий ступінь ракети).
- **Рівні 176–187 (контрольні 180, 185):** Нові матеріали та хімічні винаходи (фарфор, скло видувне, вулканізована гума, целулоїд, бакеліт, нейлон, кевлар Стефані Кволек, тефлон, графен, біопластик).
- **Рівні 188–200 (контрольні 190, 195, 200):** Фотографія, звук і мультимедіа (камера-обскура, дагеротип Луї Дагера, фотоплівка Джорджа Істмена, кольорова фотографія, звукове кіно, анімація, компакт-диск CD, цифрова камера, електронна книга, віртуальна реальність VR).

### Ступінь 5. Вузькопрофільні винаходи та наскрізна хронологія прогресу (Рівні 201–250, контрольні: 205, 210, 215, …, 250)
*Маловідомі винахідники, складні прилади та 5-елементні хронологічні послідовності еволюції людської думки.*
- **Рівні 201–212 (контрольні 205, 210):** Давні та середньовічні наукові інструменти (клепсидра — водяний годинник, гномон, армілярна сфера, сейсмоскоп Чжан Хена, камера-обскура Ібн аль-Хайсама, квадрант, теодоліт, пантограф, камертон, метроном).
- **Рівні 213–225 (контрольні 215, 220, 225):** Винаходи видатних жінок-винахідниць (посудомийна машина Джозефіни Кокрейн, склоочисники Мері Андерсон, перископ для підводних човнів Сари Матер, частотний стрибок Геді Ламарр, кевлар Стефані Кволек, мова програмування COBOL Грейс Гоппер, сонячний будинок Марії Телкес, підгузки Маріон Донован, фільтр для кави Мелітти Бенц, інкубатор для немовлят).
- **Рівні 226–237 (контрольні 230, 235):** Глибокі наукові та медичні технології XX–XXI століть (електронний мікроскоп Ернста Руски, мас-спектрометр, прискорювач частинок циклотрон, оптичне волокно, атомний годинник, штрих-код, QR-код, електронний папір, технологія CRISPR, квантовий комп’ютер).
- **Рівні 238–250 (контрольні 240, 245, 250):** Великий фінальний марафон світових винаходів — 5-елементні часові лінії (`UI_CHRONO_SEQUENCE`) еволюції письма, обчислень, енергії, транспорту та медицини.

## Рівень 1 — Перші великі винаходи людства (завдання T0001–T0005)
```json
[
  {
    "id": "T0001",
    "key": "world_inv:puzzle_printing_press",
    "level": 1,
    "category": "ancient_mechanics",
    "mechanic": "UI_TILE_PUZZLE",
    "grid": "2x2",
    "mode": "tray",
    "showOutlines": true,
    "prompt": {
      "uk": "Склади фігурний пазл винаходу Йоганна Гутенберга, який подарував світові друковані книжки",
      "en": "Assemble the jigsaw puzzle of Johannes Gutenberg's invention that gave the world printed books",
      "pl": "Ułóż puzzle wynalazku Johannesa Gutenberga, który podarował światu drukowane książki"
    },
    "images": [
      {
        "id": "inv_printing_press",
        "where": "puzzle",
        "kind": "object",
        "source": "commons",
        "describe": "Early wooden Gutenberg printing press replica",
        "emoji": "🖨️",
        "cue": true
      }
    ],
    "image": "inv_printing_press",
    "fallbackEmoji": "🖨️",
    "caption": {
      "uk": "Друкарський верстат Гутенберга",
      "en": "Gutenberg printing press",
      "pl": "Prasa drukarska Gutenberga"
    },
    "initialOrder": [1, 3, 2, 0],
    "hints": [
      { "n": 1, "kind": "clue", "board": "pulse:tile_0", "text": { "uk": "Цей дерев’яний верстат XV століття притискав аркуш паперу до набору металевих літер.", "en": "This 15th-century wooden press pressed a sheet of paper onto movable metal letters.", "pl": "Ta XV-wieczna drewniana prasa dociskała arkusz papieru do ruchomych metalowych czcionek." } },
      { "n": 2, "kind": "strategy", "board": "arrow:tile_0->slot_0", "text": { "uk": "Постав верхній лівий фрагмент верстата на місце, яке вказує стрілка.", "en": "Place the top-left piece of the press where the arrow points.", "pl": "Umieść lewy górny element prasy w miejscu wskazanym strzałką." } },
      { "n": 3, "kind": "almost", "board": "ghost:answer", "text": { "uk": "На полі з’явився силует друкарського верстата — доклади решту частин.", "en": "The outline of the printing press appeared—place the remaining pieces.", "pl": "Na planszy pojawił się zarys prasy drukarskiej — dołóż pozostałe części." } }
    ]
  },
  {
    "id": "T0002",
    "key": "world_inv:mystery_airplane",
    "level": 1,
    "category": "energy_transport",
    "mechanic": "UI_MYSTERY_CASE",
    "caseTheme": "lab",
    "prompt": {
      "uk": "Відкрий валізу винахідників: що створили брати Райт із цими деталями?",
      "en": "Open the inventors' case: what did the Wright brothers build with these parts?",
      "pl": "Otwórz walizkę wynalazców: co zbudowali bracia Wright z tych części?"
    },
    "clues": [
      { "id": "clue_1", "emoji": "🪶", "label": { "uk": "Два легкі дерев’яні крила", "en": "Two light wooden wings", "pl": "Dwa lekkie drewniane skrzydła" } },
      { "id": "clue_2", "emoji": "🌀", "label": { "uk": "Дерев’яний пропелер", "en": "Wooden propeller", "pl": "Drewniane śmigło" } },
      { "id": "clue_3", "emoji": "🏖️", "label": { "uk": "Перший зліт на піщаному березі 1903 року", "en": "First takeoff on a sandy beach in 1903", "pl": "Pierwszy start na piaszczystym brzegu w 1903 roku" } }
    ],
    "options": [
      { "id": "airplane", "emoji": "✈️", "label": { "uk": "Літак", "en": "Airplane", "pl": "Samolot" } },
      { "id": "steam_train", "emoji": "🚂", "label": { "uk": "Паровоз", "en": "Steam locomotive", "pl": "Parowóz" } },
      { "id": "wheel", "emoji": "🛞", "label": { "uk": "Колесо", "en": "Wheel", "pl": "Koło" } },
      { "id": "compass", "emoji": "🧭", "label": { "uk": "Компас", "en": "Compass", "pl": "Kompas" } },
      { "id": "telescope", "emoji": "🔭", "label": { "uk": "Телескоп", "en": "Telescope", "pl": "Teleskop" } },
      { "id": "telephone", "emoji": "☎️", "label": { "uk": "Телефон", "en": "Telephone", "pl": "Telefon" } },
      { "id": "light_bulb", "emoji": "💡", "label": { "uk": "Електрична лампочка", "en": "Electric light bulb", "pl": "Żarówka elektryczna" } },
      { "id": "printing_press", "emoji": "🖨️", "label": { "uk": "Друкарський верстат", "en": "Printing press", "pl": "Prasa drukarska" } },
      { "id": "internet", "emoji": "🌐", "label": { "uk": "Інтернет", "en": "Internet", "pl": "Internet" } }
    ],
    "correctId": "airplane",
    "hints": [
      { "n": 1, "kind": "clue", "board": "pulse:clue_1", "text": { "uk": "Цей винахід підняв людину в небо на керованих крилах із двигуном.", "en": "This invention lifted a person into the sky on controlled powered wings.", "pl": "Ten wynalazek wzniósł człowieka w niebo na sterowanych skrzydłach z silnikiem." } },
      { "n": 2, "kind": "strategy", "board": "pulse:clue_2,clue_3", "text": { "uk": "Пропелер тягнув машину вперед, поки вона відривалася від землі.", "en": "The propeller pulled the craft forward until it lifted off the ground.", "pl": "Śmigło ciągnęło maszynę do przodu, aż oderwała się od ziemi." } },
      { "n": 3, "kind": "almost", "board": "narrow:4", "text": { "uk": "Залишилося чотири картки — обери літак.", "en": "Four cards remain—pick the airplane.", "pl": "Zostały cztery karty — wybierz samolot." } }
    ]
  },
  {
    "id": "T0003",
    "key": "world_inv:compass",
    "level": 1,
    "category": "ancient_mechanics",
    "mechanic": "UI_GRID_CHOICE",
    "prompt": {
      "uk": "Який винахід із намагніченою стрілкою допомагає морякам і мандрівникам знаходити північ?",
      "en": "Which invention with a magnetized needle helps sailors and travelers find north?",
      "pl": "Który wynalazek z namagnesowaną igłą pomaga żeglarzom i podróżnikom odnaleźć północ?"
    },
    "images": [
      {
        "id": "inv_compass",
        "where": "option",
        "kind": "object",
        "source": "commons",
        "describe": "Antique magnetic navigation compass",
        "emoji": "🧭",
        "cue": true
      }
    ],
    "options": [
      { "id": "compass", "img": "inv_compass", "emoji": "🧭", "label": { "uk": "Компас", "en": "Compass", "pl": "Kompas" } },
      { "id": "wheel", "emoji": "🛞", "label": { "uk": "Колесо", "en": "Wheel", "pl": "Koło" } },
      { "id": "paper", "emoji": "📜", "label": { "uk": "Папір", "en": "Paper", "pl": "Papier" } },
      { "id": "printing_press", "emoji": "🖨️", "label": { "uk": "Друкарський верстат", "en": "Printing press", "pl": "Prasa drukarska" } },
      { "id": "telescope", "emoji": "🔭", "label": { "uk": "Телескоп", "en": "Telescope", "pl": "Teleskop" } },
      { "id": "steam_train", "emoji": "🚂", "label": { "uk": "Паровоз", "en": "Steam locomotive", "pl": "Parowóz" } },
      { "id": "telephone", "emoji": "☎️", "label": { "uk": "Телефон", "en": "Telephone", "pl": "Telefon" } },
      { "id": "light_bulb", "emoji": "💡", "label": { "uk": "Електрична лампочка", "en": "Electric light bulb", "pl": "Żarówka elektryczna" } },
      { "id": "airplane", "emoji": "✈️", "label": { "uk": "Літак", "en": "Airplane", "pl": "Samolot" } }
    ],
    "correctId": "compass",
    "hints": [
      { "n": 1, "kind": "clue", "board": null, "text": { "uk": "Цей навігаційний прилад винайшли в Стародавньому Китаї.", "en": "This navigation instrument was invented in Ancient China.", "pl": "Ten przyrząd nawigacyjny wynaleziono w starożytnych Chinach." } },
      { "n": 2, "kind": "strategy", "board": null, "text": { "uk": "Він показує сторони світу навіть у похмуру погоду, коли хмари закривають Сонце й зорі.", "en": "It shows cardinal directions even in cloudy weather when clouds cover the Sun and stars.", "pl": "Pokazuje strony świata nawet w pochmurną pogodę, gdy chmury zasłaniają Słońce i gwiazdy." } },
      { "n": 3, "kind": "almost", "board": "narrow:4", "text": { "uk": "Залишилося чотири картки — обери прилад для орієнтування.", "en": "Four cards remain—pick the navigation instrument.", "pl": "Zostały cztery karty — wybierz przyrząd do orientacji w terenie." } }
    ]
  },
  {
    "id": "T0004",
    "key": "world_inv:match_level1_trio",
    "level": 1,
    "category": "communication_media",
    "mechanic": "UI_DRAG_MATCH",
    "prompt": {
      "uk": "З’єднай кожен винахід із тим, для чого він потрібен людям",
      "en": "Match each invention with what people use it for",
      "pl": "Połącz każdy wynalazek z tym, do czego służy ludziom"
    },
    "items": [
      { "id": "telescope", "emoji": "🔭", "label": { "uk": "Телескоп", "en": "Telescope", "pl": "Teleskop" } },
      { "id": "telephone", "emoji": "☎️", "label": { "uk": "Телефон", "en": "Telephone", "pl": "Telefon" } },
      { "id": "light_bulb", "emoji": "💡", "label": { "uk": "Лампочка", "en": "Light bulb", "pl": "Żarówka" } }
    ],
    "slots": [
      { "id": "slot_stars", "emoji": "🌌", "label": { "uk": "Спостерігати за зорями й планетами", "en": "Observing stars and planets", "pl": "Obserwowanie gwiazd i planet" } },
      { "id": "slot_voice", "emoji": "🗣️", "label": { "uk": "Передавати голос на велику відстань", "en": "Transmitting voice over long distances", "pl": "Przesyłanie głosu na dużą odległość" } },
      { "id": "slot_light", "emoji": "🏠", "label": { "uk": "Освітлювати кімнати електричним світлом", "en": "Lighting rooms with electric light", "pl": "Oświetlanie pokoi światłem elektrycznym" } }
    ],
    "pairs": {
      "telescope": "slot_stars",
      "telephone": "slot_voice",
      "light_bulb": "slot_light"
    },
    "hints": [
      { "n": 1, "kind": "clue", "board": null, "text": { "uk": "Один прилад наближає небо, другий — друзів на відстані, третій — дарує світло ввечері.", "en": "One brings the sky closer, the second brings distant friends closer, and the third brings light at night.", "pl": "Jeden przybliża niebo, drugi dalekich przyjaciół, a trzeci daje światło wieczorem." } },
      { "n": 2, "kind": "strategy", "board": null, "text": { "uk": "Зірки підкажуть пару для телескопа.", "en": "The stars point to the match for the telescope.", "pl": "Gwiazdy wskażą parę dla teleskopu." } },
      { "n": 3, "kind": "almost", "board": "pulse:telescope,slot_stars", "text": { "uk": "Перша пара підсвічена: поєднай телескоп зі спостереженням за зорями.", "en": "The first pair is highlighted: match the telescope with observing stars.", "pl": "Pierwsza para jest podświetlona: połącz teleskop z obserwowaniem gwiazd." } }
    ]
  },
  {
    "id": "T0005",
    "key": "world_inv:chrono_wheel_press_airplane",
    "level": 1,
    "category": "energy_transport",
    "mechanic": "UI_CHRONO_SEQUENCE",
    "prompt": {
      "uk": "Розстав ці винаходи на часовій лінії: від найдавнішого до найновішого",
      "en": "Place these inventions on the timeline from earliest to latest",
      "pl": "Ułóż te wynalazki na osi czasu: od najdawniejszego do najnowszego"
    },
    "timelineTheme": "history_portal",
    "ends": {
      "uk": ["Найдавніше", "Найновіше"],
      "en": ["Earliest", "Latest"],
      "pl": ["Najdawniej", "Najnowsze"]
    },
    "cards": [
      { "id": "wheel", "emoji": "🛞", "label": { "uk": "Колесо", "en": "Wheel", "pl": "Koło" } },
      { "id": "printing_press", "emoji": "🖨️", "label": { "uk": "Друкарський верстат", "en": "Printing press", "pl": "Prasa drukarska" } },
      { "id": "airplane", "emoji": "✈️", "label": { "uk": "Літак", "en": "Airplane", "pl": "Samolot" } }
    ],
    "initial": ["airplane", "wheel", "printing_press"],
    "hints": [
      { "n": 1, "kind": "clue", "board": null, "text": { "uk": "Подумай, що люди винайшли ще в давнину, що — у XV столітті, а що — у XX столітті.", "en": "Think what people invented in ancient times, what in the 15th century, and what in the 20th century.", "pl": "Pomyśl, co ludzie wynaleźli w starożytności, co w XV wieku, a co w XX wieku." } },
      { "n": 2, "kind": "strategy", "board": null, "text": { "uk": "Колесо з’явилося найпершим для возів і гончарного круга.", "en": "The wheel appeared earliest for carts and potter's wheels.", "pl": "Koło pojawiło się najwcześniej do wozów i koła garncarskiego." } },
      { "n": 3, "kind": "almost", "board": "pulse:slot_1,wheel", "text": { "uk": "На перше місце найдавніших винаходів стає колесо.", "en": "The wheel goes into the first, earliest slot.", "pl": "Na pierwsze, najdawniejsze miejsce trafia koło." } }
    ]
  }
]
```