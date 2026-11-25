<!-- game-task-pack v1 -->
# Видатні Винаходи {Країна}

- місце: rewrite (єдина домашня гра для винаходів країни дитини `history:home_inventions`; мігрує прогрес зі старих `history:ua_inventions` і `history:pl_inventions`)
- галактика: history
- гра: home_inventions
- gameId: history_home_inventions, вік: 6–10, зірочки: 1–3
- країна / локація: фільтрація за країною акаунта дитини (`only: [<country>]`, береться з IP-геолокації батьків або перевизначення батьків у кабінеті `TaskConfig.country`; підтримувані пули: `ua`, `pl`, `us`, `ca`)
- динамічні назви картки (`countryTitle`):
  - `ua`: uk «Видатні Винаходи України» / en "Great Inventions of Ukraine" / pl "Wielkie wynalazki Ukrainy"
  - `pl`: uk «Видатні Винаходи Польщі» / en "Great Inventions of Poland" / pl "Wielkie wynalazki Polski"
  - `us`: uk «Видатні Винаходи США» / en "Great Inventions of the United States" / pl "Wielkie wynalazki USA"
  - `ca`: uk «Видатні Винаходи Канади» / en "Great Inventions of Canada" / pl "Wielkie wynalazki Kanady"
  - default: uk «Видатні Винаходи Країни» / en "Great Inventions of Your Country" / pl "Wielkie wynalazki kraju"
- опис (blurb) uk: Відкрий винаходи своєї країни, складай пазли машин і розставляй відкриття в часі!
- опис (blurb) en: Discover inventions of your country, assemble machine puzzles, and arrange discoveries in time!
- опис (blurb) pl: Odkryj wynalazki swojego kraju, układaj puzzle maszyn i porządkuj odkrycia w czasie!
- progression: path, рівнів (steps): 250 (200 навчальних + 50 контрольних рівнів закріплення на кроках 5, 10, 15, …, 250 з окремою іконкою на шляху), tasksPerLevel: 10 (звичайний рівень: 5 нових + 5 повторення; кожен 5-й рівень: 0 нових + 10 випадкових повторень з усіх попередніх неконтрольних рівнів), вікно повторення: 5 (контрольні рівні — випадково з усіх попередніх неконтрольних)
- механіка: UI_GRID_CHOICE, UI_DRAG_MATCH, UI_CHRONO_SEQUENCE, UI_SORTER_BINS, UI_TILE_PUZZLE, UI_MYSTERY_CASE, hasText: true
- hintAnswersLeft: 4
- мови: uk, en, pl (основна — uk)
- зображення: так — фото й історичні зображення винаходів, літаків, приладів та конструкторів обраної країни (source: commons, 224×224 WebP, резервний emoji, cue: true)
- підказки: драбина з 3 сходинок (1 — призначення винаходу або перший предмет-доказ; 2 — ім’я конструктора чи стрілка пазла; 3 — зменшення кількості варіантів відповідей на дошці до 4, силует пазла або підсвічування першого місця на часовій лінії)
- факти: ні

## Вступи (intro / introFor)
- **intro (uk):** «Учені та інженери твоєї країни створили речі, які здивували й змінили весь світ! Складай фігурні пазли винаходів, відкривай валізи конструкторів та впорядковуй відкриття в часі.»
- **intro (en):** "Scientists and engineers of your country created things that amazed and changed the whole world! Assemble jigsaw invention puzzles, open engineers' mystery cases, and order discoveries in time."
- **intro (pl):** „Naukowcy i inżynierowie twojego kraju stworzyli rzeczy, które zadziwiły i zmieniły cały świat! Układaj puzzle wynalazków, otwieraj walizki konstruktorów i porządkuj odkrycia w czasie.”

## Категорії
- `home_aviation_space` — Літаки, гелікоптери, ракетні двигуни та космічні розробки країни
- `home_engineering_energy` — Мости, електротехніка, транспорт, енергетика та промисловість країни
- `home_medicine_chemistry` — Медичні операції, вакцини, вітаміни, біоніка та хімічні відкриття країни
- `home_it_optics` — Комп’ютери, програмування, оптика, зв’язок та новітні технології країни

## Механізм повторення, контрольних рівнів та фільтрування за країною (250 рівнів)
- Гра автоматично підвантажує пул винаходів для ефективної країни дитини (`TaskConfig.country`: `ua`, `pl`, `us`, `ca`). Якщо батьки змінили країну дитини в кабінеті, хаб одразу перемикає заголовок картки та набір завдань під нову країну.
- **Звичайні рівні (`step % 5 !== 0`):** містять **10 завдань: 5 нових (`role: "new"`) + 5 на повторення (`role: "recall"`)** із попередніх неконтрольних рівнів (по одному з кожного з попередніх 5 навчальних кроків).
- **Контрольні рівні закріплення (`step % 5 === 0`: рівні 5, 10, 15, 20, 25, …, 250):** позначаються на карті шляху окремою іконкою закріплення (`PathMap`) і містять **0 нових + 10 випадково вибраних завдань на повторення з усіх попередніх рівнів, які не є контрольними** (`prevStep < step && prevStep % 5 !== 0`, без повторів `task.key` у межах рівня).
- У кожному рівні поєднуються **6 інтерактивних механік**: `UI_GRID_CHOICE`, `UI_TILE_PUZZLE` (фігурні пазли `2×2`, `3×2`, `3×3`, режими `tray` та `board_shuffle`, `showOutlines`), `UI_MYSTERY_CASE`, `UI_DRAG_MATCH`, `UI_SORTER_BINS`, `UI_CHRONO_SEQUENCE`.
- На 3-й сходинці підказки у `UI_GRID_CHOICE` та `UI_MYSTERY_CASE` залишається **4 варіанти відповідей** (`hintAnswersLeft: 4`).

## План 250 рівнів (5 ступенів складності для кожної країни; кожен 5-й рівень — контрольний `0 нових + 10 випадкових повторень`)

### Ступінь 1. Найвідоміші винаходи країни (Рівні 1–50, контрольні: 5, 10, 15, …, 50)
*Винаходи-візитівки обраної країни. Фігурні пазли `2×2` (`mode: "tray"`, `showOutlines: true`), детективні валізи винахідників та хронологічні трійки.*
- **Пул `ua`:** Гелікоптер Ігоря Сікорського, літак Ан-225 «Мрія», гасова лампа (Йоганн Зег та Ігнацій Лукасевич у Львові), електричний трамвай (Федір Піроцький), підводне електрозварювання (Євген Патон), перший супутник і космічний корабель (Сергій Корольов), рентгенівська трубка Івана Пулюя, траса польоту до Місяця (Юрій Кондратюк), перший комп’ютер МЕСМ (Сергій Лебедєв), пересадка рогівки ока (Володимир Філатов), Ан-2, Ан-22 «Антей», Ан-124 «Руслан», ракети Засядька, кіноапарат Тимченка, протигаз Зелінського, клапани серця Амосова, Адресна мова Катерини Ющенко, оптичний диск Петрова, рамковий вулик Прокоповича та ще 20 базових винаходів України.
- **Пул `pl`:** Гасова лампа Ігнація Лукасевича, відкриття вітамінів Казимира Функа, вирощування монокристалів кремнію Яна Чохральського, ручний міношукач Юзефа Косацького, перший у Європі зварний міст Стефана Брили, зрідження кисню й азоту (Врублевський та Ольшевський), плеограф Казимира Прушинського, колеса місячного ровера «Аполлон» Мечислава Беккера, дешифрувальна машина «Бомба» Маріана Реєвського, високогірна залізниця в Андах Ернеста Маліновського, склоочисники Юзефа Гофмана, бронежилет Щепаника і Жегленя, міні-комп’ютер K-202 Карпінського, перископ Гундлаха, пероральна вакцина від поліомієліту Копровського, заводна головка годинника Патека, перовскітні сонячні елементи Малінкевич та ще 22 базові винаходи Польщі.
- **Пул `us`:** Електрична лампочка Томаса Едісона, літак братів Райт, телефон Александера Белла, конвеєр і автомобіль Model T Генрі Форда, громовідвід Бенджаміна Франкліна, фонограф, морзе-телеграф Семюела Морзе, ліфт Еліші Отіса, мікрохвильова піч, комп’ютерна миша Дугласа Енгельбарта, транзистор, мережа ARPANET/Інтернет, GPS, скафандр та місячний модуль «Аполлон», посудомийна машина Джозефіни Кокрейн, склоочисники Мері Андерсон, кевлар Стефані Кволек, компілятор Грейс Гоппер, рідинна ракета Роберта Годдарда, кінокамера.
- **Пул `ca`:** Інсулін (Фредерік Бантінг і Чарльз Бест), телефон (Александер Грем Белл), снігохід (Жозеф-Арман Бомбардьє), поясні часові пояси (Сендфорд Флемінг), баскетбол (Джеймс Нейсміт), космічний маніпулятор Canadarm, електрична плита Томаса Ахерна, гасова перегонка Абрахама Геснера, кіноформат IMAX, радіопередача голосу Реджинальда Фессендена, електронний мікроскоп у Торонто, пейджер, гумова підошва взуття, снігоприбирач Артура Сікарда, фарба для розмітки доріг, кардіостимулятор Джона Гоппса, рація Walkie-Talkie Дональда Хінгса, протез руки, інсулінова помпа.

### Ступінь 2. Винахідники країни та принцип дії їхніх розробок (Рівні 51–100, контрольні: 55, 60, 65, …, 100)
*Поєднання винахідника та приладу, фігурні пазли `3×2` (`showOutlines: true`), сортування за стихіями (`UI_SORTER_BINS`), 4-елементні хронологічні послідовності.*

### Ступінь 3. Тематичне поглиблення за науковими школами країни (Рівні 101–150, контрольні: 105, 110, 115, …, 150)
*Вибір серед схожих приладів і машин однієї галузі, пазли `3×2` без внутрішніх контурів (`showOutlines: false`), 3-й доказ у конверті (`sealed: true`).*

### Ступінь 4. Інженерні шедеври та маловідомі історії винаходів (Рівні 151–200, контрольні: 155, 160, 165, …, 200)
*Складніші завдання на поєднання деталей винаходу, фігурні пазли `3×3` (`mode: "board_shuffle"`, `showOutlines: false`) та 5-елементні хронологічні осі.*

### Ступінь 5. Вузькопрофільні технології та наскрізна хронологія країни (Рівні 201–250, контрольні: 205, 210, 215, …, 250)
*Складні науково-технічні поняття, точні дати та 5-елементні часові лінії еволюції інженерної думки обраної країни.*

## Рівень 1 — Перші великі винаходи країни (приклади пулів `ua` та `pl`, завдання T0001–T0005)
```json
[
  {
    "id": "T0001",
    "key": "home_inv:ua:puzzle_mriya",
    "only": ["ua"],
    "level": 1,
    "category": "home_aviation_space",
    "mechanic": "UI_TILE_PUZZLE",
    "grid": "2x2",
    "mode": "tray",
    "showOutlines": true,
    "prompt": {
      "uk": "Склади фігурний пазл найбільшого у світі транспортного літака, збудованого в Києві",
      "en": "Assemble the jigsaw puzzle of the world's largest cargo airplane, built in Kyiv",
      "pl": "Ułóż puzzle największego na świecie samolotu transportowego zbudowanego w Kijowie"
    },
    "images": [
      {
        "id": "inv_an225_mriya",
        "where": "puzzle",
        "kind": "object",
        "source": "commons",
        "describe": "Antonov An-225 Mriya six-engine cargo aircraft",
        "emoji": "✈️",
        "cue": true
      }
    ],
    "image": "inv_an225_mriya",
    "fallbackEmoji": "✈️",
    "caption": {
      "uk": "Літак Ан-225 «Мрія»",
      "en": "Antonov An-225 Mriya",
      "pl": "Samolot An-225 Mrija"
    },
    "initialOrder": [2, 3, 0, 1],
    "hints": [
      { "n": 1, "kind": "clue", "board": "pulse:tile_0", "text": { "uk": "Цей велетенський літак із шістьма двигунами створили київські авіаконструктори.", "en": "This giant six-engine airplane was created by Kyiv aircraft designers.", "pl": "Ten gigantyczny sześciosilnikowy samolot stworzyli kijowscy konstruktorzy lotniczy." } },
      { "n": 2, "kind": "strategy", "board": "arrow:tile_0->slot_0", "text": { "uk": "Постав верхній лівий фрагмент літака на місце за стрілкою.", "en": "Place the top-left piece of the airplane where the arrow points.", "pl": "Umieść lewy górny element samolotu w miejscu wskazanym strzałką." } },
      { "n": 3, "kind": "almost", "board": "ghost:answer", "text": { "uk": "На полі з’явився силует літака «Мрія» — доклади решту фрагментів.", "en": "The outline of the Mriya airplane appeared—place the remaining pieces.", "pl": "Na planszy pojawił się zarys samolotu Mrija — dołóż pozostałe elementy." } }
    ]
  },
  {
    "id": "T0002",
    "key": "home_inv:ua:mystery_helicopter",
    "only": ["ua"],
    "level": 1,
    "category": "home_aviation_space",
    "mechanic": "UI_MYSTERY_CASE",
    "caseTheme": "lab",
    "prompt": {
      "uk": "Відкрий валізу конструктора: який апарат спроєктував киянин Ігор Сікорський?",
      "en": "Open the engineer's case: which craft did Kyiv-born Igor Sikorsky design?",
      "pl": "Otwórz walizkę konstruktora: jaką maszynę zaprojektował kijowianin Igor Sikorski?"
    },
    "clues": [
      { "id": "clue_1", "emoji": "🌀", "label": { "uk": "Великий несучий гвинт над кабіною", "en": "Large main rotor above the cabin", "pl": "Duży wirnik nośny nad kabiną" } },
      { "id": "clue_2", "emoji": "⬆️", "label": { "uk": "Вертикальний зліт і посадка в одному місці", "en": "Vertical takeoff and landing in one spot", "pl": "Pionowy start i lądowanie w miejscu" } },
      { "id": "clue_3", "emoji": "🚁", "label": { "uk": "Хвостовий гвинт для рівноваги в повітрі", "en": "Tail rotor for balance in the air", "pl": "Śmigło ogonowe dla równowagi w powietrzu" } }
    ],
    "options": [
      { "id": "helicopter", "emoji": "🚁", "label": { "uk": "Гелікоптер", "en": "Helicopter", "pl": "Śmigłowiec" } },
      { "id": "mriya", "emoji": "✈️", "label": { "uk": "Літак Ан-225 «Мрія»", "en": "An-225 Mriya airplane", "pl": "Samolot An-225 Mrija" } },
      { "id": "tram", "emoji": "🚋", "label": { "uk": "Електричний трамвай", "en": "Electric tram", "pl": "Tramwaj elektryczny" } },
      { "id": "kerosene_lamp", "emoji": "🪔", "label": { "uk": "Гасова лампа", "en": "Kerosene lamp", "pl": "Lampa naftowa" } },
      { "id": "welding", "emoji": "⚡", "label": { "uk": "Підводне електрозварювання", "en": "Underwater electric welding", "pl": "Spawanie elektryczne pod wodą" } },
      { "id": "satellite", "emoji": "🛰️", "label": { "uk": "Штучний супутник Землі", "en": "Artificial Earth satellite", "pl": "Sztuczny satelita Ziemi" } },
      { "id": "xray_tube", "emoji": "🩻", "label": { "uk": "Рентгенівська трубка Пулюя", "en": "Puluj X-ray tube", "pl": "Lampa rentgenowska Puluja" } },
      { "id": "mesm", "emoji": "💻", "label": { "uk": "Комп’ютер МЕСМ", "en": "MESM computer", "pl": "Komputer MESM" } },
      { "id": "beehive", "emoji": "🐝", "label": { "uk": "Рамковий вулик", "en": "Movable-frame beehive", "pl": "Ul ramowy" } }
    ],
    "correctId": "helicopter",
    "hints": [
      { "n": 1, "kind": "clue", "board": "pulse:clue_1", "text": { "uk": "Цей літальний апарат тримається в повітрі завдяки лопатям, що крутяться згори.", "en": "This aircraft stays aloft thanks to blades spinning on top.", "pl": "Ten statek powietrzny utrzymuje się w powietrzu dzięki obracającym się na górze łopatom." } },
      { "n": 2, "kind": "strategy", "board": "pulse:clue_2,clue_3", "text": { "uk": "Він може зависати на одному місці в небі й сідати на дах будинку.", "en": "It can hover in one spot in the sky and land on a rooftop.", "pl": "Potrafi zawisnąć w jednym miejscu na niebie i lądować na dachu budynku." } },
      { "n": 3, "kind": "almost", "board": "narrow:4", "text": { "uk": "Ми залишили чотири варіанти — обери гелікоптер Ігоря Сікорського.", "en": "We kept four options—pick Igor Sikorsky's helicopter.", "pl": "Zostawiliśmy cztery opcje — wybierz śmigłowiec Igora Sikorskiego." } }
    ]
  },
  {
    "id": "T0003",
    "key": "home_inv:pl:puzzle_kerosene_lamp",
    "only": ["pl"],
    "level": 1,
    "category": "home_medicine_chemistry",
    "mechanic": "UI_TILE_PUZZLE",
    "grid": "2x2",
    "mode": "tray",
    "showOutlines": true,
    "prompt": {
      "uk": "Склади фігурний пазл гасової лампи, яку винайшов Ігнацій Лукасевич у 1853 році",
      "en": "Assemble the jigsaw puzzle of the kerosene lamp invented by Ignacy Łukasiewicz in 1853",
      "pl": "Ułóż puzzle lampy naftowej wynalezionej przez Ignacego Łukasiewicza w 1853 roku"
    },
    "images": [
      {
        "id": "inv_pl_kerosene_lamp",
        "where": "puzzle",
        "kind": "object",
        "source": "commons",
        "describe": "Ignacy Lukasiewicz 1853 prototype kerosene lamp",
        "emoji": "🪔",
        "cue": true
      }
    ],
    "image": "inv_pl_kerosene_lamp",
    "fallbackEmoji": "🪔",
    "caption": {
      "uk": "Гасова лампа Ігнація Лукасевича",
      "en": "Ignacy Łukasiewicz's kerosene lamp",
      "pl": "Lampa naftowa Ignacego Łukasiewicza"
    },
    "initialOrder": [3, 0, 2, 1],
    "hints": [
      { "n": 1, "kind": "clue", "board": "pulse:tile_0", "text": { "uk": "Ця лампа зі скляним циліндром спалювала очищену нафту й давала яскраве рівне світло.", "en": "This lamp with a glass chimney burned refined petroleum and gave bright steady light.", "pl": "Ta lampa ze szklanym kominkiem spalała oczyszczoną ropę i dawała jasne, równe światło." } },
      { "n": 2, "kind": "strategy", "board": "arrow:tile_0->slot_0", "text": { "uk": "Постав верхній лівий фрагмент лампи на місце за стрілкою.", "en": "Place the top-left piece of the lamp where the arrow points.", "pl": "Umieść lewy górny element lampy w miejscu wskazanym strzałką." } },
      { "n": 3, "kind": "almost", "board": "ghost:answer", "text": { "uk": "На полі з’явився силует гасової лампи — доклади фрагменти.", "en": "The outline of the kerosene lamp appeared—place the pieces.", "pl": "Na planszy pojawił się zarys lampy naftowej — dołóż elementy." } }
    ]
  },
  {
    "id": "T0004",
    "key": "home_inv:pl:mystery_czochralski",
    "only": ["pl"],
    "level": 1,
    "category": "home_it_optics",
    "mechanic": "UI_MYSTERY_CASE",
    "caseTheme": "lab",
    "prompt": {
      "uk": "Відкрий валізу лабораторії: яке відкриття Яна Чохральського працює у кожному смартфоні?",
      "en": "Open the laboratory case: which discovery by Jan Czochralski works inside every smartphone?",
      "pl": "Otwórz walizkę laboratorium: jakie odkrycie Jana Czochralskiego działa w każdym smartfonie?"
    },
    "clues": [
      { "id": "clue_1", "emoji": "🧪", "label": { "uk": "Розплавлений кремній у тиглі", "en": "Molten silicon in a crucible", "pl": "Stopiony krzem w tyglu" } },
      { "id": "clue_2", "emoji": "💎", "label": { "uk": "Ідеально чистий циліндричний кристал", "en": "Ultra-pure cylindrical crystal", "pl": "Idealnie czysty cylindryczny kryształ" } },
      { "id": "clue_3", "emoji": "📱", "label": { "uk": "Основа всіх мікрочипів і процесорів", "en": "Foundation of all microchips and processors", "pl": "Podstawa wszystkich mikroprocesorów" } }
    ],
    "options": [
      { "id": "czochralski_crystal", "emoji": "💎", "label": { "uk": "Вирощування монокристалів кремнію", "en": "Growing silicon single crystals", "pl": "Hodowla monokryształów krzemu" } },
      { "id": "kerosene_lamp", "emoji": "🪔", "label": { "uk": "Гасова лампа", "en": "Kerosene lamp", "pl": "Lampa naftowa" } },
      { "id": "vitamins", "emoji": "🍊", "label": { "uk": "Відкриття вітамінів", "en": "Discovery of vitamins", "pl": "Odkrycie witamin" } },
      { "id": "mine_detector", "emoji": "📡", "label": { "uk": "Ручний міношукач", "en": "Handheld mine detector", "pl": "Ręczny wykrywacz min" } },
      { "id": "welded_bridge", "emoji": "🌉", "label": { "uk": "Перший зварний міст", "en": "First welded bridge", "pl": "Pierwszy most spawany" } },
      { "id": "lunar_rover_wheels", "emoji": "🛞", "label": { "uk": "Колеса місячного ровера", "en": "Lunar rover wheels", "pl": "Koła łazika księżycowego" } },
      { "id": "pleograph", "emoji": "🎞️", "label": { "uk": "Кіноапарат плеограф", "en": "Pleograph film camera", "pl": "Pleograf — kamera filmowa" } },
      { "id": "liquid_air", "emoji": "❄️", "label": { "uk": "Зрідження кисню й азоту", "en": "Liquefaction of oxygen and nitrogen", "pl": "Skroplenie tlenu i azotu" } },
      { "id": "wipers", "emoji": "🚗", "label": { "uk": "Автомобільні склоочисники", "en": "Windshield wipers", "pl": "Wycieraczki samochodowe" } }
    ],
    "correctId": "czochralski_crystal",
    "hints": [
      { "n": 1, "kind": "clue", "board": "pulse:clue_1", "text": { "uk": "У 1916 році хімік занурив перо в розплавлений метал і витягнув тонкий кристал.", "en": "In 1916 the chemist dipped a nib into molten metal and pulled out a thin single crystal.", "pl": "W 1916 roku chemik zanurzył stalówkę w stopionym metalu i wyciągnął cienki monokryształ." } },
      { "n": 2, "kind": "strategy", "board": "pulse:clue_2,clue_3", "text": { "uk": "Сьогодні за методом Чохральського вирощують кремнієві зливки для всієї електроніки світу.", "en": "Today the Czochralski method grows silicon ingots for electronics worldwide.", "pl": "Dziś metodą Czochralskiego hoduje się krzemowe walce dla całej światowej elektroniki." } },
      { "n": 3, "kind": "almost", "board": "narrow:4", "text": { "uk": "Залишилося чотири картки — обери вирощування монокристалів кремнію.", "en": "Four cards remain—pick growing silicon single crystals.", "pl": "Zostały cztery karty — wybierz hodowlę monokryształów krzemu." } }
    ]
  },
  {
    "id": "T0005",
    "key": "home_inv:ua:chrono_lamp_tram_mriya",
    "only": ["ua"],
    "level": 1,
    "category": "home_aviation_space",
    "mechanic": "UI_CHRONO_SEQUENCE",
    "prompt": {
      "uk": "Розстав українські винаходи на часовій лінії: від найдавнішого до найновішого",
      "en": "Place Ukrainian inventions on the timeline from earliest to latest",
      "pl": "Ułóż ukraińskie wynalazki na osi czasu: od najdawniejszego do najnowszego"
    },
    "timelineTheme": "history_portal",
    "ends": {
      "uk": ["Найдавніше", "Найновіше"],
      "en": ["Earliest", "Latest"],
      "pl": ["Najdawniej", "Najnowsze"]
    },
    "cards": [
      { "id": "kerosene_lamp", "emoji": "🪔", "label": { "uk": "Гасова лампа (1853)", "en": "Kerosene lamp (1853)", "pl": "Lampa naftowa (1853)" } },
      { "id": "tram", "emoji": "🚋", "label": { "uk": "Електричний трамвай (1880)", "en": "Electric tram (1880)", "pl": "Tramwaj elektryczny (1880)" } },
      { "id": "mriya", "emoji": "✈️", "label": { "uk": "Літак Ан-225 «Мрія» (1988)", "en": "An-225 Mriya airplane (1988)", "pl": "Samolot An-225 Mrija (1988)" } }
    ],
    "initial": ["mriya", "kerosene_lamp", "tram"],
    "hints": [
      { "n": 1, "kind": "clue", "board": null, "text": { "uk": "Подивися на роки створення: спочатку з’явилося гасове освітлення, потім рейковий транспорт, а згодом велетенський літак.", "en": "Look at the years: first came kerosene lighting, then rail transport, and later a giant airplane.", "pl": "Spójrz na lata: najpierw pojawiło się oświetlenie naftowe, potem transport szynowy, a później gigantyczny samolot." } },
      { "n": 2, "kind": "strategy", "board": null, "text": { "uk": "Гасова лампа освітлювала Львів ще до появи електричних трамваїв.", "en": "The kerosene lamp lit Lviv even before electric trams appeared.", "pl": "Lampa naftowa oświetlała Lwów jeszcze przed pojawieniem się tramwajów elektrycznych." } },
      { "n": 3, "kind": "almost", "board": "pulse:slot_1,kerosene_lamp", "text": { "uk": "На перше місце найдавнішого винаходу стає гасова лампа.", "en": "The kerosene lamp goes into the first, earliest slot.", "pl": "Na pierwsze, najdawniejsze miejsce trafia lampa naftowa." } }
    ]
  }
]
```