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

## Рівень 1 — Перші великі винаходи людства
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
      "uk": "Друкарський верстат",
      "en": "The printing press",
      "pl": "Prasa drukarska"
    },
    "initialOrder": [
      1,
      3,
      2,
      0
    ],
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:tile_0",
        "text": {
          "uk": "Цей дерев’яний верстат XV століття притискав аркуш паперу до набору металевих літер.",
          "en": "This 15th-century wooden press pressed a sheet of paper onto movable metal letters.",
          "pl": "Ta XV-wieczna drewniana prasa dociskała arkusz papieru do ruchomych metalowych czcionek."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "arrow:tile_0->slot_0",
        "text": {
          "uk": "Постав верхній лівий фрагмент верстата на місце, яке вказує стрілка.",
          "en": "Place the top-left piece of the press where the arrow points.",
          "pl": "Umieść lewy górny element prasy w miejscu wskazanym strzałką."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "ghost:answer",
        "text": {
          "uk": "На полі з’явився силует друкарського верстата — доклади решту частин.",
          "en": "The outline of the printing press appeared—place the remaining pieces.",
          "pl": "Na planszy pojawił się zarys prasy drukarskiej — dołóż pozostałe części."
        }
      }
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
      {
        "id": "clue_1",
        "emoji": "🪶",
        "label": {
          "uk": "Два легкі дерев’яні крила",
          "en": "Two light wooden wings",
          "pl": "Dwa lekkie drewniane skrzydła"
        }
      },
      {
        "id": "clue_2",
        "emoji": "🌀",
        "label": {
          "uk": "Дерев’яний пропелер",
          "en": "Wooden propeller",
          "pl": "Drewniane śmigło"
        }
      },
      {
        "id": "clue_3",
        "emoji": "🏖️",
        "label": {
          "uk": "Перший зліт на піщаному березі 1903 року",
          "en": "First takeoff on a sandy beach in 1903",
          "pl": "Pierwszy start na piaszczystym brzegu w 1903 roku"
        }
      }
    ],
    "options": [
      {
        "id": "airplane",
        "emoji": "✈️",
        "label": {
          "uk": "Літак",
          "en": "The aeroplane",
          "pl": "Samolot"
        }
      },
      {
        "id": "steam_train",
        "emoji": "🚂",
        "label": {
          "uk": "Паровоз",
          "en": "The steam locomotive",
          "pl": "Parowóz"
        }
      },
      {
        "id": "wheel",
        "emoji": "🛞",
        "label": {
          "uk": "Колесо",
          "en": "The wheel",
          "pl": "Koło"
        }
      },
      {
        "id": "compass",
        "emoji": "🧭",
        "label": {
          "uk": "Компас",
          "en": "The compass",
          "pl": "Kompas"
        }
      },
      {
        "id": "telescope",
        "emoji": "🔭",
        "label": {
          "uk": "Телескоп",
          "en": "The telescope",
          "pl": "Teleskop"
        }
      },
      {
        "id": "telephone",
        "emoji": "☎️",
        "label": {
          "uk": "Телефон",
          "en": "The telephone",
          "pl": "Telefon"
        }
      },
      {
        "id": "light_bulb",
        "emoji": "💡",
        "label": {
          "uk": "Електрична лампочка",
          "en": "The light bulb",
          "pl": "Żarówka"
        }
      },
      {
        "id": "printing_press",
        "emoji": "🖨️",
        "label": {
          "uk": "Друкарський верстат",
          "en": "The printing press",
          "pl": "Prasa drukarska"
        }
      },
      {
        "id": "internet",
        "emoji": "🌐",
        "label": {
          "uk": "Інтернет",
          "en": "The internet",
          "pl": "Internet"
        }
      }
    ],
    "correctId": "airplane",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:clue_1",
        "text": {
          "uk": "Цей винахід підняв людину в небо на керованих крилах із двигуном.",
          "en": "This invention lifted a person into the sky on controlled powered wings.",
          "pl": "Ten wynalazek wzniósł człowieka w niebo na sterowanych skrzydłach z silnikiem."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "pulse:clue_2,clue_3",
        "text": {
          "uk": "Пропелер тягнув машину вперед, поки вона відривалася від землі.",
          "en": "The propeller pulled the craft forward until it lifted off the ground.",
          "pl": "Śmigło ciągnęło maszynę do przodu, aż oderwała się od ziemi."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — обери літак.",
          "en": "Four cards remain—pick the airplane.",
          "pl": "Zostały cztery karty — wybierz samolot."
        }
      }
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
      {
        "id": "compass",
        "img": "inv_compass",
        "emoji": "🧭",
        "label": {
          "uk": "Компас",
          "en": "The compass",
          "pl": "Kompas"
        }
      },
      {
        "id": "wheel",
        "emoji": "🛞",
        "label": {
          "uk": "Колесо",
          "en": "The wheel",
          "pl": "Koło"
        }
      },
      {
        "id": "paper",
        "emoji": "📜",
        "label": {
          "uk": "Папір",
          "en": "Paper",
          "pl": "Papier"
        }
      },
      {
        "id": "printing_press",
        "emoji": "🖨️",
        "label": {
          "uk": "Друкарський верстат",
          "en": "The printing press",
          "pl": "Prasa drukarska"
        }
      },
      {
        "id": "telescope",
        "emoji": "🔭",
        "label": {
          "uk": "Телескоп",
          "en": "The telescope",
          "pl": "Teleskop"
        }
      },
      {
        "id": "steam_train",
        "emoji": "🚂",
        "label": {
          "uk": "Паровоз",
          "en": "The steam locomotive",
          "pl": "Parowóz"
        }
      },
      {
        "id": "telephone",
        "emoji": "☎️",
        "label": {
          "uk": "Телефон",
          "en": "The telephone",
          "pl": "Telefon"
        }
      },
      {
        "id": "light_bulb",
        "emoji": "💡",
        "label": {
          "uk": "Електрична лампочка",
          "en": "The light bulb",
          "pl": "Żarówka"
        }
      },
      {
        "id": "airplane",
        "emoji": "✈️",
        "label": {
          "uk": "Літак",
          "en": "The aeroplane",
          "pl": "Samolot"
        }
      }
    ],
    "correctId": "compass",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Цей навігаційний прилад винайшли в Стародавньому Китаї.",
          "en": "This navigation instrument was invented in Ancient China.",
          "pl": "Ten przyrząd nawigacyjny wynaleziono w starożytnych Chinach."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Він показує сторони світу навіть у похмуру погоду, коли хмари закривають Сонце й зорі.",
          "en": "It shows cardinal directions even in cloudy weather when clouds cover the Sun and stars.",
          "pl": "Pokazuje strony świata nawet w pochmurną pogodę, gdy chmury zasłaniają Słońce i gwiazdy."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — обери прилад для орієнтування.",
          "en": "Four cards remain—pick the navigation instrument.",
          "pl": "Zostały cztery karty — wybierz przyrząd do orientacji w terenie."
        }
      }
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
      {
        "id": "telescope",
        "emoji": "🔭",
        "label": {
          "uk": "Телескоп",
          "en": "The telescope",
          "pl": "Teleskop"
        }
      },
      {
        "id": "telephone",
        "emoji": "☎️",
        "label": {
          "uk": "Телефон",
          "en": "The telephone",
          "pl": "Telefon"
        }
      },
      {
        "id": "light_bulb",
        "emoji": "💡",
        "label": {
          "uk": "Електрична лампочка",
          "en": "The light bulb",
          "pl": "Żarówka"
        }
      }
    ],
    "slots": [
      {
        "id": "slot_stars",
        "emoji": "🌌",
        "label": {
          "uk": "Спостерігати за зорями й планетами",
          "en": "Observing stars and planets",
          "pl": "Obserwowanie gwiazd i planet"
        }
      },
      {
        "id": "slot_voice",
        "emoji": "🗣️",
        "label": {
          "uk": "Передавати голос на велику відстань",
          "en": "Transmitting voice over long distances",
          "pl": "Przesyłanie głosu na dużą odległość"
        }
      },
      {
        "id": "slot_light",
        "emoji": "🏠",
        "label": {
          "uk": "Освітлювати кімнати електричним світлом",
          "en": "Lighting rooms with electric light",
          "pl": "Oświetlanie pokoi światłem elektrycznym"
        }
      }
    ],
    "pairs": {
      "telescope": "slot_stars",
      "telephone": "slot_voice",
      "light_bulb": "slot_light"
    },
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Один прилад наближає небо, другий — друзів на відстані, третій — дарує світло ввечері.",
          "en": "One brings the sky closer, the second brings distant friends closer, and the third brings light at night.",
          "pl": "Jeden przybliża niebo, drugi dalekich przyjaciół, a trzeci daje światło wieczorem."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Зірки підкажуть пару для телескопа.",
          "en": "The stars point to the match for the telescope.",
          "pl": "Gwiazdy wskażą parę dla teleskopu."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:telescope,slot_stars",
        "text": {
          "uk": "Перша пара підсвічена: поєднай телескоп зі спостереженням за зорями.",
          "en": "The first pair is highlighted: match the telescope with observing stars.",
          "pl": "Pierwsza para jest podświetlona: połącz teleskop z obserwowaniem gwiazd."
        }
      }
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
      "uk": [
        "Найдавніше",
        "Найновіше"
      ],
      "en": [
        "Earliest",
        "Latest"
      ],
      "pl": [
        "Najdawniej",
        "Najnowsze"
      ]
    },
    "cards": [
      {
        "id": "wheel",
        "emoji": "🛞",
        "label": {
          "uk": "Колесо",
          "en": "The wheel",
          "pl": "Koło"
        }
      },
      {
        "id": "printing_press",
        "emoji": "🖨️",
        "label": {
          "uk": "Друкарський верстат",
          "en": "The printing press",
          "pl": "Prasa drukarska"
        }
      },
      {
        "id": "airplane",
        "emoji": "✈️",
        "label": {
          "uk": "Літак",
          "en": "The aeroplane",
          "pl": "Samolot"
        }
      }
    ],
    "initial": [
      "airplane",
      "wheel",
      "printing_press"
    ],
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, що люди винайшли ще в давнину, що — у XV столітті, а що — у XX столітті.",
          "en": "Think what people invented in ancient times, what in the 15th century, and what in the 20th century.",
          "pl": "Pomyśl, co ludzie wynaleźli w starożytności, co w XV wieku, a co w XX wieku."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Колесо з’явилося найпершим для возів і гончарного круга.",
          "en": "The wheel appeared earliest for carts and potter's wheels.",
          "pl": "Koło pojawiło się najwcześniej do wozów i koła garncarskiego."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:slot_1,wheel",
        "text": {
          "uk": "На перше місце найдавніших винаходів стає колесо.",
          "en": "The wheel goes into the first, earliest slot.",
          "pl": "Na pierwsze, najdawniejsze miejsce trafia koło."
        }
      }
    ]
  },
  {
    "id": "T0006",
    "key": "world_inv:mystery_telephone",
    "level": 1,
    "category": "communication_media",
    "mechanic": "UI_MYSTERY_CASE",
    "caseTheme": "suitcase",
    "prompt": {
      "uk": "Відкрий валізу винахідника: на який винахід указують ці три підказки?",
      "en": "Open the inventor’s case: which invention do these three clues point to?",
      "pl": "Otwórz walizkę wynalazcy: na jaki wynalazek wskazują te trzy poszlaki?"
    },
    "clues": [
      {
        "id": "clue_1",
        "emoji": "🗣️",
        "label": {
          "uk": "Голос, що летить проводами",
          "en": "A voice travelling along wires",
          "pl": "Głos płynący po przewodach"
        }
      },
      {
        "id": "clue_2",
        "emoji": "🔔",
        "label": {
          "uk": "Дзвінок",
          "en": "A ringing bell",
          "pl": "Dzwonek"
        }
      },
      {
        "id": "clue_3",
        "emoji": "🎧",
        "label": {
          "uk": "Слухавка",
          "en": "A receiver",
          "pl": "Słuchawka"
        }
      }
    ],
    "options": [
      {
        "id": "telephone",
        "img": "things/inv_telephone",
        "emoji": "☎️",
        "label": {
          "uk": "Телефон",
          "en": "The telephone",
          "pl": "Telefon"
        }
      },
      {
        "id": "paper",
        "emoji": "📜",
        "label": {
          "uk": "Папір",
          "en": "Paper",
          "pl": "Papier"
        }
      },
      {
        "id": "steam_train",
        "img": "things/inv_train",
        "emoji": "🚂",
        "label": {
          "uk": "Паровоз",
          "en": "The steam locomotive",
          "pl": "Parowóz"
        }
      },
      {
        "id": "airplane",
        "img": "things/inv_plane",
        "emoji": "✈️",
        "label": {
          "uk": "Літак",
          "en": "The aeroplane",
          "pl": "Samolot"
        }
      },
      {
        "id": "wheel",
        "emoji": "🛞",
        "label": {
          "uk": "Колесо",
          "en": "The wheel",
          "pl": "Koło"
        }
      },
      {
        "id": "telescope",
        "img": "things/inv_telescope",
        "emoji": "🔭",
        "label": {
          "uk": "Телескоп",
          "en": "The telescope",
          "pl": "Teleskop"
        }
      },
      {
        "id": "printing_press",
        "img": "things/inv_press",
        "emoji": "📖",
        "label": {
          "uk": "Друкарський верстат",
          "en": "The printing press",
          "pl": "Prasa drukarska"
        }
      },
      {
        "id": "compass",
        "emoji": "🧭",
        "label": {
          "uk": "Компас",
          "en": "The compass",
          "pl": "Kompas"
        }
      },
      {
        "id": "light_bulb",
        "img": "things/inv_bulb",
        "emoji": "💡",
        "label": {
          "uk": "Електрична лампочка",
          "en": "The light bulb",
          "pl": "Żarówka"
        }
      }
    ],
    "correctId": "telephone",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:clue_1",
        "text": {
          "uk": "Цей винахід у 1876 році запатентував учитель для глухих дітей.",
          "en": "This invention was patented in 1876 by a teacher of deaf children.",
          "pl": "Ten wynalazek opatentował w 1876 roku nauczyciel głuchych dzieci."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "pulse:clue_2,clue_3",
        "text": {
          "uk": "Завдяки йому можна розмовляти з людиною в іншому місті.",
          "en": "With it you can talk to someone in another city.",
          "pl": "Dzięki niemu można rozmawiać z kimś w innym mieście."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Телефон.",
          "en": "Four cards are left — The telephone is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Telefon."
        }
      }
    ]
  },
  {
    "id": "T0007",
    "key": "world_inv:mystery_steam_train",
    "level": 1,
    "category": "energy_transport",
    "mechanic": "UI_MYSTERY_CASE",
    "caseTheme": "suitcase",
    "prompt": {
      "uk": "Відкрий валізу винахідника: на який винахід указують ці три підказки?",
      "en": "Open the inventor’s case: which invention do these three clues point to?",
      "pl": "Otwórz walizkę wynalazcy: na jaki wynalazek wskazują te trzy poszlaki?"
    },
    "clues": [
      {
        "id": "clue_1",
        "emoji": "🔥",
        "label": {
          "uk": "Вогонь у топці",
          "en": "Fire in a firebox",
          "pl": "Ogień w palenisku"
        }
      },
      {
        "id": "clue_2",
        "emoji": "💨",
        "label": {
          "uk": "Клуби пари",
          "en": "Clouds of steam",
          "pl": "Kłęby pary"
        }
      },
      {
        "id": "clue_3",
        "emoji": "🛤️",
        "label": {
          "uk": "Залізні рейки",
          "en": "Iron rails",
          "pl": "Żelazne szyny"
        }
      }
    ],
    "options": [
      {
        "id": "steam_train",
        "img": "things/inv_train",
        "emoji": "🚂",
        "label": {
          "uk": "Паровоз",
          "en": "The steam locomotive",
          "pl": "Parowóz"
        }
      },
      {
        "id": "wheel",
        "emoji": "🛞",
        "label": {
          "uk": "Колесо",
          "en": "The wheel",
          "pl": "Koło"
        }
      },
      {
        "id": "compass",
        "emoji": "🧭",
        "label": {
          "uk": "Компас",
          "en": "The compass",
          "pl": "Kompas"
        }
      },
      {
        "id": "light_bulb",
        "img": "things/inv_bulb",
        "emoji": "💡",
        "label": {
          "uk": "Електрична лампочка",
          "en": "The light bulb",
          "pl": "Żarówka"
        }
      },
      {
        "id": "telephone",
        "img": "things/inv_telephone",
        "emoji": "☎️",
        "label": {
          "uk": "Телефон",
          "en": "The telephone",
          "pl": "Telefon"
        }
      },
      {
        "id": "internet",
        "img": "things/inv_web",
        "emoji": "🌐",
        "label": {
          "uk": "Інтернет",
          "en": "The internet",
          "pl": "Internet"
        }
      },
      {
        "id": "airplane",
        "img": "things/inv_plane",
        "emoji": "✈️",
        "label": {
          "uk": "Літак",
          "en": "The aeroplane",
          "pl": "Samolot"
        }
      },
      {
        "id": "printing_press",
        "img": "things/inv_press",
        "emoji": "📖",
        "label": {
          "uk": "Друкарський верстат",
          "en": "The printing press",
          "pl": "Prasa drukarska"
        }
      },
      {
        "id": "telescope",
        "img": "things/inv_telescope",
        "emoji": "🔭",
        "label": {
          "uk": "Телескоп",
          "en": "The telescope",
          "pl": "Teleskop"
        }
      }
    ],
    "correctId": "steam_train",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:clue_1",
        "text": {
          "uk": "Ця машина їде рейками завдяки силі пари.",
          "en": "This machine runs on rails by the power of steam.",
          "pl": "Ta maszyna jedzie po szynach dzięki sile pary."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "pulse:clue_2,clue_3",
        "text": {
          "uk": "У 1825 році паровоз Стефенсона повіз перший поїзд із пасажирами.",
          "en": "In 1825 Stephenson’s locomotive pulled the first train with passengers.",
          "pl": "W 1825 roku parowóz Stephensona pociągnął pierwszy pociąg z pasażerami."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Паровоз.",
          "en": "Four cards are left — The steam locomotive is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Parowóz."
        }
      }
    ]
  },
  {
    "id": "T0008",
    "key": "world_inv:match_internet_paper_wheel",
    "level": 1,
    "category": "communication_media",
    "mechanic": "UI_DRAG_MATCH",
    "prompt": {
      "uk": "З’єднай кожен винахід із тим, хто чи де його придумав",
      "en": "Match each invention with who or where it was thought up",
      "pl": "Połącz każdy wynalazek z tym, kto lub gdzie go wymyślił"
    },
    "items": [
      {
        "id": "paper",
        "emoji": "📜",
        "label": {
          "uk": "Папір",
          "en": "Paper",
          "pl": "Papier"
        }
      },
      {
        "id": "internet",
        "emoji": "🌐",
        "label": {
          "uk": "Інтернет",
          "en": "The internet",
          "pl": "Internet"
        }
      },
      {
        "id": "wheel",
        "emoji": "🛞",
        "label": {
          "uk": "Колесо",
          "en": "The wheel",
          "pl": "Koło"
        }
      }
    ],
    "slots": [
      {
        "id": "slot_internet",
        "emoji": "💻",
        "label": {
          "uk": "перша мережа комп’ютерів у США",
          "en": "the first computer network in the USA",
          "pl": "pierwsza sieć komputerów w USA"
        }
      },
      {
        "id": "slot_wheel",
        "emoji": "🏺",
        "label": {
          "uk": "Стародавня Месопотамія",
          "en": "Ancient Mesopotamia",
          "pl": "starożytna Mezopotamia"
        }
      },
      {
        "id": "slot_paper",
        "emoji": "🌳",
        "label": {
          "uk": "Цай Лунь, Стародавній Китай",
          "en": "Cai Lun, Ancient China",
          "pl": "Cai Lun, starożytne Chiny"
        }
      }
    ],
    "pairs": {
      "paper": "slot_paper",
      "internet": "slot_internet",
      "wheel": "slot_wheel"
    },
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Згадай, хто придумав кожну річ і в якій країні.",
          "en": "Think who thought up each thing and in which country.",
          "pl": "Pomyśl, kto wymyślił każdą rzecz i w jakim kraju."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей винахід створили в Китаї майже дві тисячі років тому.",
          "en": "This invention was made in China almost two thousand years ago.",
          "pl": "Ten wynalazek powstał w Chinach prawie dwa tysiące lat temu."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:paper,slot_paper",
        "text": {
          "uk": "Перша пара світиться: Папір — Цай Лунь, Стародавній Китай.",
          "en": "The first pair is glowing: Paper — Cai Lun, Ancient China.",
          "pl": "Pierwsza para świeci: Papier — Cai Lun, starożytne Chiny."
        }
      }
    ]
  },
  {
    "id": "T0009",
    "key": "world_inv:sort_light_bulb",
    "level": 1,
    "category": "ancient_mechanics",
    "mechanic": "UI_SORTER_BINS",
    "prompt": {
      "uk": "У яку скриньку покласти картку «Електрична лампочка»?",
      "en": "Which box does the card “The light bulb” go in?",
      "pl": "Do którego pudełka włożyć kartę „Żarówka”?"
    },
    "item": {
      "id": "light_bulb",
      "emoji": "💡",
      "label": {
        "uk": "Електрична лампочка",
        "en": "The light bulb",
        "pl": "Żarówka"
      }
    },
    "bins": [
      {
        "id": "move",
        "emoji": "🚗",
        "label": {
          "uk": "Транспорт і подорожі",
          "en": "Transport and travel",
          "pl": "Transport i podróże"
        }
      },
      {
        "id": "talk",
        "emoji": "📞",
        "label": {
          "uk": "Зв’язок і знання",
          "en": "Communication and knowledge",
          "pl": "Łączność i wiedza"
        }
      },
      {
        "id": "see",
        "emoji": "🔬",
        "label": {
          "uk": "Наука й вимірювання",
          "en": "Science and measuring",
          "pl": "Nauka i pomiary"
        }
      },
      {
        "id": "home",
        "emoji": "🏠",
        "label": {
          "uk": "Дім і енергія",
          "en": "Home and energy",
          "pl": "Dom i energia"
        }
      }
    ],
    "correctBinId": "home",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, для чого цей винахід потрібен людям.",
          "en": "Think what people use this invention for.",
          "pl": "Pomyśl, do czego ludzie używają tego wynalazku."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей винахід світить у кожній кімнаті вечорами.",
          "en": "This invention lights every room in the evening.",
          "pl": "Ten wynalazek świeci w każdym pokoju wieczorami."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": null,
        "text": {
          "uk": "Цей винахід — у скриньці «Дім і енергія».",
          "en": "This invention goes in the box “Home and energy”.",
          "pl": "Ten wynalazek trafia do pudełka „Dom i energia”."
        }
      }
    ]
  },
  {
    "id": "T0010",
    "key": "world_inv:chrono_paper_steam_train_airplane",
    "level": 1,
    "category": "ancient_mechanics",
    "mechanic": "UI_CHRONO_SEQUENCE",
    "prompt": {
      "uk": "Розстав винаходи на часовій лінії: від найдавнішого до найновішого",
      "en": "Place the inventions on the timeline from the earliest to the latest",
      "pl": "Ułóż wynalazki na osi czasu: od najdawniejszego do najnowszego"
    },
    "timelineTheme": "history_portal",
    "ends": {
      "uk": [
        "Найдавніше",
        "Найновіше"
      ],
      "en": [
        "Earliest",
        "Latest"
      ],
      "pl": [
        "Najdawniej",
        "Najnowsze"
      ]
    },
    "cards": [
      {
        "id": "paper",
        "emoji": "📜",
        "label": {
          "uk": "Папір",
          "en": "Paper",
          "pl": "Papier"
        }
      },
      {
        "id": "steam_train",
        "emoji": "🚂",
        "label": {
          "uk": "Паровоз",
          "en": "The steam locomotive",
          "pl": "Parowóz"
        }
      },
      {
        "id": "airplane",
        "emoji": "✈️",
        "label": {
          "uk": "Літак",
          "en": "The aeroplane",
          "pl": "Samolot"
        }
      }
    ],
    "initial": [
      "steam_train",
      "paper",
      "airplane"
    ],
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, що з’явилося найдавніше, а що — найпізніше.",
          "en": "Think which came first and which came last.",
          "pl": "Pomyśl, co pojawiło się najdawniej, a co najpóźniej."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Роки винаходу: Паровоз — 1825, Папір — бл. 105, Літак — 1903.",
          "en": "Years of invention: The steam locomotive — 1825, Paper — c. 105, The aeroplane — 1903.",
          "pl": "Lata wynalezienia: Parowóz — 1825, Papier — ok. 105, Samolot — 1903."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:slot_1,paper",
        "text": {
          "uk": "Перша картка на осі — Папір.",
          "en": "The first card on the timeline is Paper.",
          "pl": "Pierwsza karta na osi to Papier."
        }
      }
    ]
  }
]
```

## Рівень 2 — Мікроскоп
```json
[
  {
    "id": "T0011",
    "key": "world_inv:mystery_microscope",
    "level": 2,
    "category": "medicine_science_it",
    "mechanic": "UI_MYSTERY_CASE",
    "caseTheme": "lab",
    "prompt": {
      "uk": "Відкрий валізу винахідника: на який винахід указують ці три підказки?",
      "en": "Open the inventor’s case: which invention do these three clues point to?",
      "pl": "Otwórz walizkę wynalazcy: na jaki wynalazek wskazują te trzy poszlaki?"
    },
    "clues": [
      {
        "id": "clue_1",
        "emoji": "🔍",
        "label": {
          "uk": "Лінзи в трубці",
          "en": "Lenses in a tube",
          "pl": "Soczewki w tubie"
        }
      },
      {
        "id": "clue_2",
        "emoji": "🦠",
        "label": {
          "uk": "Крихітні мікроби",
          "en": "Tiny microbes",
          "pl": "Maleńkie drobnoustroje"
        }
      },
      {
        "id": "clue_3",
        "emoji": "🍃",
        "label": {
          "uk": "Клітинки листочка",
          "en": "The cells of a leaf",
          "pl": "Komórki liścia"
        }
      }
    ],
    "options": [
      {
        "id": "telescope",
        "img": "things/inv_telescope",
        "emoji": "🔭",
        "label": {
          "uk": "Телескоп",
          "en": "The telescope",
          "pl": "Teleskop"
        }
      },
      {
        "id": "compass",
        "emoji": "🧭",
        "label": {
          "uk": "Компас",
          "en": "The compass",
          "pl": "Kompas"
        }
      },
      {
        "id": "wheel",
        "emoji": "🛞",
        "label": {
          "uk": "Колесо",
          "en": "The wheel",
          "pl": "Koło"
        }
      },
      {
        "id": "telephone",
        "img": "things/inv_telephone",
        "emoji": "☎️",
        "label": {
          "uk": "Телефон",
          "en": "The telephone",
          "pl": "Telefon"
        }
      },
      {
        "id": "paper",
        "emoji": "📜",
        "label": {
          "uk": "Папір",
          "en": "Paper",
          "pl": "Papier"
        }
      },
      {
        "id": "microscope",
        "emoji": "🔬",
        "label": {
          "uk": "Мікроскоп",
          "en": "The microscope",
          "pl": "Mikroskop"
        }
      },
      {
        "id": "steam_train",
        "img": "things/inv_train",
        "emoji": "🚂",
        "label": {
          "uk": "Паровоз",
          "en": "The steam locomotive",
          "pl": "Parowóz"
        }
      },
      {
        "id": "printing_press",
        "img": "things/inv_press",
        "emoji": "📖",
        "label": {
          "uk": "Друкарський верстат",
          "en": "The printing press",
          "pl": "Prasa drukarska"
        }
      },
      {
        "id": "internet",
        "img": "things/inv_web",
        "emoji": "🌐",
        "label": {
          "uk": "Інтернет",
          "en": "The internet",
          "pl": "Internet"
        }
      }
    ],
    "correctId": "microscope",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:clue_1",
        "text": {
          "uk": "Цей прилад показує те, що занадто мале для ока.",
          "en": "This device shows things too small for the eye.",
          "pl": "To urządzenie pokazuje rzeczy za małe dla oka."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "pulse:clue_2,clue_3",
        "text": {
          "uk": "У нього вчені вперше побачили мікробів і клітини.",
          "en": "Through it scientists first saw microbes and cells.",
          "pl": "Przez niego naukowcy po raz pierwszy zobaczyli drobnoustroje i komórki."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Мікроскоп.",
          "en": "Four cards are left — The microscope is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Mikroskop."
        }
      }
    ]
  },
  {
    "id": "T0012",
    "key": "world_inv:what_microscope",
    "level": 2,
    "category": "medicine_science_it",
    "mechanic": "UI_GRID_CHOICE",
    "prompt": {
      "uk": "Який винахід пов’язаний із цим: майстри окулярів із Нідерландів?",
      "en": "Which invention goes with this: spectacle makers in the Netherlands?",
      "pl": "Który wynalazek wiąże się z tym: holenderscy wytwórcy okularów?"
    },
    "options": [
      {
        "id": "airplane",
        "img": "things/inv_plane",
        "emoji": "✈️",
        "label": {
          "uk": "Літак",
          "en": "The aeroplane",
          "pl": "Samolot"
        }
      },
      {
        "id": "microscope",
        "emoji": "🔬",
        "label": {
          "uk": "Мікроскоп",
          "en": "The microscope",
          "pl": "Mikroskop"
        }
      },
      {
        "id": "light_bulb",
        "img": "things/inv_bulb",
        "emoji": "💡",
        "label": {
          "uk": "Електрична лампочка",
          "en": "The light bulb",
          "pl": "Żarówka"
        }
      },
      {
        "id": "steam_train",
        "img": "things/inv_train",
        "emoji": "🚂",
        "label": {
          "uk": "Паровоз",
          "en": "The steam locomotive",
          "pl": "Parowóz"
        }
      },
      {
        "id": "telescope",
        "img": "things/inv_telescope",
        "emoji": "🔭",
        "label": {
          "uk": "Телескоп",
          "en": "The telescope",
          "pl": "Teleskop"
        }
      },
      {
        "id": "internet",
        "img": "things/inv_web",
        "emoji": "🌐",
        "label": {
          "uk": "Інтернет",
          "en": "The internet",
          "pl": "Internet"
        }
      },
      {
        "id": "printing_press",
        "img": "things/inv_press",
        "emoji": "📖",
        "label": {
          "uk": "Друкарський верстат",
          "en": "The printing press",
          "pl": "Prasa drukarska"
        }
      },
      {
        "id": "wheel",
        "emoji": "🛞",
        "label": {
          "uk": "Колесо",
          "en": "The wheel",
          "pl": "Koło"
        }
      },
      {
        "id": "paper",
        "emoji": "📜",
        "label": {
          "uk": "Папір",
          "en": "Paper",
          "pl": "Papier"
        }
      }
    ],
    "correctId": "microscope",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Цей прилад показує те, що занадто мале для ока.",
          "en": "This device shows things too small for the eye.",
          "pl": "To urządzenie pokazuje rzeczy za małe dla oka."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "У нього вчені вперше побачили мікробів і клітини.",
          "en": "Through it scientists first saw microbes and cells.",
          "pl": "Przez niego naukowcy po raz pierwszy zobaczyli drobnoustroje i komórki."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Мікроскоп.",
          "en": "Four cards are left — The microscope is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Mikroskop."
        }
      }
    ]
  },
  {
    "id": "T0013",
    "key": "world_inv:match_light_bulb_microscope_telescope",
    "level": 2,
    "category": "medicine_science_it",
    "mechanic": "UI_DRAG_MATCH",
    "prompt": {
      "uk": "З’єднай кожен винахід із тим, хто чи де його придумав",
      "en": "Match each invention with who or where it was thought up",
      "pl": "Połącz każdy wynalazek z tym, kto lub gdzie go wymyślił"
    },
    "items": [
      {
        "id": "microscope",
        "emoji": "🔬",
        "label": {
          "uk": "Мікроскоп",
          "en": "The microscope",
          "pl": "Mikroskop"
        }
      },
      {
        "id": "telescope",
        "emoji": "🔭",
        "label": {
          "uk": "Телескоп",
          "en": "The telescope",
          "pl": "Teleskop"
        }
      },
      {
        "id": "light_bulb",
        "emoji": "💡",
        "label": {
          "uk": "Електрична лампочка",
          "en": "The light bulb",
          "pl": "Żarówka"
        }
      }
    ],
    "slots": [
      {
        "id": "slot_light_bulb",
        "emoji": "🔌",
        "label": {
          "uk": "Томас Едісон",
          "en": "Thomas Edison",
          "pl": "Thomas Edison"
        }
      },
      {
        "id": "slot_telescope",
        "emoji": "🔍",
        "label": {
          "uk": "Нідерланди, а потім Галілео Галілей",
          "en": "the Netherlands, and then Galileo Galilei",
          "pl": "Holandia, a potem Galileusz"
        }
      },
      {
        "id": "slot_microscope",
        "emoji": "🔍",
        "label": {
          "uk": "майстри окулярів із Нідерландів",
          "en": "spectacle makers in the Netherlands",
          "pl": "holenderscy wytwórcy okularów"
        }
      }
    ],
    "pairs": {
      "microscope": "slot_microscope",
      "telescope": "slot_telescope",
      "light_bulb": "slot_light_bulb"
    },
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Згадай, хто придумав кожну річ і в якій країні.",
          "en": "Think who thought up each thing and in which country.",
          "pl": "Pomyśl, kto wymyślił każdą rzecz i w jakim kraju."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей прилад показує те, що занадто мале для ока.",
          "en": "This device shows things too small for the eye.",
          "pl": "To urządzenie pokazuje rzeczy za małe dla oka."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:microscope,slot_microscope",
        "text": {
          "uk": "Перша пара світиться: Мікроскоп — майстри окулярів із Нідерландів.",
          "en": "The first pair is glowing: The microscope — spectacle makers in the Netherlands.",
          "pl": "Pierwsza para świeci: Mikroskop — holenderscy wytwórcy okularów."
        }
      }
    ]
  },
  {
    "id": "T0014",
    "key": "world_inv:chrono_printing_press_microscope_telephone",
    "level": 2,
    "category": "ancient_mechanics",
    "mechanic": "UI_CHRONO_SEQUENCE",
    "prompt": {
      "uk": "Розстав винаходи на часовій лінії: від найдавнішого до найновішого",
      "en": "Place the inventions on the timeline from the earliest to the latest",
      "pl": "Ułóż wynalazki na osi czasu: od najdawniejszego do najnowszego"
    },
    "timelineTheme": "history_portal",
    "ends": {
      "uk": [
        "Найдавніше",
        "Найновіше"
      ],
      "en": [
        "Earliest",
        "Latest"
      ],
      "pl": [
        "Najdawniej",
        "Najnowsze"
      ]
    },
    "cards": [
      {
        "id": "printing_press",
        "emoji": "📖",
        "label": {
          "uk": "Друкарський верстат",
          "en": "The printing press",
          "pl": "Prasa drukarska"
        }
      },
      {
        "id": "microscope",
        "emoji": "🔬",
        "label": {
          "uk": "Мікроскоп",
          "en": "The microscope",
          "pl": "Mikroskop"
        }
      },
      {
        "id": "telephone",
        "emoji": "☎️",
        "label": {
          "uk": "Телефон",
          "en": "The telephone",
          "pl": "Telefon"
        }
      }
    ],
    "initial": [
      "microscope",
      "telephone",
      "printing_press"
    ],
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, що з’явилося найдавніше, а що — найпізніше.",
          "en": "Think which came first and which came last.",
          "pl": "Pomyśl, co pojawiło się najdawniej, a co najpóźniej."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Роки винаходу: Мікроскоп — бл. 1590, Телефон — 1876, Друкарський верстат — бл. 1440.",
          "en": "Years of invention: The microscope — c. 1590, The telephone — 1876, The printing press — c. 1440.",
          "pl": "Lata wynalezienia: Mikroskop — ok. 1590, Telefon — 1876, Prasa drukarska — ok. 1440."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:slot_1,printing_press",
        "text": {
          "uk": "Перша картка на осі — Друкарський верстат.",
          "en": "The first card on the timeline is The printing press.",
          "pl": "Pierwsza karta na osi to Prasa drukarska."
        }
      }
    ]
  },
  {
    "id": "T0015",
    "key": "world_inv:sort_microscope",
    "level": 2,
    "category": "medicine_science_it",
    "mechanic": "UI_SORTER_BINS",
    "prompt": {
      "uk": "У яку скриньку покласти картку «Мікроскоп»?",
      "en": "Which box does the card “The microscope” go in?",
      "pl": "Do którego pudełka włożyć kartę „Mikroskop”?"
    },
    "item": {
      "id": "microscope",
      "emoji": "🔬",
      "label": {
        "uk": "Мікроскоп",
        "en": "The microscope",
        "pl": "Mikroskop"
      }
    },
    "bins": [
      {
        "id": "move",
        "emoji": "🚗",
        "label": {
          "uk": "Транспорт і подорожі",
          "en": "Transport and travel",
          "pl": "Transport i podróże"
        }
      },
      {
        "id": "talk",
        "emoji": "📞",
        "label": {
          "uk": "Зв’язок і знання",
          "en": "Communication and knowledge",
          "pl": "Łączność i wiedza"
        }
      },
      {
        "id": "see",
        "emoji": "🔬",
        "label": {
          "uk": "Наука й вимірювання",
          "en": "Science and measuring",
          "pl": "Nauka i pomiary"
        }
      },
      {
        "id": "home",
        "emoji": "🏠",
        "label": {
          "uk": "Дім і енергія",
          "en": "Home and energy",
          "pl": "Dom i energia"
        }
      }
    ],
    "correctBinId": "see",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, для чого цей винахід потрібен людям.",
          "en": "Think what people use this invention for.",
          "pl": "Pomyśl, do czego ludzie używają tego wynalazku."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей прилад показує те, що занадто мале для ока.",
          "en": "This device shows things too small for the eye.",
          "pl": "To urządzenie pokazuje rzeczy za małe dla oka."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": null,
        "text": {
          "uk": "Цей винахід — у скриньці «Наука й вимірювання».",
          "en": "This invention goes in the box “Science and measuring”.",
          "pl": "Ten wynalazek trafia do pudełka „Nauka i pomiary”."
        }
      }
    ]
  }
]
```

## Рівень 3 — Ртутний термометр
```json
[
  {
    "id": "T0016",
    "key": "world_inv:mystery_thermometer",
    "level": 3,
    "category": "medicine_science_it",
    "mechanic": "UI_MYSTERY_CASE",
    "caseTheme": "lab",
    "prompt": {
      "uk": "Відкрий валізу винахідника: на який винахід указують ці три підказки?",
      "en": "Open the inventor’s case: which invention do these three clues point to?",
      "pl": "Otwórz walizkę wynalazcy: na jaki wynalazek wskazują te trzy poszlaki?"
    },
    "clues": [
      {
        "id": "clue_1",
        "emoji": "🌡️",
        "label": {
          "uk": "Скляна трубочка з поділками",
          "en": "A glass tube with marks",
          "pl": "Szklana rurka z podziałką"
        }
      },
      {
        "id": "clue_2",
        "emoji": "🤒",
        "label": {
          "uk": "Температура, коли болить горло",
          "en": "A temperature when you have a sore throat",
          "pl": "Temperatura, gdy boli gardło"
        }
      },
      {
        "id": "clue_3",
        "emoji": "❄️",
        "label": {
          "uk": "Мороз за вікном",
          "en": "Frost outside the window",
          "pl": "Mróz za oknem"
        }
      }
    ],
    "options": [
      {
        "id": "steam_train",
        "img": "things/inv_train",
        "emoji": "🚂",
        "label": {
          "uk": "Паровоз",
          "en": "The steam locomotive",
          "pl": "Parowóz"
        }
      },
      {
        "id": "wheel",
        "emoji": "🛞",
        "label": {
          "uk": "Колесо",
          "en": "The wheel",
          "pl": "Koło"
        }
      },
      {
        "id": "thermometer",
        "emoji": "🌡️",
        "label": {
          "uk": "Ртутний термометр",
          "en": "The mercury thermometer",
          "pl": "Termometr rtęciowy"
        }
      },
      {
        "id": "compass",
        "emoji": "🧭",
        "label": {
          "uk": "Компас",
          "en": "The compass",
          "pl": "Kompas"
        }
      },
      {
        "id": "internet",
        "img": "things/inv_web",
        "emoji": "🌐",
        "label": {
          "uk": "Інтернет",
          "en": "The internet",
          "pl": "Internet"
        }
      },
      {
        "id": "printing_press",
        "img": "things/inv_press",
        "emoji": "📖",
        "label": {
          "uk": "Друкарський верстат",
          "en": "The printing press",
          "pl": "Prasa drukarska"
        }
      },
      {
        "id": "microscope",
        "emoji": "🔬",
        "label": {
          "uk": "Мікроскоп",
          "en": "The microscope",
          "pl": "Mikroskop"
        }
      },
      {
        "id": "paper",
        "emoji": "📜",
        "label": {
          "uk": "Папір",
          "en": "Paper",
          "pl": "Papier"
        }
      },
      {
        "id": "airplane",
        "img": "things/inv_plane",
        "emoji": "✈️",
        "label": {
          "uk": "Літак",
          "en": "The aeroplane",
          "pl": "Samolot"
        }
      }
    ],
    "correctId": "thermometer",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:clue_1",
        "text": {
          "uk": "Цей прилад вимірює, наскільки тепло або холодно.",
          "en": "This device measures how warm or cold it is.",
          "pl": "To urządzenie mierzy, jak jest ciepło lub zimno."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "pulse:clue_2,clue_3",
        "text": {
          "uk": "Фаренгейт першим налив у нього ртуть.",
          "en": "Fahrenheit was the first to fill it with mercury.",
          "pl": "Fahrenheit jako pierwszy napełnił go rtęcią."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Ртутний термометр.",
          "en": "Four cards are left — The mercury thermometer is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Termometr rtęciowy."
        }
      }
    ]
  },
  {
    "id": "T0017",
    "key": "world_inv:what_thermometer",
    "level": 3,
    "category": "medicine_science_it",
    "mechanic": "UI_GRID_CHOICE",
    "prompt": {
      "uk": "Який винахід пов’язаний із цим: Даніель Фаренгейт?",
      "en": "Which invention goes with this: Daniel Fahrenheit?",
      "pl": "Który wynalazek wiąże się z tym: Daniel Fahrenheit?"
    },
    "options": [
      {
        "id": "paper",
        "emoji": "📜",
        "label": {
          "uk": "Папір",
          "en": "Paper",
          "pl": "Papier"
        }
      },
      {
        "id": "thermometer",
        "emoji": "🌡️",
        "label": {
          "uk": "Ртутний термометр",
          "en": "The mercury thermometer",
          "pl": "Termometr rtęciowy"
        }
      },
      {
        "id": "light_bulb",
        "img": "things/inv_bulb",
        "emoji": "💡",
        "label": {
          "uk": "Електрична лампочка",
          "en": "The light bulb",
          "pl": "Żarówka"
        }
      },
      {
        "id": "telephone",
        "img": "things/inv_telephone",
        "emoji": "☎️",
        "label": {
          "uk": "Телефон",
          "en": "The telephone",
          "pl": "Telefon"
        }
      },
      {
        "id": "telescope",
        "img": "things/inv_telescope",
        "emoji": "🔭",
        "label": {
          "uk": "Телескоп",
          "en": "The telescope",
          "pl": "Teleskop"
        }
      },
      {
        "id": "microscope",
        "emoji": "🔬",
        "label": {
          "uk": "Мікроскоп",
          "en": "The microscope",
          "pl": "Mikroskop"
        }
      },
      {
        "id": "steam_train",
        "img": "things/inv_train",
        "emoji": "🚂",
        "label": {
          "uk": "Паровоз",
          "en": "The steam locomotive",
          "pl": "Parowóz"
        }
      },
      {
        "id": "airplane",
        "img": "things/inv_plane",
        "emoji": "✈️",
        "label": {
          "uk": "Літак",
          "en": "The aeroplane",
          "pl": "Samolot"
        }
      },
      {
        "id": "internet",
        "img": "things/inv_web",
        "emoji": "🌐",
        "label": {
          "uk": "Інтернет",
          "en": "The internet",
          "pl": "Internet"
        }
      }
    ],
    "correctId": "thermometer",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Цей прилад вимірює, наскільки тепло або холодно.",
          "en": "This device measures how warm or cold it is.",
          "pl": "To urządzenie mierzy, jak jest ciepło lub zimno."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Фаренгейт першим налив у нього ртуть.",
          "en": "Fahrenheit was the first to fill it with mercury.",
          "pl": "Fahrenheit jako pierwszy napełnił go rtęcią."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Ртутний термометр.",
          "en": "Four cards are left — The mercury thermometer is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Termometr rtęciowy."
        }
      }
    ]
  },
  {
    "id": "T0018",
    "key": "world_inv:match_internet_paper_thermometer",
    "level": 3,
    "category": "medicine_science_it",
    "mechanic": "UI_DRAG_MATCH",
    "prompt": {
      "uk": "З’єднай кожен винахід із тим, хто чи де його придумав",
      "en": "Match each invention with who or where it was thought up",
      "pl": "Połącz każdy wynalazek z tym, kto lub gdzie go wymyślił"
    },
    "items": [
      {
        "id": "thermometer",
        "emoji": "🌡️",
        "label": {
          "uk": "Ртутний термометр",
          "en": "The mercury thermometer",
          "pl": "Termometr rtęciowy"
        }
      },
      {
        "id": "internet",
        "emoji": "🌐",
        "label": {
          "uk": "Інтернет",
          "en": "The internet",
          "pl": "Internet"
        }
      },
      {
        "id": "paper",
        "emoji": "📜",
        "label": {
          "uk": "Папір",
          "en": "Paper",
          "pl": "Papier"
        }
      }
    ],
    "slots": [
      {
        "id": "slot_thermometer",
        "emoji": "🌡️",
        "label": {
          "uk": "Даніель Фаренгейт",
          "en": "Daniel Fahrenheit",
          "pl": "Daniel Fahrenheit"
        }
      },
      {
        "id": "slot_internet",
        "emoji": "💻",
        "label": {
          "uk": "перша мережа комп’ютерів у США",
          "en": "the first computer network in the USA",
          "pl": "pierwsza sieć komputerów w USA"
        }
      },
      {
        "id": "slot_paper",
        "emoji": "🌳",
        "label": {
          "uk": "Цай Лунь, Стародавній Китай",
          "en": "Cai Lun, Ancient China",
          "pl": "Cai Lun, starożytne Chiny"
        }
      }
    ],
    "pairs": {
      "thermometer": "slot_thermometer",
      "internet": "slot_internet",
      "paper": "slot_paper"
    },
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Згадай, хто придумав кожну річ і в якій країні.",
          "en": "Think who thought up each thing and in which country.",
          "pl": "Pomyśl, kto wymyślił każdą rzecz i w jakim kraju."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей прилад вимірює, наскільки тепло або холодно.",
          "en": "This device measures how warm or cold it is.",
          "pl": "To urządzenie mierzy, jak jest ciepło lub zimno."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:thermometer,slot_thermometer",
        "text": {
          "uk": "Перша пара світиться: Ртутний термометр — Даніель Фаренгейт.",
          "en": "The first pair is glowing: The mercury thermometer — Daniel Fahrenheit.",
          "pl": "Pierwsza para świeci: Termometr rtęciowy — Daniel Fahrenheit."
        }
      }
    ]
  },
  {
    "id": "T0019",
    "key": "world_inv:chrono_printing_press_thermometer_airplane",
    "level": 3,
    "category": "ancient_mechanics",
    "mechanic": "UI_CHRONO_SEQUENCE",
    "prompt": {
      "uk": "Розстав винаходи на часовій лінії: від найдавнішого до найновішого",
      "en": "Place the inventions on the timeline from the earliest to the latest",
      "pl": "Ułóż wynalazki na osi czasu: od najdawniejszego do najnowszego"
    },
    "timelineTheme": "history_portal",
    "ends": {
      "uk": [
        "Найдавніше",
        "Найновіше"
      ],
      "en": [
        "Earliest",
        "Latest"
      ],
      "pl": [
        "Najdawniej",
        "Najnowsze"
      ]
    },
    "cards": [
      {
        "id": "printing_press",
        "emoji": "📖",
        "label": {
          "uk": "Друкарський верстат",
          "en": "The printing press",
          "pl": "Prasa drukarska"
        }
      },
      {
        "id": "thermometer",
        "emoji": "🌡️",
        "label": {
          "uk": "Ртутний термометр",
          "en": "The mercury thermometer",
          "pl": "Termometr rtęciowy"
        }
      },
      {
        "id": "airplane",
        "emoji": "✈️",
        "label": {
          "uk": "Літак",
          "en": "The aeroplane",
          "pl": "Samolot"
        }
      }
    ],
    "initial": [
      "airplane",
      "printing_press",
      "thermometer"
    ],
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, що з’явилося найдавніше, а що — найпізніше.",
          "en": "Think which came first and which came last.",
          "pl": "Pomyśl, co pojawiło się najdawniej, a co najpóźniej."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Роки винаходу: Літак — 1903, Друкарський верстат — бл. 1440, Ртутний термометр — 1714.",
          "en": "Years of invention: The aeroplane — 1903, The printing press — c. 1440, The mercury thermometer — 1714.",
          "pl": "Lata wynalezienia: Samolot — 1903, Prasa drukarska — ok. 1440, Termometr rtęciowy — 1714."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:slot_1,printing_press",
        "text": {
          "uk": "Перша картка на осі — Друкарський верстат.",
          "en": "The first card on the timeline is The printing press.",
          "pl": "Pierwsza karta na osi to Prasa drukarska."
        }
      }
    ]
  },
  {
    "id": "T0020",
    "key": "world_inv:sort_thermometer",
    "level": 3,
    "category": "medicine_science_it",
    "mechanic": "UI_SORTER_BINS",
    "prompt": {
      "uk": "У яку скриньку покласти картку «Ртутний термометр»?",
      "en": "Which box does the card “The mercury thermometer” go in?",
      "pl": "Do którego pudełka włożyć kartę „Termometr rtęciowy”?"
    },
    "item": {
      "id": "thermometer",
      "emoji": "🌡️",
      "label": {
        "uk": "Ртутний термометр",
        "en": "The mercury thermometer",
        "pl": "Termometr rtęciowy"
      }
    },
    "bins": [
      {
        "id": "move",
        "emoji": "🚗",
        "label": {
          "uk": "Транспорт і подорожі",
          "en": "Transport and travel",
          "pl": "Transport i podróże"
        }
      },
      {
        "id": "talk",
        "emoji": "📞",
        "label": {
          "uk": "Зв’язок і знання",
          "en": "Communication and knowledge",
          "pl": "Łączność i wiedza"
        }
      },
      {
        "id": "see",
        "emoji": "🔬",
        "label": {
          "uk": "Наука й вимірювання",
          "en": "Science and measuring",
          "pl": "Nauka i pomiary"
        }
      },
      {
        "id": "home",
        "emoji": "🏠",
        "label": {
          "uk": "Дім і енергія",
          "en": "Home and energy",
          "pl": "Dom i energia"
        }
      }
    ],
    "correctBinId": "see",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, для чого цей винахід потрібен людям.",
          "en": "Think what people use this invention for.",
          "pl": "Pomyśl, do czego ludzie używają tego wynalazku."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей прилад вимірює, наскільки тепло або холодно.",
          "en": "This device measures how warm or cold it is.",
          "pl": "To urządzenie mierzy, jak jest ciepło lub zimno."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": null,
        "text": {
          "uk": "Цей винахід — у скриньці «Наука й вимірювання».",
          "en": "This invention goes in the box “Science and measuring”.",
          "pl": "Ten wynalazek trafia do pudełka „Nauka i pomiary”."
        }
      }
    ]
  }
]
```

## Рівень 4 — Громовідвід
```json
[
  {
    "id": "T0021",
    "key": "world_inv:mystery_lightning_rod",
    "level": 4,
    "category": "ancient_mechanics",
    "mechanic": "UI_MYSTERY_CASE",
    "caseTheme": "lab",
    "prompt": {
      "uk": "Відкрий валізу винахідника: на який винахід указують ці три підказки?",
      "en": "Open the inventor’s case: which invention do these three clues point to?",
      "pl": "Otwórz walizkę wynalazcy: na jaki wynalazek wskazują te trzy poszlaki?"
    },
    "clues": [
      {
        "id": "clue_1",
        "emoji": "🪁",
        "label": {
          "uk": "Повітряний змій під час грози",
          "en": "A kite in a thunderstorm",
          "pl": "Latawiec podczas burzy"
        }
      },
      {
        "id": "clue_2",
        "emoji": "🏠",
        "label": {
          "uk": "Металевий стрижень на даху",
          "en": "A metal rod on a roof",
          "pl": "Metalowy pręt na dachu"
        }
      },
      {
        "id": "clue_3",
        "emoji": "🌩️",
        "label": {
          "uk": "Блискавка",
          "en": "A flash of lightning",
          "pl": "Błyskawica"
        }
      }
    ],
    "options": [
      {
        "id": "telephone",
        "img": "things/inv_telephone",
        "emoji": "☎️",
        "label": {
          "uk": "Телефон",
          "en": "The telephone",
          "pl": "Telefon"
        }
      },
      {
        "id": "airplane",
        "img": "things/inv_plane",
        "emoji": "✈️",
        "label": {
          "uk": "Літак",
          "en": "The aeroplane",
          "pl": "Samolot"
        }
      },
      {
        "id": "microscope",
        "emoji": "🔬",
        "label": {
          "uk": "Мікроскоп",
          "en": "The microscope",
          "pl": "Mikroskop"
        }
      },
      {
        "id": "wheel",
        "emoji": "🛞",
        "label": {
          "uk": "Колесо",
          "en": "The wheel",
          "pl": "Koło"
        }
      },
      {
        "id": "internet",
        "img": "things/inv_web",
        "emoji": "🌐",
        "label": {
          "uk": "Інтернет",
          "en": "The internet",
          "pl": "Internet"
        }
      },
      {
        "id": "telescope",
        "img": "things/inv_telescope",
        "emoji": "🔭",
        "label": {
          "uk": "Телескоп",
          "en": "The telescope",
          "pl": "Teleskop"
        }
      },
      {
        "id": "compass",
        "emoji": "🧭",
        "label": {
          "uk": "Компас",
          "en": "The compass",
          "pl": "Kompas"
        }
      },
      {
        "id": "thermometer",
        "emoji": "🌡️",
        "label": {
          "uk": "Ртутний термометр",
          "en": "The mercury thermometer",
          "pl": "Termometr rtęciowy"
        }
      },
      {
        "id": "lightning_rod",
        "emoji": "⚡",
        "label": {
          "uk": "Громовідвід",
          "en": "The lightning rod",
          "pl": "Piorunochron"
        }
      }
    ],
    "correctId": "lightning_rod",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:clue_1",
        "text": {
          "uk": "Цей винахід береже будинки під час грози.",
          "en": "This invention keeps houses safe in a thunderstorm.",
          "pl": "Ten wynalazek chroni domy podczas burzy."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "pulse:clue_2,clue_3",
        "text": {
          "uk": "Його придумав американець, що запускав змія в грозу.",
          "en": "It was thought up by an American who flew a kite in a storm.",
          "pl": "Wymyślił go Amerykanin, który puszczał latawiec w czasie burzy."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Громовідвід.",
          "en": "Four cards are left — The lightning rod is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Piorunochron."
        }
      }
    ]
  },
  {
    "id": "T0022",
    "key": "world_inv:what_lightning_rod",
    "level": 4,
    "category": "ancient_mechanics",
    "mechanic": "UI_GRID_CHOICE",
    "prompt": {
      "uk": "Який винахід пов’язаний із цим: Бенджамін Франклін?",
      "en": "Which invention goes with this: Benjamin Franklin?",
      "pl": "Który wynalazek wiąże się z tym: Benjamin Franklin?"
    },
    "options": [
      {
        "id": "steam_train",
        "img": "things/inv_train",
        "emoji": "🚂",
        "label": {
          "uk": "Паровоз",
          "en": "The steam locomotive",
          "pl": "Parowóz"
        }
      },
      {
        "id": "compass",
        "emoji": "🧭",
        "label": {
          "uk": "Компас",
          "en": "The compass",
          "pl": "Kompas"
        }
      },
      {
        "id": "paper",
        "emoji": "📜",
        "label": {
          "uk": "Папір",
          "en": "Paper",
          "pl": "Papier"
        }
      },
      {
        "id": "wheel",
        "emoji": "🛞",
        "label": {
          "uk": "Колесо",
          "en": "The wheel",
          "pl": "Koło"
        }
      },
      {
        "id": "internet",
        "img": "things/inv_web",
        "emoji": "🌐",
        "label": {
          "uk": "Інтернет",
          "en": "The internet",
          "pl": "Internet"
        }
      },
      {
        "id": "microscope",
        "emoji": "🔬",
        "label": {
          "uk": "Мікроскоп",
          "en": "The microscope",
          "pl": "Mikroskop"
        }
      },
      {
        "id": "lightning_rod",
        "emoji": "⚡",
        "label": {
          "uk": "Громовідвід",
          "en": "The lightning rod",
          "pl": "Piorunochron"
        }
      },
      {
        "id": "thermometer",
        "emoji": "🌡️",
        "label": {
          "uk": "Ртутний термометр",
          "en": "The mercury thermometer",
          "pl": "Termometr rtęciowy"
        }
      },
      {
        "id": "light_bulb",
        "img": "things/inv_bulb",
        "emoji": "💡",
        "label": {
          "uk": "Електрична лампочка",
          "en": "The light bulb",
          "pl": "Żarówka"
        }
      }
    ],
    "correctId": "lightning_rod",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Цей винахід береже будинки під час грози.",
          "en": "This invention keeps houses safe in a thunderstorm.",
          "pl": "Ten wynalazek chroni domy podczas burzy."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Його придумав американець, що запускав змія в грозу.",
          "en": "It was thought up by an American who flew a kite in a storm.",
          "pl": "Wymyślił go Amerykanin, który puszczał latawiec w czasie burzy."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Громовідвід.",
          "en": "Four cards are left — The lightning rod is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Piorunochron."
        }
      }
    ]
  },
  {
    "id": "T0023",
    "key": "world_inv:match_lightning_rod_paper_printing_press",
    "level": 4,
    "category": "ancient_mechanics",
    "mechanic": "UI_DRAG_MATCH",
    "prompt": {
      "uk": "З’єднай кожен винахід із тим, хто чи де його придумав",
      "en": "Match each invention with who or where it was thought up",
      "pl": "Połącz każdy wynalazek z tym, kto lub gdzie go wymyślił"
    },
    "items": [
      {
        "id": "lightning_rod",
        "emoji": "⚡",
        "label": {
          "uk": "Громовідвід",
          "en": "The lightning rod",
          "pl": "Piorunochron"
        }
      },
      {
        "id": "paper",
        "emoji": "📜",
        "label": {
          "uk": "Папір",
          "en": "Paper",
          "pl": "Papier"
        }
      },
      {
        "id": "printing_press",
        "emoji": "📖",
        "label": {
          "uk": "Друкарський верстат",
          "en": "The printing press",
          "pl": "Prasa drukarska"
        }
      }
    ],
    "slots": [
      {
        "id": "slot_printing_press",
        "emoji": "🔤",
        "label": {
          "uk": "Йоганн Гутенберг",
          "en": "Johannes Gutenberg",
          "pl": "Jan Gutenberg"
        }
      },
      {
        "id": "slot_lightning_rod",
        "emoji": "🪁",
        "label": {
          "uk": "Бенджамін Франклін",
          "en": "Benjamin Franklin",
          "pl": "Benjamin Franklin"
        }
      },
      {
        "id": "slot_paper",
        "emoji": "🌳",
        "label": {
          "uk": "Цай Лунь, Стародавній Китай",
          "en": "Cai Lun, Ancient China",
          "pl": "Cai Lun, starożytne Chiny"
        }
      }
    ],
    "pairs": {
      "lightning_rod": "slot_lightning_rod",
      "paper": "slot_paper",
      "printing_press": "slot_printing_press"
    },
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Згадай, хто придумав кожну річ і в якій країні.",
          "en": "Think who thought up each thing and in which country.",
          "pl": "Pomyśl, kto wymyślił każdą rzecz i w jakim kraju."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей винахід береже будинки під час грози.",
          "en": "This invention keeps houses safe in a thunderstorm.",
          "pl": "Ten wynalazek chroni domy podczas burzy."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:lightning_rod,slot_lightning_rod",
        "text": {
          "uk": "Перша пара світиться: Громовідвід — Бенджамін Франклін.",
          "en": "The first pair is glowing: The lightning rod — Benjamin Franklin.",
          "pl": "Pierwsza para świeci: Piorunochron — Benjamin Franklin."
        }
      }
    ]
  },
  {
    "id": "T0024",
    "key": "world_inv:chrono_compass_lightning_rod_telephone",
    "level": 4,
    "category": "ancient_mechanics",
    "mechanic": "UI_CHRONO_SEQUENCE",
    "prompt": {
      "uk": "Розстав винаходи на часовій лінії: від найдавнішого до найновішого",
      "en": "Place the inventions on the timeline from the earliest to the latest",
      "pl": "Ułóż wynalazki na osi czasu: od najdawniejszego do najnowszego"
    },
    "timelineTheme": "history_portal",
    "ends": {
      "uk": [
        "Найдавніше",
        "Найновіше"
      ],
      "en": [
        "Earliest",
        "Latest"
      ],
      "pl": [
        "Najdawniej",
        "Najnowsze"
      ]
    },
    "cards": [
      {
        "id": "compass",
        "emoji": "🧭",
        "label": {
          "uk": "Компас",
          "en": "The compass",
          "pl": "Kompas"
        }
      },
      {
        "id": "lightning_rod",
        "emoji": "⚡",
        "label": {
          "uk": "Громовідвід",
          "en": "The lightning rod",
          "pl": "Piorunochron"
        }
      },
      {
        "id": "telephone",
        "emoji": "☎️",
        "label": {
          "uk": "Телефон",
          "en": "The telephone",
          "pl": "Telefon"
        }
      }
    ],
    "initial": [
      "telephone",
      "lightning_rod",
      "compass"
    ],
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, що з’явилося найдавніше, а що — найпізніше.",
          "en": "Think which came first and which came last.",
          "pl": "Pomyśl, co pojawiło się najdawniej, a co najpóźniej."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Роки винаходу: Телефон — 1876, Громовідвід — 1752, Компас — бл. 1100.",
          "en": "Years of invention: The telephone — 1876, The lightning rod — 1752, The compass — c. 1100.",
          "pl": "Lata wynalezienia: Telefon — 1876, Piorunochron — 1752, Kompas — ok. 1100."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:slot_1,compass",
        "text": {
          "uk": "Перша картка на осі — Компас.",
          "en": "The first card on the timeline is The compass.",
          "pl": "Pierwsza karta na osi to Kompas."
        }
      }
    ]
  },
  {
    "id": "T0025",
    "key": "world_inv:sort_lightning_rod",
    "level": 4,
    "category": "ancient_mechanics",
    "mechanic": "UI_SORTER_BINS",
    "prompt": {
      "uk": "У яку скриньку покласти картку «Громовідвід»?",
      "en": "Which box does the card “The lightning rod” go in?",
      "pl": "Do którego pudełka włożyć kartę „Piorunochron”?"
    },
    "item": {
      "id": "lightning_rod",
      "emoji": "⚡",
      "label": {
        "uk": "Громовідвід",
        "en": "The lightning rod",
        "pl": "Piorunochron"
      }
    },
    "bins": [
      {
        "id": "move",
        "emoji": "🚗",
        "label": {
          "uk": "Транспорт і подорожі",
          "en": "Transport and travel",
          "pl": "Transport i podróże"
        }
      },
      {
        "id": "talk",
        "emoji": "📞",
        "label": {
          "uk": "Зв’язок і знання",
          "en": "Communication and knowledge",
          "pl": "Łączność i wiedza"
        }
      },
      {
        "id": "see",
        "emoji": "🔬",
        "label": {
          "uk": "Наука й вимірювання",
          "en": "Science and measuring",
          "pl": "Nauka i pomiary"
        }
      },
      {
        "id": "home",
        "emoji": "🏠",
        "label": {
          "uk": "Дім і енергія",
          "en": "Home and energy",
          "pl": "Dom i energia"
        }
      }
    ],
    "correctBinId": "home",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, для чого цей винахід потрібен людям.",
          "en": "Think what people use this invention for.",
          "pl": "Pomyśl, do czego ludzie używają tego wynalazku."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей винахід береже будинки під час грози.",
          "en": "This invention keeps houses safe in a thunderstorm.",
          "pl": "Ten wynalazek chroni domy podczas burzy."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": null,
        "text": {
          "uk": "Цей винахід — у скриньці «Дім і енергія».",
          "en": "This invention goes in the box “Home and energy”.",
          "pl": "Ten wynalazek trafia do pudełka „Dom i energia”."
        }
      }
    ]
  }
]
```

## Рівень 5 — Повітряна куля
```json
[
  {
    "id": "T0026",
    "key": "world_inv:mystery_balloon",
    "level": 5,
    "category": "energy_transport",
    "mechanic": "UI_MYSTERY_CASE",
    "caseTheme": "suitcase",
    "prompt": {
      "uk": "Відкрий валізу винахідника: на який винахід указують ці три підказки?",
      "en": "Open the inventor’s case: which invention do these three clues point to?",
      "pl": "Otwórz walizkę wynalazcy: na jaki wynalazek wskazują te trzy poszlaki?"
    },
    "clues": [
      {
        "id": "clue_1",
        "emoji": "🔥",
        "label": {
          "uk": "Гаряче повітря",
          "en": "Hot air",
          "pl": "Gorące powietrze"
        }
      },
      {
        "id": "clue_2",
        "emoji": "🧺",
        "label": {
          "uk": "Кошик під кулею",
          "en": "A basket under the balloon",
          "pl": "Kosz pod balonem"
        }
      },
      {
        "id": "clue_3",
        "emoji": "🐑",
        "label": {
          "uk": "Вівця, качка й півень — перші пасажири",
          "en": "A sheep, a duck and a rooster — the first passengers",
          "pl": "Owca, kaczka i kogut — pierwsi pasażerowie"
        }
      }
    ],
    "options": [
      {
        "id": "thermometer",
        "emoji": "🌡️",
        "label": {
          "uk": "Ртутний термометр",
          "en": "The mercury thermometer",
          "pl": "Termometr rtęciowy"
        }
      },
      {
        "id": "telescope",
        "img": "things/inv_telescope",
        "emoji": "🔭",
        "label": {
          "uk": "Телескоп",
          "en": "The telescope",
          "pl": "Teleskop"
        }
      },
      {
        "id": "lightning_rod",
        "emoji": "⚡",
        "label": {
          "uk": "Громовідвід",
          "en": "The lightning rod",
          "pl": "Piorunochron"
        }
      },
      {
        "id": "light_bulb",
        "img": "things/inv_bulb",
        "emoji": "💡",
        "label": {
          "uk": "Електрична лампочка",
          "en": "The light bulb",
          "pl": "Żarówka"
        }
      },
      {
        "id": "wheel",
        "emoji": "🛞",
        "label": {
          "uk": "Колесо",
          "en": "The wheel",
          "pl": "Koło"
        }
      },
      {
        "id": "balloon",
        "emoji": "🎈",
        "label": {
          "uk": "Повітряна куля",
          "en": "The hot-air balloon",
          "pl": "Balon na ogrzane powietrze"
        }
      },
      {
        "id": "microscope",
        "emoji": "🔬",
        "label": {
          "uk": "Мікроскоп",
          "en": "The microscope",
          "pl": "Mikroskop"
        }
      },
      {
        "id": "airplane",
        "img": "things/inv_plane",
        "emoji": "✈️",
        "label": {
          "uk": "Літак",
          "en": "The aeroplane",
          "pl": "Samolot"
        }
      },
      {
        "id": "compass",
        "emoji": "🧭",
        "label": {
          "uk": "Компас",
          "en": "The compass",
          "pl": "Kompas"
        }
      }
    ],
    "correctId": "balloon",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:clue_1",
        "text": {
          "uk": "Цей винахід піднімає людей у небо гарячим повітрям.",
          "en": "This invention lifts people into the sky with hot air.",
          "pl": "Ten wynalazek unosi ludzi w niebo gorącym powietrzem."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "pulse:clue_2,clue_3",
        "text": {
          "uk": "Першими пасажирами були вівця, качка й півень.",
          "en": "Its first passengers were a sheep, a duck and a rooster.",
          "pl": "Pierwszymi pasażerami były owca, kaczka i kogut."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Повітряна куля.",
          "en": "Four cards are left — The hot-air balloon is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Balon na ogrzane powietrze."
        }
      }
    ]
  },
  {
    "id": "T0027",
    "key": "world_inv:what_balloon",
    "level": 5,
    "category": "energy_transport",
    "mechanic": "UI_GRID_CHOICE",
    "prompt": {
      "uk": "Який винахід пов’язаний із цим: брати Монгольф’є?",
      "en": "Which invention goes with this: the Montgolfier brothers?",
      "pl": "Który wynalazek wiąże się z tym: bracia Montgolfier?"
    },
    "options": [
      {
        "id": "thermometer",
        "emoji": "🌡️",
        "label": {
          "uk": "Ртутний термометр",
          "en": "The mercury thermometer",
          "pl": "Termometr rtęciowy"
        }
      },
      {
        "id": "telescope",
        "img": "things/inv_telescope",
        "emoji": "🔭",
        "label": {
          "uk": "Телескоп",
          "en": "The telescope",
          "pl": "Teleskop"
        }
      },
      {
        "id": "compass",
        "emoji": "🧭",
        "label": {
          "uk": "Компас",
          "en": "The compass",
          "pl": "Kompas"
        }
      },
      {
        "id": "airplane",
        "img": "things/inv_plane",
        "emoji": "✈️",
        "label": {
          "uk": "Літак",
          "en": "The aeroplane",
          "pl": "Samolot"
        }
      },
      {
        "id": "lightning_rod",
        "emoji": "⚡",
        "label": {
          "uk": "Громовідвід",
          "en": "The lightning rod",
          "pl": "Piorunochron"
        }
      },
      {
        "id": "microscope",
        "emoji": "🔬",
        "label": {
          "uk": "Мікроскоп",
          "en": "The microscope",
          "pl": "Mikroskop"
        }
      },
      {
        "id": "balloon",
        "emoji": "🎈",
        "label": {
          "uk": "Повітряна куля",
          "en": "The hot-air balloon",
          "pl": "Balon na ogrzane powietrze"
        }
      },
      {
        "id": "steam_train",
        "img": "things/inv_train",
        "emoji": "🚂",
        "label": {
          "uk": "Паровоз",
          "en": "The steam locomotive",
          "pl": "Parowóz"
        }
      },
      {
        "id": "telephone",
        "img": "things/inv_telephone",
        "emoji": "☎️",
        "label": {
          "uk": "Телефон",
          "en": "The telephone",
          "pl": "Telefon"
        }
      }
    ],
    "correctId": "balloon",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Цей винахід піднімає людей у небо гарячим повітрям.",
          "en": "This invention lifts people into the sky with hot air.",
          "pl": "Ten wynalazek unosi ludzi w niebo gorącym powietrzem."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Першими пасажирами були вівця, качка й півень.",
          "en": "Its first passengers were a sheep, a duck and a rooster.",
          "pl": "Pierwszymi pasażerami były owca, kaczka i kogut."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Повітряна куля.",
          "en": "Four cards are left — The hot-air balloon is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Balon na ogrzane powietrze."
        }
      }
    ]
  },
  {
    "id": "T0028",
    "key": "world_inv:match_balloon_paper_telephone",
    "level": 5,
    "category": "energy_transport",
    "mechanic": "UI_DRAG_MATCH",
    "prompt": {
      "uk": "З’єднай кожен винахід із тим, хто чи де його придумав",
      "en": "Match each invention with who or where it was thought up",
      "pl": "Połącz każdy wynalazek z tym, kto lub gdzie go wymyślił"
    },
    "items": [
      {
        "id": "balloon",
        "emoji": "🎈",
        "label": {
          "uk": "Повітряна куля",
          "en": "The hot-air balloon",
          "pl": "Balon na ogrzane powietrze"
        }
      },
      {
        "id": "telephone",
        "emoji": "☎️",
        "label": {
          "uk": "Телефон",
          "en": "The telephone",
          "pl": "Telefon"
        }
      },
      {
        "id": "paper",
        "emoji": "📜",
        "label": {
          "uk": "Папір",
          "en": "Paper",
          "pl": "Papier"
        }
      }
    ],
    "slots": [
      {
        "id": "slot_telephone",
        "emoji": "🗣️",
        "label": {
          "uk": "Александер Грем Белл",
          "en": "Alexander Graham Bell",
          "pl": "Alexander Graham Bell"
        }
      },
      {
        "id": "slot_balloon",
        "emoji": "🔥",
        "label": {
          "uk": "брати Монгольф’є",
          "en": "the Montgolfier brothers",
          "pl": "bracia Montgolfier"
        }
      },
      {
        "id": "slot_paper",
        "emoji": "🌳",
        "label": {
          "uk": "Цай Лунь, Стародавній Китай",
          "en": "Cai Lun, Ancient China",
          "pl": "Cai Lun, starożytne Chiny"
        }
      }
    ],
    "pairs": {
      "balloon": "slot_balloon",
      "telephone": "slot_telephone",
      "paper": "slot_paper"
    },
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Згадай, хто придумав кожну річ і в якій країні.",
          "en": "Think who thought up each thing and in which country.",
          "pl": "Pomyśl, kto wymyślił każdą rzecz i w jakim kraju."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей винахід піднімає людей у небо гарячим повітрям.",
          "en": "This invention lifts people into the sky with hot air.",
          "pl": "Ten wynalazek unosi ludzi w niebo gorącym powietrzem."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:balloon,slot_balloon",
        "text": {
          "uk": "Перша пара світиться: Повітряна куля — брати Монгольф’є.",
          "en": "The first pair is glowing: The hot-air balloon — the Montgolfier brothers.",
          "pl": "Pierwsza para świeci: Balon na ogrzane powietrze — bracia Montgolfier."
        }
      }
    ]
  },
  {
    "id": "T0029",
    "key": "world_inv:chrono_printing_press_thermometer_balloon",
    "level": 5,
    "category": "ancient_mechanics",
    "mechanic": "UI_CHRONO_SEQUENCE",
    "prompt": {
      "uk": "Розстав винаходи на часовій лінії: від найдавнішого до найновішого",
      "en": "Place the inventions on the timeline from the earliest to the latest",
      "pl": "Ułóż wynalazki na osi czasu: od najdawniejszego do najnowszego"
    },
    "timelineTheme": "history_portal",
    "ends": {
      "uk": [
        "Найдавніше",
        "Найновіше"
      ],
      "en": [
        "Earliest",
        "Latest"
      ],
      "pl": [
        "Najdawniej",
        "Najnowsze"
      ]
    },
    "cards": [
      {
        "id": "printing_press",
        "emoji": "📖",
        "label": {
          "uk": "Друкарський верстат",
          "en": "The printing press",
          "pl": "Prasa drukarska"
        }
      },
      {
        "id": "thermometer",
        "emoji": "🌡️",
        "label": {
          "uk": "Ртутний термометр",
          "en": "The mercury thermometer",
          "pl": "Termometr rtęciowy"
        }
      },
      {
        "id": "balloon",
        "emoji": "🎈",
        "label": {
          "uk": "Повітряна куля",
          "en": "The hot-air balloon",
          "pl": "Balon na ogrzane powietrze"
        }
      }
    ],
    "initial": [
      "thermometer",
      "printing_press",
      "balloon"
    ],
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, що з’явилося найдавніше, а що — найпізніше.",
          "en": "Think which came first and which came last.",
          "pl": "Pomyśl, co pojawiło się najdawniej, a co najpóźniej."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Роки винаходу: Ртутний термометр — 1714, Друкарський верстат — бл. 1440, Повітряна куля — 1783.",
          "en": "Years of invention: The mercury thermometer — 1714, The printing press — c. 1440, The hot-air balloon — 1783.",
          "pl": "Lata wynalezienia: Termometr rtęciowy — 1714, Prasa drukarska — ok. 1440, Balon na ogrzane powietrze — 1783."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:slot_1,printing_press",
        "text": {
          "uk": "Перша картка на осі — Друкарський верстат.",
          "en": "The first card on the timeline is The printing press.",
          "pl": "Pierwsza karta na osi to Prasa drukarska."
        }
      }
    ]
  },
  {
    "id": "T0030",
    "key": "world_inv:sort_balloon",
    "level": 5,
    "category": "energy_transport",
    "mechanic": "UI_SORTER_BINS",
    "prompt": {
      "uk": "У яку скриньку покласти картку «Повітряна куля»?",
      "en": "Which box does the card “The hot-air balloon” go in?",
      "pl": "Do którego pudełka włożyć kartę „Balon na ogrzane powietrze”?"
    },
    "item": {
      "id": "balloon",
      "emoji": "🎈",
      "label": {
        "uk": "Повітряна куля",
        "en": "The hot-air balloon",
        "pl": "Balon na ogrzane powietrze"
      }
    },
    "bins": [
      {
        "id": "move",
        "emoji": "🚗",
        "label": {
          "uk": "Транспорт і подорожі",
          "en": "Transport and travel",
          "pl": "Transport i podróże"
        }
      },
      {
        "id": "talk",
        "emoji": "📞",
        "label": {
          "uk": "Зв’язок і знання",
          "en": "Communication and knowledge",
          "pl": "Łączność i wiedza"
        }
      },
      {
        "id": "see",
        "emoji": "🔬",
        "label": {
          "uk": "Наука й вимірювання",
          "en": "Science and measuring",
          "pl": "Nauka i pomiary"
        }
      },
      {
        "id": "home",
        "emoji": "🏠",
        "label": {
          "uk": "Дім і енергія",
          "en": "Home and energy",
          "pl": "Dom i energia"
        }
      }
    ],
    "correctBinId": "move",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, для чого цей винахід потрібен людям.",
          "en": "Think what people use this invention for.",
          "pl": "Pomyśl, do czego ludzie używają tego wynalazku."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей винахід піднімає людей у небо гарячим повітрям.",
          "en": "This invention lifts people into the sky with hot air.",
          "pl": "Ten wynalazek unosi ludzi w niebo gorącym powietrzem."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": null,
        "text": {
          "uk": "Цей винахід — у скриньці «Транспорт і подорожі».",
          "en": "This invention goes in the box “Transport and travel”.",
          "pl": "Ten wynalazek trafia do pudełka „Transport i podróże”."
        }
      }
    ]
  }
]
```

## Рівень 6 — Фотографія
```json
[
  {
    "id": "T0031",
    "key": "world_inv:mystery_camera",
    "level": 6,
    "category": "communication_media",
    "mechanic": "UI_MYSTERY_CASE",
    "caseTheme": "suitcase",
    "prompt": {
      "uk": "Відкрий валізу винахідника: на який винахід указують ці три підказки?",
      "en": "Open the inventor’s case: which invention do these three clues point to?",
      "pl": "Otwórz walizkę wynalazcy: na jaki wynalazek wskazują te trzy poszlaki?"
    },
    "clues": [
      {
        "id": "clue_1",
        "emoji": "📦",
        "label": {
          "uk": "Темна скринька з отвором",
          "en": "A dark box with a hole",
          "pl": "Ciemne pudełko z otworem"
        }
      },
      {
        "id": "clue_2",
        "emoji": "☀️",
        "label": {
          "uk": "Багато годин сонячного світла",
          "en": "Many hours of sunlight",
          "pl": "Wiele godzin światła słonecznego"
        }
      },
      {
        "id": "clue_3",
        "emoji": "🖼️",
        "label": {
          "uk": "Перший знімок із вікна",
          "en": "The first picture taken from a window",
          "pl": "Pierwsze zdjęcie zrobione z okna"
        }
      }
    ],
    "options": [
      {
        "id": "lightning_rod",
        "emoji": "⚡",
        "label": {
          "uk": "Громовідвід",
          "en": "The lightning rod",
          "pl": "Piorunochron"
        }
      },
      {
        "id": "camera",
        "emoji": "📷",
        "label": {
          "uk": "Фотографія",
          "en": "Photography",
          "pl": "Fotografia"
        }
      },
      {
        "id": "light_bulb",
        "img": "things/inv_bulb",
        "emoji": "💡",
        "label": {
          "uk": "Електрична лампочка",
          "en": "The light bulb",
          "pl": "Żarówka"
        }
      },
      {
        "id": "internet",
        "img": "things/inv_web",
        "emoji": "🌐",
        "label": {
          "uk": "Інтернет",
          "en": "The internet",
          "pl": "Internet"
        }
      },
      {
        "id": "printing_press",
        "img": "things/inv_press",
        "emoji": "📖",
        "label": {
          "uk": "Друкарський верстат",
          "en": "The printing press",
          "pl": "Prasa drukarska"
        }
      },
      {
        "id": "microscope",
        "emoji": "🔬",
        "label": {
          "uk": "Мікроскоп",
          "en": "The microscope",
          "pl": "Mikroskop"
        }
      },
      {
        "id": "telephone",
        "img": "things/inv_telephone",
        "emoji": "☎️",
        "label": {
          "uk": "Телефон",
          "en": "The telephone",
          "pl": "Telefon"
        }
      },
      {
        "id": "balloon",
        "emoji": "🎈",
        "label": {
          "uk": "Повітряна куля",
          "en": "The hot-air balloon",
          "pl": "Balon na ogrzane powietrze"
        }
      },
      {
        "id": "thermometer",
        "emoji": "🌡️",
        "label": {
          "uk": "Ртутний термометр",
          "en": "The mercury thermometer",
          "pl": "Termometr rtęciowy"
        }
      }
    ],
    "correctId": "camera",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:clue_1",
        "text": {
          "uk": "Цей винахід зберігає те, що бачить око, на папері чи пластинці.",
          "en": "This invention keeps what the eye sees on paper or a plate.",
          "pl": "Ten wynalazek zatrzymuje to, co widzi oko, na papierze lub płytce."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "pulse:clue_2,clue_3",
        "text": {
          "uk": "Перший знімок у Франції робили кілька годин.",
          "en": "The first picture, in France, took several hours to make.",
          "pl": "Pierwsze zdjęcie we Francji robiono przez kilka godzin."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Фотографія.",
          "en": "Four cards are left — Photography is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Fotografia."
        }
      }
    ]
  },
  {
    "id": "T0032",
    "key": "world_inv:what_camera",
    "level": 6,
    "category": "communication_media",
    "mechanic": "UI_GRID_CHOICE",
    "prompt": {
      "uk": "Який винахід пов’язаний із цим: Нісефор Ньєпс?",
      "en": "Which invention goes with this: Nicéphore Niépce?",
      "pl": "Który wynalazek wiąże się z tym: Nicéphore Niépce?"
    },
    "options": [
      {
        "id": "microscope",
        "emoji": "🔬",
        "label": {
          "uk": "Мікроскоп",
          "en": "The microscope",
          "pl": "Mikroskop"
        }
      },
      {
        "id": "compass",
        "emoji": "🧭",
        "label": {
          "uk": "Компас",
          "en": "The compass",
          "pl": "Kompas"
        }
      },
      {
        "id": "printing_press",
        "img": "things/inv_press",
        "emoji": "📖",
        "label": {
          "uk": "Друкарський верстат",
          "en": "The printing press",
          "pl": "Prasa drukarska"
        }
      },
      {
        "id": "wheel",
        "emoji": "🛞",
        "label": {
          "uk": "Колесо",
          "en": "The wheel",
          "pl": "Koło"
        }
      },
      {
        "id": "balloon",
        "emoji": "🎈",
        "label": {
          "uk": "Повітряна куля",
          "en": "The hot-air balloon",
          "pl": "Balon na ogrzane powietrze"
        }
      },
      {
        "id": "thermometer",
        "emoji": "🌡️",
        "label": {
          "uk": "Ртутний термометр",
          "en": "The mercury thermometer",
          "pl": "Termometr rtęciowy"
        }
      },
      {
        "id": "internet",
        "img": "things/inv_web",
        "emoji": "🌐",
        "label": {
          "uk": "Інтернет",
          "en": "The internet",
          "pl": "Internet"
        }
      },
      {
        "id": "camera",
        "emoji": "📷",
        "label": {
          "uk": "Фотографія",
          "en": "Photography",
          "pl": "Fotografia"
        }
      },
      {
        "id": "lightning_rod",
        "emoji": "⚡",
        "label": {
          "uk": "Громовідвід",
          "en": "The lightning rod",
          "pl": "Piorunochron"
        }
      }
    ],
    "correctId": "camera",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Цей винахід зберігає те, що бачить око, на папері чи пластинці.",
          "en": "This invention keeps what the eye sees on paper or a plate.",
          "pl": "Ten wynalazek zatrzymuje to, co widzi oko, na papierze lub płytce."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Перший знімок у Франції робили кілька годин.",
          "en": "The first picture, in France, took several hours to make.",
          "pl": "Pierwsze zdjęcie we Francji robiono przez kilka godzin."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Фотографія.",
          "en": "Four cards are left — Photography is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Fotografia."
        }
      }
    ]
  },
  {
    "id": "T0033",
    "key": "world_inv:match_camera_steam_train_telephone",
    "level": 6,
    "category": "communication_media",
    "mechanic": "UI_DRAG_MATCH",
    "prompt": {
      "uk": "З’єднай кожен винахід із тим, хто чи де його придумав",
      "en": "Match each invention with who or where it was thought up",
      "pl": "Połącz każdy wynalazek z tym, kto lub gdzie go wymyślił"
    },
    "items": [
      {
        "id": "camera",
        "emoji": "📷",
        "label": {
          "uk": "Фотографія",
          "en": "Photography",
          "pl": "Fotografia"
        }
      },
      {
        "id": "telephone",
        "emoji": "☎️",
        "label": {
          "uk": "Телефон",
          "en": "The telephone",
          "pl": "Telefon"
        }
      },
      {
        "id": "steam_train",
        "emoji": "🚂",
        "label": {
          "uk": "Паровоз",
          "en": "The steam locomotive",
          "pl": "Parowóz"
        }
      }
    ],
    "slots": [
      {
        "id": "slot_telephone",
        "emoji": "🗣️",
        "label": {
          "uk": "Александер Грем Белл",
          "en": "Alexander Graham Bell",
          "pl": "Alexander Graham Bell"
        }
      },
      {
        "id": "slot_camera",
        "emoji": "📦",
        "label": {
          "uk": "Нісефор Ньєпс",
          "en": "Nicéphore Niépce",
          "pl": "Nicéphore Niépce"
        }
      },
      {
        "id": "slot_steam_train",
        "emoji": "🔥",
        "label": {
          "uk": "Джордж Стефенсон",
          "en": "George Stephenson",
          "pl": "George Stephenson"
        }
      }
    ],
    "pairs": {
      "camera": "slot_camera",
      "telephone": "slot_telephone",
      "steam_train": "slot_steam_train"
    },
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Згадай, хто придумав кожну річ і в якій країні.",
          "en": "Think who thought up each thing and in which country.",
          "pl": "Pomyśl, kto wymyślił każdą rzecz i w jakim kraju."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей винахід зберігає те, що бачить око, на папері чи пластинці.",
          "en": "This invention keeps what the eye sees on paper or a plate.",
          "pl": "Ten wynalazek zatrzymuje to, co widzi oko, na papierze lub płytce."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:camera,slot_camera",
        "text": {
          "uk": "Перша пара світиться: Фотографія — Нісефор Ньєпс.",
          "en": "The first pair is glowing: Photography — Nicéphore Niépce.",
          "pl": "Pierwsza para świeci: Fotografia — Nicéphore Niépce."
        }
      }
    ]
  },
  {
    "id": "T0034",
    "key": "world_inv:chrono_wheel_paper_camera",
    "level": 6,
    "category": "ancient_mechanics",
    "mechanic": "UI_CHRONO_SEQUENCE",
    "prompt": {
      "uk": "Розстав винаходи на часовій лінії: від найдавнішого до найновішого",
      "en": "Place the inventions on the timeline from the earliest to the latest",
      "pl": "Ułóż wynalazki na osi czasu: od najdawniejszego do najnowszego"
    },
    "timelineTheme": "history_portal",
    "ends": {
      "uk": [
        "Найдавніше",
        "Найновіше"
      ],
      "en": [
        "Earliest",
        "Latest"
      ],
      "pl": [
        "Najdawniej",
        "Najnowsze"
      ]
    },
    "cards": [
      {
        "id": "wheel",
        "emoji": "🛞",
        "label": {
          "uk": "Колесо",
          "en": "The wheel",
          "pl": "Koło"
        }
      },
      {
        "id": "paper",
        "emoji": "📜",
        "label": {
          "uk": "Папір",
          "en": "Paper",
          "pl": "Papier"
        }
      },
      {
        "id": "camera",
        "emoji": "📷",
        "label": {
          "uk": "Фотографія",
          "en": "Photography",
          "pl": "Fotografia"
        }
      }
    ],
    "initial": [
      "paper",
      "camera",
      "wheel"
    ],
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, що з’явилося найдавніше, а що — найпізніше.",
          "en": "Think which came first and which came last.",
          "pl": "Pomyśl, co pojawiło się najdawniej, a co najpóźniej."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Роки винаходу: Папір — бл. 105, Фотографія — бл. 1826, Колесо — бл. 3500 р. до н. е..",
          "en": "Years of invention: Paper — c. 105, Photography — c. 1826, The wheel — c. 3500 BC.",
          "pl": "Lata wynalezienia: Papier — ok. 105, Fotografia — ok. 1826, Koło — ok. 3500 p.n.e.."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:slot_1,wheel",
        "text": {
          "uk": "Перша картка на осі — Колесо.",
          "en": "The first card on the timeline is The wheel.",
          "pl": "Pierwsza karta na osi to Koło."
        }
      }
    ]
  },
  {
    "id": "T0035",
    "key": "world_inv:sort_camera",
    "level": 6,
    "category": "communication_media",
    "mechanic": "UI_SORTER_BINS",
    "prompt": {
      "uk": "У яку скриньку покласти картку «Фотографія»?",
      "en": "Which box does the card “Photography” go in?",
      "pl": "Do którego pudełka włożyć kartę „Fotografia”?"
    },
    "item": {
      "id": "camera",
      "emoji": "📷",
      "label": {
        "uk": "Фотографія",
        "en": "Photography",
        "pl": "Fotografia"
      }
    },
    "bins": [
      {
        "id": "move",
        "emoji": "🚗",
        "label": {
          "uk": "Транспорт і подорожі",
          "en": "Transport and travel",
          "pl": "Transport i podróże"
        }
      },
      {
        "id": "talk",
        "emoji": "📞",
        "label": {
          "uk": "Зв’язок і знання",
          "en": "Communication and knowledge",
          "pl": "Łączność i wiedza"
        }
      },
      {
        "id": "see",
        "emoji": "🔬",
        "label": {
          "uk": "Наука й вимірювання",
          "en": "Science and measuring",
          "pl": "Nauka i pomiary"
        }
      },
      {
        "id": "home",
        "emoji": "🏠",
        "label": {
          "uk": "Дім і енергія",
          "en": "Home and energy",
          "pl": "Dom i energia"
        }
      }
    ],
    "correctBinId": "talk",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, для чого цей винахід потрібен людям.",
          "en": "Think what people use this invention for.",
          "pl": "Pomyśl, do czego ludzie używają tego wynalazku."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей винахід зберігає те, що бачить око, на папері чи пластинці.",
          "en": "This invention keeps what the eye sees on paper or a plate.",
          "pl": "Ten wynalazek zatrzymuje to, co widzi oko, na papierze lub płytce."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": null,
        "text": {
          "uk": "Цей винахід — у скриньці «Зв’язок і знання».",
          "en": "This invention goes in the box “Communication and knowledge”.",
          "pl": "Ten wynalazek trafia do pudełka „Łączność i wiedza”."
        }
      }
    ]
  }
]
```

## Рівень 7 — Велосипед
```json
[
  {
    "id": "T0036",
    "key": "world_inv:mystery_bicycle",
    "level": 7,
    "category": "energy_transport",
    "mechanic": "UI_MYSTERY_CASE",
    "caseTheme": "suitcase",
    "prompt": {
      "uk": "Відкрий валізу винахідника: на який винахід указують ці три підказки?",
      "en": "Open the inventor’s case: which invention do these three clues point to?",
      "pl": "Otwórz walizkę wynalazcy: na jaki wynalazek wskazują te trzy poszlaki?"
    },
    "clues": [
      {
        "id": "clue_1",
        "emoji": "🦶",
        "label": {
          "uk": "Відштовхування ногами від землі",
          "en": "Pushing off the ground with your feet",
          "pl": "Odpychanie się nogami od ziemi"
        }
      },
      {
        "id": "clue_2",
        "emoji": "🛞",
        "label": {
          "uk": "Два колеса одне за одним",
          "en": "Two wheels one behind the other",
          "pl": "Dwa koła jedno za drugim"
        }
      },
      {
        "id": "clue_3",
        "emoji": "🔔",
        "label": {
          "uk": "Дзвоник на кермі",
          "en": "A bell on the handlebars",
          "pl": "Dzwonek na kierownicy"
        }
      }
    ],
    "options": [
      {
        "id": "internet",
        "img": "things/inv_web",
        "emoji": "🌐",
        "label": {
          "uk": "Інтернет",
          "en": "The internet",
          "pl": "Internet"
        }
      },
      {
        "id": "microscope",
        "emoji": "🔬",
        "label": {
          "uk": "Мікроскоп",
          "en": "The microscope",
          "pl": "Mikroskop"
        }
      },
      {
        "id": "balloon",
        "emoji": "🎈",
        "label": {
          "uk": "Повітряна куля",
          "en": "The hot-air balloon",
          "pl": "Balon na ogrzane powietrze"
        }
      },
      {
        "id": "camera",
        "emoji": "📷",
        "label": {
          "uk": "Фотографія",
          "en": "Photography",
          "pl": "Fotografia"
        }
      },
      {
        "id": "bicycle",
        "emoji": "🚲",
        "label": {
          "uk": "Велосипед",
          "en": "The bicycle",
          "pl": "Rower"
        }
      },
      {
        "id": "lightning_rod",
        "emoji": "⚡",
        "label": {
          "uk": "Громовідвід",
          "en": "The lightning rod",
          "pl": "Piorunochron"
        }
      },
      {
        "id": "telescope",
        "img": "things/inv_telescope",
        "emoji": "🔭",
        "label": {
          "uk": "Телескоп",
          "en": "The telescope",
          "pl": "Teleskop"
        }
      },
      {
        "id": "compass",
        "emoji": "🧭",
        "label": {
          "uk": "Компас",
          "en": "The compass",
          "pl": "Kompas"
        }
      },
      {
        "id": "thermometer",
        "emoji": "🌡️",
        "label": {
          "uk": "Ртутний термометр",
          "en": "The mercury thermometer",
          "pl": "Termometr rtęciowy"
        }
      }
    ],
    "correctId": "bicycle",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:clue_1",
        "text": {
          "uk": "Перший такий винахід їхав, коли людина відштовхувалась ногами.",
          "en": "The first one moved when the rider pushed off with their feet.",
          "pl": "Pierwszy taki wynalazek jechał, gdy człowiek odpychał się nogami."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "pulse:clue_2,clue_3",
        "text": {
          "uk": "Він має два колеса, кермо, а згодом — педалі.",
          "en": "It has two wheels, handlebars and, later on, pedals.",
          "pl": "Ma dwa koła, kierownicę, a później także pedały."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Велосипед.",
          "en": "Four cards are left — The bicycle is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Rower."
        }
      }
    ]
  },
  {
    "id": "T0037",
    "key": "world_inv:what_bicycle",
    "level": 7,
    "category": "energy_transport",
    "mechanic": "UI_GRID_CHOICE",
    "prompt": {
      "uk": "Який винахід пов’язаний із цим: Карл Драйс і його біговий велосипед?",
      "en": "Which invention goes with this: Karl Drais and his running machine?",
      "pl": "Który wynalazek wiąże się z tym: Karl Drais i jego rower biegowy?"
    },
    "options": [
      {
        "id": "microscope",
        "emoji": "🔬",
        "label": {
          "uk": "Мікроскоп",
          "en": "The microscope",
          "pl": "Mikroskop"
        }
      },
      {
        "id": "telephone",
        "img": "things/inv_telephone",
        "emoji": "☎️",
        "label": {
          "uk": "Телефон",
          "en": "The telephone",
          "pl": "Telefon"
        }
      },
      {
        "id": "thermometer",
        "emoji": "🌡️",
        "label": {
          "uk": "Ртутний термометр",
          "en": "The mercury thermometer",
          "pl": "Termometr rtęciowy"
        }
      },
      {
        "id": "balloon",
        "emoji": "🎈",
        "label": {
          "uk": "Повітряна куля",
          "en": "The hot-air balloon",
          "pl": "Balon na ogrzane powietrze"
        }
      },
      {
        "id": "lightning_rod",
        "emoji": "⚡",
        "label": {
          "uk": "Громовідвід",
          "en": "The lightning rod",
          "pl": "Piorunochron"
        }
      },
      {
        "id": "internet",
        "img": "things/inv_web",
        "emoji": "🌐",
        "label": {
          "uk": "Інтернет",
          "en": "The internet",
          "pl": "Internet"
        }
      },
      {
        "id": "camera",
        "emoji": "📷",
        "label": {
          "uk": "Фотографія",
          "en": "Photography",
          "pl": "Fotografia"
        }
      },
      {
        "id": "wheel",
        "emoji": "🛞",
        "label": {
          "uk": "Колесо",
          "en": "The wheel",
          "pl": "Koło"
        }
      },
      {
        "id": "bicycle",
        "emoji": "🚲",
        "label": {
          "uk": "Велосипед",
          "en": "The bicycle",
          "pl": "Rower"
        }
      }
    ],
    "correctId": "bicycle",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Перший такий винахід їхав, коли людина відштовхувалась ногами.",
          "en": "The first one moved when the rider pushed off with their feet.",
          "pl": "Pierwszy taki wynalazek jechał, gdy człowiek odpychał się nogami."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Він має два колеса, кермо, а згодом — педалі.",
          "en": "It has two wheels, handlebars and, later on, pedals.",
          "pl": "Ma dwa koła, kierownicę, a później także pedały."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Велосипед.",
          "en": "Four cards are left — The bicycle is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Rower."
        }
      }
    ]
  },
  {
    "id": "T0038",
    "key": "world_inv:match_airplane_bicycle_camera",
    "level": 7,
    "category": "energy_transport",
    "mechanic": "UI_DRAG_MATCH",
    "prompt": {
      "uk": "З’єднай кожен винахід із тим, хто чи де його придумав",
      "en": "Match each invention with who or where it was thought up",
      "pl": "Połącz każdy wynalazek z tym, kto lub gdzie go wymyślił"
    },
    "items": [
      {
        "id": "bicycle",
        "emoji": "🚲",
        "label": {
          "uk": "Велосипед",
          "en": "The bicycle",
          "pl": "Rower"
        }
      },
      {
        "id": "airplane",
        "emoji": "✈️",
        "label": {
          "uk": "Літак",
          "en": "The aeroplane",
          "pl": "Samolot"
        }
      },
      {
        "id": "camera",
        "emoji": "📷",
        "label": {
          "uk": "Фотографія",
          "en": "Photography",
          "pl": "Fotografia"
        }
      }
    ],
    "slots": [
      {
        "id": "slot_bicycle",
        "emoji": "🦶",
        "label": {
          "uk": "Карл Драйс і його біговий велосипед",
          "en": "Karl Drais and his running machine",
          "pl": "Karl Drais i jego rower biegowy"
        }
      },
      {
        "id": "slot_airplane",
        "emoji": "🪽",
        "label": {
          "uk": "брати Райт",
          "en": "the Wright brothers",
          "pl": "bracia Wright"
        }
      },
      {
        "id": "slot_camera",
        "emoji": "📦",
        "label": {
          "uk": "Нісефор Ньєпс",
          "en": "Nicéphore Niépce",
          "pl": "Nicéphore Niépce"
        }
      }
    ],
    "pairs": {
      "bicycle": "slot_bicycle",
      "airplane": "slot_airplane",
      "camera": "slot_camera"
    },
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Згадай, хто придумав кожну річ і в якій країні.",
          "en": "Think who thought up each thing and in which country.",
          "pl": "Pomyśl, kto wymyślił każdą rzecz i w jakim kraju."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Перший такий винахід їхав, коли людина відштовхувалась ногами.",
          "en": "The first one moved when the rider pushed off with their feet.",
          "pl": "Pierwszy taki wynalazek jechał, gdy człowiek odpychał się nogami."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:bicycle,slot_bicycle",
        "text": {
          "uk": "Перша пара світиться: Велосипед — Карл Драйс і його біговий велосипед.",
          "en": "The first pair is glowing: The bicycle — Karl Drais and his running machine.",
          "pl": "Pierwsza para świeci: Rower — Karl Drais i jego rower biegowy."
        }
      }
    ]
  },
  {
    "id": "T0039",
    "key": "world_inv:chrono_wheel_lightning_rod_bicycle",
    "level": 7,
    "category": "ancient_mechanics",
    "mechanic": "UI_CHRONO_SEQUENCE",
    "prompt": {
      "uk": "Розстав винаходи на часовій лінії: від найдавнішого до найновішого",
      "en": "Place the inventions on the timeline from the earliest to the latest",
      "pl": "Ułóż wynalazki na osi czasu: od najdawniejszego do najnowszego"
    },
    "timelineTheme": "history_portal",
    "ends": {
      "uk": [
        "Найдавніше",
        "Найновіше"
      ],
      "en": [
        "Earliest",
        "Latest"
      ],
      "pl": [
        "Najdawniej",
        "Najnowsze"
      ]
    },
    "cards": [
      {
        "id": "wheel",
        "emoji": "🛞",
        "label": {
          "uk": "Колесо",
          "en": "The wheel",
          "pl": "Koło"
        }
      },
      {
        "id": "lightning_rod",
        "emoji": "⚡",
        "label": {
          "uk": "Громовідвід",
          "en": "The lightning rod",
          "pl": "Piorunochron"
        }
      },
      {
        "id": "bicycle",
        "emoji": "🚲",
        "label": {
          "uk": "Велосипед",
          "en": "The bicycle",
          "pl": "Rower"
        }
      }
    ],
    "initial": [
      "wheel",
      "bicycle",
      "lightning_rod"
    ],
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, що з’явилося найдавніше, а що — найпізніше.",
          "en": "Think which came first and which came last.",
          "pl": "Pomyśl, co pojawiło się najdawniej, a co najpóźniej."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Роки винаходу: Колесо — бл. 3500 р. до н. е., Велосипед — 1817, Громовідвід — 1752.",
          "en": "Years of invention: The wheel — c. 3500 BC, The bicycle — 1817, The lightning rod — 1752.",
          "pl": "Lata wynalezienia: Koło — ok. 3500 p.n.e., Rower — 1817, Piorunochron — 1752."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:slot_1,wheel",
        "text": {
          "uk": "Перша картка на осі — Колесо.",
          "en": "The first card on the timeline is The wheel.",
          "pl": "Pierwsza karta na osi to Koło."
        }
      }
    ]
  },
  {
    "id": "T0040",
    "key": "world_inv:sort_bicycle",
    "level": 7,
    "category": "energy_transport",
    "mechanic": "UI_SORTER_BINS",
    "prompt": {
      "uk": "У яку скриньку покласти картку «Велосипед»?",
      "en": "Which box does the card “The bicycle” go in?",
      "pl": "Do którego pudełka włożyć kartę „Rower”?"
    },
    "item": {
      "id": "bicycle",
      "emoji": "🚲",
      "label": {
        "uk": "Велосипед",
        "en": "The bicycle",
        "pl": "Rower"
      }
    },
    "bins": [
      {
        "id": "move",
        "emoji": "🚗",
        "label": {
          "uk": "Транспорт і подорожі",
          "en": "Transport and travel",
          "pl": "Transport i podróże"
        }
      },
      {
        "id": "talk",
        "emoji": "📞",
        "label": {
          "uk": "Зв’язок і знання",
          "en": "Communication and knowledge",
          "pl": "Łączność i wiedza"
        }
      },
      {
        "id": "see",
        "emoji": "🔬",
        "label": {
          "uk": "Наука й вимірювання",
          "en": "Science and measuring",
          "pl": "Nauka i pomiary"
        }
      },
      {
        "id": "home",
        "emoji": "🏠",
        "label": {
          "uk": "Дім і енергія",
          "en": "Home and energy",
          "pl": "Dom i energia"
        }
      }
    ],
    "correctBinId": "move",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, для чого цей винахід потрібен людям.",
          "en": "Think what people use this invention for.",
          "pl": "Pomyśl, do czego ludzie używają tego wynalazku."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Перший такий винахід їхав, коли людина відштовхувалась ногами.",
          "en": "The first one moved when the rider pushed off with their feet.",
          "pl": "Pierwszy taki wynalazek jechał, gdy człowiek odpychał się nogami."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": null,
        "text": {
          "uk": "Цей винахід — у скриньці «Транспорт і подорожі».",
          "en": "This invention goes in the box “Transport and travel”.",
          "pl": "Ten wynalazek trafia do pudełka „Transport i podróże”."
        }
      }
    ]
  }
]
```

## Рівень 8 — Автомобіль
```json
[
  {
    "id": "T0041",
    "key": "world_inv:mystery_car",
    "level": 8,
    "category": "energy_transport",
    "mechanic": "UI_MYSTERY_CASE",
    "caseTheme": "suitcase",
    "prompt": {
      "uk": "Відкрий валізу винахідника: на який винахід указують ці три підказки?",
      "en": "Open the inventor’s case: which invention do these three clues point to?",
      "pl": "Otwórz walizkę wynalazcy: na jaki wynalazek wskazują te trzy poszlaki?"
    },
    "clues": [
      {
        "id": "clue_1",
        "emoji": "⛽",
        "label": {
          "uk": "Двигун на бензині",
          "en": "A petrol engine",
          "pl": "Silnik na benzynę"
        }
      },
      {
        "id": "clue_2",
        "emoji": "🛞",
        "label": {
          "uk": "Три колеса першої машини",
          "en": "The three wheels of the first car",
          "pl": "Trzy koła pierwszego auta"
        }
      },
      {
        "id": "clue_3",
        "emoji": "🛣️",
        "label": {
          "uk": "Перша далека поїздка Берти Бенц",
          "en": "Bertha Benz’s first long drive",
          "pl": "Pierwsza daleka podróż Berty Benz"
        }
      }
    ],
    "options": [
      {
        "id": "bicycle",
        "emoji": "🚲",
        "label": {
          "uk": "Велосипед",
          "en": "The bicycle",
          "pl": "Rower"
        }
      },
      {
        "id": "car",
        "img": "things/inv_car",
        "emoji": "🚗",
        "label": {
          "uk": "Автомобіль",
          "en": "The car",
          "pl": "Samochód"
        }
      },
      {
        "id": "wheel",
        "emoji": "🛞",
        "label": {
          "uk": "Колесо",
          "en": "The wheel",
          "pl": "Koło"
        }
      },
      {
        "id": "thermometer",
        "emoji": "🌡️",
        "label": {
          "uk": "Ртутний термометр",
          "en": "The mercury thermometer",
          "pl": "Termometr rtęciowy"
        }
      },
      {
        "id": "balloon",
        "emoji": "🎈",
        "label": {
          "uk": "Повітряна куля",
          "en": "The hot-air balloon",
          "pl": "Balon na ogrzane powietrze"
        }
      },
      {
        "id": "camera",
        "emoji": "📷",
        "label": {
          "uk": "Фотографія",
          "en": "Photography",
          "pl": "Fotografia"
        }
      },
      {
        "id": "lightning_rod",
        "emoji": "⚡",
        "label": {
          "uk": "Громовідвід",
          "en": "The lightning rod",
          "pl": "Piorunochron"
        }
      },
      {
        "id": "microscope",
        "emoji": "🔬",
        "label": {
          "uk": "Мікроскоп",
          "en": "The microscope",
          "pl": "Mikroskop"
        }
      },
      {
        "id": "telescope",
        "img": "things/inv_telescope",
        "emoji": "🔭",
        "label": {
          "uk": "Телескоп",
          "en": "The telescope",
          "pl": "Teleskop"
        }
      }
    ],
    "correctId": "car",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:clue_1",
        "text": {
          "uk": "Цей винахід їде дорогою сам, без коней.",
          "en": "This invention travels along the road by itself, with no horses.",
          "pl": "Ten wynalazek jedzie drogą sam, bez koni."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "pulse:clue_2,clue_3",
        "text": {
          "uk": "Перша машина Бенца мала три колеса.",
          "en": "Benz’s first car had three wheels.",
          "pl": "Pierwsze auto Benza miało trzy koła."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Автомобіль.",
          "en": "Four cards are left — The car is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Samochód."
        }
      }
    ]
  },
  {
    "id": "T0042",
    "key": "world_inv:what_car",
    "level": 8,
    "category": "energy_transport",
    "mechanic": "UI_GRID_CHOICE",
    "prompt": {
      "uk": "Який винахід пов’язаний із цим: Карл Бенц?",
      "en": "Which invention goes with this: Karl Benz?",
      "pl": "Który wynalazek wiąże się z tym: Karl Benz?"
    },
    "options": [
      {
        "id": "bicycle",
        "emoji": "🚲",
        "label": {
          "uk": "Велосипед",
          "en": "The bicycle",
          "pl": "Rower"
        }
      },
      {
        "id": "car",
        "img": "things/inv_car",
        "emoji": "🚗",
        "label": {
          "uk": "Автомобіль",
          "en": "The car",
          "pl": "Samochód"
        }
      },
      {
        "id": "camera",
        "emoji": "📷",
        "label": {
          "uk": "Фотографія",
          "en": "Photography",
          "pl": "Fotografia"
        }
      },
      {
        "id": "steam_train",
        "img": "things/inv_train",
        "emoji": "🚂",
        "label": {
          "uk": "Паровоз",
          "en": "The steam locomotive",
          "pl": "Parowóz"
        }
      },
      {
        "id": "light_bulb",
        "img": "things/inv_bulb",
        "emoji": "💡",
        "label": {
          "uk": "Електрична лампочка",
          "en": "The light bulb",
          "pl": "Żarówka"
        }
      },
      {
        "id": "thermometer",
        "emoji": "🌡️",
        "label": {
          "uk": "Ртутний термометр",
          "en": "The mercury thermometer",
          "pl": "Termometr rtęciowy"
        }
      },
      {
        "id": "balloon",
        "emoji": "🎈",
        "label": {
          "uk": "Повітряна куля",
          "en": "The hot-air balloon",
          "pl": "Balon na ogrzane powietrze"
        }
      },
      {
        "id": "microscope",
        "emoji": "🔬",
        "label": {
          "uk": "Мікроскоп",
          "en": "The microscope",
          "pl": "Mikroskop"
        }
      },
      {
        "id": "lightning_rod",
        "emoji": "⚡",
        "label": {
          "uk": "Громовідвід",
          "en": "The lightning rod",
          "pl": "Piorunochron"
        }
      }
    ],
    "correctId": "car",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Цей винахід їде дорогою сам, без коней.",
          "en": "This invention travels along the road by itself, with no horses.",
          "pl": "Ten wynalazek jedzie drogą sam, bez koni."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Перша машина Бенца мала три колеса.",
          "en": "Benz’s first car had three wheels.",
          "pl": "Pierwsze auto Benza miało trzy koła."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Автомобіль.",
          "en": "Four cards are left — The car is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Samochód."
        }
      }
    ]
  },
  {
    "id": "T0043",
    "key": "world_inv:match_balloon_car_wheel",
    "level": 8,
    "category": "energy_transport",
    "mechanic": "UI_DRAG_MATCH",
    "prompt": {
      "uk": "З’єднай кожен винахід із тим, хто чи де його придумав",
      "en": "Match each invention with who or where it was thought up",
      "pl": "Połącz każdy wynalazek z tym, kto lub gdzie go wymyślił"
    },
    "items": [
      {
        "id": "car",
        "emoji": "🚗",
        "label": {
          "uk": "Автомобіль",
          "en": "The car",
          "pl": "Samochód"
        }
      },
      {
        "id": "wheel",
        "emoji": "🛞",
        "label": {
          "uk": "Колесо",
          "en": "The wheel",
          "pl": "Koło"
        }
      },
      {
        "id": "balloon",
        "emoji": "🎈",
        "label": {
          "uk": "Повітряна куля",
          "en": "The hot-air balloon",
          "pl": "Balon na ogrzane powietrze"
        }
      }
    ],
    "slots": [
      {
        "id": "slot_wheel",
        "emoji": "🏺",
        "label": {
          "uk": "Стародавня Месопотамія",
          "en": "Ancient Mesopotamia",
          "pl": "starożytna Mezopotamia"
        }
      },
      {
        "id": "slot_balloon",
        "emoji": "🔥",
        "label": {
          "uk": "брати Монгольф’є",
          "en": "the Montgolfier brothers",
          "pl": "bracia Montgolfier"
        }
      },
      {
        "id": "slot_car",
        "emoji": "⛽",
        "label": {
          "uk": "Карл Бенц",
          "en": "Karl Benz",
          "pl": "Karl Benz"
        }
      }
    ],
    "pairs": {
      "car": "slot_car",
      "wheel": "slot_wheel",
      "balloon": "slot_balloon"
    },
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Згадай, хто придумав кожну річ і в якій країні.",
          "en": "Think who thought up each thing and in which country.",
          "pl": "Pomyśl, kto wymyślił każdą rzecz i w jakim kraju."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей винахід їде дорогою сам, без коней.",
          "en": "This invention travels along the road by itself, with no horses.",
          "pl": "Ten wynalazek jedzie drogą sam, bez koni."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:car,slot_car",
        "text": {
          "uk": "Перша пара світиться: Автомобіль — Карл Бенц.",
          "en": "The first pair is glowing: The car — Karl Benz.",
          "pl": "Pierwsza para świeci: Samochód — Karl Benz."
        }
      }
    ]
  },
  {
    "id": "T0044",
    "key": "world_inv:chrono_paper_camera_car",
    "level": 8,
    "category": "ancient_mechanics",
    "mechanic": "UI_CHRONO_SEQUENCE",
    "prompt": {
      "uk": "Розстав винаходи на часовій лінії: від найдавнішого до найновішого",
      "en": "Place the inventions on the timeline from the earliest to the latest",
      "pl": "Ułóż wynalazki na osi czasu: od najdawniejszego do najnowszego"
    },
    "timelineTheme": "history_portal",
    "ends": {
      "uk": [
        "Найдавніше",
        "Найновіше"
      ],
      "en": [
        "Earliest",
        "Latest"
      ],
      "pl": [
        "Najdawniej",
        "Najnowsze"
      ]
    },
    "cards": [
      {
        "id": "paper",
        "emoji": "📜",
        "label": {
          "uk": "Папір",
          "en": "Paper",
          "pl": "Papier"
        }
      },
      {
        "id": "camera",
        "emoji": "📷",
        "label": {
          "uk": "Фотографія",
          "en": "Photography",
          "pl": "Fotografia"
        }
      },
      {
        "id": "car",
        "emoji": "🚗",
        "label": {
          "uk": "Автомобіль",
          "en": "The car",
          "pl": "Samochód"
        }
      }
    ],
    "initial": [
      "camera",
      "car",
      "paper"
    ],
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, що з’явилося найдавніше, а що — найпізніше.",
          "en": "Think which came first and which came last.",
          "pl": "Pomyśl, co pojawiło się najdawniej, a co najpóźniej."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Роки винаходу: Фотографія — бл. 1826, Автомобіль — 1886, Папір — бл. 105.",
          "en": "Years of invention: Photography — c. 1826, The car — 1886, Paper — c. 105.",
          "pl": "Lata wynalezienia: Fotografia — ok. 1826, Samochód — 1886, Papier — ok. 105."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:slot_1,paper",
        "text": {
          "uk": "Перша картка на осі — Папір.",
          "en": "The first card on the timeline is Paper.",
          "pl": "Pierwsza karta na osi to Papier."
        }
      }
    ]
  },
  {
    "id": "T0045",
    "key": "world_inv:sort_car",
    "level": 8,
    "category": "energy_transport",
    "mechanic": "UI_SORTER_BINS",
    "prompt": {
      "uk": "У яку скриньку покласти картку «Автомобіль»?",
      "en": "Which box does the card “The car” go in?",
      "pl": "Do którego pudełka włożyć kartę „Samochód”?"
    },
    "item": {
      "id": "car",
      "emoji": "🚗",
      "label": {
        "uk": "Автомобіль",
        "en": "The car",
        "pl": "Samochód"
      }
    },
    "bins": [
      {
        "id": "move",
        "emoji": "🚗",
        "label": {
          "uk": "Транспорт і подорожі",
          "en": "Transport and travel",
          "pl": "Transport i podróże"
        }
      },
      {
        "id": "talk",
        "emoji": "📞",
        "label": {
          "uk": "Зв’язок і знання",
          "en": "Communication and knowledge",
          "pl": "Łączność i wiedza"
        }
      },
      {
        "id": "see",
        "emoji": "🔬",
        "label": {
          "uk": "Наука й вимірювання",
          "en": "Science and measuring",
          "pl": "Nauka i pomiary"
        }
      },
      {
        "id": "home",
        "emoji": "🏠",
        "label": {
          "uk": "Дім і енергія",
          "en": "Home and energy",
          "pl": "Dom i energia"
        }
      }
    ],
    "correctBinId": "move",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, для чого цей винахід потрібен людям.",
          "en": "Think what people use this invention for.",
          "pl": "Pomyśl, do czego ludzie używają tego wynalazku."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей винахід їде дорогою сам, без коней.",
          "en": "This invention travels along the road by itself, with no horses.",
          "pl": "Ten wynalazek jedzie drogą sam, bez koni."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": null,
        "text": {
          "uk": "Цей винахід — у скриньці «Транспорт і подорожі».",
          "en": "This invention goes in the box “Transport and travel”.",
          "pl": "Ten wynalazek trafia do pudełka „Transport i podróże”."
        }
      }
    ]
  }
]
```

## Рівень 9 — Радіо
```json
[
  {
    "id": "T0046",
    "key": "world_inv:mystery_radio",
    "level": 9,
    "category": "communication_media",
    "mechanic": "UI_MYSTERY_CASE",
    "caseTheme": "suitcase",
    "prompt": {
      "uk": "Відкрий валізу винахідника: на який винахід указують ці три підказки?",
      "en": "Open the inventor’s case: which invention do these three clues point to?",
      "pl": "Otwórz walizkę wynalazcy: na jaki wynalazek wskazują te trzy poszlaki?"
    },
    "clues": [
      {
        "id": "clue_1",
        "emoji": "📡",
        "label": {
          "uk": "Антена",
          "en": "An aerial",
          "pl": "Antena"
        }
      },
      {
        "id": "clue_2",
        "emoji": "〰️",
        "label": {
          "uk": "Невидимі хвилі в повітрі",
          "en": "Invisible waves in the air",
          "pl": "Niewidzialne fale w powietrzu"
        }
      },
      {
        "id": "clue_3",
        "emoji": "🎶",
        "label": {
          "uk": "Музика з динаміка",
          "en": "Music from a speaker",
          "pl": "Muzyka z głośnika"
        }
      }
    ],
    "options": [
      {
        "id": "radio",
        "img": "things/inv_radio",
        "emoji": "📻",
        "label": {
          "uk": "Радіо",
          "en": "The radio",
          "pl": "Radio"
        }
      },
      {
        "id": "camera",
        "emoji": "📷",
        "label": {
          "uk": "Фотографія",
          "en": "Photography",
          "pl": "Fotografia"
        }
      },
      {
        "id": "lightning_rod",
        "emoji": "⚡",
        "label": {
          "uk": "Громовідвід",
          "en": "The lightning rod",
          "pl": "Piorunochron"
        }
      },
      {
        "id": "compass",
        "emoji": "🧭",
        "label": {
          "uk": "Компас",
          "en": "The compass",
          "pl": "Kompas"
        }
      },
      {
        "id": "microscope",
        "emoji": "🔬",
        "label": {
          "uk": "Мікроскоп",
          "en": "The microscope",
          "pl": "Mikroskop"
        }
      },
      {
        "id": "thermometer",
        "emoji": "🌡️",
        "label": {
          "uk": "Ртутний термометр",
          "en": "The mercury thermometer",
          "pl": "Termometr rtęciowy"
        }
      },
      {
        "id": "balloon",
        "emoji": "🎈",
        "label": {
          "uk": "Повітряна куля",
          "en": "The hot-air balloon",
          "pl": "Balon na ogrzane powietrze"
        }
      },
      {
        "id": "bicycle",
        "emoji": "🚲",
        "label": {
          "uk": "Велосипед",
          "en": "The bicycle",
          "pl": "Rower"
        }
      },
      {
        "id": "car",
        "img": "things/inv_car",
        "emoji": "🚗",
        "label": {
          "uk": "Автомобіль",
          "en": "The car",
          "pl": "Samochód"
        }
      }
    ],
    "correctId": "radio",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:clue_1",
        "text": {
          "uk": "Цей винахід передає звук без проводів.",
          "en": "This invention sends sound without wires.",
          "pl": "Ten wynalazek przesyła dźwięk bez przewodów."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "pulse:clue_2,clue_3",
        "text": {
          "uk": "Марконі передав сигнал через Атлантичний океан.",
          "en": "Marconi sent a signal across the Atlantic Ocean.",
          "pl": "Marconi przesłał sygnał przez Ocean Atlantycki."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Радіо.",
          "en": "Four cards are left — The radio is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Radio."
        }
      }
    ]
  },
  {
    "id": "T0047",
    "key": "world_inv:what_radio",
    "level": 9,
    "category": "communication_media",
    "mechanic": "UI_GRID_CHOICE",
    "prompt": {
      "uk": "Який винахід пов’язаний із цим: Гульєльмо Марконі?",
      "en": "Which invention goes with this: Guglielmo Marconi?",
      "pl": "Który wynalazek wiąże się z tym: Guglielmo Marconi?"
    },
    "options": [
      {
        "id": "steam_train",
        "img": "things/inv_train",
        "emoji": "🚂",
        "label": {
          "uk": "Паровоз",
          "en": "The steam locomotive",
          "pl": "Parowóz"
        }
      },
      {
        "id": "lightning_rod",
        "emoji": "⚡",
        "label": {
          "uk": "Громовідвід",
          "en": "The lightning rod",
          "pl": "Piorunochron"
        }
      },
      {
        "id": "car",
        "img": "things/inv_car",
        "emoji": "🚗",
        "label": {
          "uk": "Автомобіль",
          "en": "The car",
          "pl": "Samochód"
        }
      },
      {
        "id": "camera",
        "emoji": "📷",
        "label": {
          "uk": "Фотографія",
          "en": "Photography",
          "pl": "Fotografia"
        }
      },
      {
        "id": "bicycle",
        "emoji": "🚲",
        "label": {
          "uk": "Велосипед",
          "en": "The bicycle",
          "pl": "Rower"
        }
      },
      {
        "id": "balloon",
        "emoji": "🎈",
        "label": {
          "uk": "Повітряна куля",
          "en": "The hot-air balloon",
          "pl": "Balon na ogrzane powietrze"
        }
      },
      {
        "id": "microscope",
        "emoji": "🔬",
        "label": {
          "uk": "Мікроскоп",
          "en": "The microscope",
          "pl": "Mikroskop"
        }
      },
      {
        "id": "radio",
        "img": "things/inv_radio",
        "emoji": "📻",
        "label": {
          "uk": "Радіо",
          "en": "The radio",
          "pl": "Radio"
        }
      },
      {
        "id": "thermometer",
        "emoji": "🌡️",
        "label": {
          "uk": "Ртутний термометр",
          "en": "The mercury thermometer",
          "pl": "Termometr rtęciowy"
        }
      }
    ],
    "correctId": "radio",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Цей винахід передає звук без проводів.",
          "en": "This invention sends sound without wires.",
          "pl": "Ten wynalazek przesyła dźwięk bez przewodów."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Марконі передав сигнал через Атлантичний океан.",
          "en": "Marconi sent a signal across the Atlantic Ocean.",
          "pl": "Marconi przesłał sygnał przez Ocean Atlantycki."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Радіо.",
          "en": "Four cards are left — The radio is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Radio."
        }
      }
    ]
  },
  {
    "id": "T0048",
    "key": "world_inv:match_camera_printing_press_radio",
    "level": 9,
    "category": "communication_media",
    "mechanic": "UI_DRAG_MATCH",
    "prompt": {
      "uk": "З’єднай кожен винахід із тим, хто чи де його придумав",
      "en": "Match each invention with who or where it was thought up",
      "pl": "Połącz każdy wynalazek z tym, kto lub gdzie go wymyślił"
    },
    "items": [
      {
        "id": "radio",
        "emoji": "📻",
        "label": {
          "uk": "Радіо",
          "en": "The radio",
          "pl": "Radio"
        }
      },
      {
        "id": "printing_press",
        "emoji": "📖",
        "label": {
          "uk": "Друкарський верстат",
          "en": "The printing press",
          "pl": "Prasa drukarska"
        }
      },
      {
        "id": "camera",
        "emoji": "📷",
        "label": {
          "uk": "Фотографія",
          "en": "Photography",
          "pl": "Fotografia"
        }
      }
    ],
    "slots": [
      {
        "id": "slot_camera",
        "emoji": "📦",
        "label": {
          "uk": "Нісефор Ньєпс",
          "en": "Nicéphore Niépce",
          "pl": "Nicéphore Niépce"
        }
      },
      {
        "id": "slot_printing_press",
        "emoji": "🔤",
        "label": {
          "uk": "Йоганн Гутенберг",
          "en": "Johannes Gutenberg",
          "pl": "Jan Gutenberg"
        }
      },
      {
        "id": "slot_radio",
        "emoji": "📡",
        "label": {
          "uk": "Гульєльмо Марконі",
          "en": "Guglielmo Marconi",
          "pl": "Guglielmo Marconi"
        }
      }
    ],
    "pairs": {
      "radio": "slot_radio",
      "printing_press": "slot_printing_press",
      "camera": "slot_camera"
    },
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Згадай, хто придумав кожну річ і в якій країні.",
          "en": "Think who thought up each thing and in which country.",
          "pl": "Pomyśl, kto wymyślił każdą rzecz i w jakim kraju."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей винахід передає звук без проводів.",
          "en": "This invention sends sound without wires.",
          "pl": "Ten wynalazek przesyła dźwięk bez przewodów."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:radio,slot_radio",
        "text": {
          "uk": "Перша пара світиться: Радіо — Гульєльмо Марконі.",
          "en": "The first pair is glowing: The radio — Guglielmo Marconi.",
          "pl": "Pierwsza para świeci: Radio — Guglielmo Marconi."
        }
      }
    ]
  },
  {
    "id": "T0049",
    "key": "world_inv:chrono_compass_microscope_radio",
    "level": 9,
    "category": "ancient_mechanics",
    "mechanic": "UI_CHRONO_SEQUENCE",
    "prompt": {
      "uk": "Розстав винаходи на часовій лінії: від найдавнішого до найновішого",
      "en": "Place the inventions on the timeline from the earliest to the latest",
      "pl": "Ułóż wynalazki na osi czasu: od najdawniejszego do najnowszego"
    },
    "timelineTheme": "history_portal",
    "ends": {
      "uk": [
        "Найдавніше",
        "Найновіше"
      ],
      "en": [
        "Earliest",
        "Latest"
      ],
      "pl": [
        "Najdawniej",
        "Najnowsze"
      ]
    },
    "cards": [
      {
        "id": "compass",
        "emoji": "🧭",
        "label": {
          "uk": "Компас",
          "en": "The compass",
          "pl": "Kompas"
        }
      },
      {
        "id": "microscope",
        "emoji": "🔬",
        "label": {
          "uk": "Мікроскоп",
          "en": "The microscope",
          "pl": "Mikroskop"
        }
      },
      {
        "id": "radio",
        "emoji": "📻",
        "label": {
          "uk": "Радіо",
          "en": "The radio",
          "pl": "Radio"
        }
      }
    ],
    "initial": [
      "radio",
      "compass",
      "microscope"
    ],
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, що з’явилося найдавніше, а що — найпізніше.",
          "en": "Think which came first and which came last.",
          "pl": "Pomyśl, co pojawiło się najdawniej, a co najpóźniej."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Роки винаходу: Радіо — 1895, Компас — бл. 1100, Мікроскоп — бл. 1590.",
          "en": "Years of invention: The radio — 1895, The compass — c. 1100, The microscope — c. 1590.",
          "pl": "Lata wynalezienia: Radio — 1895, Kompas — ok. 1100, Mikroskop — ok. 1590."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:slot_1,compass",
        "text": {
          "uk": "Перша картка на осі — Компас.",
          "en": "The first card on the timeline is The compass.",
          "pl": "Pierwsza karta na osi to Kompas."
        }
      }
    ]
  },
  {
    "id": "T0050",
    "key": "world_inv:sort_radio",
    "level": 9,
    "category": "communication_media",
    "mechanic": "UI_SORTER_BINS",
    "prompt": {
      "uk": "У яку скриньку покласти картку «Радіо»?",
      "en": "Which box does the card “The radio” go in?",
      "pl": "Do którego pudełka włożyć kartę „Radio”?"
    },
    "item": {
      "id": "radio",
      "emoji": "📻",
      "label": {
        "uk": "Радіо",
        "en": "The radio",
        "pl": "Radio"
      }
    },
    "bins": [
      {
        "id": "move",
        "emoji": "🚗",
        "label": {
          "uk": "Транспорт і подорожі",
          "en": "Transport and travel",
          "pl": "Transport i podróże"
        }
      },
      {
        "id": "talk",
        "emoji": "📞",
        "label": {
          "uk": "Зв’язок і знання",
          "en": "Communication and knowledge",
          "pl": "Łączność i wiedza"
        }
      },
      {
        "id": "see",
        "emoji": "🔬",
        "label": {
          "uk": "Наука й вимірювання",
          "en": "Science and measuring",
          "pl": "Nauka i pomiary"
        }
      },
      {
        "id": "home",
        "emoji": "🏠",
        "label": {
          "uk": "Дім і енергія",
          "en": "Home and energy",
          "pl": "Dom i energia"
        }
      }
    ],
    "correctBinId": "talk",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, для чого цей винахід потрібен людям.",
          "en": "Think what people use this invention for.",
          "pl": "Pomyśl, do czego ludzie używają tego wynalazku."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей винахід передає звук без проводів.",
          "en": "This invention sends sound without wires.",
          "pl": "Ten wynalazek przesyła dźwięk bez przewodów."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": null,
        "text": {
          "uk": "Цей винахід — у скриньці «Зв’язок і знання».",
          "en": "This invention goes in the box “Communication and knowledge”.",
          "pl": "Ten wynalazek trafia do pudełka „Łączność i wiedza”."
        }
      }
    ]
  }
]
```

## Рівень 10 — Рентгенівський знімок
```json
[
  {
    "id": "T0051",
    "key": "world_inv:mystery_xray",
    "level": 10,
    "category": "medicine_science_it",
    "mechanic": "UI_MYSTERY_CASE",
    "caseTheme": "lab",
    "prompt": {
      "uk": "Відкрий валізу винахідника: на який винахід указують ці три підказки?",
      "en": "Open the inventor’s case: which invention do these three clues point to?",
      "pl": "Otwórz walizkę wynalazcy: na jaki wynalazek wskazują te trzy poszlaki?"
    },
    "clues": [
      {
        "id": "clue_1",
        "emoji": "🦴",
        "label": {
          "uk": "Кістки руки на знімку",
          "en": "The bones of a hand in a picture",
          "pl": "Kości dłoni na zdjęciu"
        }
      },
      {
        "id": "clue_2",
        "emoji": "💍",
        "label": {
          "uk": "Обручка на пальці",
          "en": "A ring on a finger",
          "pl": "Obrączka na palcu"
        }
      },
      {
        "id": "clue_3",
        "emoji": "🏥",
        "label": {
          "uk": "Кабінет у лікарні",
          "en": "A room in a hospital",
          "pl": "Gabinet w szpitalu"
        }
      }
    ],
    "options": [
      {
        "id": "bicycle",
        "emoji": "🚲",
        "label": {
          "uk": "Велосипед",
          "en": "The bicycle",
          "pl": "Rower"
        }
      },
      {
        "id": "xray",
        "img": "things/inv_xray",
        "emoji": "🩻",
        "label": {
          "uk": "Рентгенівський знімок",
          "en": "The X-ray",
          "pl": "Zdjęcie rentgenowskie"
        }
      },
      {
        "id": "balloon",
        "emoji": "🎈",
        "label": {
          "uk": "Повітряна куля",
          "en": "The hot-air balloon",
          "pl": "Balon na ogrzane powietrze"
        }
      },
      {
        "id": "microscope",
        "emoji": "🔬",
        "label": {
          "uk": "Мікроскоп",
          "en": "The microscope",
          "pl": "Mikroskop"
        }
      },
      {
        "id": "radio",
        "img": "things/inv_radio",
        "emoji": "📻",
        "label": {
          "uk": "Радіо",
          "en": "The radio",
          "pl": "Radio"
        }
      },
      {
        "id": "lightning_rod",
        "emoji": "⚡",
        "label": {
          "uk": "Громовідвід",
          "en": "The lightning rod",
          "pl": "Piorunochron"
        }
      },
      {
        "id": "thermometer",
        "emoji": "🌡️",
        "label": {
          "uk": "Ртутний термометр",
          "en": "The mercury thermometer",
          "pl": "Termometr rtęciowy"
        }
      },
      {
        "id": "car",
        "img": "things/inv_car",
        "emoji": "🚗",
        "label": {
          "uk": "Автомобіль",
          "en": "The car",
          "pl": "Samochód"
        }
      },
      {
        "id": "camera",
        "emoji": "📷",
        "label": {
          "uk": "Фотографія",
          "en": "Photography",
          "pl": "Fotografia"
        }
      }
    ],
    "correctId": "xray",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:clue_1",
        "text": {
          "uk": "Цей винахід допомагає лікарям бачити кістки всередині тіла.",
          "en": "This invention helps doctors see the bones inside the body.",
          "pl": "Ten wynalazek pomaga lekarzom widzieć kości wewnątrz ciała."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "pulse:clue_2,clue_3",
        "text": {
          "uk": "Першим знімком була рука дружини вченого з обручкою.",
          "en": "The first picture was of the scientist’s wife’s hand with a ring.",
          "pl": "Pierwszym zdjęciem była dłoń żony uczonego z obrączką."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Рентгенівський знімок.",
          "en": "Four cards are left — The X-ray is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Zdjęcie rentgenowskie."
        }
      }
    ]
  },
  {
    "id": "T0052",
    "key": "world_inv:what_xray",
    "level": 10,
    "category": "medicine_science_it",
    "mechanic": "UI_GRID_CHOICE",
    "prompt": {
      "uk": "Який винахід пов’язаний із цим: Вільгельм Рентген?",
      "en": "Which invention goes with this: Wilhelm Röntgen?",
      "pl": "Który wynalazek wiąże się z tym: Wilhelm Röntgen?"
    },
    "options": [
      {
        "id": "thermometer",
        "emoji": "🌡️",
        "label": {
          "uk": "Ртутний термометр",
          "en": "The mercury thermometer",
          "pl": "Termometr rtęciowy"
        }
      },
      {
        "id": "balloon",
        "emoji": "🎈",
        "label": {
          "uk": "Повітряна куля",
          "en": "The hot-air balloon",
          "pl": "Balon na ogrzane powietrze"
        }
      },
      {
        "id": "camera",
        "emoji": "📷",
        "label": {
          "uk": "Фотографія",
          "en": "Photography",
          "pl": "Fotografia"
        }
      },
      {
        "id": "microscope",
        "emoji": "🔬",
        "label": {
          "uk": "Мікроскоп",
          "en": "The microscope",
          "pl": "Mikroskop"
        }
      },
      {
        "id": "xray",
        "img": "things/inv_xray",
        "emoji": "🩻",
        "label": {
          "uk": "Рентгенівський знімок",
          "en": "The X-ray",
          "pl": "Zdjęcie rentgenowskie"
        }
      },
      {
        "id": "radio",
        "img": "things/inv_radio",
        "emoji": "📻",
        "label": {
          "uk": "Радіо",
          "en": "The radio",
          "pl": "Radio"
        }
      },
      {
        "id": "bicycle",
        "emoji": "🚲",
        "label": {
          "uk": "Велосипед",
          "en": "The bicycle",
          "pl": "Rower"
        }
      },
      {
        "id": "car",
        "img": "things/inv_car",
        "emoji": "🚗",
        "label": {
          "uk": "Автомобіль",
          "en": "The car",
          "pl": "Samochód"
        }
      },
      {
        "id": "lightning_rod",
        "emoji": "⚡",
        "label": {
          "uk": "Громовідвід",
          "en": "The lightning rod",
          "pl": "Piorunochron"
        }
      }
    ],
    "correctId": "xray",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Цей винахід допомагає лікарям бачити кістки всередині тіла.",
          "en": "This invention helps doctors see the bones inside the body.",
          "pl": "Ten wynalazek pomaga lekarzom widzieć kości wewnątrz ciała."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Першим знімком була рука дружини вченого з обручкою.",
          "en": "The first picture was of the scientist’s wife’s hand with a ring.",
          "pl": "Pierwszym zdjęciem była dłoń żony uczonego z obrączką."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Рентгенівський знімок.",
          "en": "Four cards are left — The X-ray is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Zdjęcie rentgenowskie."
        }
      }
    ]
  },
  {
    "id": "T0053",
    "key": "world_inv:match_compass_internet_xray",
    "level": 10,
    "category": "medicine_science_it",
    "mechanic": "UI_DRAG_MATCH",
    "prompt": {
      "uk": "З’єднай кожен винахід із тим, хто чи де його придумав",
      "en": "Match each invention with who or where it was thought up",
      "pl": "Połącz każdy wynalazek z tym, kto lub gdzie go wymyślił"
    },
    "items": [
      {
        "id": "xray",
        "emoji": "🩻",
        "label": {
          "uk": "Рентгенівський знімок",
          "en": "The X-ray",
          "pl": "Zdjęcie rentgenowskie"
        }
      },
      {
        "id": "compass",
        "emoji": "🧭",
        "label": {
          "uk": "Компас",
          "en": "The compass",
          "pl": "Kompas"
        }
      },
      {
        "id": "internet",
        "emoji": "🌐",
        "label": {
          "uk": "Інтернет",
          "en": "The internet",
          "pl": "Internet"
        }
      }
    ],
    "slots": [
      {
        "id": "slot_internet",
        "emoji": "💻",
        "label": {
          "uk": "перша мережа комп’ютерів у США",
          "en": "the first computer network in the USA",
          "pl": "pierwsza sieć komputerów w USA"
        }
      },
      {
        "id": "slot_xray",
        "emoji": "🦴",
        "label": {
          "uk": "Вільгельм Рентген",
          "en": "Wilhelm Röntgen",
          "pl": "Wilhelm Röntgen"
        }
      },
      {
        "id": "slot_compass",
        "emoji": "🧲",
        "label": {
          "uk": "Стародавній Китай",
          "en": "Ancient China",
          "pl": "starożytne Chiny"
        }
      }
    ],
    "pairs": {
      "xray": "slot_xray",
      "compass": "slot_compass",
      "internet": "slot_internet"
    },
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Згадай, хто придумав кожну річ і в якій країні.",
          "en": "Think who thought up each thing and in which country.",
          "pl": "Pomyśl, kto wymyślił każdą rzecz i w jakim kraju."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей винахід допомагає лікарям бачити кістки всередині тіла.",
          "en": "This invention helps doctors see the bones inside the body.",
          "pl": "Ten wynalazek pomaga lekarzom widzieć kości wewnątrz ciała."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:xray,slot_xray",
        "text": {
          "uk": "Перша пара світиться: Рентгенівський знімок — Вільгельм Рентген.",
          "en": "The first pair is glowing: The X-ray — Wilhelm Röntgen.",
          "pl": "Pierwsza para świeci: Zdjęcie rentgenowskie — Wilhelm Röntgen."
        }
      }
    ]
  },
  {
    "id": "T0054",
    "key": "world_inv:chrono_wheel_bicycle_xray",
    "level": 10,
    "category": "ancient_mechanics",
    "mechanic": "UI_CHRONO_SEQUENCE",
    "prompt": {
      "uk": "Розстав винаходи на часовій лінії: від найдавнішого до найновішого",
      "en": "Place the inventions on the timeline from the earliest to the latest",
      "pl": "Ułóż wynalazki na osi czasu: od najdawniejszego do najnowszego"
    },
    "timelineTheme": "history_portal",
    "ends": {
      "uk": [
        "Найдавніше",
        "Найновіше"
      ],
      "en": [
        "Earliest",
        "Latest"
      ],
      "pl": [
        "Najdawniej",
        "Najnowsze"
      ]
    },
    "cards": [
      {
        "id": "wheel",
        "emoji": "🛞",
        "label": {
          "uk": "Колесо",
          "en": "The wheel",
          "pl": "Koło"
        }
      },
      {
        "id": "bicycle",
        "emoji": "🚲",
        "label": {
          "uk": "Велосипед",
          "en": "The bicycle",
          "pl": "Rower"
        }
      },
      {
        "id": "xray",
        "emoji": "🩻",
        "label": {
          "uk": "Рентгенівський знімок",
          "en": "The X-ray",
          "pl": "Zdjęcie rentgenowskie"
        }
      }
    ],
    "initial": [
      "xray",
      "wheel",
      "bicycle"
    ],
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, що з’явилося найдавніше, а що — найпізніше.",
          "en": "Think which came first and which came last.",
          "pl": "Pomyśl, co pojawiło się najdawniej, a co najpóźniej."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Роки винаходу: Рентгенівський знімок — 1895, Колесо — бл. 3500 р. до н. е., Велосипед — 1817.",
          "en": "Years of invention: The X-ray — 1895, The wheel — c. 3500 BC, The bicycle — 1817.",
          "pl": "Lata wynalezienia: Zdjęcie rentgenowskie — 1895, Koło — ok. 3500 p.n.e., Rower — 1817."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:slot_1,wheel",
        "text": {
          "uk": "Перша картка на осі — Колесо.",
          "en": "The first card on the timeline is The wheel.",
          "pl": "Pierwsza karta na osi to Koło."
        }
      }
    ]
  },
  {
    "id": "T0055",
    "key": "world_inv:sort_xray",
    "level": 10,
    "category": "medicine_science_it",
    "mechanic": "UI_SORTER_BINS",
    "prompt": {
      "uk": "У яку скриньку покласти картку «Рентгенівський знімок»?",
      "en": "Which box does the card “The X-ray” go in?",
      "pl": "Do którego pudełka włożyć kartę „Zdjęcie rentgenowskie”?"
    },
    "item": {
      "id": "xray",
      "emoji": "🩻",
      "label": {
        "uk": "Рентгенівський знімок",
        "en": "The X-ray",
        "pl": "Zdjęcie rentgenowskie"
      }
    },
    "bins": [
      {
        "id": "move",
        "emoji": "🚗",
        "label": {
          "uk": "Транспорт і подорожі",
          "en": "Transport and travel",
          "pl": "Transport i podróże"
        }
      },
      {
        "id": "talk",
        "emoji": "📞",
        "label": {
          "uk": "Зв’язок і знання",
          "en": "Communication and knowledge",
          "pl": "Łączność i wiedza"
        }
      },
      {
        "id": "see",
        "emoji": "🔬",
        "label": {
          "uk": "Наука й вимірювання",
          "en": "Science and measuring",
          "pl": "Nauka i pomiary"
        }
      },
      {
        "id": "home",
        "emoji": "🏠",
        "label": {
          "uk": "Дім і енергія",
          "en": "Home and energy",
          "pl": "Dom i energia"
        }
      }
    ],
    "correctBinId": "see",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, для чого цей винахід потрібен людям.",
          "en": "Think what people use this invention for.",
          "pl": "Pomyśl, do czego ludzie używają tego wynalazku."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей винахід допомагає лікарям бачити кістки всередині тіла.",
          "en": "This invention helps doctors see the bones inside the body.",
          "pl": "Ten wynalazek pomaga lekarzom widzieć kości wewnątrz ciała."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": null,
        "text": {
          "uk": "Цей винахід — у скриньці «Наука й вимірювання».",
          "en": "This invention goes in the box “Science and measuring”.",
          "pl": "Ten wynalazek trafia do pudełka „Nauka i pomiary”."
        }
      }
    ]
  }
]
```

## Рівень 11 — Холодильна машина
```json
[
  {
    "id": "T0056",
    "key": "world_inv:mystery_fridge",
    "level": 11,
    "category": "ancient_mechanics",
    "mechanic": "UI_MYSTERY_CASE",
    "caseTheme": "lab",
    "prompt": {
      "uk": "Відкрий валізу винахідника: на який винахід указують ці три підказки?",
      "en": "Open the inventor’s case: which invention do these three clues point to?",
      "pl": "Otwórz walizkę wynalazcy: na jaki wynalazek wskazują te trzy poszlaki?"
    },
    "clues": [
      {
        "id": "clue_1",
        "emoji": "🧊",
        "label": {
          "uk": "Лід, зроблений машиною",
          "en": "Ice made by a machine",
          "pl": "Lód zrobiony przez maszynę"
        }
      },
      {
        "id": "clue_2",
        "emoji": "🥛",
        "label": {
          "uk": "Холодне молоко",
          "en": "Cold milk",
          "pl": "Zimne mleko"
        }
      },
      {
        "id": "clue_3",
        "emoji": "❄️",
        "label": {
          "uk": "Холод усередині шафи",
          "en": "Cold inside a cupboard",
          "pl": "Zimno wewnątrz szafki"
        }
      }
    ],
    "options": [
      {
        "id": "xray",
        "img": "things/inv_xray",
        "emoji": "🩻",
        "label": {
          "uk": "Рентгенівський знімок",
          "en": "The X-ray",
          "pl": "Zdjęcie rentgenowskie"
        }
      },
      {
        "id": "fridge",
        "emoji": "🧊",
        "label": {
          "uk": "Холодильна машина",
          "en": "The refrigerating machine",
          "pl": "Maszyna chłodnicza"
        }
      },
      {
        "id": "thermometer",
        "emoji": "🌡️",
        "label": {
          "uk": "Ртутний термометр",
          "en": "The mercury thermometer",
          "pl": "Termometr rtęciowy"
        }
      },
      {
        "id": "balloon",
        "emoji": "🎈",
        "label": {
          "uk": "Повітряна куля",
          "en": "The hot-air balloon",
          "pl": "Balon na ogrzane powietrze"
        }
      },
      {
        "id": "bicycle",
        "emoji": "🚲",
        "label": {
          "uk": "Велосипед",
          "en": "The bicycle",
          "pl": "Rower"
        }
      },
      {
        "id": "radio",
        "img": "things/inv_radio",
        "emoji": "📻",
        "label": {
          "uk": "Радіо",
          "en": "The radio",
          "pl": "Radio"
        }
      },
      {
        "id": "car",
        "img": "things/inv_car",
        "emoji": "🚗",
        "label": {
          "uk": "Автомобіль",
          "en": "The car",
          "pl": "Samochód"
        }
      },
      {
        "id": "camera",
        "emoji": "📷",
        "label": {
          "uk": "Фотографія",
          "en": "Photography",
          "pl": "Fotografia"
        }
      },
      {
        "id": "lightning_rod",
        "emoji": "⚡",
        "label": {
          "uk": "Громовідвід",
          "en": "The lightning rod",
          "pl": "Piorunochron"
        }
      }
    ],
    "correctId": "fridge",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:clue_1",
        "text": {
          "uk": "Цей винахід береже їжу свіжою завдяки холоду.",
          "en": "This invention keeps food fresh with cold.",
          "pl": "Ten wynalazek utrzymuje jedzenie świeże dzięki zimnu."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "pulse:clue_2,clue_3",
        "text": {
          "uk": "Перша така машина вміла робити лід.",
          "en": "The first such machine could make ice.",
          "pl": "Pierwsza taka maszyna umiała robić lód."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Холодильна машина.",
          "en": "Four cards are left — The refrigerating machine is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Maszyna chłodnicza."
        }
      }
    ]
  },
  {
    "id": "T0057",
    "key": "world_inv:what_fridge",
    "level": 11,
    "category": "ancient_mechanics",
    "mechanic": "UI_GRID_CHOICE",
    "prompt": {
      "uk": "Який винахід пов’язаний із цим: Джейкоб Перкінс?",
      "en": "Which invention goes with this: Jacob Perkins?",
      "pl": "Który wynalazek wiąże się z tym: Jacob Perkins?"
    },
    "options": [
      {
        "id": "bicycle",
        "emoji": "🚲",
        "label": {
          "uk": "Велосипед",
          "en": "The bicycle",
          "pl": "Rower"
        }
      },
      {
        "id": "radio",
        "img": "things/inv_radio",
        "emoji": "📻",
        "label": {
          "uk": "Радіо",
          "en": "The radio",
          "pl": "Radio"
        }
      },
      {
        "id": "balloon",
        "emoji": "🎈",
        "label": {
          "uk": "Повітряна куля",
          "en": "The hot-air balloon",
          "pl": "Balon na ogrzane powietrze"
        }
      },
      {
        "id": "camera",
        "emoji": "📷",
        "label": {
          "uk": "Фотографія",
          "en": "Photography",
          "pl": "Fotografia"
        }
      },
      {
        "id": "xray",
        "img": "things/inv_xray",
        "emoji": "🩻",
        "label": {
          "uk": "Рентгенівський знімок",
          "en": "The X-ray",
          "pl": "Zdjęcie rentgenowskie"
        }
      },
      {
        "id": "lightning_rod",
        "emoji": "⚡",
        "label": {
          "uk": "Громовідвід",
          "en": "The lightning rod",
          "pl": "Piorunochron"
        }
      },
      {
        "id": "car",
        "img": "things/inv_car",
        "emoji": "🚗",
        "label": {
          "uk": "Автомобіль",
          "en": "The car",
          "pl": "Samochód"
        }
      },
      {
        "id": "fridge",
        "emoji": "🧊",
        "label": {
          "uk": "Холодильна машина",
          "en": "The refrigerating machine",
          "pl": "Maszyna chłodnicza"
        }
      },
      {
        "id": "thermometer",
        "emoji": "🌡️",
        "label": {
          "uk": "Ртутний термометр",
          "en": "The mercury thermometer",
          "pl": "Termometr rtęciowy"
        }
      }
    ],
    "correctId": "fridge",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Цей винахід береже їжу свіжою завдяки холоду.",
          "en": "This invention keeps food fresh with cold.",
          "pl": "Ten wynalazek utrzymuje jedzenie świeże dzięki zimnu."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Перша така машина вміла робити лід.",
          "en": "The first such machine could make ice.",
          "pl": "Pierwsza taka maszyna umiała robić lód."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Холодильна машина.",
          "en": "Four cards are left — The refrigerating machine is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Maszyna chłodnicza."
        }
      }
    ]
  },
  {
    "id": "T0058",
    "key": "world_inv:match_airplane_car_fridge",
    "level": 11,
    "category": "ancient_mechanics",
    "mechanic": "UI_DRAG_MATCH",
    "prompt": {
      "uk": "З’єднай кожен винахід із тим, хто чи де його придумав",
      "en": "Match each invention with who or where it was thought up",
      "pl": "Połącz każdy wynalazek z tym, kto lub gdzie go wymyślił"
    },
    "items": [
      {
        "id": "fridge",
        "emoji": "🧊",
        "label": {
          "uk": "Холодильна машина",
          "en": "The refrigerating machine",
          "pl": "Maszyna chłodnicza"
        }
      },
      {
        "id": "car",
        "emoji": "🚗",
        "label": {
          "uk": "Автомобіль",
          "en": "The car",
          "pl": "Samochód"
        }
      },
      {
        "id": "airplane",
        "emoji": "✈️",
        "label": {
          "uk": "Літак",
          "en": "The aeroplane",
          "pl": "Samolot"
        }
      }
    ],
    "slots": [
      {
        "id": "slot_airplane",
        "emoji": "🪽",
        "label": {
          "uk": "брати Райт",
          "en": "the Wright brothers",
          "pl": "bracia Wright"
        }
      },
      {
        "id": "slot_car",
        "emoji": "⛽",
        "label": {
          "uk": "Карл Бенц",
          "en": "Karl Benz",
          "pl": "Karl Benz"
        }
      },
      {
        "id": "slot_fridge",
        "emoji": "🧊",
        "label": {
          "uk": "Джейкоб Перкінс",
          "en": "Jacob Perkins",
          "pl": "Jacob Perkins"
        }
      }
    ],
    "pairs": {
      "fridge": "slot_fridge",
      "car": "slot_car",
      "airplane": "slot_airplane"
    },
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Згадай, хто придумав кожну річ і в якій країні.",
          "en": "Think who thought up each thing and in which country.",
          "pl": "Pomyśl, kto wymyślił każdą rzecz i w jakim kraju."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей винахід береже їжу свіжою завдяки холоду.",
          "en": "This invention keeps food fresh with cold.",
          "pl": "Ten wynalazek utrzymuje jedzenie świeże dzięki zimnu."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:fridge,slot_fridge",
        "text": {
          "uk": "Перша пара світиться: Холодильна машина — Джейкоб Перкінс.",
          "en": "The first pair is glowing: The refrigerating machine — Jacob Perkins.",
          "pl": "Pierwsza para świeci: Maszyna chłodnicza — Jacob Perkins."
        }
      }
    ]
  },
  {
    "id": "T0059",
    "key": "world_inv:chrono_compass_lightning_rod_fridge",
    "level": 11,
    "category": "ancient_mechanics",
    "mechanic": "UI_CHRONO_SEQUENCE",
    "prompt": {
      "uk": "Розстав винаходи на часовій лінії: від найдавнішого до найновішого",
      "en": "Place the inventions on the timeline from the earliest to the latest",
      "pl": "Ułóż wynalazki na osi czasu: od najdawniejszego do najnowszego"
    },
    "timelineTheme": "history_portal",
    "ends": {
      "uk": [
        "Найдавніше",
        "Найновіше"
      ],
      "en": [
        "Earliest",
        "Latest"
      ],
      "pl": [
        "Najdawniej",
        "Najnowsze"
      ]
    },
    "cards": [
      {
        "id": "compass",
        "emoji": "🧭",
        "label": {
          "uk": "Компас",
          "en": "The compass",
          "pl": "Kompas"
        }
      },
      {
        "id": "lightning_rod",
        "emoji": "⚡",
        "label": {
          "uk": "Громовідвід",
          "en": "The lightning rod",
          "pl": "Piorunochron"
        }
      },
      {
        "id": "fridge",
        "emoji": "🧊",
        "label": {
          "uk": "Холодильна машина",
          "en": "The refrigerating machine",
          "pl": "Maszyna chłodnicza"
        }
      }
    ],
    "initial": [
      "compass",
      "fridge",
      "lightning_rod"
    ],
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, що з’явилося найдавніше, а що — найпізніше.",
          "en": "Think which came first and which came last.",
          "pl": "Pomyśl, co pojawiło się najdawniej, a co najpóźniej."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Роки винаходу: Компас — бл. 1100, Холодильна машина — 1834, Громовідвід — 1752.",
          "en": "Years of invention: The compass — c. 1100, The refrigerating machine — 1834, The lightning rod — 1752.",
          "pl": "Lata wynalezienia: Kompas — ok. 1100, Maszyna chłodnicza — 1834, Piorunochron — 1752."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:slot_1,compass",
        "text": {
          "uk": "Перша картка на осі — Компас.",
          "en": "The first card on the timeline is The compass.",
          "pl": "Pierwsza karta na osi to Kompas."
        }
      }
    ]
  },
  {
    "id": "T0060",
    "key": "world_inv:sort_fridge",
    "level": 11,
    "category": "ancient_mechanics",
    "mechanic": "UI_SORTER_BINS",
    "prompt": {
      "uk": "У яку скриньку покласти картку «Холодильна машина»?",
      "en": "Which box does the card “The refrigerating machine” go in?",
      "pl": "Do którego pudełka włożyć kartę „Maszyna chłodnicza”?"
    },
    "item": {
      "id": "fridge",
      "emoji": "🧊",
      "label": {
        "uk": "Холодильна машина",
        "en": "The refrigerating machine",
        "pl": "Maszyna chłodnicza"
      }
    },
    "bins": [
      {
        "id": "move",
        "emoji": "🚗",
        "label": {
          "uk": "Транспорт і подорожі",
          "en": "Transport and travel",
          "pl": "Transport i podróże"
        }
      },
      {
        "id": "talk",
        "emoji": "📞",
        "label": {
          "uk": "Зв’язок і знання",
          "en": "Communication and knowledge",
          "pl": "Łączność i wiedza"
        }
      },
      {
        "id": "see",
        "emoji": "🔬",
        "label": {
          "uk": "Наука й вимірювання",
          "en": "Science and measuring",
          "pl": "Nauka i pomiary"
        }
      },
      {
        "id": "home",
        "emoji": "🏠",
        "label": {
          "uk": "Дім і енергія",
          "en": "Home and energy",
          "pl": "Dom i energia"
        }
      }
    ],
    "correctBinId": "home",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, для чого цей винахід потрібен людям.",
          "en": "Think what people use this invention for.",
          "pl": "Pomyśl, do czego ludzie używają tego wynalazku."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей винахід береже їжу свіжою завдяки холоду.",
          "en": "This invention keeps food fresh with cold.",
          "pl": "Ten wynalazek utrzymuje jedzenie świeże dzięki zimnu."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": null,
        "text": {
          "uk": "Цей винахід — у скриньці «Дім і енергія».",
          "en": "This invention goes in the box “Home and energy”.",
          "pl": "Ten wynalazek trafia do pudełka „Dom i energia”."
        }
      }
    ]
  }
]
```

## Рівень 12 — Абак
```json
[
  {
    "id": "T0061",
    "key": "world_inv:mystery_abacus",
    "level": 12,
    "category": "medicine_science_it",
    "mechanic": "UI_MYSTERY_CASE",
    "caseTheme": "lab",
    "prompt": {
      "uk": "Відкрий валізу винахідника: на який винахід указують ці три підказки?",
      "en": "Open the inventor’s case: which invention do these three clues point to?",
      "pl": "Otwórz walizkę wynalazcy: na jaki wynalazek wskazują te trzy poszlaki?"
    },
    "clues": [
      {
        "id": "clue_1",
        "emoji": "🟤",
        "label": {
          "uk": "Кісточки на дротиках",
          "en": "Beads on wires",
          "pl": "Koraliki na drucikach"
        }
      },
      {
        "id": "clue_2",
        "emoji": "🔢",
        "label": {
          "uk": "Рахунок десятками",
          "en": "Counting in tens",
          "pl": "Liczenie dziesiątkami"
        }
      },
      {
        "id": "clue_3",
        "emoji": "🏪",
        "label": {
          "uk": "Лавка давнього купця",
          "en": "An old merchant’s shop",
          "pl": "Sklepik dawnego kupca"
        }
      }
    ],
    "options": [
      {
        "id": "camera",
        "emoji": "📷",
        "label": {
          "uk": "Фотографія",
          "en": "Photography",
          "pl": "Fotografia"
        }
      },
      {
        "id": "balloon",
        "emoji": "🎈",
        "label": {
          "uk": "Повітряна куля",
          "en": "The hot-air balloon",
          "pl": "Balon na ogrzane powietrze"
        }
      },
      {
        "id": "xray",
        "img": "things/inv_xray",
        "emoji": "🩻",
        "label": {
          "uk": "Рентгенівський знімок",
          "en": "The X-ray",
          "pl": "Zdjęcie rentgenowskie"
        }
      },
      {
        "id": "lightning_rod",
        "emoji": "⚡",
        "label": {
          "uk": "Громовідвід",
          "en": "The lightning rod",
          "pl": "Piorunochron"
        }
      },
      {
        "id": "car",
        "img": "things/inv_car",
        "emoji": "🚗",
        "label": {
          "uk": "Автомобіль",
          "en": "The car",
          "pl": "Samochód"
        }
      },
      {
        "id": "bicycle",
        "emoji": "🚲",
        "label": {
          "uk": "Велосипед",
          "en": "The bicycle",
          "pl": "Rower"
        }
      },
      {
        "id": "abacus",
        "emoji": "🧮",
        "label": {
          "uk": "Абак",
          "en": "The abacus",
          "pl": "Abakus"
        }
      },
      {
        "id": "radio",
        "img": "things/inv_radio",
        "emoji": "📻",
        "label": {
          "uk": "Радіо",
          "en": "The radio",
          "pl": "Radio"
        }
      },
      {
        "id": "fridge",
        "emoji": "🧊",
        "label": {
          "uk": "Холодильна машина",
          "en": "The refrigerating machine",
          "pl": "Maszyna chłodnicza"
        }
      }
    ],
    "correctId": "abacus",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:clue_1",
        "text": {
          "uk": "Цей винахід допомагав рахувати дуже давно.",
          "en": "This invention helped people count a very long time ago.",
          "pl": "Ten wynalazek pomagał liczyć bardzo dawno temu."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "pulse:clue_2,clue_3",
        "text": {
          "uk": "На ньому рахують, пересуваючи кісточки.",
          "en": "You count on it by sliding beads.",
          "pl": "Liczy się na nim, przesuwając koraliki."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Абак.",
          "en": "Four cards are left — The abacus is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Abakus."
        }
      }
    ]
  },
  {
    "id": "T0062",
    "key": "world_inv:what_abacus",
    "level": 12,
    "category": "medicine_science_it",
    "mechanic": "UI_GRID_CHOICE",
    "prompt": {
      "uk": "Який винахід пов’язаний із цим: купці давньої Месопотамії?",
      "en": "Which invention goes with this: merchants of ancient Mesopotamia?",
      "pl": "Który wynalazek wiąże się z tym: kupcy dawnej Mezopotamii?"
    },
    "options": [
      {
        "id": "bicycle",
        "emoji": "🚲",
        "label": {
          "uk": "Велосипед",
          "en": "The bicycle",
          "pl": "Rower"
        }
      },
      {
        "id": "abacus",
        "emoji": "🧮",
        "label": {
          "uk": "Абак",
          "en": "The abacus",
          "pl": "Abakus"
        }
      },
      {
        "id": "xray",
        "img": "things/inv_xray",
        "emoji": "🩻",
        "label": {
          "uk": "Рентгенівський знімок",
          "en": "The X-ray",
          "pl": "Zdjęcie rentgenowskie"
        }
      },
      {
        "id": "radio",
        "img": "things/inv_radio",
        "emoji": "📻",
        "label": {
          "uk": "Радіо",
          "en": "The radio",
          "pl": "Radio"
        }
      },
      {
        "id": "balloon",
        "emoji": "🎈",
        "label": {
          "uk": "Повітряна куля",
          "en": "The hot-air balloon",
          "pl": "Balon na ogrzane powietrze"
        }
      },
      {
        "id": "lightning_rod",
        "emoji": "⚡",
        "label": {
          "uk": "Громовідвід",
          "en": "The lightning rod",
          "pl": "Piorunochron"
        }
      },
      {
        "id": "car",
        "img": "things/inv_car",
        "emoji": "🚗",
        "label": {
          "uk": "Автомобіль",
          "en": "The car",
          "pl": "Samochód"
        }
      },
      {
        "id": "fridge",
        "emoji": "🧊",
        "label": {
          "uk": "Холодильна машина",
          "en": "The refrigerating machine",
          "pl": "Maszyna chłodnicza"
        }
      },
      {
        "id": "camera",
        "emoji": "📷",
        "label": {
          "uk": "Фотографія",
          "en": "Photography",
          "pl": "Fotografia"
        }
      }
    ],
    "correctId": "abacus",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Цей винахід допомагав рахувати дуже давно.",
          "en": "This invention helped people count a very long time ago.",
          "pl": "Ten wynalazek pomagał liczyć bardzo dawno temu."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "На ньому рахують, пересуваючи кісточки.",
          "en": "You count on it by sliding beads.",
          "pl": "Liczy się na nim, przesuwając koraliki."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Абак.",
          "en": "Four cards are left — The abacus is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Abakus."
        }
      }
    ]
  },
  {
    "id": "T0063",
    "key": "world_inv:match_abacus_bicycle_paper",
    "level": 12,
    "category": "medicine_science_it",
    "mechanic": "UI_DRAG_MATCH",
    "prompt": {
      "uk": "З’єднай кожен винахід із тим, хто чи де його придумав",
      "en": "Match each invention with who or where it was thought up",
      "pl": "Połącz każdy wynalazek z tym, kto lub gdzie go wymyślił"
    },
    "items": [
      {
        "id": "abacus",
        "emoji": "🧮",
        "label": {
          "uk": "Абак",
          "en": "The abacus",
          "pl": "Abakus"
        }
      },
      {
        "id": "bicycle",
        "emoji": "🚲",
        "label": {
          "uk": "Велосипед",
          "en": "The bicycle",
          "pl": "Rower"
        }
      },
      {
        "id": "paper",
        "emoji": "📜",
        "label": {
          "uk": "Папір",
          "en": "Paper",
          "pl": "Papier"
        }
      }
    ],
    "slots": [
      {
        "id": "slot_abacus",
        "emoji": "🟤",
        "label": {
          "uk": "купці давньої Месопотамії",
          "en": "merchants of ancient Mesopotamia",
          "pl": "kupcy dawnej Mezopotamii"
        }
      },
      {
        "id": "slot_bicycle",
        "emoji": "🦶",
        "label": {
          "uk": "Карл Драйс і його біговий велосипед",
          "en": "Karl Drais and his running machine",
          "pl": "Karl Drais i jego rower biegowy"
        }
      },
      {
        "id": "slot_paper",
        "emoji": "🌳",
        "label": {
          "uk": "Цай Лунь, Стародавній Китай",
          "en": "Cai Lun, Ancient China",
          "pl": "Cai Lun, starożytne Chiny"
        }
      }
    ],
    "pairs": {
      "abacus": "slot_abacus",
      "bicycle": "slot_bicycle",
      "paper": "slot_paper"
    },
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Згадай, хто придумав кожну річ і в якій країні.",
          "en": "Think who thought up each thing and in which country.",
          "pl": "Pomyśl, kto wymyślił każdą rzecz i w jakim kraju."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей винахід допомагав рахувати дуже давно.",
          "en": "This invention helped people count a very long time ago.",
          "pl": "Ten wynalazek pomagał liczyć bardzo dawno temu."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:abacus,slot_abacus",
        "text": {
          "uk": "Перша пара світиться: Абак — купці давньої Месопотамії.",
          "en": "The first pair is glowing: The abacus — merchants of ancient Mesopotamia.",
          "pl": "Pierwsza para świeci: Abakus — kupcy dawnej Mezopotamii."
        }
      }
    ]
  },
  {
    "id": "T0064",
    "key": "world_inv:chrono_abacus_thermometer_fridge",
    "level": 12,
    "category": "ancient_mechanics",
    "mechanic": "UI_CHRONO_SEQUENCE",
    "prompt": {
      "uk": "Розстав винаходи на часовій лінії: від найдавнішого до найновішого",
      "en": "Place the inventions on the timeline from the earliest to the latest",
      "pl": "Ułóż wynalazki na osi czasu: od najdawniejszego do najnowszego"
    },
    "timelineTheme": "history_portal",
    "ends": {
      "uk": [
        "Найдавніше",
        "Найновіше"
      ],
      "en": [
        "Earliest",
        "Latest"
      ],
      "pl": [
        "Najdawniej",
        "Najnowsze"
      ]
    },
    "cards": [
      {
        "id": "abacus",
        "emoji": "🧮",
        "label": {
          "uk": "Абак",
          "en": "The abacus",
          "pl": "Abakus"
        }
      },
      {
        "id": "thermometer",
        "emoji": "🌡️",
        "label": {
          "uk": "Ртутний термометр",
          "en": "The mercury thermometer",
          "pl": "Termometr rtęciowy"
        }
      },
      {
        "id": "fridge",
        "emoji": "🧊",
        "label": {
          "uk": "Холодильна машина",
          "en": "The refrigerating machine",
          "pl": "Maszyna chłodnicza"
        }
      }
    ],
    "initial": [
      "thermometer",
      "abacus",
      "fridge"
    ],
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, що з’явилося найдавніше, а що — найпізніше.",
          "en": "Think which came first and which came last.",
          "pl": "Pomyśl, co pojawiło się najdawniej, a co najpóźniej."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Роки винаходу: Ртутний термометр — 1714, Абак — бл. 2500 р. до н. е., Холодильна машина — 1834.",
          "en": "Years of invention: The mercury thermometer — 1714, The abacus — c. 2500 BC, The refrigerating machine — 1834.",
          "pl": "Lata wynalezienia: Termometr rtęciowy — 1714, Abakus — ok. 2500 p.n.e., Maszyna chłodnicza — 1834."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:slot_1,abacus",
        "text": {
          "uk": "Перша картка на осі — Абак.",
          "en": "The first card on the timeline is The abacus.",
          "pl": "Pierwsza karta na osi to Abakus."
        }
      }
    ]
  },
  {
    "id": "T0065",
    "key": "world_inv:sort_abacus",
    "level": 12,
    "category": "medicine_science_it",
    "mechanic": "UI_SORTER_BINS",
    "prompt": {
      "uk": "У яку скриньку покласти картку «Абак»?",
      "en": "Which box does the card “The abacus” go in?",
      "pl": "Do którego pudełka włożyć kartę „Abakus”?"
    },
    "item": {
      "id": "abacus",
      "emoji": "🧮",
      "label": {
        "uk": "Абак",
        "en": "The abacus",
        "pl": "Abakus"
      }
    },
    "bins": [
      {
        "id": "move",
        "emoji": "🚗",
        "label": {
          "uk": "Транспорт і подорожі",
          "en": "Transport and travel",
          "pl": "Transport i podróże"
        }
      },
      {
        "id": "talk",
        "emoji": "📞",
        "label": {
          "uk": "Зв’язок і знання",
          "en": "Communication and knowledge",
          "pl": "Łączność i wiedza"
        }
      },
      {
        "id": "see",
        "emoji": "🔬",
        "label": {
          "uk": "Наука й вимірювання",
          "en": "Science and measuring",
          "pl": "Nauka i pomiary"
        }
      },
      {
        "id": "home",
        "emoji": "🏠",
        "label": {
          "uk": "Дім і енергія",
          "en": "Home and energy",
          "pl": "Dom i energia"
        }
      }
    ],
    "correctBinId": "see",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, для чого цей винахід потрібен людям.",
          "en": "Think what people use this invention for.",
          "pl": "Pomyśl, do czego ludzie używają tego wynalazku."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей винахід допомагав рахувати дуже давно.",
          "en": "This invention helped people count a very long time ago.",
          "pl": "Ten wynalazek pomagał liczyć bardzo dawno temu."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": null,
        "text": {
          "uk": "Цей винахід — у скриньці «Наука й вимірювання».",
          "en": "This invention goes in the box “Science and measuring”.",
          "pl": "Ten wynalazek trafia do pudełka „Nauka i pomiary”."
        }
      }
    ]
  }
]
```

## Рівень 13 — Механічний годинник
```json
[
  {
    "id": "T0066",
    "key": "world_inv:mystery_mech_clock",
    "level": 13,
    "category": "medicine_science_it",
    "mechanic": "UI_MYSTERY_CASE",
    "caseTheme": "lab",
    "prompt": {
      "uk": "Відкрий валізу винахідника: на який винахід указують ці три підказки?",
      "en": "Open the inventor’s case: which invention do these three clues point to?",
      "pl": "Otwórz walizkę wynalazcy: na jaki wynalazek wskazują te trzy poszlaki?"
    },
    "clues": [
      {
        "id": "clue_1",
        "emoji": "⚙️",
        "label": {
          "uk": "Зубчасті коліщата",
          "en": "Toothed wheels",
          "pl": "Koła zębate"
        }
      },
      {
        "id": "clue_2",
        "emoji": "🔔",
        "label": {
          "uk": "Дзвін на вежі",
          "en": "A bell in a tower",
          "pl": "Dzwon na wieży"
        }
      },
      {
        "id": "clue_3",
        "emoji": "⚖️",
        "label": {
          "uk": "Важка гиря",
          "en": "A heavy weight",
          "pl": "Ciężki odważnik"
        }
      }
    ],
    "options": [
      {
        "id": "radio",
        "img": "things/inv_radio",
        "emoji": "📻",
        "label": {
          "uk": "Радіо",
          "en": "The radio",
          "pl": "Radio"
        }
      },
      {
        "id": "fridge",
        "emoji": "🧊",
        "label": {
          "uk": "Холодильна машина",
          "en": "The refrigerating machine",
          "pl": "Maszyna chłodnicza"
        }
      },
      {
        "id": "bicycle",
        "emoji": "🚲",
        "label": {
          "uk": "Велосипед",
          "en": "The bicycle",
          "pl": "Rower"
        }
      },
      {
        "id": "car",
        "img": "things/inv_car",
        "emoji": "🚗",
        "label": {
          "uk": "Автомобіль",
          "en": "The car",
          "pl": "Samochód"
        }
      },
      {
        "id": "balloon",
        "emoji": "🎈",
        "label": {
          "uk": "Повітряна куля",
          "en": "The hot-air balloon",
          "pl": "Balon na ogrzane powietrze"
        }
      },
      {
        "id": "abacus",
        "emoji": "🧮",
        "label": {
          "uk": "Абак",
          "en": "The abacus",
          "pl": "Abakus"
        }
      },
      {
        "id": "mech_clock",
        "emoji": "🕰️",
        "label": {
          "uk": "Механічний годинник",
          "en": "The mechanical clock",
          "pl": "Zegar mechaniczny"
        }
      },
      {
        "id": "camera",
        "emoji": "📷",
        "label": {
          "uk": "Фотографія",
          "en": "Photography",
          "pl": "Fotografia"
        }
      },
      {
        "id": "xray",
        "img": "things/inv_xray",
        "emoji": "🩻",
        "label": {
          "uk": "Рентгенівський знімок",
          "en": "The X-ray",
          "pl": "Zdjęcie rentgenowskie"
        }
      }
    ],
    "correctId": "mech_clock",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:clue_1",
        "text": {
          "uk": "Перші такі прилади поставили на міських вежах.",
          "en": "The first of these were put on town towers.",
          "pl": "Pierwsze takie urządzenia stanęły na wieżach miast."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "pulse:clue_2,clue_3",
        "text": {
          "uk": "Він показує час завдяки коліщатам, що обертаються.",
          "en": "It shows the time with turning wheels.",
          "pl": "Pokazuje czas dzięki obracającym się kołom."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Механічний годинник.",
          "en": "Four cards are left — The mechanical clock is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Zegar mechaniczny."
        }
      }
    ]
  },
  {
    "id": "T0067",
    "key": "world_inv:what_mech_clock",
    "level": 13,
    "category": "medicine_science_it",
    "mechanic": "UI_GRID_CHOICE",
    "prompt": {
      "uk": "Який винахід пов’язаний із цим: майстри середньовічної Європи?",
      "en": "Which invention goes with this: craftsmen of medieval Europe?",
      "pl": "Który wynalazek wiąże się z tym: rzemieślnicy średniowiecznej Europy?"
    },
    "options": [
      {
        "id": "mech_clock",
        "emoji": "🕰️",
        "label": {
          "uk": "Механічний годинник",
          "en": "The mechanical clock",
          "pl": "Zegar mechaniczny"
        }
      },
      {
        "id": "xray",
        "img": "things/inv_xray",
        "emoji": "🩻",
        "label": {
          "uk": "Рентгенівський знімок",
          "en": "The X-ray",
          "pl": "Zdjęcie rentgenowskie"
        }
      },
      {
        "id": "radio",
        "img": "things/inv_radio",
        "emoji": "📻",
        "label": {
          "uk": "Радіо",
          "en": "The radio",
          "pl": "Radio"
        }
      },
      {
        "id": "camera",
        "emoji": "📷",
        "label": {
          "uk": "Фотографія",
          "en": "Photography",
          "pl": "Fotografia"
        }
      },
      {
        "id": "fridge",
        "emoji": "🧊",
        "label": {
          "uk": "Холодильна машина",
          "en": "The refrigerating machine",
          "pl": "Maszyna chłodnicza"
        }
      },
      {
        "id": "abacus",
        "emoji": "🧮",
        "label": {
          "uk": "Абак",
          "en": "The abacus",
          "pl": "Abakus"
        }
      },
      {
        "id": "bicycle",
        "emoji": "🚲",
        "label": {
          "uk": "Велосипед",
          "en": "The bicycle",
          "pl": "Rower"
        }
      },
      {
        "id": "car",
        "img": "things/inv_car",
        "emoji": "🚗",
        "label": {
          "uk": "Автомобіль",
          "en": "The car",
          "pl": "Samochód"
        }
      },
      {
        "id": "balloon",
        "emoji": "🎈",
        "label": {
          "uk": "Повітряна куля",
          "en": "The hot-air balloon",
          "pl": "Balon na ogrzane powietrze"
        }
      }
    ],
    "correctId": "mech_clock",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Перші такі прилади поставили на міських вежах.",
          "en": "The first of these were put on town towers.",
          "pl": "Pierwsze takie urządzenia stanęły na wieżach miast."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Він показує час завдяки коліщатам, що обертаються.",
          "en": "It shows the time with turning wheels.",
          "pl": "Pokazuje czas dzięki obracającym się kołom."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Механічний годинник.",
          "en": "Four cards are left — The mechanical clock is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Zegar mechaniczny."
        }
      }
    ]
  },
  {
    "id": "T0068",
    "key": "world_inv:match_bicycle_camera_mech_clock",
    "level": 13,
    "category": "medicine_science_it",
    "mechanic": "UI_DRAG_MATCH",
    "prompt": {
      "uk": "З’єднай кожен винахід із тим, хто чи де його придумав",
      "en": "Match each invention with who or where it was thought up",
      "pl": "Połącz każdy wynalazek z tym, kto lub gdzie go wymyślił"
    },
    "items": [
      {
        "id": "mech_clock",
        "emoji": "🕰️",
        "label": {
          "uk": "Механічний годинник",
          "en": "The mechanical clock",
          "pl": "Zegar mechaniczny"
        }
      },
      {
        "id": "camera",
        "emoji": "📷",
        "label": {
          "uk": "Фотографія",
          "en": "Photography",
          "pl": "Fotografia"
        }
      },
      {
        "id": "bicycle",
        "emoji": "🚲",
        "label": {
          "uk": "Велосипед",
          "en": "The bicycle",
          "pl": "Rower"
        }
      }
    ],
    "slots": [
      {
        "id": "slot_camera",
        "emoji": "📦",
        "label": {
          "uk": "Нісефор Ньєпс",
          "en": "Nicéphore Niépce",
          "pl": "Nicéphore Niépce"
        }
      },
      {
        "id": "slot_bicycle",
        "emoji": "🦶",
        "label": {
          "uk": "Карл Драйс і його біговий велосипед",
          "en": "Karl Drais and his running machine",
          "pl": "Karl Drais i jego rower biegowy"
        }
      },
      {
        "id": "slot_mech_clock",
        "emoji": "⚙️",
        "label": {
          "uk": "майстри середньовічної Європи",
          "en": "craftsmen of medieval Europe",
          "pl": "rzemieślnicy średniowiecznej Europy"
        }
      }
    ],
    "pairs": {
      "mech_clock": "slot_mech_clock",
      "camera": "slot_camera",
      "bicycle": "slot_bicycle"
    },
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Згадай, хто придумав кожну річ і в якій країні.",
          "en": "Think who thought up each thing and in which country.",
          "pl": "Pomyśl, kto wymyślił każdą rzecz i w jakim kraju."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Перші такі прилади поставили на міських вежах.",
          "en": "The first of these were put on town towers.",
          "pl": "Pierwsze takie urządzenia stanęły na wieżach miast."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:mech_clock,slot_mech_clock",
        "text": {
          "uk": "Перша пара світиться: Механічний годинник — майстри середньовічної Європи.",
          "en": "The first pair is glowing: The mechanical clock — craftsmen of medieval Europe.",
          "pl": "Pierwsza para świeci: Zegar mechaniczny — rzemieślnicy średniowiecznej Europy."
        }
      }
    ]
  },
  {
    "id": "T0069",
    "key": "world_inv:chrono_mech_clock_microscope_light_bulb",
    "level": 13,
    "category": "ancient_mechanics",
    "mechanic": "UI_CHRONO_SEQUENCE",
    "prompt": {
      "uk": "Розстав винаходи на часовій лінії: від найдавнішого до найновішого",
      "en": "Place the inventions on the timeline from the earliest to the latest",
      "pl": "Ułóż wynalazki na osi czasu: od najdawniejszego do najnowszego"
    },
    "timelineTheme": "history_portal",
    "ends": {
      "uk": [
        "Найдавніше",
        "Найновіше"
      ],
      "en": [
        "Earliest",
        "Latest"
      ],
      "pl": [
        "Najdawniej",
        "Najnowsze"
      ]
    },
    "cards": [
      {
        "id": "mech_clock",
        "emoji": "🕰️",
        "label": {
          "uk": "Механічний годинник",
          "en": "The mechanical clock",
          "pl": "Zegar mechaniczny"
        }
      },
      {
        "id": "microscope",
        "emoji": "🔬",
        "label": {
          "uk": "Мікроскоп",
          "en": "The microscope",
          "pl": "Mikroskop"
        }
      },
      {
        "id": "light_bulb",
        "emoji": "💡",
        "label": {
          "uk": "Електрична лампочка",
          "en": "The light bulb",
          "pl": "Żarówka"
        }
      }
    ],
    "initial": [
      "light_bulb",
      "microscope",
      "mech_clock"
    ],
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, що з’явилося найдавніше, а що — найпізніше.",
          "en": "Think which came first and which came last.",
          "pl": "Pomyśl, co pojawiło się najdawniej, a co najpóźniej."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Роки винаходу: Електрична лампочка — 1879, Мікроскоп — бл. 1590, Механічний годинник — бл. 1300.",
          "en": "Years of invention: The light bulb — 1879, The microscope — c. 1590, The mechanical clock — c. 1300.",
          "pl": "Lata wynalezienia: Żarówka — 1879, Mikroskop — ok. 1590, Zegar mechaniczny — ok. 1300."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:slot_1,mech_clock",
        "text": {
          "uk": "Перша картка на осі — Механічний годинник.",
          "en": "The first card on the timeline is The mechanical clock.",
          "pl": "Pierwsza karta na osi to Zegar mechaniczny."
        }
      }
    ]
  },
  {
    "id": "T0070",
    "key": "world_inv:sort_mech_clock",
    "level": 13,
    "category": "medicine_science_it",
    "mechanic": "UI_SORTER_BINS",
    "prompt": {
      "uk": "У яку скриньку покласти картку «Механічний годинник»?",
      "en": "Which box does the card “The mechanical clock” go in?",
      "pl": "Do którego pudełka włożyć kartę „Zegar mechaniczny”?"
    },
    "item": {
      "id": "mech_clock",
      "emoji": "🕰️",
      "label": {
        "uk": "Механічний годинник",
        "en": "The mechanical clock",
        "pl": "Zegar mechaniczny"
      }
    },
    "bins": [
      {
        "id": "move",
        "emoji": "🚗",
        "label": {
          "uk": "Транспорт і подорожі",
          "en": "Transport and travel",
          "pl": "Transport i podróże"
        }
      },
      {
        "id": "talk",
        "emoji": "📞",
        "label": {
          "uk": "Зв’язок і знання",
          "en": "Communication and knowledge",
          "pl": "Łączność i wiedza"
        }
      },
      {
        "id": "see",
        "emoji": "🔬",
        "label": {
          "uk": "Наука й вимірювання",
          "en": "Science and measuring",
          "pl": "Nauka i pomiary"
        }
      },
      {
        "id": "home",
        "emoji": "🏠",
        "label": {
          "uk": "Дім і енергія",
          "en": "Home and energy",
          "pl": "Dom i energia"
        }
      }
    ],
    "correctBinId": "see",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, для чого цей винахід потрібен людям.",
          "en": "Think what people use this invention for.",
          "pl": "Pomyśl, do czego ludzie używają tego wynalazku."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Перші такі прилади поставили на міських вежах.",
          "en": "The first of these were put on town towers.",
          "pl": "Pierwsze takie urządzenia stanęły na wieżach miast."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": null,
        "text": {
          "uk": "Цей винахід — у скриньці «Наука й вимірювання».",
          "en": "This invention goes in the box “Science and measuring”.",
          "pl": "Ten wynalazek trafia do pudełka „Nauka i pomiary”."
        }
      }
    ]
  }
]
```

## Рівень 14 — Окуляри
```json
[
  {
    "id": "T0071",
    "key": "world_inv:mystery_glasses",
    "level": 14,
    "category": "medicine_science_it",
    "mechanic": "UI_MYSTERY_CASE",
    "caseTheme": "lab",
    "prompt": {
      "uk": "Відкрий валізу винахідника: на який винахід указують ці три підказки?",
      "en": "Open the inventor’s case: which invention do these three clues point to?",
      "pl": "Otwórz walizkę wynalazcy: na jaki wynalazek wskazują te trzy poszlaki?"
    },
    "clues": [
      {
        "id": "clue_1",
        "emoji": "🔍",
        "label": {
          "uk": "Дві шліфовані лінзи",
          "en": "Two polished lenses",
          "pl": "Dwie szlifowane soczewki"
        }
      },
      {
        "id": "clue_2",
        "emoji": "📖",
        "label": {
          "uk": "Дрібні літери в книжці",
          "en": "Small letters in a book",
          "pl": "Drobne litery w książce"
        }
      },
      {
        "id": "clue_3",
        "emoji": "👃",
        "label": {
          "uk": "Оправа на носі",
          "en": "A frame on the nose",
          "pl": "Oprawka na nosie"
        }
      }
    ],
    "options": [
      {
        "id": "car",
        "img": "things/inv_car",
        "emoji": "🚗",
        "label": {
          "uk": "Автомобіль",
          "en": "The car",
          "pl": "Samochód"
        }
      },
      {
        "id": "bicycle",
        "emoji": "🚲",
        "label": {
          "uk": "Велосипед",
          "en": "The bicycle",
          "pl": "Rower"
        }
      },
      {
        "id": "radio",
        "img": "things/inv_radio",
        "emoji": "📻",
        "label": {
          "uk": "Радіо",
          "en": "The radio",
          "pl": "Radio"
        }
      },
      {
        "id": "fridge",
        "emoji": "🧊",
        "label": {
          "uk": "Холодильна машина",
          "en": "The refrigerating machine",
          "pl": "Maszyna chłodnicza"
        }
      },
      {
        "id": "camera",
        "emoji": "📷",
        "label": {
          "uk": "Фотографія",
          "en": "Photography",
          "pl": "Fotografia"
        }
      },
      {
        "id": "xray",
        "img": "things/inv_xray",
        "emoji": "🩻",
        "label": {
          "uk": "Рентгенівський знімок",
          "en": "The X-ray",
          "pl": "Zdjęcie rentgenowskie"
        }
      },
      {
        "id": "mech_clock",
        "emoji": "🕰️",
        "label": {
          "uk": "Механічний годинник",
          "en": "The mechanical clock",
          "pl": "Zegar mechaniczny"
        }
      },
      {
        "id": "glasses",
        "emoji": "👓",
        "label": {
          "uk": "Окуляри",
          "en": "Eyeglasses",
          "pl": "Okulary"
        }
      },
      {
        "id": "abacus",
        "emoji": "🧮",
        "label": {
          "uk": "Абак",
          "en": "The abacus",
          "pl": "Abakus"
        }
      }
    ],
    "correctId": "glasses",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:clue_1",
        "text": {
          "uk": "Цей винахід з’явився в Італії понад сімсот років тому.",
          "en": "This invention appeared in Italy more than seven hundred years ago.",
          "pl": "Ten wynalazek pojawił się we Włoszech ponad siedemset lat temu."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "pulse:clue_2,clue_3",
        "text": {
          "uk": "Він допомагає людям краще бачити.",
          "en": "It helps people see better.",
          "pl": "Pomaga ludziom lepiej widzieć."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Окуляри.",
          "en": "Four cards are left — Eyeglasses is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Okulary."
        }
      }
    ]
  },
  {
    "id": "T0072",
    "key": "world_inv:what_glasses",
    "level": 14,
    "category": "medicine_science_it",
    "mechanic": "UI_GRID_CHOICE",
    "prompt": {
      "uk": "Який винахід пов’язаний із цим: майстри Італії?",
      "en": "Which invention goes with this: craftsmen of Italy?",
      "pl": "Który wynalazek wiąże się z tym: rzemieślnicy z Włoch?"
    },
    "options": [
      {
        "id": "mech_clock",
        "emoji": "🕰️",
        "label": {
          "uk": "Механічний годинник",
          "en": "The mechanical clock",
          "pl": "Zegar mechaniczny"
        }
      },
      {
        "id": "glasses",
        "emoji": "👓",
        "label": {
          "uk": "Окуляри",
          "en": "Eyeglasses",
          "pl": "Okulary"
        }
      },
      {
        "id": "camera",
        "emoji": "📷",
        "label": {
          "uk": "Фотографія",
          "en": "Photography",
          "pl": "Fotografia"
        }
      },
      {
        "id": "xray",
        "img": "things/inv_xray",
        "emoji": "🩻",
        "label": {
          "uk": "Рентгенівський знімок",
          "en": "The X-ray",
          "pl": "Zdjęcie rentgenowskie"
        }
      },
      {
        "id": "abacus",
        "emoji": "🧮",
        "label": {
          "uk": "Абак",
          "en": "The abacus",
          "pl": "Abakus"
        }
      },
      {
        "id": "bicycle",
        "emoji": "🚲",
        "label": {
          "uk": "Велосипед",
          "en": "The bicycle",
          "pl": "Rower"
        }
      },
      {
        "id": "radio",
        "img": "things/inv_radio",
        "emoji": "📻",
        "label": {
          "uk": "Радіо",
          "en": "The radio",
          "pl": "Radio"
        }
      },
      {
        "id": "fridge",
        "emoji": "🧊",
        "label": {
          "uk": "Холодильна машина",
          "en": "The refrigerating machine",
          "pl": "Maszyna chłodnicza"
        }
      },
      {
        "id": "car",
        "img": "things/inv_car",
        "emoji": "🚗",
        "label": {
          "uk": "Автомобіль",
          "en": "The car",
          "pl": "Samochód"
        }
      }
    ],
    "correctId": "glasses",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Цей винахід з’явився в Італії понад сімсот років тому.",
          "en": "This invention appeared in Italy more than seven hundred years ago.",
          "pl": "Ten wynalazek pojawił się we Włoszech ponad siedemset lat temu."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Він допомагає людям краще бачити.",
          "en": "It helps people see better.",
          "pl": "Pomaga ludziom lepiej widzieć."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Окуляри.",
          "en": "Four cards are left — Eyeglasses is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Okulary."
        }
      }
    ]
  },
  {
    "id": "T0073",
    "key": "world_inv:match_glasses_light_bulb_radio",
    "level": 14,
    "category": "medicine_science_it",
    "mechanic": "UI_DRAG_MATCH",
    "prompt": {
      "uk": "З’єднай кожен винахід із тим, хто чи де його придумав",
      "en": "Match each invention with who or where it was thought up",
      "pl": "Połącz każdy wynalazek z tym, kto lub gdzie go wymyślił"
    },
    "items": [
      {
        "id": "glasses",
        "emoji": "👓",
        "label": {
          "uk": "Окуляри",
          "en": "Eyeglasses",
          "pl": "Okulary"
        }
      },
      {
        "id": "radio",
        "emoji": "📻",
        "label": {
          "uk": "Радіо",
          "en": "The radio",
          "pl": "Radio"
        }
      },
      {
        "id": "light_bulb",
        "emoji": "💡",
        "label": {
          "uk": "Електрична лампочка",
          "en": "The light bulb",
          "pl": "Żarówka"
        }
      }
    ],
    "slots": [
      {
        "id": "slot_glasses",
        "emoji": "🔍",
        "label": {
          "uk": "майстри Італії",
          "en": "craftsmen of Italy",
          "pl": "rzemieślnicy z Włoch"
        }
      },
      {
        "id": "slot_radio",
        "emoji": "📡",
        "label": {
          "uk": "Гульєльмо Марконі",
          "en": "Guglielmo Marconi",
          "pl": "Guglielmo Marconi"
        }
      },
      {
        "id": "slot_light_bulb",
        "emoji": "🔌",
        "label": {
          "uk": "Томас Едісон",
          "en": "Thomas Edison",
          "pl": "Thomas Edison"
        }
      }
    ],
    "pairs": {
      "glasses": "slot_glasses",
      "radio": "slot_radio",
      "light_bulb": "slot_light_bulb"
    },
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Згадай, хто придумав кожну річ і в якій країні.",
          "en": "Think who thought up each thing and in which country.",
          "pl": "Pomyśl, kto wymyślił każdą rzecz i w jakim kraju."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей винахід з’явився в Італії понад сімсот років тому.",
          "en": "This invention appeared in Italy more than seven hundred years ago.",
          "pl": "Ten wynalazek pojawił się we Włoszech ponad siedemset lat temu."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:glasses,slot_glasses",
        "text": {
          "uk": "Перша пара світиться: Окуляри — майстри Італії.",
          "en": "The first pair is glowing: Eyeglasses — craftsmen of Italy.",
          "pl": "Pierwsza para świeci: Okulary — rzemieślnicy z Włoch."
        }
      }
    ]
  },
  {
    "id": "T0074",
    "key": "world_inv:chrono_glasses_balloon_airplane",
    "level": 14,
    "category": "ancient_mechanics",
    "mechanic": "UI_CHRONO_SEQUENCE",
    "prompt": {
      "uk": "Розстав винаходи на часовій лінії: від найдавнішого до найновішого",
      "en": "Place the inventions on the timeline from the earliest to the latest",
      "pl": "Ułóż wynalazki na osi czasu: od najdawniejszego do najnowszego"
    },
    "timelineTheme": "history_portal",
    "ends": {
      "uk": [
        "Найдавніше",
        "Найновіше"
      ],
      "en": [
        "Earliest",
        "Latest"
      ],
      "pl": [
        "Najdawniej",
        "Najnowsze"
      ]
    },
    "cards": [
      {
        "id": "glasses",
        "emoji": "👓",
        "label": {
          "uk": "Окуляри",
          "en": "Eyeglasses",
          "pl": "Okulary"
        }
      },
      {
        "id": "balloon",
        "emoji": "🎈",
        "label": {
          "uk": "Повітряна куля",
          "en": "The hot-air balloon",
          "pl": "Balon na ogrzane powietrze"
        }
      },
      {
        "id": "airplane",
        "emoji": "✈️",
        "label": {
          "uk": "Літак",
          "en": "The aeroplane",
          "pl": "Samolot"
        }
      }
    ],
    "initial": [
      "balloon",
      "glasses",
      "airplane"
    ],
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, що з’явилося найдавніше, а що — найпізніше.",
          "en": "Think which came first and which came last.",
          "pl": "Pomyśl, co pojawiło się najdawniej, a co najpóźniej."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Роки винаходу: Повітряна куля — 1783, Окуляри — бл. 1286, Літак — 1903.",
          "en": "Years of invention: The hot-air balloon — 1783, Eyeglasses — c. 1286, The aeroplane — 1903.",
          "pl": "Lata wynalezienia: Balon na ogrzane powietrze — 1783, Okulary — ok. 1286, Samolot — 1903."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:slot_1,glasses",
        "text": {
          "uk": "Перша картка на осі — Окуляри.",
          "en": "The first card on the timeline is Eyeglasses.",
          "pl": "Pierwsza karta na osi to Okulary."
        }
      }
    ]
  },
  {
    "id": "T0075",
    "key": "world_inv:sort_glasses",
    "level": 14,
    "category": "medicine_science_it",
    "mechanic": "UI_SORTER_BINS",
    "prompt": {
      "uk": "У яку скриньку покласти картку «Окуляри»?",
      "en": "Which box does the card “Eyeglasses” go in?",
      "pl": "Do którego pudełka włożyć kartę „Okulary”?"
    },
    "item": {
      "id": "glasses",
      "emoji": "👓",
      "label": {
        "uk": "Окуляри",
        "en": "Eyeglasses",
        "pl": "Okulary"
      }
    },
    "bins": [
      {
        "id": "move",
        "emoji": "🚗",
        "label": {
          "uk": "Транспорт і подорожі",
          "en": "Transport and travel",
          "pl": "Transport i podróże"
        }
      },
      {
        "id": "talk",
        "emoji": "📞",
        "label": {
          "uk": "Зв’язок і знання",
          "en": "Communication and knowledge",
          "pl": "Łączność i wiedza"
        }
      },
      {
        "id": "see",
        "emoji": "🔬",
        "label": {
          "uk": "Наука й вимірювання",
          "en": "Science and measuring",
          "pl": "Nauka i pomiary"
        }
      },
      {
        "id": "home",
        "emoji": "🏠",
        "label": {
          "uk": "Дім і енергія",
          "en": "Home and energy",
          "pl": "Dom i energia"
        }
      }
    ],
    "correctBinId": "see",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, для чого цей винахід потрібен людям.",
          "en": "Think what people use this invention for.",
          "pl": "Pomyśl, do czego ludzie używają tego wynalazku."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей винахід з’явився в Італії понад сімсот років тому.",
          "en": "This invention appeared in Italy more than seven hundred years ago.",
          "pl": "Ten wynalazek pojawił się we Włoszech ponad siedemset lat temu."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": null,
        "text": {
          "uk": "Цей винахід — у скриньці «Наука й вимірювання».",
          "en": "This invention goes in the box “Science and measuring”.",
          "pl": "Ten wynalazek trafia do pudełka „Nauka i pomiary”."
        }
      }
    ]
  }
]
```

## Рівень 15 — Парашут
```json
[
  {
    "id": "T0076",
    "key": "world_inv:mystery_parachute",
    "level": 15,
    "category": "energy_transport",
    "mechanic": "UI_MYSTERY_CASE",
    "caseTheme": "suitcase",
    "prompt": {
      "uk": "Відкрий валізу винахідника: на який винахід указують ці три підказки?",
      "en": "Open the inventor’s case: which invention do these three clues point to?",
      "pl": "Otwórz walizkę wynalazcy: na jaki wynalazek wskazują te trzy poszlaki?"
    },
    "clues": [
      {
        "id": "clue_1",
        "emoji": "✏️",
        "label": {
          "uk": "Малюнок Леонардо да Вінчі",
          "en": "A drawing by Leonardo da Vinci",
          "pl": "Rysunek Leonarda da Vinci"
        }
      },
      {
        "id": "clue_2",
        "emoji": "🎈",
        "label": {
          "uk": "Стрибок з повітряної кулі",
          "en": "A jump from a balloon",
          "pl": "Skok z balonu"
        }
      },
      {
        "id": "clue_3",
        "emoji": "🪢",
        "label": {
          "uk": "Шовковий купол на мотузках",
          "en": "A silk canopy on ropes",
          "pl": "Jedwabna czasza na linkach"
        }
      }
    ],
    "options": [
      {
        "id": "fridge",
        "emoji": "🧊",
        "label": {
          "uk": "Холодильна машина",
          "en": "The refrigerating machine",
          "pl": "Maszyna chłodnicza"
        }
      },
      {
        "id": "glasses",
        "emoji": "👓",
        "label": {
          "uk": "Окуляри",
          "en": "Eyeglasses",
          "pl": "Okulary"
        }
      },
      {
        "id": "mech_clock",
        "emoji": "🕰️",
        "label": {
          "uk": "Механічний годинник",
          "en": "The mechanical clock",
          "pl": "Zegar mechaniczny"
        }
      },
      {
        "id": "radio",
        "img": "things/inv_radio",
        "emoji": "📻",
        "label": {
          "uk": "Радіо",
          "en": "The radio",
          "pl": "Radio"
        }
      },
      {
        "id": "car",
        "img": "things/inv_car",
        "emoji": "🚗",
        "label": {
          "uk": "Автомобіль",
          "en": "The car",
          "pl": "Samochód"
        }
      },
      {
        "id": "abacus",
        "emoji": "🧮",
        "label": {
          "uk": "Абак",
          "en": "The abacus",
          "pl": "Abakus"
        }
      },
      {
        "id": "xray",
        "img": "things/inv_xray",
        "emoji": "🩻",
        "label": {
          "uk": "Рентгенівський знімок",
          "en": "The X-ray",
          "pl": "Zdjęcie rentgenowskie"
        }
      },
      {
        "id": "parachute",
        "emoji": "🪂",
        "label": {
          "uk": "Парашут",
          "en": "The parachute",
          "pl": "Spadochron"
        }
      },
      {
        "id": "bicycle",
        "emoji": "🚲",
        "label": {
          "uk": "Велосипед",
          "en": "The bicycle",
          "pl": "Rower"
        }
      }
    ],
    "correctId": "parachute",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:clue_1",
        "text": {
          "uk": "Цей винахід допомагає повільно спуститися з висоти.",
          "en": "This invention helps you come down slowly from a height.",
          "pl": "Ten wynalazek pomaga powoli opaść z wysokości."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "pulse:clue_2,clue_3",
        "text": {
          "uk": "У 1797 році француз стрибнув із ним з повітряної кулі.",
          "en": "In 1797 a Frenchman jumped with it from a balloon.",
          "pl": "W 1797 roku Francuz skoczył z nim z balonu."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Парашут.",
          "en": "Four cards are left — The parachute is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Spadochron."
        }
      }
    ]
  },
  {
    "id": "T0077",
    "key": "world_inv:what_parachute",
    "level": 15,
    "category": "energy_transport",
    "mechanic": "UI_GRID_CHOICE",
    "prompt": {
      "uk": "Який винахід пов’язаний із цим: Андре-Жак Гарнерен?",
      "en": "Which invention goes with this: André-Jacques Garnerin?",
      "pl": "Który wynalazek wiąże się z tym: André-Jacques Garnerin?"
    },
    "options": [
      {
        "id": "radio",
        "img": "things/inv_radio",
        "emoji": "📻",
        "label": {
          "uk": "Радіо",
          "en": "The radio",
          "pl": "Radio"
        }
      },
      {
        "id": "fridge",
        "emoji": "🧊",
        "label": {
          "uk": "Холодильна машина",
          "en": "The refrigerating machine",
          "pl": "Maszyna chłodnicza"
        }
      },
      {
        "id": "abacus",
        "emoji": "🧮",
        "label": {
          "uk": "Абак",
          "en": "The abacus",
          "pl": "Abakus"
        }
      },
      {
        "id": "parachute",
        "emoji": "🪂",
        "label": {
          "uk": "Парашут",
          "en": "The parachute",
          "pl": "Spadochron"
        }
      },
      {
        "id": "glasses",
        "emoji": "👓",
        "label": {
          "uk": "Окуляри",
          "en": "Eyeglasses",
          "pl": "Okulary"
        }
      },
      {
        "id": "mech_clock",
        "emoji": "🕰️",
        "label": {
          "uk": "Механічний годинник",
          "en": "The mechanical clock",
          "pl": "Zegar mechaniczny"
        }
      },
      {
        "id": "bicycle",
        "emoji": "🚲",
        "label": {
          "uk": "Велосипед",
          "en": "The bicycle",
          "pl": "Rower"
        }
      },
      {
        "id": "xray",
        "img": "things/inv_xray",
        "emoji": "🩻",
        "label": {
          "uk": "Рентгенівський знімок",
          "en": "The X-ray",
          "pl": "Zdjęcie rentgenowskie"
        }
      },
      {
        "id": "car",
        "img": "things/inv_car",
        "emoji": "🚗",
        "label": {
          "uk": "Автомобіль",
          "en": "The car",
          "pl": "Samochód"
        }
      }
    ],
    "correctId": "parachute",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Цей винахід допомагає повільно спуститися з висоти.",
          "en": "This invention helps you come down slowly from a height.",
          "pl": "Ten wynalazek pomaga powoli opaść z wysokości."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "У 1797 році француз стрибнув із ним з повітряної кулі.",
          "en": "In 1797 a Frenchman jumped with it from a balloon.",
          "pl": "W 1797 roku Francuz skoczył z nim z balonu."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Парашут.",
          "en": "Four cards are left — The parachute is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Spadochron."
        }
      }
    ]
  },
  {
    "id": "T0078",
    "key": "world_inv:match_internet_microscope_parachute",
    "level": 15,
    "category": "energy_transport",
    "mechanic": "UI_DRAG_MATCH",
    "prompt": {
      "uk": "З’єднай кожен винахід із тим, хто чи де його придумав",
      "en": "Match each invention with who or where it was thought up",
      "pl": "Połącz każdy wynalazek z tym, kto lub gdzie go wymyślił"
    },
    "items": [
      {
        "id": "parachute",
        "emoji": "🪂",
        "label": {
          "uk": "Парашут",
          "en": "The parachute",
          "pl": "Spadochron"
        }
      },
      {
        "id": "internet",
        "emoji": "🌐",
        "label": {
          "uk": "Інтернет",
          "en": "The internet",
          "pl": "Internet"
        }
      },
      {
        "id": "microscope",
        "emoji": "🔬",
        "label": {
          "uk": "Мікроскоп",
          "en": "The microscope",
          "pl": "Mikroskop"
        }
      }
    ],
    "slots": [
      {
        "id": "slot_parachute",
        "emoji": "✏️",
        "label": {
          "uk": "Андре-Жак Гарнерен",
          "en": "André-Jacques Garnerin",
          "pl": "André-Jacques Garnerin"
        }
      },
      {
        "id": "slot_internet",
        "emoji": "💻",
        "label": {
          "uk": "перша мережа комп’ютерів у США",
          "en": "the first computer network in the USA",
          "pl": "pierwsza sieć komputerów w USA"
        }
      },
      {
        "id": "slot_microscope",
        "emoji": "🔍",
        "label": {
          "uk": "майстри окулярів із Нідерландів",
          "en": "spectacle makers in the Netherlands",
          "pl": "holenderscy wytwórcy okularów"
        }
      }
    ],
    "pairs": {
      "parachute": "slot_parachute",
      "internet": "slot_internet",
      "microscope": "slot_microscope"
    },
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Згадай, хто придумав кожну річ і в якій країні.",
          "en": "Think who thought up each thing and in which country.",
          "pl": "Pomyśl, kto wymyślił każdą rzecz i w jakim kraju."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей винахід допомагає повільно спуститися з висоти.",
          "en": "This invention helps you come down slowly from a height.",
          "pl": "Ten wynalazek pomaga powoli opaść z wysokości."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:parachute,slot_parachute",
        "text": {
          "uk": "Перша пара світиться: Парашут — Андре-Жак Гарнерен.",
          "en": "The first pair is glowing: The parachute — André-Jacques Garnerin.",
          "pl": "Pierwsza para świeci: Spadochron — André-Jacques Garnerin."
        }
      }
    ]
  },
  {
    "id": "T0079",
    "key": "world_inv:chrono_paper_mech_clock_parachute",
    "level": 15,
    "category": "ancient_mechanics",
    "mechanic": "UI_CHRONO_SEQUENCE",
    "prompt": {
      "uk": "Розстав винаходи на часовій лінії: від найдавнішого до найновішого",
      "en": "Place the inventions on the timeline from the earliest to the latest",
      "pl": "Ułóż wynalazki na osi czasu: od najdawniejszego do najnowszego"
    },
    "timelineTheme": "history_portal",
    "ends": {
      "uk": [
        "Найдавніше",
        "Найновіше"
      ],
      "en": [
        "Earliest",
        "Latest"
      ],
      "pl": [
        "Najdawniej",
        "Najnowsze"
      ]
    },
    "cards": [
      {
        "id": "paper",
        "emoji": "📜",
        "label": {
          "uk": "Папір",
          "en": "Paper",
          "pl": "Papier"
        }
      },
      {
        "id": "mech_clock",
        "emoji": "🕰️",
        "label": {
          "uk": "Механічний годинник",
          "en": "The mechanical clock",
          "pl": "Zegar mechaniczny"
        }
      },
      {
        "id": "parachute",
        "emoji": "🪂",
        "label": {
          "uk": "Парашут",
          "en": "The parachute",
          "pl": "Spadochron"
        }
      }
    ],
    "initial": [
      "parachute",
      "paper",
      "mech_clock"
    ],
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, що з’явилося найдавніше, а що — найпізніше.",
          "en": "Think which came first and which came last.",
          "pl": "Pomyśl, co pojawiło się najdawniej, a co najpóźniej."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Роки винаходу: Парашут — 1797, Папір — бл. 105, Механічний годинник — бл. 1300.",
          "en": "Years of invention: The parachute — 1797, Paper — c. 105, The mechanical clock — c. 1300.",
          "pl": "Lata wynalezienia: Spadochron — 1797, Papier — ok. 105, Zegar mechaniczny — ok. 1300."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:slot_1,paper",
        "text": {
          "uk": "Перша картка на осі — Папір.",
          "en": "The first card on the timeline is Paper.",
          "pl": "Pierwsza karta na osi to Papier."
        }
      }
    ]
  },
  {
    "id": "T0080",
    "key": "world_inv:sort_parachute",
    "level": 15,
    "category": "energy_transport",
    "mechanic": "UI_SORTER_BINS",
    "prompt": {
      "uk": "У яку скриньку покласти картку «Парашут»?",
      "en": "Which box does the card “The parachute” go in?",
      "pl": "Do którego pudełka włożyć kartę „Spadochron”?"
    },
    "item": {
      "id": "parachute",
      "emoji": "🪂",
      "label": {
        "uk": "Парашут",
        "en": "The parachute",
        "pl": "Spadochron"
      }
    },
    "bins": [
      {
        "id": "move",
        "emoji": "🚗",
        "label": {
          "uk": "Транспорт і подорожі",
          "en": "Transport and travel",
          "pl": "Transport i podróże"
        }
      },
      {
        "id": "talk",
        "emoji": "📞",
        "label": {
          "uk": "Зв’язок і знання",
          "en": "Communication and knowledge",
          "pl": "Łączność i wiedza"
        }
      },
      {
        "id": "see",
        "emoji": "🔬",
        "label": {
          "uk": "Наука й вимірювання",
          "en": "Science and measuring",
          "pl": "Nauka i pomiary"
        }
      },
      {
        "id": "home",
        "emoji": "🏠",
        "label": {
          "uk": "Дім і енергія",
          "en": "Home and energy",
          "pl": "Dom i energia"
        }
      }
    ],
    "correctBinId": "move",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, для чого цей винахід потрібен людям.",
          "en": "Think what people use this invention for.",
          "pl": "Pomyśl, do czego ludzie używają tego wynalazku."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей винахід допомагає повільно спуститися з висоти.",
          "en": "This invention helps you come down slowly from a height.",
          "pl": "Ten wynalazek pomaga powoli opaść z wysokości."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": null,
        "text": {
          "uk": "Цей винахід — у скриньці «Транспорт і подорожі».",
          "en": "This invention goes in the box “Transport and travel”.",
          "pl": "Ten wynalazek trafia do pudełka „Transport i podróże”."
        }
      }
    ]
  }
]
```

## Рівень 16 — Швейна машинка
```json
[
  {
    "id": "T0081",
    "key": "world_inv:mystery_sewing",
    "level": 16,
    "category": "ancient_mechanics",
    "mechanic": "UI_MYSTERY_CASE",
    "caseTheme": "lab",
    "prompt": {
      "uk": "Відкрий валізу винахідника: на який винахід указують ці три підказки?",
      "en": "Open the inventor’s case: which invention do these three clues point to?",
      "pl": "Otwórz walizkę wynalazcy: na jaki wynalazek wskazują te trzy poszlaki?"
    },
    "clues": [
      {
        "id": "clue_1",
        "emoji": "🪡",
        "label": {
          "uk": "Голка з вушком біля вістря",
          "en": "A needle with its eye near the point",
          "pl": "Igła z uchem przy czubku"
        }
      },
      {
        "id": "clue_2",
        "emoji": "🧶",
        "label": {
          "uk": "Котушка ниток",
          "en": "A reel of thread",
          "pl": "Szpulka nici"
        }
      },
      {
        "id": "clue_3",
        "emoji": "👗",
        "label": {
          "uk": "Сукня, зшита за годину",
          "en": "A dress sewn in an hour",
          "pl": "Sukienka uszyta w godzinę"
        }
      }
    ],
    "options": [
      {
        "id": "radio",
        "img": "things/inv_radio",
        "emoji": "📻",
        "label": {
          "uk": "Радіо",
          "en": "The radio",
          "pl": "Radio"
        }
      },
      {
        "id": "xray",
        "img": "things/inv_xray",
        "emoji": "🩻",
        "label": {
          "uk": "Рентгенівський знімок",
          "en": "The X-ray",
          "pl": "Zdjęcie rentgenowskie"
        }
      },
      {
        "id": "abacus",
        "emoji": "🧮",
        "label": {
          "uk": "Абак",
          "en": "The abacus",
          "pl": "Abakus"
        }
      },
      {
        "id": "car",
        "img": "things/inv_car",
        "emoji": "🚗",
        "label": {
          "uk": "Автомобіль",
          "en": "The car",
          "pl": "Samochód"
        }
      },
      {
        "id": "parachute",
        "emoji": "🪂",
        "label": {
          "uk": "Парашут",
          "en": "The parachute",
          "pl": "Spadochron"
        }
      },
      {
        "id": "glasses",
        "emoji": "👓",
        "label": {
          "uk": "Окуляри",
          "en": "Eyeglasses",
          "pl": "Okulary"
        }
      },
      {
        "id": "mech_clock",
        "emoji": "🕰️",
        "label": {
          "uk": "Механічний годинник",
          "en": "The mechanical clock",
          "pl": "Zegar mechaniczny"
        }
      },
      {
        "id": "fridge",
        "emoji": "🧊",
        "label": {
          "uk": "Холодильна машина",
          "en": "The refrigerating machine",
          "pl": "Maszyna chłodnicza"
        }
      },
      {
        "id": "sewing",
        "emoji": "🧵",
        "label": {
          "uk": "Швейна машинка",
          "en": "The sewing machine",
          "pl": "Maszyna do szycia"
        }
      }
    ],
    "correctId": "sewing",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:clue_1",
        "text": {
          "uk": "Цей винахід шиє одяг швидше за руки.",
          "en": "This invention sews clothes faster than hands.",
          "pl": "Ten wynalazek szyje ubrania szybciej niż ręce."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "pulse:clue_2,clue_3",
        "text": {
          "uk": "У його голки вушко біля самого вістря.",
          "en": "Its needle has the eye right next to the point.",
          "pl": "Jego igła ma ucho tuż przy czubku."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Швейна машинка.",
          "en": "Four cards are left — The sewing machine is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Maszyna do szycia."
        }
      }
    ]
  },
  {
    "id": "T0082",
    "key": "world_inv:what_sewing",
    "level": 16,
    "category": "ancient_mechanics",
    "mechanic": "UI_GRID_CHOICE",
    "prompt": {
      "uk": "Який винахід пов’язаний із цим: Еліас Гоу?",
      "en": "Which invention goes with this: Elias Howe?",
      "pl": "Który wynalazek wiąże się z tym: Elias Howe?"
    },
    "options": [
      {
        "id": "sewing",
        "emoji": "🧵",
        "label": {
          "uk": "Швейна машинка",
          "en": "The sewing machine",
          "pl": "Maszyna do szycia"
        }
      },
      {
        "id": "car",
        "img": "things/inv_car",
        "emoji": "🚗",
        "label": {
          "uk": "Автомобіль",
          "en": "The car",
          "pl": "Samochód"
        }
      },
      {
        "id": "glasses",
        "emoji": "👓",
        "label": {
          "uk": "Окуляри",
          "en": "Eyeglasses",
          "pl": "Okulary"
        }
      },
      {
        "id": "parachute",
        "emoji": "🪂",
        "label": {
          "uk": "Парашут",
          "en": "The parachute",
          "pl": "Spadochron"
        }
      },
      {
        "id": "xray",
        "img": "things/inv_xray",
        "emoji": "🩻",
        "label": {
          "uk": "Рентгенівський знімок",
          "en": "The X-ray",
          "pl": "Zdjęcie rentgenowskie"
        }
      },
      {
        "id": "radio",
        "img": "things/inv_radio",
        "emoji": "📻",
        "label": {
          "uk": "Радіо",
          "en": "The radio",
          "pl": "Radio"
        }
      },
      {
        "id": "fridge",
        "emoji": "🧊",
        "label": {
          "uk": "Холодильна машина",
          "en": "The refrigerating machine",
          "pl": "Maszyna chłodnicza"
        }
      },
      {
        "id": "abacus",
        "emoji": "🧮",
        "label": {
          "uk": "Абак",
          "en": "The abacus",
          "pl": "Abakus"
        }
      },
      {
        "id": "mech_clock",
        "emoji": "🕰️",
        "label": {
          "uk": "Механічний годинник",
          "en": "The mechanical clock",
          "pl": "Zegar mechaniczny"
        }
      }
    ],
    "correctId": "sewing",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Цей винахід шиє одяг швидше за руки.",
          "en": "This invention sews clothes faster than hands.",
          "pl": "Ten wynalazek szyje ubrania szybciej niż ręce."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "У його голки вушко біля самого вістря.",
          "en": "Its needle has the eye right next to the point.",
          "pl": "Jego igła ma ucho tuż przy czubku."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Швейна машинка.",
          "en": "Four cards are left — The sewing machine is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Maszyna do szycia."
        }
      }
    ]
  },
  {
    "id": "T0083",
    "key": "world_inv:match_light_bulb_printing_press_sewing",
    "level": 16,
    "category": "ancient_mechanics",
    "mechanic": "UI_DRAG_MATCH",
    "prompt": {
      "uk": "З’єднай кожен винахід із тим, хто чи де його придумав",
      "en": "Match each invention with who or where it was thought up",
      "pl": "Połącz każdy wynalazek z tym, kto lub gdzie go wymyślił"
    },
    "items": [
      {
        "id": "sewing",
        "emoji": "🧵",
        "label": {
          "uk": "Швейна машинка",
          "en": "The sewing machine",
          "pl": "Maszyna do szycia"
        }
      },
      {
        "id": "light_bulb",
        "emoji": "💡",
        "label": {
          "uk": "Електрична лампочка",
          "en": "The light bulb",
          "pl": "Żarówka"
        }
      },
      {
        "id": "printing_press",
        "emoji": "📖",
        "label": {
          "uk": "Друкарський верстат",
          "en": "The printing press",
          "pl": "Prasa drukarska"
        }
      }
    ],
    "slots": [
      {
        "id": "slot_sewing",
        "emoji": "🪡",
        "label": {
          "uk": "Еліас Гоу",
          "en": "Elias Howe",
          "pl": "Elias Howe"
        }
      },
      {
        "id": "slot_light_bulb",
        "emoji": "🔌",
        "label": {
          "uk": "Томас Едісон",
          "en": "Thomas Edison",
          "pl": "Thomas Edison"
        }
      },
      {
        "id": "slot_printing_press",
        "emoji": "🔤",
        "label": {
          "uk": "Йоганн Гутенберг",
          "en": "Johannes Gutenberg",
          "pl": "Jan Gutenberg"
        }
      }
    ],
    "pairs": {
      "sewing": "slot_sewing",
      "light_bulb": "slot_light_bulb",
      "printing_press": "slot_printing_press"
    },
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Згадай, хто придумав кожну річ і в якій країні.",
          "en": "Think who thought up each thing and in which country.",
          "pl": "Pomyśl, kto wymyślił każdą rzecz i w jakim kraju."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей винахід шиє одяг швидше за руки.",
          "en": "This invention sews clothes faster than hands.",
          "pl": "Ten wynalazek szyje ubrania szybciej niż ręce."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:sewing,slot_sewing",
        "text": {
          "uk": "Перша пара світиться: Швейна машинка — Еліас Гоу.",
          "en": "The first pair is glowing: The sewing machine — Elias Howe.",
          "pl": "Pierwsza para świeci: Maszyna do szycia — Elias Howe."
        }
      }
    ]
  },
  {
    "id": "T0084",
    "key": "world_inv:chrono_glasses_telescope_sewing",
    "level": 16,
    "category": "ancient_mechanics",
    "mechanic": "UI_CHRONO_SEQUENCE",
    "prompt": {
      "uk": "Розстав винаходи на часовій лінії: від найдавнішого до найновішого",
      "en": "Place the inventions on the timeline from the earliest to the latest",
      "pl": "Ułóż wynalazki na osi czasu: od najdawniejszego do najnowszego"
    },
    "timelineTheme": "history_portal",
    "ends": {
      "uk": [
        "Найдавніше",
        "Найновіше"
      ],
      "en": [
        "Earliest",
        "Latest"
      ],
      "pl": [
        "Najdawniej",
        "Najnowsze"
      ]
    },
    "cards": [
      {
        "id": "glasses",
        "emoji": "👓",
        "label": {
          "uk": "Окуляри",
          "en": "Eyeglasses",
          "pl": "Okulary"
        }
      },
      {
        "id": "telescope",
        "emoji": "🔭",
        "label": {
          "uk": "Телескоп",
          "en": "The telescope",
          "pl": "Teleskop"
        }
      },
      {
        "id": "sewing",
        "emoji": "🧵",
        "label": {
          "uk": "Швейна машинка",
          "en": "The sewing machine",
          "pl": "Maszyna do szycia"
        }
      }
    ],
    "initial": [
      "sewing",
      "telescope",
      "glasses"
    ],
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, що з’явилося найдавніше, а що — найпізніше.",
          "en": "Think which came first and which came last.",
          "pl": "Pomyśl, co pojawiło się najdawniej, a co najpóźniej."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Роки винаходу: Швейна машинка — 1846, Телескоп — 1608, Окуляри — бл. 1286.",
          "en": "Years of invention: The sewing machine — 1846, The telescope — 1608, Eyeglasses — c. 1286.",
          "pl": "Lata wynalezienia: Maszyna do szycia — 1846, Teleskop — 1608, Okulary — ok. 1286."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:slot_1,glasses",
        "text": {
          "uk": "Перша картка на осі — Окуляри.",
          "en": "The first card on the timeline is Eyeglasses.",
          "pl": "Pierwsza karta na osi to Okulary."
        }
      }
    ]
  },
  {
    "id": "T0085",
    "key": "world_inv:sort_sewing",
    "level": 16,
    "category": "ancient_mechanics",
    "mechanic": "UI_SORTER_BINS",
    "prompt": {
      "uk": "У яку скриньку покласти картку «Швейна машинка»?",
      "en": "Which box does the card “The sewing machine” go in?",
      "pl": "Do którego pudełka włożyć kartę „Maszyna do szycia”?"
    },
    "item": {
      "id": "sewing",
      "emoji": "🧵",
      "label": {
        "uk": "Швейна машинка",
        "en": "The sewing machine",
        "pl": "Maszyna do szycia"
      }
    },
    "bins": [
      {
        "id": "move",
        "emoji": "🚗",
        "label": {
          "uk": "Транспорт і подорожі",
          "en": "Transport and travel",
          "pl": "Transport i podróże"
        }
      },
      {
        "id": "talk",
        "emoji": "📞",
        "label": {
          "uk": "Зв’язок і знання",
          "en": "Communication and knowledge",
          "pl": "Łączność i wiedza"
        }
      },
      {
        "id": "see",
        "emoji": "🔬",
        "label": {
          "uk": "Наука й вимірювання",
          "en": "Science and measuring",
          "pl": "Nauka i pomiary"
        }
      },
      {
        "id": "home",
        "emoji": "🏠",
        "label": {
          "uk": "Дім і енергія",
          "en": "Home and energy",
          "pl": "Dom i energia"
        }
      }
    ],
    "correctBinId": "home",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, для чого цей винахід потрібен людям.",
          "en": "Think what people use this invention for.",
          "pl": "Pomyśl, do czego ludzie używają tego wynalazku."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей винахід шиє одяг швидше за руки.",
          "en": "This invention sews clothes faster than hands.",
          "pl": "Ten wynalazek szyje ubrania szybciej niż ręce."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": null,
        "text": {
          "uk": "Цей винахід — у скриньці «Дім і енергія».",
          "en": "This invention goes in the box “Home and energy”.",
          "pl": "Ten wynalazek trafia do pudełka „Dom i energia”."
        }
      }
    ]
  }
]
```

## Рівень 17 — Пилосос
```json
[
  {
    "id": "T0086",
    "key": "world_inv:mystery_vacuum",
    "level": 17,
    "category": "ancient_mechanics",
    "mechanic": "UI_MYSTERY_CASE",
    "caseTheme": "lab",
    "prompt": {
      "uk": "Відкрий валізу винахідника: на який винахід указують ці три підказки?",
      "en": "Open the inventor’s case: which invention do these three clues point to?",
      "pl": "Otwórz walizkę wynalazcy: na jaki wynalazek wskazują te trzy poszlaki?"
    },
    "clues": [
      {
        "id": "clue_1",
        "emoji": "💨",
        "label": {
          "uk": "Повітря, що втягує пил",
          "en": "Air that sucks up dust",
          "pl": "Powietrze wciągające kurz"
        }
      },
      {
        "id": "clue_2",
        "emoji": "🐴",
        "label": {
          "uk": "Велика машина на кінній повозці",
          "en": "A big machine on a horse cart",
          "pl": "Duża maszyna na wozie konnym"
        }
      },
      {
        "id": "clue_3",
        "emoji": "🧺",
        "label": {
          "uk": "Мішок для сміття",
          "en": "A bag for the dust",
          "pl": "Worek na kurz"
        }
      }
    ],
    "options": [
      {
        "id": "xray",
        "img": "things/inv_xray",
        "emoji": "🩻",
        "label": {
          "uk": "Рентгенівський знімок",
          "en": "The X-ray",
          "pl": "Zdjęcie rentgenowskie"
        }
      },
      {
        "id": "vacuum",
        "emoji": "🧹",
        "label": {
          "uk": "Пилосос",
          "en": "The vacuum cleaner",
          "pl": "Odkurzacz"
        }
      },
      {
        "id": "parachute",
        "emoji": "🪂",
        "label": {
          "uk": "Парашут",
          "en": "The parachute",
          "pl": "Spadochron"
        }
      },
      {
        "id": "radio",
        "img": "things/inv_radio",
        "emoji": "📻",
        "label": {
          "uk": "Радіо",
          "en": "The radio",
          "pl": "Radio"
        }
      },
      {
        "id": "sewing",
        "emoji": "🧵",
        "label": {
          "uk": "Швейна машинка",
          "en": "The sewing machine",
          "pl": "Maszyna do szycia"
        }
      },
      {
        "id": "fridge",
        "emoji": "🧊",
        "label": {
          "uk": "Холодильна машина",
          "en": "The refrigerating machine",
          "pl": "Maszyna chłodnicza"
        }
      },
      {
        "id": "mech_clock",
        "emoji": "🕰️",
        "label": {
          "uk": "Механічний годинник",
          "en": "The mechanical clock",
          "pl": "Zegar mechaniczny"
        }
      },
      {
        "id": "abacus",
        "emoji": "🧮",
        "label": {
          "uk": "Абак",
          "en": "The abacus",
          "pl": "Abakus"
        }
      },
      {
        "id": "glasses",
        "emoji": "👓",
        "label": {
          "uk": "Окуляри",
          "en": "Eyeglasses",
          "pl": "Okulary"
        }
      }
    ],
    "correctId": "vacuum",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:clue_1",
        "text": {
          "uk": "Цей винахід прибирає пил із килимів.",
          "en": "This invention cleans dust out of carpets.",
          "pl": "Ten wynalazek usuwa kurz z dywanów."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "pulse:clue_2,clue_3",
        "text": {
          "uk": "Перший такий привозили до будинку на кінній повозці.",
          "en": "The first one was brought to houses on a horse cart.",
          "pl": "Pierwszy taki przywożono do domów wozem konnym."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Пилосос.",
          "en": "Four cards are left — The vacuum cleaner is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Odkurzacz."
        }
      }
    ]
  },
  {
    "id": "T0087",
    "key": "world_inv:what_vacuum",
    "level": 17,
    "category": "ancient_mechanics",
    "mechanic": "UI_GRID_CHOICE",
    "prompt": {
      "uk": "Який винахід пов’язаний із цим: Г’юберт Сесіл Бут?",
      "en": "Which invention goes with this: Hubert Cecil Booth?",
      "pl": "Który wynalazek wiąże się z tym: Hubert Cecil Booth?"
    },
    "options": [
      {
        "id": "glasses",
        "emoji": "👓",
        "label": {
          "uk": "Окуляри",
          "en": "Eyeglasses",
          "pl": "Okulary"
        }
      },
      {
        "id": "vacuum",
        "emoji": "🧹",
        "label": {
          "uk": "Пилосос",
          "en": "The vacuum cleaner",
          "pl": "Odkurzacz"
        }
      },
      {
        "id": "fridge",
        "emoji": "🧊",
        "label": {
          "uk": "Холодильна машина",
          "en": "The refrigerating machine",
          "pl": "Maszyna chłodnicza"
        }
      },
      {
        "id": "mech_clock",
        "emoji": "🕰️",
        "label": {
          "uk": "Механічний годинник",
          "en": "The mechanical clock",
          "pl": "Zegar mechaniczny"
        }
      },
      {
        "id": "xray",
        "img": "things/inv_xray",
        "emoji": "🩻",
        "label": {
          "uk": "Рентгенівський знімок",
          "en": "The X-ray",
          "pl": "Zdjęcie rentgenowskie"
        }
      },
      {
        "id": "sewing",
        "emoji": "🧵",
        "label": {
          "uk": "Швейна машинка",
          "en": "The sewing machine",
          "pl": "Maszyna do szycia"
        }
      },
      {
        "id": "abacus",
        "emoji": "🧮",
        "label": {
          "uk": "Абак",
          "en": "The abacus",
          "pl": "Abakus"
        }
      },
      {
        "id": "radio",
        "img": "things/inv_radio",
        "emoji": "📻",
        "label": {
          "uk": "Радіо",
          "en": "The radio",
          "pl": "Radio"
        }
      },
      {
        "id": "parachute",
        "emoji": "🪂",
        "label": {
          "uk": "Парашут",
          "en": "The parachute",
          "pl": "Spadochron"
        }
      }
    ],
    "correctId": "vacuum",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Цей винахід прибирає пил із килимів.",
          "en": "This invention cleans dust out of carpets.",
          "pl": "Ten wynalazek usuwa kurz z dywanów."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Перший такий привозили до будинку на кінній повозці.",
          "en": "The first one was brought to houses on a horse cart.",
          "pl": "Pierwszy taki przywożono do domów wozem konnym."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Пилосос.",
          "en": "Four cards are left — The vacuum cleaner is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Odkurzacz."
        }
      }
    ]
  },
  {
    "id": "T0088",
    "key": "world_inv:match_fridge_light_bulb_vacuum",
    "level": 17,
    "category": "ancient_mechanics",
    "mechanic": "UI_DRAG_MATCH",
    "prompt": {
      "uk": "З’єднай кожен винахід із тим, хто чи де його придумав",
      "en": "Match each invention with who or where it was thought up",
      "pl": "Połącz każdy wynalazek z tym, kto lub gdzie go wymyślił"
    },
    "items": [
      {
        "id": "vacuum",
        "emoji": "🧹",
        "label": {
          "uk": "Пилосос",
          "en": "The vacuum cleaner",
          "pl": "Odkurzacz"
        }
      },
      {
        "id": "fridge",
        "emoji": "🧊",
        "label": {
          "uk": "Холодильна машина",
          "en": "The refrigerating machine",
          "pl": "Maszyna chłodnicza"
        }
      },
      {
        "id": "light_bulb",
        "emoji": "💡",
        "label": {
          "uk": "Електрична лампочка",
          "en": "The light bulb",
          "pl": "Żarówka"
        }
      }
    ],
    "slots": [
      {
        "id": "slot_light_bulb",
        "emoji": "🔌",
        "label": {
          "uk": "Томас Едісон",
          "en": "Thomas Edison",
          "pl": "Thomas Edison"
        }
      },
      {
        "id": "slot_vacuum",
        "emoji": "💨",
        "label": {
          "uk": "Г’юберт Сесіл Бут",
          "en": "Hubert Cecil Booth",
          "pl": "Hubert Cecil Booth"
        }
      },
      {
        "id": "slot_fridge",
        "emoji": "🧊",
        "label": {
          "uk": "Джейкоб Перкінс",
          "en": "Jacob Perkins",
          "pl": "Jacob Perkins"
        }
      }
    ],
    "pairs": {
      "vacuum": "slot_vacuum",
      "fridge": "slot_fridge",
      "light_bulb": "slot_light_bulb"
    },
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Згадай, хто придумав кожну річ і в якій країні.",
          "en": "Think who thought up each thing and in which country.",
          "pl": "Pomyśl, kto wymyślił każdą rzecz i w jakim kraju."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей винахід прибирає пил із килимів.",
          "en": "This invention cleans dust out of carpets.",
          "pl": "Ten wynalazek usuwa kurz z dywanów."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:vacuum,slot_vacuum",
        "text": {
          "uk": "Перша пара світиться: Пилосос — Г’юберт Сесіл Бут.",
          "en": "The first pair is glowing: The vacuum cleaner — Hubert Cecil Booth.",
          "pl": "Pierwsza para świeci: Odkurzacz — Hubert Cecil Booth."
        }
      }
    ]
  },
  {
    "id": "T0089",
    "key": "world_inv:chrono_printing_press_camera_vacuum",
    "level": 17,
    "category": "ancient_mechanics",
    "mechanic": "UI_CHRONO_SEQUENCE",
    "prompt": {
      "uk": "Розстав винаходи на часовій лінії: від найдавнішого до найновішого",
      "en": "Place the inventions on the timeline from the earliest to the latest",
      "pl": "Ułóż wynalazki na osi czasu: od najdawniejszego do najnowszego"
    },
    "timelineTheme": "history_portal",
    "ends": {
      "uk": [
        "Найдавніше",
        "Найновіше"
      ],
      "en": [
        "Earliest",
        "Latest"
      ],
      "pl": [
        "Najdawniej",
        "Najnowsze"
      ]
    },
    "cards": [
      {
        "id": "printing_press",
        "emoji": "📖",
        "label": {
          "uk": "Друкарський верстат",
          "en": "The printing press",
          "pl": "Prasa drukarska"
        }
      },
      {
        "id": "camera",
        "emoji": "📷",
        "label": {
          "uk": "Фотографія",
          "en": "Photography",
          "pl": "Fotografia"
        }
      },
      {
        "id": "vacuum",
        "emoji": "🧹",
        "label": {
          "uk": "Пилосос",
          "en": "The vacuum cleaner",
          "pl": "Odkurzacz"
        }
      }
    ],
    "initial": [
      "vacuum",
      "printing_press",
      "camera"
    ],
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, що з’явилося найдавніше, а що — найпізніше.",
          "en": "Think which came first and which came last.",
          "pl": "Pomyśl, co pojawiło się najdawniej, a co najpóźniej."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Роки винаходу: Пилосос — 1901, Друкарський верстат — бл. 1440, Фотографія — бл. 1826.",
          "en": "Years of invention: The vacuum cleaner — 1901, The printing press — c. 1440, Photography — c. 1826.",
          "pl": "Lata wynalezienia: Odkurzacz — 1901, Prasa drukarska — ok. 1440, Fotografia — ok. 1826."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:slot_1,printing_press",
        "text": {
          "uk": "Перша картка на осі — Друкарський верстат.",
          "en": "The first card on the timeline is The printing press.",
          "pl": "Pierwsza karta na osi to Prasa drukarska."
        }
      }
    ]
  },
  {
    "id": "T0090",
    "key": "world_inv:sort_vacuum",
    "level": 17,
    "category": "ancient_mechanics",
    "mechanic": "UI_SORTER_BINS",
    "prompt": {
      "uk": "У яку скриньку покласти картку «Пилосос»?",
      "en": "Which box does the card “The vacuum cleaner” go in?",
      "pl": "Do którego pudełka włożyć kartę „Odkurzacz”?"
    },
    "item": {
      "id": "vacuum",
      "emoji": "🧹",
      "label": {
        "uk": "Пилосос",
        "en": "The vacuum cleaner",
        "pl": "Odkurzacz"
      }
    },
    "bins": [
      {
        "id": "move",
        "emoji": "🚗",
        "label": {
          "uk": "Транспорт і подорожі",
          "en": "Transport and travel",
          "pl": "Transport i podróże"
        }
      },
      {
        "id": "talk",
        "emoji": "📞",
        "label": {
          "uk": "Зв’язок і знання",
          "en": "Communication and knowledge",
          "pl": "Łączność i wiedza"
        }
      },
      {
        "id": "see",
        "emoji": "🔬",
        "label": {
          "uk": "Наука й вимірювання",
          "en": "Science and measuring",
          "pl": "Nauka i pomiary"
        }
      },
      {
        "id": "home",
        "emoji": "🏠",
        "label": {
          "uk": "Дім і енергія",
          "en": "Home and energy",
          "pl": "Dom i energia"
        }
      }
    ],
    "correctBinId": "home",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, для чого цей винахід потрібен людям.",
          "en": "Think what people use this invention for.",
          "pl": "Pomyśl, do czego ludzie używają tego wynalazku."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей винахід прибирає пил із килимів.",
          "en": "This invention cleans dust out of carpets.",
          "pl": "Ten wynalazek usuwa kurz z dywanów."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": null,
        "text": {
          "uk": "Цей винахід — у скриньці «Дім і енергія».",
          "en": "This invention goes in the box “Home and energy”.",
          "pl": "Ten wynalazek trafia do pudełka „Dom i energia”."
        }
      }
    ]
  }
]
```

## Рівень 18 — Фонограф
```json
[
  {
    "id": "T0091",
    "key": "world_inv:mystery_phonograph",
    "level": 18,
    "category": "communication_media",
    "mechanic": "UI_MYSTERY_CASE",
    "caseTheme": "suitcase",
    "prompt": {
      "uk": "Відкрий валізу винахідника: на який винахід указують ці три підказки?",
      "en": "Open the inventor’s case: which invention do these three clues point to?",
      "pl": "Otwórz walizkę wynalazcy: na jaki wynalazek wskazują te trzy poszlaki?"
    },
    "clues": [
      {
        "id": "clue_1",
        "emoji": "🎺",
        "label": {
          "uk": "Великий ріжок",
          "en": "A big horn",
          "pl": "Duża tuba"
        }
      },
      {
        "id": "clue_2",
        "emoji": "🌀",
        "label": {
          "uk": "Валик, що обертається",
          "en": "A turning cylinder",
          "pl": "Obracający się wałek"
        }
      },
      {
        "id": "clue_3",
        "emoji": "🐑",
        "label": {
          "uk": "Пісенька «Мері мала ягнятко»",
          "en": "The song Mary Had a Little Lamb",
          "pl": "Piosenka „Mary miała baranka”"
        }
      }
    ],
    "options": [
      {
        "id": "parachute",
        "emoji": "🪂",
        "label": {
          "uk": "Парашут",
          "en": "The parachute",
          "pl": "Spadochron"
        }
      },
      {
        "id": "vacuum",
        "emoji": "🧹",
        "label": {
          "uk": "Пилосос",
          "en": "The vacuum cleaner",
          "pl": "Odkurzacz"
        }
      },
      {
        "id": "glasses",
        "emoji": "👓",
        "label": {
          "uk": "Окуляри",
          "en": "Eyeglasses",
          "pl": "Okulary"
        }
      },
      {
        "id": "sewing",
        "emoji": "🧵",
        "label": {
          "uk": "Швейна машинка",
          "en": "The sewing machine",
          "pl": "Maszyna do szycia"
        }
      },
      {
        "id": "abacus",
        "emoji": "🧮",
        "label": {
          "uk": "Абак",
          "en": "The abacus",
          "pl": "Abakus"
        }
      },
      {
        "id": "phonograph",
        "emoji": "📀",
        "label": {
          "uk": "Фонограф",
          "en": "The phonograph",
          "pl": "Fonograf"
        }
      },
      {
        "id": "xray",
        "img": "things/inv_xray",
        "emoji": "🩻",
        "label": {
          "uk": "Рентгенівський знімок",
          "en": "The X-ray",
          "pl": "Zdjęcie rentgenowskie"
        }
      },
      {
        "id": "fridge",
        "emoji": "🧊",
        "label": {
          "uk": "Холодильна машина",
          "en": "The refrigerating machine",
          "pl": "Maszyna chłodnicza"
        }
      },
      {
        "id": "mech_clock",
        "emoji": "🕰️",
        "label": {
          "uk": "Механічний годинник",
          "en": "The mechanical clock",
          "pl": "Zegar mechaniczny"
        }
      }
    ],
    "correctId": "phonograph",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:clue_1",
        "text": {
          "uk": "Цей винахід уперше записав і повторив людський голос.",
          "en": "This invention was the first to record and play back a human voice.",
          "pl": "Ten wynalazek jako pierwszy nagrał i odtworzył ludzki głos."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "pulse:clue_2,clue_3",
        "text": {
          "uk": "Першим записом була дитяча пісенька про ягнятко.",
          "en": "The first recording was a children’s song about a lamb.",
          "pl": "Pierwszym nagraniem była dziecięca piosenka o baranku."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Фонограф.",
          "en": "Four cards are left — The phonograph is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Fonograf."
        }
      }
    ]
  },
  {
    "id": "T0092",
    "key": "world_inv:what_phonograph",
    "level": 18,
    "category": "communication_media",
    "mechanic": "UI_GRID_CHOICE",
    "prompt": {
      "uk": "Який винахід пов’язаний із цим: перший запис голосу, 1877?",
      "en": "Which invention goes with this: the first recording of a voice, 1877?",
      "pl": "Który wynalazek wiąże się z tym: pierwsze nagranie głosu, 1877?"
    },
    "options": [
      {
        "id": "abacus",
        "emoji": "🧮",
        "label": {
          "uk": "Абак",
          "en": "The abacus",
          "pl": "Abakus"
        }
      },
      {
        "id": "sewing",
        "emoji": "🧵",
        "label": {
          "uk": "Швейна машинка",
          "en": "The sewing machine",
          "pl": "Maszyna do szycia"
        }
      },
      {
        "id": "mech_clock",
        "emoji": "🕰️",
        "label": {
          "uk": "Механічний годинник",
          "en": "The mechanical clock",
          "pl": "Zegar mechaniczny"
        }
      },
      {
        "id": "vacuum",
        "emoji": "🧹",
        "label": {
          "uk": "Пилосос",
          "en": "The vacuum cleaner",
          "pl": "Odkurzacz"
        }
      },
      {
        "id": "phonograph",
        "emoji": "📀",
        "label": {
          "uk": "Фонограф",
          "en": "The phonograph",
          "pl": "Fonograf"
        }
      },
      {
        "id": "fridge",
        "emoji": "🧊",
        "label": {
          "uk": "Холодильна машина",
          "en": "The refrigerating machine",
          "pl": "Maszyna chłodnicza"
        }
      },
      {
        "id": "xray",
        "img": "things/inv_xray",
        "emoji": "🩻",
        "label": {
          "uk": "Рентгенівський знімок",
          "en": "The X-ray",
          "pl": "Zdjęcie rentgenowskie"
        }
      },
      {
        "id": "parachute",
        "emoji": "🪂",
        "label": {
          "uk": "Парашут",
          "en": "The parachute",
          "pl": "Spadochron"
        }
      },
      {
        "id": "glasses",
        "emoji": "👓",
        "label": {
          "uk": "Окуляри",
          "en": "Eyeglasses",
          "pl": "Okulary"
        }
      }
    ],
    "correctId": "phonograph",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Цей винахід уперше записав і повторив людський голос.",
          "en": "This invention was the first to record and play back a human voice.",
          "pl": "Ten wynalazek jako pierwszy nagrał i odtworzył ludzki głos."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Першим записом була дитяча пісенька про ягнятко.",
          "en": "The first recording was a children’s song about a lamb.",
          "pl": "Pierwszym nagraniem była dziecięca piosenka o baranku."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Фонограф.",
          "en": "Four cards are left — The phonograph is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Fonograf."
        }
      }
    ]
  },
  {
    "id": "T0093",
    "key": "world_inv:match_phonograph_radio_thermometer",
    "level": 18,
    "category": "communication_media",
    "mechanic": "UI_DRAG_MATCH",
    "prompt": {
      "uk": "З’єднай кожен винахід із тим, хто чи де його придумав",
      "en": "Match each invention with who or where it was thought up",
      "pl": "Połącz każdy wynalazek z tym, kto lub gdzie go wymyślił"
    },
    "items": [
      {
        "id": "phonograph",
        "emoji": "📀",
        "label": {
          "uk": "Фонограф",
          "en": "The phonograph",
          "pl": "Fonograf"
        }
      },
      {
        "id": "radio",
        "emoji": "📻",
        "label": {
          "uk": "Радіо",
          "en": "The radio",
          "pl": "Radio"
        }
      },
      {
        "id": "thermometer",
        "emoji": "🌡️",
        "label": {
          "uk": "Ртутний термометр",
          "en": "The mercury thermometer",
          "pl": "Termometr rtęciowy"
        }
      }
    ],
    "slots": [
      {
        "id": "slot_phonograph",
        "emoji": "🎺",
        "label": {
          "uk": "перший запис голосу, 1877",
          "en": "the first recording of a voice, 1877",
          "pl": "pierwsze nagranie głosu, 1877"
        }
      },
      {
        "id": "slot_thermometer",
        "emoji": "🌡️",
        "label": {
          "uk": "Даніель Фаренгейт",
          "en": "Daniel Fahrenheit",
          "pl": "Daniel Fahrenheit"
        }
      },
      {
        "id": "slot_radio",
        "emoji": "📡",
        "label": {
          "uk": "Гульєльмо Марконі",
          "en": "Guglielmo Marconi",
          "pl": "Guglielmo Marconi"
        }
      }
    ],
    "pairs": {
      "phonograph": "slot_phonograph",
      "radio": "slot_radio",
      "thermometer": "slot_thermometer"
    },
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Згадай, хто придумав кожну річ і в якій країні.",
          "en": "Think who thought up each thing and in which country.",
          "pl": "Pomyśl, kto wymyślił każdą rzecz i w jakim kraju."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей винахід уперше записав і повторив людський голос.",
          "en": "This invention was the first to record and play back a human voice.",
          "pl": "Ten wynalazek jako pierwszy nagrał i odtworzył ludzki głos."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:phonograph,slot_phonograph",
        "text": {
          "uk": "Перша пара світиться: Фонограф — перший запис голосу, 1877.",
          "en": "The first pair is glowing: The phonograph — the first recording of a voice, 1877.",
          "pl": "Pierwsza para świeci: Fonograf — pierwsze nagranie głosu, 1877."
        }
      }
    ]
  },
  {
    "id": "T0094",
    "key": "world_inv:chrono_microscope_phonograph_internet",
    "level": 18,
    "category": "ancient_mechanics",
    "mechanic": "UI_CHRONO_SEQUENCE",
    "prompt": {
      "uk": "Розстав винаходи на часовій лінії: від найдавнішого до найновішого",
      "en": "Place the inventions on the timeline from the earliest to the latest",
      "pl": "Ułóż wynalazki na osi czasu: od najdawniejszego do najnowszego"
    },
    "timelineTheme": "history_portal",
    "ends": {
      "uk": [
        "Найдавніше",
        "Найновіше"
      ],
      "en": [
        "Earliest",
        "Latest"
      ],
      "pl": [
        "Najdawniej",
        "Najnowsze"
      ]
    },
    "cards": [
      {
        "id": "microscope",
        "emoji": "🔬",
        "label": {
          "uk": "Мікроскоп",
          "en": "The microscope",
          "pl": "Mikroskop"
        }
      },
      {
        "id": "phonograph",
        "emoji": "📀",
        "label": {
          "uk": "Фонограф",
          "en": "The phonograph",
          "pl": "Fonograf"
        }
      },
      {
        "id": "internet",
        "emoji": "🌐",
        "label": {
          "uk": "Інтернет",
          "en": "The internet",
          "pl": "Internet"
        }
      }
    ],
    "initial": [
      "phonograph",
      "microscope",
      "internet"
    ],
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, що з’явилося найдавніше, а що — найпізніше.",
          "en": "Think which came first and which came last.",
          "pl": "Pomyśl, co pojawiło się najdawniej, a co najpóźniej."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Роки винаходу: Фонограф — 1877, Мікроскоп — бл. 1590, Інтернет — 1969.",
          "en": "Years of invention: The phonograph — 1877, The microscope — c. 1590, The internet — 1969.",
          "pl": "Lata wynalezienia: Fonograf — 1877, Mikroskop — ok. 1590, Internet — 1969."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:slot_1,microscope",
        "text": {
          "uk": "Перша картка на осі — Мікроскоп.",
          "en": "The first card on the timeline is The microscope.",
          "pl": "Pierwsza karta na osi to Mikroskop."
        }
      }
    ]
  },
  {
    "id": "T0095",
    "key": "world_inv:sort_phonograph",
    "level": 18,
    "category": "communication_media",
    "mechanic": "UI_SORTER_BINS",
    "prompt": {
      "uk": "У яку скриньку покласти картку «Фонограф»?",
      "en": "Which box does the card “The phonograph” go in?",
      "pl": "Do którego pudełka włożyć kartę „Fonograf”?"
    },
    "item": {
      "id": "phonograph",
      "emoji": "📀",
      "label": {
        "uk": "Фонограф",
        "en": "The phonograph",
        "pl": "Fonograf"
      }
    },
    "bins": [
      {
        "id": "move",
        "emoji": "🚗",
        "label": {
          "uk": "Транспорт і подорожі",
          "en": "Transport and travel",
          "pl": "Transport i podróże"
        }
      },
      {
        "id": "talk",
        "emoji": "📞",
        "label": {
          "uk": "Зв’язок і знання",
          "en": "Communication and knowledge",
          "pl": "Łączność i wiedza"
        }
      },
      {
        "id": "see",
        "emoji": "🔬",
        "label": {
          "uk": "Наука й вимірювання",
          "en": "Science and measuring",
          "pl": "Nauka i pomiary"
        }
      },
      {
        "id": "home",
        "emoji": "🏠",
        "label": {
          "uk": "Дім і енергія",
          "en": "Home and energy",
          "pl": "Dom i energia"
        }
      }
    ],
    "correctBinId": "talk",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, для чого цей винахід потрібен людям.",
          "en": "Think what people use this invention for.",
          "pl": "Pomyśl, do czego ludzie używają tego wynalazku."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей винахід уперше записав і повторив людський голос.",
          "en": "This invention was the first to record and play back a human voice.",
          "pl": "Ten wynalazek jako pierwszy nagrał i odtworzył ludzki głos."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": null,
        "text": {
          "uk": "Цей винахід — у скриньці «Зв’язок і знання».",
          "en": "This invention goes in the box “Communication and knowledge”.",
          "pl": "Ten wynalazek trafia do pudełka „Łączność i wiedza”."
        }
      }
    ]
  }
]
```

## Рівень 19 — Кіно
```json
[
  {
    "id": "T0096",
    "key": "world_inv:mystery_cinema",
    "level": 19,
    "category": "communication_media",
    "mechanic": "UI_MYSTERY_CASE",
    "caseTheme": "suitcase",
    "prompt": {
      "uk": "Відкрий валізу винахідника: на який винахід указують ці три підказки?",
      "en": "Open the inventor’s case: which invention do these three clues point to?",
      "pl": "Otwórz walizkę wynalazcy: na jaki wynalazek wskazują te trzy poszlaki?"
    },
    "clues": [
      {
        "id": "clue_1",
        "emoji": "🎞️",
        "label": {
          "uk": "Стрічка з кадрами",
          "en": "A strip of frames",
          "pl": "Taśma z klatkami"
        }
      },
      {
        "id": "clue_2",
        "emoji": "🚂",
        "label": {
          "uk": "Потяг, що прибуває на екрані",
          "en": "A train arriving on the screen",
          "pl": "Pociąg wjeżdżający na ekranie"
        }
      },
      {
        "id": "clue_3",
        "emoji": "🪑",
        "label": {
          "uk": "Глядачі в темній залі",
          "en": "People in a dark hall",
          "pl": "Widzowie w ciemnej sali"
        }
      }
    ],
    "options": [
      {
        "id": "vacuum",
        "emoji": "🧹",
        "label": {
          "uk": "Пилосос",
          "en": "The vacuum cleaner",
          "pl": "Odkurzacz"
        }
      },
      {
        "id": "glasses",
        "emoji": "👓",
        "label": {
          "uk": "Окуляри",
          "en": "Eyeglasses",
          "pl": "Okulary"
        }
      },
      {
        "id": "fridge",
        "emoji": "🧊",
        "label": {
          "uk": "Холодильна машина",
          "en": "The refrigerating machine",
          "pl": "Maszyna chłodnicza"
        }
      },
      {
        "id": "sewing",
        "emoji": "🧵",
        "label": {
          "uk": "Швейна машинка",
          "en": "The sewing machine",
          "pl": "Maszyna do szycia"
        }
      },
      {
        "id": "phonograph",
        "emoji": "📀",
        "label": {
          "uk": "Фонограф",
          "en": "The phonograph",
          "pl": "Fonograf"
        }
      },
      {
        "id": "abacus",
        "emoji": "🧮",
        "label": {
          "uk": "Абак",
          "en": "The abacus",
          "pl": "Abakus"
        }
      },
      {
        "id": "parachute",
        "emoji": "🪂",
        "label": {
          "uk": "Парашут",
          "en": "The parachute",
          "pl": "Spadochron"
        }
      },
      {
        "id": "mech_clock",
        "emoji": "🕰️",
        "label": {
          "uk": "Механічний годинник",
          "en": "The mechanical clock",
          "pl": "Zegar mechaniczny"
        }
      },
      {
        "id": "cinema",
        "emoji": "🎬",
        "label": {
          "uk": "Кіно",
          "en": "Cinema",
          "pl": "Kino"
        }
      }
    ],
    "correctId": "cinema",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:clue_1",
        "text": {
          "uk": "Цей винахід показує на екрані картинки, що рухаються.",
          "en": "This invention shows moving pictures on a screen.",
          "pl": "Ten wynalazek pokazuje na ekranie ruchome obrazy."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "pulse:clue_2,clue_3",
        "text": {
          "uk": "Перший показ відбувся в Парижі в 1895 році.",
          "en": "The first show took place in Paris in 1895.",
          "pl": "Pierwszy pokaz odbył się w Paryżu w 1895 roku."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Кіно.",
          "en": "Four cards are left — Cinema is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Kino."
        }
      }
    ]
  },
  {
    "id": "T0097",
    "key": "world_inv:what_cinema",
    "level": 19,
    "category": "communication_media",
    "mechanic": "UI_GRID_CHOICE",
    "prompt": {
      "uk": "Який винахід пов’язаний із цим: брати Люм’єр?",
      "en": "Which invention goes with this: the Lumière brothers?",
      "pl": "Który wynalazek wiąże się z tym: bracia Lumière?"
    },
    "options": [
      {
        "id": "glasses",
        "emoji": "👓",
        "label": {
          "uk": "Окуляри",
          "en": "Eyeglasses",
          "pl": "Okulary"
        }
      },
      {
        "id": "vacuum",
        "emoji": "🧹",
        "label": {
          "uk": "Пилосос",
          "en": "The vacuum cleaner",
          "pl": "Odkurzacz"
        }
      },
      {
        "id": "sewing",
        "emoji": "🧵",
        "label": {
          "uk": "Швейна машинка",
          "en": "The sewing machine",
          "pl": "Maszyna do szycia"
        }
      },
      {
        "id": "mech_clock",
        "emoji": "🕰️",
        "label": {
          "uk": "Механічний годинник",
          "en": "The mechanical clock",
          "pl": "Zegar mechaniczny"
        }
      },
      {
        "id": "phonograph",
        "emoji": "📀",
        "label": {
          "uk": "Фонограф",
          "en": "The phonograph",
          "pl": "Fonograf"
        }
      },
      {
        "id": "parachute",
        "emoji": "🪂",
        "label": {
          "uk": "Парашут",
          "en": "The parachute",
          "pl": "Spadochron"
        }
      },
      {
        "id": "cinema",
        "emoji": "🎬",
        "label": {
          "uk": "Кіно",
          "en": "Cinema",
          "pl": "Kino"
        }
      },
      {
        "id": "abacus",
        "emoji": "🧮",
        "label": {
          "uk": "Абак",
          "en": "The abacus",
          "pl": "Abakus"
        }
      },
      {
        "id": "fridge",
        "emoji": "🧊",
        "label": {
          "uk": "Холодильна машина",
          "en": "The refrigerating machine",
          "pl": "Maszyna chłodnicza"
        }
      }
    ],
    "correctId": "cinema",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Цей винахід показує на екрані картинки, що рухаються.",
          "en": "This invention shows moving pictures on a screen.",
          "pl": "Ten wynalazek pokazuje na ekranie ruchome obrazy."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Перший показ відбувся в Парижі в 1895 році.",
          "en": "The first show took place in Paris in 1895.",
          "pl": "Pierwszy pokaz odbył się w Paryżu w 1895 roku."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Кіно.",
          "en": "Four cards are left — Cinema is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Kino."
        }
      }
    ]
  },
  {
    "id": "T0098",
    "key": "world_inv:match_cinema_printing_press_xray",
    "level": 19,
    "category": "communication_media",
    "mechanic": "UI_DRAG_MATCH",
    "prompt": {
      "uk": "З’єднай кожен винахід із тим, хто чи де його придумав",
      "en": "Match each invention with who or where it was thought up",
      "pl": "Połącz każdy wynalazek z tym, kto lub gdzie go wymyślił"
    },
    "items": [
      {
        "id": "cinema",
        "emoji": "🎬",
        "label": {
          "uk": "Кіно",
          "en": "Cinema",
          "pl": "Kino"
        }
      },
      {
        "id": "printing_press",
        "emoji": "📖",
        "label": {
          "uk": "Друкарський верстат",
          "en": "The printing press",
          "pl": "Prasa drukarska"
        }
      },
      {
        "id": "xray",
        "emoji": "🩻",
        "label": {
          "uk": "Рентгенівський знімок",
          "en": "The X-ray",
          "pl": "Zdjęcie rentgenowskie"
        }
      }
    ],
    "slots": [
      {
        "id": "slot_printing_press",
        "emoji": "🔤",
        "label": {
          "uk": "Йоганн Гутенберг",
          "en": "Johannes Gutenberg",
          "pl": "Jan Gutenberg"
        }
      },
      {
        "id": "slot_cinema",
        "emoji": "🎞️",
        "label": {
          "uk": "брати Люм’єр",
          "en": "the Lumière brothers",
          "pl": "bracia Lumière"
        }
      },
      {
        "id": "slot_xray",
        "emoji": "🦴",
        "label": {
          "uk": "Вільгельм Рентген",
          "en": "Wilhelm Röntgen",
          "pl": "Wilhelm Röntgen"
        }
      }
    ],
    "pairs": {
      "cinema": "slot_cinema",
      "printing_press": "slot_printing_press",
      "xray": "slot_xray"
    },
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Згадай, хто придумав кожну річ і в якій країні.",
          "en": "Think who thought up each thing and in which country.",
          "pl": "Pomyśl, kto wymyślił każdą rzecz i w jakim kraju."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей винахід показує на екрані картинки, що рухаються.",
          "en": "This invention shows moving pictures on a screen.",
          "pl": "Ten wynalazek pokazuje na ekranie ruchome obrazy."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:cinema,slot_cinema",
        "text": {
          "uk": "Перша пара світиться: Кіно — брати Люм’єр.",
          "en": "The first pair is glowing: Cinema — the Lumière brothers.",
          "pl": "Pierwsza para świeci: Kino — bracia Lumière."
        }
      }
    ]
  },
  {
    "id": "T0099",
    "key": "world_inv:chrono_bicycle_cinema_internet",
    "level": 19,
    "category": "ancient_mechanics",
    "mechanic": "UI_CHRONO_SEQUENCE",
    "prompt": {
      "uk": "Розстав винаходи на часовій лінії: від найдавнішого до найновішого",
      "en": "Place the inventions on the timeline from the earliest to the latest",
      "pl": "Ułóż wynalazki na osi czasu: od najdawniejszego do najnowszego"
    },
    "timelineTheme": "history_portal",
    "ends": {
      "uk": [
        "Найдавніше",
        "Найновіше"
      ],
      "en": [
        "Earliest",
        "Latest"
      ],
      "pl": [
        "Najdawniej",
        "Najnowsze"
      ]
    },
    "cards": [
      {
        "id": "bicycle",
        "emoji": "🚲",
        "label": {
          "uk": "Велосипед",
          "en": "The bicycle",
          "pl": "Rower"
        }
      },
      {
        "id": "cinema",
        "emoji": "🎬",
        "label": {
          "uk": "Кіно",
          "en": "Cinema",
          "pl": "Kino"
        }
      },
      {
        "id": "internet",
        "emoji": "🌐",
        "label": {
          "uk": "Інтернет",
          "en": "The internet",
          "pl": "Internet"
        }
      }
    ],
    "initial": [
      "cinema",
      "internet",
      "bicycle"
    ],
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, що з’явилося найдавніше, а що — найпізніше.",
          "en": "Think which came first and which came last.",
          "pl": "Pomyśl, co pojawiło się najdawniej, a co najpóźniej."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Роки винаходу: Кіно — 1895, Інтернет — 1969, Велосипед — 1817.",
          "en": "Years of invention: Cinema — 1895, The internet — 1969, The bicycle — 1817.",
          "pl": "Lata wynalezienia: Kino — 1895, Internet — 1969, Rower — 1817."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:slot_1,bicycle",
        "text": {
          "uk": "Перша картка на осі — Велосипед.",
          "en": "The first card on the timeline is The bicycle.",
          "pl": "Pierwsza karta na osi to Rower."
        }
      }
    ]
  },
  {
    "id": "T0100",
    "key": "world_inv:sort_cinema",
    "level": 19,
    "category": "communication_media",
    "mechanic": "UI_SORTER_BINS",
    "prompt": {
      "uk": "У яку скриньку покласти картку «Кіно»?",
      "en": "Which box does the card “Cinema” go in?",
      "pl": "Do którego pudełka włożyć kartę „Kino”?"
    },
    "item": {
      "id": "cinema",
      "emoji": "🎬",
      "label": {
        "uk": "Кіно",
        "en": "Cinema",
        "pl": "Kino"
      }
    },
    "bins": [
      {
        "id": "move",
        "emoji": "🚗",
        "label": {
          "uk": "Транспорт і подорожі",
          "en": "Transport and travel",
          "pl": "Transport i podróże"
        }
      },
      {
        "id": "talk",
        "emoji": "📞",
        "label": {
          "uk": "Зв’язок і знання",
          "en": "Communication and knowledge",
          "pl": "Łączność i wiedza"
        }
      },
      {
        "id": "see",
        "emoji": "🔬",
        "label": {
          "uk": "Наука й вимірювання",
          "en": "Science and measuring",
          "pl": "Nauka i pomiary"
        }
      },
      {
        "id": "home",
        "emoji": "🏠",
        "label": {
          "uk": "Дім і енергія",
          "en": "Home and energy",
          "pl": "Dom i energia"
        }
      }
    ],
    "correctBinId": "talk",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, для чого цей винахід потрібен людям.",
          "en": "Think what people use this invention for.",
          "pl": "Pomyśl, do czego ludzie używają tego wynalazku."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей винахід показує на екрані картинки, що рухаються.",
          "en": "This invention shows moving pictures on a screen.",
          "pl": "Ten wynalazek pokazuje na ekranie ruchome obrazy."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": null,
        "text": {
          "uk": "Цей винахід — у скриньці «Зв’язок і знання».",
          "en": "This invention goes in the box “Communication and knowledge”.",
          "pl": "Ten wynalazek trafia do pudełka „Łączność i wiedza”."
        }
      }
    ]
  }
]
```

## Рівень 20 — Підводний човен
```json
[
  {
    "id": "T0101",
    "key": "world_inv:mystery_submarine",
    "level": 20,
    "category": "energy_transport",
    "mechanic": "UI_MYSTERY_CASE",
    "caseTheme": "suitcase",
    "prompt": {
      "uk": "Відкрий валізу винахідника: на який винахід указують ці три підказки?",
      "en": "Open the inventor’s case: which invention do these three clues point to?",
      "pl": "Otwórz walizkę wynalazcy: na jaki wynalazek wskazują te trzy poszlaki?"
    },
    "clues": [
      {
        "id": "clue_1",
        "emoji": "🚣",
        "label": {
          "uk": "Весла, що гребуть під водою",
          "en": "Oars rowing under water",
          "pl": "Wiosła wiosłujące pod wodą"
        }
      },
      {
        "id": "clue_2",
        "emoji": "🌊",
        "label": {
          "uk": "Річка Темза в Лондоні",
          "en": "The river Thames in London",
          "pl": "Tamiza w Londynie"
        }
      },
      {
        "id": "clue_3",
        "emoji": "🫧",
        "label": {
          "uk": "Бульбашки повітря",
          "en": "Air bubbles",
          "pl": "Bąbelki powietrza"
        }
      }
    ],
    "options": [
      {
        "id": "submarine",
        "emoji": "🛥️",
        "label": {
          "uk": "Підводний човен",
          "en": "The submarine",
          "pl": "Łódź podwodna"
        }
      },
      {
        "id": "parachute",
        "emoji": "🪂",
        "label": {
          "uk": "Парашут",
          "en": "The parachute",
          "pl": "Spadochron"
        }
      },
      {
        "id": "mech_clock",
        "emoji": "🕰️",
        "label": {
          "uk": "Механічний годинник",
          "en": "The mechanical clock",
          "pl": "Zegar mechaniczny"
        }
      },
      {
        "id": "glasses",
        "emoji": "👓",
        "label": {
          "uk": "Окуляри",
          "en": "Eyeglasses",
          "pl": "Okulary"
        }
      },
      {
        "id": "vacuum",
        "emoji": "🧹",
        "label": {
          "uk": "Пилосос",
          "en": "The vacuum cleaner",
          "pl": "Odkurzacz"
        }
      },
      {
        "id": "abacus",
        "emoji": "🧮",
        "label": {
          "uk": "Абак",
          "en": "The abacus",
          "pl": "Abakus"
        }
      },
      {
        "id": "cinema",
        "emoji": "🎬",
        "label": {
          "uk": "Кіно",
          "en": "Cinema",
          "pl": "Kino"
        }
      },
      {
        "id": "phonograph",
        "emoji": "📀",
        "label": {
          "uk": "Фонограф",
          "en": "The phonograph",
          "pl": "Fonograf"
        }
      },
      {
        "id": "sewing",
        "emoji": "🧵",
        "label": {
          "uk": "Швейна машинка",
          "en": "The sewing machine",
          "pl": "Maszyna do szycia"
        }
      }
    ],
    "correctId": "submarine",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:clue_1",
        "text": {
          "uk": "Цей човен уміє плисти під водою.",
          "en": "This boat can travel under water.",
          "pl": "Ta łódź potrafi płynąć pod wodą."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "pulse:clue_2,clue_3",
        "text": {
          "uk": "Перший такий човен на веслах плавав у річці Темзі.",
          "en": "The first one, rowed with oars, travelled in the river Thames.",
          "pl": "Pierwsza taka łódź na wiosła pływała w Tamizie."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Підводний човен.",
          "en": "Four cards are left — The submarine is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Łódź podwodna."
        }
      }
    ]
  },
  {
    "id": "T0102",
    "key": "world_inv:what_submarine",
    "level": 20,
    "category": "energy_transport",
    "mechanic": "UI_GRID_CHOICE",
    "prompt": {
      "uk": "Який винахід пов’язаний із цим: Корнеліс Дреббель?",
      "en": "Which invention goes with this: Cornelis Drebbel?",
      "pl": "Który wynalazek wiąże się z tym: Cornelis Drebbel?"
    },
    "options": [
      {
        "id": "abacus",
        "emoji": "🧮",
        "label": {
          "uk": "Абак",
          "en": "The abacus",
          "pl": "Abakus"
        }
      },
      {
        "id": "parachute",
        "emoji": "🪂",
        "label": {
          "uk": "Парашут",
          "en": "The parachute",
          "pl": "Spadochron"
        }
      },
      {
        "id": "glasses",
        "emoji": "👓",
        "label": {
          "uk": "Окуляри",
          "en": "Eyeglasses",
          "pl": "Okulary"
        }
      },
      {
        "id": "phonograph",
        "emoji": "📀",
        "label": {
          "uk": "Фонограф",
          "en": "The phonograph",
          "pl": "Fonograf"
        }
      },
      {
        "id": "mech_clock",
        "emoji": "🕰️",
        "label": {
          "uk": "Механічний годинник",
          "en": "The mechanical clock",
          "pl": "Zegar mechaniczny"
        }
      },
      {
        "id": "submarine",
        "emoji": "🛥️",
        "label": {
          "uk": "Підводний човен",
          "en": "The submarine",
          "pl": "Łódź podwodna"
        }
      },
      {
        "id": "vacuum",
        "emoji": "🧹",
        "label": {
          "uk": "Пилосос",
          "en": "The vacuum cleaner",
          "pl": "Odkurzacz"
        }
      },
      {
        "id": "sewing",
        "emoji": "🧵",
        "label": {
          "uk": "Швейна машинка",
          "en": "The sewing machine",
          "pl": "Maszyna do szycia"
        }
      },
      {
        "id": "cinema",
        "emoji": "🎬",
        "label": {
          "uk": "Кіно",
          "en": "Cinema",
          "pl": "Kino"
        }
      }
    ],
    "correctId": "submarine",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Цей човен уміє плисти під водою.",
          "en": "This boat can travel under water.",
          "pl": "Ta łódź potrafi płynąć pod wodą."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Перший такий човен на веслах плавав у річці Темзі.",
          "en": "The first one, rowed with oars, travelled in the river Thames.",
          "pl": "Pierwsza taka łódź na wiosła pływała w Tamizie."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Підводний човен.",
          "en": "Four cards are left — The submarine is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Łódź podwodna."
        }
      }
    ]
  },
  {
    "id": "T0103",
    "key": "world_inv:match_paper_submarine_vacuum",
    "level": 20,
    "category": "energy_transport",
    "mechanic": "UI_DRAG_MATCH",
    "prompt": {
      "uk": "З’єднай кожен винахід із тим, хто чи де його придумав",
      "en": "Match each invention with who or where it was thought up",
      "pl": "Połącz każdy wynalazek z tym, kto lub gdzie go wymyślił"
    },
    "items": [
      {
        "id": "submarine",
        "emoji": "🛥️",
        "label": {
          "uk": "Підводний човен",
          "en": "The submarine",
          "pl": "Łódź podwodna"
        }
      },
      {
        "id": "vacuum",
        "emoji": "🧹",
        "label": {
          "uk": "Пилосос",
          "en": "The vacuum cleaner",
          "pl": "Odkurzacz"
        }
      },
      {
        "id": "paper",
        "emoji": "📜",
        "label": {
          "uk": "Папір",
          "en": "Paper",
          "pl": "Papier"
        }
      }
    ],
    "slots": [
      {
        "id": "slot_paper",
        "emoji": "🌳",
        "label": {
          "uk": "Цай Лунь, Стародавній Китай",
          "en": "Cai Lun, Ancient China",
          "pl": "Cai Lun, starożytne Chiny"
        }
      },
      {
        "id": "slot_vacuum",
        "emoji": "💨",
        "label": {
          "uk": "Г’юберт Сесіл Бут",
          "en": "Hubert Cecil Booth",
          "pl": "Hubert Cecil Booth"
        }
      },
      {
        "id": "slot_submarine",
        "emoji": "🚣",
        "label": {
          "uk": "Корнеліс Дреббель",
          "en": "Cornelis Drebbel",
          "pl": "Cornelis Drebbel"
        }
      }
    ],
    "pairs": {
      "submarine": "slot_submarine",
      "vacuum": "slot_vacuum",
      "paper": "slot_paper"
    },
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Згадай, хто придумав кожну річ і в якій країні.",
          "en": "Think who thought up each thing and in which country.",
          "pl": "Pomyśl, kto wymyślił każdą rzecz i w jakim kraju."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей човен уміє плисти під водою.",
          "en": "This boat can travel under water.",
          "pl": "Ta łódź potrafi płynąć pod wodą."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:submarine,slot_submarine",
        "text": {
          "uk": "Перша пара світиться: Підводний човен — Корнеліс Дреббель.",
          "en": "The first pair is glowing: The submarine — Cornelis Drebbel.",
          "pl": "Pierwsza para świeci: Łódź podwodna — Cornelis Drebbel."
        }
      }
    ]
  },
  {
    "id": "T0104",
    "key": "world_inv:chrono_submarine_balloon_xray",
    "level": 20,
    "category": "ancient_mechanics",
    "mechanic": "UI_CHRONO_SEQUENCE",
    "prompt": {
      "uk": "Розстав винаходи на часовій лінії: від найдавнішого до найновішого",
      "en": "Place the inventions on the timeline from the earliest to the latest",
      "pl": "Ułóż wynalazki na osi czasu: od najdawniejszego do najnowszego"
    },
    "timelineTheme": "history_portal",
    "ends": {
      "uk": [
        "Найдавніше",
        "Найновіше"
      ],
      "en": [
        "Earliest",
        "Latest"
      ],
      "pl": [
        "Najdawniej",
        "Najnowsze"
      ]
    },
    "cards": [
      {
        "id": "submarine",
        "emoji": "🛥️",
        "label": {
          "uk": "Підводний човен",
          "en": "The submarine",
          "pl": "Łódź podwodna"
        }
      },
      {
        "id": "balloon",
        "emoji": "🎈",
        "label": {
          "uk": "Повітряна куля",
          "en": "The hot-air balloon",
          "pl": "Balon na ogrzane powietrze"
        }
      },
      {
        "id": "xray",
        "emoji": "🩻",
        "label": {
          "uk": "Рентгенівський знімок",
          "en": "The X-ray",
          "pl": "Zdjęcie rentgenowskie"
        }
      }
    ],
    "initial": [
      "xray",
      "balloon",
      "submarine"
    ],
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, що з’явилося найдавніше, а що — найпізніше.",
          "en": "Think which came first and which came last.",
          "pl": "Pomyśl, co pojawiło się najdawniej, a co najpóźniej."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Роки винаходу: Рентгенівський знімок — 1895, Повітряна куля — 1783, Підводний човен — 1620.",
          "en": "Years of invention: The X-ray — 1895, The hot-air balloon — 1783, The submarine — 1620.",
          "pl": "Lata wynalezienia: Zdjęcie rentgenowskie — 1895, Balon na ogrzane powietrze — 1783, Łódź podwodna — 1620."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:slot_1,submarine",
        "text": {
          "uk": "Перша картка на осі — Підводний човен.",
          "en": "The first card on the timeline is The submarine.",
          "pl": "Pierwsza karta na osi to Łódź podwodna."
        }
      }
    ]
  },
  {
    "id": "T0105",
    "key": "world_inv:sort_submarine",
    "level": 20,
    "category": "energy_transport",
    "mechanic": "UI_SORTER_BINS",
    "prompt": {
      "uk": "У яку скриньку покласти картку «Підводний човен»?",
      "en": "Which box does the card “The submarine” go in?",
      "pl": "Do którego pudełka włożyć kartę „Łódź podwodna”?"
    },
    "item": {
      "id": "submarine",
      "emoji": "🛥️",
      "label": {
        "uk": "Підводний човен",
        "en": "The submarine",
        "pl": "Łódź podwodna"
      }
    },
    "bins": [
      {
        "id": "move",
        "emoji": "🚗",
        "label": {
          "uk": "Транспорт і подорожі",
          "en": "Transport and travel",
          "pl": "Transport i podróże"
        }
      },
      {
        "id": "talk",
        "emoji": "📞",
        "label": {
          "uk": "Зв’язок і знання",
          "en": "Communication and knowledge",
          "pl": "Łączność i wiedza"
        }
      },
      {
        "id": "see",
        "emoji": "🔬",
        "label": {
          "uk": "Наука й вимірювання",
          "en": "Science and measuring",
          "pl": "Nauka i pomiary"
        }
      },
      {
        "id": "home",
        "emoji": "🏠",
        "label": {
          "uk": "Дім і енергія",
          "en": "Home and energy",
          "pl": "Dom i energia"
        }
      }
    ],
    "correctBinId": "move",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, для чого цей винахід потрібен людям.",
          "en": "Think what people use this invention for.",
          "pl": "Pomyśl, do czego ludzie używają tego wynalazku."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей човен уміє плисти під водою.",
          "en": "This boat can travel under water.",
          "pl": "Ta łódź potrafi płynąć pod wodą."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": null,
        "text": {
          "uk": "Цей винахід — у скриньці «Транспорт і подорожі».",
          "en": "This invention goes in the box “Transport and travel”.",
          "pl": "Ten wynalazek trafia do pudełka „Transport i podróże”."
        }
      }
    ]
  }
]
```

## Рівень 21 — Штучний супутник Землі
```json
[
  {
    "id": "T0106",
    "key": "world_inv:mystery_satellite",
    "level": 21,
    "category": "medicine_science_it",
    "mechanic": "UI_MYSTERY_CASE",
    "caseTheme": "lab",
    "prompt": {
      "uk": "Відкрий валізу винахідника: на який винахід указують ці три підказки?",
      "en": "Open the inventor’s case: which invention do these three clues point to?",
      "pl": "Otwórz walizkę wynalazcy: na jaki wynalazek wskazują te trzy poszlaki?"
    },
    "clues": [
      {
        "id": "clue_1",
        "emoji": "⚪",
        "label": {
          "uk": "Блискуча металева куля",
          "en": "A shiny metal ball",
          "pl": "Błyszcząca metalowa kula"
        }
      },
      {
        "id": "clue_2",
        "emoji": "📡",
        "label": {
          "uk": "Чотири довгі антени",
          "en": "Four long aerials",
          "pl": "Cztery długie anteny"
        }
      },
      {
        "id": "clue_3",
        "emoji": "🔊",
        "label": {
          "uk": "Сигнал «біп-біп» з орбіти",
          "en": "A “beep-beep” signal from orbit",
          "pl": "Sygnał „bip-bip” z orbity"
        }
      }
    ],
    "options": [
      {
        "id": "submarine",
        "emoji": "🛥️",
        "label": {
          "uk": "Підводний човен",
          "en": "The submarine",
          "pl": "Łódź podwodna"
        }
      },
      {
        "id": "satellite",
        "emoji": "🛰️",
        "label": {
          "uk": "Штучний супутник Землі",
          "en": "The artificial satellite",
          "pl": "Sztuczny satelita Ziemi"
        }
      },
      {
        "id": "vacuum",
        "emoji": "🧹",
        "label": {
          "uk": "Пилосос",
          "en": "The vacuum cleaner",
          "pl": "Odkurzacz"
        }
      },
      {
        "id": "parachute",
        "emoji": "🪂",
        "label": {
          "uk": "Парашут",
          "en": "The parachute",
          "pl": "Spadochron"
        }
      },
      {
        "id": "sewing",
        "emoji": "🧵",
        "label": {
          "uk": "Швейна машинка",
          "en": "The sewing machine",
          "pl": "Maszyna do szycia"
        }
      },
      {
        "id": "phonograph",
        "emoji": "📀",
        "label": {
          "uk": "Фонограф",
          "en": "The phonograph",
          "pl": "Fonograf"
        }
      },
      {
        "id": "glasses",
        "emoji": "👓",
        "label": {
          "uk": "Окуляри",
          "en": "Eyeglasses",
          "pl": "Okulary"
        }
      },
      {
        "id": "mech_clock",
        "emoji": "🕰️",
        "label": {
          "uk": "Механічний годинник",
          "en": "The mechanical clock",
          "pl": "Zegar mechaniczny"
        }
      },
      {
        "id": "cinema",
        "emoji": "🎬",
        "label": {
          "uk": "Кіно",
          "en": "Cinema",
          "pl": "Kino"
        }
      }
    ],
    "correctId": "satellite",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:clue_1",
        "text": {
          "uk": "Цей апарат літає навколо Землі в космосі.",
          "en": "This craft flies around the Earth in space.",
          "pl": "Ten aparat krąży wokół Ziemi w kosmosie."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "pulse:clue_2,clue_3",
        "text": {
          "uk": "Перший такий запустили в 1957 році, і він подавав сигнал «біп-біп».",
          "en": "The first was launched in 1957, and it sent a “beep-beep” signal.",
          "pl": "Pierwszego wystrzelono w 1957 roku i wysyłał sygnał „bip-bip”."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Штучний супутник Землі.",
          "en": "Four cards are left — The artificial satellite is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Sztuczny satelita Ziemi."
        }
      }
    ]
  },
  {
    "id": "T0107",
    "key": "world_inv:what_satellite",
    "level": 21,
    "category": "medicine_science_it",
    "mechanic": "UI_GRID_CHOICE",
    "prompt": {
      "uk": "Який винахід пов’язаний із цим: супутник «Спутник-1»?",
      "en": "Which invention goes with this: the satellite Sputnik 1?",
      "pl": "Który wynalazek wiąże się z tym: satelita Sputnik 1?"
    },
    "options": [
      {
        "id": "parachute",
        "emoji": "🪂",
        "label": {
          "uk": "Парашут",
          "en": "The parachute",
          "pl": "Spadochron"
        }
      },
      {
        "id": "phonograph",
        "emoji": "📀",
        "label": {
          "uk": "Фонограф",
          "en": "The phonograph",
          "pl": "Fonograf"
        }
      },
      {
        "id": "satellite",
        "emoji": "🛰️",
        "label": {
          "uk": "Штучний супутник Землі",
          "en": "The artificial satellite",
          "pl": "Sztuczny satelita Ziemi"
        }
      },
      {
        "id": "vacuum",
        "emoji": "🧹",
        "label": {
          "uk": "Пилосос",
          "en": "The vacuum cleaner",
          "pl": "Odkurzacz"
        }
      },
      {
        "id": "mech_clock",
        "emoji": "🕰️",
        "label": {
          "uk": "Механічний годинник",
          "en": "The mechanical clock",
          "pl": "Zegar mechaniczny"
        }
      },
      {
        "id": "cinema",
        "emoji": "🎬",
        "label": {
          "uk": "Кіно",
          "en": "Cinema",
          "pl": "Kino"
        }
      },
      {
        "id": "glasses",
        "emoji": "👓",
        "label": {
          "uk": "Окуляри",
          "en": "Eyeglasses",
          "pl": "Okulary"
        }
      },
      {
        "id": "submarine",
        "emoji": "🛥️",
        "label": {
          "uk": "Підводний човен",
          "en": "The submarine",
          "pl": "Łódź podwodna"
        }
      },
      {
        "id": "sewing",
        "emoji": "🧵",
        "label": {
          "uk": "Швейна машинка",
          "en": "The sewing machine",
          "pl": "Maszyna do szycia"
        }
      }
    ],
    "correctId": "satellite",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Цей апарат літає навколо Землі в космосі.",
          "en": "This craft flies around the Earth in space.",
          "pl": "Ten aparat krąży wokół Ziemi w kosmosie."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Перший такий запустили в 1957 році, і він подавав сигнал «біп-біп».",
          "en": "The first was launched in 1957, and it sent a “beep-beep” signal.",
          "pl": "Pierwszego wystrzelono w 1957 roku i wysyłał sygnał „bip-bip”."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Штучний супутник Землі.",
          "en": "Four cards are left — The artificial satellite is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Sztuczny satelita Ziemi."
        }
      }
    ]
  },
  {
    "id": "T0108",
    "key": "world_inv:match_microscope_satellite_xray",
    "level": 21,
    "category": "medicine_science_it",
    "mechanic": "UI_DRAG_MATCH",
    "prompt": {
      "uk": "З’єднай кожен винахід із тим, хто чи де його придумав",
      "en": "Match each invention with who or where it was thought up",
      "pl": "Połącz każdy wynalazek z tym, kto lub gdzie go wymyślił"
    },
    "items": [
      {
        "id": "satellite",
        "emoji": "🛰️",
        "label": {
          "uk": "Штучний супутник Землі",
          "en": "The artificial satellite",
          "pl": "Sztuczny satelita Ziemi"
        }
      },
      {
        "id": "microscope",
        "emoji": "🔬",
        "label": {
          "uk": "Мікроскоп",
          "en": "The microscope",
          "pl": "Mikroskop"
        }
      },
      {
        "id": "xray",
        "emoji": "🩻",
        "label": {
          "uk": "Рентгенівський знімок",
          "en": "The X-ray",
          "pl": "Zdjęcie rentgenowskie"
        }
      }
    ],
    "slots": [
      {
        "id": "slot_xray",
        "emoji": "🦴",
        "label": {
          "uk": "Вільгельм Рентген",
          "en": "Wilhelm Röntgen",
          "pl": "Wilhelm Röntgen"
        }
      },
      {
        "id": "slot_microscope",
        "emoji": "🔍",
        "label": {
          "uk": "майстри окулярів із Нідерландів",
          "en": "spectacle makers in the Netherlands",
          "pl": "holenderscy wytwórcy okularów"
        }
      },
      {
        "id": "slot_satellite",
        "emoji": "⚪",
        "label": {
          "uk": "супутник «Спутник-1»",
          "en": "the satellite Sputnik 1",
          "pl": "satelita Sputnik 1"
        }
      }
    ],
    "pairs": {
      "satellite": "slot_satellite",
      "microscope": "slot_microscope",
      "xray": "slot_xray"
    },
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Згадай, хто придумав кожну річ і в якій країні.",
          "en": "Think who thought up each thing and in which country.",
          "pl": "Pomyśl, kto wymyślił każdą rzecz i w jakim kraju."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей апарат літає навколо Землі в космосі.",
          "en": "This craft flies around the Earth in space.",
          "pl": "Ten aparat krąży wokół Ziemi w kosmosie."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:satellite,slot_satellite",
        "text": {
          "uk": "Перша пара світиться: Штучний супутник Землі — супутник «Спутник-1».",
          "en": "The first pair is glowing: The artificial satellite — the satellite Sputnik 1.",
          "pl": "Pierwsza para świeci: Sztuczny satelita Ziemi — satelita Sputnik 1."
        }
      }
    ]
  },
  {
    "id": "T0109",
    "key": "world_inv:chrono_glasses_steam_train_satellite",
    "level": 21,
    "category": "ancient_mechanics",
    "mechanic": "UI_CHRONO_SEQUENCE",
    "prompt": {
      "uk": "Розстав винаходи на часовій лінії: від найдавнішого до найновішого",
      "en": "Place the inventions on the timeline from the earliest to the latest",
      "pl": "Ułóż wynalazki na osi czasu: od najdawniejszego do najnowszego"
    },
    "timelineTheme": "history_portal",
    "ends": {
      "uk": [
        "Найдавніше",
        "Найновіше"
      ],
      "en": [
        "Earliest",
        "Latest"
      ],
      "pl": [
        "Najdawniej",
        "Najnowsze"
      ]
    },
    "cards": [
      {
        "id": "glasses",
        "emoji": "👓",
        "label": {
          "uk": "Окуляри",
          "en": "Eyeglasses",
          "pl": "Okulary"
        }
      },
      {
        "id": "steam_train",
        "emoji": "🚂",
        "label": {
          "uk": "Паровоз",
          "en": "The steam locomotive",
          "pl": "Parowóz"
        }
      },
      {
        "id": "satellite",
        "emoji": "🛰️",
        "label": {
          "uk": "Штучний супутник Землі",
          "en": "The artificial satellite",
          "pl": "Sztuczny satelita Ziemi"
        }
      }
    ],
    "initial": [
      "satellite",
      "steam_train",
      "glasses"
    ],
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, що з’явилося найдавніше, а що — найпізніше.",
          "en": "Think which came first and which came last.",
          "pl": "Pomyśl, co pojawiło się najdawniej, a co najpóźniej."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Роки винаходу: Штучний супутник Землі — 1957, Паровоз — 1825, Окуляри — бл. 1286.",
          "en": "Years of invention: The artificial satellite — 1957, The steam locomotive — 1825, Eyeglasses — c. 1286.",
          "pl": "Lata wynalezienia: Sztuczny satelita Ziemi — 1957, Parowóz — 1825, Okulary — ok. 1286."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:slot_1,glasses",
        "text": {
          "uk": "Перша картка на осі — Окуляри.",
          "en": "The first card on the timeline is Eyeglasses.",
          "pl": "Pierwsza karta na osi to Okulary."
        }
      }
    ]
  },
  {
    "id": "T0110",
    "key": "world_inv:sort_satellite",
    "level": 21,
    "category": "medicine_science_it",
    "mechanic": "UI_SORTER_BINS",
    "prompt": {
      "uk": "У яку скриньку покласти картку «Штучний супутник Землі»?",
      "en": "Which box does the card “The artificial satellite” go in?",
      "pl": "Do którego pudełka włożyć kartę „Sztuczny satelita Ziemi”?"
    },
    "item": {
      "id": "satellite",
      "emoji": "🛰️",
      "label": {
        "uk": "Штучний супутник Землі",
        "en": "The artificial satellite",
        "pl": "Sztuczny satelita Ziemi"
      }
    },
    "bins": [
      {
        "id": "move",
        "emoji": "🚗",
        "label": {
          "uk": "Транспорт і подорожі",
          "en": "Transport and travel",
          "pl": "Transport i podróże"
        }
      },
      {
        "id": "talk",
        "emoji": "📞",
        "label": {
          "uk": "Зв’язок і знання",
          "en": "Communication and knowledge",
          "pl": "Łączność i wiedza"
        }
      },
      {
        "id": "see",
        "emoji": "🔬",
        "label": {
          "uk": "Наука й вимірювання",
          "en": "Science and measuring",
          "pl": "Nauka i pomiary"
        }
      },
      {
        "id": "home",
        "emoji": "🏠",
        "label": {
          "uk": "Дім і енергія",
          "en": "Home and energy",
          "pl": "Dom i energia"
        }
      }
    ],
    "correctBinId": "see",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, для чого цей винахід потрібен людям.",
          "en": "Think what people use this invention for.",
          "pl": "Pomyśl, do czego ludzie używają tego wynalazku."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей апарат літає навколо Землі в космосі.",
          "en": "This craft flies around the Earth in space.",
          "pl": "Ten aparat krąży wokół Ziemi w kosmosie."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": null,
        "text": {
          "uk": "Цей винахід — у скриньці «Наука й вимірювання».",
          "en": "This invention goes in the box “Science and measuring”.",
          "pl": "Ten wynalazek trafia do pudełka „Nauka i pomiary”."
        }
      }
    ]
  }
]
```

## Рівень 22 — Вітрильний човен
```json
[
  {
    "id": "T0111",
    "key": "world_inv:mystery_sailboat",
    "level": 22,
    "category": "energy_transport",
    "mechanic": "UI_MYSTERY_CASE",
    "caseTheme": "suitcase",
    "prompt": {
      "uk": "Відкрий валізу винахідника: на який винахід указують ці три підказки?",
      "en": "Open the inventor’s case: which invention do these three clues point to?",
      "pl": "Otwórz walizkę wynalazcy: na jaki wynalazek wskazują te trzy poszlaki?"
    },
    "clues": [
      {
        "id": "clue_1",
        "emoji": "🌬️",
        "label": {
          "uk": "Вітер, що дме у вітрило",
          "en": "Wind blowing into a sail",
          "pl": "Wiatr dmący w żagiel"
        }
      },
      {
        "id": "clue_2",
        "emoji": "🏞️",
        "label": {
          "uk": "Річка Ніл",
          "en": "The river Nile",
          "pl": "Nil"
        }
      },
      {
        "id": "clue_3",
        "emoji": "🪵",
        "label": {
          "uk": "Щогла з тканиною",
          "en": "A mast with cloth",
          "pl": "Maszt z płótnem"
        }
      }
    ],
    "options": [
      {
        "id": "sailboat",
        "emoji": "⛵",
        "label": {
          "uk": "Вітрильний човен",
          "en": "The sailing boat",
          "pl": "Łódź żaglowa"
        }
      },
      {
        "id": "sewing",
        "emoji": "🧵",
        "label": {
          "uk": "Швейна машинка",
          "en": "The sewing machine",
          "pl": "Maszyna do szycia"
        }
      },
      {
        "id": "glasses",
        "emoji": "👓",
        "label": {
          "uk": "Окуляри",
          "en": "Eyeglasses",
          "pl": "Okulary"
        }
      },
      {
        "id": "vacuum",
        "emoji": "🧹",
        "label": {
          "uk": "Пилосос",
          "en": "The vacuum cleaner",
          "pl": "Odkurzacz"
        }
      },
      {
        "id": "parachute",
        "emoji": "🪂",
        "label": {
          "uk": "Парашут",
          "en": "The parachute",
          "pl": "Spadochron"
        }
      },
      {
        "id": "cinema",
        "emoji": "🎬",
        "label": {
          "uk": "Кіно",
          "en": "Cinema",
          "pl": "Kino"
        }
      },
      {
        "id": "submarine",
        "emoji": "🛥️",
        "label": {
          "uk": "Підводний човен",
          "en": "The submarine",
          "pl": "Łódź podwodna"
        }
      },
      {
        "id": "phonograph",
        "emoji": "📀",
        "label": {
          "uk": "Фонограф",
          "en": "The phonograph",
          "pl": "Fonograf"
        }
      },
      {
        "id": "satellite",
        "emoji": "🛰️",
        "label": {
          "uk": "Штучний супутник Землі",
          "en": "The artificial satellite",
          "pl": "Sztuczny satelita Ziemi"
        }
      }
    ],
    "correctId": "sailboat",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:clue_1",
        "text": {
          "uk": "Цей човен рухає вітер.",
          "en": "The wind moves this boat.",
          "pl": "Tę łódź porusza wiatr."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "pulse:clue_2,clue_3",
        "text": {
          "uk": "Такі човни плавали Нілом понад п’ять тисяч років тому.",
          "en": "Boats like this sailed on the Nile more than five thousand years ago.",
          "pl": "Takie łodzie pływały po Nilu ponad pięć tysięcy lat temu."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Вітрильний човен.",
          "en": "Four cards are left — The sailing boat is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Łódź żaglowa."
        }
      }
    ]
  },
  {
    "id": "T0112",
    "key": "world_inv:what_sailboat",
    "level": 22,
    "category": "energy_transport",
    "mechanic": "UI_GRID_CHOICE",
    "prompt": {
      "uk": "Який винахід пов’язаний із цим: Стародавній Єгипет?",
      "en": "Which invention goes with this: Ancient Egypt?",
      "pl": "Który wynalazek wiąże się z tym: starożytny Egipt?"
    },
    "options": [
      {
        "id": "glasses",
        "emoji": "👓",
        "label": {
          "uk": "Окуляри",
          "en": "Eyeglasses",
          "pl": "Okulary"
        }
      },
      {
        "id": "submarine",
        "emoji": "🛥️",
        "label": {
          "uk": "Підводний човен",
          "en": "The submarine",
          "pl": "Łódź podwodna"
        }
      },
      {
        "id": "satellite",
        "emoji": "🛰️",
        "label": {
          "uk": "Штучний супутник Землі",
          "en": "The artificial satellite",
          "pl": "Sztuczny satelita Ziemi"
        }
      },
      {
        "id": "sailboat",
        "emoji": "⛵",
        "label": {
          "uk": "Вітрильний човен",
          "en": "The sailing boat",
          "pl": "Łódź żaglowa"
        }
      },
      {
        "id": "cinema",
        "emoji": "🎬",
        "label": {
          "uk": "Кіно",
          "en": "Cinema",
          "pl": "Kino"
        }
      },
      {
        "id": "parachute",
        "emoji": "🪂",
        "label": {
          "uk": "Парашут",
          "en": "The parachute",
          "pl": "Spadochron"
        }
      },
      {
        "id": "vacuum",
        "emoji": "🧹",
        "label": {
          "uk": "Пилосос",
          "en": "The vacuum cleaner",
          "pl": "Odkurzacz"
        }
      },
      {
        "id": "sewing",
        "emoji": "🧵",
        "label": {
          "uk": "Швейна машинка",
          "en": "The sewing machine",
          "pl": "Maszyna do szycia"
        }
      },
      {
        "id": "phonograph",
        "emoji": "📀",
        "label": {
          "uk": "Фонограф",
          "en": "The phonograph",
          "pl": "Fonograf"
        }
      }
    ],
    "correctId": "sailboat",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Цей човен рухає вітер.",
          "en": "The wind moves this boat.",
          "pl": "Tę łódź porusza wiatr."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Такі човни плавали Нілом понад п’ять тисяч років тому.",
          "en": "Boats like this sailed on the Nile more than five thousand years ago.",
          "pl": "Takie łodzie pływały po Nilu ponad pięć tysięcy lat temu."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Вітрильний човен.",
          "en": "Four cards are left — The sailing boat is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Łódź żaglowa."
        }
      }
    ]
  },
  {
    "id": "T0113",
    "key": "world_inv:match_abacus_sailboat_wheel",
    "level": 22,
    "category": "energy_transport",
    "mechanic": "UI_DRAG_MATCH",
    "prompt": {
      "uk": "З’єднай кожен винахід із тим, хто чи де його придумав",
      "en": "Match each invention with who or where it was thought up",
      "pl": "Połącz każdy wynalazek z tym, kto lub gdzie go wymyślił"
    },
    "items": [
      {
        "id": "sailboat",
        "emoji": "⛵",
        "label": {
          "uk": "Вітрильний човен",
          "en": "The sailing boat",
          "pl": "Łódź żaglowa"
        }
      },
      {
        "id": "wheel",
        "emoji": "🛞",
        "label": {
          "uk": "Колесо",
          "en": "The wheel",
          "pl": "Koło"
        }
      },
      {
        "id": "abacus",
        "emoji": "🧮",
        "label": {
          "uk": "Абак",
          "en": "The abacus",
          "pl": "Abakus"
        }
      }
    ],
    "slots": [
      {
        "id": "slot_sailboat",
        "emoji": "🌬️",
        "label": {
          "uk": "Стародавній Єгипет",
          "en": "Ancient Egypt",
          "pl": "starożytny Egipt"
        }
      },
      {
        "id": "slot_abacus",
        "emoji": "🟤",
        "label": {
          "uk": "купці давньої Месопотамії",
          "en": "merchants of ancient Mesopotamia",
          "pl": "kupcy dawnej Mezopotamii"
        }
      },
      {
        "id": "slot_wheel",
        "emoji": "🏺",
        "label": {
          "uk": "Стародавня Месопотамія",
          "en": "Ancient Mesopotamia",
          "pl": "starożytna Mezopotamia"
        }
      }
    ],
    "pairs": {
      "sailboat": "slot_sailboat",
      "wheel": "slot_wheel",
      "abacus": "slot_abacus"
    },
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Згадай, хто придумав кожну річ і в якій країні.",
          "en": "Think who thought up each thing and in which country.",
          "pl": "Pomyśl, kto wymyślił każdą rzecz i w jakim kraju."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей човен рухає вітер.",
          "en": "The wind moves this boat.",
          "pl": "Tę łódź porusza wiatr."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:sailboat,slot_sailboat",
        "text": {
          "uk": "Перша пара світиться: Вітрильний човен — Стародавній Єгипет.",
          "en": "The first pair is glowing: The sailing boat — Ancient Egypt.",
          "pl": "Pierwsza para świeci: Łódź żaglowa — starożytny Egipt."
        }
      }
    ]
  },
  {
    "id": "T0114",
    "key": "world_inv:chrono_sailboat_mech_clock_steam_train",
    "level": 22,
    "category": "ancient_mechanics",
    "mechanic": "UI_CHRONO_SEQUENCE",
    "prompt": {
      "uk": "Розстав винаходи на часовій лінії: від найдавнішого до найновішого",
      "en": "Place the inventions on the timeline from the earliest to the latest",
      "pl": "Ułóż wynalazki na osi czasu: od najdawniejszego do najnowszego"
    },
    "timelineTheme": "history_portal",
    "ends": {
      "uk": [
        "Найдавніше",
        "Найновіше"
      ],
      "en": [
        "Earliest",
        "Latest"
      ],
      "pl": [
        "Najdawniej",
        "Najnowsze"
      ]
    },
    "cards": [
      {
        "id": "sailboat",
        "emoji": "⛵",
        "label": {
          "uk": "Вітрильний човен",
          "en": "The sailing boat",
          "pl": "Łódź żaglowa"
        }
      },
      {
        "id": "mech_clock",
        "emoji": "🕰️",
        "label": {
          "uk": "Механічний годинник",
          "en": "The mechanical clock",
          "pl": "Zegar mechaniczny"
        }
      },
      {
        "id": "steam_train",
        "emoji": "🚂",
        "label": {
          "uk": "Паровоз",
          "en": "The steam locomotive",
          "pl": "Parowóz"
        }
      }
    ],
    "initial": [
      "mech_clock",
      "sailboat",
      "steam_train"
    ],
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, що з’явилося найдавніше, а що — найпізніше.",
          "en": "Think which came first and which came last.",
          "pl": "Pomyśl, co pojawiło się najdawniej, a co najpóźniej."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Роки винаходу: Механічний годинник — бл. 1300, Вітрильний човен — бл. 3000 р. до н. е., Паровоз — 1825.",
          "en": "Years of invention: The mechanical clock — c. 1300, The sailing boat — c. 3000 BC, The steam locomotive — 1825.",
          "pl": "Lata wynalezienia: Zegar mechaniczny — ok. 1300, Łódź żaglowa — ok. 3000 p.n.e., Parowóz — 1825."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:slot_1,sailboat",
        "text": {
          "uk": "Перша картка на осі — Вітрильний човен.",
          "en": "The first card on the timeline is The sailing boat.",
          "pl": "Pierwsza karta na osi to Łódź żaglowa."
        }
      }
    ]
  },
  {
    "id": "T0115",
    "key": "world_inv:sort_sailboat",
    "level": 22,
    "category": "energy_transport",
    "mechanic": "UI_SORTER_BINS",
    "prompt": {
      "uk": "У яку скриньку покласти картку «Вітрильний човен»?",
      "en": "Which box does the card “The sailing boat” go in?",
      "pl": "Do którego pudełka włożyć kartę „Łódź żaglowa”?"
    },
    "item": {
      "id": "sailboat",
      "emoji": "⛵",
      "label": {
        "uk": "Вітрильний човен",
        "en": "The sailing boat",
        "pl": "Łódź żaglowa"
      }
    },
    "bins": [
      {
        "id": "move",
        "emoji": "🚗",
        "label": {
          "uk": "Транспорт і подорожі",
          "en": "Transport and travel",
          "pl": "Transport i podróże"
        }
      },
      {
        "id": "talk",
        "emoji": "📞",
        "label": {
          "uk": "Зв’язок і знання",
          "en": "Communication and knowledge",
          "pl": "Łączność i wiedza"
        }
      },
      {
        "id": "see",
        "emoji": "🔬",
        "label": {
          "uk": "Наука й вимірювання",
          "en": "Science and measuring",
          "pl": "Nauka i pomiary"
        }
      },
      {
        "id": "home",
        "emoji": "🏠",
        "label": {
          "uk": "Дім і енергія",
          "en": "Home and energy",
          "pl": "Dom i energia"
        }
      }
    ],
    "correctBinId": "move",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, для чого цей винахід потрібен людям.",
          "en": "Think what people use this invention for.",
          "pl": "Pomyśl, do czego ludzie używają tego wynalazku."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей човен рухає вітер.",
          "en": "The wind moves this boat.",
          "pl": "Tę łódź porusza wiatr."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": null,
        "text": {
          "uk": "Цей винахід — у скриньці «Транспорт і подорожі».",
          "en": "This invention goes in the box “Transport and travel”.",
          "pl": "Ten wynalazek trafia do pudełka „Transport i podróże”."
        }
      }
    ]
  }
]
```

## Рівень 23 — Водяний млин
```json
[
  {
    "id": "T0116",
    "key": "world_inv:mystery_watermill",
    "level": 23,
    "category": "ancient_mechanics",
    "mechanic": "UI_MYSTERY_CASE",
    "caseTheme": "lab",
    "prompt": {
      "uk": "Відкрий валізу винахідника: на який винахід указують ці три підказки?",
      "en": "Open the inventor’s case: which invention do these three clues point to?",
      "pl": "Otwórz walizkę wynalazcy: na jaki wynalazek wskazują te trzy poszlaki?"
    },
    "clues": [
      {
        "id": "clue_1",
        "emoji": "💧",
        "label": {
          "uk": "Річка, що крутить колесо",
          "en": "A river turning a wheel",
          "pl": "Rzeka obracająca koło"
        }
      },
      {
        "id": "clue_2",
        "emoji": "🪨",
        "label": {
          "uk": "Кам’яні жорна",
          "en": "Millstones",
          "pl": "Kamienie młyńskie"
        }
      },
      {
        "id": "clue_3",
        "emoji": "🌾",
        "label": {
          "uk": "Зерно, що стає борошном",
          "en": "Grain that turns into flour",
          "pl": "Ziarno, które staje się mąką"
        }
      }
    ],
    "options": [
      {
        "id": "phonograph",
        "emoji": "📀",
        "label": {
          "uk": "Фонограф",
          "en": "The phonograph",
          "pl": "Fonograf"
        }
      },
      {
        "id": "sailboat",
        "emoji": "⛵",
        "label": {
          "uk": "Вітрильний човен",
          "en": "The sailing boat",
          "pl": "Łódź żaglowa"
        }
      },
      {
        "id": "watermill",
        "emoji": "🌾",
        "label": {
          "uk": "Водяний млин",
          "en": "The watermill",
          "pl": "Młyn wodny"
        }
      },
      {
        "id": "sewing",
        "emoji": "🧵",
        "label": {
          "uk": "Швейна машинка",
          "en": "The sewing machine",
          "pl": "Maszyna do szycia"
        }
      },
      {
        "id": "parachute",
        "emoji": "🪂",
        "label": {
          "uk": "Парашут",
          "en": "The parachute",
          "pl": "Spadochron"
        }
      },
      {
        "id": "cinema",
        "emoji": "🎬",
        "label": {
          "uk": "Кіно",
          "en": "Cinema",
          "pl": "Kino"
        }
      },
      {
        "id": "satellite",
        "emoji": "🛰️",
        "label": {
          "uk": "Штучний супутник Землі",
          "en": "The artificial satellite",
          "pl": "Sztuczny satelita Ziemi"
        }
      },
      {
        "id": "vacuum",
        "emoji": "🧹",
        "label": {
          "uk": "Пилосос",
          "en": "The vacuum cleaner",
          "pl": "Odkurzacz"
        }
      },
      {
        "id": "submarine",
        "emoji": "🛥️",
        "label": {
          "uk": "Підводний човен",
          "en": "The submarine",
          "pl": "Łódź podwodna"
        }
      }
    ],
    "correctId": "watermill",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:clue_1",
        "text": {
          "uk": "Ця споруда працює завдяки силі річки.",
          "en": "This building works by the power of a river.",
          "pl": "Ta budowla działa dzięki sile rzeki."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "pulse:clue_2,clue_3",
        "text": {
          "uk": "У ній колесо обертає жорна і меле зерно на борошно.",
          "en": "In it a wheel turns the millstones and grinds grain into flour.",
          "pl": "W niej koło obraca kamienie i miele ziarno na mąkę."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Водяний млин.",
          "en": "Four cards are left — The watermill is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Młyn wodny."
        }
      }
    ]
  },
  {
    "id": "T0117",
    "key": "world_inv:what_watermill",
    "level": 23,
    "category": "ancient_mechanics",
    "mechanic": "UI_GRID_CHOICE",
    "prompt": {
      "uk": "Який винахід пов’язаний із цим: Стародавня Греція?",
      "en": "Which invention goes with this: Ancient Greece?",
      "pl": "Który wynalazek wiąże się z tym: starożytna Grecja?"
    },
    "options": [
      {
        "id": "parachute",
        "emoji": "🪂",
        "label": {
          "uk": "Парашут",
          "en": "The parachute",
          "pl": "Spadochron"
        }
      },
      {
        "id": "cinema",
        "emoji": "🎬",
        "label": {
          "uk": "Кіно",
          "en": "Cinema",
          "pl": "Kino"
        }
      },
      {
        "id": "watermill",
        "emoji": "🌾",
        "label": {
          "uk": "Водяний млин",
          "en": "The watermill",
          "pl": "Młyn wodny"
        }
      },
      {
        "id": "satellite",
        "emoji": "🛰️",
        "label": {
          "uk": "Штучний супутник Землі",
          "en": "The artificial satellite",
          "pl": "Sztuczny satelita Ziemi"
        }
      },
      {
        "id": "submarine",
        "emoji": "🛥️",
        "label": {
          "uk": "Підводний човен",
          "en": "The submarine",
          "pl": "Łódź podwodna"
        }
      },
      {
        "id": "sewing",
        "emoji": "🧵",
        "label": {
          "uk": "Швейна машинка",
          "en": "The sewing machine",
          "pl": "Maszyna do szycia"
        }
      },
      {
        "id": "sailboat",
        "emoji": "⛵",
        "label": {
          "uk": "Вітрильний човен",
          "en": "The sailing boat",
          "pl": "Łódź żaglowa"
        }
      },
      {
        "id": "phonograph",
        "emoji": "📀",
        "label": {
          "uk": "Фонограф",
          "en": "The phonograph",
          "pl": "Fonograf"
        }
      },
      {
        "id": "vacuum",
        "emoji": "🧹",
        "label": {
          "uk": "Пилосос",
          "en": "The vacuum cleaner",
          "pl": "Odkurzacz"
        }
      }
    ],
    "correctId": "watermill",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Ця споруда працює завдяки силі річки.",
          "en": "This building works by the power of a river.",
          "pl": "Ta budowla działa dzięki sile rzeki."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "У ній колесо обертає жорна і меле зерно на борошно.",
          "en": "In it a wheel turns the millstones and grinds grain into flour.",
          "pl": "W niej koło obraca kamienie i miele ziarno na mąkę."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Водяний млин.",
          "en": "Four cards are left — The watermill is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Młyn wodny."
        }
      }
    ]
  },
  {
    "id": "T0118",
    "key": "world_inv:match_mech_clock_watermill_xray",
    "level": 23,
    "category": "ancient_mechanics",
    "mechanic": "UI_DRAG_MATCH",
    "prompt": {
      "uk": "З’єднай кожен винахід із тим, хто чи де його придумав",
      "en": "Match each invention with who or where it was thought up",
      "pl": "Połącz każdy wynalazek z tym, kto lub gdzie go wymyślił"
    },
    "items": [
      {
        "id": "watermill",
        "emoji": "🌾",
        "label": {
          "uk": "Водяний млин",
          "en": "The watermill",
          "pl": "Młyn wodny"
        }
      },
      {
        "id": "xray",
        "emoji": "🩻",
        "label": {
          "uk": "Рентгенівський знімок",
          "en": "The X-ray",
          "pl": "Zdjęcie rentgenowskie"
        }
      },
      {
        "id": "mech_clock",
        "emoji": "🕰️",
        "label": {
          "uk": "Механічний годинник",
          "en": "The mechanical clock",
          "pl": "Zegar mechaniczny"
        }
      }
    ],
    "slots": [
      {
        "id": "slot_xray",
        "emoji": "🦴",
        "label": {
          "uk": "Вільгельм Рентген",
          "en": "Wilhelm Röntgen",
          "pl": "Wilhelm Röntgen"
        }
      },
      {
        "id": "slot_mech_clock",
        "emoji": "⚙️",
        "label": {
          "uk": "майстри середньовічної Європи",
          "en": "craftsmen of medieval Europe",
          "pl": "rzemieślnicy średniowiecznej Europy"
        }
      },
      {
        "id": "slot_watermill",
        "emoji": "💧",
        "label": {
          "uk": "Стародавня Греція",
          "en": "Ancient Greece",
          "pl": "starożytna Grecja"
        }
      }
    ],
    "pairs": {
      "watermill": "slot_watermill",
      "xray": "slot_xray",
      "mech_clock": "slot_mech_clock"
    },
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Згадай, хто придумав кожну річ і в якій країні.",
          "en": "Think who thought up each thing and in which country.",
          "pl": "Pomyśl, kto wymyślił każdą rzecz i w jakim kraju."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Ця споруда працює завдяки силі річки.",
          "en": "This building works by the power of a river.",
          "pl": "Ta budowla działa dzięki sile rzeki."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:watermill,slot_watermill",
        "text": {
          "uk": "Перша пара світиться: Водяний млин — Стародавня Греція.",
          "en": "The first pair is glowing: The watermill — Ancient Greece.",
          "pl": "Pierwsza para świeci: Młyn wodny — starożytna Grecja."
        }
      }
    ]
  },
  {
    "id": "T0119",
    "key": "world_inv:chrono_wheel_watermill_bicycle",
    "level": 23,
    "category": "ancient_mechanics",
    "mechanic": "UI_CHRONO_SEQUENCE",
    "prompt": {
      "uk": "Розстав винаходи на часовій лінії: від найдавнішого до найновішого",
      "en": "Place the inventions on the timeline from the earliest to the latest",
      "pl": "Ułóż wynalazki na osi czasu: od najdawniejszego do najnowszego"
    },
    "timelineTheme": "history_portal",
    "ends": {
      "uk": [
        "Найдавніше",
        "Найновіше"
      ],
      "en": [
        "Earliest",
        "Latest"
      ],
      "pl": [
        "Najdawniej",
        "Najnowsze"
      ]
    },
    "cards": [
      {
        "id": "wheel",
        "emoji": "🛞",
        "label": {
          "uk": "Колесо",
          "en": "The wheel",
          "pl": "Koło"
        }
      },
      {
        "id": "watermill",
        "emoji": "🌾",
        "label": {
          "uk": "Водяний млин",
          "en": "The watermill",
          "pl": "Młyn wodny"
        }
      },
      {
        "id": "bicycle",
        "emoji": "🚲",
        "label": {
          "uk": "Велосипед",
          "en": "The bicycle",
          "pl": "Rower"
        }
      }
    ],
    "initial": [
      "watermill",
      "bicycle",
      "wheel"
    ],
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, що з’явилося найдавніше, а що — найпізніше.",
          "en": "Think which came first and which came last.",
          "pl": "Pomyśl, co pojawiło się najdawniej, a co najpóźniej."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Роки винаходу: Водяний млин — бл. 300 р. до н. е., Велосипед — 1817, Колесо — бл. 3500 р. до н. е..",
          "en": "Years of invention: The watermill — c. 300 BC, The bicycle — 1817, The wheel — c. 3500 BC.",
          "pl": "Lata wynalezienia: Młyn wodny — ok. 300 p.n.e., Rower — 1817, Koło — ok. 3500 p.n.e.."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:slot_1,wheel",
        "text": {
          "uk": "Перша картка на осі — Колесо.",
          "en": "The first card on the timeline is The wheel.",
          "pl": "Pierwsza karta na osi to Koło."
        }
      }
    ]
  },
  {
    "id": "T0120",
    "key": "world_inv:sort_watermill",
    "level": 23,
    "category": "ancient_mechanics",
    "mechanic": "UI_SORTER_BINS",
    "prompt": {
      "uk": "У яку скриньку покласти картку «Водяний млин»?",
      "en": "Which box does the card “The watermill” go in?",
      "pl": "Do którego pudełka włożyć kartę „Młyn wodny”?"
    },
    "item": {
      "id": "watermill",
      "emoji": "🌾",
      "label": {
        "uk": "Водяний млин",
        "en": "The watermill",
        "pl": "Młyn wodny"
      }
    },
    "bins": [
      {
        "id": "move",
        "emoji": "🚗",
        "label": {
          "uk": "Транспорт і подорожі",
          "en": "Transport and travel",
          "pl": "Transport i podróże"
        }
      },
      {
        "id": "talk",
        "emoji": "📞",
        "label": {
          "uk": "Зв’язок і знання",
          "en": "Communication and knowledge",
          "pl": "Łączność i wiedza"
        }
      },
      {
        "id": "see",
        "emoji": "🔬",
        "label": {
          "uk": "Наука й вимірювання",
          "en": "Science and measuring",
          "pl": "Nauka i pomiary"
        }
      },
      {
        "id": "home",
        "emoji": "🏠",
        "label": {
          "uk": "Дім і енергія",
          "en": "Home and energy",
          "pl": "Dom i energia"
        }
      }
    ],
    "correctBinId": "home",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, для чого цей винахід потрібен людям.",
          "en": "Think what people use this invention for.",
          "pl": "Pomyśl, do czego ludzie używają tego wynalazku."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Ця споруда працює завдяки силі річки.",
          "en": "This building works by the power of a river.",
          "pl": "Ta budowla działa dzięki sile rzeki."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": null,
        "text": {
          "uk": "Цей винахід — у скриньці «Дім і енергія».",
          "en": "This invention goes in the box “Home and energy”.",
          "pl": "Ten wynalazek trafia do pudełka „Dom i energia”."
        }
      }
    ]
  }
]
```

## Рівень 24 — Барометр
```json
[
  {
    "id": "T0121",
    "key": "world_inv:mystery_barometer",
    "level": 24,
    "category": "medicine_science_it",
    "mechanic": "UI_MYSTERY_CASE",
    "caseTheme": "lab",
    "prompt": {
      "uk": "Відкрий валізу винахідника: на який винахід указують ці три підказки?",
      "en": "Open the inventor’s case: which invention do these three clues point to?",
      "pl": "Otwórz walizkę wynalazcy: na jaki wynalazek wskazują te trzy poszlaki?"
    },
    "clues": [
      {
        "id": "clue_1",
        "emoji": "🧪",
        "label": {
          "uk": "Скляна трубка з ртуттю",
          "en": "A glass tube of mercury",
          "pl": "Szklana rurka z rtęcią"
        }
      },
      {
        "id": "clue_2",
        "emoji": "☁️",
        "label": {
          "uk": "Хмари, що наближаються",
          "en": "Clouds coming closer",
          "pl": "Nadciągające chmury"
        }
      },
      {
        "id": "clue_3",
        "emoji": "🏔️",
        "label": {
          "uk": "Вершина гори",
          "en": "A mountain top",
          "pl": "Szczyt góry"
        }
      }
    ],
    "options": [
      {
        "id": "sailboat",
        "emoji": "⛵",
        "label": {
          "uk": "Вітрильний човен",
          "en": "The sailing boat",
          "pl": "Łódź żaglowa"
        }
      },
      {
        "id": "sewing",
        "emoji": "🧵",
        "label": {
          "uk": "Швейна машинка",
          "en": "The sewing machine",
          "pl": "Maszyna do szycia"
        }
      },
      {
        "id": "submarine",
        "emoji": "🛥️",
        "label": {
          "uk": "Підводний човен",
          "en": "The submarine",
          "pl": "Łódź podwodna"
        }
      },
      {
        "id": "phonograph",
        "emoji": "📀",
        "label": {
          "uk": "Фонограф",
          "en": "The phonograph",
          "pl": "Fonograf"
        }
      },
      {
        "id": "watermill",
        "emoji": "🌾",
        "label": {
          "uk": "Водяний млин",
          "en": "The watermill",
          "pl": "Młyn wodny"
        }
      },
      {
        "id": "satellite",
        "emoji": "🛰️",
        "label": {
          "uk": "Штучний супутник Землі",
          "en": "The artificial satellite",
          "pl": "Sztuczny satelita Ziemi"
        }
      },
      {
        "id": "barometer",
        "emoji": "🌦️",
        "label": {
          "uk": "Барометр",
          "en": "The barometer",
          "pl": "Barometr"
        }
      },
      {
        "id": "vacuum",
        "emoji": "🧹",
        "label": {
          "uk": "Пилосос",
          "en": "The vacuum cleaner",
          "pl": "Odkurzacz"
        }
      },
      {
        "id": "cinema",
        "emoji": "🎬",
        "label": {
          "uk": "Кіно",
          "en": "Cinema",
          "pl": "Kino"
        }
      }
    ],
    "correctId": "barometer",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:clue_1",
        "text": {
          "uk": "Цей прилад вимірює тиск повітря.",
          "en": "This device measures air pressure.",
          "pl": "To urządzenie mierzy ciśnienie powietrza."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "pulse:clue_2,clue_3",
        "text": {
          "uk": "За ним можна передбачити, чи буде дощ.",
          "en": "With it you can tell whether rain is coming.",
          "pl": "Dzięki niemu można przewidzieć, czy będzie padać."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Барометр.",
          "en": "Four cards are left — The barometer is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Barometr."
        }
      }
    ]
  },
  {
    "id": "T0122",
    "key": "world_inv:what_barometer",
    "level": 24,
    "category": "medicine_science_it",
    "mechanic": "UI_GRID_CHOICE",
    "prompt": {
      "uk": "Який винахід пов’язаний із цим: Еванджеліста Торрічеллі?",
      "en": "Which invention goes with this: Evangelista Torricelli?",
      "pl": "Który wynalazek wiąże się z tym: Evangelista Torricelli?"
    },
    "options": [
      {
        "id": "watermill",
        "emoji": "🌾",
        "label": {
          "uk": "Водяний млин",
          "en": "The watermill",
          "pl": "Młyn wodny"
        }
      },
      {
        "id": "barometer",
        "emoji": "🌦️",
        "label": {
          "uk": "Барометр",
          "en": "The barometer",
          "pl": "Barometr"
        }
      },
      {
        "id": "submarine",
        "emoji": "🛥️",
        "label": {
          "uk": "Підводний човен",
          "en": "The submarine",
          "pl": "Łódź podwodna"
        }
      },
      {
        "id": "vacuum",
        "emoji": "🧹",
        "label": {
          "uk": "Пилосос",
          "en": "The vacuum cleaner",
          "pl": "Odkurzacz"
        }
      },
      {
        "id": "sailboat",
        "emoji": "⛵",
        "label": {
          "uk": "Вітрильний човен",
          "en": "The sailing boat",
          "pl": "Łódź żaglowa"
        }
      },
      {
        "id": "satellite",
        "emoji": "🛰️",
        "label": {
          "uk": "Штучний супутник Землі",
          "en": "The artificial satellite",
          "pl": "Sztuczny satelita Ziemi"
        }
      },
      {
        "id": "cinema",
        "emoji": "🎬",
        "label": {
          "uk": "Кіно",
          "en": "Cinema",
          "pl": "Kino"
        }
      },
      {
        "id": "phonograph",
        "emoji": "📀",
        "label": {
          "uk": "Фонограф",
          "en": "The phonograph",
          "pl": "Fonograf"
        }
      },
      {
        "id": "sewing",
        "emoji": "🧵",
        "label": {
          "uk": "Швейна машинка",
          "en": "The sewing machine",
          "pl": "Maszyna do szycia"
        }
      }
    ],
    "correctId": "barometer",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Цей прилад вимірює тиск повітря.",
          "en": "This device measures air pressure.",
          "pl": "To urządzenie mierzy ciśnienie powietrza."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "За ним можна передбачити, чи буде дощ.",
          "en": "With it you can tell whether rain is coming.",
          "pl": "Dzięki niemu można przewidzieć, czy będzie padać."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Барометр.",
          "en": "Four cards are left — The barometer is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Barometr."
        }
      }
    ]
  },
  {
    "id": "T0123",
    "key": "world_inv:match_barometer_fridge_sewing",
    "level": 24,
    "category": "medicine_science_it",
    "mechanic": "UI_DRAG_MATCH",
    "prompt": {
      "uk": "З’єднай кожен винахід із тим, хто чи де його придумав",
      "en": "Match each invention with who or where it was thought up",
      "pl": "Połącz każdy wynalazek z tym, kto lub gdzie go wymyślił"
    },
    "items": [
      {
        "id": "barometer",
        "emoji": "🌦️",
        "label": {
          "uk": "Барометр",
          "en": "The barometer",
          "pl": "Barometr"
        }
      },
      {
        "id": "sewing",
        "emoji": "🧵",
        "label": {
          "uk": "Швейна машинка",
          "en": "The sewing machine",
          "pl": "Maszyna do szycia"
        }
      },
      {
        "id": "fridge",
        "emoji": "🧊",
        "label": {
          "uk": "Холодильна машина",
          "en": "The refrigerating machine",
          "pl": "Maszyna chłodnicza"
        }
      }
    ],
    "slots": [
      {
        "id": "slot_sewing",
        "emoji": "🪡",
        "label": {
          "uk": "Еліас Гоу",
          "en": "Elias Howe",
          "pl": "Elias Howe"
        }
      },
      {
        "id": "slot_fridge",
        "emoji": "🧊",
        "label": {
          "uk": "Джейкоб Перкінс",
          "en": "Jacob Perkins",
          "pl": "Jacob Perkins"
        }
      },
      {
        "id": "slot_barometer",
        "emoji": "🧪",
        "label": {
          "uk": "Еванджеліста Торрічеллі",
          "en": "Evangelista Torricelli",
          "pl": "Evangelista Torricelli"
        }
      }
    ],
    "pairs": {
      "barometer": "slot_barometer",
      "sewing": "slot_sewing",
      "fridge": "slot_fridge"
    },
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Згадай, хто придумав кожну річ і в якій країні.",
          "en": "Think who thought up each thing and in which country.",
          "pl": "Pomyśl, kto wymyślił każdą rzecz i w jakim kraju."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей прилад вимірює тиск повітря.",
          "en": "This device measures air pressure.",
          "pl": "To urządzenie mierzy ciśnienie powietrza."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:barometer,slot_barometer",
        "text": {
          "uk": "Перша пара світиться: Барометр — Еванджеліста Торрічеллі.",
          "en": "The first pair is glowing: The barometer — Evangelista Torricelli.",
          "pl": "Pierwsza para świeci: Barometr — Evangelista Torricelli."
        }
      }
    ]
  },
  {
    "id": "T0124",
    "key": "world_inv:chrono_mech_clock_barometer_camera",
    "level": 24,
    "category": "ancient_mechanics",
    "mechanic": "UI_CHRONO_SEQUENCE",
    "prompt": {
      "uk": "Розстав винаходи на часовій лінії: від найдавнішого до найновішого",
      "en": "Place the inventions on the timeline from the earliest to the latest",
      "pl": "Ułóż wynalazki na osi czasu: od najdawniejszego do najnowszego"
    },
    "timelineTheme": "history_portal",
    "ends": {
      "uk": [
        "Найдавніше",
        "Найновіше"
      ],
      "en": [
        "Earliest",
        "Latest"
      ],
      "pl": [
        "Najdawniej",
        "Najnowsze"
      ]
    },
    "cards": [
      {
        "id": "mech_clock",
        "emoji": "🕰️",
        "label": {
          "uk": "Механічний годинник",
          "en": "The mechanical clock",
          "pl": "Zegar mechaniczny"
        }
      },
      {
        "id": "barometer",
        "emoji": "🌦️",
        "label": {
          "uk": "Барометр",
          "en": "The barometer",
          "pl": "Barometr"
        }
      },
      {
        "id": "camera",
        "emoji": "📷",
        "label": {
          "uk": "Фотографія",
          "en": "Photography",
          "pl": "Fotografia"
        }
      }
    ],
    "initial": [
      "barometer",
      "camera",
      "mech_clock"
    ],
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, що з’явилося найдавніше, а що — найпізніше.",
          "en": "Think which came first and which came last.",
          "pl": "Pomyśl, co pojawiło się najdawniej, a co najpóźniej."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Роки винаходу: Барометр — 1643, Фотографія — бл. 1826, Механічний годинник — бл. 1300.",
          "en": "Years of invention: The barometer — 1643, Photography — c. 1826, The mechanical clock — c. 1300.",
          "pl": "Lata wynalezienia: Barometr — 1643, Fotografia — ok. 1826, Zegar mechaniczny — ok. 1300."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:slot_1,mech_clock",
        "text": {
          "uk": "Перша картка на осі — Механічний годинник.",
          "en": "The first card on the timeline is The mechanical clock.",
          "pl": "Pierwsza karta na osi to Zegar mechaniczny."
        }
      }
    ]
  },
  {
    "id": "T0125",
    "key": "world_inv:sort_barometer",
    "level": 24,
    "category": "medicine_science_it",
    "mechanic": "UI_SORTER_BINS",
    "prompt": {
      "uk": "У яку скриньку покласти картку «Барометр»?",
      "en": "Which box does the card “The barometer” go in?",
      "pl": "Do którego pudełka włożyć kartę „Barometr”?"
    },
    "item": {
      "id": "barometer",
      "emoji": "🌦️",
      "label": {
        "uk": "Барометр",
        "en": "The barometer",
        "pl": "Barometr"
      }
    },
    "bins": [
      {
        "id": "move",
        "emoji": "🚗",
        "label": {
          "uk": "Транспорт і подорожі",
          "en": "Transport and travel",
          "pl": "Transport i podróże"
        }
      },
      {
        "id": "talk",
        "emoji": "📞",
        "label": {
          "uk": "Зв’язок і знання",
          "en": "Communication and knowledge",
          "pl": "Łączność i wiedza"
        }
      },
      {
        "id": "see",
        "emoji": "🔬",
        "label": {
          "uk": "Наука й вимірювання",
          "en": "Science and measuring",
          "pl": "Nauka i pomiary"
        }
      },
      {
        "id": "home",
        "emoji": "🏠",
        "label": {
          "uk": "Дім і енергія",
          "en": "Home and energy",
          "pl": "Dom i energia"
        }
      }
    ],
    "correctBinId": "see",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, для чого цей винахід потрібен людям.",
          "en": "Think what people use this invention for.",
          "pl": "Pomyśl, do czego ludzie używają tego wynalazku."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей прилад вимірює тиск повітря.",
          "en": "This device measures air pressure.",
          "pl": "To urządzenie mierzy ciśnienie powietrza."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": null,
        "text": {
          "uk": "Цей винахід — у скриньці «Наука й вимірювання».",
          "en": "This invention goes in the box “Science and measuring”.",
          "pl": "Ten wynalazek trafia do pudełka „Nauka i pomiary”."
        }
      }
    ]
  }
]
```

## Рівень 25 — Парова машина
```json
[
  {
    "id": "T0126",
    "key": "world_inv:mystery_steam_engine",
    "level": 25,
    "category": "ancient_mechanics",
    "mechanic": "UI_MYSTERY_CASE",
    "caseTheme": "lab",
    "prompt": {
      "uk": "Відкрий валізу винахідника: на який винахід указують ці три підказки?",
      "en": "Open the inventor’s case: which invention do these three clues point to?",
      "pl": "Otwórz walizkę wynalazcy: na jaki wynalazek wskazują te trzy poszlaki?"
    },
    "clues": [
      {
        "id": "clue_1",
        "emoji": "🫖",
        "label": {
          "uk": "Пара з чайника",
          "en": "Steam from a kettle",
          "pl": "Para z czajnika"
        }
      },
      {
        "id": "clue_2",
        "emoji": "⚙️",
        "label": {
          "uk": "Колесо, яке крутить пара",
          "en": "A wheel turned by steam",
          "pl": "Koło obracane parą"
        }
      },
      {
        "id": "clue_3",
        "emoji": "🏭",
        "label": {
          "uk": "Фабрика з високим димарем",
          "en": "A factory with a tall chimney",
          "pl": "Fabryka z wysokim kominem"
        }
      }
    ],
    "options": [
      {
        "id": "sailboat",
        "emoji": "⛵",
        "label": {
          "uk": "Вітрильний човен",
          "en": "The sailing boat",
          "pl": "Łódź żaglowa"
        }
      },
      {
        "id": "cinema",
        "emoji": "🎬",
        "label": {
          "uk": "Кіно",
          "en": "Cinema",
          "pl": "Kino"
        }
      },
      {
        "id": "vacuum",
        "emoji": "🧹",
        "label": {
          "uk": "Пилосос",
          "en": "The vacuum cleaner",
          "pl": "Odkurzacz"
        }
      },
      {
        "id": "watermill",
        "emoji": "🌾",
        "label": {
          "uk": "Водяний млин",
          "en": "The watermill",
          "pl": "Młyn wodny"
        }
      },
      {
        "id": "satellite",
        "emoji": "🛰️",
        "label": {
          "uk": "Штучний супутник Землі",
          "en": "The artificial satellite",
          "pl": "Sztuczny satelita Ziemi"
        }
      },
      {
        "id": "steam_engine",
        "emoji": "⚙️",
        "label": {
          "uk": "Парова машина",
          "en": "The steam engine",
          "pl": "Maszyna parowa"
        }
      },
      {
        "id": "barometer",
        "emoji": "🌦️",
        "label": {
          "uk": "Барометр",
          "en": "The barometer",
          "pl": "Barometr"
        }
      },
      {
        "id": "phonograph",
        "emoji": "📀",
        "label": {
          "uk": "Фонограф",
          "en": "The phonograph",
          "pl": "Fonograf"
        }
      },
      {
        "id": "submarine",
        "emoji": "🛥️",
        "label": {
          "uk": "Підводний човен",
          "en": "The submarine",
          "pl": "Łódź podwodna"
        }
      }
    ],
    "correctId": "steam_engine",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:clue_1",
        "text": {
          "uk": "Ця машина працює завдяки силі гарячої пари.",
          "en": "This machine works by the power of hot steam.",
          "pl": "Ta maszyna działa dzięki sile gorącej pary."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "pulse:clue_2,clue_3",
        "text": {
          "uk": "Шотландець Джеймс Ватт зробив її сильнішою й ощадливішою.",
          "en": "The Scot James Watt made it stronger and use less fuel.",
          "pl": "Szkot James Watt uczynił ją mocniejszą i oszczędniejszą."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Парова машина.",
          "en": "Four cards are left — The steam engine is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Maszyna parowa."
        }
      }
    ]
  },
  {
    "id": "T0127",
    "key": "world_inv:what_steam_engine",
    "level": 25,
    "category": "ancient_mechanics",
    "mechanic": "UI_GRID_CHOICE",
    "prompt": {
      "uk": "Який винахід пов’язаний із цим: Джеймс Ватт удосконалив її?",
      "en": "Which invention goes with this: James Watt, who improved it?",
      "pl": "Który wynalazek wiąże się z tym: James Watt, który ją ulepszył?"
    },
    "options": [
      {
        "id": "vacuum",
        "emoji": "🧹",
        "label": {
          "uk": "Пилосос",
          "en": "The vacuum cleaner",
          "pl": "Odkurzacz"
        }
      },
      {
        "id": "phonograph",
        "emoji": "📀",
        "label": {
          "uk": "Фонограф",
          "en": "The phonograph",
          "pl": "Fonograf"
        }
      },
      {
        "id": "barometer",
        "emoji": "🌦️",
        "label": {
          "uk": "Барометр",
          "en": "The barometer",
          "pl": "Barometr"
        }
      },
      {
        "id": "satellite",
        "emoji": "🛰️",
        "label": {
          "uk": "Штучний супутник Землі",
          "en": "The artificial satellite",
          "pl": "Sztuczny satelita Ziemi"
        }
      },
      {
        "id": "watermill",
        "emoji": "🌾",
        "label": {
          "uk": "Водяний млин",
          "en": "The watermill",
          "pl": "Młyn wodny"
        }
      },
      {
        "id": "steam_engine",
        "emoji": "⚙️",
        "label": {
          "uk": "Парова машина",
          "en": "The steam engine",
          "pl": "Maszyna parowa"
        }
      },
      {
        "id": "submarine",
        "emoji": "🛥️",
        "label": {
          "uk": "Підводний човен",
          "en": "The submarine",
          "pl": "Łódź podwodna"
        }
      },
      {
        "id": "sailboat",
        "emoji": "⛵",
        "label": {
          "uk": "Вітрильний човен",
          "en": "The sailing boat",
          "pl": "Łódź żaglowa"
        }
      },
      {
        "id": "cinema",
        "emoji": "🎬",
        "label": {
          "uk": "Кіно",
          "en": "Cinema",
          "pl": "Kino"
        }
      }
    ],
    "correctId": "steam_engine",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Ця машина працює завдяки силі гарячої пари.",
          "en": "This machine works by the power of hot steam.",
          "pl": "Ta maszyna działa dzięki sile gorącej pary."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Шотландець Джеймс Ватт зробив її сильнішою й ощадливішою.",
          "en": "The Scot James Watt made it stronger and use less fuel.",
          "pl": "Szkot James Watt uczynił ją mocniejszą i oszczędniejszą."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Парова машина.",
          "en": "Four cards are left — The steam engine is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Maszyna parowa."
        }
      }
    ]
  },
  {
    "id": "T0128",
    "key": "world_inv:match_microscope_satellite_steam_engine",
    "level": 25,
    "category": "ancient_mechanics",
    "mechanic": "UI_DRAG_MATCH",
    "prompt": {
      "uk": "З’єднай кожен винахід із тим, хто чи де його придумав",
      "en": "Match each invention with who or where it was thought up",
      "pl": "Połącz każdy wynalazek z tym, kto lub gdzie go wymyślił"
    },
    "items": [
      {
        "id": "steam_engine",
        "emoji": "⚙️",
        "label": {
          "uk": "Парова машина",
          "en": "The steam engine",
          "pl": "Maszyna parowa"
        }
      },
      {
        "id": "satellite",
        "emoji": "🛰️",
        "label": {
          "uk": "Штучний супутник Землі",
          "en": "The artificial satellite",
          "pl": "Sztuczny satelita Ziemi"
        }
      },
      {
        "id": "microscope",
        "emoji": "🔬",
        "label": {
          "uk": "Мікроскоп",
          "en": "The microscope",
          "pl": "Mikroskop"
        }
      }
    ],
    "slots": [
      {
        "id": "slot_steam_engine",
        "emoji": "🫖",
        "label": {
          "uk": "Джеймс Ватт удосконалив її",
          "en": "James Watt, who improved it",
          "pl": "James Watt, który ją ulepszył"
        }
      },
      {
        "id": "slot_satellite",
        "emoji": "⚪",
        "label": {
          "uk": "супутник «Спутник-1»",
          "en": "the satellite Sputnik 1",
          "pl": "satelita Sputnik 1"
        }
      },
      {
        "id": "slot_microscope",
        "emoji": "🔍",
        "label": {
          "uk": "майстри окулярів із Нідерландів",
          "en": "spectacle makers in the Netherlands",
          "pl": "holenderscy wytwórcy okularów"
        }
      }
    ],
    "pairs": {
      "steam_engine": "slot_steam_engine",
      "satellite": "slot_satellite",
      "microscope": "slot_microscope"
    },
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Згадай, хто придумав кожну річ і в якій країні.",
          "en": "Think who thought up each thing and in which country.",
          "pl": "Pomyśl, kto wymyślił każdą rzecz i w jakim kraju."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Ця машина працює завдяки силі гарячої пари.",
          "en": "This machine works by the power of hot steam.",
          "pl": "Ta maszyna działa dzięki sile gorącej pary."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:steam_engine,slot_steam_engine",
        "text": {
          "uk": "Перша пара світиться: Парова машина — Джеймс Ватт удосконалив її.",
          "en": "The first pair is glowing: The steam engine — James Watt, who improved it.",
          "pl": "Pierwsza para świeci: Maszyna parowa — James Watt, który ją ulepszył."
        }
      }
    ]
  },
  {
    "id": "T0129",
    "key": "world_inv:chrono_compass_barometer_steam_engine",
    "level": 25,
    "category": "ancient_mechanics",
    "mechanic": "UI_CHRONO_SEQUENCE",
    "prompt": {
      "uk": "Розстав винаходи на часовій лінії: від найдавнішого до найновішого",
      "en": "Place the inventions on the timeline from the earliest to the latest",
      "pl": "Ułóż wynalazki na osi czasu: od najdawniejszego do najnowszego"
    },
    "timelineTheme": "history_portal",
    "ends": {
      "uk": [
        "Найдавніше",
        "Найновіше"
      ],
      "en": [
        "Earliest",
        "Latest"
      ],
      "pl": [
        "Najdawniej",
        "Najnowsze"
      ]
    },
    "cards": [
      {
        "id": "compass",
        "emoji": "🧭",
        "label": {
          "uk": "Компас",
          "en": "The compass",
          "pl": "Kompas"
        }
      },
      {
        "id": "barometer",
        "emoji": "🌦️",
        "label": {
          "uk": "Барометр",
          "en": "The barometer",
          "pl": "Barometr"
        }
      },
      {
        "id": "steam_engine",
        "emoji": "⚙️",
        "label": {
          "uk": "Парова машина",
          "en": "The steam engine",
          "pl": "Maszyna parowa"
        }
      }
    ],
    "initial": [
      "compass",
      "steam_engine",
      "barometer"
    ],
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, що з’явилося найдавніше, а що — найпізніше.",
          "en": "Think which came first and which came last.",
          "pl": "Pomyśl, co pojawiło się najdawniej, a co najpóźniej."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Роки винаходу: Компас — бл. 1100, Парова машина — 1769, Барометр — 1643.",
          "en": "Years of invention: The compass — c. 1100, The steam engine — 1769, The barometer — 1643.",
          "pl": "Lata wynalezienia: Kompas — ok. 1100, Maszyna parowa — 1769, Barometr — 1643."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:slot_1,compass",
        "text": {
          "uk": "Перша картка на осі — Компас.",
          "en": "The first card on the timeline is The compass.",
          "pl": "Pierwsza karta na osi to Kompas."
        }
      }
    ]
  },
  {
    "id": "T0130",
    "key": "world_inv:sort_steam_engine",
    "level": 25,
    "category": "ancient_mechanics",
    "mechanic": "UI_SORTER_BINS",
    "prompt": {
      "uk": "У яку скриньку покласти картку «Парова машина»?",
      "en": "Which box does the card “The steam engine” go in?",
      "pl": "Do którego pudełka włożyć kartę „Maszyna parowa”?"
    },
    "item": {
      "id": "steam_engine",
      "emoji": "⚙️",
      "label": {
        "uk": "Парова машина",
        "en": "The steam engine",
        "pl": "Maszyna parowa"
      }
    },
    "bins": [
      {
        "id": "move",
        "emoji": "🚗",
        "label": {
          "uk": "Транспорт і подорожі",
          "en": "Transport and travel",
          "pl": "Transport i podróże"
        }
      },
      {
        "id": "talk",
        "emoji": "📞",
        "label": {
          "uk": "Зв’язок і знання",
          "en": "Communication and knowledge",
          "pl": "Łączność i wiedza"
        }
      },
      {
        "id": "see",
        "emoji": "🔬",
        "label": {
          "uk": "Наука й вимірювання",
          "en": "Science and measuring",
          "pl": "Nauka i pomiary"
        }
      },
      {
        "id": "home",
        "emoji": "🏠",
        "label": {
          "uk": "Дім і енергія",
          "en": "Home and energy",
          "pl": "Dom i energia"
        }
      }
    ],
    "correctBinId": "home",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, для чого цей винахід потрібен людям.",
          "en": "Think what people use this invention for.",
          "pl": "Pomyśl, do czego ludzie używają tego wynalazku."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Ця машина працює завдяки силі гарячої пари.",
          "en": "This machine works by the power of hot steam.",
          "pl": "Ta maszyna działa dzięki sile gorącej pary."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": null,
        "text": {
          "uk": "Цей винахід — у скриньці «Дім і енергія».",
          "en": "This invention goes in the box “Home and energy”.",
          "pl": "Ten wynalazek trafia do pudełka „Dom i energia”."
        }
      }
    ]
  }
]
```

## Рівень 26 — Батарейка
```json
[
  {
    "id": "T0131",
    "key": "world_inv:mystery_battery",
    "level": 26,
    "category": "ancient_mechanics",
    "mechanic": "UI_MYSTERY_CASE",
    "caseTheme": "lab",
    "prompt": {
      "uk": "Відкрий валізу винахідника: на який винахід указують ці три підказки?",
      "en": "Open the inventor’s case: which invention do these three clues point to?",
      "pl": "Otwórz walizkę wynalazcy: na jaki wynalazek wskazują te trzy poszlaki?"
    },
    "clues": [
      {
        "id": "clue_1",
        "emoji": "🪙",
        "label": {
          "uk": "Стовпчик металевих кружечків",
          "en": "A stack of metal discs",
          "pl": "Stos metalowych krążków"
        }
      },
      {
        "id": "clue_2",
        "emoji": "🧂",
        "label": {
          "uk": "Тканина, змочена солоною водою",
          "en": "Cloth soaked in salty water",
          "pl": "Tkanina nasączona słoną wodą"
        }
      },
      {
        "id": "clue_3",
        "emoji": "⚡",
        "label": {
          "uk": "Струм без блискавки",
          "en": "Current made without lightning",
          "pl": "Prąd bez błyskawicy"
        }
      }
    ],
    "options": [
      {
        "id": "battery",
        "emoji": "🔋",
        "label": {
          "uk": "Батарейка",
          "en": "The battery",
          "pl": "Bateria"
        }
      },
      {
        "id": "phonograph",
        "emoji": "📀",
        "label": {
          "uk": "Фонограф",
          "en": "The phonograph",
          "pl": "Fonograf"
        }
      },
      {
        "id": "cinema",
        "emoji": "🎬",
        "label": {
          "uk": "Кіно",
          "en": "Cinema",
          "pl": "Kino"
        }
      },
      {
        "id": "satellite",
        "emoji": "🛰️",
        "label": {
          "uk": "Штучний супутник Землі",
          "en": "The artificial satellite",
          "pl": "Sztuczny satelita Ziemi"
        }
      },
      {
        "id": "barometer",
        "emoji": "🌦️",
        "label": {
          "uk": "Барометр",
          "en": "The barometer",
          "pl": "Barometr"
        }
      },
      {
        "id": "watermill",
        "emoji": "🌾",
        "label": {
          "uk": "Водяний млин",
          "en": "The watermill",
          "pl": "Młyn wodny"
        }
      },
      {
        "id": "sailboat",
        "emoji": "⛵",
        "label": {
          "uk": "Вітрильний човен",
          "en": "The sailing boat",
          "pl": "Łódź żaglowa"
        }
      },
      {
        "id": "submarine",
        "emoji": "🛥️",
        "label": {
          "uk": "Підводний човен",
          "en": "The submarine",
          "pl": "Łódź podwodna"
        }
      },
      {
        "id": "steam_engine",
        "emoji": "⚙️",
        "label": {
          "uk": "Парова машина",
          "en": "The steam engine",
          "pl": "Maszyna parowa"
        }
      }
    ],
    "correctId": "battery",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:clue_1",
        "text": {
          "uk": "Цей винахід зберігає електрику, щоб узяти її з собою.",
          "en": "This invention stores electricity so you can carry it.",
          "pl": "Ten wynalazek przechowuje prąd, żeby można go nosić ze sobą."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "pulse:clue_2,clue_3",
        "text": {
          "uk": "Перша була стовпчиком з кружечків цинку й міді.",
          "en": "The first was a stack of zinc and copper discs.",
          "pl": "Pierwsza była stosem krążków z cynku i miedzi."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Батарейка.",
          "en": "Four cards are left — The battery is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Bateria."
        }
      }
    ]
  },
  {
    "id": "T0132",
    "key": "world_inv:what_battery",
    "level": 26,
    "category": "ancient_mechanics",
    "mechanic": "UI_GRID_CHOICE",
    "prompt": {
      "uk": "Який винахід пов’язаний із цим: Алессандро Вольта?",
      "en": "Which invention goes with this: Alessandro Volta?",
      "pl": "Który wynalazek wiąże się z tym: Alessandro Volta?"
    },
    "options": [
      {
        "id": "battery",
        "emoji": "🔋",
        "label": {
          "uk": "Батарейка",
          "en": "The battery",
          "pl": "Bateria"
        }
      },
      {
        "id": "steam_engine",
        "emoji": "⚙️",
        "label": {
          "uk": "Парова машина",
          "en": "The steam engine",
          "pl": "Maszyna parowa"
        }
      },
      {
        "id": "cinema",
        "emoji": "🎬",
        "label": {
          "uk": "Кіно",
          "en": "Cinema",
          "pl": "Kino"
        }
      },
      {
        "id": "barometer",
        "emoji": "🌦️",
        "label": {
          "uk": "Барометр",
          "en": "The barometer",
          "pl": "Barometr"
        }
      },
      {
        "id": "watermill",
        "emoji": "🌾",
        "label": {
          "uk": "Водяний млин",
          "en": "The watermill",
          "pl": "Młyn wodny"
        }
      },
      {
        "id": "satellite",
        "emoji": "🛰️",
        "label": {
          "uk": "Штучний супутник Землі",
          "en": "The artificial satellite",
          "pl": "Sztuczny satelita Ziemi"
        }
      },
      {
        "id": "sailboat",
        "emoji": "⛵",
        "label": {
          "uk": "Вітрильний човен",
          "en": "The sailing boat",
          "pl": "Łódź żaglowa"
        }
      },
      {
        "id": "submarine",
        "emoji": "🛥️",
        "label": {
          "uk": "Підводний човен",
          "en": "The submarine",
          "pl": "Łódź podwodna"
        }
      },
      {
        "id": "phonograph",
        "emoji": "📀",
        "label": {
          "uk": "Фонограф",
          "en": "The phonograph",
          "pl": "Fonograf"
        }
      }
    ],
    "correctId": "battery",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Цей винахід зберігає електрику, щоб узяти її з собою.",
          "en": "This invention stores electricity so you can carry it.",
          "pl": "Ten wynalazek przechowuje prąd, żeby można go nosić ze sobą."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Перша була стовпчиком з кружечків цинку й міді.",
          "en": "The first was a stack of zinc and copper discs.",
          "pl": "Pierwsza była stosem krążków z cynku i miedzi."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Батарейка.",
          "en": "Four cards are left — The battery is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Bateria."
        }
      }
    ]
  },
  {
    "id": "T0133",
    "key": "world_inv:match_barometer_battery_phonograph",
    "level": 26,
    "category": "ancient_mechanics",
    "mechanic": "UI_DRAG_MATCH",
    "prompt": {
      "uk": "З’єднай кожен винахід із тим, хто чи де його придумав",
      "en": "Match each invention with who or where it was thought up",
      "pl": "Połącz każdy wynalazek z tym, kto lub gdzie go wymyślił"
    },
    "items": [
      {
        "id": "battery",
        "emoji": "🔋",
        "label": {
          "uk": "Батарейка",
          "en": "The battery",
          "pl": "Bateria"
        }
      },
      {
        "id": "phonograph",
        "emoji": "📀",
        "label": {
          "uk": "Фонограф",
          "en": "The phonograph",
          "pl": "Fonograf"
        }
      },
      {
        "id": "barometer",
        "emoji": "🌦️",
        "label": {
          "uk": "Барометр",
          "en": "The barometer",
          "pl": "Barometr"
        }
      }
    ],
    "slots": [
      {
        "id": "slot_barometer",
        "emoji": "🧪",
        "label": {
          "uk": "Еванджеліста Торрічеллі",
          "en": "Evangelista Torricelli",
          "pl": "Evangelista Torricelli"
        }
      },
      {
        "id": "slot_battery",
        "emoji": "🪙",
        "label": {
          "uk": "Алессандро Вольта",
          "en": "Alessandro Volta",
          "pl": "Alessandro Volta"
        }
      },
      {
        "id": "slot_phonograph",
        "emoji": "🎺",
        "label": {
          "uk": "перший запис голосу, 1877",
          "en": "the first recording of a voice, 1877",
          "pl": "pierwsze nagranie głosu, 1877"
        }
      }
    ],
    "pairs": {
      "battery": "slot_battery",
      "phonograph": "slot_phonograph",
      "barometer": "slot_barometer"
    },
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Згадай, хто придумав кожну річ і в якій країні.",
          "en": "Think who thought up each thing and in which country.",
          "pl": "Pomyśl, kto wymyślił każdą rzecz i w jakim kraju."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей винахід зберігає електрику, щоб узяти її з собою.",
          "en": "This invention stores electricity so you can carry it.",
          "pl": "Ten wynalazek przechowuje prąd, żeby można go nosić ze sobą."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:battery,slot_battery",
        "text": {
          "uk": "Перша пара світиться: Батарейка — Алессандро Вольта.",
          "en": "The first pair is glowing: The battery — Alessandro Volta.",
          "pl": "Pierwsza para świeci: Bateria — Alessandro Volta."
        }
      }
    ]
  },
  {
    "id": "T0134",
    "key": "world_inv:chrono_thermometer_battery_phonograph",
    "level": 26,
    "category": "ancient_mechanics",
    "mechanic": "UI_CHRONO_SEQUENCE",
    "prompt": {
      "uk": "Розстав винаходи на часовій лінії: від найдавнішого до найновішого",
      "en": "Place the inventions on the timeline from the earliest to the latest",
      "pl": "Ułóż wynalazki na osi czasu: od najdawniejszego do najnowszego"
    },
    "timelineTheme": "history_portal",
    "ends": {
      "uk": [
        "Найдавніше",
        "Найновіше"
      ],
      "en": [
        "Earliest",
        "Latest"
      ],
      "pl": [
        "Najdawniej",
        "Najnowsze"
      ]
    },
    "cards": [
      {
        "id": "thermometer",
        "emoji": "🌡️",
        "label": {
          "uk": "Ртутний термометр",
          "en": "The mercury thermometer",
          "pl": "Termometr rtęciowy"
        }
      },
      {
        "id": "battery",
        "emoji": "🔋",
        "label": {
          "uk": "Батарейка",
          "en": "The battery",
          "pl": "Bateria"
        }
      },
      {
        "id": "phonograph",
        "emoji": "📀",
        "label": {
          "uk": "Фонограф",
          "en": "The phonograph",
          "pl": "Fonograf"
        }
      }
    ],
    "initial": [
      "phonograph",
      "battery",
      "thermometer"
    ],
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, що з’явилося найдавніше, а що — найпізніше.",
          "en": "Think which came first and which came last.",
          "pl": "Pomyśl, co pojawiło się najdawniej, a co najpóźniej."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Роки винаходу: Фонограф — 1877, Батарейка — 1800, Ртутний термометр — 1714.",
          "en": "Years of invention: The phonograph — 1877, The battery — 1800, The mercury thermometer — 1714.",
          "pl": "Lata wynalezienia: Fonograf — 1877, Bateria — 1800, Termometr rtęciowy — 1714."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:slot_1,thermometer",
        "text": {
          "uk": "Перша картка на осі — Ртутний термометр.",
          "en": "The first card on the timeline is The mercury thermometer.",
          "pl": "Pierwsza karta na osi to Termometr rtęciowy."
        }
      }
    ]
  },
  {
    "id": "T0135",
    "key": "world_inv:sort_battery",
    "level": 26,
    "category": "ancient_mechanics",
    "mechanic": "UI_SORTER_BINS",
    "prompt": {
      "uk": "У яку скриньку покласти картку «Батарейка»?",
      "en": "Which box does the card “The battery” go in?",
      "pl": "Do którego pudełka włożyć kartę „Bateria”?"
    },
    "item": {
      "id": "battery",
      "emoji": "🔋",
      "label": {
        "uk": "Батарейка",
        "en": "The battery",
        "pl": "Bateria"
      }
    },
    "bins": [
      {
        "id": "move",
        "emoji": "🚗",
        "label": {
          "uk": "Транспорт і подорожі",
          "en": "Transport and travel",
          "pl": "Transport i podróże"
        }
      },
      {
        "id": "talk",
        "emoji": "📞",
        "label": {
          "uk": "Зв’язок і знання",
          "en": "Communication and knowledge",
          "pl": "Łączność i wiedza"
        }
      },
      {
        "id": "see",
        "emoji": "🔬",
        "label": {
          "uk": "Наука й вимірювання",
          "en": "Science and measuring",
          "pl": "Nauka i pomiary"
        }
      },
      {
        "id": "home",
        "emoji": "🏠",
        "label": {
          "uk": "Дім і енергія",
          "en": "Home and energy",
          "pl": "Dom i energia"
        }
      }
    ],
    "correctBinId": "home",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, для чого цей винахід потрібен людям.",
          "en": "Think what people use this invention for.",
          "pl": "Pomyśl, do czego ludzie używają tego wynalazku."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей винахід зберігає електрику, щоб узяти її з собою.",
          "en": "This invention stores electricity so you can carry it.",
          "pl": "Ten wynalazek przechowuje prąd, żeby można go nosić ze sobą."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": null,
        "text": {
          "uk": "Цей винахід — у скриньці «Дім і енергія».",
          "en": "This invention goes in the box “Home and energy”.",
          "pl": "Ten wynalazek trafia do pudełka „Dom i energia”."
        }
      }
    ]
  }
]
```

## Рівень 27 — Телеграф
```json
[
  {
    "id": "T0136",
    "key": "world_inv:mystery_telegraph",
    "level": 27,
    "category": "communication_media",
    "mechanic": "UI_MYSTERY_CASE",
    "caseTheme": "suitcase",
    "prompt": {
      "uk": "Відкрий валізу винахідника: на який винахід указують ці три підказки?",
      "en": "Open the inventor’s case: which invention do these three clues point to?",
      "pl": "Otwórz walizkę wynalazcy: na jaki wynalazek wskazują te trzy poszlaki?"
    },
    "clues": [
      {
        "id": "clue_1",
        "emoji": "➖",
        "label": {
          "uk": "Крапки й тире",
          "en": "Dots and dashes",
          "pl": "Kropki i kreski"
        }
      },
      {
        "id": "clue_2",
        "emoji": "🔌",
        "label": {
          "uk": "Довгий провід між містами",
          "en": "A long wire between cities",
          "pl": "Długi przewód między miastami"
        }
      },
      {
        "id": "clue_3",
        "emoji": "📃",
        "label": {
          "uk": "Стрічка з повідомленням",
          "en": "A paper strip with a message",
          "pl": "Pasek papieru z wiadomością"
        }
      }
    ],
    "options": [
      {
        "id": "telegraph",
        "emoji": "📠",
        "label": {
          "uk": "Телеграф",
          "en": "The telegraph",
          "pl": "Telegraf"
        }
      },
      {
        "id": "cinema",
        "emoji": "🎬",
        "label": {
          "uk": "Кіно",
          "en": "Cinema",
          "pl": "Kino"
        }
      },
      {
        "id": "satellite",
        "emoji": "🛰️",
        "label": {
          "uk": "Штучний супутник Землі",
          "en": "The artificial satellite",
          "pl": "Sztuczny satelita Ziemi"
        }
      },
      {
        "id": "steam_engine",
        "emoji": "⚙️",
        "label": {
          "uk": "Парова машина",
          "en": "The steam engine",
          "pl": "Maszyna parowa"
        }
      },
      {
        "id": "watermill",
        "emoji": "🌾",
        "label": {
          "uk": "Водяний млин",
          "en": "The watermill",
          "pl": "Młyn wodny"
        }
      },
      {
        "id": "sailboat",
        "emoji": "⛵",
        "label": {
          "uk": "Вітрильний човен",
          "en": "The sailing boat",
          "pl": "Łódź żaglowa"
        }
      },
      {
        "id": "submarine",
        "emoji": "🛥️",
        "label": {
          "uk": "Підводний човен",
          "en": "The submarine",
          "pl": "Łódź podwodna"
        }
      },
      {
        "id": "barometer",
        "emoji": "🌦️",
        "label": {
          "uk": "Барометр",
          "en": "The barometer",
          "pl": "Barometr"
        }
      },
      {
        "id": "battery",
        "emoji": "🔋",
        "label": {
          "uk": "Батарейка",
          "en": "The battery",
          "pl": "Bateria"
        }
      }
    ],
    "correctId": "telegraph",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:clue_1",
        "text": {
          "uk": "Цей винахід передавав повідомлення проводами крапками й тире.",
          "en": "This invention sent messages along wires as dots and dashes.",
          "pl": "Ten wynalazek przesyłał wiadomości przewodami kropkami i kreskami."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "pulse:clue_2,clue_3",
        "text": {
          "uk": "Його азбуку з крапок і тире знають і сьогодні.",
          "en": "Its alphabet of dots and dashes is still known today.",
          "pl": "Jego alfabet z kropek i kresek zna się do dziś."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Телеграф.",
          "en": "Four cards are left — The telegraph is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Telegraf."
        }
      }
    ]
  },
  {
    "id": "T0137",
    "key": "world_inv:what_telegraph",
    "level": 27,
    "category": "communication_media",
    "mechanic": "UI_GRID_CHOICE",
    "prompt": {
      "uk": "Який винахід пов’язаний із цим: Семюел Морзе?",
      "en": "Which invention goes with this: Samuel Morse?",
      "pl": "Który wynalazek wiąże się z tym: Samuel Morse?"
    },
    "options": [
      {
        "id": "telegraph",
        "emoji": "📠",
        "label": {
          "uk": "Телеграф",
          "en": "The telegraph",
          "pl": "Telegraf"
        }
      },
      {
        "id": "satellite",
        "emoji": "🛰️",
        "label": {
          "uk": "Штучний супутник Землі",
          "en": "The artificial satellite",
          "pl": "Sztuczny satelita Ziemi"
        }
      },
      {
        "id": "submarine",
        "emoji": "🛥️",
        "label": {
          "uk": "Підводний човен",
          "en": "The submarine",
          "pl": "Łódź podwodna"
        }
      },
      {
        "id": "barometer",
        "emoji": "🌦️",
        "label": {
          "uk": "Барометр",
          "en": "The barometer",
          "pl": "Barometr"
        }
      },
      {
        "id": "sailboat",
        "emoji": "⛵",
        "label": {
          "uk": "Вітрильний човен",
          "en": "The sailing boat",
          "pl": "Łódź żaglowa"
        }
      },
      {
        "id": "watermill",
        "emoji": "🌾",
        "label": {
          "uk": "Водяний млин",
          "en": "The watermill",
          "pl": "Młyn wodny"
        }
      },
      {
        "id": "cinema",
        "emoji": "🎬",
        "label": {
          "uk": "Кіно",
          "en": "Cinema",
          "pl": "Kino"
        }
      },
      {
        "id": "steam_engine",
        "emoji": "⚙️",
        "label": {
          "uk": "Парова машина",
          "en": "The steam engine",
          "pl": "Maszyna parowa"
        }
      },
      {
        "id": "battery",
        "emoji": "🔋",
        "label": {
          "uk": "Батарейка",
          "en": "The battery",
          "pl": "Bateria"
        }
      }
    ],
    "correctId": "telegraph",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Цей винахід передавав повідомлення проводами крапками й тире.",
          "en": "This invention sent messages along wires as dots and dashes.",
          "pl": "Ten wynalazek przesyłał wiadomości przewodami kropkami i kreskami."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Його азбуку з крапок і тире знають і сьогодні.",
          "en": "Its alphabet of dots and dashes is still known today.",
          "pl": "Jego alfabet z kropek i kresek zna się do dziś."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Телеграф.",
          "en": "Four cards are left — The telegraph is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Telegraf."
        }
      }
    ]
  },
  {
    "id": "T0138",
    "key": "world_inv:match_compass_telegraph_xray",
    "level": 27,
    "category": "communication_media",
    "mechanic": "UI_DRAG_MATCH",
    "prompt": {
      "uk": "З’єднай кожен винахід із тим, хто чи де його придумав",
      "en": "Match each invention with who or where it was thought up",
      "pl": "Połącz każdy wynalazek z tym, kto lub gdzie go wymyślił"
    },
    "items": [
      {
        "id": "telegraph",
        "emoji": "📠",
        "label": {
          "uk": "Телеграф",
          "en": "The telegraph",
          "pl": "Telegraf"
        }
      },
      {
        "id": "xray",
        "emoji": "🩻",
        "label": {
          "uk": "Рентгенівський знімок",
          "en": "The X-ray",
          "pl": "Zdjęcie rentgenowskie"
        }
      },
      {
        "id": "compass",
        "emoji": "🧭",
        "label": {
          "uk": "Компас",
          "en": "The compass",
          "pl": "Kompas"
        }
      }
    ],
    "slots": [
      {
        "id": "slot_telegraph",
        "emoji": "➖",
        "label": {
          "uk": "Семюел Морзе",
          "en": "Samuel Morse",
          "pl": "Samuel Morse"
        }
      },
      {
        "id": "slot_compass",
        "emoji": "🧲",
        "label": {
          "uk": "Стародавній Китай",
          "en": "Ancient China",
          "pl": "starożytne Chiny"
        }
      },
      {
        "id": "slot_xray",
        "emoji": "🦴",
        "label": {
          "uk": "Вільгельм Рентген",
          "en": "Wilhelm Röntgen",
          "pl": "Wilhelm Röntgen"
        }
      }
    ],
    "pairs": {
      "telegraph": "slot_telegraph",
      "xray": "slot_xray",
      "compass": "slot_compass"
    },
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Згадай, хто придумав кожну річ і в якій країні.",
          "en": "Think who thought up each thing and in which country.",
          "pl": "Pomyśl, kto wymyślił każdą rzecz i w jakim kraju."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей винахід передавав повідомлення проводами крапками й тире.",
          "en": "This invention sent messages along wires as dots and dashes.",
          "pl": "Ten wynalazek przesyłał wiadomości przewodami kropkami i kreskami."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:telegraph,slot_telegraph",
        "text": {
          "uk": "Перша пара світиться: Телеграф — Семюел Морзе.",
          "en": "The first pair is glowing: The telegraph — Samuel Morse.",
          "pl": "Pierwsza para świeci: Telegraf — Samuel Morse."
        }
      }
    ]
  },
  {
    "id": "T0139",
    "key": "world_inv:chrono_mech_clock_steam_engine_telegraph",
    "level": 27,
    "category": "ancient_mechanics",
    "mechanic": "UI_CHRONO_SEQUENCE",
    "prompt": {
      "uk": "Розстав винаходи на часовій лінії: від найдавнішого до найновішого",
      "en": "Place the inventions on the timeline from the earliest to the latest",
      "pl": "Ułóż wynalazki na osi czasu: od najdawniejszego do najnowszego"
    },
    "timelineTheme": "history_portal",
    "ends": {
      "uk": [
        "Найдавніше",
        "Найновіше"
      ],
      "en": [
        "Earliest",
        "Latest"
      ],
      "pl": [
        "Najdawniej",
        "Najnowsze"
      ]
    },
    "cards": [
      {
        "id": "mech_clock",
        "emoji": "🕰️",
        "label": {
          "uk": "Механічний годинник",
          "en": "The mechanical clock",
          "pl": "Zegar mechaniczny"
        }
      },
      {
        "id": "steam_engine",
        "emoji": "⚙️",
        "label": {
          "uk": "Парова машина",
          "en": "The steam engine",
          "pl": "Maszyna parowa"
        }
      },
      {
        "id": "telegraph",
        "emoji": "📠",
        "label": {
          "uk": "Телеграф",
          "en": "The telegraph",
          "pl": "Telegraf"
        }
      }
    ],
    "initial": [
      "telegraph",
      "steam_engine",
      "mech_clock"
    ],
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, що з’явилося найдавніше, а що — найпізніше.",
          "en": "Think which came first and which came last.",
          "pl": "Pomyśl, co pojawiło się najdawniej, a co najpóźniej."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Роки винаходу: Телеграф — 1837, Парова машина — 1769, Механічний годинник — бл. 1300.",
          "en": "Years of invention: The telegraph — 1837, The steam engine — 1769, The mechanical clock — c. 1300.",
          "pl": "Lata wynalezienia: Telegraf — 1837, Maszyna parowa — 1769, Zegar mechaniczny — ok. 1300."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:slot_1,mech_clock",
        "text": {
          "uk": "Перша картка на осі — Механічний годинник.",
          "en": "The first card on the timeline is The mechanical clock.",
          "pl": "Pierwsza karta na osi to Zegar mechaniczny."
        }
      }
    ]
  },
  {
    "id": "T0140",
    "key": "world_inv:sort_telegraph",
    "level": 27,
    "category": "communication_media",
    "mechanic": "UI_SORTER_BINS",
    "prompt": {
      "uk": "У яку скриньку покласти картку «Телеграф»?",
      "en": "Which box does the card “The telegraph” go in?",
      "pl": "Do którego pudełka włożyć kartę „Telegraf”?"
    },
    "item": {
      "id": "telegraph",
      "emoji": "📠",
      "label": {
        "uk": "Телеграф",
        "en": "The telegraph",
        "pl": "Telegraf"
      }
    },
    "bins": [
      {
        "id": "move",
        "emoji": "🚗",
        "label": {
          "uk": "Транспорт і подорожі",
          "en": "Transport and travel",
          "pl": "Transport i podróże"
        }
      },
      {
        "id": "talk",
        "emoji": "📞",
        "label": {
          "uk": "Зв’язок і знання",
          "en": "Communication and knowledge",
          "pl": "Łączność i wiedza"
        }
      },
      {
        "id": "see",
        "emoji": "🔬",
        "label": {
          "uk": "Наука й вимірювання",
          "en": "Science and measuring",
          "pl": "Nauka i pomiary"
        }
      },
      {
        "id": "home",
        "emoji": "🏠",
        "label": {
          "uk": "Дім і енергія",
          "en": "Home and energy",
          "pl": "Dom i energia"
        }
      }
    ],
    "correctBinId": "talk",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, для чого цей винахід потрібен людям.",
          "en": "Think what people use this invention for.",
          "pl": "Pomyśl, do czego ludzie używają tego wynalazku."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей винахід передавав повідомлення проводами крапками й тире.",
          "en": "This invention sent messages along wires as dots and dashes.",
          "pl": "Ten wynalazek przesyłał wiadomości przewodami kropkami i kreskami."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": null,
        "text": {
          "uk": "Цей винахід — у скриньці «Зв’язок і знання».",
          "en": "This invention goes in the box “Communication and knowledge”.",
          "pl": "Ten wynalazek trafia do pudełka „Łączność i wiedza”."
        }
      }
    ]
  }
]
```

## Рівень 28 — Метро
```json
[
  {
    "id": "T0141",
    "key": "world_inv:mystery_metro",
    "level": 28,
    "category": "energy_transport",
    "mechanic": "UI_MYSTERY_CASE",
    "caseTheme": "suitcase",
    "prompt": {
      "uk": "Відкрий валізу винахідника: на який винахід указують ці три підказки?",
      "en": "Open the inventor’s case: which invention do these three clues point to?",
      "pl": "Otwórz walizkę wynalazcy: na jaki wynalazek wskazują te trzy poszlaki?"
    },
    "clues": [
      {
        "id": "clue_1",
        "emoji": "🕳️",
        "label": {
          "uk": "Тунель під вулицями",
          "en": "A tunnel under the streets",
          "pl": "Tunel pod ulicami"
        }
      },
      {
        "id": "clue_2",
        "emoji": "🚂",
        "label": {
          "uk": "Перші вагони за паровозом",
          "en": "The first carriages behind a steam engine",
          "pl": "Pierwsze wagony za parowozem"
        }
      },
      {
        "id": "clue_3",
        "emoji": "🗺️",
        "label": {
          "uk": "Кольорова схема ліній",
          "en": "A colourful map of lines",
          "pl": "Kolorowy plan linii"
        }
      }
    ],
    "options": [
      {
        "id": "submarine",
        "emoji": "🛥️",
        "label": {
          "uk": "Підводний човен",
          "en": "The submarine",
          "pl": "Łódź podwodna"
        }
      },
      {
        "id": "satellite",
        "emoji": "🛰️",
        "label": {
          "uk": "Штучний супутник Землі",
          "en": "The artificial satellite",
          "pl": "Sztuczny satelita Ziemi"
        }
      },
      {
        "id": "steam_engine",
        "emoji": "⚙️",
        "label": {
          "uk": "Парова машина",
          "en": "The steam engine",
          "pl": "Maszyna parowa"
        }
      },
      {
        "id": "battery",
        "emoji": "🔋",
        "label": {
          "uk": "Батарейка",
          "en": "The battery",
          "pl": "Bateria"
        }
      },
      {
        "id": "barometer",
        "emoji": "🌦️",
        "label": {
          "uk": "Барометр",
          "en": "The barometer",
          "pl": "Barometr"
        }
      },
      {
        "id": "watermill",
        "emoji": "🌾",
        "label": {
          "uk": "Водяний млин",
          "en": "The watermill",
          "pl": "Młyn wodny"
        }
      },
      {
        "id": "metro",
        "emoji": "🚇",
        "label": {
          "uk": "Метро",
          "en": "The underground railway",
          "pl": "Metro"
        }
      },
      {
        "id": "sailboat",
        "emoji": "⛵",
        "label": {
          "uk": "Вітрильний човен",
          "en": "The sailing boat",
          "pl": "Łódź żaglowa"
        }
      },
      {
        "id": "telegraph",
        "emoji": "📠",
        "label": {
          "uk": "Телеграф",
          "en": "The telegraph",
          "pl": "Telegraf"
        }
      }
    ],
    "correctId": "metro",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:clue_1",
        "text": {
          "uk": "Ці потяги їздять під землею.",
          "en": "These trains run under the ground.",
          "pl": "Te pociągi jeżdżą pod ziemią."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "pulse:clue_2,clue_3",
        "text": {
          "uk": "Перша лінія відкрилася в Лондоні в 1863 році.",
          "en": "The first line opened in London in 1863.",
          "pl": "Pierwsza linia otwarta została w Londynie w 1863 roku."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Метро.",
          "en": "Four cards are left — The underground railway is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Metro."
        }
      }
    ]
  },
  {
    "id": "T0142",
    "key": "world_inv:what_metro",
    "level": 28,
    "category": "energy_transport",
    "mechanic": "UI_GRID_CHOICE",
    "prompt": {
      "uk": "Який винахід пов’язаний із цим: Лондон?",
      "en": "Which invention goes with this: London?",
      "pl": "Który wynalazek wiąże się z tym: Londyn?"
    },
    "options": [
      {
        "id": "sailboat",
        "emoji": "⛵",
        "label": {
          "uk": "Вітрильний човен",
          "en": "The sailing boat",
          "pl": "Łódź żaglowa"
        }
      },
      {
        "id": "barometer",
        "emoji": "🌦️",
        "label": {
          "uk": "Барометр",
          "en": "The barometer",
          "pl": "Barometr"
        }
      },
      {
        "id": "metro",
        "emoji": "🚇",
        "label": {
          "uk": "Метро",
          "en": "The underground railway",
          "pl": "Metro"
        }
      },
      {
        "id": "telegraph",
        "emoji": "📠",
        "label": {
          "uk": "Телеграф",
          "en": "The telegraph",
          "pl": "Telegraf"
        }
      },
      {
        "id": "submarine",
        "emoji": "🛥️",
        "label": {
          "uk": "Підводний човен",
          "en": "The submarine",
          "pl": "Łódź podwodna"
        }
      },
      {
        "id": "watermill",
        "emoji": "🌾",
        "label": {
          "uk": "Водяний млин",
          "en": "The watermill",
          "pl": "Młyn wodny"
        }
      },
      {
        "id": "satellite",
        "emoji": "🛰️",
        "label": {
          "uk": "Штучний супутник Землі",
          "en": "The artificial satellite",
          "pl": "Sztuczny satelita Ziemi"
        }
      },
      {
        "id": "battery",
        "emoji": "🔋",
        "label": {
          "uk": "Батарейка",
          "en": "The battery",
          "pl": "Bateria"
        }
      },
      {
        "id": "steam_engine",
        "emoji": "⚙️",
        "label": {
          "uk": "Парова машина",
          "en": "The steam engine",
          "pl": "Maszyna parowa"
        }
      }
    ],
    "correctId": "metro",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Ці потяги їздять під землею.",
          "en": "These trains run under the ground.",
          "pl": "Te pociągi jeżdżą pod ziemią."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Перша лінія відкрилася в Лондоні в 1863 році.",
          "en": "The first line opened in London in 1863.",
          "pl": "Pierwsza linia otwarta została w Londynie w 1863 roku."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Метро.",
          "en": "Four cards are left — The underground railway is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Metro."
        }
      }
    ]
  },
  {
    "id": "T0143",
    "key": "world_inv:match_metro_sailboat_telescope",
    "level": 28,
    "category": "energy_transport",
    "mechanic": "UI_DRAG_MATCH",
    "prompt": {
      "uk": "З’єднай кожен винахід із тим, хто чи де його придумав",
      "en": "Match each invention with who or where it was thought up",
      "pl": "Połącz każdy wynalazek z tym, kto lub gdzie go wymyślił"
    },
    "items": [
      {
        "id": "metro",
        "emoji": "🚇",
        "label": {
          "uk": "Метро",
          "en": "The underground railway",
          "pl": "Metro"
        }
      },
      {
        "id": "sailboat",
        "emoji": "⛵",
        "label": {
          "uk": "Вітрильний човен",
          "en": "The sailing boat",
          "pl": "Łódź żaglowa"
        }
      },
      {
        "id": "telescope",
        "emoji": "🔭",
        "label": {
          "uk": "Телескоп",
          "en": "The telescope",
          "pl": "Teleskop"
        }
      }
    ],
    "slots": [
      {
        "id": "slot_telescope",
        "emoji": "🔍",
        "label": {
          "uk": "Нідерланди, а потім Галілео Галілей",
          "en": "the Netherlands, and then Galileo Galilei",
          "pl": "Holandia, a potem Galileusz"
        }
      },
      {
        "id": "slot_metro",
        "emoji": "🕳️",
        "label": {
          "uk": "Лондон",
          "en": "London",
          "pl": "Londyn"
        }
      },
      {
        "id": "slot_sailboat",
        "emoji": "🌬️",
        "label": {
          "uk": "Стародавній Єгипет",
          "en": "Ancient Egypt",
          "pl": "starożytny Egipt"
        }
      }
    ],
    "pairs": {
      "metro": "slot_metro",
      "sailboat": "slot_sailboat",
      "telescope": "slot_telescope"
    },
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Згадай, хто придумав кожну річ і в якій країні.",
          "en": "Think who thought up each thing and in which country.",
          "pl": "Pomyśl, kto wymyślił każdą rzecz i w jakim kraju."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Ці потяги їздять під землею.",
          "en": "These trains run under the ground.",
          "pl": "Te pociągi jeżdżą pod ziemią."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:metro,slot_metro",
        "text": {
          "uk": "Перша пара світиться: Метро — Лондон.",
          "en": "The first pair is glowing: The underground railway — London.",
          "pl": "Pierwsza para świeci: Metro — Londyn."
        }
      }
    ]
  },
  {
    "id": "T0144",
    "key": "world_inv:chrono_compass_thermometer_metro",
    "level": 28,
    "category": "ancient_mechanics",
    "mechanic": "UI_CHRONO_SEQUENCE",
    "prompt": {
      "uk": "Розстав винаходи на часовій лінії: від найдавнішого до найновішого",
      "en": "Place the inventions on the timeline from the earliest to the latest",
      "pl": "Ułóż wynalazki na osi czasu: od najdawniejszego do najnowszego"
    },
    "timelineTheme": "history_portal",
    "ends": {
      "uk": [
        "Найдавніше",
        "Найновіше"
      ],
      "en": [
        "Earliest",
        "Latest"
      ],
      "pl": [
        "Najdawniej",
        "Najnowsze"
      ]
    },
    "cards": [
      {
        "id": "compass",
        "emoji": "🧭",
        "label": {
          "uk": "Компас",
          "en": "The compass",
          "pl": "Kompas"
        }
      },
      {
        "id": "thermometer",
        "emoji": "🌡️",
        "label": {
          "uk": "Ртутний термометр",
          "en": "The mercury thermometer",
          "pl": "Termometr rtęciowy"
        }
      },
      {
        "id": "metro",
        "emoji": "🚇",
        "label": {
          "uk": "Метро",
          "en": "The underground railway",
          "pl": "Metro"
        }
      }
    ],
    "initial": [
      "metro",
      "compass",
      "thermometer"
    ],
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, що з’явилося найдавніше, а що — найпізніше.",
          "en": "Think which came first and which came last.",
          "pl": "Pomyśl, co pojawiło się najdawniej, a co najpóźniej."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Роки винаходу: Метро — 1863, Компас — бл. 1100, Ртутний термометр — 1714.",
          "en": "Years of invention: The underground railway — 1863, The compass — c. 1100, The mercury thermometer — 1714.",
          "pl": "Lata wynalezienia: Metro — 1863, Kompas — ok. 1100, Termometr rtęciowy — 1714."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:slot_1,compass",
        "text": {
          "uk": "Перша картка на осі — Компас.",
          "en": "The first card on the timeline is The compass.",
          "pl": "Pierwsza karta na osi to Kompas."
        }
      }
    ]
  },
  {
    "id": "T0145",
    "key": "world_inv:sort_metro",
    "level": 28,
    "category": "energy_transport",
    "mechanic": "UI_SORTER_BINS",
    "prompt": {
      "uk": "У яку скриньку покласти картку «Метро»?",
      "en": "Which box does the card “The underground railway” go in?",
      "pl": "Do którego pudełka włożyć kartę „Metro”?"
    },
    "item": {
      "id": "metro",
      "emoji": "🚇",
      "label": {
        "uk": "Метро",
        "en": "The underground railway",
        "pl": "Metro"
      }
    },
    "bins": [
      {
        "id": "move",
        "emoji": "🚗",
        "label": {
          "uk": "Транспорт і подорожі",
          "en": "Transport and travel",
          "pl": "Transport i podróże"
        }
      },
      {
        "id": "talk",
        "emoji": "📞",
        "label": {
          "uk": "Зв’язок і знання",
          "en": "Communication and knowledge",
          "pl": "Łączność i wiedza"
        }
      },
      {
        "id": "see",
        "emoji": "🔬",
        "label": {
          "uk": "Наука й вимірювання",
          "en": "Science and measuring",
          "pl": "Nauka i pomiary"
        }
      },
      {
        "id": "home",
        "emoji": "🏠",
        "label": {
          "uk": "Дім і енергія",
          "en": "Home and energy",
          "pl": "Dom i energia"
        }
      }
    ],
    "correctBinId": "move",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, для чого цей винахід потрібен людям.",
          "en": "Think what people use this invention for.",
          "pl": "Pomyśl, do czego ludzie używają tego wynalazku."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Ці потяги їздять під землею.",
          "en": "These trains run under the ground.",
          "pl": "Te pociągi jeżdżą pod ziemią."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": null,
        "text": {
          "uk": "Цей винахід — у скриньці «Транспорт і подорожі».",
          "en": "This invention goes in the box “Transport and travel”.",
          "pl": "Ten wynalazek trafia do pudełka „Transport i podróże”."
        }
      }
    ]
  }
]
```

## Рівень 29 — Трактор
```json
[
  {
    "id": "T0146",
    "key": "world_inv:mystery_tractor",
    "level": 29,
    "category": "energy_transport",
    "mechanic": "UI_MYSTERY_CASE",
    "caseTheme": "suitcase",
    "prompt": {
      "uk": "Відкрий валізу винахідника: на який винахід указують ці три підказки?",
      "en": "Open the inventor’s case: which invention do these three clues point to?",
      "pl": "Otwórz walizkę wynalazcy: na jaki wynalazek wskazują te trzy poszlaki?"
    },
    "clues": [
      {
        "id": "clue_1",
        "emoji": "🌾",
        "label": {
          "uk": "Поле пшениці",
          "en": "A field of wheat",
          "pl": "Pole pszenicy"
        }
      },
      {
        "id": "clue_2",
        "emoji": "🛞",
        "label": {
          "uk": "Великі задні колеса",
          "en": "Big back wheels",
          "pl": "Duże tylne koła"
        }
      },
      {
        "id": "clue_3",
        "emoji": "🪝",
        "label": {
          "uk": "Плуг позаду",
          "en": "A plough behind",
          "pl": "Pług z tyłu"
        }
      }
    ],
    "options": [
      {
        "id": "telegraph",
        "emoji": "📠",
        "label": {
          "uk": "Телеграф",
          "en": "The telegraph",
          "pl": "Telegraf"
        }
      },
      {
        "id": "barometer",
        "emoji": "🌦️",
        "label": {
          "uk": "Барометр",
          "en": "The barometer",
          "pl": "Barometr"
        }
      },
      {
        "id": "tractor",
        "emoji": "🚜",
        "label": {
          "uk": "Трактор",
          "en": "The tractor",
          "pl": "Traktor"
        }
      },
      {
        "id": "sailboat",
        "emoji": "⛵",
        "label": {
          "uk": "Вітрильний човен",
          "en": "The sailing boat",
          "pl": "Łódź żaglowa"
        }
      },
      {
        "id": "battery",
        "emoji": "🔋",
        "label": {
          "uk": "Батарейка",
          "en": "The battery",
          "pl": "Bateria"
        }
      },
      {
        "id": "steam_engine",
        "emoji": "⚙️",
        "label": {
          "uk": "Парова машина",
          "en": "The steam engine",
          "pl": "Maszyna parowa"
        }
      },
      {
        "id": "metro",
        "emoji": "🚇",
        "label": {
          "uk": "Метро",
          "en": "The underground railway",
          "pl": "Metro"
        }
      },
      {
        "id": "satellite",
        "emoji": "🛰️",
        "label": {
          "uk": "Штучний супутник Землі",
          "en": "The artificial satellite",
          "pl": "Sztuczny satelita Ziemi"
        }
      },
      {
        "id": "watermill",
        "emoji": "🌾",
        "label": {
          "uk": "Водяний млин",
          "en": "The watermill",
          "pl": "Młyn wodny"
        }
      }
    ],
    "correctId": "tractor",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:clue_1",
        "text": {
          "uk": "Ця машина допомагає фермерам орати поле.",
          "en": "This machine helps farmers plough their fields.",
          "pl": "Ta maszyna pomaga rolnikom orać pole."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "pulse:clue_2,clue_3",
        "text": {
          "uk": "Вона тягне плуг замість коней і волів.",
          "en": "It pulls the plough instead of horses and oxen.",
          "pl": "Ciągnie pług zamiast koni i wołów."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Трактор.",
          "en": "Four cards are left — The tractor is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Traktor."
        }
      }
    ]
  },
  {
    "id": "T0147",
    "key": "world_inv:what_tractor",
    "level": 29,
    "category": "energy_transport",
    "mechanic": "UI_GRID_CHOICE",
    "prompt": {
      "uk": "Який винахід пов’язаний із цим: Джон Фрьоліх?",
      "en": "Which invention goes with this: John Froelich?",
      "pl": "Który wynalazek wiąże się z tym: John Froelich?"
    },
    "options": [
      {
        "id": "sailboat",
        "emoji": "⛵",
        "label": {
          "uk": "Вітрильний човен",
          "en": "The sailing boat",
          "pl": "Łódź żaglowa"
        }
      },
      {
        "id": "battery",
        "emoji": "🔋",
        "label": {
          "uk": "Батарейка",
          "en": "The battery",
          "pl": "Bateria"
        }
      },
      {
        "id": "metro",
        "emoji": "🚇",
        "label": {
          "uk": "Метро",
          "en": "The underground railway",
          "pl": "Metro"
        }
      },
      {
        "id": "telegraph",
        "emoji": "📠",
        "label": {
          "uk": "Телеграф",
          "en": "The telegraph",
          "pl": "Telegraf"
        }
      },
      {
        "id": "watermill",
        "emoji": "🌾",
        "label": {
          "uk": "Водяний млин",
          "en": "The watermill",
          "pl": "Młyn wodny"
        }
      },
      {
        "id": "steam_engine",
        "emoji": "⚙️",
        "label": {
          "uk": "Парова машина",
          "en": "The steam engine",
          "pl": "Maszyna parowa"
        }
      },
      {
        "id": "satellite",
        "emoji": "🛰️",
        "label": {
          "uk": "Штучний супутник Землі",
          "en": "The artificial satellite",
          "pl": "Sztuczny satelita Ziemi"
        }
      },
      {
        "id": "tractor",
        "emoji": "🚜",
        "label": {
          "uk": "Трактор",
          "en": "The tractor",
          "pl": "Traktor"
        }
      },
      {
        "id": "barometer",
        "emoji": "🌦️",
        "label": {
          "uk": "Барометр",
          "en": "The barometer",
          "pl": "Barometr"
        }
      }
    ],
    "correctId": "tractor",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Ця машина допомагає фермерам орати поле.",
          "en": "This machine helps farmers plough their fields.",
          "pl": "Ta maszyna pomaga rolnikom orać pole."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Вона тягне плуг замість коней і волів.",
          "en": "It pulls the plough instead of horses and oxen.",
          "pl": "Ciągnie pług zamiast koni i wołów."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Трактор.",
          "en": "Four cards are left — The tractor is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Traktor."
        }
      }
    ]
  },
  {
    "id": "T0148",
    "key": "world_inv:match_paper_thermometer_tractor",
    "level": 29,
    "category": "energy_transport",
    "mechanic": "UI_DRAG_MATCH",
    "prompt": {
      "uk": "З’єднай кожен винахід із тим, хто чи де його придумав",
      "en": "Match each invention with who or where it was thought up",
      "pl": "Połącz każdy wynalazek z tym, kto lub gdzie go wymyślił"
    },
    "items": [
      {
        "id": "tractor",
        "emoji": "🚜",
        "label": {
          "uk": "Трактор",
          "en": "The tractor",
          "pl": "Traktor"
        }
      },
      {
        "id": "thermometer",
        "emoji": "🌡️",
        "label": {
          "uk": "Ртутний термометр",
          "en": "The mercury thermometer",
          "pl": "Termometr rtęciowy"
        }
      },
      {
        "id": "paper",
        "emoji": "📜",
        "label": {
          "uk": "Папір",
          "en": "Paper",
          "pl": "Papier"
        }
      }
    ],
    "slots": [
      {
        "id": "slot_thermometer",
        "emoji": "🌡️",
        "label": {
          "uk": "Даніель Фаренгейт",
          "en": "Daniel Fahrenheit",
          "pl": "Daniel Fahrenheit"
        }
      },
      {
        "id": "slot_tractor",
        "emoji": "🌾",
        "label": {
          "uk": "Джон Фрьоліх",
          "en": "John Froelich",
          "pl": "John Froelich"
        }
      },
      {
        "id": "slot_paper",
        "emoji": "🌳",
        "label": {
          "uk": "Цай Лунь, Стародавній Китай",
          "en": "Cai Lun, Ancient China",
          "pl": "Cai Lun, starożytne Chiny"
        }
      }
    ],
    "pairs": {
      "tractor": "slot_tractor",
      "thermometer": "slot_thermometer",
      "paper": "slot_paper"
    },
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Згадай, хто придумав кожну річ і в якій країні.",
          "en": "Think who thought up each thing and in which country.",
          "pl": "Pomyśl, kto wymyślił każdą rzecz i w jakim kraju."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Ця машина допомагає фермерам орати поле.",
          "en": "This machine helps farmers plough their fields.",
          "pl": "Ta maszyna pomaga rolnikom orać pole."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:tractor,slot_tractor",
        "text": {
          "uk": "Перша пара світиться: Трактор — Джон Фрьоліх.",
          "en": "The first pair is glowing: The tractor — John Froelich.",
          "pl": "Pierwsza para świeci: Traktor — John Froelich."
        }
      }
    ]
  },
  {
    "id": "T0149",
    "key": "world_inv:chrono_glasses_barometer_tractor",
    "level": 29,
    "category": "ancient_mechanics",
    "mechanic": "UI_CHRONO_SEQUENCE",
    "prompt": {
      "uk": "Розстав винаходи на часовій лінії: від найдавнішого до найновішого",
      "en": "Place the inventions on the timeline from the earliest to the latest",
      "pl": "Ułóż wynalazki na osi czasu: od najdawniejszego do najnowszego"
    },
    "timelineTheme": "history_portal",
    "ends": {
      "uk": [
        "Найдавніше",
        "Найновіше"
      ],
      "en": [
        "Earliest",
        "Latest"
      ],
      "pl": [
        "Najdawniej",
        "Najnowsze"
      ]
    },
    "cards": [
      {
        "id": "glasses",
        "emoji": "👓",
        "label": {
          "uk": "Окуляри",
          "en": "Eyeglasses",
          "pl": "Okulary"
        }
      },
      {
        "id": "barometer",
        "emoji": "🌦️",
        "label": {
          "uk": "Барометр",
          "en": "The barometer",
          "pl": "Barometr"
        }
      },
      {
        "id": "tractor",
        "emoji": "🚜",
        "label": {
          "uk": "Трактор",
          "en": "The tractor",
          "pl": "Traktor"
        }
      }
    ],
    "initial": [
      "tractor",
      "barometer",
      "glasses"
    ],
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, що з’явилося найдавніше, а що — найпізніше.",
          "en": "Think which came first and which came last.",
          "pl": "Pomyśl, co pojawiło się najdawniej, a co najpóźniej."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Роки винаходу: Трактор — 1892, Барометр — 1643, Окуляри — бл. 1286.",
          "en": "Years of invention: The tractor — 1892, The barometer — 1643, Eyeglasses — c. 1286.",
          "pl": "Lata wynalezienia: Traktor — 1892, Barometr — 1643, Okulary — ok. 1286."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:slot_1,glasses",
        "text": {
          "uk": "Перша картка на осі — Окуляри.",
          "en": "The first card on the timeline is Eyeglasses.",
          "pl": "Pierwsza karta na osi to Okulary."
        }
      }
    ]
  },
  {
    "id": "T0150",
    "key": "world_inv:sort_tractor",
    "level": 29,
    "category": "energy_transport",
    "mechanic": "UI_SORTER_BINS",
    "prompt": {
      "uk": "У яку скриньку покласти картку «Трактор»?",
      "en": "Which box does the card “The tractor” go in?",
      "pl": "Do którego pudełka włożyć kartę „Traktor”?"
    },
    "item": {
      "id": "tractor",
      "emoji": "🚜",
      "label": {
        "uk": "Трактор",
        "en": "The tractor",
        "pl": "Traktor"
      }
    },
    "bins": [
      {
        "id": "move",
        "emoji": "🚗",
        "label": {
          "uk": "Транспорт і подорожі",
          "en": "Transport and travel",
          "pl": "Transport i podróże"
        }
      },
      {
        "id": "talk",
        "emoji": "📞",
        "label": {
          "uk": "Зв’язок і знання",
          "en": "Communication and knowledge",
          "pl": "Łączność i wiedza"
        }
      },
      {
        "id": "see",
        "emoji": "🔬",
        "label": {
          "uk": "Наука й вимірювання",
          "en": "Science and measuring",
          "pl": "Nauka i pomiary"
        }
      },
      {
        "id": "home",
        "emoji": "🏠",
        "label": {
          "uk": "Дім і енергія",
          "en": "Home and energy",
          "pl": "Dom i energia"
        }
      }
    ],
    "correctBinId": "move",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, для чого цей винахід потрібен людям.",
          "en": "Think what people use this invention for.",
          "pl": "Pomyśl, do czego ludzie używają tego wynalazku."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Ця машина допомагає фермерам орати поле.",
          "en": "This machine helps farmers plough their fields.",
          "pl": "Ta maszyna pomaga rolnikom orać pole."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": null,
        "text": {
          "uk": "Цей винахід — у скриньці «Транспорт і подорожі».",
          "en": "This invention goes in the box “Transport and travel”.",
          "pl": "Ten wynalazek trafia do pudełka „Transport i podróże”."
        }
      }
    ]
  }
]
```

## Рівень 30 — Електрична пральна машина
```json
[
  {
    "id": "T0151",
    "key": "world_inv:mystery_washing",
    "level": 30,
    "category": "ancient_mechanics",
    "mechanic": "UI_MYSTERY_CASE",
    "caseTheme": "lab",
    "prompt": {
      "uk": "Відкрий валізу винахідника: на який винахід указують ці три підказки?",
      "en": "Open the inventor’s case: which invention do these three clues point to?",
      "pl": "Otwórz walizkę wynalazcy: na jaki wynalazek wskazują te trzy poszlaki?"
    },
    "clues": [
      {
        "id": "clue_1",
        "emoji": "🌀",
        "label": {
          "uk": "Барабан, що крутиться",
          "en": "A spinning drum",
          "pl": "Obracający się bęben"
        }
      },
      {
        "id": "clue_2",
        "emoji": "🧼",
        "label": {
          "uk": "Мильна піна",
          "en": "Soap suds",
          "pl": "Mydlana piana"
        }
      },
      {
        "id": "clue_3",
        "emoji": "👕",
        "label": {
          "uk": "Чиста футболка",
          "en": "A clean T-shirt",
          "pl": "Czysta koszulka"
        }
      }
    ],
    "options": [
      {
        "id": "watermill",
        "emoji": "🌾",
        "label": {
          "uk": "Водяний млин",
          "en": "The watermill",
          "pl": "Młyn wodny"
        }
      },
      {
        "id": "washing",
        "emoji": "🫧",
        "label": {
          "uk": "Електрична пральна машина",
          "en": "The electric washing machine",
          "pl": "Elektryczna pralka"
        }
      },
      {
        "id": "battery",
        "emoji": "🔋",
        "label": {
          "uk": "Батарейка",
          "en": "The battery",
          "pl": "Bateria"
        }
      },
      {
        "id": "telegraph",
        "emoji": "📠",
        "label": {
          "uk": "Телеграф",
          "en": "The telegraph",
          "pl": "Telegraf"
        }
      },
      {
        "id": "steam_engine",
        "emoji": "⚙️",
        "label": {
          "uk": "Парова машина",
          "en": "The steam engine",
          "pl": "Maszyna parowa"
        }
      },
      {
        "id": "barometer",
        "emoji": "🌦️",
        "label": {
          "uk": "Барометр",
          "en": "The barometer",
          "pl": "Barometr"
        }
      },
      {
        "id": "tractor",
        "emoji": "🚜",
        "label": {
          "uk": "Трактор",
          "en": "The tractor",
          "pl": "Traktor"
        }
      },
      {
        "id": "metro",
        "emoji": "🚇",
        "label": {
          "uk": "Метро",
          "en": "The underground railway",
          "pl": "Metro"
        }
      },
      {
        "id": "sailboat",
        "emoji": "⛵",
        "label": {
          "uk": "Вітрильний човен",
          "en": "The sailing boat",
          "pl": "Łódź żaglowa"
        }
      }
    ],
    "correctId": "washing",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:clue_1",
        "text": {
          "uk": "Ця машина пере одяг замість людських рук.",
          "en": "This machine washes clothes in place of human hands.",
          "pl": "Ta maszyna pierze ubrania zamiast ludzkich rąk."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "pulse:clue_2,clue_3",
        "text": {
          "uk": "У ній барабан крутиться з водою й милом.",
          "en": "In it a drum spins with water and soap.",
          "pl": "W niej bęben obraca się z wodą i mydłem."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Електрична пральна машина.",
          "en": "Four cards are left — The electric washing machine is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Elektryczna pralka."
        }
      }
    ]
  },
  {
    "id": "T0152",
    "key": "world_inv:what_washing",
    "level": 30,
    "category": "ancient_mechanics",
    "mechanic": "UI_GRID_CHOICE",
    "prompt": {
      "uk": "Який винахід пов’язаний із цим: Алва Фішер, США?",
      "en": "Which invention goes with this: Alva Fisher, USA?",
      "pl": "Który wynalazek wiąże się z tym: Alva Fisher, USA?"
    },
    "options": [
      {
        "id": "metro",
        "emoji": "🚇",
        "label": {
          "uk": "Метро",
          "en": "The underground railway",
          "pl": "Metro"
        }
      },
      {
        "id": "washing",
        "emoji": "🫧",
        "label": {
          "uk": "Електрична пральна машина",
          "en": "The electric washing machine",
          "pl": "Elektryczna pralka"
        }
      },
      {
        "id": "tractor",
        "emoji": "🚜",
        "label": {
          "uk": "Трактор",
          "en": "The tractor",
          "pl": "Traktor"
        }
      },
      {
        "id": "sailboat",
        "emoji": "⛵",
        "label": {
          "uk": "Вітрильний човен",
          "en": "The sailing boat",
          "pl": "Łódź żaglowa"
        }
      },
      {
        "id": "telegraph",
        "emoji": "📠",
        "label": {
          "uk": "Телеграф",
          "en": "The telegraph",
          "pl": "Telegraf"
        }
      },
      {
        "id": "watermill",
        "emoji": "🌾",
        "label": {
          "uk": "Водяний млин",
          "en": "The watermill",
          "pl": "Młyn wodny"
        }
      },
      {
        "id": "steam_engine",
        "emoji": "⚙️",
        "label": {
          "uk": "Парова машина",
          "en": "The steam engine",
          "pl": "Maszyna parowa"
        }
      },
      {
        "id": "battery",
        "emoji": "🔋",
        "label": {
          "uk": "Батарейка",
          "en": "The battery",
          "pl": "Bateria"
        }
      },
      {
        "id": "barometer",
        "emoji": "🌦️",
        "label": {
          "uk": "Барометр",
          "en": "The barometer",
          "pl": "Barometr"
        }
      }
    ],
    "correctId": "washing",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Ця машина пере одяг замість людських рук.",
          "en": "This machine washes clothes in place of human hands.",
          "pl": "Ta maszyna pierze ubrania zamiast ludzkich rąk."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "У ній барабан крутиться з водою й милом.",
          "en": "In it a drum spins with water and soap.",
          "pl": "W niej bęben obraca się z wodą i mydłem."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Електрична пральна машина.",
          "en": "Four cards are left — The electric washing machine is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Elektryczna pralka."
        }
      }
    ]
  },
  {
    "id": "T0153",
    "key": "world_inv:match_battery_glasses_washing",
    "level": 30,
    "category": "ancient_mechanics",
    "mechanic": "UI_DRAG_MATCH",
    "prompt": {
      "uk": "З’єднай кожен винахід із тим, хто чи де його придумав",
      "en": "Match each invention with who or where it was thought up",
      "pl": "Połącz każdy wynalazek z tym, kto lub gdzie go wymyślił"
    },
    "items": [
      {
        "id": "washing",
        "emoji": "🫧",
        "label": {
          "uk": "Електрична пральна машина",
          "en": "The electric washing machine",
          "pl": "Elektryczna pralka"
        }
      },
      {
        "id": "glasses",
        "emoji": "👓",
        "label": {
          "uk": "Окуляри",
          "en": "Eyeglasses",
          "pl": "Okulary"
        }
      },
      {
        "id": "battery",
        "emoji": "🔋",
        "label": {
          "uk": "Батарейка",
          "en": "The battery",
          "pl": "Bateria"
        }
      }
    ],
    "slots": [
      {
        "id": "slot_washing",
        "emoji": "🌀",
        "label": {
          "uk": "Алва Фішер, США",
          "en": "Alva Fisher, USA",
          "pl": "Alva Fisher, USA"
        }
      },
      {
        "id": "slot_glasses",
        "emoji": "🔍",
        "label": {
          "uk": "майстри Італії",
          "en": "craftsmen of Italy",
          "pl": "rzemieślnicy z Włoch"
        }
      },
      {
        "id": "slot_battery",
        "emoji": "🪙",
        "label": {
          "uk": "Алессандро Вольта",
          "en": "Alessandro Volta",
          "pl": "Alessandro Volta"
        }
      }
    ],
    "pairs": {
      "washing": "slot_washing",
      "glasses": "slot_glasses",
      "battery": "slot_battery"
    },
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Згадай, хто придумав кожну річ і в якій країні.",
          "en": "Think who thought up each thing and in which country.",
          "pl": "Pomyśl, kto wymyślił każdą rzecz i w jakim kraju."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Ця машина пере одяг замість людських рук.",
          "en": "This machine washes clothes in place of human hands.",
          "pl": "Ta maszyna pierze ubrania zamiast ludzkich rąk."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:washing,slot_washing",
        "text": {
          "uk": "Перша пара світиться: Електрична пральна машина — Алва Фішер, США.",
          "en": "The first pair is glowing: The electric washing machine — Alva Fisher, USA.",
          "pl": "Pierwsza para świeci: Elektryczna pralka — Alva Fisher, USA."
        }
      }
    ]
  },
  {
    "id": "T0154",
    "key": "world_inv:chrono_glasses_steam_engine_washing",
    "level": 30,
    "category": "ancient_mechanics",
    "mechanic": "UI_CHRONO_SEQUENCE",
    "prompt": {
      "uk": "Розстав винаходи на часовій лінії: від найдавнішого до найновішого",
      "en": "Place the inventions on the timeline from the earliest to the latest",
      "pl": "Ułóż wynalazki na osi czasu: od najdawniejszego do najnowszego"
    },
    "timelineTheme": "history_portal",
    "ends": {
      "uk": [
        "Найдавніше",
        "Найновіше"
      ],
      "en": [
        "Earliest",
        "Latest"
      ],
      "pl": [
        "Najdawniej",
        "Najnowsze"
      ]
    },
    "cards": [
      {
        "id": "glasses",
        "emoji": "👓",
        "label": {
          "uk": "Окуляри",
          "en": "Eyeglasses",
          "pl": "Okulary"
        }
      },
      {
        "id": "steam_engine",
        "emoji": "⚙️",
        "label": {
          "uk": "Парова машина",
          "en": "The steam engine",
          "pl": "Maszyna parowa"
        }
      },
      {
        "id": "washing",
        "emoji": "🫧",
        "label": {
          "uk": "Електрична пральна машина",
          "en": "The electric washing machine",
          "pl": "Elektryczna pralka"
        }
      }
    ],
    "initial": [
      "washing",
      "steam_engine",
      "glasses"
    ],
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, що з’явилося найдавніше, а що — найпізніше.",
          "en": "Think which came first and which came last.",
          "pl": "Pomyśl, co pojawiło się najdawniej, a co najpóźniej."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Роки винаходу: Електрична пральна машина — бл. 1908, Парова машина — 1769, Окуляри — бл. 1286.",
          "en": "Years of invention: The electric washing machine — c. 1908, The steam engine — 1769, Eyeglasses — c. 1286.",
          "pl": "Lata wynalezienia: Elektryczna pralka — ok. 1908, Maszyna parowa — 1769, Okulary — ok. 1286."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:slot_1,glasses",
        "text": {
          "uk": "Перша картка на осі — Окуляри.",
          "en": "The first card on the timeline is Eyeglasses.",
          "pl": "Pierwsza karta na osi to Okulary."
        }
      }
    ]
  },
  {
    "id": "T0155",
    "key": "world_inv:sort_washing",
    "level": 30,
    "category": "ancient_mechanics",
    "mechanic": "UI_SORTER_BINS",
    "prompt": {
      "uk": "У яку скриньку покласти картку «Електрична пральна машина»?",
      "en": "Which box does the card “The electric washing machine” go in?",
      "pl": "Do którego pudełka włożyć kartę „Elektryczna pralka”?"
    },
    "item": {
      "id": "washing",
      "emoji": "🫧",
      "label": {
        "uk": "Електрична пральна машина",
        "en": "The electric washing machine",
        "pl": "Elektryczna pralka"
      }
    },
    "bins": [
      {
        "id": "move",
        "emoji": "🚗",
        "label": {
          "uk": "Транспорт і подорожі",
          "en": "Transport and travel",
          "pl": "Transport i podróże"
        }
      },
      {
        "id": "talk",
        "emoji": "📞",
        "label": {
          "uk": "Зв’язок і знання",
          "en": "Communication and knowledge",
          "pl": "Łączność i wiedza"
        }
      },
      {
        "id": "see",
        "emoji": "🔬",
        "label": {
          "uk": "Наука й вимірювання",
          "en": "Science and measuring",
          "pl": "Nauka i pomiary"
        }
      },
      {
        "id": "home",
        "emoji": "🏠",
        "label": {
          "uk": "Дім і енергія",
          "en": "Home and energy",
          "pl": "Dom i energia"
        }
      }
    ],
    "correctBinId": "home",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, для чого цей винахід потрібен людям.",
          "en": "Think what people use this invention for.",
          "pl": "Pomyśl, do czego ludzie używają tego wynalazku."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Ця машина пере одяг замість людських рук.",
          "en": "This machine washes clothes in place of human hands.",
          "pl": "Ta maszyna pierze ubrania zamiast ludzkich rąk."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": null,
        "text": {
          "uk": "Цей винахід — у скриньці «Дім і енергія».",
          "en": "This invention goes in the box “Home and energy”.",
          "pl": "Ten wynalazek trafia do pudełka „Dom i energia”."
        }
      }
    ]
  }
]
```

## Рівень 31 — Смартфон із сенсорним екраном
```json
[
  {
    "id": "T0156",
    "key": "world_inv:mystery_smartphone",
    "level": 31,
    "category": "communication_media",
    "mechanic": "UI_MYSTERY_CASE",
    "caseTheme": "suitcase",
    "prompt": {
      "uk": "Відкрий валізу винахідника: на який винахід указують ці три підказки?",
      "en": "Open the inventor’s case: which invention do these three clues point to?",
      "pl": "Otwórz walizkę wynalazcy: na jaki wynalazek wskazują te trzy poszlaki?"
    },
    "clues": [
      {
        "id": "clue_1",
        "emoji": "👆",
        "label": {
          "uk": "Екран, що слухається пальця",
          "en": "A screen that follows your finger",
          "pl": "Ekran posłuszny palcowi"
        }
      },
      {
        "id": "clue_2",
        "emoji": "📸",
        "label": {
          "uk": "Камера в кишені",
          "en": "A camera in your pocket",
          "pl": "Aparat w kieszeni"
        }
      },
      {
        "id": "clue_3",
        "emoji": "🗺️",
        "label": {
          "uk": "Карта, що показує, де ти",
          "en": "A map that shows where you are",
          "pl": "Mapa, która pokazuje, gdzie jesteś"
        }
      }
    ],
    "options": [
      {
        "id": "watermill",
        "emoji": "🌾",
        "label": {
          "uk": "Водяний млин",
          "en": "The watermill",
          "pl": "Młyn wodny"
        }
      },
      {
        "id": "tractor",
        "emoji": "🚜",
        "label": {
          "uk": "Трактор",
          "en": "The tractor",
          "pl": "Traktor"
        }
      },
      {
        "id": "smartphone",
        "emoji": "📱",
        "label": {
          "uk": "Смартфон із сенсорним екраном",
          "en": "The touchscreen smartphone",
          "pl": "Smartfon z ekranem dotykowym"
        }
      },
      {
        "id": "steam_engine",
        "emoji": "⚙️",
        "label": {
          "uk": "Парова машина",
          "en": "The steam engine",
          "pl": "Maszyna parowa"
        }
      },
      {
        "id": "washing",
        "emoji": "🫧",
        "label": {
          "uk": "Електрична пральна машина",
          "en": "The electric washing machine",
          "pl": "Elektryczna pralka"
        }
      },
      {
        "id": "barometer",
        "emoji": "🌦️",
        "label": {
          "uk": "Барометр",
          "en": "The barometer",
          "pl": "Barometr"
        }
      },
      {
        "id": "metro",
        "emoji": "🚇",
        "label": {
          "uk": "Метро",
          "en": "The underground railway",
          "pl": "Metro"
        }
      },
      {
        "id": "battery",
        "emoji": "🔋",
        "label": {
          "uk": "Батарейка",
          "en": "The battery",
          "pl": "Bateria"
        }
      },
      {
        "id": "telegraph",
        "emoji": "📠",
        "label": {
          "uk": "Телеграф",
          "en": "The telegraph",
          "pl": "Telegraf"
        }
      }
    ],
    "correctId": "smartphone",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:clue_1",
        "text": {
          "uk": "Цей винахід поєднав телефон, фотоапарат і комп’ютер.",
          "en": "This invention brought together a phone, a camera and a computer.",
          "pl": "Ten wynalazek połączył telefon, aparat i komputer."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "pulse:clue_2,clue_3",
        "text": {
          "uk": "У 2007 році з’явився такий телефон, яким керують дотиком.",
          "en": "In 2007 a phone appeared that you control with a touch.",
          "pl": "W 2007 roku pojawił się telefon sterowany dotykiem."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Смартфон із сенсорним екраном.",
          "en": "Four cards are left — The touchscreen smartphone is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Smartfon z ekranem dotykowym."
        }
      }
    ]
  },
  {
    "id": "T0157",
    "key": "world_inv:what_smartphone",
    "level": 31,
    "category": "communication_media",
    "mechanic": "UI_GRID_CHOICE",
    "prompt": {
      "uk": "Який винахід пов’язаний із цим: компанія Apple, iPhone?",
      "en": "Which invention goes with this: the company Apple, the iPhone?",
      "pl": "Który wynalazek wiąże się z tym: firma Apple, iPhone?"
    },
    "options": [
      {
        "id": "tractor",
        "emoji": "🚜",
        "label": {
          "uk": "Трактор",
          "en": "The tractor",
          "pl": "Traktor"
        }
      },
      {
        "id": "steam_engine",
        "emoji": "⚙️",
        "label": {
          "uk": "Парова машина",
          "en": "The steam engine",
          "pl": "Maszyna parowa"
        }
      },
      {
        "id": "washing",
        "emoji": "🫧",
        "label": {
          "uk": "Електрична пральна машина",
          "en": "The electric washing machine",
          "pl": "Elektryczna pralka"
        }
      },
      {
        "id": "telegraph",
        "emoji": "📠",
        "label": {
          "uk": "Телеграф",
          "en": "The telegraph",
          "pl": "Telegraf"
        }
      },
      {
        "id": "battery",
        "emoji": "🔋",
        "label": {
          "uk": "Батарейка",
          "en": "The battery",
          "pl": "Bateria"
        }
      },
      {
        "id": "watermill",
        "emoji": "🌾",
        "label": {
          "uk": "Водяний млин",
          "en": "The watermill",
          "pl": "Młyn wodny"
        }
      },
      {
        "id": "smartphone",
        "emoji": "📱",
        "label": {
          "uk": "Смартфон із сенсорним екраном",
          "en": "The touchscreen smartphone",
          "pl": "Smartfon z ekranem dotykowym"
        }
      },
      {
        "id": "barometer",
        "emoji": "🌦️",
        "label": {
          "uk": "Барометр",
          "en": "The barometer",
          "pl": "Barometr"
        }
      },
      {
        "id": "metro",
        "emoji": "🚇",
        "label": {
          "uk": "Метро",
          "en": "The underground railway",
          "pl": "Metro"
        }
      }
    ],
    "correctId": "smartphone",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Цей винахід поєднав телефон, фотоапарат і комп’ютер.",
          "en": "This invention brought together a phone, a camera and a computer.",
          "pl": "Ten wynalazek połączył telefon, aparat i komputer."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "У 2007 році з’явився такий телефон, яким керують дотиком.",
          "en": "In 2007 a phone appeared that you control with a touch.",
          "pl": "W 2007 roku pojawił się telefon sterowany dotykiem."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Смартфон із сенсорним екраном.",
          "en": "Four cards are left — The touchscreen smartphone is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Smartfon z ekranem dotykowym."
        }
      }
    ]
  },
  {
    "id": "T0158",
    "key": "world_inv:match_airplane_sewing_smartphone",
    "level": 31,
    "category": "communication_media",
    "mechanic": "UI_DRAG_MATCH",
    "prompt": {
      "uk": "З’єднай кожен винахід із тим, хто чи де його придумав",
      "en": "Match each invention with who or where it was thought up",
      "pl": "Połącz każdy wynalazek z tym, kto lub gdzie go wymyślił"
    },
    "items": [
      {
        "id": "smartphone",
        "emoji": "📱",
        "label": {
          "uk": "Смартфон із сенсорним екраном",
          "en": "The touchscreen smartphone",
          "pl": "Smartfon z ekranem dotykowym"
        }
      },
      {
        "id": "sewing",
        "emoji": "🧵",
        "label": {
          "uk": "Швейна машинка",
          "en": "The sewing machine",
          "pl": "Maszyna do szycia"
        }
      },
      {
        "id": "airplane",
        "emoji": "✈️",
        "label": {
          "uk": "Літак",
          "en": "The aeroplane",
          "pl": "Samolot"
        }
      }
    ],
    "slots": [
      {
        "id": "slot_smartphone",
        "emoji": "👆",
        "label": {
          "uk": "компанія Apple, iPhone",
          "en": "the company Apple, the iPhone",
          "pl": "firma Apple, iPhone"
        }
      },
      {
        "id": "slot_airplane",
        "emoji": "🪽",
        "label": {
          "uk": "брати Райт",
          "en": "the Wright brothers",
          "pl": "bracia Wright"
        }
      },
      {
        "id": "slot_sewing",
        "emoji": "🪡",
        "label": {
          "uk": "Еліас Гоу",
          "en": "Elias Howe",
          "pl": "Elias Howe"
        }
      }
    ],
    "pairs": {
      "smartphone": "slot_smartphone",
      "sewing": "slot_sewing",
      "airplane": "slot_airplane"
    },
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Згадай, хто придумав кожну річ і в якій країні.",
          "en": "Think who thought up each thing and in which country.",
          "pl": "Pomyśl, kto wymyślił każdą rzecz i w jakim kraju."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей винахід поєднав телефон, фотоапарат і комп’ютер.",
          "en": "This invention brought together a phone, a camera and a computer.",
          "pl": "Ten wynalazek połączył telefon, aparat i komputer."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:smartphone,slot_smartphone",
        "text": {
          "uk": "Перша пара світиться: Смартфон із сенсорним екраном — компанія Apple, iPhone.",
          "en": "The first pair is glowing: The touchscreen smartphone — the company Apple, the iPhone.",
          "pl": "Pierwsza para świeci: Smartfon z ekranem dotykowym — firma Apple, iPhone."
        }
      }
    ]
  },
  {
    "id": "T0159",
    "key": "world_inv:chrono_camera_car_smartphone",
    "level": 31,
    "category": "ancient_mechanics",
    "mechanic": "UI_CHRONO_SEQUENCE",
    "prompt": {
      "uk": "Розстав винаходи на часовій лінії: від найдавнішого до найновішого",
      "en": "Place the inventions on the timeline from the earliest to the latest",
      "pl": "Ułóż wynalazki na osi czasu: od najdawniejszego do najnowszego"
    },
    "timelineTheme": "history_portal",
    "ends": {
      "uk": [
        "Найдавніше",
        "Найновіше"
      ],
      "en": [
        "Earliest",
        "Latest"
      ],
      "pl": [
        "Najdawniej",
        "Najnowsze"
      ]
    },
    "cards": [
      {
        "id": "camera",
        "emoji": "📷",
        "label": {
          "uk": "Фотографія",
          "en": "Photography",
          "pl": "Fotografia"
        }
      },
      {
        "id": "car",
        "emoji": "🚗",
        "label": {
          "uk": "Автомобіль",
          "en": "The car",
          "pl": "Samochód"
        }
      },
      {
        "id": "smartphone",
        "emoji": "📱",
        "label": {
          "uk": "Смартфон із сенсорним екраном",
          "en": "The touchscreen smartphone",
          "pl": "Smartfon z ekranem dotykowym"
        }
      }
    ],
    "initial": [
      "smartphone",
      "camera",
      "car"
    ],
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, що з’явилося найдавніше, а що — найпізніше.",
          "en": "Think which came first and which came last.",
          "pl": "Pomyśl, co pojawiło się najdawniej, a co najpóźniej."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Роки винаходу: Смартфон із сенсорним екраном — 2007, Фотографія — бл. 1826, Автомобіль — 1886.",
          "en": "Years of invention: The touchscreen smartphone — 2007, Photography — c. 1826, The car — 1886.",
          "pl": "Lata wynalezienia: Smartfon z ekranem dotykowym — 2007, Fotografia — ok. 1826, Samochód — 1886."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:slot_1,camera",
        "text": {
          "uk": "Перша картка на осі — Фотографія.",
          "en": "The first card on the timeline is Photography.",
          "pl": "Pierwsza karta na osi to Fotografia."
        }
      }
    ]
  },
  {
    "id": "T0160",
    "key": "world_inv:sort_smartphone",
    "level": 31,
    "category": "communication_media",
    "mechanic": "UI_SORTER_BINS",
    "prompt": {
      "uk": "У яку скриньку покласти картку «Смартфон із сенсорним екраном»?",
      "en": "Which box does the card “The touchscreen smartphone” go in?",
      "pl": "Do którego pudełka włożyć kartę „Smartfon z ekranem dotykowym”?"
    },
    "item": {
      "id": "smartphone",
      "emoji": "📱",
      "label": {
        "uk": "Смартфон із сенсорним екраном",
        "en": "The touchscreen smartphone",
        "pl": "Smartfon z ekranem dotykowym"
      }
    },
    "bins": [
      {
        "id": "move",
        "emoji": "🚗",
        "label": {
          "uk": "Транспорт і подорожі",
          "en": "Transport and travel",
          "pl": "Transport i podróże"
        }
      },
      {
        "id": "talk",
        "emoji": "📞",
        "label": {
          "uk": "Зв’язок і знання",
          "en": "Communication and knowledge",
          "pl": "Łączność i wiedza"
        }
      },
      {
        "id": "see",
        "emoji": "🔬",
        "label": {
          "uk": "Наука й вимірювання",
          "en": "Science and measuring",
          "pl": "Nauka i pomiary"
        }
      },
      {
        "id": "home",
        "emoji": "🏠",
        "label": {
          "uk": "Дім і енергія",
          "en": "Home and energy",
          "pl": "Dom i energia"
        }
      }
    ],
    "correctBinId": "talk",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, для чого цей винахід потрібен людям.",
          "en": "Think what people use this invention for.",
          "pl": "Pomyśl, do czego ludzie używają tego wynalazku."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей винахід поєднав телефон, фотоапарат і комп’ютер.",
          "en": "This invention brought together a phone, a camera and a computer.",
          "pl": "Ten wynalazek połączył telefon, aparat i komputer."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": null,
        "text": {
          "uk": "Цей винахід — у скриньці «Зв’язок і знання».",
          "en": "This invention goes in the box “Communication and knowledge”.",
          "pl": "Ten wynalazek trafia do pudełka „Łączność i wiedza”."
        }
      }
    ]
  }
]
```

## Рівень 32 — Писемність
```json
[
  {
    "id": "T0161",
    "key": "world_inv:mystery_writing",
    "level": 32,
    "category": "communication_media",
    "mechanic": "UI_MYSTERY_CASE",
    "caseTheme": "suitcase",
    "prompt": {
      "uk": "Відкрий валізу винахідника: на який винахід указують ці три підказки?",
      "en": "Open the inventor’s case: which invention do these three clues point to?",
      "pl": "Otwórz walizkę wynalazcy: na jaki wynalazek wskazują te trzy poszlaki?"
    },
    "clues": [
      {
        "id": "clue_1",
        "emoji": "🧱",
        "label": {
          "uk": "Глиняна табличка",
          "en": "A clay tablet",
          "pl": "Gliniana tabliczka"
        }
      },
      {
        "id": "clue_2",
        "emoji": "🪶",
        "label": {
          "uk": "Паличка, що видавлює значки",
          "en": "A reed that presses marks",
          "pl": "Trzcinka odciskająca znaki"
        }
      },
      {
        "id": "clue_3",
        "emoji": "🔺",
        "label": {
          "uk": "Клинописні знаки",
          "en": "Wedge-shaped signs",
          "pl": "Znaki pisma klinowego"
        }
      }
    ],
    "options": [
      {
        "id": "tractor",
        "emoji": "🚜",
        "label": {
          "uk": "Трактор",
          "en": "The tractor",
          "pl": "Traktor"
        }
      },
      {
        "id": "smartphone",
        "emoji": "📱",
        "label": {
          "uk": "Смартфон із сенсорним екраном",
          "en": "The touchscreen smartphone",
          "pl": "Smartfon z ekranem dotykowym"
        }
      },
      {
        "id": "writing",
        "emoji": "✍️",
        "label": {
          "uk": "Писемність",
          "en": "Writing",
          "pl": "Pismo"
        }
      },
      {
        "id": "battery",
        "emoji": "🔋",
        "label": {
          "uk": "Батарейка",
          "en": "The battery",
          "pl": "Bateria"
        }
      },
      {
        "id": "telegraph",
        "emoji": "📠",
        "label": {
          "uk": "Телеграф",
          "en": "The telegraph",
          "pl": "Telegraf"
        }
      },
      {
        "id": "barometer",
        "emoji": "🌦️",
        "label": {
          "uk": "Барометр",
          "en": "The barometer",
          "pl": "Barometr"
        }
      },
      {
        "id": "steam_engine",
        "emoji": "⚙️",
        "label": {
          "uk": "Парова машина",
          "en": "The steam engine",
          "pl": "Maszyna parowa"
        }
      },
      {
        "id": "washing",
        "emoji": "🫧",
        "label": {
          "uk": "Електрична пральна машина",
          "en": "The electric washing machine",
          "pl": "Elektryczna pralka"
        }
      },
      {
        "id": "metro",
        "emoji": "🚇",
        "label": {
          "uk": "Метро",
          "en": "The underground railway",
          "pl": "Metro"
        }
      }
    ],
    "correctId": "writing",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:clue_1",
        "text": {
          "uk": "Цей винахід дозволив записувати слова, щоб їх прочитали згодом.",
          "en": "This invention let people write words down to be read later.",
          "pl": "Ten wynalazek pozwolił zapisywać słowa, by przeczytać je później."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "pulse:clue_2,clue_3",
        "text": {
          "uk": "Перші знаки видавлювали на глиняних табличках понад п’ять тисяч років тому.",
          "en": "The first signs were pressed into clay tablets more than five thousand years ago.",
          "pl": "Pierwsze znaki odciskano na glinianych tabliczkach ponad pięć tysięcy lat temu."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Писемність.",
          "en": "Four cards are left — Writing is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Pismo."
        }
      }
    ]
  },
  {
    "id": "T0162",
    "key": "world_inv:what_writing",
    "level": 32,
    "category": "communication_media",
    "mechanic": "UI_GRID_CHOICE",
    "prompt": {
      "uk": "Який винахід пов’язаний із цим: шумери, Стародавня Месопотамія?",
      "en": "Which invention goes with this: the Sumerians, Ancient Mesopotamia?",
      "pl": "Który wynalazek wiąże się z tym: Sumerowie, starożytna Mezopotamia?"
    },
    "options": [
      {
        "id": "steam_engine",
        "emoji": "⚙️",
        "label": {
          "uk": "Парова машина",
          "en": "The steam engine",
          "pl": "Maszyna parowa"
        }
      },
      {
        "id": "telegraph",
        "emoji": "📠",
        "label": {
          "uk": "Телеграф",
          "en": "The telegraph",
          "pl": "Telegraf"
        }
      },
      {
        "id": "writing",
        "emoji": "✍️",
        "label": {
          "uk": "Писемність",
          "en": "Writing",
          "pl": "Pismo"
        }
      },
      {
        "id": "barometer",
        "emoji": "🌦️",
        "label": {
          "uk": "Барометр",
          "en": "The barometer",
          "pl": "Barometr"
        }
      },
      {
        "id": "metro",
        "emoji": "🚇",
        "label": {
          "uk": "Метро",
          "en": "The underground railway",
          "pl": "Metro"
        }
      },
      {
        "id": "washing",
        "emoji": "🫧",
        "label": {
          "uk": "Електрична пральна машина",
          "en": "The electric washing machine",
          "pl": "Elektryczna pralka"
        }
      },
      {
        "id": "tractor",
        "emoji": "🚜",
        "label": {
          "uk": "Трактор",
          "en": "The tractor",
          "pl": "Traktor"
        }
      },
      {
        "id": "smartphone",
        "emoji": "📱",
        "label": {
          "uk": "Смартфон із сенсорним екраном",
          "en": "The touchscreen smartphone",
          "pl": "Smartfon z ekranem dotykowym"
        }
      },
      {
        "id": "battery",
        "emoji": "🔋",
        "label": {
          "uk": "Батарейка",
          "en": "The battery",
          "pl": "Bateria"
        }
      }
    ],
    "correctId": "writing",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Цей винахід дозволив записувати слова, щоб їх прочитали згодом.",
          "en": "This invention let people write words down to be read later.",
          "pl": "Ten wynalazek pozwolił zapisywać słowa, by przeczytać je później."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Перші знаки видавлювали на глиняних табличках понад п’ять тисяч років тому.",
          "en": "The first signs were pressed into clay tablets more than five thousand years ago.",
          "pl": "Pierwsze znaki odciskano na glinianych tabliczkach ponad pięć tysięcy lat temu."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Писемність.",
          "en": "Four cards are left — Writing is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Pismo."
        }
      }
    ]
  },
  {
    "id": "T0163",
    "key": "world_inv:match_radio_telephone_writing",
    "level": 32,
    "category": "communication_media",
    "mechanic": "UI_DRAG_MATCH",
    "prompt": {
      "uk": "З’єднай кожен винахід із тим, хто чи де його придумав",
      "en": "Match each invention with who or where it was thought up",
      "pl": "Połącz każdy wynalazek z tym, kto lub gdzie go wymyślił"
    },
    "items": [
      {
        "id": "writing",
        "emoji": "✍️",
        "label": {
          "uk": "Писемність",
          "en": "Writing",
          "pl": "Pismo"
        }
      },
      {
        "id": "telephone",
        "emoji": "☎️",
        "label": {
          "uk": "Телефон",
          "en": "The telephone",
          "pl": "Telefon"
        }
      },
      {
        "id": "radio",
        "emoji": "📻",
        "label": {
          "uk": "Радіо",
          "en": "The radio",
          "pl": "Radio"
        }
      }
    ],
    "slots": [
      {
        "id": "slot_telephone",
        "emoji": "🗣️",
        "label": {
          "uk": "Александер Грем Белл",
          "en": "Alexander Graham Bell",
          "pl": "Alexander Graham Bell"
        }
      },
      {
        "id": "slot_writing",
        "emoji": "🧱",
        "label": {
          "uk": "шумери, Стародавня Месопотамія",
          "en": "the Sumerians, Ancient Mesopotamia",
          "pl": "Sumerowie, starożytna Mezopotamia"
        }
      },
      {
        "id": "slot_radio",
        "emoji": "📡",
        "label": {
          "uk": "Гульєльмо Марконі",
          "en": "Guglielmo Marconi",
          "pl": "Guglielmo Marconi"
        }
      }
    ],
    "pairs": {
      "writing": "slot_writing",
      "telephone": "slot_telephone",
      "radio": "slot_radio"
    },
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Згадай, хто придумав кожну річ і в якій країні.",
          "en": "Think who thought up each thing and in which country.",
          "pl": "Pomyśl, kto wymyślił każdą rzecz i w jakim kraju."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей винахід дозволив записувати слова, щоб їх прочитали згодом.",
          "en": "This invention let people write words down to be read later.",
          "pl": "Ten wynalazek pozwolił zapisywać słowa, by przeczytać je później."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:writing,slot_writing",
        "text": {
          "uk": "Перша пара світиться: Писемність — шумери, Стародавня Месопотамія.",
          "en": "The first pair is glowing: Writing — the Sumerians, Ancient Mesopotamia.",
          "pl": "Pierwsza para świeci: Pismo — Sumerowie, starożytna Mezopotamia."
        }
      }
    ]
  },
  {
    "id": "T0164",
    "key": "world_inv:chrono_writing_lightning_rod_bicycle",
    "level": 32,
    "category": "ancient_mechanics",
    "mechanic": "UI_CHRONO_SEQUENCE",
    "prompt": {
      "uk": "Розстав винаходи на часовій лінії: від найдавнішого до найновішого",
      "en": "Place the inventions on the timeline from the earliest to the latest",
      "pl": "Ułóż wynalazki na osi czasu: od najdawniejszego do najnowszego"
    },
    "timelineTheme": "history_portal",
    "ends": {
      "uk": [
        "Найдавніше",
        "Найновіше"
      ],
      "en": [
        "Earliest",
        "Latest"
      ],
      "pl": [
        "Najdawniej",
        "Najnowsze"
      ]
    },
    "cards": [
      {
        "id": "writing",
        "emoji": "✍️",
        "label": {
          "uk": "Писемність",
          "en": "Writing",
          "pl": "Pismo"
        }
      },
      {
        "id": "lightning_rod",
        "emoji": "⚡",
        "label": {
          "uk": "Громовідвід",
          "en": "The lightning rod",
          "pl": "Piorunochron"
        }
      },
      {
        "id": "bicycle",
        "emoji": "🚲",
        "label": {
          "uk": "Велосипед",
          "en": "The bicycle",
          "pl": "Rower"
        }
      }
    ],
    "initial": [
      "lightning_rod",
      "writing",
      "bicycle"
    ],
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, що з’явилося найдавніше, а що — найпізніше.",
          "en": "Think which came first and which came last.",
          "pl": "Pomyśl, co pojawiło się najdawniej, a co najpóźniej."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Роки винаходу: Громовідвід — 1752, Писемність — бл. 3200 р. до н. е., Велосипед — 1817.",
          "en": "Years of invention: The lightning rod — 1752, Writing — c. 3200 BC, The bicycle — 1817.",
          "pl": "Lata wynalezienia: Piorunochron — 1752, Pismo — ok. 3200 p.n.e., Rower — 1817."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:slot_1,writing",
        "text": {
          "uk": "Перша картка на осі — Писемність.",
          "en": "The first card on the timeline is Writing.",
          "pl": "Pierwsza karta na osi to Pismo."
        }
      }
    ]
  },
  {
    "id": "T0165",
    "key": "world_inv:sort_writing",
    "level": 32,
    "category": "communication_media",
    "mechanic": "UI_SORTER_BINS",
    "prompt": {
      "uk": "У яку скриньку покласти картку «Писемність»?",
      "en": "Which box does the card “Writing” go in?",
      "pl": "Do którego pudełka włożyć kartę „Pismo”?"
    },
    "item": {
      "id": "writing",
      "emoji": "✍️",
      "label": {
        "uk": "Писемність",
        "en": "Writing",
        "pl": "Pismo"
      }
    },
    "bins": [
      {
        "id": "move",
        "emoji": "🚗",
        "label": {
          "uk": "Транспорт і подорожі",
          "en": "Transport and travel",
          "pl": "Transport i podróże"
        }
      },
      {
        "id": "talk",
        "emoji": "📞",
        "label": {
          "uk": "Зв’язок і знання",
          "en": "Communication and knowledge",
          "pl": "Łączność i wiedza"
        }
      },
      {
        "id": "see",
        "emoji": "🔬",
        "label": {
          "uk": "Наука й вимірювання",
          "en": "Science and measuring",
          "pl": "Nauka i pomiary"
        }
      },
      {
        "id": "home",
        "emoji": "🏠",
        "label": {
          "uk": "Дім і енергія",
          "en": "Home and energy",
          "pl": "Dom i energia"
        }
      }
    ],
    "correctBinId": "talk",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, для чого цей винахід потрібен людям.",
          "en": "Think what people use this invention for.",
          "pl": "Pomyśl, do czego ludzie używają tego wynalazku."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей винахід дозволив записувати слова, щоб їх прочитали згодом.",
          "en": "This invention let people write words down to be read later.",
          "pl": "Ten wynalazek pozwolił zapisywać słowa, by przeczytać je później."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": null,
        "text": {
          "uk": "Цей винахід — у скриньці «Зв’язок і знання».",
          "en": "This invention goes in the box “Communication and knowledge”.",
          "pl": "Ten wynalazek trafia do pudełka „Łączność i wiedza”."
        }
      }
    ]
  }
]
```

## Рівень 33 — Пароплав
```json
[
  {
    "id": "T0166",
    "key": "world_inv:mystery_steamboat",
    "level": 33,
    "category": "energy_transport",
    "mechanic": "UI_MYSTERY_CASE",
    "caseTheme": "suitcase",
    "prompt": {
      "uk": "Відкрий валізу винахідника: на який винахід указують ці три підказки?",
      "en": "Open the inventor’s case: which invention do these three clues point to?",
      "pl": "Otwórz walizkę wynalazcy: na jaki wynalazek wskazują te trzy poszlaki?"
    },
    "clues": [
      {
        "id": "clue_1",
        "emoji": "🛞",
        "label": {
          "uk": "Великі гребні колеса",
          "en": "Big paddle wheels",
          "pl": "Duże koła łopatkowe"
        }
      },
      {
        "id": "clue_2",
        "emoji": "💨",
        "label": {
          "uk": "Димар із парою",
          "en": "A funnel with steam",
          "pl": "Komin z parą"
        }
      },
      {
        "id": "clue_3",
        "emoji": "🏞️",
        "label": {
          "uk": "Річка Гудзон",
          "en": "The Hudson River",
          "pl": "Rzeka Hudson"
        }
      }
    ],
    "options": [
      {
        "id": "tractor",
        "emoji": "🚜",
        "label": {
          "uk": "Трактор",
          "en": "The tractor",
          "pl": "Traktor"
        }
      },
      {
        "id": "battery",
        "emoji": "🔋",
        "label": {
          "uk": "Батарейка",
          "en": "The battery",
          "pl": "Bateria"
        }
      },
      {
        "id": "smartphone",
        "emoji": "📱",
        "label": {
          "uk": "Смартфон із сенсорним екраном",
          "en": "The touchscreen smartphone",
          "pl": "Smartfon z ekranem dotykowym"
        }
      },
      {
        "id": "steamboat",
        "emoji": "🛳️",
        "label": {
          "uk": "Пароплав",
          "en": "The steamboat",
          "pl": "Parowiec"
        }
      },
      {
        "id": "metro",
        "emoji": "🚇",
        "label": {
          "uk": "Метро",
          "en": "The underground railway",
          "pl": "Metro"
        }
      },
      {
        "id": "writing",
        "emoji": "✍️",
        "label": {
          "uk": "Писемність",
          "en": "Writing",
          "pl": "Pismo"
        }
      },
      {
        "id": "washing",
        "emoji": "🫧",
        "label": {
          "uk": "Електрична пральна машина",
          "en": "The electric washing machine",
          "pl": "Elektryczna pralka"
        }
      },
      {
        "id": "telegraph",
        "emoji": "📠",
        "label": {
          "uk": "Телеграф",
          "en": "The telegraph",
          "pl": "Telegraf"
        }
      },
      {
        "id": "steam_engine",
        "emoji": "⚙️",
        "label": {
          "uk": "Парова машина",
          "en": "The steam engine",
          "pl": "Maszyna parowa"
        }
      }
    ],
    "correctId": "steamboat",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:clue_1",
        "text": {
          "uk": "Це судно рухалося завдяки паровій машині.",
          "en": "This boat moved by the power of a steam engine.",
          "pl": "Ten statek poruszał się dzięki maszynie parowej."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "pulse:clue_2,clue_3",
        "text": {
          "uk": "У 1807 році пароплав Фултона поплив річкою Гудзон.",
          "en": "In 1807 Fulton’s steamboat sailed on the Hudson River.",
          "pl": "W 1807 roku parowiec Fultona popłynął rzeką Hudson."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Пароплав.",
          "en": "Four cards are left — The steamboat is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Parowiec."
        }
      }
    ]
  },
  {
    "id": "T0167",
    "key": "world_inv:what_steamboat",
    "level": 33,
    "category": "energy_transport",
    "mechanic": "UI_GRID_CHOICE",
    "prompt": {
      "uk": "Який винахід пов’язаний із цим: Роберт Фултон?",
      "en": "Which invention goes with this: Robert Fulton?",
      "pl": "Który wynalazek wiąże się z tym: Robert Fulton?"
    },
    "options": [
      {
        "id": "telegraph",
        "emoji": "📠",
        "label": {
          "uk": "Телеграф",
          "en": "The telegraph",
          "pl": "Telegraf"
        }
      },
      {
        "id": "steamboat",
        "emoji": "🛳️",
        "label": {
          "uk": "Пароплав",
          "en": "The steamboat",
          "pl": "Parowiec"
        }
      },
      {
        "id": "tractor",
        "emoji": "🚜",
        "label": {
          "uk": "Трактор",
          "en": "The tractor",
          "pl": "Traktor"
        }
      },
      {
        "id": "steam_engine",
        "emoji": "⚙️",
        "label": {
          "uk": "Парова машина",
          "en": "The steam engine",
          "pl": "Maszyna parowa"
        }
      },
      {
        "id": "smartphone",
        "emoji": "📱",
        "label": {
          "uk": "Смартфон із сенсорним екраном",
          "en": "The touchscreen smartphone",
          "pl": "Smartfon z ekranem dotykowym"
        }
      },
      {
        "id": "metro",
        "emoji": "🚇",
        "label": {
          "uk": "Метро",
          "en": "The underground railway",
          "pl": "Metro"
        }
      },
      {
        "id": "battery",
        "emoji": "🔋",
        "label": {
          "uk": "Батарейка",
          "en": "The battery",
          "pl": "Bateria"
        }
      },
      {
        "id": "writing",
        "emoji": "✍️",
        "label": {
          "uk": "Писемність",
          "en": "Writing",
          "pl": "Pismo"
        }
      },
      {
        "id": "washing",
        "emoji": "🫧",
        "label": {
          "uk": "Електрична пральна машина",
          "en": "The electric washing machine",
          "pl": "Elektryczna pralka"
        }
      }
    ],
    "correctId": "steamboat",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Це судно рухалося завдяки паровій машині.",
          "en": "This boat moved by the power of a steam engine.",
          "pl": "Ten statek poruszał się dzięki maszynie parowej."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "У 1807 році пароплав Фултона поплив річкою Гудзон.",
          "en": "In 1807 Fulton’s steamboat sailed on the Hudson River.",
          "pl": "W 1807 roku parowiec Fultona popłynął rzeką Hudson."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Пароплав.",
          "en": "Four cards are left — The steamboat is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Parowiec."
        }
      }
    ]
  },
  {
    "id": "T0168",
    "key": "world_inv:match_barometer_smartphone_steamboat",
    "level": 33,
    "category": "energy_transport",
    "mechanic": "UI_DRAG_MATCH",
    "prompt": {
      "uk": "З’єднай кожен винахід із тим, хто чи де його придумав",
      "en": "Match each invention with who or where it was thought up",
      "pl": "Połącz każdy wynalazek z tym, kto lub gdzie go wymyślił"
    },
    "items": [
      {
        "id": "steamboat",
        "emoji": "🛳️",
        "label": {
          "uk": "Пароплав",
          "en": "The steamboat",
          "pl": "Parowiec"
        }
      },
      {
        "id": "smartphone",
        "emoji": "📱",
        "label": {
          "uk": "Смартфон із сенсорним екраном",
          "en": "The touchscreen smartphone",
          "pl": "Smartfon z ekranem dotykowym"
        }
      },
      {
        "id": "barometer",
        "emoji": "🌦️",
        "label": {
          "uk": "Барометр",
          "en": "The barometer",
          "pl": "Barometr"
        }
      }
    ],
    "slots": [
      {
        "id": "slot_smartphone",
        "emoji": "👆",
        "label": {
          "uk": "компанія Apple, iPhone",
          "en": "the company Apple, the iPhone",
          "pl": "firma Apple, iPhone"
        }
      },
      {
        "id": "slot_barometer",
        "emoji": "🧪",
        "label": {
          "uk": "Еванджеліста Торрічеллі",
          "en": "Evangelista Torricelli",
          "pl": "Evangelista Torricelli"
        }
      },
      {
        "id": "slot_steamboat",
        "emoji": "🛞",
        "label": {
          "uk": "Роберт Фултон",
          "en": "Robert Fulton",
          "pl": "Robert Fulton"
        }
      }
    ],
    "pairs": {
      "steamboat": "slot_steamboat",
      "smartphone": "slot_smartphone",
      "barometer": "slot_barometer"
    },
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Згадай, хто придумав кожну річ і в якій країні.",
          "en": "Think who thought up each thing and in which country.",
          "pl": "Pomyśl, kto wymyślił każdą rzecz i w jakim kraju."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Це судно рухалося завдяки паровій машині.",
          "en": "This boat moved by the power of a steam engine.",
          "pl": "Ten statek poruszał się dzięki maszynie parowej."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:steamboat,slot_steamboat",
        "text": {
          "uk": "Перша пара світиться: Пароплав — Роберт Фултон.",
          "en": "The first pair is glowing: The steamboat — Robert Fulton.",
          "pl": "Pierwsza para świeci: Parowiec — Robert Fulton."
        }
      }
    ]
  },
  {
    "id": "T0169",
    "key": "world_inv:chrono_microscope_steamboat_xray",
    "level": 33,
    "category": "ancient_mechanics",
    "mechanic": "UI_CHRONO_SEQUENCE",
    "prompt": {
      "uk": "Розстав винаходи на часовій лінії: від найдавнішого до найновішого",
      "en": "Place the inventions on the timeline from the earliest to the latest",
      "pl": "Ułóż wynalazki na osi czasu: od najdawniejszego do najnowszego"
    },
    "timelineTheme": "history_portal",
    "ends": {
      "uk": [
        "Найдавніше",
        "Найновіше"
      ],
      "en": [
        "Earliest",
        "Latest"
      ],
      "pl": [
        "Najdawniej",
        "Najnowsze"
      ]
    },
    "cards": [
      {
        "id": "microscope",
        "emoji": "🔬",
        "label": {
          "uk": "Мікроскоп",
          "en": "The microscope",
          "pl": "Mikroskop"
        }
      },
      {
        "id": "steamboat",
        "emoji": "🛳️",
        "label": {
          "uk": "Пароплав",
          "en": "The steamboat",
          "pl": "Parowiec"
        }
      },
      {
        "id": "xray",
        "emoji": "🩻",
        "label": {
          "uk": "Рентгенівський знімок",
          "en": "The X-ray",
          "pl": "Zdjęcie rentgenowskie"
        }
      }
    ],
    "initial": [
      "xray",
      "microscope",
      "steamboat"
    ],
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, що з’явилося найдавніше, а що — найпізніше.",
          "en": "Think which came first and which came last.",
          "pl": "Pomyśl, co pojawiło się najdawniej, a co najpóźniej."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Роки винаходу: Рентгенівський знімок — 1895, Мікроскоп — бл. 1590, Пароплав — 1807.",
          "en": "Years of invention: The X-ray — 1895, The microscope — c. 1590, The steamboat — 1807.",
          "pl": "Lata wynalezienia: Zdjęcie rentgenowskie — 1895, Mikroskop — ok. 1590, Parowiec — 1807."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:slot_1,microscope",
        "text": {
          "uk": "Перша картка на осі — Мікроскоп.",
          "en": "The first card on the timeline is The microscope.",
          "pl": "Pierwsza karta na osi to Mikroskop."
        }
      }
    ]
  },
  {
    "id": "T0170",
    "key": "world_inv:sort_steamboat",
    "level": 33,
    "category": "energy_transport",
    "mechanic": "UI_SORTER_BINS",
    "prompt": {
      "uk": "У яку скриньку покласти картку «Пароплав»?",
      "en": "Which box does the card “The steamboat” go in?",
      "pl": "Do którego pudełka włożyć kartę „Parowiec”?"
    },
    "item": {
      "id": "steamboat",
      "emoji": "🛳️",
      "label": {
        "uk": "Пароплав",
        "en": "The steamboat",
        "pl": "Parowiec"
      }
    },
    "bins": [
      {
        "id": "move",
        "emoji": "🚗",
        "label": {
          "uk": "Транспорт і подорожі",
          "en": "Transport and travel",
          "pl": "Transport i podróże"
        }
      },
      {
        "id": "talk",
        "emoji": "📞",
        "label": {
          "uk": "Зв’язок і знання",
          "en": "Communication and knowledge",
          "pl": "Łączność i wiedza"
        }
      },
      {
        "id": "see",
        "emoji": "🔬",
        "label": {
          "uk": "Наука й вимірювання",
          "en": "Science and measuring",
          "pl": "Nauka i pomiary"
        }
      },
      {
        "id": "home",
        "emoji": "🏠",
        "label": {
          "uk": "Дім і енергія",
          "en": "Home and energy",
          "pl": "Dom i energia"
        }
      }
    ],
    "correctBinId": "move",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, для чого цей винахід потрібен людям.",
          "en": "Think what people use this invention for.",
          "pl": "Pomyśl, do czego ludzie używają tego wynalazku."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Це судно рухалося завдяки паровій машині.",
          "en": "This boat moved by the power of a steam engine.",
          "pl": "Ten statek poruszał się dzięki maszynie parowej."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": null,
        "text": {
          "uk": "Цей винахід — у скриньці «Транспорт і подорожі».",
          "en": "This invention goes in the box “Transport and travel”.",
          "pl": "Ten wynalazek trafia do pudełka „Transport i podróże”."
        }
      }
    ]
  }
]
```

## Рівень 34 — Годинник із маятником
```json
[
  {
    "id": "T0171",
    "key": "world_inv:mystery_pendulum_clock",
    "level": 34,
    "category": "medicine_science_it",
    "mechanic": "UI_MYSTERY_CASE",
    "caseTheme": "lab",
    "prompt": {
      "uk": "Відкрий валізу винахідника: на який винахід указують ці три підказки?",
      "en": "Open the inventor’s case: which invention do these three clues point to?",
      "pl": "Otwórz walizkę wynalazcy: na jaki wynalazek wskazują te trzy poszlaki?"
    },
    "clues": [
      {
        "id": "clue_1",
        "emoji": "〰️",
        "label": {
          "uk": "Маятник, що гойдається",
          "en": "A swinging pendulum",
          "pl": "Kołyszące się wahadło"
        }
      },
      {
        "id": "clue_2",
        "emoji": "⏱️",
        "label": {
          "uk": "Точний хід",
          "en": "Keeping exact time",
          "pl": "Dokładny chód"
        }
      },
      {
        "id": "clue_3",
        "emoji": "🔭",
        "label": {
          "uk": "Астроном із Нідерландів",
          "en": "An astronomer from the Netherlands",
          "pl": "Astronom z Holandii"
        }
      }
    ],
    "options": [
      {
        "id": "metro",
        "emoji": "🚇",
        "label": {
          "uk": "Метро",
          "en": "The underground railway",
          "pl": "Metro"
        }
      },
      {
        "id": "tractor",
        "emoji": "🚜",
        "label": {
          "uk": "Трактор",
          "en": "The tractor",
          "pl": "Traktor"
        }
      },
      {
        "id": "steamboat",
        "emoji": "🛳️",
        "label": {
          "uk": "Пароплав",
          "en": "The steamboat",
          "pl": "Parowiec"
        }
      },
      {
        "id": "smartphone",
        "emoji": "📱",
        "label": {
          "uk": "Смартфон із сенсорним екраном",
          "en": "The touchscreen smartphone",
          "pl": "Smartfon z ekranem dotykowym"
        }
      },
      {
        "id": "battery",
        "emoji": "🔋",
        "label": {
          "uk": "Батарейка",
          "en": "The battery",
          "pl": "Bateria"
        }
      },
      {
        "id": "writing",
        "emoji": "✍️",
        "label": {
          "uk": "Писемність",
          "en": "Writing",
          "pl": "Pismo"
        }
      },
      {
        "id": "washing",
        "emoji": "🫧",
        "label": {
          "uk": "Електрична пральна машина",
          "en": "The electric washing machine",
          "pl": "Elektryczna pralka"
        }
      },
      {
        "id": "pendulum_clock",
        "emoji": "🕰️",
        "label": {
          "uk": "Годинник із маятником",
          "en": "The pendulum clock",
          "pl": "Zegar wahadłowy"
        }
      },
      {
        "id": "telegraph",
        "emoji": "📠",
        "label": {
          "uk": "Телеграф",
          "en": "The telegraph",
          "pl": "Telegraf"
        }
      }
    ],
    "correctId": "pendulum_clock",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:clue_1",
        "text": {
          "uk": "У цьому годиннику гойдається маятник.",
          "en": "In this clock a pendulum swings.",
          "pl": "W tym zegarze kołysze się wahadło."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "pulse:clue_2,clue_3",
        "text": {
          "uk": "Нідерландський учений Гюйгенс зробив його в 1656 році.",
          "en": "The Dutch scientist Huygens made it in 1656.",
          "pl": "Holenderski uczony Huygens zrobił go w 1656 roku."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Годинник із маятником.",
          "en": "Four cards are left — The pendulum clock is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Zegar wahadłowy."
        }
      }
    ]
  },
  {
    "id": "T0172",
    "key": "world_inv:what_pendulum_clock",
    "level": 34,
    "category": "medicine_science_it",
    "mechanic": "UI_GRID_CHOICE",
    "prompt": {
      "uk": "Який винахід пов’язаний із цим: Християн Гюйгенс?",
      "en": "Which invention goes with this: Christiaan Huygens?",
      "pl": "Który wynalazek wiąże się z tym: Christiaan Huygens?"
    },
    "options": [
      {
        "id": "washing",
        "emoji": "🫧",
        "label": {
          "uk": "Електрична пральна машина",
          "en": "The electric washing machine",
          "pl": "Elektryczna pralka"
        }
      },
      {
        "id": "smartphone",
        "emoji": "📱",
        "label": {
          "uk": "Смартфон із сенсорним екраном",
          "en": "The touchscreen smartphone",
          "pl": "Smartfon z ekranem dotykowym"
        }
      },
      {
        "id": "writing",
        "emoji": "✍️",
        "label": {
          "uk": "Писемність",
          "en": "Writing",
          "pl": "Pismo"
        }
      },
      {
        "id": "metro",
        "emoji": "🚇",
        "label": {
          "uk": "Метро",
          "en": "The underground railway",
          "pl": "Metro"
        }
      },
      {
        "id": "pendulum_clock",
        "emoji": "🕰️",
        "label": {
          "uk": "Годинник із маятником",
          "en": "The pendulum clock",
          "pl": "Zegar wahadłowy"
        }
      },
      {
        "id": "tractor",
        "emoji": "🚜",
        "label": {
          "uk": "Трактор",
          "en": "The tractor",
          "pl": "Traktor"
        }
      },
      {
        "id": "steamboat",
        "emoji": "🛳️",
        "label": {
          "uk": "Пароплав",
          "en": "The steamboat",
          "pl": "Parowiec"
        }
      },
      {
        "id": "battery",
        "emoji": "🔋",
        "label": {
          "uk": "Батарейка",
          "en": "The battery",
          "pl": "Bateria"
        }
      },
      {
        "id": "telegraph",
        "emoji": "📠",
        "label": {
          "uk": "Телеграф",
          "en": "The telegraph",
          "pl": "Telegraf"
        }
      }
    ],
    "correctId": "pendulum_clock",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "У цьому годиннику гойдається маятник.",
          "en": "In this clock a pendulum swings.",
          "pl": "W tym zegarze kołysze się wahadło."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Нідерландський учений Гюйгенс зробив його в 1656 році.",
          "en": "The Dutch scientist Huygens made it in 1656.",
          "pl": "Holenderski uczony Huygens zrobił go w 1656 roku."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Годинник із маятником.",
          "en": "Four cards are left — The pendulum clock is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Zegar wahadłowy."
        }
      }
    ]
  },
  {
    "id": "T0173",
    "key": "world_inv:match_microscope_pendulum_clock_sewing",
    "level": 34,
    "category": "medicine_science_it",
    "mechanic": "UI_DRAG_MATCH",
    "prompt": {
      "uk": "З’єднай кожен винахід із тим, хто чи де його придумав",
      "en": "Match each invention with who or where it was thought up",
      "pl": "Połącz każdy wynalazek z tym, kto lub gdzie go wymyślił"
    },
    "items": [
      {
        "id": "pendulum_clock",
        "emoji": "🕰️",
        "label": {
          "uk": "Годинник із маятником",
          "en": "The pendulum clock",
          "pl": "Zegar wahadłowy"
        }
      },
      {
        "id": "microscope",
        "emoji": "🔬",
        "label": {
          "uk": "Мікроскоп",
          "en": "The microscope",
          "pl": "Mikroskop"
        }
      },
      {
        "id": "sewing",
        "emoji": "🧵",
        "label": {
          "uk": "Швейна машинка",
          "en": "The sewing machine",
          "pl": "Maszyna do szycia"
        }
      }
    ],
    "slots": [
      {
        "id": "slot_pendulum_clock",
        "emoji": "〰️",
        "label": {
          "uk": "Християн Гюйгенс",
          "en": "Christiaan Huygens",
          "pl": "Christiaan Huygens"
        }
      },
      {
        "id": "slot_sewing",
        "emoji": "🪡",
        "label": {
          "uk": "Еліас Гоу",
          "en": "Elias Howe",
          "pl": "Elias Howe"
        }
      },
      {
        "id": "slot_microscope",
        "emoji": "🔍",
        "label": {
          "uk": "майстри окулярів із Нідерландів",
          "en": "spectacle makers in the Netherlands",
          "pl": "holenderscy wytwórcy okularów"
        }
      }
    ],
    "pairs": {
      "pendulum_clock": "slot_pendulum_clock",
      "microscope": "slot_microscope",
      "sewing": "slot_sewing"
    },
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Згадай, хто придумав кожну річ і в якій країні.",
          "en": "Think who thought up each thing and in which country.",
          "pl": "Pomyśl, kto wymyślił każdą rzecz i w jakim kraju."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "У цьому годиннику гойдається маятник.",
          "en": "In this clock a pendulum swings.",
          "pl": "W tym zegarze kołysze się wahadło."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:pendulum_clock,slot_pendulum_clock",
        "text": {
          "uk": "Перша пара світиться: Годинник із маятником — Християн Гюйгенс.",
          "en": "The first pair is glowing: The pendulum clock — Christiaan Huygens.",
          "pl": "Pierwsza para świeci: Zegar wahadłowy — Christiaan Huygens."
        }
      }
    ]
  },
  {
    "id": "T0174",
    "key": "world_inv:chrono_abacus_pendulum_clock_steam_engine",
    "level": 34,
    "category": "ancient_mechanics",
    "mechanic": "UI_CHRONO_SEQUENCE",
    "prompt": {
      "uk": "Розстав винаходи на часовій лінії: від найдавнішого до найновішого",
      "en": "Place the inventions on the timeline from the earliest to the latest",
      "pl": "Ułóż wynalazki na osi czasu: od najdawniejszego do najnowszego"
    },
    "timelineTheme": "history_portal",
    "ends": {
      "uk": [
        "Найдавніше",
        "Найновіше"
      ],
      "en": [
        "Earliest",
        "Latest"
      ],
      "pl": [
        "Najdawniej",
        "Najnowsze"
      ]
    },
    "cards": [
      {
        "id": "abacus",
        "emoji": "🧮",
        "label": {
          "uk": "Абак",
          "en": "The abacus",
          "pl": "Abakus"
        }
      },
      {
        "id": "pendulum_clock",
        "emoji": "🕰️",
        "label": {
          "uk": "Годинник із маятником",
          "en": "The pendulum clock",
          "pl": "Zegar wahadłowy"
        }
      },
      {
        "id": "steam_engine",
        "emoji": "⚙️",
        "label": {
          "uk": "Парова машина",
          "en": "The steam engine",
          "pl": "Maszyna parowa"
        }
      }
    ],
    "initial": [
      "pendulum_clock",
      "abacus",
      "steam_engine"
    ],
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, що з’явилося найдавніше, а що — найпізніше.",
          "en": "Think which came first and which came last.",
          "pl": "Pomyśl, co pojawiło się najdawniej, a co najpóźniej."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Роки винаходу: Годинник із маятником — 1656, Абак — бл. 2500 р. до н. е., Парова машина — 1769.",
          "en": "Years of invention: The pendulum clock — 1656, The abacus — c. 2500 BC, The steam engine — 1769.",
          "pl": "Lata wynalezienia: Zegar wahadłowy — 1656, Abakus — ok. 2500 p.n.e., Maszyna parowa — 1769."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:slot_1,abacus",
        "text": {
          "uk": "Перша картка на осі — Абак.",
          "en": "The first card on the timeline is The abacus.",
          "pl": "Pierwsza karta na osi to Abakus."
        }
      }
    ]
  },
  {
    "id": "T0175",
    "key": "world_inv:sort_pendulum_clock",
    "level": 34,
    "category": "medicine_science_it",
    "mechanic": "UI_SORTER_BINS",
    "prompt": {
      "uk": "У яку скриньку покласти картку «Годинник із маятником»?",
      "en": "Which box does the card “The pendulum clock” go in?",
      "pl": "Do którego pudełka włożyć kartę „Zegar wahadłowy”?"
    },
    "item": {
      "id": "pendulum_clock",
      "emoji": "🕰️",
      "label": {
        "uk": "Годинник із маятником",
        "en": "The pendulum clock",
        "pl": "Zegar wahadłowy"
      }
    },
    "bins": [
      {
        "id": "move",
        "emoji": "🚗",
        "label": {
          "uk": "Транспорт і подорожі",
          "en": "Transport and travel",
          "pl": "Transport i podróże"
        }
      },
      {
        "id": "talk",
        "emoji": "📞",
        "label": {
          "uk": "Зв’язок і знання",
          "en": "Communication and knowledge",
          "pl": "Łączność i wiedza"
        }
      },
      {
        "id": "see",
        "emoji": "🔬",
        "label": {
          "uk": "Наука й вимірювання",
          "en": "Science and measuring",
          "pl": "Nauka i pomiary"
        }
      },
      {
        "id": "home",
        "emoji": "🏠",
        "label": {
          "uk": "Дім і енергія",
          "en": "Home and energy",
          "pl": "Dom i energia"
        }
      }
    ],
    "correctBinId": "see",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, для чого цей винахід потрібен людям.",
          "en": "Think what people use this invention for.",
          "pl": "Pomyśl, do czego ludzie używają tego wynalazku."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "У цьому годиннику гойдається маятник.",
          "en": "In this clock a pendulum swings.",
          "pl": "W tym zegarze kołysze się wahadło."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": null,
        "text": {
          "uk": "Цей винахід — у скриньці «Наука й вимірювання».",
          "en": "This invention goes in the box “Science and measuring”.",
          "pl": "Ten wynalazek trafia do pudełka „Nauka i pomiary”."
        }
      }
    ]
  }
]
```

## Рівень 35 — Застібка-блискавка
```json
[
  {
    "id": "T0176",
    "key": "world_inv:mystery_zipper",
    "level": 35,
    "category": "ancient_mechanics",
    "mechanic": "UI_MYSTERY_CASE",
    "caseTheme": "lab",
    "prompt": {
      "uk": "Відкрий валізу винахідника: на який винахід указують ці три підказки?",
      "en": "Open the inventor’s case: which invention do these three clues point to?",
      "pl": "Otwórz walizkę wynalazcy: na jaki wynalazek wskazują te trzy poszlaki?"
    },
    "clues": [
      {
        "id": "clue_1",
        "emoji": "🧥",
        "label": {
          "uk": "Куртка",
          "en": "A jacket",
          "pl": "Kurtka"
        }
      },
      {
        "id": "clue_2",
        "emoji": "🦷",
        "label": {
          "uk": "Маленькі металеві зубчики",
          "en": "Little metal teeth",
          "pl": "Małe metalowe ząbki"
        }
      },
      {
        "id": "clue_3",
        "emoji": "⬆️",
        "label": {
          "uk": "Бігунок, що їде вгору",
          "en": "A slider moving up",
          "pl": "Suwak jadący w górę"
        }
      }
    ],
    "options": [
      {
        "id": "writing",
        "emoji": "✍️",
        "label": {
          "uk": "Писемність",
          "en": "Writing",
          "pl": "Pismo"
        }
      },
      {
        "id": "pendulum_clock",
        "emoji": "🕰️",
        "label": {
          "uk": "Годинник із маятником",
          "en": "The pendulum clock",
          "pl": "Zegar wahadłowy"
        }
      },
      {
        "id": "steamboat",
        "emoji": "🛳️",
        "label": {
          "uk": "Пароплав",
          "en": "The steamboat",
          "pl": "Parowiec"
        }
      },
      {
        "id": "zipper",
        "emoji": "🤐",
        "label": {
          "uk": "Застібка-блискавка",
          "en": "The zip",
          "pl": "Zamek błyskawiczny"
        }
      },
      {
        "id": "telegraph",
        "emoji": "📠",
        "label": {
          "uk": "Телеграф",
          "en": "The telegraph",
          "pl": "Telegraf"
        }
      },
      {
        "id": "metro",
        "emoji": "🚇",
        "label": {
          "uk": "Метро",
          "en": "The underground railway",
          "pl": "Metro"
        }
      },
      {
        "id": "washing",
        "emoji": "🫧",
        "label": {
          "uk": "Електрична пральна машина",
          "en": "The electric washing machine",
          "pl": "Elektryczna pralka"
        }
      },
      {
        "id": "tractor",
        "emoji": "🚜",
        "label": {
          "uk": "Трактор",
          "en": "The tractor",
          "pl": "Traktor"
        }
      },
      {
        "id": "smartphone",
        "emoji": "📱",
        "label": {
          "uk": "Смартфон із сенсорним екраном",
          "en": "The touchscreen smartphone",
          "pl": "Smartfon z ekranem dotykowym"
        }
      }
    ],
    "correctId": "zipper",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:clue_1",
        "text": {
          "uk": "Цей винахід швидко застібає куртки й рюкзаки.",
          "en": "This invention quickly fastens jackets and backpacks.",
          "pl": "Ten wynalazek szybko zapina kurtki i plecaki."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "pulse:clue_2,clue_3",
        "text": {
          "uk": "У 1913 році Сундбек зробив її з маленьких зубчиків.",
          "en": "In 1913 Sundback made it from little interlocking teeth.",
          "pl": "W 1913 roku Sundback zrobił go z małych ząbków."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Застібка-блискавка.",
          "en": "Four cards are left — The zip is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Zamek błyskawiczny."
        }
      }
    ]
  },
  {
    "id": "T0177",
    "key": "world_inv:what_zipper",
    "level": 35,
    "category": "ancient_mechanics",
    "mechanic": "UI_GRID_CHOICE",
    "prompt": {
      "uk": "Який винахід пов’язаний із цим: Ґідеон Сундбек?",
      "en": "Which invention goes with this: Gideon Sundback?",
      "pl": "Który wynalazek wiąże się z tym: Gideon Sundback?"
    },
    "options": [
      {
        "id": "writing",
        "emoji": "✍️",
        "label": {
          "uk": "Писемність",
          "en": "Writing",
          "pl": "Pismo"
        }
      },
      {
        "id": "tractor",
        "emoji": "🚜",
        "label": {
          "uk": "Трактор",
          "en": "The tractor",
          "pl": "Traktor"
        }
      },
      {
        "id": "smartphone",
        "emoji": "📱",
        "label": {
          "uk": "Смартфон із сенсорним екраном",
          "en": "The touchscreen smartphone",
          "pl": "Smartfon z ekranem dotykowym"
        }
      },
      {
        "id": "metro",
        "emoji": "🚇",
        "label": {
          "uk": "Метро",
          "en": "The underground railway",
          "pl": "Metro"
        }
      },
      {
        "id": "washing",
        "emoji": "🫧",
        "label": {
          "uk": "Електрична пральна машина",
          "en": "The electric washing machine",
          "pl": "Elektryczna pralka"
        }
      },
      {
        "id": "steamboat",
        "emoji": "🛳️",
        "label": {
          "uk": "Пароплав",
          "en": "The steamboat",
          "pl": "Parowiec"
        }
      },
      {
        "id": "zipper",
        "emoji": "🤐",
        "label": {
          "uk": "Застібка-блискавка",
          "en": "The zip",
          "pl": "Zamek błyskawiczny"
        }
      },
      {
        "id": "pendulum_clock",
        "emoji": "🕰️",
        "label": {
          "uk": "Годинник із маятником",
          "en": "The pendulum clock",
          "pl": "Zegar wahadłowy"
        }
      },
      {
        "id": "telegraph",
        "emoji": "📠",
        "label": {
          "uk": "Телеграф",
          "en": "The telegraph",
          "pl": "Telegraf"
        }
      }
    ],
    "correctId": "zipper",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Цей винахід швидко застібає куртки й рюкзаки.",
          "en": "This invention quickly fastens jackets and backpacks.",
          "pl": "Ten wynalazek szybko zapina kurtki i plecaki."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "У 1913 році Сундбек зробив її з маленьких зубчиків.",
          "en": "In 1913 Sundback made it from little interlocking teeth.",
          "pl": "W 1913 roku Sundback zrobił go z małych ząbków."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Застібка-блискавка.",
          "en": "Four cards are left — The zip is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Zamek błyskawiczny."
        }
      }
    ]
  },
  {
    "id": "T0178",
    "key": "world_inv:match_mech_clock_printing_press_zipper",
    "level": 35,
    "category": "ancient_mechanics",
    "mechanic": "UI_DRAG_MATCH",
    "prompt": {
      "uk": "З’єднай кожен винахід із тим, хто чи де його придумав",
      "en": "Match each invention with who or where it was thought up",
      "pl": "Połącz każdy wynalazek z tym, kto lub gdzie go wymyślił"
    },
    "items": [
      {
        "id": "zipper",
        "emoji": "🤐",
        "label": {
          "uk": "Застібка-блискавка",
          "en": "The zip",
          "pl": "Zamek błyskawiczny"
        }
      },
      {
        "id": "printing_press",
        "emoji": "📖",
        "label": {
          "uk": "Друкарський верстат",
          "en": "The printing press",
          "pl": "Prasa drukarska"
        }
      },
      {
        "id": "mech_clock",
        "emoji": "🕰️",
        "label": {
          "uk": "Механічний годинник",
          "en": "The mechanical clock",
          "pl": "Zegar mechaniczny"
        }
      }
    ],
    "slots": [
      {
        "id": "slot_zipper",
        "emoji": "🧥",
        "label": {
          "uk": "Ґідеон Сундбек",
          "en": "Gideon Sundback",
          "pl": "Gideon Sundback"
        }
      },
      {
        "id": "slot_mech_clock",
        "emoji": "⚙️",
        "label": {
          "uk": "майстри середньовічної Європи",
          "en": "craftsmen of medieval Europe",
          "pl": "rzemieślnicy średniowiecznej Europy"
        }
      },
      {
        "id": "slot_printing_press",
        "emoji": "🔤",
        "label": {
          "uk": "Йоганн Гутенберг",
          "en": "Johannes Gutenberg",
          "pl": "Jan Gutenberg"
        }
      }
    ],
    "pairs": {
      "zipper": "slot_zipper",
      "printing_press": "slot_printing_press",
      "mech_clock": "slot_mech_clock"
    },
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Згадай, хто придумав кожну річ і в якій країні.",
          "en": "Think who thought up each thing and in which country.",
          "pl": "Pomyśl, kto wymyślił każdą rzecz i w jakim kraju."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей винахід швидко застібає куртки й рюкзаки.",
          "en": "This invention quickly fastens jackets and backpacks.",
          "pl": "Ten wynalazek szybko zapina kurtki i plecaki."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:zipper,slot_zipper",
        "text": {
          "uk": "Перша пара світиться: Застібка-блискавка — Ґідеон Сундбек.",
          "en": "The first pair is glowing: The zip — Gideon Sundback.",
          "pl": "Pierwsza para świeci: Zamek błyskawiczny — Gideon Sundback."
        }
      }
    ]
  },
  {
    "id": "T0179",
    "key": "world_inv:chrono_barometer_parachute_zipper",
    "level": 35,
    "category": "ancient_mechanics",
    "mechanic": "UI_CHRONO_SEQUENCE",
    "prompt": {
      "uk": "Розстав винаходи на часовій лінії: від найдавнішого до найновішого",
      "en": "Place the inventions on the timeline from the earliest to the latest",
      "pl": "Ułóż wynalazki na osi czasu: od najdawniejszego do najnowszego"
    },
    "timelineTheme": "history_portal",
    "ends": {
      "uk": [
        "Найдавніше",
        "Найновіше"
      ],
      "en": [
        "Earliest",
        "Latest"
      ],
      "pl": [
        "Najdawniej",
        "Najnowsze"
      ]
    },
    "cards": [
      {
        "id": "barometer",
        "emoji": "🌦️",
        "label": {
          "uk": "Барометр",
          "en": "The barometer",
          "pl": "Barometr"
        }
      },
      {
        "id": "parachute",
        "emoji": "🪂",
        "label": {
          "uk": "Парашут",
          "en": "The parachute",
          "pl": "Spadochron"
        }
      },
      {
        "id": "zipper",
        "emoji": "🤐",
        "label": {
          "uk": "Застібка-блискавка",
          "en": "The zip",
          "pl": "Zamek błyskawiczny"
        }
      }
    ],
    "initial": [
      "zipper",
      "parachute",
      "barometer"
    ],
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, що з’явилося найдавніше, а що — найпізніше.",
          "en": "Think which came first and which came last.",
          "pl": "Pomyśl, co pojawiło się najdawniej, a co najpóźniej."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Роки винаходу: Застібка-блискавка — 1913, Парашут — 1797, Барометр — 1643.",
          "en": "Years of invention: The zip — 1913, The parachute — 1797, The barometer — 1643.",
          "pl": "Lata wynalezienia: Zamek błyskawiczny — 1913, Spadochron — 1797, Barometr — 1643."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:slot_1,barometer",
        "text": {
          "uk": "Перша картка на осі — Барометр.",
          "en": "The first card on the timeline is The barometer.",
          "pl": "Pierwsza karta na osi to Barometr."
        }
      }
    ]
  },
  {
    "id": "T0180",
    "key": "world_inv:sort_zipper",
    "level": 35,
    "category": "ancient_mechanics",
    "mechanic": "UI_SORTER_BINS",
    "prompt": {
      "uk": "У яку скриньку покласти картку «Застібка-блискавка»?",
      "en": "Which box does the card “The zip” go in?",
      "pl": "Do którego pudełka włożyć kartę „Zamek błyskawiczny”?"
    },
    "item": {
      "id": "zipper",
      "emoji": "🤐",
      "label": {
        "uk": "Застібка-блискавка",
        "en": "The zip",
        "pl": "Zamek błyskawiczny"
      }
    },
    "bins": [
      {
        "id": "move",
        "emoji": "🚗",
        "label": {
          "uk": "Транспорт і подорожі",
          "en": "Transport and travel",
          "pl": "Transport i podróże"
        }
      },
      {
        "id": "talk",
        "emoji": "📞",
        "label": {
          "uk": "Зв’язок і знання",
          "en": "Communication and knowledge",
          "pl": "Łączność i wiedza"
        }
      },
      {
        "id": "see",
        "emoji": "🔬",
        "label": {
          "uk": "Наука й вимірювання",
          "en": "Science and measuring",
          "pl": "Nauka i pomiary"
        }
      },
      {
        "id": "home",
        "emoji": "🏠",
        "label": {
          "uk": "Дім і енергія",
          "en": "Home and energy",
          "pl": "Dom i energia"
        }
      }
    ],
    "correctBinId": "home",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, для чого цей винахід потрібен людям.",
          "en": "Think what people use this invention for.",
          "pl": "Pomyśl, do czego ludzie używają tego wynalazku."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей винахід швидко застібає куртки й рюкзаки.",
          "en": "This invention quickly fastens jackets and backpacks.",
          "pl": "Ten wynalazek szybko zapina kurtki i plecaki."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": null,
        "text": {
          "uk": "Цей винахід — у скриньці «Дім і енергія».",
          "en": "This invention goes in the box “Home and energy”.",
          "pl": "Ten wynalazek trafia do pudełka „Dom i energia”."
        }
      }
    ]
  }
]
```

## Рівень 36 — Гончарний круг
```json
[
  {
    "id": "T0181",
    "key": "world_inv:mystery_potters_wheel",
    "level": 36,
    "category": "ancient_mechanics",
    "mechanic": "UI_MYSTERY_CASE",
    "caseTheme": "lab",
    "prompt": {
      "uk": "Відкрий валізу винахідника: на який винахід указують ці три підказки?",
      "en": "Open the inventor’s case: which invention do these three clues point to?",
      "pl": "Otwórz walizkę wynalazcy: na jaki wynalazek wskazują te trzy poszlaki?"
    },
    "clues": [
      {
        "id": "clue_1",
        "emoji": "🌀",
        "label": {
          "uk": "Диск, що крутиться",
          "en": "A spinning disc",
          "pl": "Obracająca się tarcza"
        }
      },
      {
        "id": "clue_2",
        "emoji": "🤲",
        "label": {
          "uk": "Руки, що формують глину",
          "en": "Hands shaping clay",
          "pl": "Dłonie formujące glinę"
        }
      },
      {
        "id": "clue_3",
        "emoji": "🏺",
        "label": {
          "uk": "Рівний глечик",
          "en": "A smooth, even jug",
          "pl": "Gładki, równy dzban"
        }
      }
    ],
    "options": [
      {
        "id": "pendulum_clock",
        "emoji": "🕰️",
        "label": {
          "uk": "Годинник із маятником",
          "en": "The pendulum clock",
          "pl": "Zegar wahadłowy"
        }
      },
      {
        "id": "washing",
        "emoji": "🫧",
        "label": {
          "uk": "Електрична пральна машина",
          "en": "The electric washing machine",
          "pl": "Elektryczna pralka"
        }
      },
      {
        "id": "potters_wheel",
        "emoji": "🏺",
        "label": {
          "uk": "Гончарний круг",
          "en": "The potter’s wheel",
          "pl": "Koło garncarskie"
        }
      },
      {
        "id": "metro",
        "emoji": "🚇",
        "label": {
          "uk": "Метро",
          "en": "The underground railway",
          "pl": "Metro"
        }
      },
      {
        "id": "zipper",
        "emoji": "🤐",
        "label": {
          "uk": "Застібка-блискавка",
          "en": "The zip",
          "pl": "Zamek błyskawiczny"
        }
      },
      {
        "id": "writing",
        "emoji": "✍️",
        "label": {
          "uk": "Писемність",
          "en": "Writing",
          "pl": "Pismo"
        }
      },
      {
        "id": "steamboat",
        "emoji": "🛳️",
        "label": {
          "uk": "Пароплав",
          "en": "The steamboat",
          "pl": "Parowiec"
        }
      },
      {
        "id": "tractor",
        "emoji": "🚜",
        "label": {
          "uk": "Трактор",
          "en": "The tractor",
          "pl": "Traktor"
        }
      },
      {
        "id": "smartphone",
        "emoji": "📱",
        "label": {
          "uk": "Смартфон із сенсорним екраном",
          "en": "The touchscreen smartphone",
          "pl": "Smartfon z ekranem dotykowym"
        }
      }
    ],
    "correctId": "potters_wheel",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:clue_1",
        "text": {
          "uk": "На цьому винаході глина крутиться, а майстер її формує.",
          "en": "On this invention the clay spins while the potter shapes it.",
          "pl": "Na tym wynalazku glina się obraca, a garncarz ją formuje."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "pulse:clue_2,clue_3",
        "text": {
          "uk": "З ним глечики й миски виходили рівними й гарними.",
          "en": "With it jugs and bowls came out smooth and even.",
          "pl": "Dzięki niemu dzbany i miski wychodziły równe i ładne."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Гончарний круг.",
          "en": "Four cards are left — The potter’s wheel is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Koło garncarskie."
        }
      }
    ]
  },
  {
    "id": "T0182",
    "key": "world_inv:what_potters_wheel",
    "level": 36,
    "category": "ancient_mechanics",
    "mechanic": "UI_GRID_CHOICE",
    "prompt": {
      "uk": "Який винахід пов’язаний із цим: гончарі Близького Сходу?",
      "en": "Which invention goes with this: potters of the Middle East?",
      "pl": "Który wynalazek wiąże się z tym: garncarze Bliskiego Wschodu?"
    },
    "options": [
      {
        "id": "steamboat",
        "emoji": "🛳️",
        "label": {
          "uk": "Пароплав",
          "en": "The steamboat",
          "pl": "Parowiec"
        }
      },
      {
        "id": "zipper",
        "emoji": "🤐",
        "label": {
          "uk": "Застібка-блискавка",
          "en": "The zip",
          "pl": "Zamek błyskawiczny"
        }
      },
      {
        "id": "metro",
        "emoji": "🚇",
        "label": {
          "uk": "Метро",
          "en": "The underground railway",
          "pl": "Metro"
        }
      },
      {
        "id": "tractor",
        "emoji": "🚜",
        "label": {
          "uk": "Трактор",
          "en": "The tractor",
          "pl": "Traktor"
        }
      },
      {
        "id": "writing",
        "emoji": "✍️",
        "label": {
          "uk": "Писемність",
          "en": "Writing",
          "pl": "Pismo"
        }
      },
      {
        "id": "smartphone",
        "emoji": "📱",
        "label": {
          "uk": "Смартфон із сенсорним екраном",
          "en": "The touchscreen smartphone",
          "pl": "Smartfon z ekranem dotykowym"
        }
      },
      {
        "id": "potters_wheel",
        "emoji": "🏺",
        "label": {
          "uk": "Гончарний круг",
          "en": "The potter’s wheel",
          "pl": "Koło garncarskie"
        }
      },
      {
        "id": "washing",
        "emoji": "🫧",
        "label": {
          "uk": "Електрична пральна машина",
          "en": "The electric washing machine",
          "pl": "Elektryczna pralka"
        }
      },
      {
        "id": "pendulum_clock",
        "emoji": "🕰️",
        "label": {
          "uk": "Годинник із маятником",
          "en": "The pendulum clock",
          "pl": "Zegar wahadłowy"
        }
      }
    ],
    "correctId": "potters_wheel",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "На цьому винаході глина крутиться, а майстер її формує.",
          "en": "On this invention the clay spins while the potter shapes it.",
          "pl": "Na tym wynalazku glina się obraca, a garncarz ją formuje."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "З ним глечики й миски виходили рівними й гарними.",
          "en": "With it jugs and bowls came out smooth and even.",
          "pl": "Dzięki niemu dzbany i miski wychodziły równe i ładne."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Гончарний круг.",
          "en": "Four cards are left — The potter’s wheel is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Koło garncarskie."
        }
      }
    ]
  },
  {
    "id": "T0183",
    "key": "world_inv:match_lightning_rod_potters_wheel_tractor",
    "level": 36,
    "category": "ancient_mechanics",
    "mechanic": "UI_DRAG_MATCH",
    "prompt": {
      "uk": "З’єднай кожен винахід із тим, хто чи де його придумав",
      "en": "Match each invention with who or where it was thought up",
      "pl": "Połącz każdy wynalazek z tym, kto lub gdzie go wymyślił"
    },
    "items": [
      {
        "id": "potters_wheel",
        "emoji": "🏺",
        "label": {
          "uk": "Гончарний круг",
          "en": "The potter’s wheel",
          "pl": "Koło garncarskie"
        }
      },
      {
        "id": "lightning_rod",
        "emoji": "⚡",
        "label": {
          "uk": "Громовідвід",
          "en": "The lightning rod",
          "pl": "Piorunochron"
        }
      },
      {
        "id": "tractor",
        "emoji": "🚜",
        "label": {
          "uk": "Трактор",
          "en": "The tractor",
          "pl": "Traktor"
        }
      }
    ],
    "slots": [
      {
        "id": "slot_lightning_rod",
        "emoji": "🪁",
        "label": {
          "uk": "Бенджамін Франклін",
          "en": "Benjamin Franklin",
          "pl": "Benjamin Franklin"
        }
      },
      {
        "id": "slot_potters_wheel",
        "emoji": "🌀",
        "label": {
          "uk": "гончарі Близького Сходу",
          "en": "potters of the Middle East",
          "pl": "garncarze Bliskiego Wschodu"
        }
      },
      {
        "id": "slot_tractor",
        "emoji": "🌾",
        "label": {
          "uk": "Джон Фрьоліх",
          "en": "John Froelich",
          "pl": "John Froelich"
        }
      }
    ],
    "pairs": {
      "potters_wheel": "slot_potters_wheel",
      "lightning_rod": "slot_lightning_rod",
      "tractor": "slot_tractor"
    },
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Згадай, хто придумав кожну річ і в якій країні.",
          "en": "Think who thought up each thing and in which country.",
          "pl": "Pomyśl, kto wymyślił każdą rzecz i w jakim kraju."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "На цьому винаході глина крутиться, а майстер її формує.",
          "en": "On this invention the clay spins while the potter shapes it.",
          "pl": "Na tym wynalazku glina się obraca, a garncarz ją formuje."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:potters_wheel,slot_potters_wheel",
        "text": {
          "uk": "Перша пара світиться: Гончарний круг — гончарі Близького Сходу.",
          "en": "The first pair is glowing: The potter’s wheel — potters of the Middle East.",
          "pl": "Pierwsza para świeci: Koło garncarskie — garncarze Bliskiego Wschodu."
        }
      }
    ]
  },
  {
    "id": "T0184",
    "key": "world_inv:chrono_potters_wheel_abacus_metro",
    "level": 36,
    "category": "ancient_mechanics",
    "mechanic": "UI_CHRONO_SEQUENCE",
    "prompt": {
      "uk": "Розстав винаходи на часовій лінії: від найдавнішого до найновішого",
      "en": "Place the inventions on the timeline from the earliest to the latest",
      "pl": "Ułóż wynalazki na osi czasu: od najdawniejszego do najnowszego"
    },
    "timelineTheme": "history_portal",
    "ends": {
      "uk": [
        "Найдавніше",
        "Найновіше"
      ],
      "en": [
        "Earliest",
        "Latest"
      ],
      "pl": [
        "Najdawniej",
        "Najnowsze"
      ]
    },
    "cards": [
      {
        "id": "potters_wheel",
        "emoji": "🏺",
        "label": {
          "uk": "Гончарний круг",
          "en": "The potter’s wheel",
          "pl": "Koło garncarskie"
        }
      },
      {
        "id": "abacus",
        "emoji": "🧮",
        "label": {
          "uk": "Абак",
          "en": "The abacus",
          "pl": "Abakus"
        }
      },
      {
        "id": "metro",
        "emoji": "🚇",
        "label": {
          "uk": "Метро",
          "en": "The underground railway",
          "pl": "Metro"
        }
      }
    ],
    "initial": [
      "potters_wheel",
      "metro",
      "abacus"
    ],
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, що з’явилося найдавніше, а що — найпізніше.",
          "en": "Think which came first and which came last.",
          "pl": "Pomyśl, co pojawiło się najdawniej, a co najpóźniej."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Роки винаходу: Гончарний круг — бл. 3500 р. до н. е., Метро — 1863, Абак — бл. 2500 р. до н. е..",
          "en": "Years of invention: The potter’s wheel — c. 3500 BC, The underground railway — 1863, The abacus — c. 2500 BC.",
          "pl": "Lata wynalezienia: Koło garncarskie — ok. 3500 p.n.e., Metro — 1863, Abakus — ok. 2500 p.n.e.."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:slot_1,potters_wheel",
        "text": {
          "uk": "Перша картка на осі — Гончарний круг.",
          "en": "The first card on the timeline is The potter’s wheel.",
          "pl": "Pierwsza karta na osi to Koło garncarskie."
        }
      }
    ]
  },
  {
    "id": "T0185",
    "key": "world_inv:sort_potters_wheel",
    "level": 36,
    "category": "ancient_mechanics",
    "mechanic": "UI_SORTER_BINS",
    "prompt": {
      "uk": "У яку скриньку покласти картку «Гончарний круг»?",
      "en": "Which box does the card “The potter’s wheel” go in?",
      "pl": "Do którego pudełka włożyć kartę „Koło garncarskie”?"
    },
    "item": {
      "id": "potters_wheel",
      "emoji": "🏺",
      "label": {
        "uk": "Гончарний круг",
        "en": "The potter’s wheel",
        "pl": "Koło garncarskie"
      }
    },
    "bins": [
      {
        "id": "move",
        "emoji": "🚗",
        "label": {
          "uk": "Транспорт і подорожі",
          "en": "Transport and travel",
          "pl": "Transport i podróże"
        }
      },
      {
        "id": "talk",
        "emoji": "📞",
        "label": {
          "uk": "Зв’язок і знання",
          "en": "Communication and knowledge",
          "pl": "Łączność i wiedza"
        }
      },
      {
        "id": "see",
        "emoji": "🔬",
        "label": {
          "uk": "Наука й вимірювання",
          "en": "Science and measuring",
          "pl": "Nauka i pomiary"
        }
      },
      {
        "id": "home",
        "emoji": "🏠",
        "label": {
          "uk": "Дім і енергія",
          "en": "Home and energy",
          "pl": "Dom i energia"
        }
      }
    ],
    "correctBinId": "home",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, для чого цей винахід потрібен людям.",
          "en": "Think what people use this invention for.",
          "pl": "Pomyśl, do czego ludzie używają tego wynalazku."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "На цьому винаході глина крутиться, а майстер її формує.",
          "en": "On this invention the clay spins while the potter shapes it.",
          "pl": "Na tym wynalazku glina się obraca, a garncarz ją formuje."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": null,
        "text": {
          "uk": "Цей винахід — у скриньці «Дім і енергія».",
          "en": "This invention goes in the box “Home and energy”.",
          "pl": "Ten wynalazek trafia do pudełka „Dom i energia”."
        }
      }
    ]
  }
]
```

## Рівень 37 — Надувна шина
```json
[
  {
    "id": "T0186",
    "key": "world_inv:mystery_tyre",
    "level": 37,
    "category": "energy_transport",
    "mechanic": "UI_MYSTERY_CASE",
    "caseTheme": "suitcase",
    "prompt": {
      "uk": "Відкрий валізу винахідника: на який винахід указують ці три підказки?",
      "en": "Open the inventor’s case: which invention do these three clues point to?",
      "pl": "Otwórz walizkę wynalazcy: na jaki wynalazek wskazują te trzy poszlaki?"
    },
    "clues": [
      {
        "id": "clue_1",
        "emoji": "🚲",
        "label": {
          "uk": "Синів триколісний велосипед",
          "en": "His son’s tricycle",
          "pl": "Trójkołowy rowerek syna"
        }
      },
      {
        "id": "clue_2",
        "emoji": "💨",
        "label": {
          "uk": "Повітря всередині гуми",
          "en": "Air inside rubber",
          "pl": "Powietrze wewnątrz gumy"
        }
      },
      {
        "id": "clue_3",
        "emoji": "🛣️",
        "label": {
          "uk": "Їзда без трясіння",
          "en": "A smooth, gentle ride",
          "pl": "Jazda bez trzęsienia"
        }
      }
    ],
    "options": [
      {
        "id": "pendulum_clock",
        "emoji": "🕰️",
        "label": {
          "uk": "Годинник із маятником",
          "en": "The pendulum clock",
          "pl": "Zegar wahadłowy"
        }
      },
      {
        "id": "tractor",
        "emoji": "🚜",
        "label": {
          "uk": "Трактор",
          "en": "The tractor",
          "pl": "Traktor"
        }
      },
      {
        "id": "steamboat",
        "emoji": "🛳️",
        "label": {
          "uk": "Пароплав",
          "en": "The steamboat",
          "pl": "Parowiec"
        }
      },
      {
        "id": "zipper",
        "emoji": "🤐",
        "label": {
          "uk": "Застібка-блискавка",
          "en": "The zip",
          "pl": "Zamek błyskawiczny"
        }
      },
      {
        "id": "writing",
        "emoji": "✍️",
        "label": {
          "uk": "Писемність",
          "en": "Writing",
          "pl": "Pismo"
        }
      },
      {
        "id": "smartphone",
        "emoji": "📱",
        "label": {
          "uk": "Смартфон із сенсорним екраном",
          "en": "The touchscreen smartphone",
          "pl": "Smartfon z ekranem dotykowym"
        }
      },
      {
        "id": "washing",
        "emoji": "🫧",
        "label": {
          "uk": "Електрична пральна машина",
          "en": "The electric washing machine",
          "pl": "Elektryczna pralka"
        }
      },
      {
        "id": "potters_wheel",
        "emoji": "🏺",
        "label": {
          "uk": "Гончарний круг",
          "en": "The potter’s wheel",
          "pl": "Koło garncarskie"
        }
      },
      {
        "id": "tyre",
        "emoji": "🛞",
        "label": {
          "uk": "Надувна шина",
          "en": "The air-filled tyre",
          "pl": "Opona pneumatyczna"
        }
      }
    ],
    "correctId": "tyre",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:clue_1",
        "text": {
          "uk": "Цей винахід робить їзду м’якою.",
          "en": "This invention makes a ride soft and smooth.",
          "pl": "Ten wynalazek sprawia, że jazda jest miękka."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "pulse:clue_2,clue_3",
        "text": {
          "uk": "Данлоп зробив її для триколісного велосипеда свого сина.",
          "en": "Dunlop made it for his son’s tricycle.",
          "pl": "Dunlop zrobił ją do trójkołowego rowerka swojego syna."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Надувна шина.",
          "en": "Four cards are left — The air-filled tyre is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Opona pneumatyczna."
        }
      }
    ]
  },
  {
    "id": "T0187",
    "key": "world_inv:what_tyre",
    "level": 37,
    "category": "energy_transport",
    "mechanic": "UI_GRID_CHOICE",
    "prompt": {
      "uk": "Який винахід пов’язаний із цим: Джон Бойд Данлоп?",
      "en": "Which invention goes with this: John Boyd Dunlop?",
      "pl": "Który wynalazek wiąże się z tym: John Boyd Dunlop?"
    },
    "options": [
      {
        "id": "steamboat",
        "emoji": "🛳️",
        "label": {
          "uk": "Пароплав",
          "en": "The steamboat",
          "pl": "Parowiec"
        }
      },
      {
        "id": "zipper",
        "emoji": "🤐",
        "label": {
          "uk": "Застібка-блискавка",
          "en": "The zip",
          "pl": "Zamek błyskawiczny"
        }
      },
      {
        "id": "writing",
        "emoji": "✍️",
        "label": {
          "uk": "Писемність",
          "en": "Writing",
          "pl": "Pismo"
        }
      },
      {
        "id": "smartphone",
        "emoji": "📱",
        "label": {
          "uk": "Смартфон із сенсорним екраном",
          "en": "The touchscreen smartphone",
          "pl": "Smartfon z ekranem dotykowym"
        }
      },
      {
        "id": "tyre",
        "emoji": "🛞",
        "label": {
          "uk": "Надувна шина",
          "en": "The air-filled tyre",
          "pl": "Opona pneumatyczna"
        }
      },
      {
        "id": "washing",
        "emoji": "🫧",
        "label": {
          "uk": "Електрична пральна машина",
          "en": "The electric washing machine",
          "pl": "Elektryczna pralka"
        }
      },
      {
        "id": "potters_wheel",
        "emoji": "🏺",
        "label": {
          "uk": "Гончарний круг",
          "en": "The potter’s wheel",
          "pl": "Koło garncarskie"
        }
      },
      {
        "id": "tractor",
        "emoji": "🚜",
        "label": {
          "uk": "Трактор",
          "en": "The tractor",
          "pl": "Traktor"
        }
      },
      {
        "id": "pendulum_clock",
        "emoji": "🕰️",
        "label": {
          "uk": "Годинник із маятником",
          "en": "The pendulum clock",
          "pl": "Zegar wahadłowy"
        }
      }
    ],
    "correctId": "tyre",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Цей винахід робить їзду м’якою.",
          "en": "This invention makes a ride soft and smooth.",
          "pl": "Ten wynalazek sprawia, że jazda jest miękka."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Данлоп зробив її для триколісного велосипеда свого сина.",
          "en": "Dunlop made it for his son’s tricycle.",
          "pl": "Dunlop zrobił ją do trójkołowego rowerka swojego syna."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Надувна шина.",
          "en": "Four cards are left — The air-filled tyre is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Opona pneumatyczna."
        }
      }
    ]
  },
  {
    "id": "T0188",
    "key": "world_inv:match_parachute_potters_wheel_tyre",
    "level": 37,
    "category": "energy_transport",
    "mechanic": "UI_DRAG_MATCH",
    "prompt": {
      "uk": "З’єднай кожен винахід із тим, хто чи де його придумав",
      "en": "Match each invention with who or where it was thought up",
      "pl": "Połącz każdy wynalazek z tym, kto lub gdzie go wymyślił"
    },
    "items": [
      {
        "id": "tyre",
        "emoji": "🛞",
        "label": {
          "uk": "Надувна шина",
          "en": "The air-filled tyre",
          "pl": "Opona pneumatyczna"
        }
      },
      {
        "id": "parachute",
        "emoji": "🪂",
        "label": {
          "uk": "Парашут",
          "en": "The parachute",
          "pl": "Spadochron"
        }
      },
      {
        "id": "potters_wheel",
        "emoji": "🏺",
        "label": {
          "uk": "Гончарний круг",
          "en": "The potter’s wheel",
          "pl": "Koło garncarskie"
        }
      }
    ],
    "slots": [
      {
        "id": "slot_tyre",
        "emoji": "🚲",
        "label": {
          "uk": "Джон Бойд Данлоп",
          "en": "John Boyd Dunlop",
          "pl": "John Boyd Dunlop"
        }
      },
      {
        "id": "slot_potters_wheel",
        "emoji": "🌀",
        "label": {
          "uk": "гончарі Близького Сходу",
          "en": "potters of the Middle East",
          "pl": "garncarze Bliskiego Wschodu"
        }
      },
      {
        "id": "slot_parachute",
        "emoji": "✏️",
        "label": {
          "uk": "Андре-Жак Гарнерен",
          "en": "André-Jacques Garnerin",
          "pl": "André-Jacques Garnerin"
        }
      }
    ],
    "pairs": {
      "tyre": "slot_tyre",
      "parachute": "slot_parachute",
      "potters_wheel": "slot_potters_wheel"
    },
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Згадай, хто придумав кожну річ і в якій країні.",
          "en": "Think who thought up each thing and in which country.",
          "pl": "Pomyśl, kto wymyślił każdą rzecz i w jakim kraju."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей винахід робить їзду м’якою.",
          "en": "This invention makes a ride soft and smooth.",
          "pl": "Ten wynalazek sprawia, że jazda jest miękka."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:tyre,slot_tyre",
        "text": {
          "uk": "Перша пара світиться: Надувна шина — Джон Бойд Данлоп.",
          "en": "The first pair is glowing: The air-filled tyre — John Boyd Dunlop.",
          "pl": "Pierwsza para świeci: Opona pneumatyczna — John Boyd Dunlop."
        }
      }
    ]
  },
  {
    "id": "T0189",
    "key": "world_inv:chrono_abacus_camera_tyre",
    "level": 37,
    "category": "ancient_mechanics",
    "mechanic": "UI_CHRONO_SEQUENCE",
    "prompt": {
      "uk": "Розстав винаходи на часовій лінії: від найдавнішого до найновішого",
      "en": "Place the inventions on the timeline from the earliest to the latest",
      "pl": "Ułóż wynalazki na osi czasu: od najdawniejszego do najnowszego"
    },
    "timelineTheme": "history_portal",
    "ends": {
      "uk": [
        "Найдавніше",
        "Найновіше"
      ],
      "en": [
        "Earliest",
        "Latest"
      ],
      "pl": [
        "Najdawniej",
        "Najnowsze"
      ]
    },
    "cards": [
      {
        "id": "abacus",
        "emoji": "🧮",
        "label": {
          "uk": "Абак",
          "en": "The abacus",
          "pl": "Abakus"
        }
      },
      {
        "id": "camera",
        "emoji": "📷",
        "label": {
          "uk": "Фотографія",
          "en": "Photography",
          "pl": "Fotografia"
        }
      },
      {
        "id": "tyre",
        "emoji": "🛞",
        "label": {
          "uk": "Надувна шина",
          "en": "The air-filled tyre",
          "pl": "Opona pneumatyczna"
        }
      }
    ],
    "initial": [
      "tyre",
      "abacus",
      "camera"
    ],
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, що з’явилося найдавніше, а що — найпізніше.",
          "en": "Think which came first and which came last.",
          "pl": "Pomyśl, co pojawiło się najdawniej, a co najpóźniej."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Роки винаходу: Надувна шина — 1888, Абак — бл. 2500 р. до н. е., Фотографія — бл. 1826.",
          "en": "Years of invention: The air-filled tyre — 1888, The abacus — c. 2500 BC, Photography — c. 1826.",
          "pl": "Lata wynalezienia: Opona pneumatyczna — 1888, Abakus — ok. 2500 p.n.e., Fotografia — ok. 1826."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:slot_1,abacus",
        "text": {
          "uk": "Перша картка на осі — Абак.",
          "en": "The first card on the timeline is The abacus.",
          "pl": "Pierwsza karta na osi to Abakus."
        }
      }
    ]
  },
  {
    "id": "T0190",
    "key": "world_inv:sort_tyre",
    "level": 37,
    "category": "energy_transport",
    "mechanic": "UI_SORTER_BINS",
    "prompt": {
      "uk": "У яку скриньку покласти картку «Надувна шина»?",
      "en": "Which box does the card “The air-filled tyre” go in?",
      "pl": "Do którego pudełka włożyć kartę „Opona pneumatyczna”?"
    },
    "item": {
      "id": "tyre",
      "emoji": "🛞",
      "label": {
        "uk": "Надувна шина",
        "en": "The air-filled tyre",
        "pl": "Opona pneumatyczna"
      }
    },
    "bins": [
      {
        "id": "move",
        "emoji": "🚗",
        "label": {
          "uk": "Транспорт і подорожі",
          "en": "Transport and travel",
          "pl": "Transport i podróże"
        }
      },
      {
        "id": "talk",
        "emoji": "📞",
        "label": {
          "uk": "Зв’язок і знання",
          "en": "Communication and knowledge",
          "pl": "Łączność i wiedza"
        }
      },
      {
        "id": "see",
        "emoji": "🔬",
        "label": {
          "uk": "Наука й вимірювання",
          "en": "Science and measuring",
          "pl": "Nauka i pomiary"
        }
      },
      {
        "id": "home",
        "emoji": "🏠",
        "label": {
          "uk": "Дім і енергія",
          "en": "Home and energy",
          "pl": "Dom i energia"
        }
      }
    ],
    "correctBinId": "move",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, для чого цей винахід потрібен людям.",
          "en": "Think what people use this invention for.",
          "pl": "Pomyśl, do czego ludzie używają tego wynalazku."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей винахід робить їзду м’якою.",
          "en": "This invention makes a ride soft and smooth.",
          "pl": "Ten wynalazek sprawia, że jazda jest miękka."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": null,
        "text": {
          "uk": "Цей винахід — у скриньці «Транспорт і подорожі».",
          "en": "This invention goes in the box “Transport and travel”.",
          "pl": "Ten wynalazek trafia do pudełka „Transport i podróże”."
        }
      }
    ]
  }
]
```

## Рівень 38 — Морський хронометр
```json
[
  {
    "id": "T0191",
    "key": "world_inv:mystery_chronometer",
    "level": 38,
    "category": "medicine_science_it",
    "mechanic": "UI_MYSTERY_CASE",
    "caseTheme": "lab",
    "prompt": {
      "uk": "Відкрий валізу винахідника: на який винахід указують ці три підказки?",
      "en": "Open the inventor’s case: which invention do these three clues point to?",
      "pl": "Otwórz walizkę wynalazcy: na jaki wynalazek wskazują te trzy poszlaki?"
    },
    "clues": [
      {
        "id": "clue_1",
        "emoji": "⌚",
        "label": {
          "uk": "Великий кишеньковий годинник",
          "en": "A large pocket watch",
          "pl": "Duży zegarek kieszonkowy"
        }
      },
      {
        "id": "clue_2",
        "emoji": "🌊",
        "label": {
          "uk": "Хитавиця на кораблі",
          "en": "A rolling ship",
          "pl": "Kołysanie statku"
        }
      },
      {
        "id": "clue_3",
        "emoji": "🗺️",
        "label": {
          "uk": "Місце корабля на карті",
          "en": "A ship’s place on a map",
          "pl": "Pozycja statku na mapie"
        }
      }
    ],
    "options": [
      {
        "id": "washing",
        "emoji": "🫧",
        "label": {
          "uk": "Електрична пральна машина",
          "en": "The electric washing machine",
          "pl": "Elektryczna pralka"
        }
      },
      {
        "id": "tyre",
        "emoji": "🛞",
        "label": {
          "uk": "Надувна шина",
          "en": "The air-filled tyre",
          "pl": "Opona pneumatyczna"
        }
      },
      {
        "id": "steamboat",
        "emoji": "🛳️",
        "label": {
          "uk": "Пароплав",
          "en": "The steamboat",
          "pl": "Parowiec"
        }
      },
      {
        "id": "pendulum_clock",
        "emoji": "🕰️",
        "label": {
          "uk": "Годинник із маятником",
          "en": "The pendulum clock",
          "pl": "Zegar wahadłowy"
        }
      },
      {
        "id": "chronometer",
        "emoji": "⌚",
        "label": {
          "uk": "Морський хронометр",
          "en": "The marine chronometer",
          "pl": "Chronometr morski"
        }
      },
      {
        "id": "potters_wheel",
        "emoji": "🏺",
        "label": {
          "uk": "Гончарний круг",
          "en": "The potter’s wheel",
          "pl": "Koło garncarskie"
        }
      },
      {
        "id": "writing",
        "emoji": "✍️",
        "label": {
          "uk": "Писемність",
          "en": "Writing",
          "pl": "Pismo"
        }
      },
      {
        "id": "zipper",
        "emoji": "🤐",
        "label": {
          "uk": "Застібка-блискавка",
          "en": "The zip",
          "pl": "Zamek błyskawiczny"
        }
      },
      {
        "id": "smartphone",
        "emoji": "📱",
        "label": {
          "uk": "Смартфон із сенсорним екраном",
          "en": "The touchscreen smartphone",
          "pl": "Smartfon z ekranem dotykowym"
        }
      }
    ],
    "correctId": "chronometer",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:clue_1",
        "text": {
          "uk": "Цей годинник ішов точно навіть на кораблі, що гойдається.",
          "en": "This clock kept exact time even on a rocking ship.",
          "pl": "Ten zegar chodził dokładnie nawet na kołyszącym się statku."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "pulse:clue_2,clue_3",
        "text": {
          "uk": "З ним моряки знали, де їхній корабель.",
          "en": "With it sailors knew where their ship was.",
          "pl": "Dzięki niemu żeglarze wiedzieli, gdzie jest ich statek."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Морський хронометр.",
          "en": "Four cards are left — The marine chronometer is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Chronometr morski."
        }
      }
    ]
  },
  {
    "id": "T0192",
    "key": "world_inv:what_chronometer",
    "level": 38,
    "category": "medicine_science_it",
    "mechanic": "UI_GRID_CHOICE",
    "prompt": {
      "uk": "Який винахід пов’язаний із цим: Джон Гаррісон?",
      "en": "Which invention goes with this: John Harrison?",
      "pl": "Który wynalazek wiąże się z tym: John Harrison?"
    },
    "options": [
      {
        "id": "writing",
        "emoji": "✍️",
        "label": {
          "uk": "Писемність",
          "en": "Writing",
          "pl": "Pismo"
        }
      },
      {
        "id": "washing",
        "emoji": "🫧",
        "label": {
          "uk": "Електрична пральна машина",
          "en": "The electric washing machine",
          "pl": "Elektryczna pralka"
        }
      },
      {
        "id": "potters_wheel",
        "emoji": "🏺",
        "label": {
          "uk": "Гончарний круг",
          "en": "The potter’s wheel",
          "pl": "Koło garncarskie"
        }
      },
      {
        "id": "pendulum_clock",
        "emoji": "🕰️",
        "label": {
          "uk": "Годинник із маятником",
          "en": "The pendulum clock",
          "pl": "Zegar wahadłowy"
        }
      },
      {
        "id": "smartphone",
        "emoji": "📱",
        "label": {
          "uk": "Смартфон із сенсорним екраном",
          "en": "The touchscreen smartphone",
          "pl": "Smartfon z ekranem dotykowym"
        }
      },
      {
        "id": "tyre",
        "emoji": "🛞",
        "label": {
          "uk": "Надувна шина",
          "en": "The air-filled tyre",
          "pl": "Opona pneumatyczna"
        }
      },
      {
        "id": "zipper",
        "emoji": "🤐",
        "label": {
          "uk": "Застібка-блискавка",
          "en": "The zip",
          "pl": "Zamek błyskawiczny"
        }
      },
      {
        "id": "steamboat",
        "emoji": "🛳️",
        "label": {
          "uk": "Пароплав",
          "en": "The steamboat",
          "pl": "Parowiec"
        }
      },
      {
        "id": "chronometer",
        "emoji": "⌚",
        "label": {
          "uk": "Морський хронометр",
          "en": "The marine chronometer",
          "pl": "Chronometr morski"
        }
      }
    ],
    "correctId": "chronometer",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Цей годинник ішов точно навіть на кораблі, що гойдається.",
          "en": "This clock kept exact time even on a rocking ship.",
          "pl": "Ten zegar chodził dokładnie nawet na kołyszącym się statku."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "З ним моряки знали, де їхній корабель.",
          "en": "With it sailors knew where their ship was.",
          "pl": "Dzięki niemu żeglarze wiedzieli, gdzie jest ich statek."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Морський хронометр.",
          "en": "Four cards are left — The marine chronometer is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Chronometr morski."
        }
      }
    ]
  },
  {
    "id": "T0193",
    "key": "world_inv:match_battery_chronometer_steam_engine",
    "level": 38,
    "category": "medicine_science_it",
    "mechanic": "UI_DRAG_MATCH",
    "prompt": {
      "uk": "З’єднай кожен винахід із тим, хто чи де його придумав",
      "en": "Match each invention with who or where it was thought up",
      "pl": "Połącz każdy wynalazek z tym, kto lub gdzie go wymyślił"
    },
    "items": [
      {
        "id": "chronometer",
        "emoji": "⌚",
        "label": {
          "uk": "Морський хронометр",
          "en": "The marine chronometer",
          "pl": "Chronometr morski"
        }
      },
      {
        "id": "battery",
        "emoji": "🔋",
        "label": {
          "uk": "Батарейка",
          "en": "The battery",
          "pl": "Bateria"
        }
      },
      {
        "id": "steam_engine",
        "emoji": "⚙️",
        "label": {
          "uk": "Парова машина",
          "en": "The steam engine",
          "pl": "Maszyna parowa"
        }
      }
    ],
    "slots": [
      {
        "id": "slot_chronometer",
        "emoji": "⌚",
        "label": {
          "uk": "Джон Гаррісон",
          "en": "John Harrison",
          "pl": "John Harrison"
        }
      },
      {
        "id": "slot_battery",
        "emoji": "🪙",
        "label": {
          "uk": "Алессандро Вольта",
          "en": "Alessandro Volta",
          "pl": "Alessandro Volta"
        }
      },
      {
        "id": "slot_steam_engine",
        "emoji": "🫖",
        "label": {
          "uk": "Джеймс Ватт удосконалив її",
          "en": "James Watt, who improved it",
          "pl": "James Watt, który ją ulepszył"
        }
      }
    ],
    "pairs": {
      "chronometer": "slot_chronometer",
      "battery": "slot_battery",
      "steam_engine": "slot_steam_engine"
    },
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Згадай, хто придумав кожну річ і в якій країні.",
          "en": "Think who thought up each thing and in which country.",
          "pl": "Pomyśl, kto wymyślił każdą rzecz i w jakim kraju."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей годинник ішов точно навіть на кораблі, що гойдається.",
          "en": "This clock kept exact time even on a rocking ship.",
          "pl": "Ten zegar chodził dokładnie nawet na kołyszącym się statku."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:chronometer,slot_chronometer",
        "text": {
          "uk": "Перша пара світиться: Морський хронометр — Джон Гаррісон.",
          "en": "The first pair is glowing: The marine chronometer — John Harrison.",
          "pl": "Pierwsza para świeci: Chronometr morski — John Harrison."
        }
      }
    ]
  },
  {
    "id": "T0194",
    "key": "world_inv:chrono_writing_chronometer_washing",
    "level": 38,
    "category": "ancient_mechanics",
    "mechanic": "UI_CHRONO_SEQUENCE",
    "prompt": {
      "uk": "Розстав винаходи на часовій лінії: від найдавнішого до найновішого",
      "en": "Place the inventions on the timeline from the earliest to the latest",
      "pl": "Ułóż wynalazki na osi czasu: od najdawniejszego do najnowszego"
    },
    "timelineTheme": "history_portal",
    "ends": {
      "uk": [
        "Найдавніше",
        "Найновіше"
      ],
      "en": [
        "Earliest",
        "Latest"
      ],
      "pl": [
        "Najdawniej",
        "Najnowsze"
      ]
    },
    "cards": [
      {
        "id": "writing",
        "emoji": "✍️",
        "label": {
          "uk": "Писемність",
          "en": "Writing",
          "pl": "Pismo"
        }
      },
      {
        "id": "chronometer",
        "emoji": "⌚",
        "label": {
          "uk": "Морський хронометр",
          "en": "The marine chronometer",
          "pl": "Chronometr morski"
        }
      },
      {
        "id": "washing",
        "emoji": "🫧",
        "label": {
          "uk": "Електрична пральна машина",
          "en": "The electric washing machine",
          "pl": "Elektryczna pralka"
        }
      }
    ],
    "initial": [
      "writing",
      "washing",
      "chronometer"
    ],
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, що з’явилося найдавніше, а що — найпізніше.",
          "en": "Think which came first and which came last.",
          "pl": "Pomyśl, co pojawiło się najdawniej, a co najpóźniej."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Роки винаходу: Писемність — бл. 3200 р. до н. е., Електрична пральна машина — бл. 1908, Морський хронометр — 1759.",
          "en": "Years of invention: Writing — c. 3200 BC, The electric washing machine — c. 1908, The marine chronometer — 1759.",
          "pl": "Lata wynalezienia: Pismo — ok. 3200 p.n.e., Elektryczna pralka — ok. 1908, Chronometr morski — 1759."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:slot_1,writing",
        "text": {
          "uk": "Перша картка на осі — Писемність.",
          "en": "The first card on the timeline is Writing.",
          "pl": "Pierwsza karta na osi to Pismo."
        }
      }
    ]
  },
  {
    "id": "T0195",
    "key": "world_inv:sort_chronometer",
    "level": 38,
    "category": "medicine_science_it",
    "mechanic": "UI_SORTER_BINS",
    "prompt": {
      "uk": "У яку скриньку покласти картку «Морський хронометр»?",
      "en": "Which box does the card “The marine chronometer” go in?",
      "pl": "Do którego pudełka włożyć kartę „Chronometr morski”?"
    },
    "item": {
      "id": "chronometer",
      "emoji": "⌚",
      "label": {
        "uk": "Морський хронометр",
        "en": "The marine chronometer",
        "pl": "Chronometr morski"
      }
    },
    "bins": [
      {
        "id": "move",
        "emoji": "🚗",
        "label": {
          "uk": "Транспорт і подорожі",
          "en": "Transport and travel",
          "pl": "Transport i podróże"
        }
      },
      {
        "id": "talk",
        "emoji": "📞",
        "label": {
          "uk": "Зв’язок і знання",
          "en": "Communication and knowledge",
          "pl": "Łączność i wiedza"
        }
      },
      {
        "id": "see",
        "emoji": "🔬",
        "label": {
          "uk": "Наука й вимірювання",
          "en": "Science and measuring",
          "pl": "Nauka i pomiary"
        }
      },
      {
        "id": "home",
        "emoji": "🏠",
        "label": {
          "uk": "Дім і енергія",
          "en": "Home and energy",
          "pl": "Dom i energia"
        }
      }
    ],
    "correctBinId": "see",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, для чого цей винахід потрібен людям.",
          "en": "Think what people use this invention for.",
          "pl": "Pomyśl, do czego ludzie używają tego wynalazku."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей годинник ішов точно навіть на кораблі, що гойдається.",
          "en": "This clock kept exact time even on a rocking ship.",
          "pl": "Ten zegar chodził dokładnie nawet na kołyszącym się statku."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": null,
        "text": {
          "uk": "Цей винахід — у скриньці «Наука й вимірювання».",
          "en": "This invention goes in the box “Science and measuring”.",
          "pl": "Ten wynalazek trafia do pudełka „Nauka i pomiary”."
        }
      }
    ]
  }
]
```

## Рівень 39 — Липучка
```json
[
  {
    "id": "T0196",
    "key": "world_inv:mystery_velcro",
    "level": 39,
    "category": "ancient_mechanics",
    "mechanic": "UI_MYSTERY_CASE",
    "caseTheme": "lab",
    "prompt": {
      "uk": "Відкрий валізу винахідника: на який винахід указують ці три підказки?",
      "en": "Open the inventor’s case: which invention do these three clues point to?",
      "pl": "Otwórz walizkę wynalazcy: na jaki wynalazek wskazują te trzy poszlaki?"
    },
    "clues": [
      {
        "id": "clue_1",
        "emoji": "🐕",
        "label": {
          "uk": "Собака після прогулянки",
          "en": "A dog after a walk",
          "pl": "Pies po spacerze"
        }
      },
      {
        "id": "clue_2",
        "emoji": "🌰",
        "label": {
          "uk": "Реп’яхи з гачечками",
          "en": "Burrs with tiny hooks",
          "pl": "Rzepy z haczykami"
        }
      },
      {
        "id": "clue_3",
        "emoji": "👟",
        "label": {
          "uk": "Кросівки на липучках",
          "en": "Trainers with straps that stick",
          "pl": "Buty na rzepy"
        }
      }
    ],
    "options": [
      {
        "id": "pendulum_clock",
        "emoji": "🕰️",
        "label": {
          "uk": "Годинник із маятником",
          "en": "The pendulum clock",
          "pl": "Zegar wahadłowy"
        }
      },
      {
        "id": "writing",
        "emoji": "✍️",
        "label": {
          "uk": "Писемність",
          "en": "Writing",
          "pl": "Pismo"
        }
      },
      {
        "id": "zipper",
        "emoji": "🤐",
        "label": {
          "uk": "Застібка-блискавка",
          "en": "The zip",
          "pl": "Zamek błyskawiczny"
        }
      },
      {
        "id": "tyre",
        "emoji": "🛞",
        "label": {
          "uk": "Надувна шина",
          "en": "The air-filled tyre",
          "pl": "Opona pneumatyczna"
        }
      },
      {
        "id": "velcro",
        "emoji": "🐕",
        "label": {
          "uk": "Липучка",
          "en": "Velcro",
          "pl": "Rzep"
        }
      },
      {
        "id": "steamboat",
        "emoji": "🛳️",
        "label": {
          "uk": "Пароплав",
          "en": "The steamboat",
          "pl": "Parowiec"
        }
      },
      {
        "id": "smartphone",
        "emoji": "📱",
        "label": {
          "uk": "Смартфон із сенсорним екраном",
          "en": "The touchscreen smartphone",
          "pl": "Smartfon z ekranem dotykowym"
        }
      },
      {
        "id": "potters_wheel",
        "emoji": "🏺",
        "label": {
          "uk": "Гончарний круг",
          "en": "The potter’s wheel",
          "pl": "Koło garncarskie"
        }
      },
      {
        "id": "chronometer",
        "emoji": "⌚",
        "label": {
          "uk": "Морський хронометр",
          "en": "The marine chronometer",
          "pl": "Chronometr morski"
        }
      }
    ],
    "correctId": "velcro",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:clue_1",
        "text": {
          "uk": "Цей винахід придумав швейцарець після прогулянки із собакою.",
          "en": "A Swiss man thought of this invention after a walk with his dog.",
          "pl": "Ten wynalazek wymyślił Szwajcar po spacerze z psem."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "pulse:clue_2,clue_3",
        "text": {
          "uk": "Він подивився на реп’яхи в шерсті собаки й помітив крихітні гачечки.",
          "en": "He looked at burrs in his dog’s fur and noticed tiny hooks.",
          "pl": "Przyjrzał się rzepom w sierści psa i zauważył maleńkie haczyki."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Липучка.",
          "en": "Four cards are left — Velcro is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Rzep."
        }
      }
    ]
  },
  {
    "id": "T0197",
    "key": "world_inv:what_velcro",
    "level": 39,
    "category": "ancient_mechanics",
    "mechanic": "UI_GRID_CHOICE",
    "prompt": {
      "uk": "Який винахід пов’язаний із цим: Жорж де Местраль?",
      "en": "Which invention goes with this: George de Mestral?",
      "pl": "Który wynalazek wiąże się z tym: George de Mestral?"
    },
    "options": [
      {
        "id": "pendulum_clock",
        "emoji": "🕰️",
        "label": {
          "uk": "Годинник із маятником",
          "en": "The pendulum clock",
          "pl": "Zegar wahadłowy"
        }
      },
      {
        "id": "steamboat",
        "emoji": "🛳️",
        "label": {
          "uk": "Пароплав",
          "en": "The steamboat",
          "pl": "Parowiec"
        }
      },
      {
        "id": "tyre",
        "emoji": "🛞",
        "label": {
          "uk": "Надувна шина",
          "en": "The air-filled tyre",
          "pl": "Opona pneumatyczna"
        }
      },
      {
        "id": "potters_wheel",
        "emoji": "🏺",
        "label": {
          "uk": "Гончарний круг",
          "en": "The potter’s wheel",
          "pl": "Koło garncarskie"
        }
      },
      {
        "id": "velcro",
        "emoji": "🐕",
        "label": {
          "uk": "Липучка",
          "en": "Velcro",
          "pl": "Rzep"
        }
      },
      {
        "id": "smartphone",
        "emoji": "📱",
        "label": {
          "uk": "Смартфон із сенсорним екраном",
          "en": "The touchscreen smartphone",
          "pl": "Smartfon z ekranem dotykowym"
        }
      },
      {
        "id": "chronometer",
        "emoji": "⌚",
        "label": {
          "uk": "Морський хронометр",
          "en": "The marine chronometer",
          "pl": "Chronometr morski"
        }
      },
      {
        "id": "writing",
        "emoji": "✍️",
        "label": {
          "uk": "Писемність",
          "en": "Writing",
          "pl": "Pismo"
        }
      },
      {
        "id": "zipper",
        "emoji": "🤐",
        "label": {
          "uk": "Застібка-блискавка",
          "en": "The zip",
          "pl": "Zamek błyskawiczny"
        }
      }
    ],
    "correctId": "velcro",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Цей винахід придумав швейцарець після прогулянки із собакою.",
          "en": "A Swiss man thought of this invention after a walk with his dog.",
          "pl": "Ten wynalazek wymyślił Szwajcar po spacerze z psem."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Він подивився на реп’яхи в шерсті собаки й помітив крихітні гачечки.",
          "en": "He looked at burrs in his dog’s fur and noticed tiny hooks.",
          "pl": "Przyjrzał się rzepom w sierści psa i zauważył maleńkie haczyki."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Липучка.",
          "en": "Four cards are left — Velcro is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Rzep."
        }
      }
    ]
  },
  {
    "id": "T0198",
    "key": "world_inv:match_lightning_rod_sailboat_velcro",
    "level": 39,
    "category": "ancient_mechanics",
    "mechanic": "UI_DRAG_MATCH",
    "prompt": {
      "uk": "З’єднай кожен винахід із тим, хто чи де його придумав",
      "en": "Match each invention with who or where it was thought up",
      "pl": "Połącz każdy wynalazek z tym, kto lub gdzie go wymyślił"
    },
    "items": [
      {
        "id": "velcro",
        "emoji": "🐕",
        "label": {
          "uk": "Липучка",
          "en": "Velcro",
          "pl": "Rzep"
        }
      },
      {
        "id": "sailboat",
        "emoji": "⛵",
        "label": {
          "uk": "Вітрильний човен",
          "en": "The sailing boat",
          "pl": "Łódź żaglowa"
        }
      },
      {
        "id": "lightning_rod",
        "emoji": "⚡",
        "label": {
          "uk": "Громовідвід",
          "en": "The lightning rod",
          "pl": "Piorunochron"
        }
      }
    ],
    "slots": [
      {
        "id": "slot_lightning_rod",
        "emoji": "🪁",
        "label": {
          "uk": "Бенджамін Франклін",
          "en": "Benjamin Franklin",
          "pl": "Benjamin Franklin"
        }
      },
      {
        "id": "slot_sailboat",
        "emoji": "🌬️",
        "label": {
          "uk": "Стародавній Єгипет",
          "en": "Ancient Egypt",
          "pl": "starożytny Egipt"
        }
      },
      {
        "id": "slot_velcro",
        "emoji": "🐕",
        "label": {
          "uk": "Жорж де Местраль",
          "en": "George de Mestral",
          "pl": "George de Mestral"
        }
      }
    ],
    "pairs": {
      "velcro": "slot_velcro",
      "sailboat": "slot_sailboat",
      "lightning_rod": "slot_lightning_rod"
    },
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Згадай, хто придумав кожну річ і в якій країні.",
          "en": "Think who thought up each thing and in which country.",
          "pl": "Pomyśl, kto wymyślił każdą rzecz i w jakim kraju."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей винахід придумав швейцарець після прогулянки із собакою.",
          "en": "A Swiss man thought of this invention after a walk with his dog.",
          "pl": "Ten wynalazek wymyślił Szwajcar po spacerze z psem."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:velcro,slot_velcro",
        "text": {
          "uk": "Перша пара світиться: Липучка — Жорж де Местраль.",
          "en": "The first pair is glowing: Velcro — George de Mestral.",
          "pl": "Pierwsza para świeci: Rzep — George de Mestral."
        }
      }
    ]
  },
  {
    "id": "T0199",
    "key": "world_inv:chrono_submarine_steamboat_velcro",
    "level": 39,
    "category": "ancient_mechanics",
    "mechanic": "UI_CHRONO_SEQUENCE",
    "prompt": {
      "uk": "Розстав винаходи на часовій лінії: від найдавнішого до найновішого",
      "en": "Place the inventions on the timeline from the earliest to the latest",
      "pl": "Ułóż wynalazki na osi czasu: od najdawniejszego do najnowszego"
    },
    "timelineTheme": "history_portal",
    "ends": {
      "uk": [
        "Найдавніше",
        "Найновіше"
      ],
      "en": [
        "Earliest",
        "Latest"
      ],
      "pl": [
        "Najdawniej",
        "Najnowsze"
      ]
    },
    "cards": [
      {
        "id": "submarine",
        "emoji": "🛥️",
        "label": {
          "uk": "Підводний човен",
          "en": "The submarine",
          "pl": "Łódź podwodna"
        }
      },
      {
        "id": "steamboat",
        "emoji": "🛳️",
        "label": {
          "uk": "Пароплав",
          "en": "The steamboat",
          "pl": "Parowiec"
        }
      },
      {
        "id": "velcro",
        "emoji": "🐕",
        "label": {
          "uk": "Липучка",
          "en": "Velcro",
          "pl": "Rzep"
        }
      }
    ],
    "initial": [
      "steamboat",
      "submarine",
      "velcro"
    ],
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, що з’явилося найдавніше, а що — найпізніше.",
          "en": "Think which came first and which came last.",
          "pl": "Pomyśl, co pojawiło się najdawniej, a co najpóźniej."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Роки винаходу: Пароплав — 1807, Підводний човен — 1620, Липучка — 1955.",
          "en": "Years of invention: The steamboat — 1807, The submarine — 1620, Velcro — 1955.",
          "pl": "Lata wynalezienia: Parowiec — 1807, Łódź podwodna — 1620, Rzep — 1955."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:slot_1,submarine",
        "text": {
          "uk": "Перша картка на осі — Підводний човен.",
          "en": "The first card on the timeline is The submarine.",
          "pl": "Pierwsza karta na osi to Łódź podwodna."
        }
      }
    ]
  },
  {
    "id": "T0200",
    "key": "world_inv:sort_velcro",
    "level": 39,
    "category": "ancient_mechanics",
    "mechanic": "UI_SORTER_BINS",
    "prompt": {
      "uk": "У яку скриньку покласти картку «Липучка»?",
      "en": "Which box does the card “Velcro” go in?",
      "pl": "Do którego pudełka włożyć kartę „Rzep”?"
    },
    "item": {
      "id": "velcro",
      "emoji": "🐕",
      "label": {
        "uk": "Липучка",
        "en": "Velcro",
        "pl": "Rzep"
      }
    },
    "bins": [
      {
        "id": "move",
        "emoji": "🚗",
        "label": {
          "uk": "Транспорт і подорожі",
          "en": "Transport and travel",
          "pl": "Transport i podróże"
        }
      },
      {
        "id": "talk",
        "emoji": "📞",
        "label": {
          "uk": "Зв’язок і знання",
          "en": "Communication and knowledge",
          "pl": "Łączność i wiedza"
        }
      },
      {
        "id": "see",
        "emoji": "🔬",
        "label": {
          "uk": "Наука й вимірювання",
          "en": "Science and measuring",
          "pl": "Nauka i pomiary"
        }
      },
      {
        "id": "home",
        "emoji": "🏠",
        "label": {
          "uk": "Дім і енергія",
          "en": "Home and energy",
          "pl": "Dom i energia"
        }
      }
    ],
    "correctBinId": "home",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, для чого цей винахід потрібен людям.",
          "en": "Think what people use this invention for.",
          "pl": "Pomyśl, do czego ludzie używają tego wynalazku."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей винахід придумав швейцарець після прогулянки із собакою.",
          "en": "A Swiss man thought of this invention after a walk with his dog.",
          "pl": "Ten wynalazek wymyślił Szwajcar po spacerze z psem."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": null,
        "text": {
          "uk": "Цей винахід — у скриньці «Дім і енергія».",
          "en": "This invention goes in the box “Home and energy”.",
          "pl": "Ten wynalazek trafia do pudełka „Dom i energia”."
        }
      }
    ]
  }
]
```

## Рівень 40 — Папірус
```json
[
  {
    "id": "T0201",
    "key": "world_inv:mystery_papyrus",
    "level": 40,
    "category": "communication_media",
    "mechanic": "UI_MYSTERY_CASE",
    "caseTheme": "suitcase",
    "prompt": {
      "uk": "Відкрий валізу винахідника: на який винахід указують ці три підказки?",
      "en": "Open the inventor’s case: which invention do these three clues point to?",
      "pl": "Otwórz walizkę wynalazcy: na jaki wynalazek wskazują te trzy poszlaki?"
    },
    "clues": [
      {
        "id": "clue_1",
        "emoji": "🌿",
        "label": {
          "uk": "Очерет із берегів Нілу",
          "en": "Reeds from the banks of the Nile",
          "pl": "Trzcina znad Nilu"
        }
      },
      {
        "id": "clue_2",
        "emoji": "📜",
        "label": {
          "uk": "Довгий сувій",
          "en": "A long scroll",
          "pl": "Długi zwój"
        }
      },
      {
        "id": "clue_3",
        "emoji": "🖌️",
        "label": {
          "uk": "Ієрогліфи, написані пензликом",
          "en": "Hieroglyphs written with a brush",
          "pl": "Hieroglify pisane pędzelkiem"
        }
      }
    ],
    "options": [
      {
        "id": "steamboat",
        "emoji": "🛳️",
        "label": {
          "uk": "Пароплав",
          "en": "The steamboat",
          "pl": "Parowiec"
        }
      },
      {
        "id": "writing",
        "emoji": "✍️",
        "label": {
          "uk": "Писемність",
          "en": "Writing",
          "pl": "Pismo"
        }
      },
      {
        "id": "papyrus",
        "emoji": "📜",
        "label": {
          "uk": "Папірус",
          "en": "Papyrus",
          "pl": "Papirus"
        }
      },
      {
        "id": "tyre",
        "emoji": "🛞",
        "label": {
          "uk": "Надувна шина",
          "en": "The air-filled tyre",
          "pl": "Opona pneumatyczna"
        }
      },
      {
        "id": "potters_wheel",
        "emoji": "🏺",
        "label": {
          "uk": "Гончарний круг",
          "en": "The potter’s wheel",
          "pl": "Koło garncarskie"
        }
      },
      {
        "id": "velcro",
        "emoji": "🐕",
        "label": {
          "uk": "Липучка",
          "en": "Velcro",
          "pl": "Rzep"
        }
      },
      {
        "id": "pendulum_clock",
        "emoji": "🕰️",
        "label": {
          "uk": "Годинник із маятником",
          "en": "The pendulum clock",
          "pl": "Zegar wahadłowy"
        }
      },
      {
        "id": "chronometer",
        "emoji": "⌚",
        "label": {
          "uk": "Морський хронометр",
          "en": "The marine chronometer",
          "pl": "Chronometr morski"
        }
      },
      {
        "id": "zipper",
        "emoji": "🤐",
        "label": {
          "uk": "Застібка-блискавка",
          "en": "The zip",
          "pl": "Zamek błyskawiczny"
        }
      }
    ],
    "correctId": "papyrus",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:clue_1",
        "text": {
          "uk": "На цьому матеріалі писали в Стародавньому Єгипті.",
          "en": "People wrote on this material in Ancient Egypt.",
          "pl": "Na tym materiale pisano w starożytnym Egipcie."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "pulse:clue_2,clue_3",
        "text": {
          "uk": "Його робили з очерету, що ріс над Нілом.",
          "en": "It was made from reeds that grew along the Nile.",
          "pl": "Robiono go z trzciny rosnącej nad Nilem."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Папірус.",
          "en": "Four cards are left — Papyrus is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Papirus."
        }
      }
    ]
  },
  {
    "id": "T0202",
    "key": "world_inv:what_papyrus",
    "level": 40,
    "category": "communication_media",
    "mechanic": "UI_GRID_CHOICE",
    "prompt": {
      "uk": "Який винахід пов’язаний із цим: писарі Стародавнього Єгипту?",
      "en": "Which invention goes with this: the scribes of Ancient Egypt?",
      "pl": "Który wynalazek wiąże się z tym: skrybowie starożytnego Egiptu?"
    },
    "options": [
      {
        "id": "tyre",
        "emoji": "🛞",
        "label": {
          "uk": "Надувна шина",
          "en": "The air-filled tyre",
          "pl": "Opona pneumatyczna"
        }
      },
      {
        "id": "potters_wheel",
        "emoji": "🏺",
        "label": {
          "uk": "Гончарний круг",
          "en": "The potter’s wheel",
          "pl": "Koło garncarskie"
        }
      },
      {
        "id": "velcro",
        "emoji": "🐕",
        "label": {
          "uk": "Липучка",
          "en": "Velcro",
          "pl": "Rzep"
        }
      },
      {
        "id": "writing",
        "emoji": "✍️",
        "label": {
          "uk": "Писемність",
          "en": "Writing",
          "pl": "Pismo"
        }
      },
      {
        "id": "zipper",
        "emoji": "🤐",
        "label": {
          "uk": "Застібка-блискавка",
          "en": "The zip",
          "pl": "Zamek błyskawiczny"
        }
      },
      {
        "id": "chronometer",
        "emoji": "⌚",
        "label": {
          "uk": "Морський хронометр",
          "en": "The marine chronometer",
          "pl": "Chronometr morski"
        }
      },
      {
        "id": "papyrus",
        "emoji": "📜",
        "label": {
          "uk": "Папірус",
          "en": "Papyrus",
          "pl": "Papirus"
        }
      },
      {
        "id": "steamboat",
        "emoji": "🛳️",
        "label": {
          "uk": "Пароплав",
          "en": "The steamboat",
          "pl": "Parowiec"
        }
      },
      {
        "id": "pendulum_clock",
        "emoji": "🕰️",
        "label": {
          "uk": "Годинник із маятником",
          "en": "The pendulum clock",
          "pl": "Zegar wahadłowy"
        }
      }
    ],
    "correctId": "papyrus",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "На цьому матеріалі писали в Стародавньому Єгипті.",
          "en": "People wrote on this material in Ancient Egypt.",
          "pl": "Na tym materiale pisano w starożytnym Egipcie."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Його робили з очерету, що ріс над Нілом.",
          "en": "It was made from reeds that grew along the Nile.",
          "pl": "Robiono go z trzciny rosnącej nad Nilem."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Папірус.",
          "en": "Four cards are left — Papyrus is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Papirus."
        }
      }
    ]
  },
  {
    "id": "T0203",
    "key": "world_inv:match_abacus_internet_papyrus",
    "level": 40,
    "category": "communication_media",
    "mechanic": "UI_DRAG_MATCH",
    "prompt": {
      "uk": "З’єднай кожен винахід із тим, хто чи де його придумав",
      "en": "Match each invention with who or where it was thought up",
      "pl": "Połącz każdy wynalazek z tym, kto lub gdzie go wymyślił"
    },
    "items": [
      {
        "id": "papyrus",
        "emoji": "📜",
        "label": {
          "uk": "Папірус",
          "en": "Papyrus",
          "pl": "Papirus"
        }
      },
      {
        "id": "internet",
        "emoji": "🌐",
        "label": {
          "uk": "Інтернет",
          "en": "The internet",
          "pl": "Internet"
        }
      },
      {
        "id": "abacus",
        "emoji": "🧮",
        "label": {
          "uk": "Абак",
          "en": "The abacus",
          "pl": "Abakus"
        }
      }
    ],
    "slots": [
      {
        "id": "slot_internet",
        "emoji": "💻",
        "label": {
          "uk": "перша мережа комп’ютерів у США",
          "en": "the first computer network in the USA",
          "pl": "pierwsza sieć komputerów w USA"
        }
      },
      {
        "id": "slot_abacus",
        "emoji": "🟤",
        "label": {
          "uk": "купці давньої Месопотамії",
          "en": "merchants of ancient Mesopotamia",
          "pl": "kupcy dawnej Mezopotamii"
        }
      },
      {
        "id": "slot_papyrus",
        "emoji": "🌿",
        "label": {
          "uk": "писарі Стародавнього Єгипту",
          "en": "the scribes of Ancient Egypt",
          "pl": "skrybowie starożytnego Egiptu"
        }
      }
    ],
    "pairs": {
      "papyrus": "slot_papyrus",
      "internet": "slot_internet",
      "abacus": "slot_abacus"
    },
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Згадай, хто придумав кожну річ і в якій країні.",
          "en": "Think who thought up each thing and in which country.",
          "pl": "Pomyśl, kto wymyślił każdą rzecz i w jakim kraju."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "На цьому матеріалі писали в Стародавньому Єгипті.",
          "en": "People wrote on this material in Ancient Egypt.",
          "pl": "Na tym materiale pisano w starożytnym Egipcie."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:papyrus,slot_papyrus",
        "text": {
          "uk": "Перша пара світиться: Папірус — писарі Стародавнього Єгипту.",
          "en": "The first pair is glowing: Papyrus — the scribes of Ancient Egypt.",
          "pl": "Pierwsza para świeci: Papirus — skrybowie starożytnego Egiptu."
        }
      }
    ]
  },
  {
    "id": "T0204",
    "key": "world_inv:chrono_writing_papyrus_smartphone",
    "level": 40,
    "category": "ancient_mechanics",
    "mechanic": "UI_CHRONO_SEQUENCE",
    "prompt": {
      "uk": "Розстав винаходи на часовій лінії: від найдавнішого до найновішого",
      "en": "Place the inventions on the timeline from the earliest to the latest",
      "pl": "Ułóż wynalazki na osi czasu: od najdawniejszego do najnowszego"
    },
    "timelineTheme": "history_portal",
    "ends": {
      "uk": [
        "Найдавніше",
        "Найновіше"
      ],
      "en": [
        "Earliest",
        "Latest"
      ],
      "pl": [
        "Najdawniej",
        "Najnowsze"
      ]
    },
    "cards": [
      {
        "id": "writing",
        "emoji": "✍️",
        "label": {
          "uk": "Писемність",
          "en": "Writing",
          "pl": "Pismo"
        }
      },
      {
        "id": "papyrus",
        "emoji": "📜",
        "label": {
          "uk": "Папірус",
          "en": "Papyrus",
          "pl": "Papirus"
        }
      },
      {
        "id": "smartphone",
        "emoji": "📱",
        "label": {
          "uk": "Смартфон із сенсорним екраном",
          "en": "The touchscreen smartphone",
          "pl": "Smartfon z ekranem dotykowym"
        }
      }
    ],
    "initial": [
      "smartphone",
      "papyrus",
      "writing"
    ],
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, що з’явилося найдавніше, а що — найпізніше.",
          "en": "Think which came first and which came last.",
          "pl": "Pomyśl, co pojawiło się najdawniej, a co najpóźniej."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Роки винаходу: Смартфон із сенсорним екраном — 2007, Папірус — бл. 3000 р. до н. е., Писемність — бл. 3200 р. до н. е..",
          "en": "Years of invention: The touchscreen smartphone — 2007, Papyrus — c. 3000 BC, Writing — c. 3200 BC.",
          "pl": "Lata wynalezienia: Smartfon z ekranem dotykowym — 2007, Papirus — ok. 3000 p.n.e., Pismo — ok. 3200 p.n.e.."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:slot_1,writing",
        "text": {
          "uk": "Перша картка на осі — Писемність.",
          "en": "The first card on the timeline is Writing.",
          "pl": "Pierwsza karta na osi to Pismo."
        }
      }
    ]
  },
  {
    "id": "T0205",
    "key": "world_inv:sort_papyrus",
    "level": 40,
    "category": "communication_media",
    "mechanic": "UI_SORTER_BINS",
    "prompt": {
      "uk": "У яку скриньку покласти картку «Папірус»?",
      "en": "Which box does the card “Papyrus” go in?",
      "pl": "Do którego pudełka włożyć kartę „Papirus”?"
    },
    "item": {
      "id": "papyrus",
      "emoji": "📜",
      "label": {
        "uk": "Папірус",
        "en": "Papyrus",
        "pl": "Papirus"
      }
    },
    "bins": [
      {
        "id": "move",
        "emoji": "🚗",
        "label": {
          "uk": "Транспорт і подорожі",
          "en": "Transport and travel",
          "pl": "Transport i podróże"
        }
      },
      {
        "id": "talk",
        "emoji": "📞",
        "label": {
          "uk": "Зв’язок і знання",
          "en": "Communication and knowledge",
          "pl": "Łączność i wiedza"
        }
      },
      {
        "id": "see",
        "emoji": "🔬",
        "label": {
          "uk": "Наука й вимірювання",
          "en": "Science and measuring",
          "pl": "Nauka i pomiary"
        }
      },
      {
        "id": "home",
        "emoji": "🏠",
        "label": {
          "uk": "Дім і енергія",
          "en": "Home and energy",
          "pl": "Dom i energia"
        }
      }
    ],
    "correctBinId": "talk",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, для чого цей винахід потрібен людям.",
          "en": "Think what people use this invention for.",
          "pl": "Pomyśl, do czego ludzie używają tego wynalazku."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "На цьому матеріалі писали в Стародавньому Єгипті.",
          "en": "People wrote on this material in Ancient Egypt.",
          "pl": "Na tym materiale pisano w starożytnym Egipcie."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": null,
        "text": {
          "uk": "Цей винахід — у скриньці «Зв’язок і знання».",
          "en": "This invention goes in the box “Communication and knowledge”.",
          "pl": "Ten wynalazek trafia do pudełka „Łączność i wiedza”."
        }
      }
    ]
  }
]
```

## Рівень 41 — Безпечний ліфт
```json
[
  {
    "id": "T0206",
    "key": "world_inv:mystery_elevator",
    "level": 41,
    "category": "energy_transport",
    "mechanic": "UI_MYSTERY_CASE",
    "caseTheme": "suitcase",
    "prompt": {
      "uk": "Відкрий валізу винахідника: на який винахід указують ці три підказки?",
      "en": "Open the inventor’s case: which invention do these three clues point to?",
      "pl": "Otwórz walizkę wynalazcy: na jaki wynalazek wskazują te trzy poszlaki?"
    },
    "clues": [
      {
        "id": "clue_1",
        "emoji": "🛗",
        "label": {
          "uk": "Кабіна, що їде вгору",
          "en": "A cabin going up",
          "pl": "Kabina jadąca w górę"
        }
      },
      {
        "id": "clue_2",
        "emoji": "🪢",
        "label": {
          "uk": "Канат",
          "en": "A cable",
          "pl": "Lina"
        }
      },
      {
        "id": "clue_3",
        "emoji": "🏙️",
        "label": {
          "uk": "Хмарочоси",
          "en": "Skyscrapers",
          "pl": "Drapacze chmur"
        }
      }
    ],
    "options": [
      {
        "id": "velcro",
        "emoji": "🐕",
        "label": {
          "uk": "Липучка",
          "en": "Velcro",
          "pl": "Rzep"
        }
      },
      {
        "id": "elevator",
        "emoji": "🛗",
        "label": {
          "uk": "Безпечний ліфт",
          "en": "The safety elevator",
          "pl": "Bezpieczna winda"
        }
      },
      {
        "id": "tyre",
        "emoji": "🛞",
        "label": {
          "uk": "Надувна шина",
          "en": "The air-filled tyre",
          "pl": "Opona pneumatyczna"
        }
      },
      {
        "id": "pendulum_clock",
        "emoji": "🕰️",
        "label": {
          "uk": "Годинник із маятником",
          "en": "The pendulum clock",
          "pl": "Zegar wahadłowy"
        }
      },
      {
        "id": "zipper",
        "emoji": "🤐",
        "label": {
          "uk": "Застібка-блискавка",
          "en": "The zip",
          "pl": "Zamek błyskawiczny"
        }
      },
      {
        "id": "chronometer",
        "emoji": "⌚",
        "label": {
          "uk": "Морський хронометр",
          "en": "The marine chronometer",
          "pl": "Chronometr morski"
        }
      },
      {
        "id": "steamboat",
        "emoji": "🛳️",
        "label": {
          "uk": "Пароплав",
          "en": "The steamboat",
          "pl": "Parowiec"
        }
      },
      {
        "id": "potters_wheel",
        "emoji": "🏺",
        "label": {
          "uk": "Гончарний круг",
          "en": "The potter’s wheel",
          "pl": "Koło garncarskie"
        }
      },
      {
        "id": "papyrus",
        "emoji": "📜",
        "label": {
          "uk": "Папірус",
          "en": "Papyrus",
          "pl": "Papirus"
        }
      }
    ],
    "correctId": "elevator",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:clue_1",
        "text": {
          "uk": "Цей винахід піднімає людей на верхні поверхи.",
          "en": "This invention lifts people to the top floors.",
          "pl": "Ten wynalazek wwozi ludzi na wyższe piętra."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "pulse:clue_2,clue_3",
        "text": {
          "uk": "Отіс додав гальмо, яке тримає кабіну, навіть якщо канат розірветься.",
          "en": "Otis added a brake that holds the cabin even if the cable breaks.",
          "pl": "Otis dodał hamulec, który trzyma kabinę, nawet gdy lina się zerwie."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Безпечний ліфт.",
          "en": "Four cards are left — The safety elevator is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Bezpieczna winda."
        }
      }
    ]
  },
  {
    "id": "T0207",
    "key": "world_inv:what_elevator",
    "level": 41,
    "category": "energy_transport",
    "mechanic": "UI_GRID_CHOICE",
    "prompt": {
      "uk": "Який винахід пов’язаний із цим: Еліша Отіс?",
      "en": "Which invention goes with this: Elisha Otis?",
      "pl": "Który wynalazek wiąże się z tym: Elisha Otis?"
    },
    "options": [
      {
        "id": "papyrus",
        "emoji": "📜",
        "label": {
          "uk": "Папірус",
          "en": "Papyrus",
          "pl": "Papirus"
        }
      },
      {
        "id": "pendulum_clock",
        "emoji": "🕰️",
        "label": {
          "uk": "Годинник із маятником",
          "en": "The pendulum clock",
          "pl": "Zegar wahadłowy"
        }
      },
      {
        "id": "zipper",
        "emoji": "🤐",
        "label": {
          "uk": "Застібка-блискавка",
          "en": "The zip",
          "pl": "Zamek błyskawiczny"
        }
      },
      {
        "id": "tyre",
        "emoji": "🛞",
        "label": {
          "uk": "Надувна шина",
          "en": "The air-filled tyre",
          "pl": "Opona pneumatyczna"
        }
      },
      {
        "id": "chronometer",
        "emoji": "⌚",
        "label": {
          "uk": "Морський хронометр",
          "en": "The marine chronometer",
          "pl": "Chronometr morski"
        }
      },
      {
        "id": "potters_wheel",
        "emoji": "🏺",
        "label": {
          "uk": "Гончарний круг",
          "en": "The potter’s wheel",
          "pl": "Koło garncarskie"
        }
      },
      {
        "id": "velcro",
        "emoji": "🐕",
        "label": {
          "uk": "Липучка",
          "en": "Velcro",
          "pl": "Rzep"
        }
      },
      {
        "id": "steamboat",
        "emoji": "🛳️",
        "label": {
          "uk": "Пароплав",
          "en": "The steamboat",
          "pl": "Parowiec"
        }
      },
      {
        "id": "elevator",
        "emoji": "🛗",
        "label": {
          "uk": "Безпечний ліфт",
          "en": "The safety elevator",
          "pl": "Bezpieczna winda"
        }
      }
    ],
    "correctId": "elevator",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Цей винахід піднімає людей на верхні поверхи.",
          "en": "This invention lifts people to the top floors.",
          "pl": "Ten wynalazek wwozi ludzi na wyższe piętra."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Отіс додав гальмо, яке тримає кабіну, навіть якщо канат розірветься.",
          "en": "Otis added a brake that holds the cabin even if the cable breaks.",
          "pl": "Otis dodał hamulec, który trzyma kabinę, nawet gdy lina się zerwie."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Безпечний ліфт.",
          "en": "Four cards are left — The safety elevator is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Bezpieczna winda."
        }
      }
    ]
  },
  {
    "id": "T0208",
    "key": "world_inv:match_abacus_elevator_steam_train",
    "level": 41,
    "category": "energy_transport",
    "mechanic": "UI_DRAG_MATCH",
    "prompt": {
      "uk": "З’єднай кожен винахід із тим, хто чи де його придумав",
      "en": "Match each invention with who or where it was thought up",
      "pl": "Połącz każdy wynalazek z tym, kto lub gdzie go wymyślił"
    },
    "items": [
      {
        "id": "elevator",
        "emoji": "🛗",
        "label": {
          "uk": "Безпечний ліфт",
          "en": "The safety elevator",
          "pl": "Bezpieczna winda"
        }
      },
      {
        "id": "abacus",
        "emoji": "🧮",
        "label": {
          "uk": "Абак",
          "en": "The abacus",
          "pl": "Abakus"
        }
      },
      {
        "id": "steam_train",
        "emoji": "🚂",
        "label": {
          "uk": "Паровоз",
          "en": "The steam locomotive",
          "pl": "Parowóz"
        }
      }
    ],
    "slots": [
      {
        "id": "slot_steam_train",
        "emoji": "🔥",
        "label": {
          "uk": "Джордж Стефенсон",
          "en": "George Stephenson",
          "pl": "George Stephenson"
        }
      },
      {
        "id": "slot_elevator",
        "emoji": "🛗",
        "label": {
          "uk": "Еліша Отіс",
          "en": "Elisha Otis",
          "pl": "Elisha Otis"
        }
      },
      {
        "id": "slot_abacus",
        "emoji": "🟤",
        "label": {
          "uk": "купці давньої Месопотамії",
          "en": "merchants of ancient Mesopotamia",
          "pl": "kupcy dawnej Mezopotamii"
        }
      }
    ],
    "pairs": {
      "elevator": "slot_elevator",
      "abacus": "slot_abacus",
      "steam_train": "slot_steam_train"
    },
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Згадай, хто придумав кожну річ і в якій країні.",
          "en": "Think who thought up each thing and in which country.",
          "pl": "Pomyśl, kto wymyślił każdą rzecz i w jakim kraju."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей винахід піднімає людей на верхні поверхи.",
          "en": "This invention lifts people to the top floors.",
          "pl": "Ten wynalazek wwozi ludzi na wyższe piętra."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:elevator,slot_elevator",
        "text": {
          "uk": "Перша пара світиться: Безпечний ліфт — Еліша Отіс.",
          "en": "The first pair is glowing: The safety elevator — Elisha Otis.",
          "pl": "Pierwsza para świeci: Bezpieczna winda — Elisha Otis."
        }
      }
    ]
  },
  {
    "id": "T0209",
    "key": "world_inv:chrono_wheel_sailboat_elevator",
    "level": 41,
    "category": "ancient_mechanics",
    "mechanic": "UI_CHRONO_SEQUENCE",
    "prompt": {
      "uk": "Розстав винаходи на часовій лінії: від найдавнішого до найновішого",
      "en": "Place the inventions on the timeline from the earliest to the latest",
      "pl": "Ułóż wynalazki na osi czasu: od najdawniejszego do najnowszego"
    },
    "timelineTheme": "history_portal",
    "ends": {
      "uk": [
        "Найдавніше",
        "Найновіше"
      ],
      "en": [
        "Earliest",
        "Latest"
      ],
      "pl": [
        "Najdawniej",
        "Najnowsze"
      ]
    },
    "cards": [
      {
        "id": "wheel",
        "emoji": "🛞",
        "label": {
          "uk": "Колесо",
          "en": "The wheel",
          "pl": "Koło"
        }
      },
      {
        "id": "sailboat",
        "emoji": "⛵",
        "label": {
          "uk": "Вітрильний човен",
          "en": "The sailing boat",
          "pl": "Łódź żaglowa"
        }
      },
      {
        "id": "elevator",
        "emoji": "🛗",
        "label": {
          "uk": "Безпечний ліфт",
          "en": "The safety elevator",
          "pl": "Bezpieczna winda"
        }
      }
    ],
    "initial": [
      "sailboat",
      "wheel",
      "elevator"
    ],
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, що з’явилося найдавніше, а що — найпізніше.",
          "en": "Think which came first and which came last.",
          "pl": "Pomyśl, co pojawiło się najdawniej, a co najpóźniej."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Роки винаходу: Вітрильний човен — бл. 3000 р. до н. е., Колесо — бл. 3500 р. до н. е., Безпечний ліфт — 1852.",
          "en": "Years of invention: The sailing boat — c. 3000 BC, The wheel — c. 3500 BC, The safety elevator — 1852.",
          "pl": "Lata wynalezienia: Łódź żaglowa — ok. 3000 p.n.e., Koło — ok. 3500 p.n.e., Bezpieczna winda — 1852."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:slot_1,wheel",
        "text": {
          "uk": "Перша картка на осі — Колесо.",
          "en": "The first card on the timeline is The wheel.",
          "pl": "Pierwsza karta na osi to Koło."
        }
      }
    ]
  },
  {
    "id": "T0210",
    "key": "world_inv:sort_elevator",
    "level": 41,
    "category": "energy_transport",
    "mechanic": "UI_SORTER_BINS",
    "prompt": {
      "uk": "У яку скриньку покласти картку «Безпечний ліфт»?",
      "en": "Which box does the card “The safety elevator” go in?",
      "pl": "Do którego pudełka włożyć kartę „Bezpieczna winda”?"
    },
    "item": {
      "id": "elevator",
      "emoji": "🛗",
      "label": {
        "uk": "Безпечний ліфт",
        "en": "The safety elevator",
        "pl": "Bezpieczna winda"
      }
    },
    "bins": [
      {
        "id": "move",
        "emoji": "🚗",
        "label": {
          "uk": "Транспорт і подорожі",
          "en": "Transport and travel",
          "pl": "Transport i podróże"
        }
      },
      {
        "id": "talk",
        "emoji": "📞",
        "label": {
          "uk": "Зв’язок і знання",
          "en": "Communication and knowledge",
          "pl": "Łączność i wiedza"
        }
      },
      {
        "id": "see",
        "emoji": "🔬",
        "label": {
          "uk": "Наука й вимірювання",
          "en": "Science and measuring",
          "pl": "Nauka i pomiary"
        }
      },
      {
        "id": "home",
        "emoji": "🏠",
        "label": {
          "uk": "Дім і енергія",
          "en": "Home and energy",
          "pl": "Dom i energia"
        }
      }
    ],
    "correctBinId": "move",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, для чого цей винахід потрібен людям.",
          "en": "Think what people use this invention for.",
          "pl": "Pomyśl, do czego ludzie używają tego wynalazku."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей винахід піднімає людей на верхні поверхи.",
          "en": "This invention lifts people to the top floors.",
          "pl": "Ten wynalazek wwozi ludzi na wyższe piętra."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": null,
        "text": {
          "uk": "Цей винахід — у скриньці «Транспорт і подорожі».",
          "en": "This invention goes in the box “Transport and travel”.",
          "pl": "Ten wynalazek trafia do pudełka „Transport i podróże”."
        }
      }
    ]
  }
]
```

## Рівень 42 — Лінза Френеля
```json
[
  {
    "id": "T0211",
    "key": "world_inv:mystery_fresnel_lens",
    "level": 42,
    "category": "medicine_science_it",
    "mechanic": "UI_MYSTERY_CASE",
    "caseTheme": "lab",
    "prompt": {
      "uk": "Відкрий валізу винахідника: на який винахід указують ці три підказки?",
      "en": "Open the inventor’s case: which invention do these three clues point to?",
      "pl": "Otwórz walizkę wynalazcy: na jaki wynalazek wskazują te trzy poszlaki?"
    },
    "clues": [
      {
        "id": "clue_1",
        "emoji": "🗼",
        "label": {
          "uk": "Маяк",
          "en": "A lighthouse",
          "pl": "Latarnia morska"
        }
      },
      {
        "id": "clue_2",
        "emoji": "💡",
        "label": {
          "uk": "Промінь, що видно здалеку",
          "en": "A beam seen from far away",
          "pl": "Promień widoczny z daleka"
        }
      },
      {
        "id": "clue_3",
        "emoji": "🔍",
        "label": {
          "uk": "Скло з кільцями",
          "en": "Glass with rings",
          "pl": "Szkło z pierścieniami"
        }
      }
    ],
    "options": [
      {
        "id": "velcro",
        "emoji": "🐕",
        "label": {
          "uk": "Липучка",
          "en": "Velcro",
          "pl": "Rzep"
        }
      },
      {
        "id": "fresnel_lens",
        "emoji": "🗼",
        "label": {
          "uk": "Лінза Френеля",
          "en": "The Fresnel lens",
          "pl": "Soczewka Fresnela"
        }
      },
      {
        "id": "potters_wheel",
        "emoji": "🏺",
        "label": {
          "uk": "Гончарний круг",
          "en": "The potter’s wheel",
          "pl": "Koło garncarskie"
        }
      },
      {
        "id": "tyre",
        "emoji": "🛞",
        "label": {
          "uk": "Надувна шина",
          "en": "The air-filled tyre",
          "pl": "Opona pneumatyczna"
        }
      },
      {
        "id": "elevator",
        "emoji": "🛗",
        "label": {
          "uk": "Безпечний ліфт",
          "en": "The safety elevator",
          "pl": "Bezpieczna winda"
        }
      },
      {
        "id": "papyrus",
        "emoji": "📜",
        "label": {
          "uk": "Папірус",
          "en": "Papyrus",
          "pl": "Papirus"
        }
      },
      {
        "id": "pendulum_clock",
        "emoji": "🕰️",
        "label": {
          "uk": "Годинник із маятником",
          "en": "The pendulum clock",
          "pl": "Zegar wahadłowy"
        }
      },
      {
        "id": "zipper",
        "emoji": "🤐",
        "label": {
          "uk": "Застібка-блискавка",
          "en": "The zip",
          "pl": "Zamek błyskawiczny"
        }
      },
      {
        "id": "chronometer",
        "emoji": "⌚",
        "label": {
          "uk": "Морський хронометр",
          "en": "The marine chronometer",
          "pl": "Chronometr morski"
        }
      }
    ],
    "correctId": "fresnel_lens",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:clue_1",
        "text": {
          "uk": "Ця лінза допомагає маякам світити дуже далеко.",
          "en": "This lens helps lighthouses shine very far.",
          "pl": "Ta soczewka pomaga latarniom morskim świecić bardzo daleko."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "pulse:clue_2,clue_3",
        "text": {
          "uk": "Її придумав французький фізик у 1822 році.",
          "en": "A French physicist invented it in 1822.",
          "pl": "Wymyślił ją francuski fizyk w 1822 roku."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Лінза Френеля.",
          "en": "Four cards are left — The Fresnel lens is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Soczewka Fresnela."
        }
      }
    ]
  },
  {
    "id": "T0212",
    "key": "world_inv:what_fresnel_lens",
    "level": 42,
    "category": "medicine_science_it",
    "mechanic": "UI_GRID_CHOICE",
    "prompt": {
      "uk": "Який винахід пов’язаний із цим: Оґюстен Френель?",
      "en": "Which invention goes with this: Augustin Fresnel?",
      "pl": "Który wynalazek wiąże się z tym: Augustin Fresnel?"
    },
    "options": [
      {
        "id": "velcro",
        "emoji": "🐕",
        "label": {
          "uk": "Липучка",
          "en": "Velcro",
          "pl": "Rzep"
        }
      },
      {
        "id": "potters_wheel",
        "emoji": "🏺",
        "label": {
          "uk": "Гончарний круг",
          "en": "The potter’s wheel",
          "pl": "Koło garncarskie"
        }
      },
      {
        "id": "elevator",
        "emoji": "🛗",
        "label": {
          "uk": "Безпечний ліфт",
          "en": "The safety elevator",
          "pl": "Bezpieczna winda"
        }
      },
      {
        "id": "fresnel_lens",
        "emoji": "🗼",
        "label": {
          "uk": "Лінза Френеля",
          "en": "The Fresnel lens",
          "pl": "Soczewka Fresnela"
        }
      },
      {
        "id": "tyre",
        "emoji": "🛞",
        "label": {
          "uk": "Надувна шина",
          "en": "The air-filled tyre",
          "pl": "Opona pneumatyczna"
        }
      },
      {
        "id": "chronometer",
        "emoji": "⌚",
        "label": {
          "uk": "Морський хронометр",
          "en": "The marine chronometer",
          "pl": "Chronometr morski"
        }
      },
      {
        "id": "zipper",
        "emoji": "🤐",
        "label": {
          "uk": "Застібка-блискавка",
          "en": "The zip",
          "pl": "Zamek błyskawiczny"
        }
      },
      {
        "id": "pendulum_clock",
        "emoji": "🕰️",
        "label": {
          "uk": "Годинник із маятником",
          "en": "The pendulum clock",
          "pl": "Zegar wahadłowy"
        }
      },
      {
        "id": "papyrus",
        "emoji": "📜",
        "label": {
          "uk": "Папірус",
          "en": "Papyrus",
          "pl": "Papirus"
        }
      }
    ],
    "correctId": "fresnel_lens",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Ця лінза допомагає маякам світити дуже далеко.",
          "en": "This lens helps lighthouses shine very far.",
          "pl": "Ta soczewka pomaga latarniom morskim świecić bardzo daleko."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Її придумав французький фізик у 1822 році.",
          "en": "A French physicist invented it in 1822.",
          "pl": "Wymyślił ją francuski fizyk w 1822 roku."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Лінза Френеля.",
          "en": "Four cards are left — The Fresnel lens is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Soczewka Fresnela."
        }
      }
    ]
  },
  {
    "id": "T0213",
    "key": "world_inv:match_fresnel_lens_internet_tractor",
    "level": 42,
    "category": "medicine_science_it",
    "mechanic": "UI_DRAG_MATCH",
    "prompt": {
      "uk": "З’єднай кожен винахід із тим, хто чи де його придумав",
      "en": "Match each invention with who or where it was thought up",
      "pl": "Połącz każdy wynalazek z tym, kto lub gdzie go wymyślił"
    },
    "items": [
      {
        "id": "fresnel_lens",
        "emoji": "🗼",
        "label": {
          "uk": "Лінза Френеля",
          "en": "The Fresnel lens",
          "pl": "Soczewka Fresnela"
        }
      },
      {
        "id": "internet",
        "emoji": "🌐",
        "label": {
          "uk": "Інтернет",
          "en": "The internet",
          "pl": "Internet"
        }
      },
      {
        "id": "tractor",
        "emoji": "🚜",
        "label": {
          "uk": "Трактор",
          "en": "The tractor",
          "pl": "Traktor"
        }
      }
    ],
    "slots": [
      {
        "id": "slot_internet",
        "emoji": "💻",
        "label": {
          "uk": "перша мережа комп’ютерів у США",
          "en": "the first computer network in the USA",
          "pl": "pierwsza sieć komputerów w USA"
        }
      },
      {
        "id": "slot_tractor",
        "emoji": "🌾",
        "label": {
          "uk": "Джон Фрьоліх",
          "en": "John Froelich",
          "pl": "John Froelich"
        }
      },
      {
        "id": "slot_fresnel_lens",
        "emoji": "🗼",
        "label": {
          "uk": "Оґюстен Френель",
          "en": "Augustin Fresnel",
          "pl": "Augustin Fresnel"
        }
      }
    ],
    "pairs": {
      "fresnel_lens": "slot_fresnel_lens",
      "internet": "slot_internet",
      "tractor": "slot_tractor"
    },
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Згадай, хто придумав кожну річ і в якій країні.",
          "en": "Think who thought up each thing and in which country.",
          "pl": "Pomyśl, kto wymyślił każdą rzecz i w jakim kraju."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Ця лінза допомагає маякам світити дуже далеко.",
          "en": "This lens helps lighthouses shine very far.",
          "pl": "Ta soczewka pomaga latarniom morskim świecić bardzo daleko."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:fresnel_lens,slot_fresnel_lens",
        "text": {
          "uk": "Перша пара світиться: Лінза Френеля — Оґюстен Френель.",
          "en": "The first pair is glowing: The Fresnel lens — Augustin Fresnel.",
          "pl": "Pierwsza para świeci: Soczewka Fresnela — Augustin Fresnel."
        }
      }
    ]
  },
  {
    "id": "T0214",
    "key": "world_inv:chrono_submarine_fresnel_lens_zipper",
    "level": 42,
    "category": "ancient_mechanics",
    "mechanic": "UI_CHRONO_SEQUENCE",
    "prompt": {
      "uk": "Розстав винаходи на часовій лінії: від найдавнішого до найновішого",
      "en": "Place the inventions on the timeline from the earliest to the latest",
      "pl": "Ułóż wynalazki na osi czasu: od najdawniejszego do najnowszego"
    },
    "timelineTheme": "history_portal",
    "ends": {
      "uk": [
        "Найдавніше",
        "Найновіше"
      ],
      "en": [
        "Earliest",
        "Latest"
      ],
      "pl": [
        "Najdawniej",
        "Najnowsze"
      ]
    },
    "cards": [
      {
        "id": "submarine",
        "emoji": "🛥️",
        "label": {
          "uk": "Підводний човен",
          "en": "The submarine",
          "pl": "Łódź podwodna"
        }
      },
      {
        "id": "fresnel_lens",
        "emoji": "🗼",
        "label": {
          "uk": "Лінза Френеля",
          "en": "The Fresnel lens",
          "pl": "Soczewka Fresnela"
        }
      },
      {
        "id": "zipper",
        "emoji": "🤐",
        "label": {
          "uk": "Застібка-блискавка",
          "en": "The zip",
          "pl": "Zamek błyskawiczny"
        }
      }
    ],
    "initial": [
      "submarine",
      "zipper",
      "fresnel_lens"
    ],
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, що з’явилося найдавніше, а що — найпізніше.",
          "en": "Think which came first and which came last.",
          "pl": "Pomyśl, co pojawiło się najdawniej, a co najpóźniej."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Роки винаходу: Підводний човен — 1620, Застібка-блискавка — 1913, Лінза Френеля — 1822.",
          "en": "Years of invention: The submarine — 1620, The zip — 1913, The Fresnel lens — 1822.",
          "pl": "Lata wynalezienia: Łódź podwodna — 1620, Zamek błyskawiczny — 1913, Soczewka Fresnela — 1822."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:slot_1,submarine",
        "text": {
          "uk": "Перша картка на осі — Підводний човен.",
          "en": "The first card on the timeline is The submarine.",
          "pl": "Pierwsza karta na osi to Łódź podwodna."
        }
      }
    ]
  },
  {
    "id": "T0215",
    "key": "world_inv:sort_fresnel_lens",
    "level": 42,
    "category": "medicine_science_it",
    "mechanic": "UI_SORTER_BINS",
    "prompt": {
      "uk": "У яку скриньку покласти картку «Лінза Френеля»?",
      "en": "Which box does the card “The Fresnel lens” go in?",
      "pl": "Do którego pudełka włożyć kartę „Soczewka Fresnela”?"
    },
    "item": {
      "id": "fresnel_lens",
      "emoji": "🗼",
      "label": {
        "uk": "Лінза Френеля",
        "en": "The Fresnel lens",
        "pl": "Soczewka Fresnela"
      }
    },
    "bins": [
      {
        "id": "move",
        "emoji": "🚗",
        "label": {
          "uk": "Транспорт і подорожі",
          "en": "Transport and travel",
          "pl": "Transport i podróże"
        }
      },
      {
        "id": "talk",
        "emoji": "📞",
        "label": {
          "uk": "Зв’язок і знання",
          "en": "Communication and knowledge",
          "pl": "Łączność i wiedza"
        }
      },
      {
        "id": "see",
        "emoji": "🔬",
        "label": {
          "uk": "Наука й вимірювання",
          "en": "Science and measuring",
          "pl": "Nauka i pomiary"
        }
      },
      {
        "id": "home",
        "emoji": "🏠",
        "label": {
          "uk": "Дім і енергія",
          "en": "Home and energy",
          "pl": "Dom i energia"
        }
      }
    ],
    "correctBinId": "see",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, для чого цей винахід потрібен людям.",
          "en": "Think what people use this invention for.",
          "pl": "Pomyśl, do czego ludzie używają tego wynalazku."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Ця лінза допомагає маякам світити дуже далеко.",
          "en": "This lens helps lighthouses shine very far.",
          "pl": "Ta soczewka pomaga latarniom morskim świecić bardzo daleko."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": null,
        "text": {
          "uk": "Цей винахід — у скриньці «Наука й вимірювання».",
          "en": "This invention goes in the box “Science and measuring”.",
          "pl": "Ten wynalazek trafia do pudełka „Nauka i pomiary”."
        }
      }
    ]
  }
]
```

## Рівень 43 — Електродвигун
```json
[
  {
    "id": "T0216",
    "key": "world_inv:mystery_electric_motor",
    "level": 43,
    "category": "ancient_mechanics",
    "mechanic": "UI_MYSTERY_CASE",
    "caseTheme": "lab",
    "prompt": {
      "uk": "Відкрий валізу винахідника: на який винахід указують ці три підказки?",
      "en": "Open the inventor’s case: which invention do these three clues point to?",
      "pl": "Otwórz walizkę wynalazcy: na jaki wynalazek wskazują te trzy poszlaki?"
    },
    "clues": [
      {
        "id": "clue_1",
        "emoji": "🧲",
        "label": {
          "uk": "Магніт",
          "en": "A magnet",
          "pl": "Magnes"
        }
      },
      {
        "id": "clue_2",
        "emoji": "🔌",
        "label": {
          "uk": "Струм у дроті",
          "en": "Current in a wire",
          "pl": "Prąd w przewodzie"
        }
      },
      {
        "id": "clue_3",
        "emoji": "🌀",
        "label": {
          "uk": "Вентилятор, що крутиться",
          "en": "A spinning fan",
          "pl": "Obracający się wiatraczek"
        }
      }
    ],
    "options": [
      {
        "id": "zipper",
        "emoji": "🤐",
        "label": {
          "uk": "Застібка-блискавка",
          "en": "The zip",
          "pl": "Zamek błyskawiczny"
        }
      },
      {
        "id": "electric_motor",
        "emoji": "⚙️",
        "label": {
          "uk": "Електродвигун",
          "en": "The electric motor",
          "pl": "Silnik elektryczny"
        }
      },
      {
        "id": "chronometer",
        "emoji": "⌚",
        "label": {
          "uk": "Морський хронометр",
          "en": "The marine chronometer",
          "pl": "Chronometr morski"
        }
      },
      {
        "id": "potters_wheel",
        "emoji": "🏺",
        "label": {
          "uk": "Гончарний круг",
          "en": "The potter’s wheel",
          "pl": "Koło garncarskie"
        }
      },
      {
        "id": "fresnel_lens",
        "emoji": "🗼",
        "label": {
          "uk": "Лінза Френеля",
          "en": "The Fresnel lens",
          "pl": "Soczewka Fresnela"
        }
      },
      {
        "id": "elevator",
        "emoji": "🛗",
        "label": {
          "uk": "Безпечний ліфт",
          "en": "The safety elevator",
          "pl": "Bezpieczna winda"
        }
      },
      {
        "id": "velcro",
        "emoji": "🐕",
        "label": {
          "uk": "Липучка",
          "en": "Velcro",
          "pl": "Rzep"
        }
      },
      {
        "id": "papyrus",
        "emoji": "📜",
        "label": {
          "uk": "Папірус",
          "en": "Papyrus",
          "pl": "Papirus"
        }
      },
      {
        "id": "tyre",
        "emoji": "🛞",
        "label": {
          "uk": "Надувна шина",
          "en": "The air-filled tyre",
          "pl": "Opona pneumatyczna"
        }
      }
    ],
    "correctId": "electric_motor",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:clue_1",
        "text": {
          "uk": "Цей винахід перетворює електрику на рух.",
          "en": "This invention turns electricity into movement.",
          "pl": "Ten wynalazek zamienia prąd w ruch."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "pulse:clue_2,clue_3",
        "text": {
          "uk": "Перший такий прилад показав англієць Фарадей у 1821 році.",
          "en": "The Englishman Faraday showed the first one in 1821.",
          "pl": "Pierwszy taki przyrząd pokazał Anglik Faraday w 1821 roku."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Електродвигун.",
          "en": "Four cards are left — The electric motor is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Silnik elektryczny."
        }
      }
    ]
  },
  {
    "id": "T0217",
    "key": "world_inv:what_electric_motor",
    "level": 43,
    "category": "ancient_mechanics",
    "mechanic": "UI_GRID_CHOICE",
    "prompt": {
      "uk": "Який винахід пов’язаний із цим: Майкл Фарадей?",
      "en": "Which invention goes with this: Michael Faraday?",
      "pl": "Który wynalazek wiąże się z tym: Michael Faraday?"
    },
    "options": [
      {
        "id": "tyre",
        "emoji": "🛞",
        "label": {
          "uk": "Надувна шина",
          "en": "The air-filled tyre",
          "pl": "Opona pneumatyczna"
        }
      },
      {
        "id": "electric_motor",
        "emoji": "⚙️",
        "label": {
          "uk": "Електродвигун",
          "en": "The electric motor",
          "pl": "Silnik elektryczny"
        }
      },
      {
        "id": "zipper",
        "emoji": "🤐",
        "label": {
          "uk": "Застібка-блискавка",
          "en": "The zip",
          "pl": "Zamek błyskawiczny"
        }
      },
      {
        "id": "papyrus",
        "emoji": "📜",
        "label": {
          "uk": "Папірус",
          "en": "Papyrus",
          "pl": "Papirus"
        }
      },
      {
        "id": "fresnel_lens",
        "emoji": "🗼",
        "label": {
          "uk": "Лінза Френеля",
          "en": "The Fresnel lens",
          "pl": "Soczewka Fresnela"
        }
      },
      {
        "id": "elevator",
        "emoji": "🛗",
        "label": {
          "uk": "Безпечний ліфт",
          "en": "The safety elevator",
          "pl": "Bezpieczna winda"
        }
      },
      {
        "id": "velcro",
        "emoji": "🐕",
        "label": {
          "uk": "Липучка",
          "en": "Velcro",
          "pl": "Rzep"
        }
      },
      {
        "id": "chronometer",
        "emoji": "⌚",
        "label": {
          "uk": "Морський хронометр",
          "en": "The marine chronometer",
          "pl": "Chronometr morski"
        }
      },
      {
        "id": "potters_wheel",
        "emoji": "🏺",
        "label": {
          "uk": "Гончарний круг",
          "en": "The potter’s wheel",
          "pl": "Koło garncarskie"
        }
      }
    ],
    "correctId": "electric_motor",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Цей винахід перетворює електрику на рух.",
          "en": "This invention turns electricity into movement.",
          "pl": "Ten wynalazek zamienia prąd w ruch."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Перший такий прилад показав англієць Фарадей у 1821 році.",
          "en": "The Englishman Faraday showed the first one in 1821.",
          "pl": "Pierwszy taki przyrząd pokazał Anglik Faraday w 1821 roku."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Електродвигун.",
          "en": "Four cards are left — The electric motor is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Silnik elektryczny."
        }
      }
    ]
  },
  {
    "id": "T0218",
    "key": "world_inv:match_electric_motor_glasses_satellite",
    "level": 43,
    "category": "ancient_mechanics",
    "mechanic": "UI_DRAG_MATCH",
    "prompt": {
      "uk": "З’єднай кожен винахід із тим, хто чи де його придумав",
      "en": "Match each invention with who or where it was thought up",
      "pl": "Połącz każdy wynalazek z tym, kto lub gdzie go wymyślił"
    },
    "items": [
      {
        "id": "electric_motor",
        "emoji": "⚙️",
        "label": {
          "uk": "Електродвигун",
          "en": "The electric motor",
          "pl": "Silnik elektryczny"
        }
      },
      {
        "id": "glasses",
        "emoji": "👓",
        "label": {
          "uk": "Окуляри",
          "en": "Eyeglasses",
          "pl": "Okulary"
        }
      },
      {
        "id": "satellite",
        "emoji": "🛰️",
        "label": {
          "uk": "Штучний супутник Землі",
          "en": "The artificial satellite",
          "pl": "Sztuczny satelita Ziemi"
        }
      }
    ],
    "slots": [
      {
        "id": "slot_electric_motor",
        "emoji": "🧲",
        "label": {
          "uk": "Майкл Фарадей",
          "en": "Michael Faraday",
          "pl": "Michael Faraday"
        }
      },
      {
        "id": "slot_glasses",
        "emoji": "🔍",
        "label": {
          "uk": "майстри Італії",
          "en": "craftsmen of Italy",
          "pl": "rzemieślnicy z Włoch"
        }
      },
      {
        "id": "slot_satellite",
        "emoji": "⚪",
        "label": {
          "uk": "супутник «Спутник-1»",
          "en": "the satellite Sputnik 1",
          "pl": "satelita Sputnik 1"
        }
      }
    ],
    "pairs": {
      "electric_motor": "slot_electric_motor",
      "glasses": "slot_glasses",
      "satellite": "slot_satellite"
    },
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Згадай, хто придумав кожну річ і в якій країні.",
          "en": "Think who thought up each thing and in which country.",
          "pl": "Pomyśl, kto wymyślił każdą rzecz i w jakim kraju."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей винахід перетворює електрику на рух.",
          "en": "This invention turns electricity into movement.",
          "pl": "Ten wynalazek zamienia prąd w ruch."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:electric_motor,slot_electric_motor",
        "text": {
          "uk": "Перша пара світиться: Електродвигун — Майкл Фарадей.",
          "en": "The first pair is glowing: The electric motor — Michael Faraday.",
          "pl": "Pierwsza para świeci: Silnik elektryczny — Michael Faraday."
        }
      }
    ]
  },
  {
    "id": "T0219",
    "key": "world_inv:chrono_mech_clock_electric_motor_vacuum",
    "level": 43,
    "category": "ancient_mechanics",
    "mechanic": "UI_CHRONO_SEQUENCE",
    "prompt": {
      "uk": "Розстав винаходи на часовій лінії: від найдавнішого до найновішого",
      "en": "Place the inventions on the timeline from the earliest to the latest",
      "pl": "Ułóż wynalazki na osi czasu: od najdawniejszego do najnowszego"
    },
    "timelineTheme": "history_portal",
    "ends": {
      "uk": [
        "Найдавніше",
        "Найновіше"
      ],
      "en": [
        "Earliest",
        "Latest"
      ],
      "pl": [
        "Najdawniej",
        "Najnowsze"
      ]
    },
    "cards": [
      {
        "id": "mech_clock",
        "emoji": "🕰️",
        "label": {
          "uk": "Механічний годинник",
          "en": "The mechanical clock",
          "pl": "Zegar mechaniczny"
        }
      },
      {
        "id": "electric_motor",
        "emoji": "⚙️",
        "label": {
          "uk": "Електродвигун",
          "en": "The electric motor",
          "pl": "Silnik elektryczny"
        }
      },
      {
        "id": "vacuum",
        "emoji": "🧹",
        "label": {
          "uk": "Пилосос",
          "en": "The vacuum cleaner",
          "pl": "Odkurzacz"
        }
      }
    ],
    "initial": [
      "electric_motor",
      "vacuum",
      "mech_clock"
    ],
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, що з’явилося найдавніше, а що — найпізніше.",
          "en": "Think which came first and which came last.",
          "pl": "Pomyśl, co pojawiło się najdawniej, a co najpóźniej."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Роки винаходу: Електродвигун — 1821, Пилосос — 1901, Механічний годинник — бл. 1300.",
          "en": "Years of invention: The electric motor — 1821, The vacuum cleaner — 1901, The mechanical clock — c. 1300.",
          "pl": "Lata wynalezienia: Silnik elektryczny — 1821, Odkurzacz — 1901, Zegar mechaniczny — ok. 1300."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:slot_1,mech_clock",
        "text": {
          "uk": "Перша картка на осі — Механічний годинник.",
          "en": "The first card on the timeline is The mechanical clock.",
          "pl": "Pierwsza karta na osi to Zegar mechaniczny."
        }
      }
    ]
  },
  {
    "id": "T0220",
    "key": "world_inv:sort_electric_motor",
    "level": 43,
    "category": "ancient_mechanics",
    "mechanic": "UI_SORTER_BINS",
    "prompt": {
      "uk": "У яку скриньку покласти картку «Електродвигун»?",
      "en": "Which box does the card “The electric motor” go in?",
      "pl": "Do którego pudełka włożyć kartę „Silnik elektryczny”?"
    },
    "item": {
      "id": "electric_motor",
      "emoji": "⚙️",
      "label": {
        "uk": "Електродвигун",
        "en": "The electric motor",
        "pl": "Silnik elektryczny"
      }
    },
    "bins": [
      {
        "id": "move",
        "emoji": "🚗",
        "label": {
          "uk": "Транспорт і подорожі",
          "en": "Transport and travel",
          "pl": "Transport i podróże"
        }
      },
      {
        "id": "talk",
        "emoji": "📞",
        "label": {
          "uk": "Зв’язок і знання",
          "en": "Communication and knowledge",
          "pl": "Łączność i wiedza"
        }
      },
      {
        "id": "see",
        "emoji": "🔬",
        "label": {
          "uk": "Наука й вимірювання",
          "en": "Science and measuring",
          "pl": "Nauka i pomiary"
        }
      },
      {
        "id": "home",
        "emoji": "🏠",
        "label": {
          "uk": "Дім і енергія",
          "en": "Home and energy",
          "pl": "Dom i energia"
        }
      }
    ],
    "correctBinId": "home",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, для чого цей винахід потрібен людям.",
          "en": "Think what people use this invention for.",
          "pl": "Pomyśl, do czego ludzie używają tego wynalazku."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей винахід перетворює електрику на рух.",
          "en": "This invention turns electricity into movement.",
          "pl": "Ten wynalazek zamienia prąd w ruch."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": null,
        "text": {
          "uk": "Цей винахід — у скриньці «Дім і енергія».",
          "en": "This invention goes in the box “Home and energy”.",
          "pl": "Ten wynalazek trafia do pudełka „Dom i energia”."
        }
      }
    ]
  }
]
```

## Рівень 44 — Плуг
```json
[
  {
    "id": "T0221",
    "key": "world_inv:mystery_plough",
    "level": 44,
    "category": "ancient_mechanics",
    "mechanic": "UI_MYSTERY_CASE",
    "caseTheme": "lab",
    "prompt": {
      "uk": "Відкрий валізу винахідника: на який винахід указують ці три підказки?",
      "en": "Open the inventor’s case: which invention do these three clues point to?",
      "pl": "Otwórz walizkę wynalazcy: na jaki wynalazek wskazują te trzy poszlaki?"
    },
    "clues": [
      {
        "id": "clue_1",
        "emoji": "🐂",
        "label": {
          "uk": "Воли в упряжі",
          "en": "Oxen in a harness",
          "pl": "Woły w zaprzęgu"
        }
      },
      {
        "id": "clue_2",
        "emoji": "🪵",
        "label": {
          "uk": "Загнута дерев’яна палиця",
          "en": "A curved wooden stick",
          "pl": "Zakrzywiony drewniany drąg"
        }
      },
      {
        "id": "clue_3",
        "emoji": "🌾",
        "label": {
          "uk": "Борозни на полі",
          "en": "Furrows in a field",
          "pl": "Bruzdy na polu"
        }
      }
    ],
    "options": [
      {
        "id": "papyrus",
        "emoji": "📜",
        "label": {
          "uk": "Папірус",
          "en": "Papyrus",
          "pl": "Papirus"
        }
      },
      {
        "id": "tyre",
        "emoji": "🛞",
        "label": {
          "uk": "Надувна шина",
          "en": "The air-filled tyre",
          "pl": "Opona pneumatyczna"
        }
      },
      {
        "id": "chronometer",
        "emoji": "⌚",
        "label": {
          "uk": "Морський хронометр",
          "en": "The marine chronometer",
          "pl": "Chronometr morski"
        }
      },
      {
        "id": "elevator",
        "emoji": "🛗",
        "label": {
          "uk": "Безпечний ліфт",
          "en": "The safety elevator",
          "pl": "Bezpieczna winda"
        }
      },
      {
        "id": "plough",
        "emoji": "🐂",
        "label": {
          "uk": "Плуг",
          "en": "The plough",
          "pl": "Pług"
        }
      },
      {
        "id": "potters_wheel",
        "emoji": "🏺",
        "label": {
          "uk": "Гончарний круг",
          "en": "The potter’s wheel",
          "pl": "Koło garncarskie"
        }
      },
      {
        "id": "electric_motor",
        "emoji": "⚙️",
        "label": {
          "uk": "Електродвигун",
          "en": "The electric motor",
          "pl": "Silnik elektryczny"
        }
      },
      {
        "id": "fresnel_lens",
        "emoji": "🗼",
        "label": {
          "uk": "Лінза Френеля",
          "en": "The Fresnel lens",
          "pl": "Soczewka Fresnela"
        }
      },
      {
        "id": "velcro",
        "emoji": "🐕",
        "label": {
          "uk": "Липучка",
          "en": "Velcro",
          "pl": "Rzep"
        }
      }
    ],
    "correctId": "plough",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:clue_1",
        "text": {
          "uk": "Цей винахід допомагає готувати землю до посіву.",
          "en": "This invention helps get the soil ready for sowing.",
          "pl": "Ten wynalazek pomaga przygotować ziemię do siewu."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "pulse:clue_2,clue_3",
        "text": {
          "uk": "Його тягнули воли, а він робив у полі рівні борозни.",
          "en": "Oxen pulled it, and it made straight furrows in the field.",
          "pl": "Ciągnęły go woły, a on robił na polu równe bruzdy."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Плуг.",
          "en": "Four cards are left — The plough is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Pług."
        }
      }
    ]
  },
  {
    "id": "T0222",
    "key": "world_inv:what_plough",
    "level": 44,
    "category": "ancient_mechanics",
    "mechanic": "UI_GRID_CHOICE",
    "prompt": {
      "uk": "Який винахід пов’язаний із цим: перші хлібороби Месопотамії?",
      "en": "Which invention goes with this: the first farmers of Mesopotamia?",
      "pl": "Który wynalazek wiąże się z tym: pierwsi rolnicy Mezopotamii?"
    },
    "options": [
      {
        "id": "elevator",
        "emoji": "🛗",
        "label": {
          "uk": "Безпечний ліфт",
          "en": "The safety elevator",
          "pl": "Bezpieczna winda"
        }
      },
      {
        "id": "potters_wheel",
        "emoji": "🏺",
        "label": {
          "uk": "Гончарний круг",
          "en": "The potter’s wheel",
          "pl": "Koło garncarskie"
        }
      },
      {
        "id": "tyre",
        "emoji": "🛞",
        "label": {
          "uk": "Надувна шина",
          "en": "The air-filled tyre",
          "pl": "Opona pneumatyczna"
        }
      },
      {
        "id": "chronometer",
        "emoji": "⌚",
        "label": {
          "uk": "Морський хронометр",
          "en": "The marine chronometer",
          "pl": "Chronometr morski"
        }
      },
      {
        "id": "electric_motor",
        "emoji": "⚙️",
        "label": {
          "uk": "Електродвигун",
          "en": "The electric motor",
          "pl": "Silnik elektryczny"
        }
      },
      {
        "id": "fresnel_lens",
        "emoji": "🗼",
        "label": {
          "uk": "Лінза Френеля",
          "en": "The Fresnel lens",
          "pl": "Soczewka Fresnela"
        }
      },
      {
        "id": "papyrus",
        "emoji": "📜",
        "label": {
          "uk": "Папірус",
          "en": "Papyrus",
          "pl": "Papirus"
        }
      },
      {
        "id": "plough",
        "emoji": "🐂",
        "label": {
          "uk": "Плуг",
          "en": "The plough",
          "pl": "Pług"
        }
      },
      {
        "id": "velcro",
        "emoji": "🐕",
        "label": {
          "uk": "Липучка",
          "en": "Velcro",
          "pl": "Rzep"
        }
      }
    ],
    "correctId": "plough",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Цей винахід допомагає готувати землю до посіву.",
          "en": "This invention helps get the soil ready for sowing.",
          "pl": "Ten wynalazek pomaga przygotować ziemię do siewu."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Його тягнули воли, а він робив у полі рівні борозни.",
          "en": "Oxen pulled it, and it made straight furrows in the field.",
          "pl": "Ciągnęły go woły, a on robił na polu równe bruzdy."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Плуг.",
          "en": "Four cards are left — The plough is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Pług."
        }
      }
    ]
  },
  {
    "id": "T0223",
    "key": "world_inv:match_metro_plough_writing",
    "level": 44,
    "category": "ancient_mechanics",
    "mechanic": "UI_DRAG_MATCH",
    "prompt": {
      "uk": "З’єднай кожен винахід із тим, хто чи де його придумав",
      "en": "Match each invention with who or where it was thought up",
      "pl": "Połącz każdy wynalazek z tym, kto lub gdzie go wymyślił"
    },
    "items": [
      {
        "id": "plough",
        "emoji": "🐂",
        "label": {
          "uk": "Плуг",
          "en": "The plough",
          "pl": "Pług"
        }
      },
      {
        "id": "writing",
        "emoji": "✍️",
        "label": {
          "uk": "Писемність",
          "en": "Writing",
          "pl": "Pismo"
        }
      },
      {
        "id": "metro",
        "emoji": "🚇",
        "label": {
          "uk": "Метро",
          "en": "The underground railway",
          "pl": "Metro"
        }
      }
    ],
    "slots": [
      {
        "id": "slot_metro",
        "emoji": "🕳️",
        "label": {
          "uk": "Лондон",
          "en": "London",
          "pl": "Londyn"
        }
      },
      {
        "id": "slot_plough",
        "emoji": "🐂",
        "label": {
          "uk": "перші хлібороби Месопотамії",
          "en": "the first farmers of Mesopotamia",
          "pl": "pierwsi rolnicy Mezopotamii"
        }
      },
      {
        "id": "slot_writing",
        "emoji": "🧱",
        "label": {
          "uk": "шумери, Стародавня Месопотамія",
          "en": "the Sumerians, Ancient Mesopotamia",
          "pl": "Sumerowie, starożytna Mezopotamia"
        }
      }
    ],
    "pairs": {
      "plough": "slot_plough",
      "writing": "slot_writing",
      "metro": "slot_metro"
    },
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Згадай, хто придумав кожну річ і в якій країні.",
          "en": "Think who thought up each thing and in which country.",
          "pl": "Pomyśl, kto wymyślił każdą rzecz i w jakim kraju."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей винахід допомагає готувати землю до посіву.",
          "en": "This invention helps get the soil ready for sowing.",
          "pl": "Ten wynalazek pomaga przygotować ziemię do siewu."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:plough,slot_plough",
        "text": {
          "uk": "Перша пара світиться: Плуг — перші хлібороби Месопотамії.",
          "en": "The first pair is glowing: The plough — the first farmers of Mesopotamia.",
          "pl": "Pierwsza para świeci: Pług — pierwsi rolnicy Mezopotamii."
        }
      }
    ]
  },
  {
    "id": "T0224",
    "key": "world_inv:chrono_plough_telescope_car",
    "level": 44,
    "category": "ancient_mechanics",
    "mechanic": "UI_CHRONO_SEQUENCE",
    "prompt": {
      "uk": "Розстав винаходи на часовій лінії: від найдавнішого до найновішого",
      "en": "Place the inventions on the timeline from the earliest to the latest",
      "pl": "Ułóż wynalazki na osi czasu: od najdawniejszego do najnowszego"
    },
    "timelineTheme": "history_portal",
    "ends": {
      "uk": [
        "Найдавніше",
        "Найновіше"
      ],
      "en": [
        "Earliest",
        "Latest"
      ],
      "pl": [
        "Najdawniej",
        "Najnowsze"
      ]
    },
    "cards": [
      {
        "id": "plough",
        "emoji": "🐂",
        "label": {
          "uk": "Плуг",
          "en": "The plough",
          "pl": "Pług"
        }
      },
      {
        "id": "telescope",
        "emoji": "🔭",
        "label": {
          "uk": "Телескоп",
          "en": "The telescope",
          "pl": "Teleskop"
        }
      },
      {
        "id": "car",
        "emoji": "🚗",
        "label": {
          "uk": "Автомобіль",
          "en": "The car",
          "pl": "Samochód"
        }
      }
    ],
    "initial": [
      "car",
      "telescope",
      "plough"
    ],
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, що з’явилося найдавніше, а що — найпізніше.",
          "en": "Think which came first and which came last.",
          "pl": "Pomyśl, co pojawiło się najdawniej, a co najpóźniej."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Роки винаходу: Автомобіль — 1886, Телескоп — 1608, Плуг — бл. 3000 р. до н. е..",
          "en": "Years of invention: The car — 1886, The telescope — 1608, The plough — c. 3000 BC.",
          "pl": "Lata wynalezienia: Samochód — 1886, Teleskop — 1608, Pług — ok. 3000 p.n.e.."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:slot_1,plough",
        "text": {
          "uk": "Перша картка на осі — Плуг.",
          "en": "The first card on the timeline is The plough.",
          "pl": "Pierwsza karta na osi to Pług."
        }
      }
    ]
  },
  {
    "id": "T0225",
    "key": "world_inv:sort_plough",
    "level": 44,
    "category": "ancient_mechanics",
    "mechanic": "UI_SORTER_BINS",
    "prompt": {
      "uk": "У яку скриньку покласти картку «Плуг»?",
      "en": "Which box does the card “The plough” go in?",
      "pl": "Do którego pudełka włożyć kartę „Pług”?"
    },
    "item": {
      "id": "plough",
      "emoji": "🐂",
      "label": {
        "uk": "Плуг",
        "en": "The plough",
        "pl": "Pług"
      }
    },
    "bins": [
      {
        "id": "move",
        "emoji": "🚗",
        "label": {
          "uk": "Транспорт і подорожі",
          "en": "Transport and travel",
          "pl": "Transport i podróże"
        }
      },
      {
        "id": "talk",
        "emoji": "📞",
        "label": {
          "uk": "Зв’язок і знання",
          "en": "Communication and knowledge",
          "pl": "Łączność i wiedza"
        }
      },
      {
        "id": "see",
        "emoji": "🔬",
        "label": {
          "uk": "Наука й вимірювання",
          "en": "Science and measuring",
          "pl": "Nauka i pomiary"
        }
      },
      {
        "id": "home",
        "emoji": "🏠",
        "label": {
          "uk": "Дім і енергія",
          "en": "Home and energy",
          "pl": "Dom i energia"
        }
      }
    ],
    "correctBinId": "home",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, для чого цей винахід потрібен людям.",
          "en": "Think what people use this invention for.",
          "pl": "Pomyśl, do czego ludzie używają tego wynalazku."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей винахід допомагає готувати землю до посіву.",
          "en": "This invention helps get the soil ready for sowing.",
          "pl": "Ten wynalazek pomaga przygotować ziemię do siewu."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": null,
        "text": {
          "uk": "Цей винахід — у скриньці «Дім і енергія».",
          "en": "This invention goes in the box “Home and energy”.",
          "pl": "Ten wynalazek trafia do pudełka „Dom i energia”."
        }
      }
    ]
  }
]
```

## Рівень 45 — Кулькова ручка
```json
[
  {
    "id": "T0226",
    "key": "world_inv:mystery_ballpoint",
    "level": 45,
    "category": "communication_media",
    "mechanic": "UI_MYSTERY_CASE",
    "caseTheme": "suitcase",
    "prompt": {
      "uk": "Відкрий валізу винахідника: на який винахід указують ці три підказки?",
      "en": "Open the inventor’s case: which invention do these three clues point to?",
      "pl": "Otwórz walizkę wynalazcy: na jaki wynalazek wskazują te trzy poszlaki?"
    },
    "clues": [
      {
        "id": "clue_1",
        "emoji": "⚪",
        "label": {
          "uk": "Крихітна кулька на кінчику",
          "en": "A tiny ball at the tip",
          "pl": "Malutka kulka na końcu"
        }
      },
      {
        "id": "clue_2",
        "emoji": "🗞️",
        "label": {
          "uk": "Газетна фарба, що швидко сохне",
          "en": "Newspaper ink that dries fast",
          "pl": "Szybkoschnąca farba drukarska"
        }
      },
      {
        "id": "clue_3",
        "emoji": "✏️",
        "label": {
          "uk": "Письмо без клякс",
          "en": "Writing without blots",
          "pl": "Pisanie bez kleksów"
        }
      }
    ],
    "options": [
      {
        "id": "velcro",
        "emoji": "🐕",
        "label": {
          "uk": "Липучка",
          "en": "Velcro",
          "pl": "Rzep"
        }
      },
      {
        "id": "tyre",
        "emoji": "🛞",
        "label": {
          "uk": "Надувна шина",
          "en": "The air-filled tyre",
          "pl": "Opona pneumatyczna"
        }
      },
      {
        "id": "ballpoint",
        "emoji": "🖊️",
        "label": {
          "uk": "Кулькова ручка",
          "en": "The ballpoint pen",
          "pl": "Długopis"
        }
      },
      {
        "id": "fresnel_lens",
        "emoji": "🗼",
        "label": {
          "uk": "Лінза Френеля",
          "en": "The Fresnel lens",
          "pl": "Soczewka Fresnela"
        }
      },
      {
        "id": "electric_motor",
        "emoji": "⚙️",
        "label": {
          "uk": "Електродвигун",
          "en": "The electric motor",
          "pl": "Silnik elektryczny"
        }
      },
      {
        "id": "plough",
        "emoji": "🐂",
        "label": {
          "uk": "Плуг",
          "en": "The plough",
          "pl": "Pług"
        }
      },
      {
        "id": "papyrus",
        "emoji": "📜",
        "label": {
          "uk": "Папірус",
          "en": "Papyrus",
          "pl": "Papirus"
        }
      },
      {
        "id": "chronometer",
        "emoji": "⌚",
        "label": {
          "uk": "Морський хронометр",
          "en": "The marine chronometer",
          "pl": "Chronometr morski"
        }
      },
      {
        "id": "elevator",
        "emoji": "🛗",
        "label": {
          "uk": "Безпечний ліфт",
          "en": "The safety elevator",
          "pl": "Bezpieczna winda"
        }
      }
    ],
    "correctId": "ballpoint",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:clue_1",
        "text": {
          "uk": "Ця ручка пише крихітною кулькою на кінчику.",
          "en": "This pen writes with a tiny ball at its tip.",
          "pl": "Ten długopis pisze malutką kulką na końcu."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "pulse:clue_2,clue_3",
        "text": {
          "uk": "Її придумав угорський журналіст Біро.",
          "en": "It was invented by the Hungarian journalist Bíró.",
          "pl": "Wymyślił go węgierski dziennikarz Bíró."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Кулькова ручка.",
          "en": "Four cards are left — The ballpoint pen is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Długopis."
        }
      }
    ]
  },
  {
    "id": "T0227",
    "key": "world_inv:what_ballpoint",
    "level": 45,
    "category": "communication_media",
    "mechanic": "UI_GRID_CHOICE",
    "prompt": {
      "uk": "Який винахід пов’язаний із цим: Ласло Біро?",
      "en": "Which invention goes with this: László Bíró?",
      "pl": "Który wynalazek wiąże się z tym: László Bíró?"
    },
    "options": [
      {
        "id": "elevator",
        "emoji": "🛗",
        "label": {
          "uk": "Безпечний ліфт",
          "en": "The safety elevator",
          "pl": "Bezpieczna winda"
        }
      },
      {
        "id": "tyre",
        "emoji": "🛞",
        "label": {
          "uk": "Надувна шина",
          "en": "The air-filled tyre",
          "pl": "Opona pneumatyczna"
        }
      },
      {
        "id": "ballpoint",
        "emoji": "🖊️",
        "label": {
          "uk": "Кулькова ручка",
          "en": "The ballpoint pen",
          "pl": "Długopis"
        }
      },
      {
        "id": "fresnel_lens",
        "emoji": "🗼",
        "label": {
          "uk": "Лінза Френеля",
          "en": "The Fresnel lens",
          "pl": "Soczewka Fresnela"
        }
      },
      {
        "id": "velcro",
        "emoji": "🐕",
        "label": {
          "uk": "Липучка",
          "en": "Velcro",
          "pl": "Rzep"
        }
      },
      {
        "id": "plough",
        "emoji": "🐂",
        "label": {
          "uk": "Плуг",
          "en": "The plough",
          "pl": "Pług"
        }
      },
      {
        "id": "papyrus",
        "emoji": "📜",
        "label": {
          "uk": "Папірус",
          "en": "Papyrus",
          "pl": "Papirus"
        }
      },
      {
        "id": "chronometer",
        "emoji": "⌚",
        "label": {
          "uk": "Морський хронометр",
          "en": "The marine chronometer",
          "pl": "Chronometr morski"
        }
      },
      {
        "id": "electric_motor",
        "emoji": "⚙️",
        "label": {
          "uk": "Електродвигун",
          "en": "The electric motor",
          "pl": "Silnik elektryczny"
        }
      }
    ],
    "correctId": "ballpoint",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Ця ручка пише крихітною кулькою на кінчику.",
          "en": "This pen writes with a tiny ball at its tip.",
          "pl": "Ten długopis pisze malutką kulką na końcu."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Її придумав угорський журналіст Біро.",
          "en": "It was invented by the Hungarian journalist Bíró.",
          "pl": "Wymyślił go węgierski dziennikarz Bíró."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Кулькова ручка.",
          "en": "Four cards are left — The ballpoint pen is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Długopis."
        }
      }
    ]
  },
  {
    "id": "T0228",
    "key": "world_inv:match_ballpoint_papyrus_sailboat",
    "level": 45,
    "category": "communication_media",
    "mechanic": "UI_DRAG_MATCH",
    "prompt": {
      "uk": "З’єднай кожен винахід із тим, хто чи де його придумав",
      "en": "Match each invention with who or where it was thought up",
      "pl": "Połącz każdy wynalazek z tym, kto lub gdzie go wymyślił"
    },
    "items": [
      {
        "id": "ballpoint",
        "emoji": "🖊️",
        "label": {
          "uk": "Кулькова ручка",
          "en": "The ballpoint pen",
          "pl": "Długopis"
        }
      },
      {
        "id": "sailboat",
        "emoji": "⛵",
        "label": {
          "uk": "Вітрильний човен",
          "en": "The sailing boat",
          "pl": "Łódź żaglowa"
        }
      },
      {
        "id": "papyrus",
        "emoji": "📜",
        "label": {
          "uk": "Папірус",
          "en": "Papyrus",
          "pl": "Papirus"
        }
      }
    ],
    "slots": [
      {
        "id": "slot_ballpoint",
        "emoji": "⚪",
        "label": {
          "uk": "Ласло Біро",
          "en": "László Bíró",
          "pl": "László Bíró"
        }
      },
      {
        "id": "slot_papyrus",
        "emoji": "🌿",
        "label": {
          "uk": "писарі Стародавнього Єгипту",
          "en": "the scribes of Ancient Egypt",
          "pl": "skrybowie starożytnego Egiptu"
        }
      },
      {
        "id": "slot_sailboat",
        "emoji": "🌬️",
        "label": {
          "uk": "Стародавній Єгипет",
          "en": "Ancient Egypt",
          "pl": "starożytny Egipt"
        }
      }
    ],
    "pairs": {
      "ballpoint": "slot_ballpoint",
      "sailboat": "slot_sailboat",
      "papyrus": "slot_papyrus"
    },
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Згадай, хто придумав кожну річ і в якій країні.",
          "en": "Think who thought up each thing and in which country.",
          "pl": "Pomyśl, kto wymyślił każdą rzecz i w jakim kraju."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Ця ручка пише крихітною кулькою на кінчику.",
          "en": "This pen writes with a tiny ball at its tip.",
          "pl": "Ten długopis pisze malutką kulką na końcu."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:ballpoint,slot_ballpoint",
        "text": {
          "uk": "Перша пара світиться: Кулькова ручка — Ласло Біро.",
          "en": "The first pair is glowing: The ballpoint pen — László Bíró.",
          "pl": "Pierwsza para świeci: Długopis — László Bíró."
        }
      }
    ]
  },
  {
    "id": "T0229",
    "key": "world_inv:chrono_abacus_fresnel_lens_ballpoint",
    "level": 45,
    "category": "ancient_mechanics",
    "mechanic": "UI_CHRONO_SEQUENCE",
    "prompt": {
      "uk": "Розстав винаходи на часовій лінії: від найдавнішого до найновішого",
      "en": "Place the inventions on the timeline from the earliest to the latest",
      "pl": "Ułóż wynalazki na osi czasu: od najdawniejszego do najnowszego"
    },
    "timelineTheme": "history_portal",
    "ends": {
      "uk": [
        "Найдавніше",
        "Найновіше"
      ],
      "en": [
        "Earliest",
        "Latest"
      ],
      "pl": [
        "Najdawniej",
        "Najnowsze"
      ]
    },
    "cards": [
      {
        "id": "abacus",
        "emoji": "🧮",
        "label": {
          "uk": "Абак",
          "en": "The abacus",
          "pl": "Abakus"
        }
      },
      {
        "id": "fresnel_lens",
        "emoji": "🗼",
        "label": {
          "uk": "Лінза Френеля",
          "en": "The Fresnel lens",
          "pl": "Soczewka Fresnela"
        }
      },
      {
        "id": "ballpoint",
        "emoji": "🖊️",
        "label": {
          "uk": "Кулькова ручка",
          "en": "The ballpoint pen",
          "pl": "Długopis"
        }
      }
    ],
    "initial": [
      "fresnel_lens",
      "abacus",
      "ballpoint"
    ],
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, що з’явилося найдавніше, а що — найпізніше.",
          "en": "Think which came first and which came last.",
          "pl": "Pomyśl, co pojawiło się najdawniej, a co najpóźniej."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Роки винаходу: Лінза Френеля — 1822, Абак — бл. 2500 р. до н. е., Кулькова ручка — 1938.",
          "en": "Years of invention: The Fresnel lens — 1822, The abacus — c. 2500 BC, The ballpoint pen — 1938.",
          "pl": "Lata wynalezienia: Soczewka Fresnela — 1822, Abakus — ok. 2500 p.n.e., Długopis — 1938."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:slot_1,abacus",
        "text": {
          "uk": "Перша картка на осі — Абак.",
          "en": "The first card on the timeline is The abacus.",
          "pl": "Pierwsza karta na osi to Abakus."
        }
      }
    ]
  },
  {
    "id": "T0230",
    "key": "world_inv:sort_ballpoint",
    "level": 45,
    "category": "communication_media",
    "mechanic": "UI_SORTER_BINS",
    "prompt": {
      "uk": "У яку скриньку покласти картку «Кулькова ручка»?",
      "en": "Which box does the card “The ballpoint pen” go in?",
      "pl": "Do którego pudełka włożyć kartę „Długopis”?"
    },
    "item": {
      "id": "ballpoint",
      "emoji": "🖊️",
      "label": {
        "uk": "Кулькова ручка",
        "en": "The ballpoint pen",
        "pl": "Długopis"
      }
    },
    "bins": [
      {
        "id": "move",
        "emoji": "🚗",
        "label": {
          "uk": "Транспорт і подорожі",
          "en": "Transport and travel",
          "pl": "Transport i podróże"
        }
      },
      {
        "id": "talk",
        "emoji": "📞",
        "label": {
          "uk": "Зв’язок і знання",
          "en": "Communication and knowledge",
          "pl": "Łączność i wiedza"
        }
      },
      {
        "id": "see",
        "emoji": "🔬",
        "label": {
          "uk": "Наука й вимірювання",
          "en": "Science and measuring",
          "pl": "Nauka i pomiary"
        }
      },
      {
        "id": "home",
        "emoji": "🏠",
        "label": {
          "uk": "Дім і енергія",
          "en": "Home and energy",
          "pl": "Dom i energia"
        }
      }
    ],
    "correctBinId": "talk",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, для чого цей винахід потрібен людям.",
          "en": "Think what people use this invention for.",
          "pl": "Pomyśl, do czego ludzie używają tego wynalazku."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Ця ручка пише крихітною кулькою на кінчику.",
          "en": "This pen writes with a tiny ball at its tip.",
          "pl": "Ten długopis pisze malutką kulką na końcu."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": null,
        "text": {
          "uk": "Цей винахід — у скриньці «Зв’язок і знання».",
          "en": "This invention goes in the box “Communication and knowledge”.",
          "pl": "Ten wynalazek trafia do pudełka „Łączność i wiedza”."
        }
      }
    ]
  }
]
```

## Рівень 46 — Глобус Бехайма
```json
[
  {
    "id": "T0231",
    "key": "world_inv:mystery_globe",
    "level": 46,
    "category": "medicine_science_it",
    "mechanic": "UI_MYSTERY_CASE",
    "caseTheme": "lab",
    "prompt": {
      "uk": "Відкрий валізу винахідника: на який винахід указують ці три підказки?",
      "en": "Open the inventor’s case: which invention do these three clues point to?",
      "pl": "Otwórz walizkę wynalazcy: na jaki wynalazek wskazują te trzy poszlaki?"
    },
    "clues": [
      {
        "id": "clue_1",
        "emoji": "🌍",
        "label": {
          "uk": "Куля з картою",
          "en": "A ball with a map",
          "pl": "Kula z mapą"
        }
      },
      {
        "id": "clue_2",
        "emoji": "🏰",
        "label": {
          "uk": "Нюрнберг",
          "en": "Nuremberg",
          "pl": "Norymberga"
        }
      },
      {
        "id": "clue_3",
        "emoji": "🗓️",
        "label": {
          "uk": "Рік 1492",
          "en": "The year 1492",
          "pl": "Rok 1492"
        }
      }
    ],
    "options": [
      {
        "id": "chronometer",
        "emoji": "⌚",
        "label": {
          "uk": "Морський хронометр",
          "en": "The marine chronometer",
          "pl": "Chronometr morski"
        }
      },
      {
        "id": "elevator",
        "emoji": "🛗",
        "label": {
          "uk": "Безпечний ліфт",
          "en": "The safety elevator",
          "pl": "Bezpieczna winda"
        }
      },
      {
        "id": "globe",
        "emoji": "🌐",
        "label": {
          "uk": "Глобус Бехайма",
          "en": "Behaim’s globe",
          "pl": "Globus Behaima"
        }
      },
      {
        "id": "velcro",
        "emoji": "🐕",
        "label": {
          "uk": "Липучка",
          "en": "Velcro",
          "pl": "Rzep"
        }
      },
      {
        "id": "ballpoint",
        "emoji": "🖊️",
        "label": {
          "uk": "Кулькова ручка",
          "en": "The ballpoint pen",
          "pl": "Długopis"
        }
      },
      {
        "id": "electric_motor",
        "emoji": "⚙️",
        "label": {
          "uk": "Електродвигун",
          "en": "The electric motor",
          "pl": "Silnik elektryczny"
        }
      },
      {
        "id": "papyrus",
        "emoji": "📜",
        "label": {
          "uk": "Папірус",
          "en": "Papyrus",
          "pl": "Papirus"
        }
      },
      {
        "id": "fresnel_lens",
        "emoji": "🗼",
        "label": {
          "uk": "Лінза Френеля",
          "en": "The Fresnel lens",
          "pl": "Soczewka Fresnela"
        }
      },
      {
        "id": "plough",
        "emoji": "🐂",
        "label": {
          "uk": "Плуг",
          "en": "The plough",
          "pl": "Pług"
        }
      }
    ],
    "correctId": "globe",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:clue_1",
        "text": {
          "uk": "Це найдавніший глобус Землі, що зберігся до наших днів.",
          "en": "This is the oldest globe of the Earth that has survived to our days.",
          "pl": "To najstarszy globus Ziemi, który przetrwał do naszych czasów."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "pulse:clue_2,clue_3",
        "text": {
          "uk": "Його зробили в Нюрнберзі в 1492 році.",
          "en": "It was made in Nuremberg in 1492.",
          "pl": "Zrobiono go w Norymberdze w 1492 roku."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Глобус Бехайма.",
          "en": "Four cards are left — Behaim’s globe is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Globus Behaima."
        }
      }
    ]
  },
  {
    "id": "T0232",
    "key": "world_inv:what_globe",
    "level": 46,
    "category": "medicine_science_it",
    "mechanic": "UI_GRID_CHOICE",
    "prompt": {
      "uk": "Який винахід пов’язаний із цим: Мартін Бехайм, Нюрнберг?",
      "en": "Which invention goes with this: Martin Behaim, Nuremberg?",
      "pl": "Który wynalazek wiąże się z tym: Martin Behaim, Norymberga?"
    },
    "options": [
      {
        "id": "electric_motor",
        "emoji": "⚙️",
        "label": {
          "uk": "Електродвигун",
          "en": "The electric motor",
          "pl": "Silnik elektryczny"
        }
      },
      {
        "id": "velcro",
        "emoji": "🐕",
        "label": {
          "uk": "Липучка",
          "en": "Velcro",
          "pl": "Rzep"
        }
      },
      {
        "id": "fresnel_lens",
        "emoji": "🗼",
        "label": {
          "uk": "Лінза Френеля",
          "en": "The Fresnel lens",
          "pl": "Soczewka Fresnela"
        }
      },
      {
        "id": "globe",
        "emoji": "🌐",
        "label": {
          "uk": "Глобус Бехайма",
          "en": "Behaim’s globe",
          "pl": "Globus Behaima"
        }
      },
      {
        "id": "ballpoint",
        "emoji": "🖊️",
        "label": {
          "uk": "Кулькова ручка",
          "en": "The ballpoint pen",
          "pl": "Długopis"
        }
      },
      {
        "id": "papyrus",
        "emoji": "📜",
        "label": {
          "uk": "Папірус",
          "en": "Papyrus",
          "pl": "Papirus"
        }
      },
      {
        "id": "plough",
        "emoji": "🐂",
        "label": {
          "uk": "Плуг",
          "en": "The plough",
          "pl": "Pług"
        }
      },
      {
        "id": "chronometer",
        "emoji": "⌚",
        "label": {
          "uk": "Морський хронометр",
          "en": "The marine chronometer",
          "pl": "Chronometr morski"
        }
      },
      {
        "id": "elevator",
        "emoji": "🛗",
        "label": {
          "uk": "Безпечний ліфт",
          "en": "The safety elevator",
          "pl": "Bezpieczna winda"
        }
      }
    ],
    "correctId": "globe",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Це найдавніший глобус Землі, що зберігся до наших днів.",
          "en": "This is the oldest globe of the Earth that has survived to our days.",
          "pl": "To najstarszy globus Ziemi, który przetrwał do naszych czasów."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Його зробили в Нюрнберзі в 1492 році.",
          "en": "It was made in Nuremberg in 1492.",
          "pl": "Zrobiono go w Norymberdze w 1492 roku."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Глобус Бехайма.",
          "en": "Four cards are left — Behaim’s globe is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Globus Behaima."
        }
      }
    ]
  },
  {
    "id": "T0233",
    "key": "world_inv:match_globe_mech_clock_sailboat",
    "level": 46,
    "category": "medicine_science_it",
    "mechanic": "UI_DRAG_MATCH",
    "prompt": {
      "uk": "З’єднай кожен винахід із тим, хто чи де його придумав",
      "en": "Match each invention with who or where it was thought up",
      "pl": "Połącz każdy wynalazek z tym, kto lub gdzie go wymyślił"
    },
    "items": [
      {
        "id": "globe",
        "emoji": "🌐",
        "label": {
          "uk": "Глобус Бехайма",
          "en": "Behaim’s globe",
          "pl": "Globus Behaima"
        }
      },
      {
        "id": "sailboat",
        "emoji": "⛵",
        "label": {
          "uk": "Вітрильний човен",
          "en": "The sailing boat",
          "pl": "Łódź żaglowa"
        }
      },
      {
        "id": "mech_clock",
        "emoji": "🕰️",
        "label": {
          "uk": "Механічний годинник",
          "en": "The mechanical clock",
          "pl": "Zegar mechaniczny"
        }
      }
    ],
    "slots": [
      {
        "id": "slot_mech_clock",
        "emoji": "⚙️",
        "label": {
          "uk": "майстри середньовічної Європи",
          "en": "craftsmen of medieval Europe",
          "pl": "rzemieślnicy średniowiecznej Europy"
        }
      },
      {
        "id": "slot_globe",
        "emoji": "🌍",
        "label": {
          "uk": "Мартін Бехайм, Нюрнберг",
          "en": "Martin Behaim, Nuremberg",
          "pl": "Martin Behaim, Norymberga"
        }
      },
      {
        "id": "slot_sailboat",
        "emoji": "🌬️",
        "label": {
          "uk": "Стародавній Єгипет",
          "en": "Ancient Egypt",
          "pl": "starożytny Egipt"
        }
      }
    ],
    "pairs": {
      "globe": "slot_globe",
      "sailboat": "slot_sailboat",
      "mech_clock": "slot_mech_clock"
    },
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Згадай, хто придумав кожну річ і в якій країні.",
          "en": "Think who thought up each thing and in which country.",
          "pl": "Pomyśl, kto wymyślił każdą rzecz i w jakim kraju."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Це найдавніший глобус Землі, що зберігся до наших днів.",
          "en": "This is the oldest globe of the Earth that has survived to our days.",
          "pl": "To najstarszy globus Ziemi, który przetrwał do naszych czasów."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:globe,slot_globe",
        "text": {
          "uk": "Перша пара світиться: Глобус Бехайма — Мартін Бехайм, Нюрнберг.",
          "en": "The first pair is glowing: Behaim’s globe — Martin Behaim, Nuremberg.",
          "pl": "Pierwsza para świeci: Globus Behaima — Martin Behaim, Norymberga."
        }
      }
    ]
  },
  {
    "id": "T0234",
    "key": "world_inv:chrono_abacus_globe_ballpoint",
    "level": 46,
    "category": "ancient_mechanics",
    "mechanic": "UI_CHRONO_SEQUENCE",
    "prompt": {
      "uk": "Розстав винаходи на часовій лінії: від найдавнішого до найновішого",
      "en": "Place the inventions on the timeline from the earliest to the latest",
      "pl": "Ułóż wynalazki na osi czasu: od najdawniejszego do najnowszego"
    },
    "timelineTheme": "history_portal",
    "ends": {
      "uk": [
        "Найдавніше",
        "Найновіше"
      ],
      "en": [
        "Earliest",
        "Latest"
      ],
      "pl": [
        "Najdawniej",
        "Najnowsze"
      ]
    },
    "cards": [
      {
        "id": "abacus",
        "emoji": "🧮",
        "label": {
          "uk": "Абак",
          "en": "The abacus",
          "pl": "Abakus"
        }
      },
      {
        "id": "globe",
        "emoji": "🌐",
        "label": {
          "uk": "Глобус Бехайма",
          "en": "Behaim’s globe",
          "pl": "Globus Behaima"
        }
      },
      {
        "id": "ballpoint",
        "emoji": "🖊️",
        "label": {
          "uk": "Кулькова ручка",
          "en": "The ballpoint pen",
          "pl": "Długopis"
        }
      }
    ],
    "initial": [
      "globe",
      "abacus",
      "ballpoint"
    ],
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, що з’явилося найдавніше, а що — найпізніше.",
          "en": "Think which came first and which came last.",
          "pl": "Pomyśl, co pojawiło się najdawniej, a co najpóźniej."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Роки винаходу: Глобус Бехайма — 1492, Абак — бл. 2500 р. до н. е., Кулькова ручка — 1938.",
          "en": "Years of invention: Behaim’s globe — 1492, The abacus — c. 2500 BC, The ballpoint pen — 1938.",
          "pl": "Lata wynalezienia: Globus Behaima — 1492, Abakus — ok. 2500 p.n.e., Długopis — 1938."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:slot_1,abacus",
        "text": {
          "uk": "Перша картка на осі — Абак.",
          "en": "The first card on the timeline is The abacus.",
          "pl": "Pierwsza karta na osi to Abakus."
        }
      }
    ]
  },
  {
    "id": "T0235",
    "key": "world_inv:sort_globe",
    "level": 46,
    "category": "medicine_science_it",
    "mechanic": "UI_SORTER_BINS",
    "prompt": {
      "uk": "У яку скриньку покласти картку «Глобус Бехайма»?",
      "en": "Which box does the card “Behaim’s globe” go in?",
      "pl": "Do którego pudełka włożyć kartę „Globus Behaima”?"
    },
    "item": {
      "id": "globe",
      "emoji": "🌐",
      "label": {
        "uk": "Глобус Бехайма",
        "en": "Behaim’s globe",
        "pl": "Globus Behaima"
      }
    },
    "bins": [
      {
        "id": "move",
        "emoji": "🚗",
        "label": {
          "uk": "Транспорт і подорожі",
          "en": "Transport and travel",
          "pl": "Transport i podróże"
        }
      },
      {
        "id": "talk",
        "emoji": "📞",
        "label": {
          "uk": "Зв’язок і знання",
          "en": "Communication and knowledge",
          "pl": "Łączność i wiedza"
        }
      },
      {
        "id": "see",
        "emoji": "🔬",
        "label": {
          "uk": "Наука й вимірювання",
          "en": "Science and measuring",
          "pl": "Nauka i pomiary"
        }
      },
      {
        "id": "home",
        "emoji": "🏠",
        "label": {
          "uk": "Дім і енергія",
          "en": "Home and energy",
          "pl": "Dom i energia"
        }
      }
    ],
    "correctBinId": "see",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, для чого цей винахід потрібен людям.",
          "en": "Think what people use this invention for.",
          "pl": "Pomyśl, do czego ludzie używają tego wynalazku."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Це найдавніший глобус Землі, що зберігся до наших днів.",
          "en": "This is the oldest globe of the Earth that has survived to our days.",
          "pl": "To najstarszy globus Ziemi, który przetrwał do naszych czasów."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": null,
        "text": {
          "uk": "Цей винахід — у скриньці «Наука й вимірювання».",
          "en": "This invention goes in the box “Science and measuring”.",
          "pl": "Ten wynalazek trafia do pudełka „Nauka i pomiary”."
        }
      }
    ]
  }
]
```

## Рівень 47 — Сонячна батарея
```json
[
  {
    "id": "T0236",
    "key": "world_inv:mystery_solar_cell",
    "level": 47,
    "category": "ancient_mechanics",
    "mechanic": "UI_MYSTERY_CASE",
    "caseTheme": "lab",
    "prompt": {
      "uk": "Відкрий валізу винахідника: на який винахід указують ці три підказки?",
      "en": "Open the inventor’s case: which invention do these three clues point to?",
      "pl": "Otwórz walizkę wynalazcy: na jaki wynalazek wskazują te trzy poszlaki?"
    },
    "clues": [
      {
        "id": "clue_1",
        "emoji": "☀️",
        "label": {
          "uk": "Сонячне світло",
          "en": "Sunlight",
          "pl": "Światło słoneczne"
        }
      },
      {
        "id": "clue_2",
        "emoji": "🟦",
        "label": {
          "uk": "Сині пластини на даху",
          "en": "Blue panels on a roof",
          "pl": "Niebieskie panele na dachu"
        }
      },
      {
        "id": "clue_3",
        "emoji": "🛰️",
        "label": {
          "uk": "Супутник із «крилами»",
          "en": "A satellite with “wings”",
          "pl": "Satelita ze „skrzydłami”"
        }
      }
    ],
    "options": [
      {
        "id": "velcro",
        "emoji": "🐕",
        "label": {
          "uk": "Липучка",
          "en": "Velcro",
          "pl": "Rzep"
        }
      },
      {
        "id": "electric_motor",
        "emoji": "⚙️",
        "label": {
          "uk": "Електродвигун",
          "en": "The electric motor",
          "pl": "Silnik elektryczny"
        }
      },
      {
        "id": "papyrus",
        "emoji": "📜",
        "label": {
          "uk": "Папірус",
          "en": "Papyrus",
          "pl": "Papirus"
        }
      },
      {
        "id": "plough",
        "emoji": "🐂",
        "label": {
          "uk": "Плуг",
          "en": "The plough",
          "pl": "Pług"
        }
      },
      {
        "id": "ballpoint",
        "emoji": "🖊️",
        "label": {
          "uk": "Кулькова ручка",
          "en": "The ballpoint pen",
          "pl": "Długopis"
        }
      },
      {
        "id": "solar_cell",
        "emoji": "☀️",
        "label": {
          "uk": "Сонячна батарея",
          "en": "The solar cell",
          "pl": "Ogniwo słoneczne"
        }
      },
      {
        "id": "elevator",
        "emoji": "🛗",
        "label": {
          "uk": "Безпечний ліфт",
          "en": "The safety elevator",
          "pl": "Bezpieczna winda"
        }
      },
      {
        "id": "fresnel_lens",
        "emoji": "🗼",
        "label": {
          "uk": "Лінза Френеля",
          "en": "The Fresnel lens",
          "pl": "Soczewka Fresnela"
        }
      },
      {
        "id": "globe",
        "emoji": "🌐",
        "label": {
          "uk": "Глобус Бехайма",
          "en": "Behaim’s globe",
          "pl": "Globus Behaima"
        }
      }
    ],
    "correctId": "solar_cell",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:clue_1",
        "text": {
          "uk": "Цей винахід робить електрику із сонячного світла.",
          "en": "This invention makes electricity from sunlight.",
          "pl": "Ten wynalazek wytwarza prąd ze światła słonecznego."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "pulse:clue_2,clue_3",
        "text": {
          "uk": "Першу вдалу таку батарею зробили в США в 1954 році.",
          "en": "The first good one was made in the USA in 1954.",
          "pl": "Pierwsze udane takie ogniwo zrobiono w USA w 1954 roku."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Сонячна батарея.",
          "en": "Four cards are left — The solar cell is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Ogniwo słoneczne."
        }
      }
    ]
  },
  {
    "id": "T0237",
    "key": "world_inv:what_solar_cell",
    "level": 47,
    "category": "ancient_mechanics",
    "mechanic": "UI_GRID_CHOICE",
    "prompt": {
      "uk": "Який винахід пов’язаний із цим: лабораторія Белла, США?",
      "en": "Which invention goes with this: Bell Labs, USA?",
      "pl": "Który wynalazek wiąże się z tym: Laboratoria Bella, USA?"
    },
    "options": [
      {
        "id": "papyrus",
        "emoji": "📜",
        "label": {
          "uk": "Папірус",
          "en": "Papyrus",
          "pl": "Papirus"
        }
      },
      {
        "id": "velcro",
        "emoji": "🐕",
        "label": {
          "uk": "Липучка",
          "en": "Velcro",
          "pl": "Rzep"
        }
      },
      {
        "id": "elevator",
        "emoji": "🛗",
        "label": {
          "uk": "Безпечний ліфт",
          "en": "The safety elevator",
          "pl": "Bezpieczna winda"
        }
      },
      {
        "id": "solar_cell",
        "emoji": "☀️",
        "label": {
          "uk": "Сонячна батарея",
          "en": "The solar cell",
          "pl": "Ogniwo słoneczne"
        }
      },
      {
        "id": "ballpoint",
        "emoji": "🖊️",
        "label": {
          "uk": "Кулькова ручка",
          "en": "The ballpoint pen",
          "pl": "Długopis"
        }
      },
      {
        "id": "electric_motor",
        "emoji": "⚙️",
        "label": {
          "uk": "Електродвигун",
          "en": "The electric motor",
          "pl": "Silnik elektryczny"
        }
      },
      {
        "id": "fresnel_lens",
        "emoji": "🗼",
        "label": {
          "uk": "Лінза Френеля",
          "en": "The Fresnel lens",
          "pl": "Soczewka Fresnela"
        }
      },
      {
        "id": "globe",
        "emoji": "🌐",
        "label": {
          "uk": "Глобус Бехайма",
          "en": "Behaim’s globe",
          "pl": "Globus Behaima"
        }
      },
      {
        "id": "plough",
        "emoji": "🐂",
        "label": {
          "uk": "Плуг",
          "en": "The plough",
          "pl": "Pług"
        }
      }
    ],
    "correctId": "solar_cell",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Цей винахід робить електрику із сонячного світла.",
          "en": "This invention makes electricity from sunlight.",
          "pl": "Ten wynalazek wytwarza prąd ze światła słonecznego."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Першу вдалу таку батарею зробили в США в 1954 році.",
          "en": "The first good one was made in the USA in 1954.",
          "pl": "Pierwsze udane takie ogniwo zrobiono w USA w 1954 roku."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Сонячна батарея.",
          "en": "Four cards are left — The solar cell is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Ogniwo słoneczne."
        }
      }
    ]
  },
  {
    "id": "T0238",
    "key": "world_inv:match_car_solar_cell_zipper",
    "level": 47,
    "category": "ancient_mechanics",
    "mechanic": "UI_DRAG_MATCH",
    "prompt": {
      "uk": "З’єднай кожен винахід із тим, хто чи де його придумав",
      "en": "Match each invention with who or where it was thought up",
      "pl": "Połącz każdy wynalazek z tym, kto lub gdzie go wymyślił"
    },
    "items": [
      {
        "id": "solar_cell",
        "emoji": "☀️",
        "label": {
          "uk": "Сонячна батарея",
          "en": "The solar cell",
          "pl": "Ogniwo słoneczne"
        }
      },
      {
        "id": "zipper",
        "emoji": "🤐",
        "label": {
          "uk": "Застібка-блискавка",
          "en": "The zip",
          "pl": "Zamek błyskawiczny"
        }
      },
      {
        "id": "car",
        "emoji": "🚗",
        "label": {
          "uk": "Автомобіль",
          "en": "The car",
          "pl": "Samochód"
        }
      }
    ],
    "slots": [
      {
        "id": "slot_car",
        "emoji": "⛽",
        "label": {
          "uk": "Карл Бенц",
          "en": "Karl Benz",
          "pl": "Karl Benz"
        }
      },
      {
        "id": "slot_zipper",
        "emoji": "🧥",
        "label": {
          "uk": "Ґідеон Сундбек",
          "en": "Gideon Sundback",
          "pl": "Gideon Sundback"
        }
      },
      {
        "id": "slot_solar_cell",
        "emoji": "☀️",
        "label": {
          "uk": "лабораторія Белла, США",
          "en": "Bell Labs, USA",
          "pl": "Laboratoria Bella, USA"
        }
      }
    ],
    "pairs": {
      "solar_cell": "slot_solar_cell",
      "zipper": "slot_zipper",
      "car": "slot_car"
    },
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Згадай, хто придумав кожну річ і в якій країні.",
          "en": "Think who thought up each thing and in which country.",
          "pl": "Pomyśl, kto wymyślił każdą rzecz i w jakim kraju."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей винахід робить електрику із сонячного світла.",
          "en": "This invention makes electricity from sunlight.",
          "pl": "Ten wynalazek wytwarza prąd ze światła słonecznego."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:solar_cell,slot_solar_cell",
        "text": {
          "uk": "Перша пара світиться: Сонячна батарея — лабораторія Белла, США.",
          "en": "The first pair is glowing: The solar cell — Bell Labs, USA.",
          "pl": "Pierwsza para świeci: Ogniwo słoneczne — Laboratoria Bella, USA."
        }
      }
    ]
  },
  {
    "id": "T0239",
    "key": "world_inv:chrono_globe_barometer_solar_cell",
    "level": 47,
    "category": "ancient_mechanics",
    "mechanic": "UI_CHRONO_SEQUENCE",
    "prompt": {
      "uk": "Розстав винаходи на часовій лінії: від найдавнішого до найновішого",
      "en": "Place the inventions on the timeline from the earliest to the latest",
      "pl": "Ułóż wynalazki na osi czasu: od najdawniejszego do najnowszego"
    },
    "timelineTheme": "history_portal",
    "ends": {
      "uk": [
        "Найдавніше",
        "Найновіше"
      ],
      "en": [
        "Earliest",
        "Latest"
      ],
      "pl": [
        "Najdawniej",
        "Najnowsze"
      ]
    },
    "cards": [
      {
        "id": "globe",
        "emoji": "🌐",
        "label": {
          "uk": "Глобус Бехайма",
          "en": "Behaim’s globe",
          "pl": "Globus Behaima"
        }
      },
      {
        "id": "barometer",
        "emoji": "🌦️",
        "label": {
          "uk": "Барометр",
          "en": "The barometer",
          "pl": "Barometr"
        }
      },
      {
        "id": "solar_cell",
        "emoji": "☀️",
        "label": {
          "uk": "Сонячна батарея",
          "en": "The solar cell",
          "pl": "Ogniwo słoneczne"
        }
      }
    ],
    "initial": [
      "barometer",
      "globe",
      "solar_cell"
    ],
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, що з’явилося найдавніше, а що — найпізніше.",
          "en": "Think which came first and which came last.",
          "pl": "Pomyśl, co pojawiło się najdawniej, a co najpóźniej."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Роки винаходу: Барометр — 1643, Глобус Бехайма — 1492, Сонячна батарея — 1954.",
          "en": "Years of invention: The barometer — 1643, Behaim’s globe — 1492, The solar cell — 1954.",
          "pl": "Lata wynalezienia: Barometr — 1643, Globus Behaima — 1492, Ogniwo słoneczne — 1954."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:slot_1,globe",
        "text": {
          "uk": "Перша картка на осі — Глобус Бехайма.",
          "en": "The first card on the timeline is Behaim’s globe.",
          "pl": "Pierwsza karta na osi to Globus Behaima."
        }
      }
    ]
  },
  {
    "id": "T0240",
    "key": "world_inv:sort_solar_cell",
    "level": 47,
    "category": "ancient_mechanics",
    "mechanic": "UI_SORTER_BINS",
    "prompt": {
      "uk": "У яку скриньку покласти картку «Сонячна батарея»?",
      "en": "Which box does the card “The solar cell” go in?",
      "pl": "Do którego pudełka włożyć kartę „Ogniwo słoneczne”?"
    },
    "item": {
      "id": "solar_cell",
      "emoji": "☀️",
      "label": {
        "uk": "Сонячна батарея",
        "en": "The solar cell",
        "pl": "Ogniwo słoneczne"
      }
    },
    "bins": [
      {
        "id": "move",
        "emoji": "🚗",
        "label": {
          "uk": "Транспорт і подорожі",
          "en": "Transport and travel",
          "pl": "Transport i podróże"
        }
      },
      {
        "id": "talk",
        "emoji": "📞",
        "label": {
          "uk": "Зв’язок і знання",
          "en": "Communication and knowledge",
          "pl": "Łączność i wiedza"
        }
      },
      {
        "id": "see",
        "emoji": "🔬",
        "label": {
          "uk": "Наука й вимірювання",
          "en": "Science and measuring",
          "pl": "Nauka i pomiary"
        }
      },
      {
        "id": "home",
        "emoji": "🏠",
        "label": {
          "uk": "Дім і енергія",
          "en": "Home and energy",
          "pl": "Dom i energia"
        }
      }
    ],
    "correctBinId": "home",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, для чого цей винахід потрібен людям.",
          "en": "Think what people use this invention for.",
          "pl": "Pomyśl, do czego ludzie używają tego wynalazku."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей винахід робить електрику із сонячного світла.",
          "en": "This invention makes electricity from sunlight.",
          "pl": "Ten wynalazek wytwarza prąd ze światła słonecznego."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": null,
        "text": {
          "uk": "Цей винахід — у скриньці «Дім і енергія».",
          "en": "This invention goes in the box “Home and energy”.",
          "pl": "Ten wynalazek trafia do pudełka „Dom i energia”."
        }
      }
    ]
  }
]
```

## Рівень 48 — Акведук
```json
[
  {
    "id": "T0241",
    "key": "world_inv:mystery_aqueduct",
    "level": 48,
    "category": "ancient_mechanics",
    "mechanic": "UI_MYSTERY_CASE",
    "caseTheme": "lab",
    "prompt": {
      "uk": "Відкрий валізу винахідника: на який винахід указують ці три підказки?",
      "en": "Open the inventor’s case: which invention do these three clues point to?",
      "pl": "Otwórz walizkę wynalazcy: na jaki wynalazek wskazują te trzy poszlaki?"
    },
    "clues": [
      {
        "id": "clue_1",
        "emoji": "🌉",
        "label": {
          "uk": "Високі кам’яні арки",
          "en": "Tall stone arches",
          "pl": "Wysokie kamienne łuki"
        }
      },
      {
        "id": "clue_2",
        "emoji": "💧",
        "label": {
          "uk": "Вода, що тече до міста",
          "en": "Water flowing to a city",
          "pl": "Woda płynąca do miasta"
        }
      },
      {
        "id": "clue_3",
        "emoji": "⛲",
        "label": {
          "uk": "Міські фонтани",
          "en": "City fountains",
          "pl": "Miejskie fontanny"
        }
      }
    ],
    "options": [
      {
        "id": "papyrus",
        "emoji": "📜",
        "label": {
          "uk": "Папірус",
          "en": "Papyrus",
          "pl": "Papirus"
        }
      },
      {
        "id": "electric_motor",
        "emoji": "⚙️",
        "label": {
          "uk": "Електродвигун",
          "en": "The electric motor",
          "pl": "Silnik elektryczny"
        }
      },
      {
        "id": "globe",
        "emoji": "🌐",
        "label": {
          "uk": "Глобус Бехайма",
          "en": "Behaim’s globe",
          "pl": "Globus Behaima"
        }
      },
      {
        "id": "elevator",
        "emoji": "🛗",
        "label": {
          "uk": "Безпечний ліфт",
          "en": "The safety elevator",
          "pl": "Bezpieczna winda"
        }
      },
      {
        "id": "solar_cell",
        "emoji": "☀️",
        "label": {
          "uk": "Сонячна батарея",
          "en": "The solar cell",
          "pl": "Ogniwo słoneczne"
        }
      },
      {
        "id": "fresnel_lens",
        "emoji": "🗼",
        "label": {
          "uk": "Лінза Френеля",
          "en": "The Fresnel lens",
          "pl": "Soczewka Fresnela"
        }
      },
      {
        "id": "ballpoint",
        "emoji": "🖊️",
        "label": {
          "uk": "Кулькова ручка",
          "en": "The ballpoint pen",
          "pl": "Długopis"
        }
      },
      {
        "id": "aqueduct",
        "emoji": "🌉",
        "label": {
          "uk": "Акведук",
          "en": "The aqueduct",
          "pl": "Akwedukt"
        }
      },
      {
        "id": "plough",
        "emoji": "🐂",
        "label": {
          "uk": "Плуг",
          "en": "The plough",
          "pl": "Pług"
        }
      }
    ],
    "correctId": "aqueduct",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:clue_1",
        "text": {
          "uk": "Ця споруда несла воду з гір до міста.",
          "en": "This structure carried water from the hills to a city.",
          "pl": "Ta budowla doprowadzała wodę ze wzgórz do miasta."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "pulse:clue_2,clue_3",
        "text": {
          "uk": "Римляни будували для неї високі кам’яні арки.",
          "en": "The Romans built tall stone arches for it.",
          "pl": "Rzymianie budowali dla niej wysokie kamienne łuki."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Акведук.",
          "en": "Four cards are left — The aqueduct is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Akwedukt."
        }
      }
    ]
  },
  {
    "id": "T0242",
    "key": "world_inv:what_aqueduct",
    "level": 48,
    "category": "ancient_mechanics",
    "mechanic": "UI_GRID_CHOICE",
    "prompt": {
      "uk": "Який винахід пов’язаний із цим: Стародавній Рим?",
      "en": "Which invention goes with this: Ancient Rome?",
      "pl": "Który wynalazek wiąże się z tym: starożytny Rzym?"
    },
    "options": [
      {
        "id": "elevator",
        "emoji": "🛗",
        "label": {
          "uk": "Безпечний ліфт",
          "en": "The safety elevator",
          "pl": "Bezpieczna winda"
        }
      },
      {
        "id": "papyrus",
        "emoji": "📜",
        "label": {
          "uk": "Папірус",
          "en": "Papyrus",
          "pl": "Papirus"
        }
      },
      {
        "id": "electric_motor",
        "emoji": "⚙️",
        "label": {
          "uk": "Електродвигун",
          "en": "The electric motor",
          "pl": "Silnik elektryczny"
        }
      },
      {
        "id": "aqueduct",
        "emoji": "🌉",
        "label": {
          "uk": "Акведук",
          "en": "The aqueduct",
          "pl": "Akwedukt"
        }
      },
      {
        "id": "fresnel_lens",
        "emoji": "🗼",
        "label": {
          "uk": "Лінза Френеля",
          "en": "The Fresnel lens",
          "pl": "Soczewka Fresnela"
        }
      },
      {
        "id": "globe",
        "emoji": "🌐",
        "label": {
          "uk": "Глобус Бехайма",
          "en": "Behaim’s globe",
          "pl": "Globus Behaima"
        }
      },
      {
        "id": "plough",
        "emoji": "🐂",
        "label": {
          "uk": "Плуг",
          "en": "The plough",
          "pl": "Pług"
        }
      },
      {
        "id": "solar_cell",
        "emoji": "☀️",
        "label": {
          "uk": "Сонячна батарея",
          "en": "The solar cell",
          "pl": "Ogniwo słoneczne"
        }
      },
      {
        "id": "ballpoint",
        "emoji": "🖊️",
        "label": {
          "uk": "Кулькова ручка",
          "en": "The ballpoint pen",
          "pl": "Długopis"
        }
      }
    ],
    "correctId": "aqueduct",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Ця споруда несла воду з гір до міста.",
          "en": "This structure carried water from the hills to a city.",
          "pl": "Ta budowla doprowadzała wodę ze wzgórz do miasta."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Римляни будували для неї високі кам’яні арки.",
          "en": "The Romans built tall stone arches for it.",
          "pl": "Rzymianie budowali dla niej wysokie kamienne łuki."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Акведук.",
          "en": "Four cards are left — The aqueduct is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Akwedukt."
        }
      }
    ]
  },
  {
    "id": "T0243",
    "key": "world_inv:match_aqueduct_metro_radio",
    "level": 48,
    "category": "ancient_mechanics",
    "mechanic": "UI_DRAG_MATCH",
    "prompt": {
      "uk": "З’єднай кожен винахід із тим, хто чи де його придумав",
      "en": "Match each invention with who or where it was thought up",
      "pl": "Połącz każdy wynalazek z tym, kto lub gdzie go wymyślił"
    },
    "items": [
      {
        "id": "aqueduct",
        "emoji": "🌉",
        "label": {
          "uk": "Акведук",
          "en": "The aqueduct",
          "pl": "Akwedukt"
        }
      },
      {
        "id": "radio",
        "emoji": "📻",
        "label": {
          "uk": "Радіо",
          "en": "The radio",
          "pl": "Radio"
        }
      },
      {
        "id": "metro",
        "emoji": "🚇",
        "label": {
          "uk": "Метро",
          "en": "The underground railway",
          "pl": "Metro"
        }
      }
    ],
    "slots": [
      {
        "id": "slot_metro",
        "emoji": "🕳️",
        "label": {
          "uk": "Лондон",
          "en": "London",
          "pl": "Londyn"
        }
      },
      {
        "id": "slot_aqueduct",
        "emoji": "🌉",
        "label": {
          "uk": "Стародавній Рим",
          "en": "Ancient Rome",
          "pl": "starożytny Rzym"
        }
      },
      {
        "id": "slot_radio",
        "emoji": "📡",
        "label": {
          "uk": "Гульєльмо Марконі",
          "en": "Guglielmo Marconi",
          "pl": "Guglielmo Marconi"
        }
      }
    ],
    "pairs": {
      "aqueduct": "slot_aqueduct",
      "radio": "slot_radio",
      "metro": "slot_metro"
    },
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Згадай, хто придумав кожну річ і в якій країні.",
          "en": "Think who thought up each thing and in which country.",
          "pl": "Pomyśl, kto wymyślił każdą rzecz i w jakim kraju."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Ця споруда несла воду з гір до міста.",
          "en": "This structure carried water from the hills to a city.",
          "pl": "Ta budowla doprowadzała wodę ze wzgórz do miasta."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:aqueduct,slot_aqueduct",
        "text": {
          "uk": "Перша пара світиться: Акведук — Стародавній Рим.",
          "en": "The first pair is glowing: The aqueduct — Ancient Rome.",
          "pl": "Pierwsza para świeci: Akwedukt — starożytny Rzym."
        }
      }
    ]
  },
  {
    "id": "T0244",
    "key": "world_inv:chrono_aqueduct_battery_vacuum",
    "level": 48,
    "category": "ancient_mechanics",
    "mechanic": "UI_CHRONO_SEQUENCE",
    "prompt": {
      "uk": "Розстав винаходи на часовій лінії: від найдавнішого до найновішого",
      "en": "Place the inventions on the timeline from the earliest to the latest",
      "pl": "Ułóż wynalazki na osi czasu: od najdawniejszego do najnowszego"
    },
    "timelineTheme": "history_portal",
    "ends": {
      "uk": [
        "Найдавніше",
        "Найновіше"
      ],
      "en": [
        "Earliest",
        "Latest"
      ],
      "pl": [
        "Najdawniej",
        "Najnowsze"
      ]
    },
    "cards": [
      {
        "id": "aqueduct",
        "emoji": "🌉",
        "label": {
          "uk": "Акведук",
          "en": "The aqueduct",
          "pl": "Akwedukt"
        }
      },
      {
        "id": "battery",
        "emoji": "🔋",
        "label": {
          "uk": "Батарейка",
          "en": "The battery",
          "pl": "Bateria"
        }
      },
      {
        "id": "vacuum",
        "emoji": "🧹",
        "label": {
          "uk": "Пилосос",
          "en": "The vacuum cleaner",
          "pl": "Odkurzacz"
        }
      }
    ],
    "initial": [
      "vacuum",
      "battery",
      "aqueduct"
    ],
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, що з’явилося найдавніше, а що — найпізніше.",
          "en": "Think which came first and which came last.",
          "pl": "Pomyśl, co pojawiło się najdawniej, a co najpóźniej."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Роки винаходу: Пилосос — 1901, Батарейка — 1800, Акведук — 312 р. до н. е..",
          "en": "Years of invention: The vacuum cleaner — 1901, The battery — 1800, The aqueduct — 312 BC.",
          "pl": "Lata wynalezienia: Odkurzacz — 1901, Bateria — 1800, Akwedukt — 312 p.n.e.."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:slot_1,aqueduct",
        "text": {
          "uk": "Перша картка на осі — Акведук.",
          "en": "The first card on the timeline is The aqueduct.",
          "pl": "Pierwsza karta na osi to Akwedukt."
        }
      }
    ]
  },
  {
    "id": "T0245",
    "key": "world_inv:sort_aqueduct",
    "level": 48,
    "category": "ancient_mechanics",
    "mechanic": "UI_SORTER_BINS",
    "prompt": {
      "uk": "У яку скриньку покласти картку «Акведук»?",
      "en": "Which box does the card “The aqueduct” go in?",
      "pl": "Do którego pudełka włożyć kartę „Akwedukt”?"
    },
    "item": {
      "id": "aqueduct",
      "emoji": "🌉",
      "label": {
        "uk": "Акведук",
        "en": "The aqueduct",
        "pl": "Akwedukt"
      }
    },
    "bins": [
      {
        "id": "move",
        "emoji": "🚗",
        "label": {
          "uk": "Транспорт і подорожі",
          "en": "Transport and travel",
          "pl": "Transport i podróże"
        }
      },
      {
        "id": "talk",
        "emoji": "📞",
        "label": {
          "uk": "Зв’язок і знання",
          "en": "Communication and knowledge",
          "pl": "Łączność i wiedza"
        }
      },
      {
        "id": "see",
        "emoji": "🔬",
        "label": {
          "uk": "Наука й вимірювання",
          "en": "Science and measuring",
          "pl": "Nauka i pomiary"
        }
      },
      {
        "id": "home",
        "emoji": "🏠",
        "label": {
          "uk": "Дім і енергія",
          "en": "Home and energy",
          "pl": "Dom i energia"
        }
      }
    ],
    "correctBinId": "home",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, для чого цей винахід потрібен людям.",
          "en": "Think what people use this invention for.",
          "pl": "Pomyśl, do czego ludzie używają tego wynalazku."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Ця споруда несла воду з гір до міста.",
          "en": "This structure carried water from the hills to a city.",
          "pl": "Ta budowla doprowadzała wodę ze wzgórz do miasta."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": null,
        "text": {
          "uk": "Цей винахід — у скриньці «Дім і енергія».",
          "en": "This invention goes in the box “Home and energy”.",
          "pl": "Ten wynalazek trafia do pudełka „Dom i energia”."
        }
      }
    ]
  }
]
```

## Рівень 49 — Рухомі літери з глини
```json
[
  {
    "id": "T0246",
    "key": "world_inv:mystery_movable_type",
    "level": 49,
    "category": "communication_media",
    "mechanic": "UI_MYSTERY_CASE",
    "caseTheme": "suitcase",
    "prompt": {
      "uk": "Відкрий валізу винахідника: на який винахід указують ці три підказки?",
      "en": "Open the inventor’s case: which invention do these three clues point to?",
      "pl": "Otwórz walizkę wynalazcy: na jaki wynalazek wskazują te trzy poszlaki?"
    },
    "clues": [
      {
        "id": "clue_1",
        "emoji": "🧱",
        "label": {
          "uk": "Маленькі глиняні знаки",
          "en": "Small clay characters",
          "pl": "Małe gliniane znaki"
        }
      },
      {
        "id": "clue_2",
        "emoji": "🔥",
        "label": {
          "uk": "Знаки, обпалені у вогні",
          "en": "Characters baked in a fire",
          "pl": "Znaki wypalone w ogniu"
        }
      },
      {
        "id": "clue_3",
        "emoji": "📃",
        "label": {
          "uk": "Аркуш із надрукованим текстом",
          "en": "A printed sheet",
          "pl": "Zadrukowany arkusz"
        }
      }
    ],
    "options": [
      {
        "id": "fresnel_lens",
        "emoji": "🗼",
        "label": {
          "uk": "Лінза Френеля",
          "en": "The Fresnel lens",
          "pl": "Soczewka Fresnela"
        }
      },
      {
        "id": "aqueduct",
        "emoji": "🌉",
        "label": {
          "uk": "Акведук",
          "en": "The aqueduct",
          "pl": "Akwedukt"
        }
      },
      {
        "id": "movable_type",
        "emoji": "🀄",
        "label": {
          "uk": "Рухомі літери з глини",
          "en": "Movable clay type",
          "pl": "Ruchoma czcionka z gliny"
        }
      },
      {
        "id": "elevator",
        "emoji": "🛗",
        "label": {
          "uk": "Безпечний ліфт",
          "en": "The safety elevator",
          "pl": "Bezpieczna winda"
        }
      },
      {
        "id": "electric_motor",
        "emoji": "⚙️",
        "label": {
          "uk": "Електродвигун",
          "en": "The electric motor",
          "pl": "Silnik elektryczny"
        }
      },
      {
        "id": "solar_cell",
        "emoji": "☀️",
        "label": {
          "uk": "Сонячна батарея",
          "en": "The solar cell",
          "pl": "Ogniwo słoneczne"
        }
      },
      {
        "id": "plough",
        "emoji": "🐂",
        "label": {
          "uk": "Плуг",
          "en": "The plough",
          "pl": "Pług"
        }
      },
      {
        "id": "ballpoint",
        "emoji": "🖊️",
        "label": {
          "uk": "Кулькова ручка",
          "en": "The ballpoint pen",
          "pl": "Długopis"
        }
      },
      {
        "id": "globe",
        "emoji": "🌐",
        "label": {
          "uk": "Глобус Бехайма",
          "en": "Behaim’s globe",
          "pl": "Globus Behaima"
        }
      }
    ],
    "correctId": "movable_type",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:clue_1",
        "text": {
          "uk": "Цей винахід з’явився в Китаї майже тисячу років тому.",
          "en": "This invention appeared in China almost a thousand years ago.",
          "pl": "Ten wynalazek pojawił się w Chinach prawie tysiąc lat temu."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "pulse:clue_2,clue_3",
        "text": {
          "uk": "Кожен знак був окремою глиняною фігуркою, і з них складали сторінки.",
          "en": "Each character was a separate piece of clay, and pages were put together from them.",
          "pl": "Każdy znak był osobnym glinianym klockiem, a z nich układano strony."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Рухомі літери з глини.",
          "en": "Four cards are left — Movable clay type is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Ruchoma czcionka z gliny."
        }
      }
    ]
  },
  {
    "id": "T0247",
    "key": "world_inv:what_movable_type",
    "level": 49,
    "category": "communication_media",
    "mechanic": "UI_GRID_CHOICE",
    "prompt": {
      "uk": "Який винахід пов’язаний із цим: Бі Шен, Китай?",
      "en": "Which invention goes with this: Bi Sheng, China?",
      "pl": "Który wynalazek wiąże się z tym: Bi Sheng, Chiny?"
    },
    "options": [
      {
        "id": "plough",
        "emoji": "🐂",
        "label": {
          "uk": "Плуг",
          "en": "The plough",
          "pl": "Pług"
        }
      },
      {
        "id": "ballpoint",
        "emoji": "🖊️",
        "label": {
          "uk": "Кулькова ручка",
          "en": "The ballpoint pen",
          "pl": "Długopis"
        }
      },
      {
        "id": "elevator",
        "emoji": "🛗",
        "label": {
          "uk": "Безпечний ліфт",
          "en": "The safety elevator",
          "pl": "Bezpieczna winda"
        }
      },
      {
        "id": "movable_type",
        "emoji": "🀄",
        "label": {
          "uk": "Рухомі літери з глини",
          "en": "Movable clay type",
          "pl": "Ruchoma czcionka z gliny"
        }
      },
      {
        "id": "electric_motor",
        "emoji": "⚙️",
        "label": {
          "uk": "Електродвигун",
          "en": "The electric motor",
          "pl": "Silnik elektryczny"
        }
      },
      {
        "id": "solar_cell",
        "emoji": "☀️",
        "label": {
          "uk": "Сонячна батарея",
          "en": "The solar cell",
          "pl": "Ogniwo słoneczne"
        }
      },
      {
        "id": "globe",
        "emoji": "🌐",
        "label": {
          "uk": "Глобус Бехайма",
          "en": "Behaim’s globe",
          "pl": "Globus Behaima"
        }
      },
      {
        "id": "fresnel_lens",
        "emoji": "🗼",
        "label": {
          "uk": "Лінза Френеля",
          "en": "The Fresnel lens",
          "pl": "Soczewka Fresnela"
        }
      },
      {
        "id": "aqueduct",
        "emoji": "🌉",
        "label": {
          "uk": "Акведук",
          "en": "The aqueduct",
          "pl": "Akwedukt"
        }
      }
    ],
    "correctId": "movable_type",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Цей винахід з’явився в Китаї майже тисячу років тому.",
          "en": "This invention appeared in China almost a thousand years ago.",
          "pl": "Ten wynalazek pojawił się w Chinach prawie tysiąc lat temu."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Кожен знак був окремою глиняною фігуркою, і з них складали сторінки.",
          "en": "Each character was a separate piece of clay, and pages were put together from them.",
          "pl": "Każdy znak był osobnym glinianym klockiem, a z nich układano strony."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Рухомі літери з глини.",
          "en": "Four cards are left — Movable clay type is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Ruchoma czcionka z gliny."
        }
      }
    ]
  },
  {
    "id": "T0248",
    "key": "world_inv:match_globe_movable_type_smartphone",
    "level": 49,
    "category": "communication_media",
    "mechanic": "UI_DRAG_MATCH",
    "prompt": {
      "uk": "З’єднай кожен винахід із тим, хто чи де його придумав",
      "en": "Match each invention with who or where it was thought up",
      "pl": "Połącz każdy wynalazek z tym, kto lub gdzie go wymyślił"
    },
    "items": [
      {
        "id": "movable_type",
        "emoji": "🀄",
        "label": {
          "uk": "Рухомі літери з глини",
          "en": "Movable clay type",
          "pl": "Ruchoma czcionka z gliny"
        }
      },
      {
        "id": "smartphone",
        "emoji": "📱",
        "label": {
          "uk": "Смартфон із сенсорним екраном",
          "en": "The touchscreen smartphone",
          "pl": "Smartfon z ekranem dotykowym"
        }
      },
      {
        "id": "globe",
        "emoji": "🌐",
        "label": {
          "uk": "Глобус Бехайма",
          "en": "Behaim’s globe",
          "pl": "Globus Behaima"
        }
      }
    ],
    "slots": [
      {
        "id": "slot_smartphone",
        "emoji": "👆",
        "label": {
          "uk": "компанія Apple, iPhone",
          "en": "the company Apple, the iPhone",
          "pl": "firma Apple, iPhone"
        }
      },
      {
        "id": "slot_globe",
        "emoji": "🌍",
        "label": {
          "uk": "Мартін Бехайм, Нюрнберг",
          "en": "Martin Behaim, Nuremberg",
          "pl": "Martin Behaim, Norymberga"
        }
      },
      {
        "id": "slot_movable_type",
        "emoji": "🧱",
        "label": {
          "uk": "Бі Шен, Китай",
          "en": "Bi Sheng, China",
          "pl": "Bi Sheng, Chiny"
        }
      }
    ],
    "pairs": {
      "movable_type": "slot_movable_type",
      "smartphone": "slot_smartphone",
      "globe": "slot_globe"
    },
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Згадай, хто придумав кожну річ і в якій країні.",
          "en": "Think who thought up each thing and in which country.",
          "pl": "Pomyśl, kto wymyślił każdą rzecz i w jakim kraju."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей винахід з’явився в Китаї майже тисячу років тому.",
          "en": "This invention appeared in China almost a thousand years ago.",
          "pl": "Ten wynalazek pojawił się w Chinach prawie tysiąc lat temu."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:movable_type,slot_movable_type",
        "text": {
          "uk": "Перша пара світиться: Рухомі літери з глини — Бі Шен, Китай.",
          "en": "The first pair is glowing: Movable clay type — Bi Sheng, China.",
          "pl": "Pierwsza para świeci: Ruchoma czcionka z gliny — Bi Sheng, Chiny."
        }
      }
    ]
  },
  {
    "id": "T0249",
    "key": "world_inv:chrono_movable_type_sewing_washing",
    "level": 49,
    "category": "ancient_mechanics",
    "mechanic": "UI_CHRONO_SEQUENCE",
    "prompt": {
      "uk": "Розстав винаходи на часовій лінії: від найдавнішого до найновішого",
      "en": "Place the inventions on the timeline from the earliest to the latest",
      "pl": "Ułóż wynalazki na osi czasu: od najdawniejszego do najnowszego"
    },
    "timelineTheme": "history_portal",
    "ends": {
      "uk": [
        "Найдавніше",
        "Найновіше"
      ],
      "en": [
        "Earliest",
        "Latest"
      ],
      "pl": [
        "Najdawniej",
        "Najnowsze"
      ]
    },
    "cards": [
      {
        "id": "movable_type",
        "emoji": "🀄",
        "label": {
          "uk": "Рухомі літери з глини",
          "en": "Movable clay type",
          "pl": "Ruchoma czcionka z gliny"
        }
      },
      {
        "id": "sewing",
        "emoji": "🧵",
        "label": {
          "uk": "Швейна машинка",
          "en": "The sewing machine",
          "pl": "Maszyna do szycia"
        }
      },
      {
        "id": "washing",
        "emoji": "🫧",
        "label": {
          "uk": "Електрична пральна машина",
          "en": "The electric washing machine",
          "pl": "Elektryczna pralka"
        }
      }
    ],
    "initial": [
      "sewing",
      "movable_type",
      "washing"
    ],
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, що з’явилося найдавніше, а що — найпізніше.",
          "en": "Think which came first and which came last.",
          "pl": "Pomyśl, co pojawiło się najdawniej, a co najpóźniej."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Роки винаходу: Швейна машинка — 1846, Рухомі літери з глини — бл. 1040, Електрична пральна машина — бл. 1908.",
          "en": "Years of invention: The sewing machine — 1846, Movable clay type — c. 1040, The electric washing machine — c. 1908.",
          "pl": "Lata wynalezienia: Maszyna do szycia — 1846, Ruchoma czcionka z gliny — ok. 1040, Elektryczna pralka — ok. 1908."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:slot_1,movable_type",
        "text": {
          "uk": "Перша картка на осі — Рухомі літери з глини.",
          "en": "The first card on the timeline is Movable clay type.",
          "pl": "Pierwsza karta na osi to Ruchoma czcionka z gliny."
        }
      }
    ]
  },
  {
    "id": "T0250",
    "key": "world_inv:sort_movable_type",
    "level": 49,
    "category": "communication_media",
    "mechanic": "UI_SORTER_BINS",
    "prompt": {
      "uk": "У яку скриньку покласти картку «Рухомі літери з глини»?",
      "en": "Which box does the card “Movable clay type” go in?",
      "pl": "Do którego pudełka włożyć kartę „Ruchoma czcionka z gliny”?"
    },
    "item": {
      "id": "movable_type",
      "emoji": "🀄",
      "label": {
        "uk": "Рухомі літери з глини",
        "en": "Movable clay type",
        "pl": "Ruchoma czcionka z gliny"
      }
    },
    "bins": [
      {
        "id": "move",
        "emoji": "🚗",
        "label": {
          "uk": "Транспорт і подорожі",
          "en": "Transport and travel",
          "pl": "Transport i podróże"
        }
      },
      {
        "id": "talk",
        "emoji": "📞",
        "label": {
          "uk": "Зв’язок і знання",
          "en": "Communication and knowledge",
          "pl": "Łączność i wiedza"
        }
      },
      {
        "id": "see",
        "emoji": "🔬",
        "label": {
          "uk": "Наука й вимірювання",
          "en": "Science and measuring",
          "pl": "Nauka i pomiary"
        }
      },
      {
        "id": "home",
        "emoji": "🏠",
        "label": {
          "uk": "Дім і енергія",
          "en": "Home and energy",
          "pl": "Dom i energia"
        }
      }
    ],
    "correctBinId": "talk",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, для чого цей винахід потрібен людям.",
          "en": "Think what people use this invention for.",
          "pl": "Pomyśl, do czego ludzie używają tego wynalazku."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей винахід з’явився в Китаї майже тисячу років тому.",
          "en": "This invention appeared in China almost a thousand years ago.",
          "pl": "Ten wynalazek pojawił się w Chinach prawie tysiąc lat temu."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": null,
        "text": {
          "uk": "Цей винахід — у скриньці «Зв’язок і знання».",
          "en": "This invention goes in the box “Communication and knowledge”.",
          "pl": "Ten wynalazek trafia do pudełka „Łączność i wiedza”."
        }
      }
    ]
  }
]
```

## Рівень 50 — Лазер
```json
[
  {
    "id": "T0251",
    "key": "world_inv:mystery_laser",
    "level": 50,
    "category": "medicine_science_it",
    "mechanic": "UI_MYSTERY_CASE",
    "caseTheme": "lab",
    "prompt": {
      "uk": "Відкрий валізу винахідника: на який винахід указують ці три підказки?",
      "en": "Open the inventor’s case: which invention do these three clues point to?",
      "pl": "Otwórz walizkę wynalazcy: na jaki wynalazek wskazują te trzy poszlaki?"
    },
    "clues": [
      {
        "id": "clue_1",
        "emoji": "🔴",
        "label": {
          "uk": "Тонкий червоний промінь",
          "en": "A thin red beam",
          "pl": "Cienki czerwony promień"
        }
      },
      {
        "id": "clue_2",
        "emoji": "💎",
        "label": {
          "uk": "Рубіновий кристал",
          "en": "A ruby crystal",
          "pl": "Kryształ rubinu"
        }
      },
      {
        "id": "clue_3",
        "emoji": "💿",
        "label": {
          "uk": "Читання дисків",
          "en": "Reading discs",
          "pl": "Odczytywanie płyt"
        }
      }
    ],
    "options": [
      {
        "id": "electric_motor",
        "emoji": "⚙️",
        "label": {
          "uk": "Електродвигун",
          "en": "The electric motor",
          "pl": "Silnik elektryczny"
        }
      },
      {
        "id": "globe",
        "emoji": "🌐",
        "label": {
          "uk": "Глобус Бехайма",
          "en": "Behaim’s globe",
          "pl": "Globus Behaima"
        }
      },
      {
        "id": "laser",
        "emoji": "🔴",
        "label": {
          "uk": "Лазер",
          "en": "The laser",
          "pl": "Laser"
        }
      },
      {
        "id": "aqueduct",
        "emoji": "🌉",
        "label": {
          "uk": "Акведук",
          "en": "The aqueduct",
          "pl": "Akwedukt"
        }
      },
      {
        "id": "solar_cell",
        "emoji": "☀️",
        "label": {
          "uk": "Сонячна батарея",
          "en": "The solar cell",
          "pl": "Ogniwo słoneczne"
        }
      },
      {
        "id": "ballpoint",
        "emoji": "🖊️",
        "label": {
          "uk": "Кулькова ручка",
          "en": "The ballpoint pen",
          "pl": "Długopis"
        }
      },
      {
        "id": "plough",
        "emoji": "🐂",
        "label": {
          "uk": "Плуг",
          "en": "The plough",
          "pl": "Pług"
        }
      },
      {
        "id": "movable_type",
        "emoji": "🀄",
        "label": {
          "uk": "Рухомі літери з глини",
          "en": "Movable clay type",
          "pl": "Ruchoma czcionka z gliny"
        }
      },
      {
        "id": "fresnel_lens",
        "emoji": "🗼",
        "label": {
          "uk": "Лінза Френеля",
          "en": "The Fresnel lens",
          "pl": "Soczewka Fresnela"
        }
      }
    ],
    "correctId": "laser",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:clue_1",
        "text": {
          "uk": "Цей винахід дає дуже вузький і яскравий промінь світла.",
          "en": "This invention makes a very narrow, bright beam of light.",
          "pl": "Ten wynalazek daje bardzo wąski i jasny promień światła."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "pulse:clue_2,clue_3",
        "text": {
          "uk": "Перший такий прилад у 1960 році працював на рубіновому кристалі.",
          "en": "The first one, in 1960, worked with a ruby crystal.",
          "pl": "Pierwszy taki przyrząd w 1960 roku działał na krysztale rubinu."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Лазер.",
          "en": "Four cards are left — The laser is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Laser."
        }
      }
    ]
  },
  {
    "id": "T0252",
    "key": "world_inv:what_laser",
    "level": 50,
    "category": "medicine_science_it",
    "mechanic": "UI_GRID_CHOICE",
    "prompt": {
      "uk": "Який винахід пов’язаний із цим: Теодор Мейман?",
      "en": "Which invention goes with this: Theodore Maiman?",
      "pl": "Który wynalazek wiąże się z tym: Theodore Maiman?"
    },
    "options": [
      {
        "id": "movable_type",
        "emoji": "🀄",
        "label": {
          "uk": "Рухомі літери з глини",
          "en": "Movable clay type",
          "pl": "Ruchoma czcionka z gliny"
        }
      },
      {
        "id": "solar_cell",
        "emoji": "☀️",
        "label": {
          "uk": "Сонячна батарея",
          "en": "The solar cell",
          "pl": "Ogniwo słoneczne"
        }
      },
      {
        "id": "aqueduct",
        "emoji": "🌉",
        "label": {
          "uk": "Акведук",
          "en": "The aqueduct",
          "pl": "Akwedukt"
        }
      },
      {
        "id": "ballpoint",
        "emoji": "🖊️",
        "label": {
          "uk": "Кулькова ручка",
          "en": "The ballpoint pen",
          "pl": "Długopis"
        }
      },
      {
        "id": "electric_motor",
        "emoji": "⚙️",
        "label": {
          "uk": "Електродвигун",
          "en": "The electric motor",
          "pl": "Silnik elektryczny"
        }
      },
      {
        "id": "laser",
        "emoji": "🔴",
        "label": {
          "uk": "Лазер",
          "en": "The laser",
          "pl": "Laser"
        }
      },
      {
        "id": "plough",
        "emoji": "🐂",
        "label": {
          "uk": "Плуг",
          "en": "The plough",
          "pl": "Pług"
        }
      },
      {
        "id": "fresnel_lens",
        "emoji": "🗼",
        "label": {
          "uk": "Лінза Френеля",
          "en": "The Fresnel lens",
          "pl": "Soczewka Fresnela"
        }
      },
      {
        "id": "globe",
        "emoji": "🌐",
        "label": {
          "uk": "Глобус Бехайма",
          "en": "Behaim’s globe",
          "pl": "Globus Behaima"
        }
      }
    ],
    "correctId": "laser",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Цей винахід дає дуже вузький і яскравий промінь світла.",
          "en": "This invention makes a very narrow, bright beam of light.",
          "pl": "Ten wynalazek daje bardzo wąski i jasny promień światła."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Перший такий прилад у 1960 році працював на рубіновому кристалі.",
          "en": "The first one, in 1960, worked with a ruby crystal.",
          "pl": "Pierwszy taki przyrząd w 1960 roku działał na krysztale rubinu."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Лазер.",
          "en": "Four cards are left — The laser is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Laser."
        }
      }
    ]
  },
  {
    "id": "T0253",
    "key": "world_inv:match_laser_phonograph_tractor",
    "level": 50,
    "category": "medicine_science_it",
    "mechanic": "UI_DRAG_MATCH",
    "prompt": {
      "uk": "З’єднай кожен винахід із тим, хто чи де його придумав",
      "en": "Match each invention with who or where it was thought up",
      "pl": "Połącz każdy wynalazek z tym, kto lub gdzie go wymyślił"
    },
    "items": [
      {
        "id": "laser",
        "emoji": "🔴",
        "label": {
          "uk": "Лазер",
          "en": "The laser",
          "pl": "Laser"
        }
      },
      {
        "id": "tractor",
        "emoji": "🚜",
        "label": {
          "uk": "Трактор",
          "en": "The tractor",
          "pl": "Traktor"
        }
      },
      {
        "id": "phonograph",
        "emoji": "📀",
        "label": {
          "uk": "Фонограф",
          "en": "The phonograph",
          "pl": "Fonograf"
        }
      }
    ],
    "slots": [
      {
        "id": "slot_tractor",
        "emoji": "🌾",
        "label": {
          "uk": "Джон Фрьоліх",
          "en": "John Froelich",
          "pl": "John Froelich"
        }
      },
      {
        "id": "slot_laser",
        "emoji": "🔴",
        "label": {
          "uk": "Теодор Мейман",
          "en": "Theodore Maiman",
          "pl": "Theodore Maiman"
        }
      },
      {
        "id": "slot_phonograph",
        "emoji": "🎺",
        "label": {
          "uk": "перший запис голосу, 1877",
          "en": "the first recording of a voice, 1877",
          "pl": "pierwsze nagranie głosu, 1877"
        }
      }
    ],
    "pairs": {
      "laser": "slot_laser",
      "tractor": "slot_tractor",
      "phonograph": "slot_phonograph"
    },
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Згадай, хто придумав кожну річ і в якій країні.",
          "en": "Think who thought up each thing and in which country.",
          "pl": "Pomyśl, kto wymyślił każdą rzecz i w jakim kraju."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей винахід дає дуже вузький і яскравий промінь світла.",
          "en": "This invention makes a very narrow, bright beam of light.",
          "pl": "Ten wynalazek daje bardzo wąski i jasny promień światła."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:laser,slot_laser",
        "text": {
          "uk": "Перша пара світиться: Лазер — Теодор Мейман.",
          "en": "The first pair is glowing: The laser — Theodore Maiman.",
          "pl": "Pierwsza para świeci: Laser — Theodore Maiman."
        }
      }
    ]
  },
  {
    "id": "T0254",
    "key": "world_inv:chrono_steam_engine_telegraph_laser",
    "level": 50,
    "category": "ancient_mechanics",
    "mechanic": "UI_CHRONO_SEQUENCE",
    "prompt": {
      "uk": "Розстав винаходи на часовій лінії: від найдавнішого до найновішого",
      "en": "Place the inventions on the timeline from the earliest to the latest",
      "pl": "Ułóż wynalazki na osi czasu: od najdawniejszego do najnowszego"
    },
    "timelineTheme": "history_portal",
    "ends": {
      "uk": [
        "Найдавніше",
        "Найновіше"
      ],
      "en": [
        "Earliest",
        "Latest"
      ],
      "pl": [
        "Najdawniej",
        "Najnowsze"
      ]
    },
    "cards": [
      {
        "id": "steam_engine",
        "emoji": "⚙️",
        "label": {
          "uk": "Парова машина",
          "en": "The steam engine",
          "pl": "Maszyna parowa"
        }
      },
      {
        "id": "telegraph",
        "emoji": "📠",
        "label": {
          "uk": "Телеграф",
          "en": "The telegraph",
          "pl": "Telegraf"
        }
      },
      {
        "id": "laser",
        "emoji": "🔴",
        "label": {
          "uk": "Лазер",
          "en": "The laser",
          "pl": "Laser"
        }
      }
    ],
    "initial": [
      "laser",
      "steam_engine",
      "telegraph"
    ],
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, що з’явилося найдавніше, а що — найпізніше.",
          "en": "Think which came first and which came last.",
          "pl": "Pomyśl, co pojawiło się najdawniej, a co najpóźniej."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Роки винаходу: Лазер — 1960, Парова машина — 1769, Телеграф — 1837.",
          "en": "Years of invention: The laser — 1960, The steam engine — 1769, The telegraph — 1837.",
          "pl": "Lata wynalezienia: Laser — 1960, Maszyna parowa — 1769, Telegraf — 1837."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:slot_1,steam_engine",
        "text": {
          "uk": "Перша картка на осі — Парова машина.",
          "en": "The first card on the timeline is The steam engine.",
          "pl": "Pierwsza karta na osi to Maszyna parowa."
        }
      }
    ]
  },
  {
    "id": "T0255",
    "key": "world_inv:sort_laser",
    "level": 50,
    "category": "medicine_science_it",
    "mechanic": "UI_SORTER_BINS",
    "prompt": {
      "uk": "У яку скриньку покласти картку «Лазер»?",
      "en": "Which box does the card “The laser” go in?",
      "pl": "Do którego pudełka włożyć kartę „Laser”?"
    },
    "item": {
      "id": "laser",
      "emoji": "🔴",
      "label": {
        "uk": "Лазер",
        "en": "The laser",
        "pl": "Laser"
      }
    },
    "bins": [
      {
        "id": "move",
        "emoji": "🚗",
        "label": {
          "uk": "Транспорт і подорожі",
          "en": "Transport and travel",
          "pl": "Transport i podróże"
        }
      },
      {
        "id": "talk",
        "emoji": "📞",
        "label": {
          "uk": "Зв’язок і знання",
          "en": "Communication and knowledge",
          "pl": "Łączność i wiedza"
        }
      },
      {
        "id": "see",
        "emoji": "🔬",
        "label": {
          "uk": "Наука й вимірювання",
          "en": "Science and measuring",
          "pl": "Nauka i pomiary"
        }
      },
      {
        "id": "home",
        "emoji": "🏠",
        "label": {
          "uk": "Дім і енергія",
          "en": "Home and energy",
          "pl": "Dom i energia"
        }
      }
    ],
    "correctBinId": "see",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, для чого цей винахід потрібен людям.",
          "en": "Think what people use this invention for.",
          "pl": "Pomyśl, do czego ludzie używają tego wynalazku."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей винахід дає дуже вузький і яскравий промінь світла.",
          "en": "This invention makes a very narrow, bright beam of light.",
          "pl": "Ten wynalazek daje bardzo wąski i jasny promień światła."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": null,
        "text": {
          "uk": "Цей винахід — у скриньці «Наука й вимірювання».",
          "en": "This invention goes in the box “Science and measuring”.",
          "pl": "Ten wynalazek trafia do pudełka „Nauka i pomiary”."
        }
      }
    ]
  }
]
```

## Рівень 51 — Сірники
```json
[
  {
    "id": "T0256",
    "key": "world_inv:mystery_matches",
    "level": 51,
    "category": "ancient_mechanics",
    "mechanic": "UI_MYSTERY_CASE",
    "caseTheme": "lab",
    "prompt": {
      "uk": "Відкрий валізу винахідника: на який винахід указують ці три підказки?",
      "en": "Open the inventor’s case: which invention do these three clues point to?",
      "pl": "Otwórz walizkę wynalazcy: na jaki wynalazek wskazują te trzy poszlaki?"
    },
    "clues": [
      {
        "id": "clue_1",
        "emoji": "🔥",
        "label": {
          "uk": "Маленький вогник",
          "en": "A little flame",
          "pl": "Mały płomień"
        }
      },
      {
        "id": "clue_2",
        "emoji": "📦",
        "label": {
          "uk": "Коробочка",
          "en": "A small box",
          "pl": "Pudełko"
        }
      },
      {
        "id": "clue_3",
        "emoji": "🧪",
        "label": {
          "uk": "Аптека, де їх придумали",
          "en": "The pharmacy where they were invented",
          "pl": "Apteka, w której je wymyślono"
        }
      }
    ],
    "options": [
      {
        "id": "aqueduct",
        "emoji": "🌉",
        "label": {
          "uk": "Акведук",
          "en": "The aqueduct",
          "pl": "Akwedukt"
        }
      },
      {
        "id": "laser",
        "emoji": "🔴",
        "label": {
          "uk": "Лазер",
          "en": "The laser",
          "pl": "Laser"
        }
      },
      {
        "id": "globe",
        "emoji": "🌐",
        "label": {
          "uk": "Глобус Бехайма",
          "en": "Behaim’s globe",
          "pl": "Globus Behaima"
        }
      },
      {
        "id": "ballpoint",
        "emoji": "🖊️",
        "label": {
          "uk": "Кулькова ручка",
          "en": "The ballpoint pen",
          "pl": "Długopis"
        }
      },
      {
        "id": "movable_type",
        "emoji": "🀄",
        "label": {
          "uk": "Рухомі літери з глини",
          "en": "Movable clay type",
          "pl": "Ruchoma czcionka z gliny"
        }
      },
      {
        "id": "electric_motor",
        "emoji": "⚙️",
        "label": {
          "uk": "Електродвигун",
          "en": "The electric motor",
          "pl": "Silnik elektryczny"
        }
      },
      {
        "id": "solar_cell",
        "emoji": "☀️",
        "label": {
          "uk": "Сонячна батарея",
          "en": "The solar cell",
          "pl": "Ogniwo słoneczne"
        }
      },
      {
        "id": "plough",
        "emoji": "🐂",
        "label": {
          "uk": "Плуг",
          "en": "The plough",
          "pl": "Pług"
        }
      },
      {
        "id": "matches",
        "emoji": "🔥",
        "label": {
          "uk": "Сірники",
          "en": "Matches",
          "pl": "Zapałki"
        }
      }
    ],
    "correctId": "matches",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:clue_1",
        "text": {
          "uk": "Цей винахід дає вогник одним рухом.",
          "en": "This invention gives a flame with one stroke.",
          "pl": "Ten wynalazek daje płomień jednym ruchem."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "pulse:clue_2,clue_3",
        "text": {
          "uk": "Англійський аптекар Вокер зробив перші такі в 1826 році.",
          "en": "The English pharmacist Walker made the first ones in 1826.",
          "pl": "Angielski aptekarz Walker zrobił pierwsze takie w 1826 roku."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Сірники.",
          "en": "Four cards are left — Matches is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Zapałki."
        }
      }
    ]
  },
  {
    "id": "T0257",
    "key": "world_inv:what_matches",
    "level": 51,
    "category": "ancient_mechanics",
    "mechanic": "UI_GRID_CHOICE",
    "prompt": {
      "uk": "Який винахід пов’язаний із цим: Джон Вокер, Англія?",
      "en": "Which invention goes with this: John Walker, England?",
      "pl": "Który wynalazek wiąże się z tym: John Walker, Anglia?"
    },
    "options": [
      {
        "id": "matches",
        "emoji": "🔥",
        "label": {
          "uk": "Сірники",
          "en": "Matches",
          "pl": "Zapałki"
        }
      },
      {
        "id": "ballpoint",
        "emoji": "🖊️",
        "label": {
          "uk": "Кулькова ручка",
          "en": "The ballpoint pen",
          "pl": "Długopis"
        }
      },
      {
        "id": "electric_motor",
        "emoji": "⚙️",
        "label": {
          "uk": "Електродвигун",
          "en": "The electric motor",
          "pl": "Silnik elektryczny"
        }
      },
      {
        "id": "movable_type",
        "emoji": "🀄",
        "label": {
          "uk": "Рухомі літери з глини",
          "en": "Movable clay type",
          "pl": "Ruchoma czcionka z gliny"
        }
      },
      {
        "id": "laser",
        "emoji": "🔴",
        "label": {
          "uk": "Лазер",
          "en": "The laser",
          "pl": "Laser"
        }
      },
      {
        "id": "plough",
        "emoji": "🐂",
        "label": {
          "uk": "Плуг",
          "en": "The plough",
          "pl": "Pług"
        }
      },
      {
        "id": "aqueduct",
        "emoji": "🌉",
        "label": {
          "uk": "Акведук",
          "en": "The aqueduct",
          "pl": "Akwedukt"
        }
      },
      {
        "id": "solar_cell",
        "emoji": "☀️",
        "label": {
          "uk": "Сонячна батарея",
          "en": "The solar cell",
          "pl": "Ogniwo słoneczne"
        }
      },
      {
        "id": "globe",
        "emoji": "🌐",
        "label": {
          "uk": "Глобус Бехайма",
          "en": "Behaim’s globe",
          "pl": "Globus Behaima"
        }
      }
    ],
    "correctId": "matches",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Цей винахід дає вогник одним рухом.",
          "en": "This invention gives a flame with one stroke.",
          "pl": "Ten wynalazek daje płomień jednym ruchem."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Англійський аптекар Вокер зробив перші такі в 1826 році.",
          "en": "The English pharmacist Walker made the first ones in 1826.",
          "pl": "Angielski aptekarz Walker zrobił pierwsze takie w 1826 roku."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Сірники.",
          "en": "Four cards are left — Matches is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Zapałki."
        }
      }
    ]
  },
  {
    "id": "T0258",
    "key": "world_inv:match_elevator_matches_satellite",
    "level": 51,
    "category": "ancient_mechanics",
    "mechanic": "UI_DRAG_MATCH",
    "prompt": {
      "uk": "З’єднай кожен винахід із тим, хто чи де його придумав",
      "en": "Match each invention with who or where it was thought up",
      "pl": "Połącz każdy wynalazek z tym, kto lub gdzie go wymyślił"
    },
    "items": [
      {
        "id": "matches",
        "emoji": "🔥",
        "label": {
          "uk": "Сірники",
          "en": "Matches",
          "pl": "Zapałki"
        }
      },
      {
        "id": "elevator",
        "emoji": "🛗",
        "label": {
          "uk": "Безпечний ліфт",
          "en": "The safety elevator",
          "pl": "Bezpieczna winda"
        }
      },
      {
        "id": "satellite",
        "emoji": "🛰️",
        "label": {
          "uk": "Штучний супутник Землі",
          "en": "The artificial satellite",
          "pl": "Sztuczny satelita Ziemi"
        }
      }
    ],
    "slots": [
      {
        "id": "slot_elevator",
        "emoji": "🛗",
        "label": {
          "uk": "Еліша Отіс",
          "en": "Elisha Otis",
          "pl": "Elisha Otis"
        }
      },
      {
        "id": "slot_matches",
        "emoji": "🔥",
        "label": {
          "uk": "Джон Вокер, Англія",
          "en": "John Walker, England",
          "pl": "John Walker, Anglia"
        }
      },
      {
        "id": "slot_satellite",
        "emoji": "⚪",
        "label": {
          "uk": "супутник «Спутник-1»",
          "en": "the satellite Sputnik 1",
          "pl": "satelita Sputnik 1"
        }
      }
    ],
    "pairs": {
      "matches": "slot_matches",
      "elevator": "slot_elevator",
      "satellite": "slot_satellite"
    },
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Згадай, хто придумав кожну річ і в якій країні.",
          "en": "Think who thought up each thing and in which country.",
          "pl": "Pomyśl, kto wymyślił każdą rzecz i w jakim kraju."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей винахід дає вогник одним рухом.",
          "en": "This invention gives a flame with one stroke.",
          "pl": "Ten wynalazek daje płomień jednym ruchem."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:matches,slot_matches",
        "text": {
          "uk": "Перша пара світиться: Сірники — Джон Вокер, Англія.",
          "en": "The first pair is glowing: Matches — John Walker, England.",
          "pl": "Pierwsza para świeci: Zapałki — John Walker, Anglia."
        }
      }
    ]
  },
  {
    "id": "T0259",
    "key": "world_inv:chrono_microscope_matches_velcro",
    "level": 51,
    "category": "ancient_mechanics",
    "mechanic": "UI_CHRONO_SEQUENCE",
    "prompt": {
      "uk": "Розстав винаходи на часовій лінії: від найдавнішого до найновішого",
      "en": "Place the inventions on the timeline from the earliest to the latest",
      "pl": "Ułóż wynalazki na osi czasu: od najdawniejszego do najnowszego"
    },
    "timelineTheme": "history_portal",
    "ends": {
      "uk": [
        "Найдавніше",
        "Найновіше"
      ],
      "en": [
        "Earliest",
        "Latest"
      ],
      "pl": [
        "Najdawniej",
        "Najnowsze"
      ]
    },
    "cards": [
      {
        "id": "microscope",
        "emoji": "🔬",
        "label": {
          "uk": "Мікроскоп",
          "en": "The microscope",
          "pl": "Mikroskop"
        }
      },
      {
        "id": "matches",
        "emoji": "🔥",
        "label": {
          "uk": "Сірники",
          "en": "Matches",
          "pl": "Zapałki"
        }
      },
      {
        "id": "velcro",
        "emoji": "🐕",
        "label": {
          "uk": "Липучка",
          "en": "Velcro",
          "pl": "Rzep"
        }
      }
    ],
    "initial": [
      "velcro",
      "matches",
      "microscope"
    ],
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, що з’явилося найдавніше, а що — найпізніше.",
          "en": "Think which came first and which came last.",
          "pl": "Pomyśl, co pojawiło się najdawniej, a co najpóźniej."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Роки винаходу: Липучка — 1955, Сірники — 1826, Мікроскоп — бл. 1590.",
          "en": "Years of invention: Velcro — 1955, Matches — 1826, The microscope — c. 1590.",
          "pl": "Lata wynalezienia: Rzep — 1955, Zapałki — 1826, Mikroskop — ok. 1590."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:slot_1,microscope",
        "text": {
          "uk": "Перша картка на осі — Мікроскоп.",
          "en": "The first card on the timeline is The microscope.",
          "pl": "Pierwsza karta na osi to Mikroskop."
        }
      }
    ]
  },
  {
    "id": "T0260",
    "key": "world_inv:sort_matches",
    "level": 51,
    "category": "ancient_mechanics",
    "mechanic": "UI_SORTER_BINS",
    "prompt": {
      "uk": "У яку скриньку покласти картку «Сірники»?",
      "en": "Which box does the card “Matches” go in?",
      "pl": "Do którego pudełka włożyć kartę „Zapałki”?"
    },
    "item": {
      "id": "matches",
      "emoji": "🔥",
      "label": {
        "uk": "Сірники",
        "en": "Matches",
        "pl": "Zapałki"
      }
    },
    "bins": [
      {
        "id": "move",
        "emoji": "🚗",
        "label": {
          "uk": "Транспорт і подорожі",
          "en": "Transport and travel",
          "pl": "Transport i podróże"
        }
      },
      {
        "id": "talk",
        "emoji": "📞",
        "label": {
          "uk": "Зв’язок і знання",
          "en": "Communication and knowledge",
          "pl": "Łączność i wiedza"
        }
      },
      {
        "id": "see",
        "emoji": "🔬",
        "label": {
          "uk": "Наука й вимірювання",
          "en": "Science and measuring",
          "pl": "Nauka i pomiary"
        }
      },
      {
        "id": "home",
        "emoji": "🏠",
        "label": {
          "uk": "Дім і енергія",
          "en": "Home and energy",
          "pl": "Dom i energia"
        }
      }
    ],
    "correctBinId": "home",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, для чого цей винахід потрібен людям.",
          "en": "Think what people use this invention for.",
          "pl": "Pomyśl, do czego ludzie używają tego wynalazku."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей винахід дає вогник одним рухом.",
          "en": "This invention gives a flame with one stroke.",
          "pl": "Ten wynalazek daje płomień jednym ruchem."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": null,
        "text": {
          "uk": "Цей винахід — у скриньці «Дім і енергія».",
          "en": "This invention goes in the box “Home and energy”.",
          "pl": "Ten wynalazek trafia do pudełka „Dom i energia”."
        }
      }
    ]
  }
]
```

## Рівень 52 — Вітряк
```json
[
  {
    "id": "T0261",
    "key": "world_inv:mystery_windmill",
    "level": 52,
    "category": "ancient_mechanics",
    "mechanic": "UI_MYSTERY_CASE",
    "caseTheme": "lab",
    "prompt": {
      "uk": "Відкрий валізу винахідника: на який винахід указують ці три підказки?",
      "en": "Open the inventor’s case: which invention do these three clues point to?",
      "pl": "Otwórz walizkę wynalazcy: na jaki wynalazek wskazują te trzy poszlaki?"
    },
    "clues": [
      {
        "id": "clue_1",
        "emoji": "🌬️",
        "label": {
          "uk": "Вітер",
          "en": "The wind",
          "pl": "Wiatr"
        }
      },
      {
        "id": "clue_2",
        "emoji": "✳️",
        "label": {
          "uk": "Великі крила",
          "en": "Big sails",
          "pl": "Wielkie skrzydła"
        }
      },
      {
        "id": "clue_3",
        "emoji": "🌾",
        "label": {
          "uk": "Зерно, що мелеться на борошно",
          "en": "Grain ground into flour",
          "pl": "Ziarno mielone na mąkę"
        }
      }
    ],
    "options": [
      {
        "id": "solar_cell",
        "emoji": "☀️",
        "label": {
          "uk": "Сонячна батарея",
          "en": "The solar cell",
          "pl": "Ogniwo słoneczne"
        }
      },
      {
        "id": "matches",
        "emoji": "🔥",
        "label": {
          "uk": "Сірники",
          "en": "Matches",
          "pl": "Zapałki"
        }
      },
      {
        "id": "globe",
        "emoji": "🌐",
        "label": {
          "uk": "Глобус Бехайма",
          "en": "Behaim’s globe",
          "pl": "Globus Behaima"
        }
      },
      {
        "id": "plough",
        "emoji": "🐂",
        "label": {
          "uk": "Плуг",
          "en": "The plough",
          "pl": "Pług"
        }
      },
      {
        "id": "aqueduct",
        "emoji": "🌉",
        "label": {
          "uk": "Акведук",
          "en": "The aqueduct",
          "pl": "Akwedukt"
        }
      },
      {
        "id": "ballpoint",
        "emoji": "🖊️",
        "label": {
          "uk": "Кулькова ручка",
          "en": "The ballpoint pen",
          "pl": "Długopis"
        }
      },
      {
        "id": "movable_type",
        "emoji": "🀄",
        "label": {
          "uk": "Рухомі літери з глини",
          "en": "Movable clay type",
          "pl": "Ruchoma czcionka z gliny"
        }
      },
      {
        "id": "windmill",
        "emoji": "🌬️",
        "label": {
          "uk": "Вітряк",
          "en": "The windmill",
          "pl": "Wiatrak"
        }
      },
      {
        "id": "laser",
        "emoji": "🔴",
        "label": {
          "uk": "Лазер",
          "en": "The laser",
          "pl": "Laser"
        }
      }
    ],
    "correctId": "windmill",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:clue_1",
        "text": {
          "uk": "Цей млин працює завдяки силі вітру.",
          "en": "This mill works by the power of the wind.",
          "pl": "Ten młyn działa dzięki sile wiatru."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "pulse:clue_2,clue_3",
        "text": {
          "uk": "Перші такі млини з’явилися в Персії понад тисячу років тому.",
          "en": "The first mills like this appeared in Persia more than a thousand years ago.",
          "pl": "Pierwsze takie młyny pojawiły się w Persji ponad tysiąc lat temu."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Вітряк.",
          "en": "Four cards are left — The windmill is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Wiatrak."
        }
      }
    ]
  },
  {
    "id": "T0262",
    "key": "world_inv:what_windmill",
    "level": 52,
    "category": "ancient_mechanics",
    "mechanic": "UI_GRID_CHOICE",
    "prompt": {
      "uk": "Який винахід пов’язаний із цим: Персія?",
      "en": "Which invention goes with this: Persia?",
      "pl": "Który wynalazek wiąże się z tym: Persja?"
    },
    "options": [
      {
        "id": "windmill",
        "emoji": "🌬️",
        "label": {
          "uk": "Вітряк",
          "en": "The windmill",
          "pl": "Wiatrak"
        }
      },
      {
        "id": "aqueduct",
        "emoji": "🌉",
        "label": {
          "uk": "Акведук",
          "en": "The aqueduct",
          "pl": "Akwedukt"
        }
      },
      {
        "id": "solar_cell",
        "emoji": "☀️",
        "label": {
          "uk": "Сонячна батарея",
          "en": "The solar cell",
          "pl": "Ogniwo słoneczne"
        }
      },
      {
        "id": "plough",
        "emoji": "🐂",
        "label": {
          "uk": "Плуг",
          "en": "The plough",
          "pl": "Pług"
        }
      },
      {
        "id": "globe",
        "emoji": "🌐",
        "label": {
          "uk": "Глобус Бехайма",
          "en": "Behaim’s globe",
          "pl": "Globus Behaima"
        }
      },
      {
        "id": "ballpoint",
        "emoji": "🖊️",
        "label": {
          "uk": "Кулькова ручка",
          "en": "The ballpoint pen",
          "pl": "Długopis"
        }
      },
      {
        "id": "matches",
        "emoji": "🔥",
        "label": {
          "uk": "Сірники",
          "en": "Matches",
          "pl": "Zapałki"
        }
      },
      {
        "id": "movable_type",
        "emoji": "🀄",
        "label": {
          "uk": "Рухомі літери з глини",
          "en": "Movable clay type",
          "pl": "Ruchoma czcionka z gliny"
        }
      },
      {
        "id": "laser",
        "emoji": "🔴",
        "label": {
          "uk": "Лазер",
          "en": "The laser",
          "pl": "Laser"
        }
      }
    ],
    "correctId": "windmill",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Цей млин працює завдяки силі вітру.",
          "en": "This mill works by the power of the wind.",
          "pl": "Ten młyn działa dzięki sile wiatru."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Перші такі млини з’явилися в Персії понад тисячу років тому.",
          "en": "The first mills like this appeared in Persia more than a thousand years ago.",
          "pl": "Pierwsze takie młyny pojawiły się w Persji ponad tysiąc lat temu."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Вітряк.",
          "en": "Four cards are left — The windmill is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Wiatrak."
        }
      }
    ]
  },
  {
    "id": "T0263",
    "key": "world_inv:match_matches_windmill_xray",
    "level": 52,
    "category": "ancient_mechanics",
    "mechanic": "UI_DRAG_MATCH",
    "prompt": {
      "uk": "З’єднай кожен винахід із тим, хто чи де його придумав",
      "en": "Match each invention with who or where it was thought up",
      "pl": "Połącz każdy wynalazek z tym, kto lub gdzie go wymyślił"
    },
    "items": [
      {
        "id": "windmill",
        "emoji": "🌬️",
        "label": {
          "uk": "Вітряк",
          "en": "The windmill",
          "pl": "Wiatrak"
        }
      },
      {
        "id": "xray",
        "emoji": "🩻",
        "label": {
          "uk": "Рентгенівський знімок",
          "en": "The X-ray",
          "pl": "Zdjęcie rentgenowskie"
        }
      },
      {
        "id": "matches",
        "emoji": "🔥",
        "label": {
          "uk": "Сірники",
          "en": "Matches",
          "pl": "Zapałki"
        }
      }
    ],
    "slots": [
      {
        "id": "slot_xray",
        "emoji": "🦴",
        "label": {
          "uk": "Вільгельм Рентген",
          "en": "Wilhelm Röntgen",
          "pl": "Wilhelm Röntgen"
        }
      },
      {
        "id": "slot_matches",
        "emoji": "🔥",
        "label": {
          "uk": "Джон Вокер, Англія",
          "en": "John Walker, England",
          "pl": "John Walker, Anglia"
        }
      },
      {
        "id": "slot_windmill",
        "emoji": "🌬️",
        "label": {
          "uk": "Персія",
          "en": "Persia",
          "pl": "Persja"
        }
      }
    ],
    "pairs": {
      "windmill": "slot_windmill",
      "xray": "slot_xray",
      "matches": "slot_matches"
    },
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Згадай, хто придумав кожну річ і в якій країні.",
          "en": "Think who thought up each thing and in which country.",
          "pl": "Pomyśl, kto wymyślił każdą rzecz i w jakim kraju."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей млин працює завдяки силі вітру.",
          "en": "This mill works by the power of the wind.",
          "pl": "Ten młyn działa dzięki sile wiatru."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:windmill,slot_windmill",
        "text": {
          "uk": "Перша пара світиться: Вітряк — Персія.",
          "en": "The first pair is glowing: The windmill — Persia.",
          "pl": "Pierwsza para świeci: Wiatrak — Persja."
        }
      }
    ]
  },
  {
    "id": "T0264",
    "key": "world_inv:chrono_plough_windmill_telescope",
    "level": 52,
    "category": "ancient_mechanics",
    "mechanic": "UI_CHRONO_SEQUENCE",
    "prompt": {
      "uk": "Розстав винаходи на часовій лінії: від найдавнішого до найновішого",
      "en": "Place the inventions on the timeline from the earliest to the latest",
      "pl": "Ułóż wynalazki na osi czasu: od najdawniejszego do najnowszego"
    },
    "timelineTheme": "history_portal",
    "ends": {
      "uk": [
        "Найдавніше",
        "Найновіше"
      ],
      "en": [
        "Earliest",
        "Latest"
      ],
      "pl": [
        "Najdawniej",
        "Najnowsze"
      ]
    },
    "cards": [
      {
        "id": "plough",
        "emoji": "🐂",
        "label": {
          "uk": "Плуг",
          "en": "The plough",
          "pl": "Pług"
        }
      },
      {
        "id": "windmill",
        "emoji": "🌬️",
        "label": {
          "uk": "Вітряк",
          "en": "The windmill",
          "pl": "Wiatrak"
        }
      },
      {
        "id": "telescope",
        "emoji": "🔭",
        "label": {
          "uk": "Телескоп",
          "en": "The telescope",
          "pl": "Teleskop"
        }
      }
    ],
    "initial": [
      "windmill",
      "plough",
      "telescope"
    ],
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, що з’явилося найдавніше, а що — найпізніше.",
          "en": "Think which came first and which came last.",
          "pl": "Pomyśl, co pojawiło się najdawniej, a co najpóźniej."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Роки винаходу: Вітряк — бл. 900, Плуг — бл. 3000 р. до н. е., Телескоп — 1608.",
          "en": "Years of invention: The windmill — c. 900, The plough — c. 3000 BC, The telescope — 1608.",
          "pl": "Lata wynalezienia: Wiatrak — ok. 900, Pług — ok. 3000 p.n.e., Teleskop — 1608."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:slot_1,plough",
        "text": {
          "uk": "Перша картка на осі — Плуг.",
          "en": "The first card on the timeline is The plough.",
          "pl": "Pierwsza karta na osi to Pług."
        }
      }
    ]
  },
  {
    "id": "T0265",
    "key": "world_inv:sort_windmill",
    "level": 52,
    "category": "ancient_mechanics",
    "mechanic": "UI_SORTER_BINS",
    "prompt": {
      "uk": "У яку скриньку покласти картку «Вітряк»?",
      "en": "Which box does the card “The windmill” go in?",
      "pl": "Do którego pudełka włożyć kartę „Wiatrak”?"
    },
    "item": {
      "id": "windmill",
      "emoji": "🌬️",
      "label": {
        "uk": "Вітряк",
        "en": "The windmill",
        "pl": "Wiatrak"
      }
    },
    "bins": [
      {
        "id": "move",
        "emoji": "🚗",
        "label": {
          "uk": "Транспорт і подорожі",
          "en": "Transport and travel",
          "pl": "Transport i podróże"
        }
      },
      {
        "id": "talk",
        "emoji": "📞",
        "label": {
          "uk": "Зв’язок і знання",
          "en": "Communication and knowledge",
          "pl": "Łączność i wiedza"
        }
      },
      {
        "id": "see",
        "emoji": "🔬",
        "label": {
          "uk": "Наука й вимірювання",
          "en": "Science and measuring",
          "pl": "Nauka i pomiary"
        }
      },
      {
        "id": "home",
        "emoji": "🏠",
        "label": {
          "uk": "Дім і енергія",
          "en": "Home and energy",
          "pl": "Dom i energia"
        }
      }
    ],
    "correctBinId": "home",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, для чого цей винахід потрібен людям.",
          "en": "Think what people use this invention for.",
          "pl": "Pomyśl, do czego ludzie używają tego wynalazku."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей млин працює завдяки силі вітру.",
          "en": "This mill works by the power of the wind.",
          "pl": "Ten młyn działa dzięki sile wiatru."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": null,
        "text": {
          "uk": "Цей винахід — у скриньці «Дім і енергія».",
          "en": "This invention goes in the box “Home and energy”.",
          "pl": "Ten wynalazek trafia do pudełka „Dom i energia”."
        }
      }
    ]
  }
]
```

## Рівень 53 — Прядильна машина «Дженні»
```json
[
  {
    "id": "T0266",
    "key": "world_inv:mystery_spinning_jenny",
    "level": 53,
    "category": "ancient_mechanics",
    "mechanic": "UI_MYSTERY_CASE",
    "caseTheme": "lab",
    "prompt": {
      "uk": "Відкрий валізу винахідника: на який винахід указують ці три підказки?",
      "en": "Open the inventor’s case: which invention do these three clues point to?",
      "pl": "Otwórz walizkę wynalazcy: na jaki wynalazek wskazują te trzy poszlaki?"
    },
    "clues": [
      {
        "id": "clue_1",
        "emoji": "🧶",
        "label": {
          "uk": "Вісім веретен одразу",
          "en": "Eight spindles at once",
          "pl": "Osiem wrzecion naraz"
        }
      },
      {
        "id": "clue_2",
        "emoji": "🐑",
        "label": {
          "uk": "Вовна",
          "en": "Wool",
          "pl": "Wełna"
        }
      },
      {
        "id": "clue_3",
        "emoji": "🏭",
        "label": {
          "uk": "Перші фабрики",
          "en": "The first factories",
          "pl": "Pierwsze fabryki"
        }
      }
    ],
    "options": [
      {
        "id": "movable_type",
        "emoji": "🀄",
        "label": {
          "uk": "Рухомі літери з глини",
          "en": "Movable clay type",
          "pl": "Ruchoma czcionka z gliny"
        }
      },
      {
        "id": "ballpoint",
        "emoji": "🖊️",
        "label": {
          "uk": "Кулькова ручка",
          "en": "The ballpoint pen",
          "pl": "Długopis"
        }
      },
      {
        "id": "aqueduct",
        "emoji": "🌉",
        "label": {
          "uk": "Акведук",
          "en": "The aqueduct",
          "pl": "Akwedukt"
        }
      },
      {
        "id": "spinning_jenny",
        "emoji": "🧶",
        "label": {
          "uk": "Прядильна машина «Дженні»",
          "en": "The spinning jenny",
          "pl": "Przędzarka „Jenny”"
        }
      },
      {
        "id": "matches",
        "emoji": "🔥",
        "label": {
          "uk": "Сірники",
          "en": "Matches",
          "pl": "Zapałki"
        }
      },
      {
        "id": "laser",
        "emoji": "🔴",
        "label": {
          "uk": "Лазер",
          "en": "The laser",
          "pl": "Laser"
        }
      },
      {
        "id": "windmill",
        "emoji": "🌬️",
        "label": {
          "uk": "Вітряк",
          "en": "The windmill",
          "pl": "Wiatrak"
        }
      },
      {
        "id": "globe",
        "emoji": "🌐",
        "label": {
          "uk": "Глобус Бехайма",
          "en": "Behaim’s globe",
          "pl": "Globus Behaima"
        }
      },
      {
        "id": "solar_cell",
        "emoji": "☀️",
        "label": {
          "uk": "Сонячна батарея",
          "en": "The solar cell",
          "pl": "Ogniwo słoneczne"
        }
      }
    ],
    "correctId": "spinning_jenny",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:clue_1",
        "text": {
          "uk": "Ця машина пряде нитки замість прядки.",
          "en": "This machine spins thread in place of a spinning wheel.",
          "pl": "Ta maszyna przędzie nici zamiast kołowrotka."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "pulse:clue_2,clue_3",
        "text": {
          "uk": "Вона пряла одразу вісім ниток.",
          "en": "It spun eight threads at once.",
          "pl": "Przędła naraz osiem nici."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Прядильна машина «Дженні».",
          "en": "Four cards are left — The spinning jenny is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Przędzarka „Jenny”."
        }
      }
    ]
  },
  {
    "id": "T0267",
    "key": "world_inv:what_spinning_jenny",
    "level": 53,
    "category": "ancient_mechanics",
    "mechanic": "UI_GRID_CHOICE",
    "prompt": {
      "uk": "Який винахід пов’язаний із цим: Джеймс Гарґрівз, Англія?",
      "en": "Which invention goes with this: James Hargreaves, England?",
      "pl": "Który wynalazek wiąże się z tym: James Hargreaves, Anglia?"
    },
    "options": [
      {
        "id": "spinning_jenny",
        "emoji": "🧶",
        "label": {
          "uk": "Прядильна машина «Дженні»",
          "en": "The spinning jenny",
          "pl": "Przędzarka „Jenny”"
        }
      },
      {
        "id": "matches",
        "emoji": "🔥",
        "label": {
          "uk": "Сірники",
          "en": "Matches",
          "pl": "Zapałki"
        }
      },
      {
        "id": "solar_cell",
        "emoji": "☀️",
        "label": {
          "uk": "Сонячна батарея",
          "en": "The solar cell",
          "pl": "Ogniwo słoneczne"
        }
      },
      {
        "id": "movable_type",
        "emoji": "🀄",
        "label": {
          "uk": "Рухомі літери з глини",
          "en": "Movable clay type",
          "pl": "Ruchoma czcionka z gliny"
        }
      },
      {
        "id": "ballpoint",
        "emoji": "🖊️",
        "label": {
          "uk": "Кулькова ручка",
          "en": "The ballpoint pen",
          "pl": "Długopis"
        }
      },
      {
        "id": "laser",
        "emoji": "🔴",
        "label": {
          "uk": "Лазер",
          "en": "The laser",
          "pl": "Laser"
        }
      },
      {
        "id": "aqueduct",
        "emoji": "🌉",
        "label": {
          "uk": "Акведук",
          "en": "The aqueduct",
          "pl": "Akwedukt"
        }
      },
      {
        "id": "windmill",
        "emoji": "🌬️",
        "label": {
          "uk": "Вітряк",
          "en": "The windmill",
          "pl": "Wiatrak"
        }
      },
      {
        "id": "globe",
        "emoji": "🌐",
        "label": {
          "uk": "Глобус Бехайма",
          "en": "Behaim’s globe",
          "pl": "Globus Behaima"
        }
      }
    ],
    "correctId": "spinning_jenny",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Ця машина пряде нитки замість прядки.",
          "en": "This machine spins thread in place of a spinning wheel.",
          "pl": "Ta maszyna przędzie nici zamiast kołowrotka."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Вона пряла одразу вісім ниток.",
          "en": "It spun eight threads at once.",
          "pl": "Przędła naraz osiem nici."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Прядильна машина «Дженні».",
          "en": "Four cards are left — The spinning jenny is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Przędzarka „Jenny”."
        }
      }
    ]
  },
  {
    "id": "T0268",
    "key": "world_inv:match_phonograph_spinning_jenny_windmill",
    "level": 53,
    "category": "ancient_mechanics",
    "mechanic": "UI_DRAG_MATCH",
    "prompt": {
      "uk": "З’єднай кожен винахід із тим, хто чи де його придумав",
      "en": "Match each invention with who or where it was thought up",
      "pl": "Połącz każdy wynalazek z tym, kto lub gdzie go wymyślił"
    },
    "items": [
      {
        "id": "spinning_jenny",
        "emoji": "🧶",
        "label": {
          "uk": "Прядильна машина «Дженні»",
          "en": "The spinning jenny",
          "pl": "Przędzarka „Jenny”"
        }
      },
      {
        "id": "phonograph",
        "emoji": "📀",
        "label": {
          "uk": "Фонограф",
          "en": "The phonograph",
          "pl": "Fonograf"
        }
      },
      {
        "id": "windmill",
        "emoji": "🌬️",
        "label": {
          "uk": "Вітряк",
          "en": "The windmill",
          "pl": "Wiatrak"
        }
      }
    ],
    "slots": [
      {
        "id": "slot_spinning_jenny",
        "emoji": "🧶",
        "label": {
          "uk": "Джеймс Гарґрівз, Англія",
          "en": "James Hargreaves, England",
          "pl": "James Hargreaves, Anglia"
        }
      },
      {
        "id": "slot_windmill",
        "emoji": "🌬️",
        "label": {
          "uk": "Персія",
          "en": "Persia",
          "pl": "Persja"
        }
      },
      {
        "id": "slot_phonograph",
        "emoji": "🎺",
        "label": {
          "uk": "перший запис голосу, 1877",
          "en": "the first recording of a voice, 1877",
          "pl": "pierwsze nagranie głosu, 1877"
        }
      }
    ],
    "pairs": {
      "spinning_jenny": "slot_spinning_jenny",
      "phonograph": "slot_phonograph",
      "windmill": "slot_windmill"
    },
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Згадай, хто придумав кожну річ і в якій країні.",
          "en": "Think who thought up each thing and in which country.",
          "pl": "Pomyśl, kto wymyślił każdą rzecz i w jakim kraju."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Ця машина пряде нитки замість прядки.",
          "en": "This machine spins thread in place of a spinning wheel.",
          "pl": "Ta maszyna przędzie nici zamiast kołowrotka."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:spinning_jenny,slot_spinning_jenny",
        "text": {
          "uk": "Перша пара світиться: Прядильна машина «Дженні» — Джеймс Гарґрівз, Англія.",
          "en": "The first pair is glowing: The spinning jenny — James Hargreaves, England.",
          "pl": "Pierwsza para świeci: Przędzarka „Jenny” — James Hargreaves, Anglia."
        }
      }
    ]
  },
  {
    "id": "T0269",
    "key": "world_inv:chrono_watermill_spinning_jenny_elevator",
    "level": 53,
    "category": "ancient_mechanics",
    "mechanic": "UI_CHRONO_SEQUENCE",
    "prompt": {
      "uk": "Розстав винаходи на часовій лінії: від найдавнішого до найновішого",
      "en": "Place the inventions on the timeline from the earliest to the latest",
      "pl": "Ułóż wynalazki na osi czasu: od najdawniejszego do najnowszego"
    },
    "timelineTheme": "history_portal",
    "ends": {
      "uk": [
        "Найдавніше",
        "Найновіше"
      ],
      "en": [
        "Earliest",
        "Latest"
      ],
      "pl": [
        "Najdawniej",
        "Najnowsze"
      ]
    },
    "cards": [
      {
        "id": "watermill",
        "emoji": "🌾",
        "label": {
          "uk": "Водяний млин",
          "en": "The watermill",
          "pl": "Młyn wodny"
        }
      },
      {
        "id": "spinning_jenny",
        "emoji": "🧶",
        "label": {
          "uk": "Прядильна машина «Дженні»",
          "en": "The spinning jenny",
          "pl": "Przędzarka „Jenny”"
        }
      },
      {
        "id": "elevator",
        "emoji": "🛗",
        "label": {
          "uk": "Безпечний ліфт",
          "en": "The safety elevator",
          "pl": "Bezpieczna winda"
        }
      }
    ],
    "initial": [
      "elevator",
      "spinning_jenny",
      "watermill"
    ],
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, що з’явилося найдавніше, а що — найпізніше.",
          "en": "Think which came first and which came last.",
          "pl": "Pomyśl, co pojawiło się najdawniej, a co najpóźniej."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Роки винаходу: Безпечний ліфт — 1852, Прядильна машина «Дженні» — бл. 1764, Водяний млин — бл. 300 р. до н. е..",
          "en": "Years of invention: The safety elevator — 1852, The spinning jenny — c. 1764, The watermill — c. 300 BC.",
          "pl": "Lata wynalezienia: Bezpieczna winda — 1852, Przędzarka „Jenny” — ok. 1764, Młyn wodny — ok. 300 p.n.e.."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:slot_1,watermill",
        "text": {
          "uk": "Перша картка на осі — Водяний млин.",
          "en": "The first card on the timeline is The watermill.",
          "pl": "Pierwsza karta na osi to Młyn wodny."
        }
      }
    ]
  },
  {
    "id": "T0270",
    "key": "world_inv:sort_spinning_jenny",
    "level": 53,
    "category": "ancient_mechanics",
    "mechanic": "UI_SORTER_BINS",
    "prompt": {
      "uk": "У яку скриньку покласти картку «Прядильна машина «Дженні»»?",
      "en": "Which box does the card “The spinning jenny” go in?",
      "pl": "Do którego pudełka włożyć kartę „Przędzarka „Jenny””?"
    },
    "item": {
      "id": "spinning_jenny",
      "emoji": "🧶",
      "label": {
        "uk": "Прядильна машина «Дженні»",
        "en": "The spinning jenny",
        "pl": "Przędzarka „Jenny”"
      }
    },
    "bins": [
      {
        "id": "move",
        "emoji": "🚗",
        "label": {
          "uk": "Транспорт і подорожі",
          "en": "Transport and travel",
          "pl": "Transport i podróże"
        }
      },
      {
        "id": "talk",
        "emoji": "📞",
        "label": {
          "uk": "Зв’язок і знання",
          "en": "Communication and knowledge",
          "pl": "Łączność i wiedza"
        }
      },
      {
        "id": "see",
        "emoji": "🔬",
        "label": {
          "uk": "Наука й вимірювання",
          "en": "Science and measuring",
          "pl": "Nauka i pomiary"
        }
      },
      {
        "id": "home",
        "emoji": "🏠",
        "label": {
          "uk": "Дім і енергія",
          "en": "Home and energy",
          "pl": "Dom i energia"
        }
      }
    ],
    "correctBinId": "home",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, для чого цей винахід потрібен людям.",
          "en": "Think what people use this invention for.",
          "pl": "Pomyśl, do czego ludzie używają tego wynalazku."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Ця машина пряде нитки замість прядки.",
          "en": "This machine spins thread in place of a spinning wheel.",
          "pl": "Ta maszyna przędzie nici zamiast kołowrotka."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": null,
        "text": {
          "uk": "Цей винахід — у скриньці «Дім і енергія».",
          "en": "This invention goes in the box “Home and energy”.",
          "pl": "Ten wynalazek trafia do pudełka „Dom i energia”."
        }
      }
    ]
  }
]
```

## Рівень 54 — Стетоскоп
```json
[
  {
    "id": "T0271",
    "key": "world_inv:mystery_stethoscope",
    "level": 54,
    "category": "medicine_science_it",
    "mechanic": "UI_MYSTERY_CASE",
    "caseTheme": "lab",
    "prompt": {
      "uk": "Відкрий валізу винахідника: на який винахід указують ці три підказки?",
      "en": "Open the inventor’s case: which invention do these three clues point to?",
      "pl": "Otwórz walizkę wynalazcy: na jaki wynalazek wskazują te trzy poszlaki?"
    },
    "clues": [
      {
        "id": "clue_1",
        "emoji": "📜",
        "label": {
          "uk": "Згорнутий у трубку аркуш паперу",
          "en": "A sheet of paper rolled into a tube",
          "pl": "Kartka zwinięta w rulon"
        }
      },
      {
        "id": "clue_2",
        "emoji": "❤️",
        "label": {
          "uk": "Стук серця",
          "en": "A heartbeat",
          "pl": "Bicie serca"
        }
      },
      {
        "id": "clue_3",
        "emoji": "👂",
        "label": {
          "uk": "Слухавки лікаря",
          "en": "A doctor’s earpieces",
          "pl": "Słuchawki lekarza"
        }
      }
    ],
    "options": [
      {
        "id": "stethoscope",
        "emoji": "🩺",
        "label": {
          "uk": "Стетоскоп",
          "en": "The stethoscope",
          "pl": "Stetoskop"
        }
      },
      {
        "id": "movable_type",
        "emoji": "🀄",
        "label": {
          "uk": "Рухомі літери з глини",
          "en": "Movable clay type",
          "pl": "Ruchoma czcionka z gliny"
        }
      },
      {
        "id": "windmill",
        "emoji": "🌬️",
        "label": {
          "uk": "Вітряк",
          "en": "The windmill",
          "pl": "Wiatrak"
        }
      },
      {
        "id": "spinning_jenny",
        "emoji": "🧶",
        "label": {
          "uk": "Прядильна машина «Дженні»",
          "en": "The spinning jenny",
          "pl": "Przędzarka „Jenny”"
        }
      },
      {
        "id": "matches",
        "emoji": "🔥",
        "label": {
          "uk": "Сірники",
          "en": "Matches",
          "pl": "Zapałki"
        }
      },
      {
        "id": "globe",
        "emoji": "🌐",
        "label": {
          "uk": "Глобус Бехайма",
          "en": "Behaim’s globe",
          "pl": "Globus Behaima"
        }
      },
      {
        "id": "laser",
        "emoji": "🔴",
        "label": {
          "uk": "Лазер",
          "en": "The laser",
          "pl": "Laser"
        }
      },
      {
        "id": "solar_cell",
        "emoji": "☀️",
        "label": {
          "uk": "Сонячна батарея",
          "en": "The solar cell",
          "pl": "Ogniwo słoneczne"
        }
      },
      {
        "id": "aqueduct",
        "emoji": "🌉",
        "label": {
          "uk": "Акведук",
          "en": "The aqueduct",
          "pl": "Akwedukt"
        }
      }
    ],
    "correctId": "stethoscope",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:clue_1",
        "text": {
          "uk": "Цим приладом лікар слухає серце й легені.",
          "en": "With this device a doctor listens to the heart and lungs.",
          "pl": "Tym przyrządem lekarz osłuchuje serce i płuca."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "pulse:clue_2,clue_3",
        "text": {
          "uk": "Перший такий прилад французький лікар зробив зі згорнутого паперу.",
          "en": "A French doctor made the first one from rolled-up paper.",
          "pl": "Pierwszy taki przyrząd francuski lekarz zrobił ze zwiniętego papieru."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Стетоскоп.",
          "en": "Four cards are left — The stethoscope is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Stetoskop."
        }
      }
    ]
  },
  {
    "id": "T0272",
    "key": "world_inv:what_stethoscope",
    "level": 54,
    "category": "medicine_science_it",
    "mechanic": "UI_GRID_CHOICE",
    "prompt": {
      "uk": "Який винахід пов’язаний із цим: Рене Лаеннек?",
      "en": "Which invention goes with this: René Laennec?",
      "pl": "Który wynalazek wiąże się z tym: René Laennec?"
    },
    "options": [
      {
        "id": "windmill",
        "emoji": "🌬️",
        "label": {
          "uk": "Вітряк",
          "en": "The windmill",
          "pl": "Wiatrak"
        }
      },
      {
        "id": "movable_type",
        "emoji": "🀄",
        "label": {
          "uk": "Рухомі літери з глини",
          "en": "Movable clay type",
          "pl": "Ruchoma czcionka z gliny"
        }
      },
      {
        "id": "solar_cell",
        "emoji": "☀️",
        "label": {
          "uk": "Сонячна батарея",
          "en": "The solar cell",
          "pl": "Ogniwo słoneczne"
        }
      },
      {
        "id": "spinning_jenny",
        "emoji": "🧶",
        "label": {
          "uk": "Прядильна машина «Дженні»",
          "en": "The spinning jenny",
          "pl": "Przędzarka „Jenny”"
        }
      },
      {
        "id": "matches",
        "emoji": "🔥",
        "label": {
          "uk": "Сірники",
          "en": "Matches",
          "pl": "Zapałki"
        }
      },
      {
        "id": "globe",
        "emoji": "🌐",
        "label": {
          "uk": "Глобус Бехайма",
          "en": "Behaim’s globe",
          "pl": "Globus Behaima"
        }
      },
      {
        "id": "aqueduct",
        "emoji": "🌉",
        "label": {
          "uk": "Акведук",
          "en": "The aqueduct",
          "pl": "Akwedukt"
        }
      },
      {
        "id": "stethoscope",
        "emoji": "🩺",
        "label": {
          "uk": "Стетоскоп",
          "en": "The stethoscope",
          "pl": "Stetoskop"
        }
      },
      {
        "id": "laser",
        "emoji": "🔴",
        "label": {
          "uk": "Лазер",
          "en": "The laser",
          "pl": "Laser"
        }
      }
    ],
    "correctId": "stethoscope",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Цим приладом лікар слухає серце й легені.",
          "en": "With this device a doctor listens to the heart and lungs.",
          "pl": "Tym przyrządem lekarz osłuchuje serce i płuca."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Перший такий прилад французький лікар зробив зі згорнутого паперу.",
          "en": "A French doctor made the first one from rolled-up paper.",
          "pl": "Pierwszy taki przyrząd francuski lekarz zrobił ze zwiniętego papieru."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Стетоскоп.",
          "en": "Four cards are left — The stethoscope is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Stetoskop."
        }
      }
    ]
  },
  {
    "id": "T0273",
    "key": "world_inv:match_steam_train_stethoscope_windmill",
    "level": 54,
    "category": "medicine_science_it",
    "mechanic": "UI_DRAG_MATCH",
    "prompt": {
      "uk": "З’єднай кожен винахід із тим, хто чи де його придумав",
      "en": "Match each invention with who or where it was thought up",
      "pl": "Połącz każdy wynalazek z tym, kto lub gdzie go wymyślił"
    },
    "items": [
      {
        "id": "stethoscope",
        "emoji": "🩺",
        "label": {
          "uk": "Стетоскоп",
          "en": "The stethoscope",
          "pl": "Stetoskop"
        }
      },
      {
        "id": "steam_train",
        "emoji": "🚂",
        "label": {
          "uk": "Паровоз",
          "en": "The steam locomotive",
          "pl": "Parowóz"
        }
      },
      {
        "id": "windmill",
        "emoji": "🌬️",
        "label": {
          "uk": "Вітряк",
          "en": "The windmill",
          "pl": "Wiatrak"
        }
      }
    ],
    "slots": [
      {
        "id": "slot_steam_train",
        "emoji": "🔥",
        "label": {
          "uk": "Джордж Стефенсон",
          "en": "George Stephenson",
          "pl": "George Stephenson"
        }
      },
      {
        "id": "slot_stethoscope",
        "emoji": "📜",
        "label": {
          "uk": "Рене Лаеннек",
          "en": "René Laennec",
          "pl": "René Laennec"
        }
      },
      {
        "id": "slot_windmill",
        "emoji": "🌬️",
        "label": {
          "uk": "Персія",
          "en": "Persia",
          "pl": "Persja"
        }
      }
    ],
    "pairs": {
      "stethoscope": "slot_stethoscope",
      "steam_train": "slot_steam_train",
      "windmill": "slot_windmill"
    },
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Згадай, хто придумав кожну річ і в якій країні.",
          "en": "Think who thought up each thing and in which country.",
          "pl": "Pomyśl, kto wymyślił każdą rzecz i w jakim kraju."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цим приладом лікар слухає серце й легені.",
          "en": "With this device a doctor listens to the heart and lungs.",
          "pl": "Tym przyrządem lekarz osłuchuje serce i płuca."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:stethoscope,slot_stethoscope",
        "text": {
          "uk": "Перша пара світиться: Стетоскоп — Рене Лаеннек.",
          "en": "The first pair is glowing: The stethoscope — René Laennec.",
          "pl": "Pierwsza para świeci: Stetoskop — René Laennec."
        }
      }
    ]
  },
  {
    "id": "T0274",
    "key": "world_inv:chrono_sailboat_movable_type_stethoscope",
    "level": 54,
    "category": "ancient_mechanics",
    "mechanic": "UI_CHRONO_SEQUENCE",
    "prompt": {
      "uk": "Розстав винаходи на часовій лінії: від найдавнішого до найновішого",
      "en": "Place the inventions on the timeline from the earliest to the latest",
      "pl": "Ułóż wynalazki na osi czasu: od najdawniejszego do najnowszego"
    },
    "timelineTheme": "history_portal",
    "ends": {
      "uk": [
        "Найдавніше",
        "Найновіше"
      ],
      "en": [
        "Earliest",
        "Latest"
      ],
      "pl": [
        "Najdawniej",
        "Najnowsze"
      ]
    },
    "cards": [
      {
        "id": "sailboat",
        "emoji": "⛵",
        "label": {
          "uk": "Вітрильний човен",
          "en": "The sailing boat",
          "pl": "Łódź żaglowa"
        }
      },
      {
        "id": "movable_type",
        "emoji": "🀄",
        "label": {
          "uk": "Рухомі літери з глини",
          "en": "Movable clay type",
          "pl": "Ruchoma czcionka z gliny"
        }
      },
      {
        "id": "stethoscope",
        "emoji": "🩺",
        "label": {
          "uk": "Стетоскоп",
          "en": "The stethoscope",
          "pl": "Stetoskop"
        }
      }
    ],
    "initial": [
      "sailboat",
      "stethoscope",
      "movable_type"
    ],
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, що з’явилося найдавніше, а що — найпізніше.",
          "en": "Think which came first and which came last.",
          "pl": "Pomyśl, co pojawiło się najdawniej, a co najpóźniej."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Роки винаходу: Вітрильний човен — бл. 3000 р. до н. е., Стетоскоп — 1816, Рухомі літери з глини — бл. 1040.",
          "en": "Years of invention: The sailing boat — c. 3000 BC, The stethoscope — 1816, Movable clay type — c. 1040.",
          "pl": "Lata wynalezienia: Łódź żaglowa — ok. 3000 p.n.e., Stetoskop — 1816, Ruchoma czcionka z gliny — ok. 1040."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:slot_1,sailboat",
        "text": {
          "uk": "Перша картка на осі — Вітрильний човен.",
          "en": "The first card on the timeline is The sailing boat.",
          "pl": "Pierwsza karta na osi to Łódź żaglowa."
        }
      }
    ]
  },
  {
    "id": "T0275",
    "key": "world_inv:sort_stethoscope",
    "level": 54,
    "category": "medicine_science_it",
    "mechanic": "UI_SORTER_BINS",
    "prompt": {
      "uk": "У яку скриньку покласти картку «Стетоскоп»?",
      "en": "Which box does the card “The stethoscope” go in?",
      "pl": "Do którego pudełka włożyć kartę „Stetoskop”?"
    },
    "item": {
      "id": "stethoscope",
      "emoji": "🩺",
      "label": {
        "uk": "Стетоскоп",
        "en": "The stethoscope",
        "pl": "Stetoskop"
      }
    },
    "bins": [
      {
        "id": "move",
        "emoji": "🚗",
        "label": {
          "uk": "Транспорт і подорожі",
          "en": "Transport and travel",
          "pl": "Transport i podróże"
        }
      },
      {
        "id": "talk",
        "emoji": "📞",
        "label": {
          "uk": "Зв’язок і знання",
          "en": "Communication and knowledge",
          "pl": "Łączność i wiedza"
        }
      },
      {
        "id": "see",
        "emoji": "🔬",
        "label": {
          "uk": "Наука й вимірювання",
          "en": "Science and measuring",
          "pl": "Nauka i pomiary"
        }
      },
      {
        "id": "home",
        "emoji": "🏠",
        "label": {
          "uk": "Дім і енергія",
          "en": "Home and energy",
          "pl": "Dom i energia"
        }
      }
    ],
    "correctBinId": "see",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, для чого цей винахід потрібен людям.",
          "en": "Think what people use this invention for.",
          "pl": "Pomyśl, do czego ludzie używają tego wynalazku."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цим приладом лікар слухає серце й легені.",
          "en": "With this device a doctor listens to the heart and lungs.",
          "pl": "Tym przyrządem lekarz osłuchuje serce i płuca."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": null,
        "text": {
          "uk": "Цей винахід — у скриньці «Наука й вимірювання».",
          "en": "This invention goes in the box “Science and measuring”.",
          "pl": "Ten wynalazek trafia do pudełka „Nauka i pomiary”."
        }
      }
    ]
  }
]
```

## Рівень 55 — Світлодіод
```json
[
  {
    "id": "T0276",
    "key": "world_inv:mystery_led",
    "level": 55,
    "category": "ancient_mechanics",
    "mechanic": "UI_MYSTERY_CASE",
    "caseTheme": "lab",
    "prompt": {
      "uk": "Відкрий валізу винахідника: на який винахід указують ці три підказки?",
      "en": "Open the inventor’s case: which invention do these three clues point to?",
      "pl": "Otwórz walizkę wynalazcy: na jaki wynalazek wskazują te trzy poszlaki?"
    },
    "clues": [
      {
        "id": "clue_1",
        "emoji": "🔴",
        "label": {
          "uk": "Крихітний червоний вогник",
          "en": "A tiny red light",
          "pl": "Malutkie czerwone światełko"
        }
      },
      {
        "id": "clue_2",
        "emoji": "🪫",
        "label": {
          "uk": "Дуже мало електрики",
          "en": "Very little electricity",
          "pl": "Bardzo mało prądu"
        }
      },
      {
        "id": "clue_3",
        "emoji": "🚦",
        "label": {
          "uk": "Світлофор",
          "en": "A traffic light",
          "pl": "Sygnalizator świetlny"
        }
      }
    ],
    "options": [
      {
        "id": "windmill",
        "emoji": "🌬️",
        "label": {
          "uk": "Вітряк",
          "en": "The windmill",
          "pl": "Wiatrak"
        }
      },
      {
        "id": "led",
        "emoji": "🚦",
        "label": {
          "uk": "Світлодіод",
          "en": "The LED",
          "pl": "Dioda LED"
        }
      },
      {
        "id": "solar_cell",
        "emoji": "☀️",
        "label": {
          "uk": "Сонячна батарея",
          "en": "The solar cell",
          "pl": "Ogniwo słoneczne"
        }
      },
      {
        "id": "aqueduct",
        "emoji": "🌉",
        "label": {
          "uk": "Акведук",
          "en": "The aqueduct",
          "pl": "Akwedukt"
        }
      },
      {
        "id": "laser",
        "emoji": "🔴",
        "label": {
          "uk": "Лазер",
          "en": "The laser",
          "pl": "Laser"
        }
      },
      {
        "id": "spinning_jenny",
        "emoji": "🧶",
        "label": {
          "uk": "Прядильна машина «Дженні»",
          "en": "The spinning jenny",
          "pl": "Przędzarka „Jenny”"
        }
      },
      {
        "id": "matches",
        "emoji": "🔥",
        "label": {
          "uk": "Сірники",
          "en": "Matches",
          "pl": "Zapałki"
        }
      },
      {
        "id": "movable_type",
        "emoji": "🀄",
        "label": {
          "uk": "Рухомі літери з глини",
          "en": "Movable clay type",
          "pl": "Ruchoma czcionka z gliny"
        }
      },
      {
        "id": "stethoscope",
        "emoji": "🩺",
        "label": {
          "uk": "Стетоскоп",
          "en": "The stethoscope",
          "pl": "Stetoskop"
        }
      }
    ],
    "correctId": "led",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:clue_1",
        "text": {
          "uk": "Цей маленький вогник світить і залишається холодним.",
          "en": "This tiny light shines and stays cool.",
          "pl": "To maleńkie światełko świeci i pozostaje chłodne."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "pulse:clue_2,clue_3",
        "text": {
          "uk": "Перший світлодіод із видимим світлом зробили в 1962 році.",
          "en": "The first LED with visible light was made in 1962.",
          "pl": "Pierwszą diodę LED świecącą widzialnym światłem zrobiono w 1962 roku."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Світлодіод.",
          "en": "Four cards are left — The LED is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Dioda LED."
        }
      }
    ]
  },
  {
    "id": "T0277",
    "key": "world_inv:what_led",
    "level": 55,
    "category": "ancient_mechanics",
    "mechanic": "UI_GRID_CHOICE",
    "prompt": {
      "uk": "Який винахід пов’язаний із цим: Нік Голоньяк?",
      "en": "Which invention goes with this: Nick Holonyak?",
      "pl": "Który wynalazek wiąże się z tym: Nick Holonyak?"
    },
    "options": [
      {
        "id": "movable_type",
        "emoji": "🀄",
        "label": {
          "uk": "Рухомі літери з глини",
          "en": "Movable clay type",
          "pl": "Ruchoma czcionka z gliny"
        }
      },
      {
        "id": "matches",
        "emoji": "🔥",
        "label": {
          "uk": "Сірники",
          "en": "Matches",
          "pl": "Zapałki"
        }
      },
      {
        "id": "spinning_jenny",
        "emoji": "🧶",
        "label": {
          "uk": "Прядильна машина «Дженні»",
          "en": "The spinning jenny",
          "pl": "Przędzarka „Jenny”"
        }
      },
      {
        "id": "led",
        "emoji": "🚦",
        "label": {
          "uk": "Світлодіод",
          "en": "The LED",
          "pl": "Dioda LED"
        }
      },
      {
        "id": "windmill",
        "emoji": "🌬️",
        "label": {
          "uk": "Вітряк",
          "en": "The windmill",
          "pl": "Wiatrak"
        }
      },
      {
        "id": "stethoscope",
        "emoji": "🩺",
        "label": {
          "uk": "Стетоскоп",
          "en": "The stethoscope",
          "pl": "Stetoskop"
        }
      },
      {
        "id": "laser",
        "emoji": "🔴",
        "label": {
          "uk": "Лазер",
          "en": "The laser",
          "pl": "Laser"
        }
      },
      {
        "id": "aqueduct",
        "emoji": "🌉",
        "label": {
          "uk": "Акведук",
          "en": "The aqueduct",
          "pl": "Akwedukt"
        }
      },
      {
        "id": "solar_cell",
        "emoji": "☀️",
        "label": {
          "uk": "Сонячна батарея",
          "en": "The solar cell",
          "pl": "Ogniwo słoneczne"
        }
      }
    ],
    "correctId": "led",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Цей маленький вогник світить і залишається холодним.",
          "en": "This tiny light shines and stays cool.",
          "pl": "To maleńkie światełko świeci i pozostaje chłodne."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Перший світлодіод із видимим світлом зробили в 1962 році.",
          "en": "The first LED with visible light was made in 1962.",
          "pl": "Pierwszą diodę LED świecącą widzialnym światłem zrobiono w 1962 roku."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Світлодіод.",
          "en": "Four cards are left — The LED is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Dioda LED."
        }
      }
    ]
  },
  {
    "id": "T0278",
    "key": "world_inv:match_electric_motor_led_sewing",
    "level": 55,
    "category": "ancient_mechanics",
    "mechanic": "UI_DRAG_MATCH",
    "prompt": {
      "uk": "З’єднай кожен винахід із тим, хто чи де його придумав",
      "en": "Match each invention with who or where it was thought up",
      "pl": "Połącz każdy wynalazek z tym, kto lub gdzie go wymyślił"
    },
    "items": [
      {
        "id": "led",
        "emoji": "🚦",
        "label": {
          "uk": "Світлодіод",
          "en": "The LED",
          "pl": "Dioda LED"
        }
      },
      {
        "id": "electric_motor",
        "emoji": "⚙️",
        "label": {
          "uk": "Електродвигун",
          "en": "The electric motor",
          "pl": "Silnik elektryczny"
        }
      },
      {
        "id": "sewing",
        "emoji": "🧵",
        "label": {
          "uk": "Швейна машинка",
          "en": "The sewing machine",
          "pl": "Maszyna do szycia"
        }
      }
    ],
    "slots": [
      {
        "id": "slot_electric_motor",
        "emoji": "🧲",
        "label": {
          "uk": "Майкл Фарадей",
          "en": "Michael Faraday",
          "pl": "Michael Faraday"
        }
      },
      {
        "id": "slot_sewing",
        "emoji": "🪡",
        "label": {
          "uk": "Еліас Гоу",
          "en": "Elias Howe",
          "pl": "Elias Howe"
        }
      },
      {
        "id": "slot_led",
        "emoji": "🔴",
        "label": {
          "uk": "Нік Голоньяк",
          "en": "Nick Holonyak",
          "pl": "Nick Holonyak"
        }
      }
    ],
    "pairs": {
      "led": "slot_led",
      "electric_motor": "slot_electric_motor",
      "sewing": "slot_sewing"
    },
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Згадай, хто придумав кожну річ і в якій країні.",
          "en": "Think who thought up each thing and in which country.",
          "pl": "Pomyśl, kto wymyślił każdą rzecz i w jakim kraju."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей маленький вогник світить і залишається холодним.",
          "en": "This tiny light shines and stays cool.",
          "pl": "To maleńkie światełko świeci i pozostaje chłodne."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:led,slot_led",
        "text": {
          "uk": "Перша пара світиться: Світлодіод — Нік Голоньяк.",
          "en": "The first pair is glowing: The LED — Nick Holonyak.",
          "pl": "Pierwsza para świeci: Dioda LED — Nick Holonyak."
        }
      }
    ]
  },
  {
    "id": "T0279",
    "key": "world_inv:chrono_pendulum_clock_steam_engine_led",
    "level": 55,
    "category": "ancient_mechanics",
    "mechanic": "UI_CHRONO_SEQUENCE",
    "prompt": {
      "uk": "Розстав винаходи на часовій лінії: від найдавнішого до найновішого",
      "en": "Place the inventions on the timeline from the earliest to the latest",
      "pl": "Ułóż wynalazki na osi czasu: od najdawniejszego do najnowszego"
    },
    "timelineTheme": "history_portal",
    "ends": {
      "uk": [
        "Найдавніше",
        "Найновіше"
      ],
      "en": [
        "Earliest",
        "Latest"
      ],
      "pl": [
        "Najdawniej",
        "Najnowsze"
      ]
    },
    "cards": [
      {
        "id": "pendulum_clock",
        "emoji": "🕰️",
        "label": {
          "uk": "Годинник із маятником",
          "en": "The pendulum clock",
          "pl": "Zegar wahadłowy"
        }
      },
      {
        "id": "steam_engine",
        "emoji": "⚙️",
        "label": {
          "uk": "Парова машина",
          "en": "The steam engine",
          "pl": "Maszyna parowa"
        }
      },
      {
        "id": "led",
        "emoji": "🚦",
        "label": {
          "uk": "Світлодіод",
          "en": "The LED",
          "pl": "Dioda LED"
        }
      }
    ],
    "initial": [
      "led",
      "steam_engine",
      "pendulum_clock"
    ],
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, що з’явилося найдавніше, а що — найпізніше.",
          "en": "Think which came first and which came last.",
          "pl": "Pomyśl, co pojawiło się najdawniej, a co najpóźniej."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Роки винаходу: Світлодіод — 1962, Парова машина — 1769, Годинник із маятником — 1656.",
          "en": "Years of invention: The LED — 1962, The steam engine — 1769, The pendulum clock — 1656.",
          "pl": "Lata wynalezienia: Dioda LED — 1962, Maszyna parowa — 1769, Zegar wahadłowy — 1656."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:slot_1,pendulum_clock",
        "text": {
          "uk": "Перша картка на осі — Годинник із маятником.",
          "en": "The first card on the timeline is The pendulum clock.",
          "pl": "Pierwsza karta na osi to Zegar wahadłowy."
        }
      }
    ]
  },
  {
    "id": "T0280",
    "key": "world_inv:sort_led",
    "level": 55,
    "category": "ancient_mechanics",
    "mechanic": "UI_SORTER_BINS",
    "prompt": {
      "uk": "У яку скриньку покласти картку «Світлодіод»?",
      "en": "Which box does the card “The LED” go in?",
      "pl": "Do którego pudełka włożyć kartę „Dioda LED”?"
    },
    "item": {
      "id": "led",
      "emoji": "🚦",
      "label": {
        "uk": "Світлодіод",
        "en": "The LED",
        "pl": "Dioda LED"
      }
    },
    "bins": [
      {
        "id": "move",
        "emoji": "🚗",
        "label": {
          "uk": "Транспорт і подорожі",
          "en": "Transport and travel",
          "pl": "Transport i podróże"
        }
      },
      {
        "id": "talk",
        "emoji": "📞",
        "label": {
          "uk": "Зв’язок і знання",
          "en": "Communication and knowledge",
          "pl": "Łączność i wiedza"
        }
      },
      {
        "id": "see",
        "emoji": "🔬",
        "label": {
          "uk": "Наука й вимірювання",
          "en": "Science and measuring",
          "pl": "Nauka i pomiary"
        }
      },
      {
        "id": "home",
        "emoji": "🏠",
        "label": {
          "uk": "Дім і енергія",
          "en": "Home and energy",
          "pl": "Dom i energia"
        }
      }
    ],
    "correctBinId": "home",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, для чого цей винахід потрібен людям.",
          "en": "Think what people use this invention for.",
          "pl": "Pomyśl, do czego ludzie używają tego wynalazku."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей маленький вогник світить і залишається холодним.",
          "en": "This tiny light shines and stays cool.",
          "pl": "To maleńkie światełko świeci i pozostaje chłodne."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": null,
        "text": {
          "uk": "Цей винахід — у скриньці «Дім і енергія».",
          "en": "This invention goes in the box “Home and energy”.",
          "pl": "Ten wynalazek trafia do pudełka „Dom i energia”."
        }
      }
    ]
  }
]
```

## Рівень 56 — Астролябія
```json
[
  {
    "id": "T0281",
    "key": "world_inv:mystery_astrolabe",
    "level": 56,
    "category": "medicine_science_it",
    "mechanic": "UI_MYSTERY_CASE",
    "caseTheme": "lab",
    "prompt": {
      "uk": "Відкрий валізу винахідника: на який винахід указують ці три підказки?",
      "en": "Open the inventor’s case: which invention do these three clues point to?",
      "pl": "Otwórz walizkę wynalazcy: na jaki wynalazek wskazują te trzy poszlaki?"
    },
    "clues": [
      {
        "id": "clue_1",
        "emoji": "⭐",
        "label": {
          "uk": "Зорі на мідному диску",
          "en": "Stars on a brass disc",
          "pl": "Gwiazdy na mosiężnej tarczy"
        }
      },
      {
        "id": "clue_2",
        "emoji": "🕰️",
        "label": {
          "uk": "Час, визначений за небом",
          "en": "Telling the time from the sky",
          "pl": "Odczytywanie czasu z nieba"
        }
      },
      {
        "id": "clue_3",
        "emoji": "⛵",
        "label": {
          "uk": "Мореплавці в нічному морі",
          "en": "Sailors on the sea at night",
          "pl": "Żeglarze na nocnym morzu"
        }
      }
    ],
    "options": [
      {
        "id": "spinning_jenny",
        "emoji": "🧶",
        "label": {
          "uk": "Прядильна машина «Дженні»",
          "en": "The spinning jenny",
          "pl": "Przędzarka „Jenny”"
        }
      },
      {
        "id": "led",
        "emoji": "🚦",
        "label": {
          "uk": "Світлодіод",
          "en": "The LED",
          "pl": "Dioda LED"
        }
      },
      {
        "id": "astrolabe",
        "emoji": "✨",
        "label": {
          "uk": "Астролябія",
          "en": "The astrolabe",
          "pl": "Astrolabium"
        }
      },
      {
        "id": "aqueduct",
        "emoji": "🌉",
        "label": {
          "uk": "Акведук",
          "en": "The aqueduct",
          "pl": "Akwedukt"
        }
      },
      {
        "id": "stethoscope",
        "emoji": "🩺",
        "label": {
          "uk": "Стетоскоп",
          "en": "The stethoscope",
          "pl": "Stetoskop"
        }
      },
      {
        "id": "movable_type",
        "emoji": "🀄",
        "label": {
          "uk": "Рухомі літери з глини",
          "en": "Movable clay type",
          "pl": "Ruchoma czcionka z gliny"
        }
      },
      {
        "id": "laser",
        "emoji": "🔴",
        "label": {
          "uk": "Лазер",
          "en": "The laser",
          "pl": "Laser"
        }
      },
      {
        "id": "matches",
        "emoji": "🔥",
        "label": {
          "uk": "Сірники",
          "en": "Matches",
          "pl": "Zapałki"
        }
      },
      {
        "id": "windmill",
        "emoji": "🌬️",
        "label": {
          "uk": "Вітряк",
          "en": "The windmill",
          "pl": "Wiatrak"
        }
      }
    ],
    "correctId": "astrolabe",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:clue_1",
        "text": {
          "uk": "Цей прилад — мідний диск із картою зоряного неба.",
          "en": "This device is a brass disc with a map of the stars.",
          "pl": "To urządzenie to mosiężna tarcza z mapą gwiazd."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "pulse:clue_2,clue_3",
        "text": {
          "uk": "За ним визначали час і шукали дорогу за зорями.",
          "en": "People used it to tell the time and find their way by the stars.",
          "pl": "Służył do odczytywania czasu i szukania drogi po gwiazdach."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Астролябія.",
          "en": "Four cards are left — The astrolabe is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Astrolabium."
        }
      }
    ]
  },
  {
    "id": "T0282",
    "key": "world_inv:what_astrolabe",
    "level": 56,
    "category": "medicine_science_it",
    "mechanic": "UI_GRID_CHOICE",
    "prompt": {
      "uk": "Який винахід пов’язаний із цим: астрономи Стародавньої Греції?",
      "en": "Which invention goes with this: astronomers of Ancient Greece?",
      "pl": "Który wynalazek wiąże się z tym: astronomowie starożytnej Grecji?"
    },
    "options": [
      {
        "id": "spinning_jenny",
        "emoji": "🧶",
        "label": {
          "uk": "Прядильна машина «Дженні»",
          "en": "The spinning jenny",
          "pl": "Przędzarka „Jenny”"
        }
      },
      {
        "id": "matches",
        "emoji": "🔥",
        "label": {
          "uk": "Сірники",
          "en": "Matches",
          "pl": "Zapałki"
        }
      },
      {
        "id": "windmill",
        "emoji": "🌬️",
        "label": {
          "uk": "Вітряк",
          "en": "The windmill",
          "pl": "Wiatrak"
        }
      },
      {
        "id": "astrolabe",
        "emoji": "✨",
        "label": {
          "uk": "Астролябія",
          "en": "The astrolabe",
          "pl": "Astrolabium"
        }
      },
      {
        "id": "led",
        "emoji": "🚦",
        "label": {
          "uk": "Світлодіод",
          "en": "The LED",
          "pl": "Dioda LED"
        }
      },
      {
        "id": "aqueduct",
        "emoji": "🌉",
        "label": {
          "uk": "Акведук",
          "en": "The aqueduct",
          "pl": "Akwedukt"
        }
      },
      {
        "id": "movable_type",
        "emoji": "🀄",
        "label": {
          "uk": "Рухомі літери з глини",
          "en": "Movable clay type",
          "pl": "Ruchoma czcionka z gliny"
        }
      },
      {
        "id": "laser",
        "emoji": "🔴",
        "label": {
          "uk": "Лазер",
          "en": "The laser",
          "pl": "Laser"
        }
      },
      {
        "id": "stethoscope",
        "emoji": "🩺",
        "label": {
          "uk": "Стетоскоп",
          "en": "The stethoscope",
          "pl": "Stetoskop"
        }
      }
    ],
    "correctId": "astrolabe",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Цей прилад — мідний диск із картою зоряного неба.",
          "en": "This device is a brass disc with a map of the stars.",
          "pl": "To urządzenie to mosiężna tarcza z mapą gwiazd."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "За ним визначали час і шукали дорогу за зорями.",
          "en": "People used it to tell the time and find their way by the stars.",
          "pl": "Służył do odczytywania czasu i szukania drogi po gwiazdach."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Астролябія.",
          "en": "Four cards are left — The astrolabe is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Astrolabium."
        }
      }
    ]
  },
  {
    "id": "T0283",
    "key": "world_inv:match_abacus_astrolabe_globe",
    "level": 56,
    "category": "medicine_science_it",
    "mechanic": "UI_DRAG_MATCH",
    "prompt": {
      "uk": "З’єднай кожен винахід із тим, хто чи де його придумав",
      "en": "Match each invention with who or where it was thought up",
      "pl": "Połącz każdy wynalazek z tym, kto lub gdzie go wymyślił"
    },
    "items": [
      {
        "id": "astrolabe",
        "emoji": "✨",
        "label": {
          "uk": "Астролябія",
          "en": "The astrolabe",
          "pl": "Astrolabium"
        }
      },
      {
        "id": "globe",
        "emoji": "🌐",
        "label": {
          "uk": "Глобус Бехайма",
          "en": "Behaim’s globe",
          "pl": "Globus Behaima"
        }
      },
      {
        "id": "abacus",
        "emoji": "🧮",
        "label": {
          "uk": "Абак",
          "en": "The abacus",
          "pl": "Abakus"
        }
      }
    ],
    "slots": [
      {
        "id": "slot_abacus",
        "emoji": "🟤",
        "label": {
          "uk": "купці давньої Месопотамії",
          "en": "merchants of ancient Mesopotamia",
          "pl": "kupcy dawnej Mezopotamii"
        }
      },
      {
        "id": "slot_globe",
        "emoji": "🌍",
        "label": {
          "uk": "Мартін Бехайм, Нюрнберг",
          "en": "Martin Behaim, Nuremberg",
          "pl": "Martin Behaim, Norymberga"
        }
      },
      {
        "id": "slot_astrolabe",
        "emoji": "⭐",
        "label": {
          "uk": "астрономи Стародавньої Греції",
          "en": "astronomers of Ancient Greece",
          "pl": "astronomowie starożytnej Grecji"
        }
      }
    ],
    "pairs": {
      "astrolabe": "slot_astrolabe",
      "globe": "slot_globe",
      "abacus": "slot_abacus"
    },
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Згадай, хто придумав кожну річ і в якій країні.",
          "en": "Think who thought up each thing and in which country.",
          "pl": "Pomyśl, kto wymyślił każdą rzecz i w jakim kraju."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей прилад — мідний диск із картою зоряного неба.",
          "en": "This device is a brass disc with a map of the stars.",
          "pl": "To urządzenie to mosiężna tarcza z mapą gwiazd."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:astrolabe,slot_astrolabe",
        "text": {
          "uk": "Перша пара світиться: Астролябія — астрономи Стародавньої Греції.",
          "en": "The first pair is glowing: The astrolabe — astronomers of Ancient Greece.",
          "pl": "Pierwsza para świeci: Astrolabium — astronomowie starożytnej Grecji."
        }
      }
    ]
  },
  {
    "id": "T0284",
    "key": "world_inv:chrono_astrolabe_microscope_light_bulb",
    "level": 56,
    "category": "ancient_mechanics",
    "mechanic": "UI_CHRONO_SEQUENCE",
    "prompt": {
      "uk": "Розстав винаходи на часовій лінії: від найдавнішого до найновішого",
      "en": "Place the inventions on the timeline from the earliest to the latest",
      "pl": "Ułóż wynalazki na osi czasu: od najdawniejszego do najnowszego"
    },
    "timelineTheme": "history_portal",
    "ends": {
      "uk": [
        "Найдавніше",
        "Найновіше"
      ],
      "en": [
        "Earliest",
        "Latest"
      ],
      "pl": [
        "Najdawniej",
        "Najnowsze"
      ]
    },
    "cards": [
      {
        "id": "astrolabe",
        "emoji": "✨",
        "label": {
          "uk": "Астролябія",
          "en": "The astrolabe",
          "pl": "Astrolabium"
        }
      },
      {
        "id": "microscope",
        "emoji": "🔬",
        "label": {
          "uk": "Мікроскоп",
          "en": "The microscope",
          "pl": "Mikroskop"
        }
      },
      {
        "id": "light_bulb",
        "emoji": "💡",
        "label": {
          "uk": "Електрична лампочка",
          "en": "The light bulb",
          "pl": "Żarówka"
        }
      }
    ],
    "initial": [
      "astrolabe",
      "light_bulb",
      "microscope"
    ],
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, що з’явилося найдавніше, а що — найпізніше.",
          "en": "Think which came first and which came last.",
          "pl": "Pomyśl, co pojawiło się najdawniej, a co najpóźniej."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Роки винаходу: Астролябія — бл. 150 р. до н. е., Електрична лампочка — 1879, Мікроскоп — бл. 1590.",
          "en": "Years of invention: The astrolabe — c. 150 BC, The light bulb — 1879, The microscope — c. 1590.",
          "pl": "Lata wynalezienia: Astrolabium — ok. 150 p.n.e., Żarówka — 1879, Mikroskop — ok. 1590."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:slot_1,astrolabe",
        "text": {
          "uk": "Перша картка на осі — Астролябія.",
          "en": "The first card on the timeline is The astrolabe.",
          "pl": "Pierwsza karta na osi to Astrolabium."
        }
      }
    ]
  },
  {
    "id": "T0285",
    "key": "world_inv:sort_astrolabe",
    "level": 56,
    "category": "medicine_science_it",
    "mechanic": "UI_SORTER_BINS",
    "prompt": {
      "uk": "У яку скриньку покласти картку «Астролябія»?",
      "en": "Which box does the card “The astrolabe” go in?",
      "pl": "Do którego pudełka włożyć kartę „Astrolabium”?"
    },
    "item": {
      "id": "astrolabe",
      "emoji": "✨",
      "label": {
        "uk": "Астролябія",
        "en": "The astrolabe",
        "pl": "Astrolabium"
      }
    },
    "bins": [
      {
        "id": "move",
        "emoji": "🚗",
        "label": {
          "uk": "Транспорт і подорожі",
          "en": "Transport and travel",
          "pl": "Transport i podróże"
        }
      },
      {
        "id": "talk",
        "emoji": "📞",
        "label": {
          "uk": "Зв’язок і знання",
          "en": "Communication and knowledge",
          "pl": "Łączność i wiedza"
        }
      },
      {
        "id": "see",
        "emoji": "🔬",
        "label": {
          "uk": "Наука й вимірювання",
          "en": "Science and measuring",
          "pl": "Nauka i pomiary"
        }
      },
      {
        "id": "home",
        "emoji": "🏠",
        "label": {
          "uk": "Дім і енергія",
          "en": "Home and energy",
          "pl": "Dom i energia"
        }
      }
    ],
    "correctBinId": "see",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, для чого цей винахід потрібен людям.",
          "en": "Think what people use this invention for.",
          "pl": "Pomyśl, do czego ludzie używają tego wynalazku."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей прилад — мідний диск із картою зоряного неба.",
          "en": "This device is a brass disc with a map of the stars.",
          "pl": "To urządzenie to mosiężna tarcza z mapą gwiazd."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": null,
        "text": {
          "uk": "Цей винахід — у скриньці «Наука й вимірювання».",
          "en": "This invention goes in the box “Science and measuring”.",
          "pl": "Ten wynalazek trafia do pudełka „Nauka i pomiary”."
        }
      }
    ]
  }
]
```

## Рівень 57 — Консервна бляшанка
```json
[
  {
    "id": "T0286",
    "key": "world_inv:mystery_tin_can",
    "level": 57,
    "category": "ancient_mechanics",
    "mechanic": "UI_MYSTERY_CASE",
    "caseTheme": "lab",
    "prompt": {
      "uk": "Відкрий валізу винахідника: на який винахід указують ці три підказки?",
      "en": "Open the inventor’s case: which invention do these three clues point to?",
      "pl": "Otwórz walizkę wynalazcy: na jaki wynalazek wskazują te trzy poszlaki?"
    },
    "clues": [
      {
        "id": "clue_1",
        "emoji": "🥫",
        "label": {
          "uk": "Металева бляшанка",
          "en": "A metal tin",
          "pl": "Metalowa puszka"
        }
      },
      {
        "id": "clue_2",
        "emoji": "⛵",
        "label": {
          "uk": "Їжа для далеких плавань",
          "en": "Food for long voyages",
          "pl": "Jedzenie na dalekie rejsy"
        }
      },
      {
        "id": "clue_3",
        "emoji": "🫛",
        "label": {
          "uk": "Горошок, що довго зберігається",
          "en": "Peas that keep for a long time",
          "pl": "Groszek, który długo się przechowuje"
        }
      }
    ],
    "options": [
      {
        "id": "laser",
        "emoji": "🔴",
        "label": {
          "uk": "Лазер",
          "en": "The laser",
          "pl": "Laser"
        }
      },
      {
        "id": "led",
        "emoji": "🚦",
        "label": {
          "uk": "Світлодіод",
          "en": "The LED",
          "pl": "Dioda LED"
        }
      },
      {
        "id": "stethoscope",
        "emoji": "🩺",
        "label": {
          "uk": "Стетоскоп",
          "en": "The stethoscope",
          "pl": "Stetoskop"
        }
      },
      {
        "id": "matches",
        "emoji": "🔥",
        "label": {
          "uk": "Сірники",
          "en": "Matches",
          "pl": "Zapałki"
        }
      },
      {
        "id": "windmill",
        "emoji": "🌬️",
        "label": {
          "uk": "Вітряк",
          "en": "The windmill",
          "pl": "Wiatrak"
        }
      },
      {
        "id": "astrolabe",
        "emoji": "✨",
        "label": {
          "uk": "Астролябія",
          "en": "The astrolabe",
          "pl": "Astrolabium"
        }
      },
      {
        "id": "tin_can",
        "emoji": "🥫",
        "label": {
          "uk": "Консервна бляшанка",
          "en": "The tin can",
          "pl": "Puszka konserwowa"
        }
      },
      {
        "id": "movable_type",
        "emoji": "🀄",
        "label": {
          "uk": "Рухомі літери з глини",
          "en": "Movable clay type",
          "pl": "Ruchoma czcionka z gliny"
        }
      },
      {
        "id": "spinning_jenny",
        "emoji": "🧶",
        "label": {
          "uk": "Прядильна машина «Дженні»",
          "en": "The spinning jenny",
          "pl": "Przędzarka „Jenny”"
        }
      }
    ],
    "correctId": "tin_can",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:clue_1",
        "text": {
          "uk": "Цей винахід зберігає їжу місяцями.",
          "en": "This invention keeps food for months.",
          "pl": "Ten wynalazek przechowuje jedzenie miesiącami."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "pulse:clue_2,clue_3",
        "text": {
          "uk": "Її запатентували в Лондоні в 1810 році.",
          "en": "It was patented in London in 1810.",
          "pl": "Opatentowano ją w Londynie w 1810 roku."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Консервна бляшанка.",
          "en": "Four cards are left — The tin can is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Puszka konserwowa."
        }
      }
    ]
  },
  {
    "id": "T0287",
    "key": "world_inv:what_tin_can",
    "level": 57,
    "category": "ancient_mechanics",
    "mechanic": "UI_GRID_CHOICE",
    "prompt": {
      "uk": "Який винахід пов’язаний із цим: Пітер Дюранд, Лондон?",
      "en": "Which invention goes with this: Peter Durand, London?",
      "pl": "Który wynalazek wiąże się z tym: Peter Durand, Londyn?"
    },
    "options": [
      {
        "id": "stethoscope",
        "emoji": "🩺",
        "label": {
          "uk": "Стетоскоп",
          "en": "The stethoscope",
          "pl": "Stetoskop"
        }
      },
      {
        "id": "tin_can",
        "emoji": "🥫",
        "label": {
          "uk": "Консервна бляшанка",
          "en": "The tin can",
          "pl": "Puszka konserwowa"
        }
      },
      {
        "id": "spinning_jenny",
        "emoji": "🧶",
        "label": {
          "uk": "Прядильна машина «Дженні»",
          "en": "The spinning jenny",
          "pl": "Przędzarka „Jenny”"
        }
      },
      {
        "id": "movable_type",
        "emoji": "🀄",
        "label": {
          "uk": "Рухомі літери з глини",
          "en": "Movable clay type",
          "pl": "Ruchoma czcionka z gliny"
        }
      },
      {
        "id": "astrolabe",
        "emoji": "✨",
        "label": {
          "uk": "Астролябія",
          "en": "The astrolabe",
          "pl": "Astrolabium"
        }
      },
      {
        "id": "windmill",
        "emoji": "🌬️",
        "label": {
          "uk": "Вітряк",
          "en": "The windmill",
          "pl": "Wiatrak"
        }
      },
      {
        "id": "laser",
        "emoji": "🔴",
        "label": {
          "uk": "Лазер",
          "en": "The laser",
          "pl": "Laser"
        }
      },
      {
        "id": "led",
        "emoji": "🚦",
        "label": {
          "uk": "Світлодіод",
          "en": "The LED",
          "pl": "Dioda LED"
        }
      },
      {
        "id": "matches",
        "emoji": "🔥",
        "label": {
          "uk": "Сірники",
          "en": "Matches",
          "pl": "Zapałki"
        }
      }
    ],
    "correctId": "tin_can",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Цей винахід зберігає їжу місяцями.",
          "en": "This invention keeps food for months.",
          "pl": "Ten wynalazek przechowuje jedzenie miesiącami."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Її запатентували в Лондоні в 1810 році.",
          "en": "It was patented in London in 1810.",
          "pl": "Opatentowano ją w Londynie w 1810 roku."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Консервна бляшанка.",
          "en": "Four cards are left — The tin can is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Puszka konserwowa."
        }
      }
    ]
  },
  {
    "id": "T0288",
    "key": "world_inv:match_microscope_plough_tin_can",
    "level": 57,
    "category": "ancient_mechanics",
    "mechanic": "UI_DRAG_MATCH",
    "prompt": {
      "uk": "З’єднай кожен винахід із тим, хто чи де його придумав",
      "en": "Match each invention with who or where it was thought up",
      "pl": "Połącz każdy wynalazek z tym, kto lub gdzie go wymyślił"
    },
    "items": [
      {
        "id": "tin_can",
        "emoji": "🥫",
        "label": {
          "uk": "Консервна бляшанка",
          "en": "The tin can",
          "pl": "Puszka konserwowa"
        }
      },
      {
        "id": "microscope",
        "emoji": "🔬",
        "label": {
          "uk": "Мікроскоп",
          "en": "The microscope",
          "pl": "Mikroskop"
        }
      },
      {
        "id": "plough",
        "emoji": "🐂",
        "label": {
          "uk": "Плуг",
          "en": "The plough",
          "pl": "Pług"
        }
      }
    ],
    "slots": [
      {
        "id": "slot_tin_can",
        "emoji": "🥫",
        "label": {
          "uk": "Пітер Дюранд, Лондон",
          "en": "Peter Durand, London",
          "pl": "Peter Durand, Londyn"
        }
      },
      {
        "id": "slot_microscope",
        "emoji": "🔍",
        "label": {
          "uk": "майстри окулярів із Нідерландів",
          "en": "spectacle makers in the Netherlands",
          "pl": "holenderscy wytwórcy okularów"
        }
      },
      {
        "id": "slot_plough",
        "emoji": "🐂",
        "label": {
          "uk": "перші хлібороби Месопотамії",
          "en": "the first farmers of Mesopotamia",
          "pl": "pierwsi rolnicy Mezopotamii"
        }
      }
    ],
    "pairs": {
      "tin_can": "slot_tin_can",
      "microscope": "slot_microscope",
      "plough": "slot_plough"
    },
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Згадай, хто придумав кожну річ і в якій країні.",
          "en": "Think who thought up each thing and in which country.",
          "pl": "Pomyśl, kto wymyślił każdą rzecz i w jakim kraju."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей винахід зберігає їжу місяцями.",
          "en": "This invention keeps food for months.",
          "pl": "Ten wynalazek przechowuje jedzenie miesiącami."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:tin_can,slot_tin_can",
        "text": {
          "uk": "Перша пара світиться: Консервна бляшанка — Пітер Дюранд, Лондон.",
          "en": "The first pair is glowing: The tin can — Peter Durand, London.",
          "pl": "Pierwsza para świeci: Puszka konserwowa — Peter Durand, Londyn."
        }
      }
    ]
  },
  {
    "id": "T0289",
    "key": "world_inv:chrono_plough_compass_tin_can",
    "level": 57,
    "category": "ancient_mechanics",
    "mechanic": "UI_CHRONO_SEQUENCE",
    "prompt": {
      "uk": "Розстав винаходи на часовій лінії: від найдавнішого до найновішого",
      "en": "Place the inventions on the timeline from the earliest to the latest",
      "pl": "Ułóż wynalazki na osi czasu: od najdawniejszego do najnowszego"
    },
    "timelineTheme": "history_portal",
    "ends": {
      "uk": [
        "Найдавніше",
        "Найновіше"
      ],
      "en": [
        "Earliest",
        "Latest"
      ],
      "pl": [
        "Najdawniej",
        "Najnowsze"
      ]
    },
    "cards": [
      {
        "id": "plough",
        "emoji": "🐂",
        "label": {
          "uk": "Плуг",
          "en": "The plough",
          "pl": "Pług"
        }
      },
      {
        "id": "compass",
        "emoji": "🧭",
        "label": {
          "uk": "Компас",
          "en": "The compass",
          "pl": "Kompas"
        }
      },
      {
        "id": "tin_can",
        "emoji": "🥫",
        "label": {
          "uk": "Консервна бляшанка",
          "en": "The tin can",
          "pl": "Puszka konserwowa"
        }
      }
    ],
    "initial": [
      "tin_can",
      "plough",
      "compass"
    ],
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, що з’явилося найдавніше, а що — найпізніше.",
          "en": "Think which came first and which came last.",
          "pl": "Pomyśl, co pojawiło się najdawniej, a co najpóźniej."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Роки винаходу: Консервна бляшанка — 1810, Плуг — бл. 3000 р. до н. е., Компас — бл. 1100.",
          "en": "Years of invention: The tin can — 1810, The plough — c. 3000 BC, The compass — c. 1100.",
          "pl": "Lata wynalezienia: Puszka konserwowa — 1810, Pług — ok. 3000 p.n.e., Kompas — ok. 1100."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:slot_1,plough",
        "text": {
          "uk": "Перша картка на осі — Плуг.",
          "en": "The first card on the timeline is The plough.",
          "pl": "Pierwsza karta na osi to Pług."
        }
      }
    ]
  },
  {
    "id": "T0290",
    "key": "world_inv:sort_tin_can",
    "level": 57,
    "category": "ancient_mechanics",
    "mechanic": "UI_SORTER_BINS",
    "prompt": {
      "uk": "У яку скриньку покласти картку «Консервна бляшанка»?",
      "en": "Which box does the card “The tin can” go in?",
      "pl": "Do którego pudełka włożyć kartę „Puszka konserwowa”?"
    },
    "item": {
      "id": "tin_can",
      "emoji": "🥫",
      "label": {
        "uk": "Консервна бляшанка",
        "en": "The tin can",
        "pl": "Puszka konserwowa"
      }
    },
    "bins": [
      {
        "id": "move",
        "emoji": "🚗",
        "label": {
          "uk": "Транспорт і подорожі",
          "en": "Transport and travel",
          "pl": "Transport i podróże"
        }
      },
      {
        "id": "talk",
        "emoji": "📞",
        "label": {
          "uk": "Зв’язок і знання",
          "en": "Communication and knowledge",
          "pl": "Łączność i wiedza"
        }
      },
      {
        "id": "see",
        "emoji": "🔬",
        "label": {
          "uk": "Наука й вимірювання",
          "en": "Science and measuring",
          "pl": "Nauka i pomiary"
        }
      },
      {
        "id": "home",
        "emoji": "🏠",
        "label": {
          "uk": "Дім і енергія",
          "en": "Home and energy",
          "pl": "Dom i energia"
        }
      }
    ],
    "correctBinId": "home",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, для чого цей винахід потрібен людям.",
          "en": "Think what people use this invention for.",
          "pl": "Pomyśl, do czego ludzie używają tego wynalazku."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей винахід зберігає їжу місяцями.",
          "en": "This invention keeps food for months.",
          "pl": "Ten wynalazek przechowuje jedzenie miesiącami."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": null,
        "text": {
          "uk": "Цей винахід — у скриньці «Дім і енергія».",
          "en": "This invention goes in the box “Home and energy”.",
          "pl": "Ten wynalazek trafia do pudełka „Dom i energia”."
        }
      }
    ]
  }
]
```

## Рівень 58 — Мікрохвильова піч
```json
[
  {
    "id": "T0291",
    "key": "world_inv:mystery_microwave",
    "level": 58,
    "category": "ancient_mechanics",
    "mechanic": "UI_MYSTERY_CASE",
    "caseTheme": "lab",
    "prompt": {
      "uk": "Відкрий валізу винахідника: на який винахід указують ці три підказки?",
      "en": "Open the inventor’s case: which invention do these three clues point to?",
      "pl": "Otwórz walizkę wynalazcy: na jaki wynalazek wskazują te trzy poszlaki?"
    },
    "clues": [
      {
        "id": "clue_1",
        "emoji": "🍫",
        "label": {
          "uk": "Шоколадка, що розтанула в кишені",
          "en": "A chocolate bar that melted in a pocket",
          "pl": "Czekolada, która roztopiła się w kieszeni"
        }
      },
      {
        "id": "clue_2",
        "emoji": "🍿",
        "label": {
          "uk": "Попкорн",
          "en": "Popcorn",
          "pl": "Popcorn"
        }
      },
      {
        "id": "clue_3",
        "emoji": "〰️",
        "label": {
          "uk": "Невидимі хвилі",
          "en": "Invisible waves",
          "pl": "Niewidzialne fale"
        }
      }
    ],
    "options": [
      {
        "id": "astrolabe",
        "emoji": "✨",
        "label": {
          "uk": "Астролябія",
          "en": "The astrolabe",
          "pl": "Astrolabium"
        }
      },
      {
        "id": "spinning_jenny",
        "emoji": "🧶",
        "label": {
          "uk": "Прядильна машина «Дженні»",
          "en": "The spinning jenny",
          "pl": "Przędzarka „Jenny”"
        }
      },
      {
        "id": "microwave",
        "emoji": "🍫",
        "label": {
          "uk": "Мікрохвильова піч",
          "en": "The microwave oven",
          "pl": "Kuchenka mikrofalowa"
        }
      },
      {
        "id": "windmill",
        "emoji": "🌬️",
        "label": {
          "uk": "Вітряк",
          "en": "The windmill",
          "pl": "Wiatrak"
        }
      },
      {
        "id": "stethoscope",
        "emoji": "🩺",
        "label": {
          "uk": "Стетоскоп",
          "en": "The stethoscope",
          "pl": "Stetoskop"
        }
      },
      {
        "id": "laser",
        "emoji": "🔴",
        "label": {
          "uk": "Лазер",
          "en": "The laser",
          "pl": "Laser"
        }
      },
      {
        "id": "tin_can",
        "emoji": "🥫",
        "label": {
          "uk": "Консервна бляшанка",
          "en": "The tin can",
          "pl": "Puszka konserwowa"
        }
      },
      {
        "id": "led",
        "emoji": "🚦",
        "label": {
          "uk": "Світлодіод",
          "en": "The LED",
          "pl": "Dioda LED"
        }
      },
      {
        "id": "matches",
        "emoji": "🔥",
        "label": {
          "uk": "Сірники",
          "en": "Matches",
          "pl": "Zapałki"
        }
      }
    ],
    "correctId": "microwave",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:clue_1",
        "text": {
          "uk": "Цей винахід швидко гріє їжу невидимими хвилями.",
          "en": "This invention quickly heats food with invisible waves.",
          "pl": "Ten wynalazek szybko podgrzewa jedzenie niewidzialnymi falami."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "pulse:clue_2,clue_3",
        "text": {
          "uk": "Спенсер помітив, що шоколадка в його кишені розтанула біля приладу.",
          "en": "Spencer noticed that the chocolate bar in his pocket melted near a machine.",
          "pl": "Spencer zauważył, że czekolada w jego kieszeni roztopiła się przy urządzeniu."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Мікрохвильова піч.",
          "en": "Four cards are left — The microwave oven is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Kuchenka mikrofalowa."
        }
      }
    ]
  },
  {
    "id": "T0292",
    "key": "world_inv:what_microwave",
    "level": 58,
    "category": "ancient_mechanics",
    "mechanic": "UI_GRID_CHOICE",
    "prompt": {
      "uk": "Який винахід пов’язаний із цим: Персі Спенсер?",
      "en": "Which invention goes with this: Percy Spencer?",
      "pl": "Który wynalazek wiąże się z tym: Percy Spencer?"
    },
    "options": [
      {
        "id": "tin_can",
        "emoji": "🥫",
        "label": {
          "uk": "Консервна бляшанка",
          "en": "The tin can",
          "pl": "Puszka konserwowa"
        }
      },
      {
        "id": "astrolabe",
        "emoji": "✨",
        "label": {
          "uk": "Астролябія",
          "en": "The astrolabe",
          "pl": "Astrolabium"
        }
      },
      {
        "id": "windmill",
        "emoji": "🌬️",
        "label": {
          "uk": "Вітряк",
          "en": "The windmill",
          "pl": "Wiatrak"
        }
      },
      {
        "id": "laser",
        "emoji": "🔴",
        "label": {
          "uk": "Лазер",
          "en": "The laser",
          "pl": "Laser"
        }
      },
      {
        "id": "stethoscope",
        "emoji": "🩺",
        "label": {
          "uk": "Стетоскоп",
          "en": "The stethoscope",
          "pl": "Stetoskop"
        }
      },
      {
        "id": "led",
        "emoji": "🚦",
        "label": {
          "uk": "Світлодіод",
          "en": "The LED",
          "pl": "Dioda LED"
        }
      },
      {
        "id": "spinning_jenny",
        "emoji": "🧶",
        "label": {
          "uk": "Прядильна машина «Дженні»",
          "en": "The spinning jenny",
          "pl": "Przędzarka „Jenny”"
        }
      },
      {
        "id": "microwave",
        "emoji": "🍫",
        "label": {
          "uk": "Мікрохвильова піч",
          "en": "The microwave oven",
          "pl": "Kuchenka mikrofalowa"
        }
      },
      {
        "id": "matches",
        "emoji": "🔥",
        "label": {
          "uk": "Сірники",
          "en": "Matches",
          "pl": "Zapałki"
        }
      }
    ],
    "correctId": "microwave",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Цей винахід швидко гріє їжу невидимими хвилями.",
          "en": "This invention quickly heats food with invisible waves.",
          "pl": "Ten wynalazek szybko podgrzewa jedzenie niewidzialnymi falami."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Спенсер помітив, що шоколадка в його кишені розтанула біля приладу.",
          "en": "Spencer noticed that the chocolate bar in his pocket melted near a machine.",
          "pl": "Spencer zauważył, że czekolada w jego kieszeni roztopiła się przy urządzeniu."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Мікрохвильова піч.",
          "en": "Four cards are left — The microwave oven is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Kuchenka mikrofalowa."
        }
      }
    ]
  },
  {
    "id": "T0293",
    "key": "world_inv:match_microwave_satellite_thermometer",
    "level": 58,
    "category": "ancient_mechanics",
    "mechanic": "UI_DRAG_MATCH",
    "prompt": {
      "uk": "З’єднай кожен винахід із тим, хто чи де його придумав",
      "en": "Match each invention with who or where it was thought up",
      "pl": "Połącz każdy wynalazek z tym, kto lub gdzie go wymyślił"
    },
    "items": [
      {
        "id": "microwave",
        "emoji": "🍫",
        "label": {
          "uk": "Мікрохвильова піч",
          "en": "The microwave oven",
          "pl": "Kuchenka mikrofalowa"
        }
      },
      {
        "id": "satellite",
        "emoji": "🛰️",
        "label": {
          "uk": "Штучний супутник Землі",
          "en": "The artificial satellite",
          "pl": "Sztuczny satelita Ziemi"
        }
      },
      {
        "id": "thermometer",
        "emoji": "🌡️",
        "label": {
          "uk": "Ртутний термометр",
          "en": "The mercury thermometer",
          "pl": "Termometr rtęciowy"
        }
      }
    ],
    "slots": [
      {
        "id": "slot_microwave",
        "emoji": "🍫",
        "label": {
          "uk": "Персі Спенсер",
          "en": "Percy Spencer",
          "pl": "Percy Spencer"
        }
      },
      {
        "id": "slot_thermometer",
        "emoji": "🌡️",
        "label": {
          "uk": "Даніель Фаренгейт",
          "en": "Daniel Fahrenheit",
          "pl": "Daniel Fahrenheit"
        }
      },
      {
        "id": "slot_satellite",
        "emoji": "⚪",
        "label": {
          "uk": "супутник «Спутник-1»",
          "en": "the satellite Sputnik 1",
          "pl": "satelita Sputnik 1"
        }
      }
    ],
    "pairs": {
      "microwave": "slot_microwave",
      "satellite": "slot_satellite",
      "thermometer": "slot_thermometer"
    },
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Згадай, хто придумав кожну річ і в якій країні.",
          "en": "Think who thought up each thing and in which country.",
          "pl": "Pomyśl, kto wymyślił każdą rzecz i w jakim kraju."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей винахід швидко гріє їжу невидимими хвилями.",
          "en": "This invention quickly heats food with invisible waves.",
          "pl": "Ten wynalazek szybko podgrzewa jedzenie niewidzialnymi falami."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:microwave,slot_microwave",
        "text": {
          "uk": "Перша пара світиться: Мікрохвильова піч — Персі Спенсер.",
          "en": "The first pair is glowing: The microwave oven — Percy Spencer.",
          "pl": "Pierwsza para świeci: Kuchenka mikrofalowa — Percy Spencer."
        }
      }
    ]
  },
  {
    "id": "T0294",
    "key": "world_inv:chrono_paper_movable_type_microwave",
    "level": 58,
    "category": "ancient_mechanics",
    "mechanic": "UI_CHRONO_SEQUENCE",
    "prompt": {
      "uk": "Розстав винаходи на часовій лінії: від найдавнішого до найновішого",
      "en": "Place the inventions on the timeline from the earliest to the latest",
      "pl": "Ułóż wynalazki na osi czasu: od najdawniejszego do najnowszego"
    },
    "timelineTheme": "history_portal",
    "ends": {
      "uk": [
        "Найдавніше",
        "Найновіше"
      ],
      "en": [
        "Earliest",
        "Latest"
      ],
      "pl": [
        "Najdawniej",
        "Najnowsze"
      ]
    },
    "cards": [
      {
        "id": "paper",
        "emoji": "📜",
        "label": {
          "uk": "Папір",
          "en": "Paper",
          "pl": "Papier"
        }
      },
      {
        "id": "movable_type",
        "emoji": "🀄",
        "label": {
          "uk": "Рухомі літери з глини",
          "en": "Movable clay type",
          "pl": "Ruchoma czcionka z gliny"
        }
      },
      {
        "id": "microwave",
        "emoji": "🍫",
        "label": {
          "uk": "Мікрохвильова піч",
          "en": "The microwave oven",
          "pl": "Kuchenka mikrofalowa"
        }
      }
    ],
    "initial": [
      "movable_type",
      "microwave",
      "paper"
    ],
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, що з’явилося найдавніше, а що — найпізніше.",
          "en": "Think which came first and which came last.",
          "pl": "Pomyśl, co pojawiło się najdawniej, a co najpóźniej."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Роки винаходу: Рухомі літери з глини — бл. 1040, Мікрохвильова піч — 1945, Папір — бл. 105.",
          "en": "Years of invention: Movable clay type — c. 1040, The microwave oven — 1945, Paper — c. 105.",
          "pl": "Lata wynalezienia: Ruchoma czcionka z gliny — ok. 1040, Kuchenka mikrofalowa — 1945, Papier — ok. 105."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:slot_1,paper",
        "text": {
          "uk": "Перша картка на осі — Папір.",
          "en": "The first card on the timeline is Paper.",
          "pl": "Pierwsza karta na osi to Papier."
        }
      }
    ]
  },
  {
    "id": "T0295",
    "key": "world_inv:sort_microwave",
    "level": 58,
    "category": "ancient_mechanics",
    "mechanic": "UI_SORTER_BINS",
    "prompt": {
      "uk": "У яку скриньку покласти картку «Мікрохвильова піч»?",
      "en": "Which box does the card “The microwave oven” go in?",
      "pl": "Do którego pudełka włożyć kartę „Kuchenka mikrofalowa”?"
    },
    "item": {
      "id": "microwave",
      "emoji": "🍫",
      "label": {
        "uk": "Мікрохвильова піч",
        "en": "The microwave oven",
        "pl": "Kuchenka mikrofalowa"
      }
    },
    "bins": [
      {
        "id": "move",
        "emoji": "🚗",
        "label": {
          "uk": "Транспорт і подорожі",
          "en": "Transport and travel",
          "pl": "Transport i podróże"
        }
      },
      {
        "id": "talk",
        "emoji": "📞",
        "label": {
          "uk": "Зв’язок і знання",
          "en": "Communication and knowledge",
          "pl": "Łączność i wiedza"
        }
      },
      {
        "id": "see",
        "emoji": "🔬",
        "label": {
          "uk": "Наука й вимірювання",
          "en": "Science and measuring",
          "pl": "Nauka i pomiary"
        }
      },
      {
        "id": "home",
        "emoji": "🏠",
        "label": {
          "uk": "Дім і енергія",
          "en": "Home and energy",
          "pl": "Dom i energia"
        }
      }
    ],
    "correctBinId": "home",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, для чого цей винахід потрібен людям.",
          "en": "Think what people use this invention for.",
          "pl": "Pomyśl, do czego ludzie używają tego wynalazku."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей винахід швидко гріє їжу невидимими хвилями.",
          "en": "This invention quickly heats food with invisible waves.",
          "pl": "Ten wynalazek szybko podgrzewa jedzenie niewidzialnymi falami."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": null,
        "text": {
          "uk": "Цей винахід — у скриньці «Дім і енергія».",
          "en": "This invention goes in the box “Home and energy”.",
          "pl": "Ten wynalazek trafia do pudełka „Dom i energia”."
        }
      }
    ]
  }
]
```

## Рівень 59 — Літій-іонний акумулятор
```json
[
  {
    "id": "T0296",
    "key": "world_inv:mystery_li_ion",
    "level": 59,
    "category": "ancient_mechanics",
    "mechanic": "UI_MYSTERY_CASE",
    "caseTheme": "lab",
    "prompt": {
      "uk": "Відкрий валізу винахідника: на який винахід указують ці три підказки?",
      "en": "Open the inventor’s case: which invention do these three clues point to?",
      "pl": "Otwórz walizkę wynalazcy: na jaki wynalazek wskazują te trzy poszlaki?"
    },
    "clues": [
      {
        "id": "clue_1",
        "emoji": "📱",
        "label": {
          "uk": "Телефон, що заряджається",
          "en": "A phone being charged",
          "pl": "Ładowany telefon"
        }
      },
      {
        "id": "clue_2",
        "emoji": "🔌",
        "label": {
          "uk": "Зарядний кабель",
          "en": "A charging cable",
          "pl": "Kabel do ładowania"
        }
      },
      {
        "id": "clue_3",
        "emoji": "🏅",
        "label": {
          "uk": "Нобелівська премія 2019 року",
          "en": "The Nobel Prize of 2019",
          "pl": "Nagroda Nobla z 2019 roku"
        }
      }
    ],
    "options": [
      {
        "id": "windmill",
        "emoji": "🌬️",
        "label": {
          "uk": "Вітряк",
          "en": "The windmill",
          "pl": "Wiatrak"
        }
      },
      {
        "id": "tin_can",
        "emoji": "🥫",
        "label": {
          "uk": "Консервна бляшанка",
          "en": "The tin can",
          "pl": "Puszka konserwowa"
        }
      },
      {
        "id": "stethoscope",
        "emoji": "🩺",
        "label": {
          "uk": "Стетоскоп",
          "en": "The stethoscope",
          "pl": "Stetoskop"
        }
      },
      {
        "id": "led",
        "emoji": "🚦",
        "label": {
          "uk": "Світлодіод",
          "en": "The LED",
          "pl": "Dioda LED"
        }
      },
      {
        "id": "matches",
        "emoji": "🔥",
        "label": {
          "uk": "Сірники",
          "en": "Matches",
          "pl": "Zapałki"
        }
      },
      {
        "id": "li_ion",
        "emoji": "📲",
        "label": {
          "uk": "Літій-іонний акумулятор",
          "en": "The lithium-ion battery",
          "pl": "Akumulator litowo-jonowy"
        }
      },
      {
        "id": "spinning_jenny",
        "emoji": "🧶",
        "label": {
          "uk": "Прядильна машина «Дженні»",
          "en": "The spinning jenny",
          "pl": "Przędzarka „Jenny”"
        }
      },
      {
        "id": "astrolabe",
        "emoji": "✨",
        "label": {
          "uk": "Астролябія",
          "en": "The astrolabe",
          "pl": "Astrolabium"
        }
      },
      {
        "id": "microwave",
        "emoji": "🍫",
        "label": {
          "uk": "Мікрохвильова піч",
          "en": "The microwave oven",
          "pl": "Kuchenka mikrofalowa"
        }
      }
    ],
    "correctId": "li_ion",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:clue_1",
        "text": {
          "uk": "Цей акумулятор живить телефони й планшети.",
          "en": "This battery powers phones and tablets.",
          "pl": "Ten akumulator zasila telefony i tablety."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "pulse:clue_2,clue_3",
        "text": {
          "uk": "Його винахідники отримали Нобелівську премію в 2019 році.",
          "en": "Its inventors won the Nobel Prize in 2019.",
          "pl": "Jego wynalazcy otrzymali Nagrodę Nobla w 2019 roku."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Літій-іонний акумулятор.",
          "en": "Four cards are left — The lithium-ion battery is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Akumulator litowo-jonowy."
        }
      }
    ]
  },
  {
    "id": "T0297",
    "key": "world_inv:what_li_ion",
    "level": 59,
    "category": "ancient_mechanics",
    "mechanic": "UI_GRID_CHOICE",
    "prompt": {
      "uk": "Який винахід пов’язаний із цим: Ґуденаф, Віттінгем і Йошино?",
      "en": "Which invention goes with this: Goodenough, Whittingham and Yoshino?",
      "pl": "Który wynalazek wiąże się z tym: Goodenough, Whittingham i Yoshino?"
    },
    "options": [
      {
        "id": "microwave",
        "emoji": "🍫",
        "label": {
          "uk": "Мікрохвильова піч",
          "en": "The microwave oven",
          "pl": "Kuchenka mikrofalowa"
        }
      },
      {
        "id": "windmill",
        "emoji": "🌬️",
        "label": {
          "uk": "Вітряк",
          "en": "The windmill",
          "pl": "Wiatrak"
        }
      },
      {
        "id": "matches",
        "emoji": "🔥",
        "label": {
          "uk": "Сірники",
          "en": "Matches",
          "pl": "Zapałki"
        }
      },
      {
        "id": "spinning_jenny",
        "emoji": "🧶",
        "label": {
          "uk": "Прядильна машина «Дженні»",
          "en": "The spinning jenny",
          "pl": "Przędzarka „Jenny”"
        }
      },
      {
        "id": "astrolabe",
        "emoji": "✨",
        "label": {
          "uk": "Астролябія",
          "en": "The astrolabe",
          "pl": "Astrolabium"
        }
      },
      {
        "id": "tin_can",
        "emoji": "🥫",
        "label": {
          "uk": "Консервна бляшанка",
          "en": "The tin can",
          "pl": "Puszka konserwowa"
        }
      },
      {
        "id": "li_ion",
        "emoji": "📲",
        "label": {
          "uk": "Літій-іонний акумулятор",
          "en": "The lithium-ion battery",
          "pl": "Akumulator litowo-jonowy"
        }
      },
      {
        "id": "led",
        "emoji": "🚦",
        "label": {
          "uk": "Світлодіод",
          "en": "The LED",
          "pl": "Dioda LED"
        }
      },
      {
        "id": "stethoscope",
        "emoji": "🩺",
        "label": {
          "uk": "Стетоскоп",
          "en": "The stethoscope",
          "pl": "Stetoskop"
        }
      }
    ],
    "correctId": "li_ion",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Цей акумулятор живить телефони й планшети.",
          "en": "This battery powers phones and tablets.",
          "pl": "Ten akumulator zasila telefony i tablety."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Його винахідники отримали Нобелівську премію в 2019 році.",
          "en": "Its inventors won the Nobel Prize in 2019.",
          "pl": "Jego wynalazcy otrzymali Nagrodę Nobla w 2019 roku."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Літій-іонний акумулятор.",
          "en": "Four cards are left — The lithium-ion battery is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Akumulator litowo-jonowy."
        }
      }
    ]
  },
  {
    "id": "T0298",
    "key": "world_inv:match_glasses_li_ion_printing_press",
    "level": 59,
    "category": "ancient_mechanics",
    "mechanic": "UI_DRAG_MATCH",
    "prompt": {
      "uk": "З’єднай кожен винахід із тим, хто чи де його придумав",
      "en": "Match each invention with who or where it was thought up",
      "pl": "Połącz każdy wynalazek z tym, kto lub gdzie go wymyślił"
    },
    "items": [
      {
        "id": "li_ion",
        "emoji": "📲",
        "label": {
          "uk": "Літій-іонний акумулятор",
          "en": "The lithium-ion battery",
          "pl": "Akumulator litowo-jonowy"
        }
      },
      {
        "id": "glasses",
        "emoji": "👓",
        "label": {
          "uk": "Окуляри",
          "en": "Eyeglasses",
          "pl": "Okulary"
        }
      },
      {
        "id": "printing_press",
        "emoji": "📖",
        "label": {
          "uk": "Друкарський верстат",
          "en": "The printing press",
          "pl": "Prasa drukarska"
        }
      }
    ],
    "slots": [
      {
        "id": "slot_li_ion",
        "emoji": "📱",
        "label": {
          "uk": "Ґуденаф, Віттінгем і Йошино",
          "en": "Goodenough, Whittingham and Yoshino",
          "pl": "Goodenough, Whittingham i Yoshino"
        }
      },
      {
        "id": "slot_printing_press",
        "emoji": "🔤",
        "label": {
          "uk": "Йоганн Гутенберг",
          "en": "Johannes Gutenberg",
          "pl": "Jan Gutenberg"
        }
      },
      {
        "id": "slot_glasses",
        "emoji": "🔍",
        "label": {
          "uk": "майстри Італії",
          "en": "craftsmen of Italy",
          "pl": "rzemieślnicy z Włoch"
        }
      }
    ],
    "pairs": {
      "li_ion": "slot_li_ion",
      "glasses": "slot_glasses",
      "printing_press": "slot_printing_press"
    },
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Згадай, хто придумав кожну річ і в якій країні.",
          "en": "Think who thought up each thing and in which country.",
          "pl": "Pomyśl, kto wymyślił każdą rzecz i w jakim kraju."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей акумулятор живить телефони й планшети.",
          "en": "This battery powers phones and tablets.",
          "pl": "Ten akumulator zasila telefony i tablety."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:li_ion,slot_li_ion",
        "text": {
          "uk": "Перша пара світиться: Літій-іонний акумулятор — Ґуденаф, Віттінгем і Йошино.",
          "en": "The first pair is glowing: The lithium-ion battery — Goodenough, Whittingham and Yoshino.",
          "pl": "Pierwsza para świeci: Akumulator litowo-jonowy — Goodenough, Whittingham i Yoshino."
        }
      }
    ]
  },
  {
    "id": "T0299",
    "key": "world_inv:chrono_compass_sewing_li_ion",
    "level": 59,
    "category": "ancient_mechanics",
    "mechanic": "UI_CHRONO_SEQUENCE",
    "prompt": {
      "uk": "Розстав винаходи на часовій лінії: від найдавнішого до найновішого",
      "en": "Place the inventions on the timeline from the earliest to the latest",
      "pl": "Ułóż wynalazki na osi czasu: od najdawniejszego do najnowszego"
    },
    "timelineTheme": "history_portal",
    "ends": {
      "uk": [
        "Найдавніше",
        "Найновіше"
      ],
      "en": [
        "Earliest",
        "Latest"
      ],
      "pl": [
        "Najdawniej",
        "Najnowsze"
      ]
    },
    "cards": [
      {
        "id": "compass",
        "emoji": "🧭",
        "label": {
          "uk": "Компас",
          "en": "The compass",
          "pl": "Kompas"
        }
      },
      {
        "id": "sewing",
        "emoji": "🧵",
        "label": {
          "uk": "Швейна машинка",
          "en": "The sewing machine",
          "pl": "Maszyna do szycia"
        }
      },
      {
        "id": "li_ion",
        "emoji": "📲",
        "label": {
          "uk": "Літій-іонний акумулятор",
          "en": "The lithium-ion battery",
          "pl": "Akumulator litowo-jonowy"
        }
      }
    ],
    "initial": [
      "sewing",
      "compass",
      "li_ion"
    ],
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, що з’явилося найдавніше, а що — найпізніше.",
          "en": "Think which came first and which came last.",
          "pl": "Pomyśl, co pojawiło się najdawniej, a co najpóźniej."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Роки винаходу: Швейна машинка — 1846, Компас — бл. 1100, Літій-іонний акумулятор — 1991.",
          "en": "Years of invention: The sewing machine — 1846, The compass — c. 1100, The lithium-ion battery — 1991.",
          "pl": "Lata wynalezienia: Maszyna do szycia — 1846, Kompas — ok. 1100, Akumulator litowo-jonowy — 1991."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:slot_1,compass",
        "text": {
          "uk": "Перша картка на осі — Компас.",
          "en": "The first card on the timeline is The compass.",
          "pl": "Pierwsza karta na osi to Kompas."
        }
      }
    ]
  },
  {
    "id": "T0300",
    "key": "world_inv:sort_li_ion",
    "level": 59,
    "category": "ancient_mechanics",
    "mechanic": "UI_SORTER_BINS",
    "prompt": {
      "uk": "У яку скриньку покласти картку «Літій-іонний акумулятор»?",
      "en": "Which box does the card “The lithium-ion battery” go in?",
      "pl": "Do którego pudełka włożyć kartę „Akumulator litowo-jonowy”?"
    },
    "item": {
      "id": "li_ion",
      "emoji": "📲",
      "label": {
        "uk": "Літій-іонний акумулятор",
        "en": "The lithium-ion battery",
        "pl": "Akumulator litowo-jonowy"
      }
    },
    "bins": [
      {
        "id": "move",
        "emoji": "🚗",
        "label": {
          "uk": "Транспорт і подорожі",
          "en": "Transport and travel",
          "pl": "Transport i podróże"
        }
      },
      {
        "id": "talk",
        "emoji": "📞",
        "label": {
          "uk": "Зв’язок і знання",
          "en": "Communication and knowledge",
          "pl": "Łączność i wiedza"
        }
      },
      {
        "id": "see",
        "emoji": "🔬",
        "label": {
          "uk": "Наука й вимірювання",
          "en": "Science and measuring",
          "pl": "Nauka i pomiary"
        }
      },
      {
        "id": "home",
        "emoji": "🏠",
        "label": {
          "uk": "Дім і енергія",
          "en": "Home and energy",
          "pl": "Dom i energia"
        }
      }
    ],
    "correctBinId": "home",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, для чого цей винахід потрібен людям.",
          "en": "Think what people use this invention for.",
          "pl": "Pomyśl, do czego ludzie używają tego wynalazku."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей акумулятор живить телефони й планшети.",
          "en": "This battery powers phones and tablets.",
          "pl": "Ten akumulator zasila telefony i tablety."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": null,
        "text": {
          "uk": "Цей винахід — у скриньці «Дім і енергія».",
          "en": "This invention goes in the box “Home and energy”.",
          "pl": "Ten wynalazek trafia do pudełka „Dom i energia”."
        }
      }
    ]
  }
]
```

## Рівень 60 — Вітрова електростанція
```json
[
  {
    "id": "T0301",
    "key": "world_inv:mystery_wind_turbine",
    "level": 60,
    "category": "ancient_mechanics",
    "mechanic": "UI_MYSTERY_CASE",
    "caseTheme": "lab",
    "prompt": {
      "uk": "Відкрий валізу винахідника: на який винахід указують ці три підказки?",
      "en": "Open the inventor’s case: which invention do these three clues point to?",
      "pl": "Otwórz walizkę wynalazcy: na jaki wynalazek wskazują te trzy poszlaki?"
    },
    "clues": [
      {
        "id": "clue_1",
        "emoji": "🍃",
        "label": {
          "uk": "Вітер",
          "en": "The wind",
          "pl": "Wiatr"
        }
      },
      {
        "id": "clue_2",
        "emoji": "💡",
        "label": {
          "uk": "Світло в хатині",
          "en": "Light in a cottage",
          "pl": "Światło w chatce"
        }
      },
      {
        "id": "clue_3",
        "emoji": "🗼",
        "label": {
          "uk": "Висока щогла з лопатями",
          "en": "A tall mast with blades",
          "pl": "Wysoki maszt z łopatami"
        }
      }
    ],
    "options": [
      {
        "id": "windmill",
        "emoji": "🌬️",
        "label": {
          "uk": "Вітряк",
          "en": "The windmill",
          "pl": "Wiatrak"
        }
      },
      {
        "id": "microwave",
        "emoji": "🍫",
        "label": {
          "uk": "Мікрохвильова піч",
          "en": "The microwave oven",
          "pl": "Kuchenka mikrofalowa"
        }
      },
      {
        "id": "astrolabe",
        "emoji": "✨",
        "label": {
          "uk": "Астролябія",
          "en": "The astrolabe",
          "pl": "Astrolabium"
        }
      },
      {
        "id": "stethoscope",
        "emoji": "🩺",
        "label": {
          "uk": "Стетоскоп",
          "en": "The stethoscope",
          "pl": "Stetoskop"
        }
      },
      {
        "id": "spinning_jenny",
        "emoji": "🧶",
        "label": {
          "uk": "Прядильна машина «Дженні»",
          "en": "The spinning jenny",
          "pl": "Przędzarka „Jenny”"
        }
      },
      {
        "id": "led",
        "emoji": "🚦",
        "label": {
          "uk": "Світлодіод",
          "en": "The LED",
          "pl": "Dioda LED"
        }
      },
      {
        "id": "wind_turbine",
        "emoji": "🍃",
        "label": {
          "uk": "Вітрова електростанція",
          "en": "The wind turbine",
          "pl": "Turbina wiatrowa"
        }
      },
      {
        "id": "li_ion",
        "emoji": "📲",
        "label": {
          "uk": "Літій-іонний акумулятор",
          "en": "The lithium-ion battery",
          "pl": "Akumulator litowo-jonowy"
        }
      },
      {
        "id": "tin_can",
        "emoji": "🥫",
        "label": {
          "uk": "Консервна бляшанка",
          "en": "The tin can",
          "pl": "Puszka konserwowa"
        }
      }
    ],
    "correctId": "wind_turbine",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:clue_1",
        "text": {
          "uk": "Цей винахід робить електрику з вітру.",
          "en": "This invention makes electricity from the wind.",
          "pl": "Ten wynalazek wytwarza prąd z wiatru."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "pulse:clue_2,clue_3",
        "text": {
          "uk": "У 1887 році шотландець Блайт освітив нею свою хатину.",
          "en": "In 1887 the Scot Blyth used it to light his cottage.",
          "pl": "W 1887 roku Szkot Blyth oświetlił nią swoją chatkę."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Вітрова електростанція.",
          "en": "Four cards are left — The wind turbine is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Turbina wiatrowa."
        }
      }
    ]
  },
  {
    "id": "T0302",
    "key": "world_inv:what_wind_turbine",
    "level": 60,
    "category": "ancient_mechanics",
    "mechanic": "UI_GRID_CHOICE",
    "prompt": {
      "uk": "Який винахід пов’язаний із цим: Джеймс Блайт, Шотландія?",
      "en": "Which invention goes with this: James Blyth, Scotland?",
      "pl": "Który wynalazek wiąże się z tym: James Blyth, Szkocja?"
    },
    "options": [
      {
        "id": "windmill",
        "emoji": "🌬️",
        "label": {
          "uk": "Вітряк",
          "en": "The windmill",
          "pl": "Wiatrak"
        }
      },
      {
        "id": "li_ion",
        "emoji": "📲",
        "label": {
          "uk": "Літій-іонний акумулятор",
          "en": "The lithium-ion battery",
          "pl": "Akumulator litowo-jonowy"
        }
      },
      {
        "id": "led",
        "emoji": "🚦",
        "label": {
          "uk": "Світлодіод",
          "en": "The LED",
          "pl": "Dioda LED"
        }
      },
      {
        "id": "stethoscope",
        "emoji": "🩺",
        "label": {
          "uk": "Стетоскоп",
          "en": "The stethoscope",
          "pl": "Stetoskop"
        }
      },
      {
        "id": "astrolabe",
        "emoji": "✨",
        "label": {
          "uk": "Астролябія",
          "en": "The astrolabe",
          "pl": "Astrolabium"
        }
      },
      {
        "id": "microwave",
        "emoji": "🍫",
        "label": {
          "uk": "Мікрохвильова піч",
          "en": "The microwave oven",
          "pl": "Kuchenka mikrofalowa"
        }
      },
      {
        "id": "spinning_jenny",
        "emoji": "🧶",
        "label": {
          "uk": "Прядильна машина «Дженні»",
          "en": "The spinning jenny",
          "pl": "Przędzarka „Jenny”"
        }
      },
      {
        "id": "wind_turbine",
        "emoji": "🍃",
        "label": {
          "uk": "Вітрова електростанція",
          "en": "The wind turbine",
          "pl": "Turbina wiatrowa"
        }
      },
      {
        "id": "tin_can",
        "emoji": "🥫",
        "label": {
          "uk": "Консервна бляшанка",
          "en": "The tin can",
          "pl": "Puszka konserwowa"
        }
      }
    ],
    "correctId": "wind_turbine",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Цей винахід робить електрику з вітру.",
          "en": "This invention makes electricity from the wind.",
          "pl": "Ten wynalazek wytwarza prąd z wiatru."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "У 1887 році шотландець Блайт освітив нею свою хатину.",
          "en": "In 1887 the Scot Blyth used it to light his cottage.",
          "pl": "W 1887 roku Szkot Blyth oświetlił nią swoją chatkę."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Вітрова електростанція.",
          "en": "Four cards are left — The wind turbine is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Turbina wiatrowa."
        }
      }
    ]
  },
  {
    "id": "T0303",
    "key": "world_inv:match_led_wheel_wind_turbine",
    "level": 60,
    "category": "ancient_mechanics",
    "mechanic": "UI_DRAG_MATCH",
    "prompt": {
      "uk": "З’єднай кожен винахід із тим, хто чи де його придумав",
      "en": "Match each invention with who or where it was thought up",
      "pl": "Połącz każdy wynalazek z tym, kto lub gdzie go wymyślił"
    },
    "items": [
      {
        "id": "wind_turbine",
        "emoji": "🍃",
        "label": {
          "uk": "Вітрова електростанція",
          "en": "The wind turbine",
          "pl": "Turbina wiatrowa"
        }
      },
      {
        "id": "wheel",
        "emoji": "🛞",
        "label": {
          "uk": "Колесо",
          "en": "The wheel",
          "pl": "Koło"
        }
      },
      {
        "id": "led",
        "emoji": "🚦",
        "label": {
          "uk": "Світлодіод",
          "en": "The LED",
          "pl": "Dioda LED"
        }
      }
    ],
    "slots": [
      {
        "id": "slot_led",
        "emoji": "🔴",
        "label": {
          "uk": "Нік Голоньяк",
          "en": "Nick Holonyak",
          "pl": "Nick Holonyak"
        }
      },
      {
        "id": "slot_wind_turbine",
        "emoji": "🍃",
        "label": {
          "uk": "Джеймс Блайт, Шотландія",
          "en": "James Blyth, Scotland",
          "pl": "James Blyth, Szkocja"
        }
      },
      {
        "id": "slot_wheel",
        "emoji": "🏺",
        "label": {
          "uk": "Стародавня Месопотамія",
          "en": "Ancient Mesopotamia",
          "pl": "starożytna Mezopotamia"
        }
      }
    ],
    "pairs": {
      "wind_turbine": "slot_wind_turbine",
      "wheel": "slot_wheel",
      "led": "slot_led"
    },
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Згадай, хто придумав кожну річ і в якій країні.",
          "en": "Think who thought up each thing and in which country.",
          "pl": "Pomyśl, kto wymyślił każdą rzecz i w jakim kraju."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей винахід робить електрику з вітру.",
          "en": "This invention makes electricity from the wind.",
          "pl": "Ten wynalazek wytwarza prąd z wiatru."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:wind_turbine,slot_wind_turbine",
        "text": {
          "uk": "Перша пара світиться: Вітрова електростанція — Джеймс Блайт, Шотландія.",
          "en": "The first pair is glowing: The wind turbine — James Blyth, Scotland.",
          "pl": "Pierwsza para świeci: Turbina wiatrowa — James Blyth, Szkocja."
        }
      }
    ]
  },
  {
    "id": "T0304",
    "key": "world_inv:chrono_papyrus_wind_turbine_laser",
    "level": 60,
    "category": "ancient_mechanics",
    "mechanic": "UI_CHRONO_SEQUENCE",
    "prompt": {
      "uk": "Розстав винаходи на часовій лінії: від найдавнішого до найновішого",
      "en": "Place the inventions on the timeline from the earliest to the latest",
      "pl": "Ułóż wynalazki na osi czasu: od najdawniejszego do najnowszego"
    },
    "timelineTheme": "history_portal",
    "ends": {
      "uk": [
        "Найдавніше",
        "Найновіше"
      ],
      "en": [
        "Earliest",
        "Latest"
      ],
      "pl": [
        "Najdawniej",
        "Najnowsze"
      ]
    },
    "cards": [
      {
        "id": "papyrus",
        "emoji": "📜",
        "label": {
          "uk": "Папірус",
          "en": "Papyrus",
          "pl": "Papirus"
        }
      },
      {
        "id": "wind_turbine",
        "emoji": "🍃",
        "label": {
          "uk": "Вітрова електростанція",
          "en": "The wind turbine",
          "pl": "Turbina wiatrowa"
        }
      },
      {
        "id": "laser",
        "emoji": "🔴",
        "label": {
          "uk": "Лазер",
          "en": "The laser",
          "pl": "Laser"
        }
      }
    ],
    "initial": [
      "papyrus",
      "laser",
      "wind_turbine"
    ],
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, що з’явилося найдавніше, а що — найпізніше.",
          "en": "Think which came first and which came last.",
          "pl": "Pomyśl, co pojawiło się najdawniej, a co najpóźniej."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Роки винаходу: Папірус — бл. 3000 р. до н. е., Лазер — 1960, Вітрова електростанція — 1887.",
          "en": "Years of invention: Papyrus — c. 3000 BC, The laser — 1960, The wind turbine — 1887.",
          "pl": "Lata wynalezienia: Papirus — ok. 3000 p.n.e., Laser — 1960, Turbina wiatrowa — 1887."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:slot_1,papyrus",
        "text": {
          "uk": "Перша картка на осі — Папірус.",
          "en": "The first card on the timeline is Papyrus.",
          "pl": "Pierwsza karta na osi to Papirus."
        }
      }
    ]
  },
  {
    "id": "T0305",
    "key": "world_inv:sort_wind_turbine",
    "level": 60,
    "category": "ancient_mechanics",
    "mechanic": "UI_SORTER_BINS",
    "prompt": {
      "uk": "У яку скриньку покласти картку «Вітрова електростанція»?",
      "en": "Which box does the card “The wind turbine” go in?",
      "pl": "Do którego pudełka włożyć kartę „Turbina wiatrowa”?"
    },
    "item": {
      "id": "wind_turbine",
      "emoji": "🍃",
      "label": {
        "uk": "Вітрова електростанція",
        "en": "The wind turbine",
        "pl": "Turbina wiatrowa"
      }
    },
    "bins": [
      {
        "id": "move",
        "emoji": "🚗",
        "label": {
          "uk": "Транспорт і подорожі",
          "en": "Transport and travel",
          "pl": "Transport i podróże"
        }
      },
      {
        "id": "talk",
        "emoji": "📞",
        "label": {
          "uk": "Зв’язок і знання",
          "en": "Communication and knowledge",
          "pl": "Łączność i wiedza"
        }
      },
      {
        "id": "see",
        "emoji": "🔬",
        "label": {
          "uk": "Наука й вимірювання",
          "en": "Science and measuring",
          "pl": "Nauka i pomiary"
        }
      },
      {
        "id": "home",
        "emoji": "🏠",
        "label": {
          "uk": "Дім і енергія",
          "en": "Home and energy",
          "pl": "Dom i energia"
        }
      }
    ],
    "correctBinId": "home",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, для чого цей винахід потрібен людям.",
          "en": "Think what people use this invention for.",
          "pl": "Pomyśl, do czego ludzie używają tego wynalazku."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей винахід робить електрику з вітру.",
          "en": "This invention makes electricity from the wind.",
          "pl": "Ten wynalazek wytwarza prąd z wiatru."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": null,
        "text": {
          "uk": "Цей винахід — у скриньці «Дім і енергія».",
          "en": "This invention goes in the box “Home and energy”.",
          "pl": "Ten wynalazek trafia do pudełka „Dom i energia”."
        }
      }
    ]
  }
]
```

## Рівень 61 — Посудомийна машина
```json
[
  {
    "id": "T0306",
    "key": "world_inv:mystery_dishwasher",
    "level": 61,
    "category": "ancient_mechanics",
    "mechanic": "UI_MYSTERY_CASE",
    "caseTheme": "lab",
    "prompt": {
      "uk": "Відкрий валізу винахідника: на який винахід указують ці три підказки?",
      "en": "Open the inventor’s case: which invention do these three clues point to?",
      "pl": "Otwórz walizkę wynalazcy: na jaki wynalazek wskazują te trzy poszlaki?"
    },
    "clues": [
      {
        "id": "clue_1",
        "emoji": "🍽️",
        "label": {
          "uk": "Тарілки в кошиках",
          "en": "Plates in racks",
          "pl": "Talerze w koszach"
        }
      },
      {
        "id": "clue_2",
        "emoji": "💦",
        "label": {
          "uk": "Струмені гарячої води",
          "en": "Jets of hot water",
          "pl": "Strumienie gorącej wody"
        }
      },
      {
        "id": "clue_3",
        "emoji": "🏨",
        "label": {
          "uk": "Перші машини для готелів",
          "en": "The first machines for hotels",
          "pl": "Pierwsze maszyny dla hoteli"
        }
      }
    ],
    "options": [
      {
        "id": "astrolabe",
        "emoji": "✨",
        "label": {
          "uk": "Астролябія",
          "en": "The astrolabe",
          "pl": "Astrolabium"
        }
      },
      {
        "id": "microwave",
        "emoji": "🍫",
        "label": {
          "uk": "Мікрохвильова піч",
          "en": "The microwave oven",
          "pl": "Kuchenka mikrofalowa"
        }
      },
      {
        "id": "led",
        "emoji": "🚦",
        "label": {
          "uk": "Світлодіод",
          "en": "The LED",
          "pl": "Dioda LED"
        }
      },
      {
        "id": "dishwasher",
        "emoji": "🍽️",
        "label": {
          "uk": "Посудомийна машина",
          "en": "The dishwasher",
          "pl": "Zmywarka"
        }
      },
      {
        "id": "stethoscope",
        "emoji": "🩺",
        "label": {
          "uk": "Стетоскоп",
          "en": "The stethoscope",
          "pl": "Stetoskop"
        }
      },
      {
        "id": "wind_turbine",
        "emoji": "🍃",
        "label": {
          "uk": "Вітрова електростанція",
          "en": "The wind turbine",
          "pl": "Turbina wiatrowa"
        }
      },
      {
        "id": "spinning_jenny",
        "emoji": "🧶",
        "label": {
          "uk": "Прядильна машина «Дженні»",
          "en": "The spinning jenny",
          "pl": "Przędzarka „Jenny”"
        }
      },
      {
        "id": "li_ion",
        "emoji": "📲",
        "label": {
          "uk": "Літій-іонний акумулятор",
          "en": "The lithium-ion battery",
          "pl": "Akumulator litowo-jonowy"
        }
      },
      {
        "id": "tin_can",
        "emoji": "🥫",
        "label": {
          "uk": "Консервна бляшанка",
          "en": "The tin can",
          "pl": "Puszka konserwowa"
        }
      }
    ],
    "correctId": "dishwasher",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:clue_1",
        "text": {
          "uk": "Цей винахід миє посуд замість людських рук.",
          "en": "This invention washes the dishes in place of human hands.",
          "pl": "Ten wynalazek zmywa naczynia zamiast ludzkich rąk."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "pulse:clue_2,clue_3",
        "text": {
          "uk": "Його придумала американка Джозефіна Кокрейн.",
          "en": "It was invented by the American Josephine Cochrane.",
          "pl": "Wymyśliła ją Amerykanka Josephine Cochrane."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Посудомийна машина.",
          "en": "Four cards are left — The dishwasher is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Zmywarka."
        }
      }
    ]
  },
  {
    "id": "T0307",
    "key": "world_inv:what_dishwasher",
    "level": 61,
    "category": "ancient_mechanics",
    "mechanic": "UI_GRID_CHOICE",
    "prompt": {
      "uk": "Який винахід пов’язаний із цим: Джозефіна Кокрейн?",
      "en": "Which invention goes with this: Josephine Cochrane?",
      "pl": "Który wynalazek wiąże się z tym: Josephine Cochrane?"
    },
    "options": [
      {
        "id": "astrolabe",
        "emoji": "✨",
        "label": {
          "uk": "Астролябія",
          "en": "The astrolabe",
          "pl": "Astrolabium"
        }
      },
      {
        "id": "wind_turbine",
        "emoji": "🍃",
        "label": {
          "uk": "Вітрова електростанція",
          "en": "The wind turbine",
          "pl": "Turbina wiatrowa"
        }
      },
      {
        "id": "spinning_jenny",
        "emoji": "🧶",
        "label": {
          "uk": "Прядильна машина «Дженні»",
          "en": "The spinning jenny",
          "pl": "Przędzarka „Jenny”"
        }
      },
      {
        "id": "tin_can",
        "emoji": "🥫",
        "label": {
          "uk": "Консервна бляшанка",
          "en": "The tin can",
          "pl": "Puszka konserwowa"
        }
      },
      {
        "id": "dishwasher",
        "emoji": "🍽️",
        "label": {
          "uk": "Посудомийна машина",
          "en": "The dishwasher",
          "pl": "Zmywarka"
        }
      },
      {
        "id": "microwave",
        "emoji": "🍫",
        "label": {
          "uk": "Мікрохвильова піч",
          "en": "The microwave oven",
          "pl": "Kuchenka mikrofalowa"
        }
      },
      {
        "id": "li_ion",
        "emoji": "📲",
        "label": {
          "uk": "Літій-іонний акумулятор",
          "en": "The lithium-ion battery",
          "pl": "Akumulator litowo-jonowy"
        }
      },
      {
        "id": "stethoscope",
        "emoji": "🩺",
        "label": {
          "uk": "Стетоскоп",
          "en": "The stethoscope",
          "pl": "Stetoskop"
        }
      },
      {
        "id": "led",
        "emoji": "🚦",
        "label": {
          "uk": "Світлодіод",
          "en": "The LED",
          "pl": "Dioda LED"
        }
      }
    ],
    "correctId": "dishwasher",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Цей винахід миє посуд замість людських рук.",
          "en": "This invention washes the dishes in place of human hands.",
          "pl": "Ten wynalazek zmywa naczynia zamiast ludzkich rąk."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Його придумала американка Джозефіна Кокрейн.",
          "en": "It was invented by the American Josephine Cochrane.",
          "pl": "Wymyśliła ją Amerykanka Josephine Cochrane."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Посудомийна машина.",
          "en": "Four cards are left — The dishwasher is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Zmywarka."
        }
      }
    ]
  },
  {
    "id": "T0308",
    "key": "world_inv:match_dishwasher_lightning_rod_mech_clock",
    "level": 61,
    "category": "ancient_mechanics",
    "mechanic": "UI_DRAG_MATCH",
    "prompt": {
      "uk": "З’єднай кожен винахід із тим, хто чи де його придумав",
      "en": "Match each invention with who or where it was thought up",
      "pl": "Połącz każdy wynalazek z tym, kto lub gdzie go wymyślił"
    },
    "items": [
      {
        "id": "dishwasher",
        "emoji": "🍽️",
        "label": {
          "uk": "Посудомийна машина",
          "en": "The dishwasher",
          "pl": "Zmywarka"
        }
      },
      {
        "id": "mech_clock",
        "emoji": "🕰️",
        "label": {
          "uk": "Механічний годинник",
          "en": "The mechanical clock",
          "pl": "Zegar mechaniczny"
        }
      },
      {
        "id": "lightning_rod",
        "emoji": "⚡",
        "label": {
          "uk": "Громовідвід",
          "en": "The lightning rod",
          "pl": "Piorunochron"
        }
      }
    ],
    "slots": [
      {
        "id": "slot_lightning_rod",
        "emoji": "🪁",
        "label": {
          "uk": "Бенджамін Франклін",
          "en": "Benjamin Franklin",
          "pl": "Benjamin Franklin"
        }
      },
      {
        "id": "slot_mech_clock",
        "emoji": "⚙️",
        "label": {
          "uk": "майстри середньовічної Європи",
          "en": "craftsmen of medieval Europe",
          "pl": "rzemieślnicy średniowiecznej Europy"
        }
      },
      {
        "id": "slot_dishwasher",
        "emoji": "🍽️",
        "label": {
          "uk": "Джозефіна Кокрейн",
          "en": "Josephine Cochrane",
          "pl": "Josephine Cochrane"
        }
      }
    ],
    "pairs": {
      "dishwasher": "slot_dishwasher",
      "mech_clock": "slot_mech_clock",
      "lightning_rod": "slot_lightning_rod"
    },
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Згадай, хто придумав кожну річ і в якій країні.",
          "en": "Think who thought up each thing and in which country.",
          "pl": "Pomyśl, kto wymyślił każdą rzecz i w jakim kraju."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей винахід миє посуд замість людських рук.",
          "en": "This invention washes the dishes in place of human hands.",
          "pl": "Ten wynalazek zmywa naczynia zamiast ludzkich rąk."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:dishwasher,slot_dishwasher",
        "text": {
          "uk": "Перша пара світиться: Посудомийна машина — Джозефіна Кокрейн.",
          "en": "The first pair is glowing: The dishwasher — Josephine Cochrane.",
          "pl": "Pierwsza para świeci: Zmywarka — Josephine Cochrane."
        }
      }
    ]
  },
  {
    "id": "T0309",
    "key": "world_inv:chrono_papyrus_compass_dishwasher",
    "level": 61,
    "category": "ancient_mechanics",
    "mechanic": "UI_CHRONO_SEQUENCE",
    "prompt": {
      "uk": "Розстав винаходи на часовій лінії: від найдавнішого до найновішого",
      "en": "Place the inventions on the timeline from the earliest to the latest",
      "pl": "Ułóż wynalazki na osi czasu: od najdawniejszego do najnowszego"
    },
    "timelineTheme": "history_portal",
    "ends": {
      "uk": [
        "Найдавніше",
        "Найновіше"
      ],
      "en": [
        "Earliest",
        "Latest"
      ],
      "pl": [
        "Najdawniej",
        "Najnowsze"
      ]
    },
    "cards": [
      {
        "id": "papyrus",
        "emoji": "📜",
        "label": {
          "uk": "Папірус",
          "en": "Papyrus",
          "pl": "Papirus"
        }
      },
      {
        "id": "compass",
        "emoji": "🧭",
        "label": {
          "uk": "Компас",
          "en": "The compass",
          "pl": "Kompas"
        }
      },
      {
        "id": "dishwasher",
        "emoji": "🍽️",
        "label": {
          "uk": "Посудомийна машина",
          "en": "The dishwasher",
          "pl": "Zmywarka"
        }
      }
    ],
    "initial": [
      "compass",
      "dishwasher",
      "papyrus"
    ],
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, що з’явилося найдавніше, а що — найпізніше.",
          "en": "Think which came first and which came last.",
          "pl": "Pomyśl, co pojawiło się najdawniej, a co najpóźniej."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Роки винаходу: Компас — бл. 1100, Посудомийна машина — 1886, Папірус — бл. 3000 р. до н. е..",
          "en": "Years of invention: The compass — c. 1100, The dishwasher — 1886, Papyrus — c. 3000 BC.",
          "pl": "Lata wynalezienia: Kompas — ok. 1100, Zmywarka — 1886, Papirus — ok. 3000 p.n.e.."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:slot_1,papyrus",
        "text": {
          "uk": "Перша картка на осі — Папірус.",
          "en": "The first card on the timeline is Papyrus.",
          "pl": "Pierwsza karta na osi to Papirus."
        }
      }
    ]
  },
  {
    "id": "T0310",
    "key": "world_inv:sort_dishwasher",
    "level": 61,
    "category": "ancient_mechanics",
    "mechanic": "UI_SORTER_BINS",
    "prompt": {
      "uk": "У яку скриньку покласти картку «Посудомийна машина»?",
      "en": "Which box does the card “The dishwasher” go in?",
      "pl": "Do którego pudełka włożyć kartę „Zmywarka”?"
    },
    "item": {
      "id": "dishwasher",
      "emoji": "🍽️",
      "label": {
        "uk": "Посудомийна машина",
        "en": "The dishwasher",
        "pl": "Zmywarka"
      }
    },
    "bins": [
      {
        "id": "move",
        "emoji": "🚗",
        "label": {
          "uk": "Транспорт і подорожі",
          "en": "Transport and travel",
          "pl": "Transport i podróże"
        }
      },
      {
        "id": "talk",
        "emoji": "📞",
        "label": {
          "uk": "Зв’язок і знання",
          "en": "Communication and knowledge",
          "pl": "Łączność i wiedza"
        }
      },
      {
        "id": "see",
        "emoji": "🔬",
        "label": {
          "uk": "Наука й вимірювання",
          "en": "Science and measuring",
          "pl": "Nauka i pomiary"
        }
      },
      {
        "id": "home",
        "emoji": "🏠",
        "label": {
          "uk": "Дім і енергія",
          "en": "Home and energy",
          "pl": "Dom i energia"
        }
      }
    ],
    "correctBinId": "home",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подумай, для чого цей винахід потрібен людям.",
          "en": "Think what people use this invention for.",
          "pl": "Pomyśl, do czego ludzie używają tego wynalazku."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей винахід миє посуд замість людських рук.",
          "en": "This invention washes the dishes in place of human hands.",
          "pl": "Ten wynalazek zmywa naczynia zamiast ludzkich rąk."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": null,
        "text": {
          "uk": "Цей винахід — у скриньці «Дім і енергія».",
          "en": "This invention goes in the box “Home and energy”.",
          "pl": "Ten wynalazek trafia do pudełka „Dom i energia”."
        }
      }
    ]
  }
]
```

