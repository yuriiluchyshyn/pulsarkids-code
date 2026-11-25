<!-- game-task-pack v1 -->
# Видатні Постаті Світу

- місце: rewrite (повна заміна вмісту наявної гри `history:world_figures`, id, gameId і прогрес дітей зберігаються)
- галактика: history
- гра: world_figures
- gameId: history_world_figures, вік: 6–10, зірочки: 1–3
- країна / локація: світовий пул (`all`) + пріоритет рідних постатей обраної в акаунті країни дитини (`levelOverrides[country]` для `ua`, `pl`, `us`, `ca`)
- опис (blurb) uk: Дізнайся, чим прославилися великі люди світу, складай пазли та розгадуй загадки епох!
- опис (blurb) en: Discover what made great people of the world famous, solve portrait puzzles, and crack historical mysteries!
- опис (blurb) pl: Poznaj wielkich ludzi świata, układaj puzzle portretowe i odkrywaj zagadki epok!
- progression: path, рівнів (steps): 250 (200 навчальних + 50 контрольних рівнів закріплення на кроках 5, 10, 15, …, 250 з окремою іконкою на шляху), tasksPerLevel: 10 (звичайний рівень: 5 нових + 5 повторення; кожен 5-й рівень: 0 нових + 10 випадкових повторень з усіх попередніх неконтрольних рівнів), вікно повторення: 5 (контрольні рівні — випадково з усіх попередніх неконтрольних)
- механіка: UI_GRID_CHOICE, UI_DRAG_MATCH, UI_CHRONO_SEQUENCE, UI_SORTER_BINS, UI_TILE_PUZZLE, UI_MYSTERY_CASE, hasText: true
- hintAnswersLeft: 4
- мови: uk, en, pl (основна — uk)
- зображення: так — портрети історичних постатей для карток і пазлів (source: commons, 224×224 WebP, резервний emoji, cue: true)
- підказки: драбина з 3 сходинок (1 — епоха й сфера діяльності / підсвічування першого доказу; 2 — ключова прикмета чи стрілка до слота пазла; 3 — зменшення кількості варіантів відповідей на дошці до 4, силует пазла або підсвічування першого місця на часовій лінії)
- факти: ні

## Вступи (intro / introFor)
- **intro (uk):** «Подорожуй крізь століття та знайомся з найвидатнішими людьми світу — вченими, митцями, мандрівниками й мислителями! Складай фігурні портрети-пазли, відкривай детективні валізи з доказами, сортуй епохи та розставляй постаті на часовій лінії.»
- **intro (en):** "Travel through the centuries and meet the greatest people of the world—scientists, artists, explorers, and thinkers! Assemble jigsaw portrait puzzles, open mystery cases with clues, sort eras, and place figures on the timeline."
- **intro (pl):** „Podróżuj przez wieki i poznaj najwybitniejszych ludzi świata — naukowców, artystów, odkrywców i myślicieli! Układaj puzzle portretowe, otwieraj walizki detektywa z poszlakami, sortuj epoki i układaj postaci na osi czasu.”

## Категорії
- `science_discoveries` — Вчені, фізики, астрономи, математики, біологи та медики світу
- `art_music_lit` — Художники, композитори, письменники та архітектори світу
- `explorers_space` — Мореплавці, першовідкривачі нових земель, полярники та космонавти
- `rulers_thinkers` — Видатні правителі, філософи, реформатори та правозахисники

## Механізм повторення, контрольних рівнів та персоналізації за країною (250 рівнів)
- **Звичайні рівні (`step % 5 !== 0`):** містять **10 завдань: 5 нових (`role: "new"`) + 5 на повторення (`role: "recall"`)** із попередніх неконтрольних рівнів (по одному з кожного з попередніх 5 навчальних кроків), чергуючи нове й повторення.
- **Контрольні рівні закріплення (`step % 5 === 0`: рівні 5, 10, 15, 20, 25, …, 250):** позначаються на карті шляху окремою іконкою закріплення (`PathMap`) і містять **0 нових + 10 випадково вибраних завдань на повторення з усіх попередніх рівнів, які не є контрольними** (`prevStep < step && prevStep % 5 !== 0`, без повторів `task.key` у межах рівня).
- У пулі зібрані всі світові постаті разом; для країни дитячого акаунта (`TaskConfig.country` — з IP-геолокації батьків або перевизначена батьками в кабінеті) постаті цієї країни отримують пріоритет ранньої появи через `levelOverrides`.
- У кожному рівні поєднуються **6 інтерактивних механік**: `UI_GRID_CHOICE`, `UI_TILE_PUZZLE` (фігурні пазли `2×2`, `3×2`, `3×3`, режими `tray` та `board_shuffle`, `showOutlines`), `UI_MYSTERY_CASE`, `UI_DRAG_MATCH`, `UI_SORTER_BINS`, `UI_CHRONO_SEQUENCE`.
- На 3-й сходинці підказки в `UI_GRID_CHOICE` та `UI_MYSTERY_CASE` залишається **4 варіанти відповідей** (`hintAnswersLeft: 4`).

## План 250 рівнів (5 ступенів складності; кожен 5-й рівень — контрольний `0 нових + 10 випадкових повторень`)

### Ступінь 1. Базові та найвідоміші постаті світу (Рівні 1–50, контрольні: 5, 10, 15, …, 50)
*Загальновідомі постаті світу (+ ранній пріоритет для рідних постатей обраної країни дитини). Фігурні пазли `UI_TILE_PUZZLE` на 4 фрагменти (`2×2`, режим `tray`, `showOutlines: true`), детективні валізи з 3 відкритими доказами та хронологічні трійки.*
- **Рівні 1–12 (контрольні 5, 10):** Леонардо да Вінчі, Альберт Ейнштейн, Ісаак Ньютон, Вольфганг Амадей Моцарт, Ніл Армстронг, Христофор Колумб, Юлій Цезар, Клеопатра, Вільям Шекспір, Марія Склодовська-Кюрі (+ ранній старт через `levelOverrides`: для `ua` — Тарас Шевченко, Ігор Сікорський; для `pl` — Миколай Коперник, Фридерик Шопен; для `us` — Авраам Лінкольн, Томас Едісон).
- **Рівні 13–25 (контрольні 15, 20, 25):** Галілео Галілей, Людвіг ван Бетховен, Вінсент ван Гог, Чарльз Дарвін, Марко Поло, Фернан Магеллан, Олександр Македонський, Сократ, Ганс Крістіан Андерсен, Астрід Ліндгрен.
- **Рівні 26–37 (контрольні 30, 35):** Нікола Тесла, Томас Едісон, Луї Пастер, Пабло Пікассо, Йоганн Себастьян Бах, Мікеланджело Буонарроті, Аристотель, Архімед, Джеймс Кук, Жюль Верн.
- **Рівні 38–50 (контрольні 40, 45, 50):** Авраам Лінкольн, Наполеон Бонапарт, Королева Вікторія, Махатма Ганді, Мартін Лютер Кінг, Антоніо Вівальді, Фридерик Шопен, Клод Моне, Руаль Амундсен, Васко да Гама.

### Ступінь 2. Широко відомі історичні постаті та епохи (Рівні 51–100, контрольні: 55, 60, 65, …, 100)
*Поглиблення знань за епохами: Античність, Відродження, Великі географічні відкриття, Промислова революція. Поява 4-елементних хронологічних ланцюжків, пазлів `3×2` (`showOutlines: true`) та сортування за епохами (`UI_SORTER_BINS`).*
- **Рівні 51–62 (контрольні 55, 60):** Античні мислителі, вчені та правителі (Платон, Піфагор, Гіппократ, Гомер, Тутанхамон, Хаммурапі, Конфуцій, Сунь-цзи, Геродот, Евклід).
- **Рівні 63–75 (контрольні 65, 70, 75):** Майстри Відродження та Бароко (Рафаель Санті, Сандро Боттічеллі, Рембрандт, Йоганн Вольфганг фон Гете, Мігель де Сервантес, Данте Аліг'єрі, Дієго Веласкес, Франц Йозеф Гайдн, Георг Фрідріх Гендель, Альбрехт Дюрер).
- **Рівні 76–87 (контрольні 80, 85):** Великі мандрівники та дослідники Землі (Амеріго Веспуччі, Віллем Баренц, Давід Лівінгстон, Фрітьйоф Нансен, Роберт Скотт, Ернест Шеклтон, Тур Геєрдал, Жак-Ів Кусто, Амелія Ерхарт, Чжен Хе).
- **Рівні 88–100 (контрольні 90, 95, 100):** Видатні вчені XVIII–XIX століть (Майкл Фарадей, Джеймс Клерк Максвелл, Алессандро Вольта, Андре-Марі Ампер, Георг Ом, Дмитро Менделєєв, Грегор Мендель, Роберт Кох, Олександр Флемінг, Вільгельм Конрад Рентген).

### Ступінь 3. Тематичне поглиблення за галузями знань (Рівні 101–150, контрольні: 105, 110, 115, …, 150)
*Дистрактори підбираються з тієї самої сфери діяльності. Пазли `UI_TILE_PUZZLE` на 6 фрагментів (`3×2`) без внутрішніх контурів (`showOutlines: false`), у `UI_MYSTERY_CASE` 3-й доказ закритий у конверт (`sealed: true`).*
- **Рівні 101–112 (контрольні 105, 110):** Класики світової літератури та казкарі (Чарльз Діккенс, Марк Твен, Льюїс Керролл, Редьярд Кіплінг, Артур Конан Дойл, Антуан де Сент-Екзюпері, Туве Янссон, Роальд Дал, Віктор Гюго, Олександр Дюма).
- **Рівні 113–125 (контрольні 115, 120, 125):** Революціонери у фізиці, хімії та астрономії (Йоганн Кеплер, Тихо Браге, Едвін Габбл, Стівен Гокінг, Нільс Бор, Макс Планк, Ернест Резерфорд, Антуан Лавуазьє, Роберт Бойль, Енріко Фермі).
- **Рівні 126–137 (контрольні 130, 135):** Видатні художники та скульптори XIX–XX століть (П'єр-Огюст Ренуар, Едгар Дега, Поль Сезанн, Поль Гоген, Сальвадор Далі, Фріда Кало, Густав Клімт, Едвард Мунк, Огюст Роден, Антоніо Гауді).
- **Рівні 138–150 (контрольні 140, 145, 150):** Видатні композитори та музиканти XIX–XX століть (Франц Шуберт, Йоганнес Брамс, Джузеппе Верді, Джакомо Пуччіні, Ріхард Вагнер, Едвард Гріг, Антонін Дворжак, Клод Дебюссі, Моріс Равель, Джордж Гершвін).

### Ступінь 4. Спеціалізовані досягнення та складніші зіставлення (Рівні 151–200, контрольні: 155, 160, 165, …, 200)
*Потреба розрізняти близькі за часом або тематикою відкриття та постаті. Активне використання фігурних пазлів `3×3` (`mode: "board_shuffle"`, `showOutlines: false`) та 5-елементних часових ліній (`UI_CHRONO_SEQUENCE`).*
- **Рівні 151–162 (контрольні 155, 160):** Піонери інформатики, математики та інженерії (Алан Тюрінг, Ада Лавлейс, Чарльз Беббідж, Блез Паскаль, Готфрід Вільгельм Лейбніц, Леонард Ейлер, Карл Фрідріх Гаусс, Джон фон Нейман, Грейс Гоппер, Тім Бернерс-Лі).
- **Рівні 163–175 (контрольні 165, 170, 175):** Видатні медики, біологи та генетики (Едвард Дженнер, Джозеф Лістер, Ігнац Земмельвейс, Фредерік Бантінг, Розалінд Франклін, Джеймс Вотсон, Френсіс Крік, Карл Лінней, Жан-Батист Ламарк, Лінус Полінг).
- **Рівні 176–187 (контрольні 180, 185):** Державні діячі, реформатори та борці за права людини (Нельсон Мандела, Вінстон Черчилль, Франклін Делано Рузвельт, Джордж Вашингтон, Томас Джефферсон, Симон Болівар, Шарль де Голль, Мати Тереза, Елеонора Рузвельт, Далай-лама XIV).
- **Рівні 188–200 (контрольні 190, 195, 200):** Архітектори, дизайнери та інженери мостів і хмарочосів (Гюстав Ейфель, Френк Ллойд Райт, Ле Корбюзьє, Заха Хадід, Норман Фостер, Філіппо Брунеллескі, Крістофер Рен, Лоренцо Берніні, Оскар Німеєр, Іо Мін Пей).

### Ступінь 5. Вузькопрофільні та поглиблені теми світової історії (Рівні 201–250, контрольні: 205, 210, 215, …, 250)
*Рідкісні постаті, вузькі наукові й культурні прориви, тонкі хронологічні порівняння між континентами та епохами.*
- **Рівні 201–212 (контрольні 205, 210):** Вчені Сходу, античні інженери та середньовічні мислителі (Ібн Сіна / Авіценна, Аль-Хорезмі, Омар Хайям, Ібн Баттута, Цай Лунь, Чжан Хен, Герон Александрійський, Ератосфен, Птолемей, Роджер Бекон).
- **Рівні 213–225 (контрольні 215, 220, 225):** Видатні жінки в науці, культурі та дослідженнях (Гіпатія Александрійська, Софі Жермен, Еммі Нетер, Ліза Майтнер, Сесілія Пейн-Гапошкіна, Джейн Гудолл, Сільвія Ерл, Валентина Терешкова, Саллі Райд, Марія Монтессорі).
- **Рівні 226–237 (контрольні 230, 235):** Глибокі наукові відкриття XX століття (Вернер Гейзенберг, Ервін Шредінгер, Річард Фейнман, Поль Дірак, Субраманьян Чандрасекар, Карл Саган, Пітер Хіггс, Дженніфер Дудна, Ту Юю, Сінья Яманака).
- **Рівні 238–250 (контрольні 240, 245, 250):** Великий фінальний марафон світової історії — наскрізні хронологічні осі (`UI_CHRONO_SEQUENCE` на 5 карток), пазли `3×3` у режимі `board_shuffle` та детективні валізи крізь 5 000 років цивілізації.

## Рівень 1 — Перші великі імена світу (завдання T0001–T0005)
```json
[
  {
    "id": "T0001",
    "key": "world_fig:puzzle_leonardo",
    "level": 1,
    "category": "art_music_lit",
    "mechanic": "UI_TILE_PUZZLE",
    "grid": "2x2",
    "mode": "tray",
    "showOutlines": true,
    "prompt": {
      "uk": "Склади фігурний портрет видатного художника й винахідника доби Відродження",
      "en": "Assemble the jigsaw portrait of the famous Renaissance painter and inventor",
      "pl": "Ułóż puzzle portretowe słynnego renesansowego malarza i wynalazcy"
    },
    "images": [
      {
        "id": "portrait_leonardo",
        "where": "puzzle",
        "kind": "portrait",
        "source": "commons",
        "describe": "Leonardo da Vinci self-portrait in red chalk",
        "emoji": "🎨",
        "cue": true
      }
    ],
    "image": "portrait_leonardo",
    "fallbackEmoji": "🎨",
    "caption": {
      "uk": "Леонардо да Вінчі",
      "en": "Leonardo da Vinci",
      "pl": "Leonardo da Vinci"
    },
    "initialOrder": [2, 0, 3, 1],
    "hints": [
      { "n": 1, "kind": "clue", "board": "pulse:tile_0", "text": { "uk": "Цей італійський майстер намалював «Мону Лізу» та креслив крила для польотів.", "en": "This Italian master painted the Mona Lisa and sketched wings for flying.", "pl": "Ten włoski mistrz namalował Monę Lisę i szkicował skrzydła do latania." } },
      { "n": 2, "kind": "strategy", "board": "arrow:tile_0->slot_0", "text": { "uk": "Почни з верхнього лівого кута портрета — стрілка показує його місце.", "en": "Start with the top-left corner of the portrait—the arrow shows its spot.", "pl": "Zacznij od lewego górnego rogu portretu — strzałka wskazuje jego miejsce." } },
      { "n": 3, "kind": "almost", "board": "ghost:answer", "text": { "uk": "На полі з’явився силует портрета Леонардо да Вінчі — доклади фрагменти.", "en": "The outline of Leonardo da Vinci's portrait appeared on the board—place the pieces.", "pl": "Na planszy pojawił się zarys portretu Leonarda da Vinci — dołóż elementy." } }
    ]
  },
  {
    "id": "T0002",
    "key": "world_fig:mystery_newton",
    "level": 1,
    "category": "science_discoveries",
    "mechanic": "UI_MYSTERY_CASE",
    "caseTheme": "lab",
    "prompt": {
      "uk": "Відкрий валізу дослідника: кому належать ці три предмети?",
      "en": "Open the explorer's case: who do these three items belong to?",
      "pl": "Otwórz walizkę badacza: do kogo należą te trzy przedmioty?"
    },
    "clues": [
      { "id": "clue_1", "emoji": "🍎", "label": { "uk": "Стигле яблуко", "en": "Ripe apple", "pl": "Dojrzałe jabłko" } },
      { "id": "clue_2", "emoji": "🔺", "label": { "uk": "Скляна призма", "en": "Glass prism", "pl": "Szklany pryzmat" } },
      { "id": "clue_3", "emoji": "🔭", "label": { "uk": "Дзеркальний телескоп", "en": "Reflecting telescope", "pl": "Teleskop zwierciadlany" } }
    ],
    "options": [
      { "id": "newton", "emoji": "🍎", "label": { "uk": "Ісаак Ньютон", "en": "Isaac Newton", "pl": "Isaac Newton" } },
      { "id": "einstein", "emoji": "🧠", "label": { "uk": "Альберт Ейнштейн", "en": "Albert Einstein", "pl": "Albert Einstein" } },
      { "id": "mozart", "emoji": "🎼", "label": { "uk": "Вольфганг Моцарт", "en": "Wolfgang Mozart", "pl": "Wolfgang Mozart" } },
      { "id": "columbus", "emoji": "⛵", "label": { "uk": "Христофор Колумб", "en": "Christopher Columbus", "pl": "Krzysztof Kolumb" } },
      { "id": "armstrong", "emoji": "🚀", "label": { "uk": "Ніл Армстронг", "en": "Neil Armstrong", "pl": "Neil Armstrong" } },
      { "id": "caesar", "emoji": "🏛️", "label": { "uk": "Юлій Цезар", "en": "Julius Caesar", "pl": "Juliusz Cezar" } },
      { "id": "cleopatra", "emoji": "👑", "label": { "uk": "Клеопатра", "en": "Cleopatra", "pl": "Kleopatra" } },
      { "id": "shakespeare", "emoji": "🎭", "label": { "uk": "Вільям Шекспір", "en": "William Shakespeare", "pl": "William Szekspir" } },
      { "id": "curie", "emoji": "⚗️", "label": { "uk": "Марія Склодовська-Кюрі", "en": "Marie Skłodowska-Curie", "pl": "Maria Skłodowska-Curie" } }
    ],
    "correctId": "newton",
    "hints": [
      { "n": 1, "kind": "clue", "board": "pulse:clue_1", "text": { "uk": "Яблуко підказало цьому англійському фізику закон всесвітнього тяжіння.", "en": "An apple inspired this English physicist's law of universal gravitation.", "pl": "Jabłko zainspirowało tego angielskiego fizyka do odkrycia prawa powszechnego ciążenia." } },
      { "n": 2, "kind": "strategy", "board": "pulse:clue_2,clue_3", "text": { "uk": "За допомогою призми він розклав сонячне світло на кольори веселки.", "en": "With a prism he split sunlight into the colors of the rainbow.", "pl": "Za pomocą pryzmatu rozszczepił światło słoneczne na barwy tęczy." } },
      { "n": 3, "kind": "almost", "board": "narrow:4", "text": { "uk": "Ми залишили чотири картки — обери Ісаака Ньютона.", "en": "We left four cards—pick Isaac Newton.", "pl": "Zostawiliśmy cztery karty — wybierz Isaaca Newtona." } }
    ]
  },
  {
    "id": "T0003",
    "key": "world_fig:neil_armstrong",
    "level": 1,
    "category": "explorers_space",
    "mechanic": "UI_GRID_CHOICE",
    "prompt": {
      "uk": "Хто першим в історії людства ступив на поверхню Місяця?",
      "en": "Who was the first person in human history to walk on the surface of the Moon?",
      "pl": "Kto jako pierwszy w historii ludzkości stanął na powierzchni Księżyca?"
    },
    "images": [
      {
        "id": "portrait_armstrong",
        "where": "option",
        "kind": "portrait",
        "source": "commons",
        "describe": "Neil Armstrong NASA portrait in spacesuit",
        "emoji": "🚀",
        "cue": true
      }
    ],
    "options": [
      { "id": "armstrong", "img": "portrait_armstrong", "emoji": "🚀", "label": { "uk": "Ніл Армстронг", "en": "Neil Armstrong", "pl": "Neil Armstrong" } },
      { "id": "columbus", "emoji": "⛵", "label": { "uk": "Христофор Колумб", "en": "Christopher Columbus", "pl": "Krzysztof Kolumb" } },
      { "id": "newton", "emoji": "🍎", "label": { "uk": "Ісаак Ньютон", "en": "Isaac Newton", "pl": "Isaac Newton" } },
      { "id": "mozart", "emoji": "🎼", "label": { "uk": "Вольфганг Амадей Моцарт", "en": "Wolfgang Amadeus Mozart", "pl": "Wolfgang Amadeus Mozart" } },
      { "id": "leonardo", "emoji": "🎨", "label": { "uk": "Леонардо да Вінчі", "en": "Leonardo da Vinci", "pl": "Leonardo da Vinci" } },
      { "id": "einstein", "emoji": "🧠", "label": { "uk": "Альберт Ейнштейн", "en": "Albert Einstein", "pl": "Albert Einstein" } },
      { "id": "caesar", "emoji": "🏛️", "label": { "uk": "Юлій Цезар", "en": "Julius Caesar", "pl": "Juliusz Cezar" } },
      { "id": "cleopatra", "emoji": "👑", "label": { "uk": "Клеопатра", "en": "Cleopatra", "pl": "Kleopatra" } },
      { "id": "shakespeare", "emoji": "🎭", "label": { "uk": "Вільям Шекспір", "en": "William Shakespeare", "pl": "William Szekspir" } }
    ],
    "correctId": "armstrong",
    "hints": [
      { "n": 1, "kind": "clue", "board": null, "text": { "uk": "Цей американський астронавт очолив космічну місію «Аполлон-11» у 1969 році.", "en": "This American astronaut commanded the Apollo 11 space mission in 1969.", "pl": "Ten amerykański astronauta dowodził misją kosmiczną Apollo 11 w 1969 roku." } },
      { "n": 2, "kind": "strategy", "board": null, "text": { "uk": "Шукай космонавта у скафандрі, який зробив перший крок по місячному ґрунту.", "en": "Look for the astronaut in a spacesuit who took the first step on lunar soil.", "pl": "Szukaj astronauty w skafandrze, który postawił pierwszy krok na księżycowym gruncie." } },
      { "n": 3, "kind": "almost", "board": "narrow:4", "text": { "uk": "Залишилося чотири варіанти — знайди першу людину на Місяці.", "en": "Four options remain—find the first person on the Moon.", "pl": "Zostały cztery opcje — znajdź pierwszego człowieka na Księżycu." } }
    ]
  },
  {
    "id": "T0004",
    "key": "world_fig:match_level1_trio",
    "level": 1,
    "category": "science_discoveries",
    "mechanic": "UI_DRAG_MATCH",
    "prompt": {
      "uk": "З’єднай кожну видатну постать із тим, чим вона прославилася",
      "en": "Match each great figure with what they are famous for",
      "pl": "Połącz każdą wybitną postać z tym, z czego zasłynęła"
    },
    "items": [
      { "id": "einstein", "emoji": "🧠", "label": { "uk": "Альберт Ейнштейн", "en": "Albert Einstein", "pl": "Albert Einstein" } },
      { "id": "mozart", "emoji": "🎹", "label": { "uk": "Вольфганг Моцарт", "en": "Wolfgang Mozart", "pl": "Wolfgang Mozart" } },
      { "id": "columbus", "emoji": "🧭", "label": { "uk": "Христофор Колумб", "en": "Christopher Columbus", "pl": "Krzysztof Kolumb" } }
    ],
    "slots": [
      { "id": "slot_relativity", "emoji": "⚡", "label": { "uk": "Теорія відносності та формула $E = mc^2$", "en": "Theory of relativity and $E = mc^2$", "pl": "Teoria względności i wzór $E = mc^2$" } },
      { "id": "slot_music", "emoji": "🎼", "label": { "uk": "Класичні симфонії та опери", "en": "Classical symphonies and operas", "pl": "Symfonie klasyczne i opery" } },
      { "id": "slot_america", "emoji": "⛵", "label": { "uk": "Плавання через Атлантику до Америки", "en": "Voyage across the Atlantic to America", "pl": "Podróż przez Atlantyk do Ameryki" } }
    ],
    "pairs": {
      "einstein": "slot_relativity",
      "mozart": "slot_music",
      "columbus": "slot_america"
    },
    "hints": [
      { "n": 1, "kind": "clue", "board": null, "text": { "uk": "Фізик вивчав час і світло, композитор писав музику, а мореплавець керував каравелами.", "en": "The physicist studied time and light, the composer wrote music, and the navigator sailed caravels.", "pl": "Fizyk badał czas i światło, kompozytor pisał muzykę, a żeglarz dowodził karawelami." } },
      { "n": 2, "kind": "strategy", "board": null, "text": { "uk": "Нотний стан підкаже шлях до композитора, а вітрильник — до мандрівника.", "en": "The musical staff points to the composer, and the sailing ship points to the explorer.", "pl": "Pięciolinia wskaże kompozytora, a żaglowiec — odkrywcę." } },
      { "n": 3, "kind": "almost", "board": "pulse:einstein,slot_relativity", "text": { "uk": "Перша пара підсвічена: з’єднай Альберта Ейнштейна з теорією відносності.", "en": "The first pair is highlighted: match Albert Einstein with the theory of relativity.", "pl": "Pierwsza para jest podświetlona: połącz Alberta Einsteina z teorią względności." } }
    ]
  },
  {
    "id": "T0005",
    "key": "world_fig:chrono_caesar_leonardo_armstrong",
    "level": 1,
    "category": "rulers_thinkers",
    "mechanic": "UI_CHRONO_SEQUENCE",
    "prompt": {
      "uk": "Розстав цих видатних людей на часовій лінії: від найдавнішого до найближчого до нас",
      "en": "Place these great people on the timeline from earliest to closest to our time",
      "pl": "Ułóż te wybitne postaci na osi czasu: od najdawniejszej do najbliższej naszym czasom"
    },
    "timelineTheme": "history_portal",
    "ends": {
      "uk": ["Найдавніше", "Найновіше"],
      "en": ["Earliest", "Latest"],
      "pl": ["Najdawniej", "Najnowsze"]
    },
    "cards": [
      { "id": "caesar", "emoji": "🏛️", "label": { "uk": "Юлій Цезар", "en": "Julius Caesar", "pl": "Juliusz Cezar" } },
      { "id": "leonardo", "emoji": "🎨", "label": { "uk": "Леонардо да Вінчі", "en": "Leonardo da Vinci", "pl": "Leonardo da Vinci" } },
      { "id": "armstrong", "emoji": "🚀", "label": { "uk": "Ніл Армстронг", "en": "Neil Armstrong", "pl": "Neil Armstrong" } }
    ],
    "initial": ["armstrong", "caesar", "leonardo"],
    "hints": [
      { "n": 1, "kind": "clue", "board": null, "text": { "uk": "Подумай, що було раніше: Стародавній Рим, епоха Відродження чи польоти в космос?", "en": "Think which came earlier: Ancient Rome, the Renaissance, or spaceflight?", "pl": "Pomyśl, co było wcześniej: starożytny Rzym, renesans czy loty w kosmos?" } },
      { "n": 2, "kind": "strategy", "board": null, "text": { "uk": "Першим у часі жив римський правитель, а останнім — астронавт XX століття.", "en": "The Roman ruler lived earliest, and the 20th-century astronaut lived latest.", "pl": "Najwcześniej żył rzymski władca, a najpóźniej — astronauta z XX wieku." } },
      { "n": 3, "kind": "almost", "board": "pulse:slot_1,caesar", "text": { "uk": "На перше місце найдавнішої епохи стає Юлій Цезар.", "en": "Julius Caesar goes into the first, earliest slot.", "pl": "Na pierwsze, najdawniejsze miejsce trafia Juliusz Cezar." } }
    ]
  }
]
```