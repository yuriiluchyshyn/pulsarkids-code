<!-- game-task-pack v1 -->
# Видатні Постаті {Країна}

- місце: rewrite (єдина домашня гра для постатей країни дитини `history:home_figures`; мігрує прогрес зі старих `history:ua_figures` і `history:pl_figures`)
- галактика: history
- гра: home_figures
- gameId: history_home_figures, вік: 6–10, зірочки: 1–3
- країна / локація: фільтрація за країною акаунта дитини (`only: [<country>]`, береться з IP-геолокації батьків або перевизначення батьків у кабінеті `TaskConfig.country`; підтримувані пули: `ua`, `pl`, `us`, `ca`)
- динамічні назви картки (`countryTitle`):
  - `ua`: uk «Видатні Постаті України» / en "Great People of Ukraine" / pl "Wybitne postaci Ukrainy"
  - `pl`: uk «Видатні Постаті Польщі» / en "Great People of Poland" / pl "Wybitne postaci Polski"
  - `us`: uk «Видатні Постаті США» / en "Great People of the United States" / pl "Wybitne postaci USA"
  - `ca`: uk «Видатні Постаті Канади» / en "Great People of Canada" / pl "Wybitne postaci Kanady"
  - default: uk «Видатні Постаті Країни» / en "Great People of Your Country" / pl "Wybitne postaci kraju"
- опис (blurb) uk: Знайомся з видатними людьми своєї країни, складай пазли портретів та розставляй епохи!
- опис (blurb) en: Meet remarkable people of your country, assemble portrait puzzles, and order historical eras!
- опис (blurb) pl: Poznaj wybitnych ludzi swojego kraju, układaj puzzle portretowe i porządkuj epoki!
- progression: path, рівнів (steps): 250 (200 навчальних + 50 контрольних рівнів закріплення на кроках 5, 10, 15, …, 250 з окремою іконкою на шляху), tasksPerLevel: 10 (звичайний рівень: 5 нових + 5 повторення; кожен 5-й рівень: 0 нових + 10 випадкових повторень з усіх попередніх неконтрольних рівнів), вікно повторення: 5 (контрольні рівні — випадково з усіх попередніх неконтрольних)
- механіка: UI_GRID_CHOICE, UI_DRAG_MATCH, UI_CHRONO_SEQUENCE, UI_SORTER_BINS, UI_TILE_PUZZLE, UI_MYSTERY_CASE, hasText: true
- hintAnswersLeft: 4
- мови: uk, en, pl (основна — uk)
- зображення: так — портрети видатних діячів обраної країни (source: commons, 224×224 WebP, резервний emoji, cue: true)
- підказки: драбина з 3 сходинок (1 — епоха й роль / перший предмет-доказ; 2 — відома пам’ятка, твір чи стрілка пазла; 3 — зменшення кількості варіантів відповідей на дошці до 4, силует пазла або підсвічування першого місця на часовій лінії)
- факти: ні

## Вступи (intro / introFor)
- **intro (uk):** «Відкрий історію своєї країни через її великих людей — правителів, поетів, художників, учених і мандрівників! Складай фігурні портрети-пазли, відкривай валізи з історичними доказами, сортуй епохи та розставляй постаті на часовій лінії.»
- **intro (en):** "Discover the history of your country through its great people—leaders, poets, artists, scientists, and explorers! Assemble jigsaw portrait puzzles, open mystery cases with historical clues, sort eras, and order figures on the timeline."
- **intro (pl):** „Odkryj historię swojego kraju poprzez jego wielkich ludzi — władców, poetów, artystów, naukowców i podróżników! Układaj puzzle portretowe, otwieraj walizki z poszlakami, sortuj epoki i układaj postaci na osi czasu.”

## Категорії
- `home_rulers_heroes` — Історичні правителі, полководці, державотворці та герої країни
- `home_literature_word` — Письменники, поети, драматурги, педагоги та мовознавці країни
- `home_science_space` — Учені, конструктори, медики, математики та дослідники космосу країни
- `home_art_music` — Художники, композитори, співаки, скульптори та архітектори країни

## Механізм повторення, контрольних рівнів та фільтрування за країною (250 рівнів)
- Гра автоматично підвантажує пул постатей для ефективної країни дитини (`TaskConfig.country`: `ua`, `pl`, `us`, `ca`). Якщо батьки змінили країну дитини в кабінеті, хаб одразу перемикає заголовок картки та набір завдань під нову країну.
- **Звичайні рівні (`step % 5 !== 0`):** містять **10 завдань: 5 нових (`role: "new"`) + 5 на повторення (`role: "recall"`)** із попередніх неконтрольних рівнів (по одному з кожного з попередніх 5 навчальних кроків).
- **Контрольні рівні закріплення (`step % 5 === 0`: рівні 5, 10, 15, 20, 25, …, 250):** позначаються на карті шляху окремою іконкою закріплення (`PathMap`) і містять **0 нових + 10 випадково вибраних завдань на повторення з усіх попередніх рівнів, які не є контрольними** (`prevStep < step && prevStep % 5 !== 0`, без повторів `task.key` у межах рівня).
- У кожному рівні поєднуються **6 інтерактивних механік**: `UI_GRID_CHOICE`, `UI_TILE_PUZZLE` (фігурні пазли `2×2`, `3×2`, `3×3`, режими `tray` та `board_shuffle`, `showOutlines`), `UI_MYSTERY_CASE`, `UI_DRAG_MATCH`, `UI_SORTER_BINS`, `UI_CHRONO_SEQUENCE`.
- На 3-й сходинці підказки у `UI_GRID_CHOICE` та `UI_MYSTERY_CASE` залишається **4 варіанти відповідей** (`hintAnswersLeft: 4`).

## План 250 рівнів (5 ступенів складності для кожної країни; кожен 5-й рівень — контрольний `0 нових + 10 випадкових повторень`)

### Ступінь 1. Найвідоміші символи та постаті країни (Рівні 1–50, контрольні: 5, 10, 15, …, 50)
*Постаті-символи обраної країни, які діти знають з дитинства. Фігурні пазли `2×2` (`mode: "tray"`, `showOutlines: true`), детективні валізи з 3 відкритими доказами та хронологічні трійки.*
- **Пул `ua`:** Тарас Шевченко, Леся Українка, Іван Франко, Ярослав Мудрий, Княгиня Ольга, Богдан Хмельницький, Григорій Сковорода, Леонід Каденюк, Микола Лисенко, Катерина Білокур, Володимир Великий, Святослав Хоробрий, Нестор Літописець, Іван Мазепа, Пилип Орлик, Михайло Грушевський, Соломія Крушельницька, Марія Примаченко, Сергій Корольов, Ігор Сікорський, Данило Галицький, Петро Сагайдачний, Іван Сірко, Іван Котляревський, Микола Гоголь, Михайло Коцюбинський, Олександр Довженко, Микола Амосов, Борис Патон, Валерій Лобановський, Володимир Вернадський, Євген Патон, Ілля Мечников, Іван Пулюй, Казимир Малевич, Олександр Архипенко, Микола Леонтович, Володимир Івасюк, Ліна Костенко, Василь Стус.
- **Пул `pl`:** Миколай Коперник, Фридерик Шопен, Марія Склодовська-Кюрі, Адам Міцкевич, Казимир III Великий, Болеслав I Хоробрий, Мешко I, Ян III Собеський, Тадеуш Костюшко, Януш Корчак, Генрик Сенкевич, Юліуш Словацький, Станіслав Монюшко, Ян Матейко, Ігнацій Ян Падеревський, Владислав II Ягайло, Королева Ядвіга, Стефан Баторій, Павел Едмунд Стшелецький, Станіслав Лем, Віслава Шимборська, Чеслав Мілош, Ян Кохановський, Миколай Рей, Ігнацій Красицький, Юзеф Пілсудський, Стефан Банах, Ян Гевелій, Ігнацій Лукасевич, Антоній Патек, Сигізмунд I Старий, Сигізмунд II Август, Ян Замойський, Генрик Арцтовський, Броніслав Маліновський, Вітольд Пілецький, Ірена Сендлерова, Артур Рубінштейн, Кшиштоф Пендерецький, Анджей Вайда.
- **Пул `us`:** Джордж Вашингтон, Авраам Лінкольн, Томас Джефферсон, Бенджамін Франклін, Ніл Армстронг, Мартін Лютер Кінг, Гаррієт Табмен, Амелія Ерхарт, Томас Едісон, Генрі Форд, брати Орвілл і Вілбер Райт, Марк Твен, Волт Дісней, Саллі Райд, Джордж Вашингтон Карвер, Роза Паркс, Елеонора Рузвельт, Франклін Делано Рузвельт, Теодор Рузвельт, Александр Грем Белл, Грейс Гоппер, Кетрін Джонсон, Джорджія О’Кіф, Луї Армстронг, Джордж Гершвін, Ернест Хемінгуей, Емілі Дікінсон, Роберт Годдард, Нікола Тесла (американський період), Рейчел Карсон.
- **Пул `ca`:** Террі Фокс, Фредерік Бантінг, Александер Грем Белл, Кріс Гедфілд, Роберта Бондар, Емілі Карр, Люсі Мод Монтгомері, Вейн Грецкі, Сендфорд Флемінг, Джозеф-Арман Бомбардьє, Вайлдер Пенфілд, Томсон (Група Сімох), Лестер Пірсон, Джон Макдональд, Лаура Секорд, Семюел де Шамплен, Жак Картьє, Вільфред Лор’є, Неллі Маккланг, Томмі Дуглас, Оскар Пітерсон, Гленн Гульд, Маргарет Етвуд, Фарлі Моует, Девід Сузукі, Донна Стрікленд, Артур Макдональд, Джеймс Нейсміт, Реджинальд Фессенден, Вільям Ослер.

### Ступінь 2. Видатні постаті епох країни (Рівні 51–100, контрольні: 55, 60, 65, …, 100)
*Поглиблення знань за історичними періодами кожної країни, фігурні пазли `3×2` (`showOutlines: true`), сортування за епохами (`UI_SORTER_BINS`) і 4-елементні часові лінії.*

### Ступінь 3. Тематичне поглиблення за сферами діяльності (Рівні 101–150, контрольні: 105, 110, 115, …, 150)
*Вибір серед близьких за професією діячів країни, пазли `3×2` без контурів (`showOutlines: false`), 3-й доказ у валізі в конверті (`sealed: true`).*

### Ступінь 4. Державотворці, інженери, мандрівники та меценати країни (Рівні 151–200, контрольні: 155, 160, 165, …, 200)
*Складніші зіставлення, фігурні пазли `3×3` (`mode: "board_shuffle"`, `showOutlines: false`) та 5-елементні хронологічні осі.*

### Ступінь 5. Вузькопрофільні постаті та глибока хронологія країни (Рівні 201–250, контрольні: 205, 210, 215, …, 250)
*Рідкісні постаті, наукові школи, видатні жінки та наскрізні 5-елементні хронологічні осі країни.*

## Рівень 1 — Перші великі імена країни (приклади пулів `ua` та `pl`, завдання T0001–T0005)
```json
[
  {
    "id": "T0001",
    "key": "home_fig:ua:puzzle_shevchenko",
    "only": ["ua"],
    "level": 1,
    "category": "home_literature_word",
    "mechanic": "UI_TILE_PUZZLE",
    "grid": "2x2",
    "mode": "tray",
    "showOutlines": true,
    "prompt": {
      "uk": "Склади фігурний портрет великого українського поета і художника, автора «Кобзаря»",
      "en": "Assemble the jigsaw portrait of the great Ukrainian poet and painter, author of 'Kobzar'",
      "pl": "Ułóż puzzle portretowe wielkiego ukraińskiego poety i malarza, autora „Kobzara”"
    },
    "images": [
      {
        "id": "portrait_shevchenko",
        "where": "puzzle",
        "kind": "portrait",
        "source": "commons",
        "describe": "Taras Shevchenko portrait 1859",
        "emoji": "📖",
        "cue": true
      }
    ],
    "image": "portrait_shevchenko",
    "fallbackEmoji": "📖",
    "caption": {
      "uk": "Тарас Шевченко",
      "en": "Taras Shevchenko",
      "pl": "Taras Szewczenko"
    },
    "initialOrder": [3, 1, 0, 2],
    "hints": [
      { "n": 1, "kind": "clue", "board": "pulse:tile_0", "text": { "uk": "Він народився в селі Моринці на Черкащині й написав славетну збірку «Кобзар».", "en": "He was born in the village of Moryntsi in Cherkasy region and wrote the famous 'Kobzar'.", "pl": "Urodził się we wsi Moryńce w obwodzie czerkaskim i napisał słynny zbiór „Kobzar”." } },
      { "n": 2, "kind": "strategy", "board": "arrow:tile_0->slot_0", "text": { "uk": "Постав верхній лівий кут портрета на місце, куди вказує стрілка.", "en": "Place the top-left corner of the portrait where the arrow points.", "pl": "Umieść lewy górny róg portretu w miejscu wskazanym strzałką." } },
      { "n": 3, "kind": "almost", "board": "ghost:answer", "text": { "uk": "На полі з’явився силует портрета Тараса Шевченка — доклади фрагменти.", "en": "The outline of Taras Shevchenko's portrait appeared on the board—place the pieces.", "pl": "Na planszy pojawił się zarys portretu Tarasa Szewczenki — dołóż elementy." } }
    ]
  },
  {
    "id": "T0002",
    "key": "home_fig:ua:mystery_kadenyuk",
    "only": ["ua"],
    "level": 1,
    "category": "home_science_space",
    "mechanic": "UI_MYSTERY_CASE",
    "caseTheme": "suitcase",
    "prompt": {
      "uk": "Відкрий валізу мандрівника: хто взяв ці речі на орбіту Землі?",
      "en": "Open the traveler's case: who took these items into Earth orbit?",
      "pl": "Otwórz walizkę podróżnika: kto zabrał te rzeczy na orbitę Ziemi?"
    },
    "clues": [
      { "id": "clue_1", "emoji": "🚀", "label": { "uk": "Космічний шатл «Колумбія»", "en": "Space Shuttle Columbia", "pl": "Wahadłowiec Columbia" } },
      { "id": "clue_2", "emoji": "🇺🇦", "label": { "uk": "Синьо-жовтий прапор України", "en": "Blue-and-yellow flag of Ukraine", "pl": "Niebiesko-żółta flaga Ukrainy" } },
      { "id": "clue_3", "emoji": "📖", "label": { "uk": "Томик «Кобзаря» у невагомості", "en": "Copy of 'Kobzar' in zero gravity", "pl": "Tomik „Kobzara” w stanie nieważkości" } }
    ],
    "options": [
      { "id": "kadenyuk", "emoji": "🚀", "label": { "uk": "Леонід Каденюк", "en": "Leonid Kadenyuk", "pl": "Łeonid Kadeniuk" } },
      { "id": "shevchenko", "emoji": "📖", "label": { "uk": "Тарас Шевченко", "en": "Taras Shevchenko", "pl": "Taras Szewczenko" } },
      { "id": "yaroslav", "emoji": "👑", "label": { "uk": "Ярослав Мудрий", "en": "Yaroslav the Wise", "pl": "Jarosław Mądry" } },
      { "id": "khmelnytsky", "emoji": "⚔️", "label": { "uk": "Богдан Хмельницький", "en": "Bohdan Khmelnytsky", "pl": "Bohdan Chmielnicki" } },
      { "id": "franko", "emoji": "🏔️", "label": { "uk": "Іван Франко", "en": "Ivan Franko", "pl": "Iwan Franko" } },
      { "id": "lesia", "emoji": "🌿", "label": { "uk": "Леся Українка", "en": "Lesya Ukrainka", "pl": "Łesia Ukrainka" } },
      { "id": "skovoroda", "emoji": "🎶", "label": { "uk": "Григорій Сковорода", "en": "Hryhorii Skovoroda", "pl": "Hryhorij Skoworoda" } },
      { "id": "lysenko", "emoji": "🎹", "label": { "uk": "Микола Лисенко", "en": "Mykola Lysenko", "pl": "Mykoła Łysenko" } },
      { "id": "bilokur", "emoji": "🌻", "label": { "uk": "Катерина Білокур", "en": "Kateryna Bilokur", "pl": "Kateryna Biłokur" } }
    ],
    "correctId": "kadenyuk",
    "hints": [
      { "n": 1, "kind": "clue", "board": "pulse:clue_1", "text": { "uk": "Цей льотчик-випробувач здійснив космічний політ у 1997 році.", "en": "This test pilot made a spaceflight in 1997.", "pl": "Ten pilot doświadczalny odbył lot kosmiczny w 1997 roku." } },
      { "n": 2, "kind": "strategy", "board": "pulse:clue_2,clue_3", "text": { "uk": "Він став першим космонавтом незалежної України.", "en": "He became the first astronaut of independent Ukraine.", "pl": "Został pierwszym astronautą niepodległej Ukrainy." } },
      { "n": 3, "kind": "almost", "board": "narrow:4", "text": { "uk": "Залишилося чотири картки — обери Леоніда Каденюка.", "en": "Four cards remain—pick Leonid Kadenyuk.", "pl": "Zostały cztery karty — wybierz Łeonida Kadeniuka." } }
    ]
  },
  {
    "id": "T0003",
    "key": "home_fig:pl:puzzle_copernicus",
    "only": ["pl"],
    "level": 1,
    "category": "home_science_space",
    "mechanic": "UI_TILE_PUZZLE",
    "grid": "2x2",
    "mode": "tray",
    "showOutlines": true,
    "prompt": {
      "uk": "Склади фігурний портрет видатного астронома з Торуня, який відкрив рух планет навколо Сонця",
      "en": "Assemble the jigsaw portrait of the famous astronomer from Toruń who discovered that planets orbit the Sun",
      "pl": "Ułóż puzzle portretowe słynnego astronoma z Torunia, który odkrył, że planety krążą wokół Słońca"
    },
    "images": [
      {
        "id": "portrait_copernicus",
        "where": "puzzle",
        "kind": "portrait",
        "source": "commons",
        "describe": "Nicolaus Copernicus Torun portrait 1580",
        "emoji": "🪐",
        "cue": true
      }
    ],
    "image": "portrait_copernicus",
    "fallbackEmoji": "🪐",
    "caption": {
      "uk": "Миколай Коперник",
      "en": "Nicolaus Copernicus",
      "pl": "Mikołaj Kopernik"
    },
    "initialOrder": [2, 3, 1, 0],
    "hints": [
      { "n": 1, "kind": "clue", "board": "pulse:tile_0", "text": { "uk": "Він написав славетну працю «Про обертання небесних сфер».", "en": "He wrote the famous work 'On the Revolutions of the Heavenly Spheres'.", "pl": "Napisał słynne dzieło „O obrotach sfer niebieskich”." } },
      { "n": 2, "kind": "strategy", "board": "arrow:tile_0->slot_0", "text": { "uk": "Постав верхній лівий фрагмент портрета на місце за стрілкою.", "en": "Place the top-left piece of the portrait where the arrow points.", "pl": "Umieść lewy górny element portretu w miejscu wskazanym strzałką." } },
      { "n": 3, "kind": "almost", "board": "ghost:answer", "text": { "uk": "На полі з’явився силует портрета Миколая Коперника — доклади фрагменти.", "en": "The outline of Nicolaus Copernicus's portrait appeared—place the pieces.", "pl": "Na planszy pojawił się zarys portretu Mikołaja Kopernika — dołóż elementy." } }
    ]
  },
  {
    "id": "T0004",
    "key": "home_fig:pl:mystery_curie",
    "only": ["pl"],
    "level": 1,
    "category": "home_science_space",
    "mechanic": "UI_MYSTERY_CASE",
    "caseTheme": "lab",
    "prompt": {
      "uk": "Відкрий валізу лабораторії: кому належать ці наукові відкриття?",
      "en": "Open the laboratory case: who do these scientific discoveries belong to?",
      "pl": "Otwórz walizkę laboratorium: do kogo należą te odkrycia naukowe?"
    },
    "clues": [
      { "id": "clue_1", "emoji": "⚗️", "label": { "uk": "Радіоактивні елементи полоній і радій", "en": "Radioactive elements polonium and radium", "pl": "Pierwiastki promieniotwórcze polon i rad" } },
      { "id": "clue_2", "emoji": "🏅", "label": { "uk": "Дві Нобелівські премії: з фізики та хімії", "en": "Two Nobel Prizes: in physics and chemistry", "pl": "Dwie Nagrody Nobla: z fizyki i chemii" } },
      { "id": "clue_3", "emoji": "🩻", "label": { "uk": "Пересувні рентгенівські апарати для лікарень", "en": "Mobile X-ray units for hospitals", "pl": "Przewoźne aparaty rentgenowskie dla szpitali" } }
    ],
    "options": [
      { "id": "curie", "emoji": "⚗️", "label": { "uk": "Марія Склодовська-Кюрі", "en": "Marie Skłodowska-Curie", "pl": "Maria Skłodowska-Curie" } },
      { "id": "copernicus", "emoji": "🪐", "label": { "uk": "Миколай Коперник", "en": "Nicolaus Copernicus", "pl": "Mikołaj Kopernik" } },
      { "id": "chopin", "emoji": "🎹", "label": { "uk": "Фридерик Шопен", "en": "Frédéric Chopin", "pl": "Fryderyk Chopin" } },
      { "id": "mickiewicz", "emoji": "📜", "label": { "uk": "Адам Міцкевич", "en": "Adam Mickiewicz", "pl": "Adam Mickiewicz" } },
      { "id": "casimir", "emoji": "👑", "label": { "uk": "Казимир Великий", "en": "Casimir the Great", "pl": "Kazimierz Wielki" } },
      { "id": "sobieski", "emoji": "⚔️", "label": { "uk": "Ян III Собеський", "en": "John III Sobieski", "pl": "Jan III Sobieski" } },
      { "id": "mieszko", "emoji": "🛡️", "label": { "uk": "Мешко I", "en": "Mieszko I", "pl": "Mieszko I" } },
      { "id": "korczak", "emoji": "📚", "label": { "uk": "Януш Корчак", "en": "Janusz Korczak", "pl": "Janusz Korczak" } },
      { "id": "kosciuszko", "emoji": "🐎", "label": { "uk": "Тадеуш Костюшко", "en": "Tadeusz Kościuszko", "pl": "Tadeusz Kościuszko" } }
    ],
    "correctId": "curie",
    "hints": [
      { "n": 1, "kind": "clue", "board": "pulse:clue_1", "text": { "uk": "Елемент полоній вона назвала на честь своєї рідної країни — Польщі.", "en": "She named the element polonium after her homeland, Poland.", "pl": "Pierwiastek polon nazwała na cześć swojej ojczyzny — Polski." } },
      { "n": 2, "kind": "strategy", "board": "pulse:clue_2,clue_3", "text": { "uk": "Ця вчена народилася у Варшаві й стала першою жінкою — лауреаткою двох Нобелівських премій.", "en": "Born in Warsaw, she became the first woman to win two Nobel Prizes.", "pl": "Urodzona w Warszawie uczona została pierwszą kobietą uhonorowaną dwiema Nagrodami Nobla." } },
      { "n": 3, "kind": "almost", "board": "narrow:4", "text": { "uk": "Залишилося чотири картки — обери Марію Склодовську-Кюрі.", "en": "Four cards remain—pick Marie Skłodowska-Curie.", "pl": "Zostały cztery karty — wybierz Marię Skłodowską-Curie." } }
    ]
  },
  {
    "id": "T0005",
    "key": "home_fig:ua:chrono_yaroslav_khmelnytsky_kadenyuk",
    "only": ["ua"],
    "level": 1,
    "category": "home_rulers_heroes",
    "mechanic": "UI_CHRONO_SEQUENCE",
    "prompt": {
      "uk": "Розстав постаті історії України на часовій лінії: від найдавнішої до найновішої",
      "en": "Place figures of Ukrainian history on the timeline from earliest to latest",
      "pl": "Ułóż postaci historii Ukrainy na osi czasu: od najdawniejszej do najnowszej"
    },
    "timelineTheme": "history_portal",
    "ends": {
      "uk": ["Найдавніше", "Найновіше"],
      "en": ["Earliest", "Latest"],
      "pl": ["Najdawniej", "Najnowsze"]
    },
    "cards": [
      { "id": "yaroslav", "emoji": "👑", "label": { "uk": "Ярослав Мудрий", "en": "Yaroslav the Wise", "pl": "Jarosław Mądry" } },
      { "id": "khmelnytsky", "emoji": "⚔️", "label": { "uk": "Богдан Хмельницький", "en": "Bohdan Khmelnytsky", "pl": "Bohdan Chmielnicki" } },
      { "id": "kadenyuk", "emoji": "🚀", "label": { "uk": "Леонід Каденюк", "en": "Leonid Kadenyuk", "pl": "Łeonid Kadeniuk" } }
    ],
    "initial": ["kadenyuk", "yaroslav", "khmelnytsky"],
    "hints": [
      { "n": 1, "kind": "clue", "board": null, "text": { "uk": "Згадай послідовність епох: Київська Русь → Козацька доба → Сучасна Україна.", "en": "Recall the sequence of eras: Kyivan Rus → Cossack era → Modern Ukraine.", "pl": "Przypomnij sobie kolejność epok: Ruś Kijowska → Epoka kozacka → Współczesna Ukraina." } },
      { "n": 2, "kind": "strategy", "board": null, "text": { "uk": "Першим жив київський князь, посередині — козацький гетьман, а останнім — космонавт.", "en": "First lived the Prince of Kyiv, in the middle the Cossack hetman, and last the astronaut.", "pl": "Najpierw żył książę kijowski, pośrodku hetman kozacki, a na końcu astronauta." } },
      { "n": 3, "kind": "almost", "board": "pulse:slot_1,yaroslav", "text": { "uk": "На перше місце найдавнішої епохи стає Ярослав Мудрий.", "en": "Yaroslav the Wise goes into the first, earliest slot.", "pl": "Na pierwsze, najdawniejsze miejsce trafia Jarosław Mądry." } }
    ]
  }
]
```