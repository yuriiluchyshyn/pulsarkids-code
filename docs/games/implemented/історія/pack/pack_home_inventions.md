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

## Рівень 1 — Перші великі винаходи країни (`ua`, `pl`)
```json
[
  {
    "id": "T0001",
    "key": "home_inv:ua:puzzle_mriya",
    "only": [
      "ua"
    ],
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
      "uk": "Літак «Мрія»",
      "en": "The Mriya aeroplane",
      "pl": "Samolot Mrija"
    },
    "initialOrder": [
      2,
      3,
      0,
      1
    ],
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:tile_0",
        "text": {
          "uk": "Цей велетенський літак із шістьма двигунами створили київські авіаконструктори.",
          "en": "This giant six-engine airplane was created by Kyiv aircraft designers.",
          "pl": "Ten gigantyczny sześciosilnikowy samolot stworzyli kijowscy konstruktorzy lotniczy."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "arrow:tile_0->slot_0",
        "text": {
          "uk": "Постав верхній лівий фрагмент літака на місце за стрілкою.",
          "en": "Place the top-left piece of the airplane where the arrow points.",
          "pl": "Umieść lewy górny element samolotu w miejscu wskazanym strzałką."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "ghost:answer",
        "text": {
          "uk": "На полі з’явився силует літака «Мрія» — доклади решту фрагментів.",
          "en": "The outline of the Mriya airplane appeared—place the remaining pieces.",
          "pl": "Na planszy pojawił się zarys samolotu Mrija — dołóż pozostałe elementy."
        }
      }
    ]
  },
  {
    "id": "T0002",
    "key": "home_inv:ua:mystery_helicopter",
    "only": [
      "ua"
    ],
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
      {
        "id": "clue_1",
        "emoji": "🌀",
        "label": {
          "uk": "Великий несучий гвинт над кабіною",
          "en": "Large main rotor above the cabin",
          "pl": "Duży wirnik nośny nad kabiną"
        }
      },
      {
        "id": "clue_2",
        "emoji": "⬆️",
        "label": {
          "uk": "Вертикальний зліт і посадка в одному місці",
          "en": "Vertical takeoff and landing in one spot",
          "pl": "Pionowy start i lądowanie w miejscu"
        }
      },
      {
        "id": "clue_3",
        "emoji": "🚁",
        "label": {
          "uk": "Хвостовий гвинт для рівноваги в повітрі",
          "en": "Tail rotor for balance in the air",
          "pl": "Śmigło ogonowe dla równowagi w powietrzu"
        }
      }
    ],
    "options": [
      {
        "id": "helicopter",
        "emoji": "🚁",
        "label": {
          "uk": "Гелікоптер Сікорського",
          "en": "Sikorsky’s helicopter",
          "pl": "Śmigłowiec Sikorskiego"
        }
      },
      {
        "id": "mriya",
        "emoji": "✈️",
        "label": {
          "uk": "Літак «Мрія»",
          "en": "The Mriya aeroplane",
          "pl": "Samolot Mrija"
        }
      },
      {
        "id": "tram",
        "emoji": "🚋",
        "label": {
          "uk": "Перший електричний трамвай Києва",
          "en": "Kyiv’s first electric tram",
          "pl": "Pierwszy tramwaj elektryczny w Kijowie"
        }
      },
      {
        "id": "kerosene_lamp",
        "emoji": "🪔",
        "label": {
          "uk": "Гасова лампа Лукасевича",
          "en": "Łukasiewicz’s kerosene lamp",
          "pl": "Lampa naftowa Łukasiewicza"
        }
      },
      {
        "id": "welding",
        "emoji": "⚡",
        "label": {
          "uk": "Зварний міст Патона",
          "en": "Paton’s welded bridge",
          "pl": "Spawany most Patona"
        }
      },
      {
        "id": "kinetoscope",
        "emoji": "🎥",
        "label": {
          "uk": "Кіноапарат Тимченка",
          "en": "Tymchenko’s film machine",
          "pl": "Aparat filmowy Tymczenki"
        }
      },
      {
        "id": "xray_tube",
        "emoji": "🩻",
        "label": {
          "uk": "Лампа Пулюя",
          "en": "The Puluj lamp",
          "pl": "Lampa Puluja"
        }
      },
      {
        "id": "mesm",
        "emoji": "💻",
        "label": {
          "uk": "МЕСМ — перший комп’ютер під Києвом",
          "en": "MESM, the first computer near Kyiv",
          "pl": "MESM — pierwszy komputer pod Kijowem"
        }
      },
      {
        "id": "beehive",
        "emoji": "🐝",
        "label": {
          "uk": "Рамковий вулик Прокоповича",
          "en": "Prokopovych’s frame beehive",
          "pl": "Ul ramowy Prokopowycza"
        }
      }
    ],
    "correctId": "helicopter",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:clue_1",
        "text": {
          "uk": "Цей літальний апарат тримається в повітрі завдяки лопатям, що крутяться згори.",
          "en": "This aircraft stays aloft thanks to blades spinning on top.",
          "pl": "Ten statek powietrzny utrzymuje się w powietrzu dzięki obracającym się na górze łopatom."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "pulse:clue_2,clue_3",
        "text": {
          "uk": "Він може зависати на одному місці в небі й сідати на дах будинку.",
          "en": "It can hover in one spot in the sky and land on a rooftop.",
          "pl": "Potrafi zawisnąć w jednym miejscu na niebie i lądować na dachu budynku."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Ми залишили чотири варіанти — обери гелікоптер Ігоря Сікорського.",
          "en": "We kept four options—pick Igor Sikorsky's helicopter.",
          "pl": "Zostawiliśmy cztery opcje — wybierz śmigłowiec Igora Sikorskiego."
        }
      }
    ]
  },
  {
    "id": "T0003",
    "key": "home_inv:pl:puzzle_kerosene_lamp",
    "only": [
      "pl"
    ],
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
      "uk": "Гасова лампа Лукасевича",
      "en": "Łukasiewicz’s kerosene lamp",
      "pl": "Lampa naftowa Łukasiewicza"
    },
    "initialOrder": [
      3,
      0,
      2,
      1
    ],
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:tile_0",
        "text": {
          "uk": "Ця лампа зі скляним циліндром спалювала очищену нафту й давала яскраве рівне світло.",
          "en": "This lamp with a glass chimney burned refined petroleum and gave bright steady light.",
          "pl": "Ta lampa ze szklanym kominkiem spalała oczyszczoną ropę i dawała jasne, równe światło."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "arrow:tile_0->slot_0",
        "text": {
          "uk": "Постав верхній лівий фрагмент лампи на місце за стрілкою.",
          "en": "Place the top-left piece of the lamp where the arrow points.",
          "pl": "Umieść lewy górny element lampy w miejscu wskazanym strzałką."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "ghost:answer",
        "text": {
          "uk": "На полі з’явився силует гасової лампи — доклади фрагменти.",
          "en": "The outline of the kerosene lamp appeared—place the pieces.",
          "pl": "Na planszy pojawił się zarys lampy naftowej — dołóż elementy."
        }
      }
    ]
  },
  {
    "id": "T0004",
    "key": "home_inv:pl:mystery_czochralski",
    "only": [
      "pl"
    ],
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
      {
        "id": "clue_1",
        "emoji": "🧪",
        "label": {
          "uk": "Розплавлений кремній у тиглі",
          "en": "Molten silicon in a crucible",
          "pl": "Stopiony krzem w tyglu"
        }
      },
      {
        "id": "clue_2",
        "emoji": "💎",
        "label": {
          "uk": "Ідеально чистий циліндричний кристал",
          "en": "Ultra-pure cylindrical crystal",
          "pl": "Idealnie czysty cylindryczny kryształ"
        }
      },
      {
        "id": "clue_3",
        "emoji": "📱",
        "label": {
          "uk": "Основа всіх мікрочипів і процесорів",
          "en": "Foundation of all microchips and processors",
          "pl": "Podstawa wszystkich mikroprocesorów"
        }
      }
    ],
    "options": [
      {
        "id": "czochralski_crystal",
        "emoji": "💎",
        "label": {
          "uk": "Метод Чохральського",
          "en": "The Czochralski method",
          "pl": "Metoda Czochralskiego"
        }
      },
      {
        "id": "kerosene_lamp",
        "emoji": "🪔",
        "label": {
          "uk": "Гасова лампа Лукасевича",
          "en": "Łukasiewicz’s kerosene lamp",
          "pl": "Lampa naftowa Łukasiewicza"
        }
      },
      {
        "id": "vitamins",
        "emoji": "🍊",
        "label": {
          "uk": "Вітаміни",
          "en": "Vitamins",
          "pl": "Witaminy"
        }
      },
      {
        "id": "mine_detector",
        "emoji": "📡",
        "label": {
          "uk": "Міношукач Косацького",
          "en": "Kosacki’s mine detector",
          "pl": "Wykrywacz min Kosackiego"
        }
      },
      {
        "id": "welded_bridge",
        "emoji": "🌉",
        "label": {
          "uk": "Перший зварний дорожній міст",
          "en": "The first welded road bridge",
          "pl": "Pierwszy spawany most drogowy"
        }
      },
      {
        "id": "lunar_rover_wheels",
        "emoji": "🛞",
        "label": {
          "uk": "Місячний автомобіль",
          "en": "The lunar rover",
          "pl": "Łazik księżycowy"
        }
      },
      {
        "id": "walkie_talkie",
        "emoji": "📻",
        "label": {
          "uk": "Переносна рація",
          "en": "The walkie-talkie",
          "pl": "Krótkofalówka"
        }
      },
      {
        "id": "liquid_air",
        "emoji": "❄️",
        "label": {
          "uk": "Скраплене повітря",
          "en": "Liquid air",
          "pl": "Skroplone powietrze"
        }
      },
      {
        "id": "typhus_vaccine",
        "emoji": "🧫",
        "label": {
          "uk": "Щеплення від висипного тифу",
          "en": "The typhus vaccine",
          "pl": "Szczepionka przeciw tyfusowi"
        }
      }
    ],
    "correctId": "czochralski_crystal",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:clue_1",
        "text": {
          "uk": "У 1916 році хімік занурив перо в розплавлений метал і витягнув тонкий кристал.",
          "en": "In 1916 the chemist dipped a nib into molten metal and pulled out a thin single crystal.",
          "pl": "W 1916 roku chemik zanurzył stalówkę w stopionym metalu i wyciągnął cienki monokryształ."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "pulse:clue_2,clue_3",
        "text": {
          "uk": "Сьогодні за методом Чохральського вирощують кремнієві зливки для всієї електроніки світу.",
          "en": "Today the Czochralski method grows silicon ingots for electronics worldwide.",
          "pl": "Dziś metodą Czochralskiego hoduje się krzemowe walce dla całej światowej elektroniki."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — обери метод Чохральського.",
          "en": "Four cards remain—pick the Czochralski method.",
          "pl": "Zostały cztery karty — wybierz metodę Czochralskiego."
        }
      }
    ]
  },
  {
    "id": "T0005",
    "key": "home_inv:ua:chrono_lamp_tram_mriya",
    "only": [
      "ua"
    ],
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
        "id": "kerosene_lamp",
        "emoji": "🪔",
        "label": {
          "uk": "Гасова лампа Лукасевича",
          "en": "Łukasiewicz’s kerosene lamp",
          "pl": "Lampa naftowa Łukasiewicza"
        }
      },
      {
        "id": "tram",
        "emoji": "🚋",
        "label": {
          "uk": "Перший електричний трамвай Києва",
          "en": "Kyiv’s first electric tram",
          "pl": "Pierwszy tramwaj elektryczny w Kijowie"
        }
      },
      {
        "id": "mriya",
        "emoji": "✈️",
        "label": {
          "uk": "Літак «Мрія»",
          "en": "The Mriya aeroplane",
          "pl": "Samolot Mrija"
        }
      }
    ],
    "initial": [
      "mriya",
      "kerosene_lamp",
      "tram"
    ],
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Подивися на роки створення: спочатку з’явилося гасове освітлення, потім рейковий транспорт, а згодом велетенський літак.",
          "en": "Look at the years: first came kerosene lighting, then rail transport, and later a giant airplane.",
          "pl": "Spójrz na lata: najpierw pojawiło się oświetlenie naftowe, potem transport szynowy, a później gigantyczny samolot."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Гасова лампа освітлювала Львів ще до появи електричних трамваїв.",
          "en": "The kerosene lamp lit Lviv even before electric trams appeared.",
          "pl": "Lampa naftowa oświetlała Lwów jeszcze przed pojawieniem się tramwajów elektrycznych."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:slot_1,kerosene_lamp",
        "text": {
          "uk": "На перше місце найдавнішого винаходу стає гасова лампа.",
          "en": "The kerosene lamp goes into the first, earliest slot.",
          "pl": "Na pierwsze, najdawniejsze miejsce trafia lampa naftowa."
        }
      }
    ]
  }
]
```

## Рівень 1 — 🇺🇦 перші великі винаходи
```json
[
  {
    "id": "T0006",
    "key": "home_inv:ua:mystery_welding",
    "only": [
      "ua"
    ],
    "level": 1,
    "category": "home_aviation_space",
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
        "emoji": "🌉",
        "label": {
          "uk": "Міст через Дніпро",
          "en": "A bridge across the Dnipro",
          "pl": "Most na Dnieprze"
        }
      },
      {
        "id": "clue_2",
        "emoji": "⚡",
        "label": {
          "uk": "Автоматичне зварювання",
          "en": "Automatic welding",
          "pl": "Spawanie automatyczne"
        }
      },
      {
        "id": "clue_3",
        "emoji": "🔩",
        "label": {
          "uk": "Сталеві балки",
          "en": "Steel beams",
          "pl": "Stalowe belki"
        }
      }
    ],
    "options": [
      {
        "id": "mriya",
        "img": "things/inv_mriya",
        "emoji": "✈️",
        "label": {
          "uk": "Літак «Мрія»",
          "en": "The Mriya aeroplane",
          "pl": "Samolot Mrija"
        }
      },
      {
        "id": "welding",
        "img": "things/inv_welding",
        "emoji": "🌉",
        "label": {
          "uk": "Зварний міст Патона",
          "en": "Paton’s welded bridge",
          "pl": "Spawany most Patona"
        }
      },
      {
        "id": "kinetoscope",
        "img": "things/inv_cinema",
        "emoji": "🎥",
        "label": {
          "uk": "Кіноапарат Тимченка",
          "en": "Tymchenko’s film machine",
          "pl": "Aparat filmowy Tymczenki"
        }
      },
      {
        "id": "beehive",
        "emoji": "🐝",
        "label": {
          "uk": "Рамковий вулик Прокоповича",
          "en": "Prokopovych’s frame beehive",
          "pl": "Ul ramowy Prokopowycza"
        }
      },
      {
        "id": "mesm",
        "emoji": "💻",
        "label": {
          "uk": "МЕСМ — перший комп’ютер під Києвом",
          "en": "MESM, the first computer near Kyiv",
          "pl": "MESM — pierwszy komputer pod Kijowem"
        }
      },
      {
        "id": "tram",
        "img": "things/inv_tram",
        "emoji": "🚋",
        "label": {
          "uk": "Перший електричний трамвай Києва",
          "en": "Kyiv’s first electric tram",
          "pl": "Pierwszy tramwaj elektryczny w Kijowie"
        }
      },
      {
        "id": "helicopter",
        "img": "things/inv_helicopter",
        "emoji": "🚁",
        "label": {
          "uk": "Гелікоптер Сікорського",
          "en": "Sikorsky’s helicopter",
          "pl": "Śmigłowiec Sikorskiego"
        }
      },
      {
        "id": "xray_tube",
        "img": "things/inv_xray",
        "emoji": "🩻",
        "label": {
          "uk": "Лампа Пулюя",
          "en": "The Puluj lamp",
          "pl": "Lampa Puluja"
        }
      },
      {
        "id": "kerosene_lamp",
        "img": "things/inv_kerosene",
        "emoji": "🪔",
        "label": {
          "uk": "Гасова лампа Лукасевича",
          "en": "Łukasiewicz’s kerosene lamp",
          "pl": "Lampa naftowa Łukasiewicza"
        }
      }
    ],
    "correctId": "welding",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:clue_1",
        "text": {
          "uk": "Сталеві частини цього мосту з’єднали зварюванням.",
          "en": "The steel parts of this bridge were joined by welding.",
          "pl": "Stalowe części tego mostu połączono spawaniem."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "pulse:clue_2,clue_3",
        "text": {
          "uk": "У 1953 році він став першим у світі великим суцільнозварним мостом.",
          "en": "In 1953 it became the world’s first large all-welded bridge.",
          "pl": "W 1953 roku stał się pierwszym na świecie dużym mostem w całości spawanym."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Зварний міст Патона.",
          "en": "Four cards are left — Paton’s welded bridge is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Spawany most Patona."
        }
      }
    ]
  },
  {
    "id": "T0007",
    "key": "home_inv:ua:mystery_kinetoscope",
    "only": [
      "ua"
    ],
    "level": 1,
    "category": "home_communication",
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
        "emoji": "🐌",
        "label": {
          "uk": "Механізм «равлик»",
          "en": "A snail-shaped mechanism",
          "pl": "Mechanizm „ślimak”"
        }
      },
      {
        "id": "clue_3",
        "emoji": "🏙️",
        "label": {
          "uk": "Одеса",
          "en": "Odesa",
          "pl": "Odessa"
        }
      }
    ],
    "options": [
      {
        "id": "mesm",
        "emoji": "💻",
        "label": {
          "uk": "МЕСМ — перший комп’ютер під Києвом",
          "en": "MESM, the first computer near Kyiv",
          "pl": "MESM — pierwszy komputer pod Kijowem"
        }
      },
      {
        "id": "welding",
        "img": "things/inv_welding",
        "emoji": "🌉",
        "label": {
          "uk": "Зварний міст Патона",
          "en": "Paton’s welded bridge",
          "pl": "Spawany most Patona"
        }
      },
      {
        "id": "cholera_vaccine",
        "img": "things/inv_vaccine",
        "emoji": "💉",
        "label": {
          "uk": "Щеплення від холери",
          "en": "The cholera vaccine",
          "pl": "Szczepionka przeciw cholerze"
        }
      },
      {
        "id": "mriya",
        "img": "things/inv_mriya",
        "emoji": "✈️",
        "label": {
          "uk": "Літак «Мрія»",
          "en": "The Mriya aeroplane",
          "pl": "Samolot Mrija"
        }
      },
      {
        "id": "kinetoscope",
        "img": "things/inv_cinema",
        "emoji": "🎥",
        "label": {
          "uk": "Кіноапарат Тимченка",
          "en": "Tymchenko’s film machine",
          "pl": "Aparat filmowy Tymczenki"
        }
      },
      {
        "id": "beehive",
        "emoji": "🐝",
        "label": {
          "uk": "Рамковий вулик Прокоповича",
          "en": "Prokopovych’s frame beehive",
          "pl": "Ul ramowy Prokopowycza"
        }
      },
      {
        "id": "helicopter",
        "img": "things/inv_helicopter",
        "emoji": "🚁",
        "label": {
          "uk": "Гелікоптер Сікорського",
          "en": "Sikorsky’s helicopter",
          "pl": "Śmigłowiec Sikorskiego"
        }
      },
      {
        "id": "kerosene_lamp",
        "img": "things/inv_kerosene",
        "emoji": "🪔",
        "label": {
          "uk": "Гасова лампа Лукасевича",
          "en": "Łukasiewicz’s kerosene lamp",
          "pl": "Lampa naftowa Łukasiewicza"
        }
      },
      {
        "id": "tram",
        "img": "things/inv_tram",
        "emoji": "🚋",
        "label": {
          "uk": "Перший електричний трамвай Києва",
          "en": "Kyiv’s first electric tram",
          "pl": "Pierwszy tramwaj elektryczny w Kijowie"
        }
      }
    ],
    "correctId": "kinetoscope",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:clue_1",
        "text": {
          "uk": "Цей механік працював в Одесі.",
          "en": "This mechanic worked in Odesa.",
          "pl": "Ten mechanik pracował w Odessie."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "pulse:clue_2,clue_3",
        "text": {
          "uk": "Його апарат показував картинки, що рухаються, уже в 1893 році.",
          "en": "His machine showed moving pictures as early as 1893.",
          "pl": "Jego aparat pokazywał ruchome obrazy już w 1893 roku."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Кіноапарат Тимченка.",
          "en": "Four cards are left — Tymchenko’s film machine is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Aparat filmowy Tymczenki."
        }
      }
    ]
  },
  {
    "id": "T0008",
    "key": "home_inv:ua:match_beehive_cholera_vaccine_xray_tube",
    "only": [
      "ua"
    ],
    "level": 1,
    "category": "home_medicine_chemistry",
    "mechanic": "UI_DRAG_MATCH",
    "prompt": {
      "uk": "З’єднай кожен винахід із тим, хто чи де його придумав",
      "en": "Match each invention with who or where it was thought up",
      "pl": "Połącz każdy wynalazek z tym, kto lub gdzie go wymyślił"
    },
    "items": [
      {
        "id": "cholera_vaccine",
        "emoji": "💉",
        "label": {
          "uk": "Щеплення від холери",
          "en": "The cholera vaccine",
          "pl": "Szczepionka przeciw cholerze"
        }
      },
      {
        "id": "beehive",
        "emoji": "🐝",
        "label": {
          "uk": "Рамковий вулик Прокоповича",
          "en": "Prokopovych’s frame beehive",
          "pl": "Ul ramowy Prokopowycza"
        }
      },
      {
        "id": "xray_tube",
        "emoji": "🩻",
        "label": {
          "uk": "Лампа Пулюя",
          "en": "The Puluj lamp",
          "pl": "Lampa Puluja"
        }
      }
    ],
    "slots": [
      {
        "id": "slot_xray_tube",
        "emoji": "💡",
        "label": {
          "uk": "Іван Пулюй, Прага",
          "en": "Ivan Puluj, Prague",
          "pl": "Iwan Puluj, Praga"
        }
      },
      {
        "id": "slot_cholera_vaccine",
        "emoji": "💉",
        "label": {
          "uk": "Володимир Хавкін, уродженець Одеси",
          "en": "Waldemar Haffkine, born in Odesa",
          "pl": "Włodzimierz Haffkine, urodzony w Odessie"
        }
      },
      {
        "id": "slot_beehive",
        "emoji": "🐝",
        "label": {
          "uk": "Петро Прокопович",
          "en": "Petro Prokopovych",
          "pl": "Petro Prokopowycz"
        }
      }
    ],
    "pairs": {
      "cholera_vaccine": "slot_cholera_vaccine",
      "beehive": "slot_beehive",
      "xray_tube": "slot_xray_tube"
    },
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Згадай, хто придумав кожну річ і в якому місті.",
          "en": "Think who thought up each thing and in which city.",
          "pl": "Pomyśl, kto wymyślił każdą rzecz i w jakim mieście."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей учений народився в Одесі.",
          "en": "This scientist was born in Odesa.",
          "pl": "Ten uczony urodził się w Odessie."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:cholera_vaccine,slot_cholera_vaccine",
        "text": {
          "uk": "Перша пара світиться: Щеплення від холери — Володимир Хавкін, уродженець Одеси.",
          "en": "The first pair is glowing: The cholera vaccine — Waldemar Haffkine, born in Odesa.",
          "pl": "Pierwsza para świeci: Szczepionka przeciw cholerze — Włodzimierz Haffkine, urodzony w Odessie."
        }
      }
    ]
  },
  {
    "id": "T0009",
    "key": "home_inv:ua:sort_mesm",
    "only": [
      "ua"
    ],
    "level": 1,
    "category": "home_communication",
    "mechanic": "UI_SORTER_BINS",
    "prompt": {
      "uk": "У яку скриньку покласти картку «МЕСМ — перший комп’ютер під Києвом»?",
      "en": "Which box does the card “MESM, the first computer near Kyiv” go in?",
      "pl": "Do którego pudełka włożyć kartę „MESM — pierwszy komputer pod Kijowem”?"
    },
    "item": {
      "id": "mesm",
      "emoji": "💻",
      "label": {
        "uk": "МЕСМ — перший комп’ютер під Києвом",
        "en": "MESM, the first computer near Kyiv",
        "pl": "MESM — pierwszy komputer pod Kijowem"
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
          "uk": "Наука й медицина",
          "en": "Science and medicine",
          "pl": "Nauka i medycyna"
        }
      },
      {
        "id": "home",
        "emoji": "🏠",
        "label": {
          "uk": "Дім, побут і дозвілля",
          "en": "Home, everyday life and fun",
          "pl": "Dom, życie codzienne i rozrywka"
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
          "uk": "Ця обчислювальна машина займала цілу кімнату.",
          "en": "This computing machine filled a whole room.",
          "pl": "Ta maszyna licząca zajmowała cały pokój."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Її запустили під Києвом у 1951 році — першою в континентальній Європі.",
          "en": "It was started near Kyiv in 1951, the first in continental Europe.",
          "pl": "Uruchomiono ją pod Kijowem w 1951 roku jako pierwszą w Europie kontynentalnej."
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
  },
  {
    "id": "T0010",
    "key": "home_inv:ua:chrono_beehive_tram_welding",
    "only": [
      "ua"
    ],
    "level": 1,
    "category": "home_everyday",
    "mechanic": "UI_CHRONO_SEQUENCE",
    "prompt": {
      "uk": "Розстав винаходи України на часовій лінії: від найдавнішого до найновішого",
      "en": "Place the inventions of Ukraine on the timeline from the earliest to the latest",
      "pl": "Ułóż wynalazki Ukrainy na osi czasu: od najdawniejszego do najnowszego"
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
        "id": "beehive",
        "emoji": "🐝",
        "label": {
          "uk": "Рамковий вулик Прокоповича",
          "en": "Prokopovych’s frame beehive",
          "pl": "Ul ramowy Prokopowycza"
        }
      },
      {
        "id": "tram",
        "emoji": "🚋",
        "label": {
          "uk": "Перший електричний трамвай Києва",
          "en": "Kyiv’s first electric tram",
          "pl": "Pierwszy tramwaj elektryczny w Kijowie"
        }
      },
      {
        "id": "welding",
        "emoji": "🌉",
        "label": {
          "uk": "Зварний міст Патона",
          "en": "Paton’s welded bridge",
          "pl": "Spawany most Patona"
        }
      }
    ],
    "initial": [
      "beehive",
      "welding",
      "tram"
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
          "uk": "Роки винаходу: Рамковий вулик Прокоповича — 1814, Зварний міст Патона — 1953, Перший електричний трамвай Києва — 1892.",
          "en": "Years of invention: Prokopovych’s frame beehive — 1814, Paton’s welded bridge — 1953, Kyiv’s first electric tram — 1892.",
          "pl": "Lata wynalezienia: Ul ramowy Prokopowycza — 1814, Spawany most Patona — 1953, Pierwszy tramwaj elektryczny w Kijowie — 1892."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:slot_1,beehive",
        "text": {
          "uk": "Перша картка на осі — Рамковий вулик Прокоповича.",
          "en": "The first card on the timeline is Prokopovych’s frame beehive.",
          "pl": "Pierwsza karta na osi to Ul ramowy Prokopowycza."
        }
      }
    ]
  }
]
```

## Рівень 2 — 🇺🇦 Ракета Р-7 Корольова
```json
[
  {
    "id": "T0011",
    "key": "home_inv:ua:mystery_korolov_rocket",
    "only": [
      "ua"
    ],
    "level": 2,
    "category": "home_aviation_space",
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
        "emoji": "🚀",
        "label": {
          "uk": "Пучок із п’яти ракетних блоків",
          "en": "A bundle of five rocket blocks",
          "pl": "Pęk pięciu bloków rakiety"
        }
      },
      {
        "id": "clue_2",
        "emoji": "🛰️",
        "label": {
          "uk": "Перший супутник",
          "en": "The first satellite",
          "pl": "Pierwszy satelita"
        }
      },
      {
        "id": "clue_3",
        "emoji": "🔥",
        "label": {
          "uk": "Полум’я старту",
          "en": "The flames of a launch",
          "pl": "Płomienie startu"
        }
      }
    ],
    "options": [
      {
        "id": "mesm",
        "emoji": "💻",
        "label": {
          "uk": "МЕСМ — перший комп’ютер під Києвом",
          "en": "MESM, the first computer near Kyiv",
          "pl": "MESM — pierwszy komputer pod Kijowem"
        }
      },
      {
        "id": "xray_tube",
        "img": "things/inv_xray",
        "emoji": "🩻",
        "label": {
          "uk": "Лампа Пулюя",
          "en": "The Puluj lamp",
          "pl": "Lampa Puluja"
        }
      },
      {
        "id": "welding",
        "img": "things/inv_welding",
        "emoji": "🌉",
        "label": {
          "uk": "Зварний міст Патона",
          "en": "Paton’s welded bridge",
          "pl": "Spawany most Patona"
        }
      },
      {
        "id": "cholera_vaccine",
        "img": "things/inv_vaccine",
        "emoji": "💉",
        "label": {
          "uk": "Щеплення від холери",
          "en": "The cholera vaccine",
          "pl": "Szczepionka przeciw cholerze"
        }
      },
      {
        "id": "beehive",
        "emoji": "🐝",
        "label": {
          "uk": "Рамковий вулик Прокоповича",
          "en": "Prokopovych’s frame beehive",
          "pl": "Ul ramowy Prokopowycza"
        }
      },
      {
        "id": "korolov_rocket",
        "img": "things/inv_rocket",
        "emoji": "🚀",
        "label": {
          "uk": "Ракета Р-7 Корольова",
          "en": "Korolov’s R-7 rocket",
          "pl": "Rakieta R-7 Korolowa"
        }
      },
      {
        "id": "helicopter",
        "img": "things/inv_helicopter",
        "emoji": "🚁",
        "label": {
          "uk": "Гелікоптер Сікорського",
          "en": "Sikorsky’s helicopter",
          "pl": "Śmigłowiec Sikorskiego"
        }
      },
      {
        "id": "kerosene_lamp",
        "img": "things/inv_kerosene",
        "emoji": "🪔",
        "label": {
          "uk": "Гасова лампа Лукасевича",
          "en": "Łukasiewicz’s kerosene lamp",
          "pl": "Lampa naftowa Łukasiewicza"
        }
      },
      {
        "id": "mriya",
        "img": "things/inv_mriya",
        "emoji": "✈️",
        "label": {
          "uk": "Літак «Мрія»",
          "en": "The Mriya aeroplane",
          "pl": "Samolot Mrija"
        }
      }
    ],
    "correctId": "korolov_rocket",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:clue_1",
        "text": {
          "uk": "Цю ракету сконструював уродженець Житомира.",
          "en": "This rocket was designed by a man born in Zhytomyr.",
          "pl": "Tę rakietę zaprojektował człowiek urodzony w Żytomierzu."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "pulse:clue_2,clue_3",
        "text": {
          "uk": "У 1957 році вона вивела на орбіту перший супутник Землі.",
          "en": "In 1957 it put the first Earth satellite into orbit.",
          "pl": "W 1957 roku wyniosła na orbitę pierwszego satelitę Ziemi."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Ракета Р-7 Корольова.",
          "en": "Four cards are left — Korolov’s R-7 rocket is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Rakieta R-7 Korolowa."
        }
      }
    ]
  },
  {
    "id": "T0012",
    "key": "home_inv:ua:who_korolov_rocket",
    "only": [
      "ua"
    ],
    "level": 2,
    "category": "home_aviation_space",
    "mechanic": "UI_GRID_CHOICE",
    "prompt": {
      "uk": "Який винахід пов’язаний із цим: Сергій Корольов, уродженець Житомира?",
      "en": "Which invention goes with this: Serhii Korolov, born in Zhytomyr?",
      "pl": "Który wynalazek wiąże się z tym: Serhij Korolow, urodzony w Żytomierzu?"
    },
    "options": [
      {
        "id": "tram",
        "img": "things/inv_tram",
        "emoji": "🚋",
        "label": {
          "uk": "Перший електричний трамвай Києва",
          "en": "Kyiv’s first electric tram",
          "pl": "Pierwszy tramwaj elektryczny w Kijowie"
        }
      },
      {
        "id": "cholera_vaccine",
        "img": "things/inv_vaccine",
        "emoji": "💉",
        "label": {
          "uk": "Щеплення від холери",
          "en": "The cholera vaccine",
          "pl": "Szczepionka przeciw cholerze"
        }
      },
      {
        "id": "xray_tube",
        "img": "things/inv_xray",
        "emoji": "🩻",
        "label": {
          "uk": "Лампа Пулюя",
          "en": "The Puluj lamp",
          "pl": "Lampa Puluja"
        }
      },
      {
        "id": "beehive",
        "emoji": "🐝",
        "label": {
          "uk": "Рамковий вулик Прокоповича",
          "en": "Prokopovych’s frame beehive",
          "pl": "Ul ramowy Prokopowycza"
        }
      },
      {
        "id": "mesm",
        "emoji": "💻",
        "label": {
          "uk": "МЕСМ — перший комп’ютер під Києвом",
          "en": "MESM, the first computer near Kyiv",
          "pl": "MESM — pierwszy komputer pod Kijowem"
        }
      },
      {
        "id": "welding",
        "img": "things/inv_welding",
        "emoji": "🌉",
        "label": {
          "uk": "Зварний міст Патона",
          "en": "Paton’s welded bridge",
          "pl": "Spawany most Patona"
        }
      },
      {
        "id": "mriya",
        "img": "things/inv_mriya",
        "emoji": "✈️",
        "label": {
          "uk": "Літак «Мрія»",
          "en": "The Mriya aeroplane",
          "pl": "Samolot Mrija"
        }
      },
      {
        "id": "kinetoscope",
        "img": "things/inv_cinema",
        "emoji": "🎥",
        "label": {
          "uk": "Кіноапарат Тимченка",
          "en": "Tymchenko’s film machine",
          "pl": "Aparat filmowy Tymczenki"
        }
      },
      {
        "id": "korolov_rocket",
        "img": "things/inv_rocket",
        "emoji": "🚀",
        "label": {
          "uk": "Ракета Р-7 Корольова",
          "en": "Korolov’s R-7 rocket",
          "pl": "Rakieta R-7 Korolowa"
        }
      }
    ],
    "correctId": "korolov_rocket",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Цю ракету сконструював уродженець Житомира.",
          "en": "This rocket was designed by a man born in Zhytomyr.",
          "pl": "Tę rakietę zaprojektował człowiek urodzony w Żytomierzu."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "У 1957 році вона вивела на орбіту перший супутник Землі.",
          "en": "In 1957 it put the first Earth satellite into orbit.",
          "pl": "W 1957 roku wyniosła na orbitę pierwszego satelitę Ziemi."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Ракета Р-7 Корольова.",
          "en": "Four cards are left — Korolov’s R-7 rocket is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Rakieta R-7 Korolowa."
        }
      }
    ]
  },
  {
    "id": "T0013",
    "key": "home_inv:ua:match_korolov_rocket_mesm_xray_tube",
    "only": [
      "ua"
    ],
    "level": 2,
    "category": "home_aviation_space",
    "mechanic": "UI_DRAG_MATCH",
    "prompt": {
      "uk": "З’єднай кожен винахід із тим, хто чи де його придумав",
      "en": "Match each invention with who or where it was thought up",
      "pl": "Połącz każdy wynalazek z tym, kto lub gdzie go wymyślił"
    },
    "items": [
      {
        "id": "korolov_rocket",
        "emoji": "🚀",
        "label": {
          "uk": "Ракета Р-7 Корольова",
          "en": "Korolov’s R-7 rocket",
          "pl": "Rakieta R-7 Korolowa"
        }
      },
      {
        "id": "xray_tube",
        "emoji": "🩻",
        "label": {
          "uk": "Лампа Пулюя",
          "en": "The Puluj lamp",
          "pl": "Lampa Puluja"
        }
      },
      {
        "id": "mesm",
        "emoji": "💻",
        "label": {
          "uk": "МЕСМ — перший комп’ютер під Києвом",
          "en": "MESM, the first computer near Kyiv",
          "pl": "MESM — pierwszy komputer pod Kijowem"
        }
      }
    ],
    "slots": [
      {
        "id": "slot_korolov_rocket",
        "emoji": "🚀",
        "label": {
          "uk": "Сергій Корольов, уродженець Житомира",
          "en": "Serhii Korolov, born in Zhytomyr",
          "pl": "Serhij Korolow, urodzony w Żytomierzu"
        }
      },
      {
        "id": "slot_xray_tube",
        "emoji": "💡",
        "label": {
          "uk": "Іван Пулюй, Прага",
          "en": "Ivan Puluj, Prague",
          "pl": "Iwan Puluj, Praga"
        }
      },
      {
        "id": "slot_mesm",
        "emoji": "💡",
        "label": {
          "uk": "Сергій Лебедєв, Феофанія",
          "en": "Serhii Lebedev, Feofaniia",
          "pl": "Serhij Łebiediew, Feofania"
        }
      }
    ],
    "pairs": {
      "korolov_rocket": "slot_korolov_rocket",
      "xray_tube": "slot_xray_tube",
      "mesm": "slot_mesm"
    },
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Згадай, хто придумав кожну річ і в якому місті.",
          "en": "Think who thought up each thing and in which city.",
          "pl": "Pomyśl, kto wymyślił każdą rzecz i w jakim mieście."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цю ракету сконструював уродженець Житомира.",
          "en": "This rocket was designed by a man born in Zhytomyr.",
          "pl": "Tę rakietę zaprojektował człowiek urodzony w Żytomierzu."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:korolov_rocket,slot_korolov_rocket",
        "text": {
          "uk": "Перша пара світиться: Ракета Р-7 Корольова — Сергій Корольов, уродженець Житомира.",
          "en": "The first pair is glowing: Korolov’s R-7 rocket — Serhii Korolov, born in Zhytomyr.",
          "pl": "Pierwsza para świeci: Rakieta R-7 Korolowa — Serhij Korolow, urodzony w Żytomierzu."
        }
      }
    ]
  },
  {
    "id": "T0014",
    "key": "home_inv:ua:chrono_beehive_xray_tube_korolov_rocket",
    "only": [
      "ua"
    ],
    "level": 2,
    "category": "home_everyday",
    "mechanic": "UI_CHRONO_SEQUENCE",
    "prompt": {
      "uk": "Розстав винаходи України на часовій лінії: від найдавнішого до найновішого",
      "en": "Place the inventions of Ukraine on the timeline from the earliest to the latest",
      "pl": "Ułóż wynalazki Ukrainy na osi czasu: od najdawniejszego do najnowszego"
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
        "id": "beehive",
        "emoji": "🐝",
        "label": {
          "uk": "Рамковий вулик Прокоповича",
          "en": "Prokopovych’s frame beehive",
          "pl": "Ul ramowy Prokopowycza"
        }
      },
      {
        "id": "xray_tube",
        "emoji": "🩻",
        "label": {
          "uk": "Лампа Пулюя",
          "en": "The Puluj lamp",
          "pl": "Lampa Puluja"
        }
      },
      {
        "id": "korolov_rocket",
        "emoji": "🚀",
        "label": {
          "uk": "Ракета Р-7 Корольова",
          "en": "Korolov’s R-7 rocket",
          "pl": "Rakieta R-7 Korolowa"
        }
      }
    ],
    "initial": [
      "korolov_rocket",
      "beehive",
      "xray_tube"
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
          "uk": "Роки винаходу: Ракета Р-7 Корольова — 1957, Рамковий вулик Прокоповича — 1814, Лампа Пулюя — бл. 1881.",
          "en": "Years of invention: Korolov’s R-7 rocket — 1957, Prokopovych’s frame beehive — 1814, The Puluj lamp — c. 1881.",
          "pl": "Lata wynalezienia: Rakieta R-7 Korolowa — 1957, Ul ramowy Prokopowycza — 1814, Lampa Puluja — ok. 1881."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:slot_1,beehive",
        "text": {
          "uk": "Перша картка на осі — Рамковий вулик Прокоповича.",
          "en": "The first card on the timeline is Prokopovych’s frame beehive.",
          "pl": "Pierwsza karta na osi to Ul ramowy Prokopowycza."
        }
      }
    ]
  },
  {
    "id": "T0015",
    "key": "home_inv:ua:sort_korolov_rocket",
    "only": [
      "ua"
    ],
    "level": 2,
    "category": "home_aviation_space",
    "mechanic": "UI_SORTER_BINS",
    "prompt": {
      "uk": "У яку скриньку покласти картку «Ракета Р-7 Корольова»?",
      "en": "Which box does the card “Korolov’s R-7 rocket” go in?",
      "pl": "Do którego pudełka włożyć kartę „Rakieta R-7 Korolowa”?"
    },
    "item": {
      "id": "korolov_rocket",
      "emoji": "🚀",
      "label": {
        "uk": "Ракета Р-7 Корольова",
        "en": "Korolov’s R-7 rocket",
        "pl": "Rakieta R-7 Korolowa"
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
          "uk": "Наука й медицина",
          "en": "Science and medicine",
          "pl": "Nauka i medycyna"
        }
      },
      {
        "id": "home",
        "emoji": "🏠",
        "label": {
          "uk": "Дім, побут і дозвілля",
          "en": "Home, everyday life and fun",
          "pl": "Dom, życie codzienne i rozrywka"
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
          "uk": "Цю ракету сконструював уродженець Житомира.",
          "en": "This rocket was designed by a man born in Zhytomyr.",
          "pl": "Tę rakietę zaprojektował człowiek urodzony w Żytomierzu."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "У 1957 році вона вивела на орбіту перший супутник Землі.",
          "en": "In 1957 it put the first Earth satellite into orbit.",
          "pl": "W 1957 roku wyniosła na orbitę pierwszego satelitę Ziemi."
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

## Рівень 3 — 🇺🇦 Траса Кондратюка
```json
[
  {
    "id": "T0016",
    "key": "home_inv:ua:mystery_kondratyuk_route",
    "only": [
      "ua"
    ],
    "level": 3,
    "category": "home_medicine_chemistry",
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
        "emoji": "🌙",
        "label": {
          "uk": "Політ до Місяця",
          "en": "A flight to the Moon",
          "pl": "Lot na Księżyc"
        }
      },
      {
        "id": "clue_2",
        "emoji": "📐",
        "label": {
          "uk": "Розрахунки на папері",
          "en": "Calculations on paper",
          "pl": "Obliczenia na papierze"
        }
      },
      {
        "id": "clue_3",
        "emoji": "🛸",
        "label": {
          "uk": "Маленький модуль для посадки",
          "en": "A small landing module",
          "pl": "Mały lądownik"
        }
      }
    ],
    "options": [
      {
        "id": "cholera_vaccine",
        "img": "things/inv_vaccine",
        "emoji": "💉",
        "label": {
          "uk": "Щеплення від холери",
          "en": "The cholera vaccine",
          "pl": "Szczepionka przeciw cholerze"
        }
      },
      {
        "id": "mesm",
        "emoji": "💻",
        "label": {
          "uk": "МЕСМ — перший комп’ютер під Києвом",
          "en": "MESM, the first computer near Kyiv",
          "pl": "MESM — pierwszy komputer pod Kijowem"
        }
      },
      {
        "id": "beehive",
        "emoji": "🐝",
        "label": {
          "uk": "Рамковий вулик Прокоповича",
          "en": "Prokopovych’s frame beehive",
          "pl": "Ul ramowy Prokopowycza"
        }
      },
      {
        "id": "kondratyuk_route",
        "emoji": "🌙",
        "label": {
          "uk": "Траса Кондратюка",
          "en": "The Kondratyuk route",
          "pl": "Trasa Kondratiuka"
        }
      },
      {
        "id": "korolov_rocket",
        "img": "things/inv_rocket",
        "emoji": "🚀",
        "label": {
          "uk": "Ракета Р-7 Корольова",
          "en": "Korolov’s R-7 rocket",
          "pl": "Rakieta R-7 Korolowa"
        }
      },
      {
        "id": "tram",
        "img": "things/inv_tram",
        "emoji": "🚋",
        "label": {
          "uk": "Перший електричний трамвай Києва",
          "en": "Kyiv’s first electric tram",
          "pl": "Pierwszy tramwaj elektryczny w Kijowie"
        }
      },
      {
        "id": "kerosene_lamp",
        "img": "things/inv_kerosene",
        "emoji": "🪔",
        "label": {
          "uk": "Гасова лампа Лукасевича",
          "en": "Łukasiewicz’s kerosene lamp",
          "pl": "Lampa naftowa Łukasiewicza"
        }
      },
      {
        "id": "mriya",
        "img": "things/inv_mriya",
        "emoji": "✈️",
        "label": {
          "uk": "Літак «Мрія»",
          "en": "The Mriya aeroplane",
          "pl": "Samolot Mrija"
        }
      },
      {
        "id": "kinetoscope",
        "img": "things/inv_cinema",
        "emoji": "🎥",
        "label": {
          "uk": "Кіноапарат Тимченка",
          "en": "Tymchenko’s film machine",
          "pl": "Aparat filmowy Tymczenki"
        }
      }
    ],
    "correctId": "kondratyuk_route",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:clue_1",
        "text": {
          "uk": "Цей самоук із Полтави розрахував шлях польоту до Місяця.",
          "en": "This self-taught man from Poltava worked out a route to the Moon.",
          "pl": "Ten samouk z Połtawy obliczył drogę lotu na Księżyc."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "pulse:clue_2,clue_3",
        "text": {
          "uk": "Його ідею маленького модуля для посадки використали в польотах «Аполлона».",
          "en": "His idea of a small landing module was used in the Apollo flights.",
          "pl": "Jego pomysł małego lądownika wykorzystano w lotach Apollo."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Траса Кондратюка.",
          "en": "Four cards are left — The Kondratyuk route is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Trasa Kondratiuka."
        }
      }
    ]
  },
  {
    "id": "T0017",
    "key": "home_inv:ua:who_kondratyuk_route",
    "only": [
      "ua"
    ],
    "level": 3,
    "category": "home_medicine_chemistry",
    "mechanic": "UI_GRID_CHOICE",
    "prompt": {
      "uk": "Який винахід пов’язаний із цим: Юрій Кондратюк, Полтава?",
      "en": "Which invention goes with this: Yuri Kondratyuk, Poltava?",
      "pl": "Który wynalazek wiąże się z tym: Jurij Kondratiuk, Połtawa?"
    },
    "options": [
      {
        "id": "mesm",
        "emoji": "💻",
        "label": {
          "uk": "МЕСМ — перший комп’ютер під Києвом",
          "en": "MESM, the first computer near Kyiv",
          "pl": "MESM — pierwszy komputer pod Kijowem"
        }
      },
      {
        "id": "beehive",
        "emoji": "🐝",
        "label": {
          "uk": "Рамковий вулик Прокоповича",
          "en": "Prokopovych’s frame beehive",
          "pl": "Ul ramowy Prokopowycza"
        }
      },
      {
        "id": "xray_tube",
        "img": "things/inv_xray",
        "emoji": "🩻",
        "label": {
          "uk": "Лампа Пулюя",
          "en": "The Puluj lamp",
          "pl": "Lampa Puluja"
        }
      },
      {
        "id": "welding",
        "img": "things/inv_welding",
        "emoji": "🌉",
        "label": {
          "uk": "Зварний міст Патона",
          "en": "Paton’s welded bridge",
          "pl": "Spawany most Patona"
        }
      },
      {
        "id": "kondratyuk_route",
        "emoji": "🌙",
        "label": {
          "uk": "Траса Кондратюка",
          "en": "The Kondratyuk route",
          "pl": "Trasa Kondratiuka"
        }
      },
      {
        "id": "korolov_rocket",
        "img": "things/inv_rocket",
        "emoji": "🚀",
        "label": {
          "uk": "Ракета Р-7 Корольова",
          "en": "Korolov’s R-7 rocket",
          "pl": "Rakieta R-7 Korolowa"
        }
      },
      {
        "id": "kinetoscope",
        "img": "things/inv_cinema",
        "emoji": "🎥",
        "label": {
          "uk": "Кіноапарат Тимченка",
          "en": "Tymchenko’s film machine",
          "pl": "Aparat filmowy Tymczenki"
        }
      },
      {
        "id": "helicopter",
        "img": "things/inv_helicopter",
        "emoji": "🚁",
        "label": {
          "uk": "Гелікоптер Сікорського",
          "en": "Sikorsky’s helicopter",
          "pl": "Śmigłowiec Sikorskiego"
        }
      },
      {
        "id": "kerosene_lamp",
        "img": "things/inv_kerosene",
        "emoji": "🪔",
        "label": {
          "uk": "Гасова лампа Лукасевича",
          "en": "Łukasiewicz’s kerosene lamp",
          "pl": "Lampa naftowa Łukasiewicza"
        }
      }
    ],
    "correctId": "kondratyuk_route",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Цей самоук із Полтави розрахував шлях польоту до Місяця.",
          "en": "This self-taught man from Poltava worked out a route to the Moon.",
          "pl": "Ten samouk z Połtawy obliczył drogę lotu na Księżyc."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Його ідею маленького модуля для посадки використали в польотах «Аполлона».",
          "en": "His idea of a small landing module was used in the Apollo flights.",
          "pl": "Jego pomysł małego lądownika wykorzystano w lotach Apollo."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Траса Кондратюка.",
          "en": "Four cards are left — The Kondratyuk route is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Trasa Kondratiuka."
        }
      }
    ]
  },
  {
    "id": "T0018",
    "key": "home_inv:ua:match_kondratyuk_route_korolov_rocket_mesm",
    "only": [
      "ua"
    ],
    "level": 3,
    "category": "home_medicine_chemistry",
    "mechanic": "UI_DRAG_MATCH",
    "prompt": {
      "uk": "З’єднай кожен винахід із тим, хто чи де його придумав",
      "en": "Match each invention with who or where it was thought up",
      "pl": "Połącz każdy wynalazek z tym, kto lub gdzie go wymyślił"
    },
    "items": [
      {
        "id": "kondratyuk_route",
        "emoji": "🌙",
        "label": {
          "uk": "Траса Кондратюка",
          "en": "The Kondratyuk route",
          "pl": "Trasa Kondratiuka"
        }
      },
      {
        "id": "mesm",
        "emoji": "💻",
        "label": {
          "uk": "МЕСМ — перший комп’ютер під Києвом",
          "en": "MESM, the first computer near Kyiv",
          "pl": "MESM — pierwszy komputer pod Kijowem"
        }
      },
      {
        "id": "korolov_rocket",
        "emoji": "🚀",
        "label": {
          "uk": "Ракета Р-7 Корольова",
          "en": "Korolov’s R-7 rocket",
          "pl": "Rakieta R-7 Korolowa"
        }
      }
    ],
    "slots": [
      {
        "id": "slot_mesm",
        "emoji": "💡",
        "label": {
          "uk": "Сергій Лебедєв, Феофанія",
          "en": "Serhii Lebedev, Feofaniia",
          "pl": "Serhij Łebiediew, Feofania"
        }
      },
      {
        "id": "slot_kondratyuk_route",
        "emoji": "🌙",
        "label": {
          "uk": "Юрій Кондратюк, Полтава",
          "en": "Yuri Kondratyuk, Poltava",
          "pl": "Jurij Kondratiuk, Połtawa"
        }
      },
      {
        "id": "slot_korolov_rocket",
        "emoji": "🚀",
        "label": {
          "uk": "Сергій Корольов, уродженець Житомира",
          "en": "Serhii Korolov, born in Zhytomyr",
          "pl": "Serhij Korolow, urodzony w Żytomierzu"
        }
      }
    ],
    "pairs": {
      "kondratyuk_route": "slot_kondratyuk_route",
      "mesm": "slot_mesm",
      "korolov_rocket": "slot_korolov_rocket"
    },
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Згадай, хто придумав кожну річ і в якому місті.",
          "en": "Think who thought up each thing and in which city.",
          "pl": "Pomyśl, kto wymyślił każdą rzecz i w jakim mieście."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей самоук із Полтави розрахував шлях польоту до Місяця.",
          "en": "This self-taught man from Poltava worked out a route to the Moon.",
          "pl": "Ten samouk z Połtawy obliczył drogę lotu na Księżyc."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:kondratyuk_route,slot_kondratyuk_route",
        "text": {
          "uk": "Перша пара світиться: Траса Кондратюка — Юрій Кондратюк, Полтава.",
          "en": "The first pair is glowing: The Kondratyuk route — Yuri Kondratyuk, Poltava.",
          "pl": "Pierwsza para świeci: Trasa Kondratiuka — Jurij Kondratiuk, Połtawa."
        }
      }
    ]
  },
  {
    "id": "T0019",
    "key": "home_inv:ua:chrono_kinetoscope_kondratyuk_route_korolov_rocket",
    "only": [
      "ua"
    ],
    "level": 3,
    "category": "home_everyday",
    "mechanic": "UI_CHRONO_SEQUENCE",
    "prompt": {
      "uk": "Розстав винаходи України на часовій лінії: від найдавнішого до найновішого",
      "en": "Place the inventions of Ukraine on the timeline from the earliest to the latest",
      "pl": "Ułóż wynalazki Ukrainy na osi czasu: od najdawniejszego do najnowszego"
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
        "id": "kinetoscope",
        "emoji": "🎥",
        "label": {
          "uk": "Кіноапарат Тимченка",
          "en": "Tymchenko’s film machine",
          "pl": "Aparat filmowy Tymczenki"
        }
      },
      {
        "id": "kondratyuk_route",
        "emoji": "🌙",
        "label": {
          "uk": "Траса Кондратюка",
          "en": "The Kondratyuk route",
          "pl": "Trasa Kondratiuka"
        }
      },
      {
        "id": "korolov_rocket",
        "emoji": "🚀",
        "label": {
          "uk": "Ракета Р-7 Корольова",
          "en": "Korolov’s R-7 rocket",
          "pl": "Rakieta R-7 Korolowa"
        }
      }
    ],
    "initial": [
      "kondratyuk_route",
      "kinetoscope",
      "korolov_rocket"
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
          "uk": "Роки винаходу: Траса Кондратюка — 1929, Кіноапарат Тимченка — 1893, Ракета Р-7 Корольова — 1957.",
          "en": "Years of invention: The Kondratyuk route — 1929, Tymchenko’s film machine — 1893, Korolov’s R-7 rocket — 1957.",
          "pl": "Lata wynalezienia: Trasa Kondratiuka — 1929, Aparat filmowy Tymczenki — 1893, Rakieta R-7 Korolowa — 1957."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:slot_1,kinetoscope",
        "text": {
          "uk": "Перша картка на осі — Кіноапарат Тимченка.",
          "en": "The first card on the timeline is Tymchenko’s film machine.",
          "pl": "Pierwsza karta na osi to Aparat filmowy Tymczenki."
        }
      }
    ]
  },
  {
    "id": "T0020",
    "key": "home_inv:ua:sort_kondratyuk_route",
    "only": [
      "ua"
    ],
    "level": 3,
    "category": "home_medicine_chemistry",
    "mechanic": "UI_SORTER_BINS",
    "prompt": {
      "uk": "У яку скриньку покласти картку «Траса Кондратюка»?",
      "en": "Which box does the card “The Kondratyuk route” go in?",
      "pl": "Do którego pudełka włożyć kartę „Trasa Kondratiuka”?"
    },
    "item": {
      "id": "kondratyuk_route",
      "emoji": "🌙",
      "label": {
        "uk": "Траса Кондратюка",
        "en": "The Kondratyuk route",
        "pl": "Trasa Kondratiuka"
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
          "uk": "Наука й медицина",
          "en": "Science and medicine",
          "pl": "Nauka i medycyna"
        }
      },
      {
        "id": "home",
        "emoji": "🏠",
        "label": {
          "uk": "Дім, побут і дозвілля",
          "en": "Home, everyday life and fun",
          "pl": "Dom, życie codzienne i rozrywka"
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
          "uk": "Цей самоук із Полтави розрахував шлях польоту до Місяця.",
          "en": "This self-taught man from Poltava worked out a route to the Moon.",
          "pl": "Ten samouk z Połtawy obliczył drogę lotu na Księżyc."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Його ідею маленького модуля для посадки використали в польотах «Аполлона».",
          "en": "His idea of a small landing module was used in the Apollo flights.",
          "pl": "Jego pomysł małego lądownika wykorzystano w lotach Apollo."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": null,
        "text": {
          "uk": "Цей винахід — у скриньці «Наука й медицина».",
          "en": "This invention goes in the box “Science and medicine”.",
          "pl": "Ten wynalazek trafia do pudełka „Nauka i medycyna”."
        }
      }
    ]
  }
]
```

## Рівень 4 — 🇺🇦 Літак «Руслан»
```json
[
  {
    "id": "T0021",
    "key": "home_inv:ua:mystery_ruslan",
    "only": [
      "ua"
    ],
    "level": 4,
    "category": "home_aviation_space",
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
          "uk": "Величезний вантажний відсік",
          "en": "A huge cargo hold",
          "pl": "Ogromna ładownia"
        }
      },
      {
        "id": "clue_2",
        "emoji": "⚙️",
        "label": {
          "uk": "Чотири двигуни",
          "en": "Four engines",
          "pl": "Cztery silniki"
        }
      },
      {
        "id": "clue_3",
        "emoji": "🚪",
        "label": {
          "uk": "Ніс, що піднімається",
          "en": "A nose that lifts up",
          "pl": "Unoszący się nos"
        }
      }
    ],
    "options": [
      {
        "id": "tram",
        "img": "things/inv_tram",
        "emoji": "🚋",
        "label": {
          "uk": "Перший електричний трамвай Києва",
          "en": "Kyiv’s first electric tram",
          "pl": "Pierwszy tramwaj elektryczny w Kijowie"
        }
      },
      {
        "id": "ruslan",
        "emoji": "🛬",
        "label": {
          "uk": "Літак «Руслан»",
          "en": "The Ruslan aeroplane",
          "pl": "Samolot Rusłan"
        }
      },
      {
        "id": "kerosene_lamp",
        "img": "things/inv_kerosene",
        "emoji": "🪔",
        "label": {
          "uk": "Гасова лампа Лукасевича",
          "en": "Łukasiewicz’s kerosene lamp",
          "pl": "Lampa naftowa Łukasiewicza"
        }
      },
      {
        "id": "beehive",
        "emoji": "🐝",
        "label": {
          "uk": "Рамковий вулик Прокоповича",
          "en": "Prokopovych’s frame beehive",
          "pl": "Ul ramowy Prokopowycza"
        }
      },
      {
        "id": "kinetoscope",
        "img": "things/inv_cinema",
        "emoji": "🎥",
        "label": {
          "uk": "Кіноапарат Тимченка",
          "en": "Tymchenko’s film machine",
          "pl": "Aparat filmowy Tymczenki"
        }
      },
      {
        "id": "mesm",
        "emoji": "💻",
        "label": {
          "uk": "МЕСМ — перший комп’ютер під Києвом",
          "en": "MESM, the first computer near Kyiv",
          "pl": "MESM — pierwszy komputer pod Kijowem"
        }
      },
      {
        "id": "kondratyuk_route",
        "emoji": "🌙",
        "label": {
          "uk": "Траса Кондратюка",
          "en": "The Kondratyuk route",
          "pl": "Trasa Kondratiuka"
        }
      },
      {
        "id": "korolov_rocket",
        "img": "things/inv_rocket",
        "emoji": "🚀",
        "label": {
          "uk": "Ракета Р-7 Корольова",
          "en": "Korolov’s R-7 rocket",
          "pl": "Rakieta R-7 Korolowa"
        }
      },
      {
        "id": "welding",
        "img": "things/inv_welding",
        "emoji": "🌉",
        "label": {
          "uk": "Зварний міст Патона",
          "en": "Paton’s welded bridge",
          "pl": "Spawany most Patona"
        }
      }
    ],
    "correctId": "ruslan",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:clue_1",
        "text": {
          "uk": "Цей великий вантажний літак збудували в Києві.",
          "en": "This big cargo aeroplane was built in Kyiv.",
          "pl": "Ten duży samolot transportowy zbudowano w Kijowie."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "pulse:clue_2,clue_3",
        "text": {
          "uk": "Його ніс піднімається, щоб завантажити величезні речі.",
          "en": "Its nose lifts up so that huge things can be loaded.",
          "pl": "Jego nos unosi się, by załadować ogromne rzeczy."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Літак «Руслан».",
          "en": "Four cards are left — The Ruslan aeroplane is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Samolot Rusłan."
        }
      }
    ]
  },
  {
    "id": "T0022",
    "key": "home_inv:ua:who_ruslan",
    "only": [
      "ua"
    ],
    "level": 4,
    "category": "home_aviation_space",
    "mechanic": "UI_GRID_CHOICE",
    "prompt": {
      "uk": "Який винахід пов’язаний із цим: конструктори Антонова, Київ?",
      "en": "Which invention goes with this: the Antonov designers, Kyiv?",
      "pl": "Który wynalazek wiąże się z tym: konstruktorzy Antonowa, Kijów?"
    },
    "options": [
      {
        "id": "cholera_vaccine",
        "img": "things/inv_vaccine",
        "emoji": "💉",
        "label": {
          "uk": "Щеплення від холери",
          "en": "The cholera vaccine",
          "pl": "Szczepionka przeciw cholerze"
        }
      },
      {
        "id": "mesm",
        "emoji": "💻",
        "label": {
          "uk": "МЕСМ — перший комп’ютер під Києвом",
          "en": "MESM, the first computer near Kyiv",
          "pl": "MESM — pierwszy komputer pod Kijowem"
        }
      },
      {
        "id": "welding",
        "img": "things/inv_welding",
        "emoji": "🌉",
        "label": {
          "uk": "Зварний міст Патона",
          "en": "Paton’s welded bridge",
          "pl": "Spawany most Patona"
        }
      },
      {
        "id": "xray_tube",
        "img": "things/inv_xray",
        "emoji": "🩻",
        "label": {
          "uk": "Лампа Пулюя",
          "en": "The Puluj lamp",
          "pl": "Lampa Puluja"
        }
      },
      {
        "id": "kinetoscope",
        "img": "things/inv_cinema",
        "emoji": "🎥",
        "label": {
          "uk": "Кіноапарат Тимченка",
          "en": "Tymchenko’s film machine",
          "pl": "Aparat filmowy Tymczenki"
        }
      },
      {
        "id": "kondratyuk_route",
        "emoji": "🌙",
        "label": {
          "uk": "Траса Кондратюка",
          "en": "The Kondratyuk route",
          "pl": "Trasa Kondratiuka"
        }
      },
      {
        "id": "korolov_rocket",
        "img": "things/inv_rocket",
        "emoji": "🚀",
        "label": {
          "uk": "Ракета Р-7 Корольова",
          "en": "Korolov’s R-7 rocket",
          "pl": "Rakieta R-7 Korolowa"
        }
      },
      {
        "id": "ruslan",
        "emoji": "🛬",
        "label": {
          "uk": "Літак «Руслан»",
          "en": "The Ruslan aeroplane",
          "pl": "Samolot Rusłan"
        }
      },
      {
        "id": "kerosene_lamp",
        "img": "things/inv_kerosene",
        "emoji": "🪔",
        "label": {
          "uk": "Гасова лампа Лукасевича",
          "en": "Łukasiewicz’s kerosene lamp",
          "pl": "Lampa naftowa Łukasiewicza"
        }
      }
    ],
    "correctId": "ruslan",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Цей великий вантажний літак збудували в Києві.",
          "en": "This big cargo aeroplane was built in Kyiv.",
          "pl": "Ten duży samolot transportowy zbudowano w Kijowie."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Його ніс піднімається, щоб завантажити величезні речі.",
          "en": "Its nose lifts up so that huge things can be loaded.",
          "pl": "Jego nos unosi się, by załadować ogromne rzeczy."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Літак «Руслан».",
          "en": "Four cards are left — The Ruslan aeroplane is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Samolot Rusłan."
        }
      }
    ]
  },
  {
    "id": "T0023",
    "key": "home_inv:ua:match_kerosene_lamp_ruslan_xray_tube",
    "only": [
      "ua"
    ],
    "level": 4,
    "category": "home_aviation_space",
    "mechanic": "UI_DRAG_MATCH",
    "prompt": {
      "uk": "З’єднай кожен винахід із тим, хто чи де його придумав",
      "en": "Match each invention with who or where it was thought up",
      "pl": "Połącz każdy wynalazek z tym, kto lub gdzie go wymyślił"
    },
    "items": [
      {
        "id": "ruslan",
        "emoji": "🛬",
        "label": {
          "uk": "Літак «Руслан»",
          "en": "The Ruslan aeroplane",
          "pl": "Samolot Rusłan"
        }
      },
      {
        "id": "xray_tube",
        "emoji": "🩻",
        "label": {
          "uk": "Лампа Пулюя",
          "en": "The Puluj lamp",
          "pl": "Lampa Puluja"
        }
      },
      {
        "id": "kerosene_lamp",
        "emoji": "🪔",
        "label": {
          "uk": "Гасова лампа Лукасевича",
          "en": "Łukasiewicz’s kerosene lamp",
          "pl": "Lampa naftowa Łukasiewicza"
        }
      }
    ],
    "slots": [
      {
        "id": "slot_kerosene_lamp",
        "emoji": "🛢️",
        "label": {
          "uk": "Ігнацій Лукасевич, Львів",
          "en": "Ignacy Łukasiewicz, Lviv",
          "pl": "Ignacy Łukasiewicz, Lwów"
        }
      },
      {
        "id": "slot_xray_tube",
        "emoji": "💡",
        "label": {
          "uk": "Іван Пулюй, Прага",
          "en": "Ivan Puluj, Prague",
          "pl": "Iwan Puluj, Praga"
        }
      },
      {
        "id": "slot_ruslan",
        "emoji": "📦",
        "label": {
          "uk": "конструктори Антонова, Київ",
          "en": "the Antonov designers, Kyiv",
          "pl": "konstruktorzy Antonowa, Kijów"
        }
      }
    ],
    "pairs": {
      "ruslan": "slot_ruslan",
      "xray_tube": "slot_xray_tube",
      "kerosene_lamp": "slot_kerosene_lamp"
    },
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Згадай, хто придумав кожну річ і в якому місті.",
          "en": "Think who thought up each thing and in which city.",
          "pl": "Pomyśl, kto wymyślił każdą rzecz i w jakim mieście."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей великий вантажний літак збудували в Києві.",
          "en": "This big cargo aeroplane was built in Kyiv.",
          "pl": "Ten duży samolot transportowy zbudowano w Kijowie."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:ruslan,slot_ruslan",
        "text": {
          "uk": "Перша пара світиться: Літак «Руслан» — конструктори Антонова, Київ.",
          "en": "The first pair is glowing: The Ruslan aeroplane — the Antonov designers, Kyiv.",
          "pl": "Pierwsza para świeci: Samolot Rusłan — konstruktorzy Antonowa, Kijów."
        }
      }
    ]
  },
  {
    "id": "T0024",
    "key": "home_inv:ua:chrono_beehive_xray_tube_ruslan",
    "only": [
      "ua"
    ],
    "level": 4,
    "category": "home_everyday",
    "mechanic": "UI_CHRONO_SEQUENCE",
    "prompt": {
      "uk": "Розстав винаходи України на часовій лінії: від найдавнішого до найновішого",
      "en": "Place the inventions of Ukraine on the timeline from the earliest to the latest",
      "pl": "Ułóż wynalazki Ukrainy na osi czasu: od najdawniejszego do najnowszego"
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
        "id": "beehive",
        "emoji": "🐝",
        "label": {
          "uk": "Рамковий вулик Прокоповича",
          "en": "Prokopovych’s frame beehive",
          "pl": "Ul ramowy Prokopowycza"
        }
      },
      {
        "id": "xray_tube",
        "emoji": "🩻",
        "label": {
          "uk": "Лампа Пулюя",
          "en": "The Puluj lamp",
          "pl": "Lampa Puluja"
        }
      },
      {
        "id": "ruslan",
        "emoji": "🛬",
        "label": {
          "uk": "Літак «Руслан»",
          "en": "The Ruslan aeroplane",
          "pl": "Samolot Rusłan"
        }
      }
    ],
    "initial": [
      "ruslan",
      "xray_tube",
      "beehive"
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
          "uk": "Роки винаходу: Літак «Руслан» — 1982, Лампа Пулюя — бл. 1881, Рамковий вулик Прокоповича — 1814.",
          "en": "Years of invention: The Ruslan aeroplane — 1982, The Puluj lamp — c. 1881, Prokopovych’s frame beehive — 1814.",
          "pl": "Lata wynalezienia: Samolot Rusłan — 1982, Lampa Puluja — ok. 1881, Ul ramowy Prokopowycza — 1814."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:slot_1,beehive",
        "text": {
          "uk": "Перша картка на осі — Рамковий вулик Прокоповича.",
          "en": "The first card on the timeline is Prokopovych’s frame beehive.",
          "pl": "Pierwsza karta na osi to Ul ramowy Prokopowycza."
        }
      }
    ]
  },
  {
    "id": "T0025",
    "key": "home_inv:ua:sort_ruslan",
    "only": [
      "ua"
    ],
    "level": 4,
    "category": "home_aviation_space",
    "mechanic": "UI_SORTER_BINS",
    "prompt": {
      "uk": "У яку скриньку покласти картку «Літак «Руслан»»?",
      "en": "Which box does the card “The Ruslan aeroplane” go in?",
      "pl": "Do którego pudełka włożyć kartę „Samolot Rusłan”?"
    },
    "item": {
      "id": "ruslan",
      "emoji": "🛬",
      "label": {
        "uk": "Літак «Руслан»",
        "en": "The Ruslan aeroplane",
        "pl": "Samolot Rusłan"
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
          "uk": "Наука й медицина",
          "en": "Science and medicine",
          "pl": "Nauka i medycyna"
        }
      },
      {
        "id": "home",
        "emoji": "🏠",
        "label": {
          "uk": "Дім, побут і дозвілля",
          "en": "Home, everyday life and fun",
          "pl": "Dom, życie codzienne i rozrywka"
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
          "uk": "Цей великий вантажний літак збудували в Києві.",
          "en": "This big cargo aeroplane was built in Kyiv.",
          "pl": "Ten duży samolot transportowy zbudowano w Kijowie."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Його ніс піднімається, щоб завантажити величезні речі.",
          "en": "Its nose lifts up so that huge things can be loaded.",
          "pl": "Jego nos unosi się, by załadować ogromne rzeczy."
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

## Рівень 5 — 🇺🇦 Біплан Ан-2
```json
[
  {
    "id": "T0026",
    "key": "home_inv:ua:mystery_an2",
    "only": [
      "ua"
    ],
    "level": 5,
    "category": "home_aviation_space",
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
        "emoji": "🪽",
        "label": {
          "uk": "Два крила одне над одним",
          "en": "Two wings, one above the other",
          "pl": "Dwa skrzydła jedno nad drugim"
        }
      },
      {
        "id": "clue_2",
        "emoji": "🌾",
        "label": {
          "uk": "Поля під крилом",
          "en": "Fields under the wing",
          "pl": "Pola pod skrzydłem"
        }
      },
      {
        "id": "clue_3",
        "emoji": "🛬",
        "label": {
          "uk": "Посадка на коротку галявину",
          "en": "Landing in a short clearing",
          "pl": "Lądowanie na krótkiej polanie"
        }
      }
    ],
    "options": [
      {
        "id": "beehive",
        "emoji": "🐝",
        "label": {
          "uk": "Рамковий вулик Прокоповича",
          "en": "Prokopovych’s frame beehive",
          "pl": "Ul ramowy Prokopowycza"
        }
      },
      {
        "id": "kinetoscope",
        "img": "things/inv_cinema",
        "emoji": "🎥",
        "label": {
          "uk": "Кіноапарат Тимченка",
          "en": "Tymchenko’s film machine",
          "pl": "Aparat filmowy Tymczenki"
        }
      },
      {
        "id": "mesm",
        "emoji": "💻",
        "label": {
          "uk": "МЕСМ — перший комп’ютер під Києвом",
          "en": "MESM, the first computer near Kyiv",
          "pl": "MESM — pierwszy komputer pod Kijowem"
        }
      },
      {
        "id": "cholera_vaccine",
        "img": "things/inv_vaccine",
        "emoji": "💉",
        "label": {
          "uk": "Щеплення від холери",
          "en": "The cholera vaccine",
          "pl": "Szczepionka przeciw cholerze"
        }
      },
      {
        "id": "an2",
        "emoji": "🌾",
        "label": {
          "uk": "Біплан Ан-2",
          "en": "The An-2 biplane",
          "pl": "Dwupłatowiec An-2"
        }
      },
      {
        "id": "korolov_rocket",
        "img": "things/inv_rocket",
        "emoji": "🚀",
        "label": {
          "uk": "Ракета Р-7 Корольова",
          "en": "Korolov’s R-7 rocket",
          "pl": "Rakieta R-7 Korolowa"
        }
      },
      {
        "id": "kondratyuk_route",
        "emoji": "🌙",
        "label": {
          "uk": "Траса Кондратюка",
          "en": "The Kondratyuk route",
          "pl": "Trasa Kondratiuka"
        }
      },
      {
        "id": "ruslan",
        "emoji": "🛬",
        "label": {
          "uk": "Літак «Руслан»",
          "en": "The Ruslan aeroplane",
          "pl": "Samolot Rusłan"
        }
      },
      {
        "id": "kerosene_lamp",
        "img": "things/inv_kerosene",
        "emoji": "🪔",
        "label": {
          "uk": "Гасова лампа Лукасевича",
          "en": "Łukasiewicz’s kerosene lamp",
          "pl": "Lampa naftowa Łukasiewicza"
        }
      }
    ],
    "correctId": "an2",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:clue_1",
        "text": {
          "uk": "Цей літак має два крила, одне над одним.",
          "en": "This aeroplane has two wings, one above the other.",
          "pl": "Ten samolot ma dwa skrzydła, jedno nad drugim."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "pulse:clue_2,clue_3",
        "text": {
          "uk": "Він може сісти навіть на коротку лісову галявину.",
          "en": "It can land even in a short forest clearing.",
          "pl": "Może wylądować nawet na krótkiej leśnej polanie."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Біплан Ан-2.",
          "en": "Four cards are left — The An-2 biplane is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Dwupłatowiec An-2."
        }
      }
    ]
  },
  {
    "id": "T0027",
    "key": "home_inv:ua:who_an2",
    "only": [
      "ua"
    ],
    "level": 5,
    "category": "home_aviation_space",
    "mechanic": "UI_GRID_CHOICE",
    "prompt": {
      "uk": "Який винахід пов’язаний із цим: Олег Антонов?",
      "en": "Which invention goes with this: Oleg Antonov?",
      "pl": "Który wynalazek wiąże się z tym: Ołeh Antonow?"
    },
    "options": [
      {
        "id": "welding",
        "img": "things/inv_welding",
        "emoji": "🌉",
        "label": {
          "uk": "Зварний міст Патона",
          "en": "Paton’s welded bridge",
          "pl": "Spawany most Patona"
        }
      },
      {
        "id": "korolov_rocket",
        "img": "things/inv_rocket",
        "emoji": "🚀",
        "label": {
          "uk": "Ракета Р-7 Корольова",
          "en": "Korolov’s R-7 rocket",
          "pl": "Rakieta R-7 Korolowa"
        }
      },
      {
        "id": "beehive",
        "emoji": "🐝",
        "label": {
          "uk": "Рамковий вулик Прокоповича",
          "en": "Prokopovych’s frame beehive",
          "pl": "Ul ramowy Prokopowycza"
        }
      },
      {
        "id": "mesm",
        "emoji": "💻",
        "label": {
          "uk": "МЕСМ — перший комп’ютер під Києвом",
          "en": "MESM, the first computer near Kyiv",
          "pl": "MESM — pierwszy komputer pod Kijowem"
        }
      },
      {
        "id": "an2",
        "emoji": "🌾",
        "label": {
          "uk": "Біплан Ан-2",
          "en": "The An-2 biplane",
          "pl": "Dwupłatowiec An-2"
        }
      },
      {
        "id": "kondratyuk_route",
        "emoji": "🌙",
        "label": {
          "uk": "Траса Кондратюка",
          "en": "The Kondratyuk route",
          "pl": "Trasa Kondratiuka"
        }
      },
      {
        "id": "mriya",
        "img": "things/inv_mriya",
        "emoji": "✈️",
        "label": {
          "uk": "Літак «Мрія»",
          "en": "The Mriya aeroplane",
          "pl": "Samolot Mrija"
        }
      },
      {
        "id": "ruslan",
        "emoji": "🛬",
        "label": {
          "uk": "Літак «Руслан»",
          "en": "The Ruslan aeroplane",
          "pl": "Samolot Rusłan"
        }
      },
      {
        "id": "xray_tube",
        "img": "things/inv_xray",
        "emoji": "🩻",
        "label": {
          "uk": "Лампа Пулюя",
          "en": "The Puluj lamp",
          "pl": "Lampa Puluja"
        }
      }
    ],
    "correctId": "an2",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Цей літак має два крила, одне над одним.",
          "en": "This aeroplane has two wings, one above the other.",
          "pl": "Ten samolot ma dwa skrzydła, jedno nad drugim."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Він може сісти навіть на коротку лісову галявину.",
          "en": "It can land even in a short forest clearing.",
          "pl": "Może wylądować nawet na krótkiej leśnej polanie."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Біплан Ан-2.",
          "en": "Four cards are left — The An-2 biplane is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Dwupłatowiec An-2."
        }
      }
    ]
  },
  {
    "id": "T0028",
    "key": "home_inv:ua:match_an2_beehive_kondratyuk_route",
    "only": [
      "ua"
    ],
    "level": 5,
    "category": "home_aviation_space",
    "mechanic": "UI_DRAG_MATCH",
    "prompt": {
      "uk": "З’єднай кожен винахід із тим, хто чи де його придумав",
      "en": "Match each invention with who or where it was thought up",
      "pl": "Połącz każdy wynalazek z tym, kto lub gdzie go wymyślił"
    },
    "items": [
      {
        "id": "an2",
        "emoji": "🌾",
        "label": {
          "uk": "Біплан Ан-2",
          "en": "The An-2 biplane",
          "pl": "Dwupłatowiec An-2"
        }
      },
      {
        "id": "kondratyuk_route",
        "emoji": "🌙",
        "label": {
          "uk": "Траса Кондратюка",
          "en": "The Kondratyuk route",
          "pl": "Trasa Kondratiuka"
        }
      },
      {
        "id": "beehive",
        "emoji": "🐝",
        "label": {
          "uk": "Рамковий вулик Прокоповича",
          "en": "Prokopovych’s frame beehive",
          "pl": "Ul ramowy Prokopowycza"
        }
      }
    ],
    "slots": [
      {
        "id": "slot_an2",
        "emoji": "🪽",
        "label": {
          "uk": "Олег Антонов",
          "en": "Oleg Antonov",
          "pl": "Ołeh Antonow"
        }
      },
      {
        "id": "slot_kondratyuk_route",
        "emoji": "🌙",
        "label": {
          "uk": "Юрій Кондратюк, Полтава",
          "en": "Yuri Kondratyuk, Poltava",
          "pl": "Jurij Kondratiuk, Połtawa"
        }
      },
      {
        "id": "slot_beehive",
        "emoji": "🐝",
        "label": {
          "uk": "Петро Прокопович",
          "en": "Petro Prokopovych",
          "pl": "Petro Prokopowycz"
        }
      }
    ],
    "pairs": {
      "an2": "slot_an2",
      "kondratyuk_route": "slot_kondratyuk_route",
      "beehive": "slot_beehive"
    },
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Згадай, хто придумав кожну річ і в якому місті.",
          "en": "Think who thought up each thing and in which city.",
          "pl": "Pomyśl, kto wymyślił każdą rzecz i w jakim mieście."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей літак має два крила, одне над одним.",
          "en": "This aeroplane has two wings, one above the other.",
          "pl": "Ten samolot ma dwa skrzydła, jedno nad drugim."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:an2,slot_an2",
        "text": {
          "uk": "Перша пара світиться: Біплан Ан-2 — Олег Антонов.",
          "en": "The first pair is glowing: The An-2 biplane — Oleg Antonov.",
          "pl": "Pierwsza para świeci: Dwupłatowiec An-2 — Ołeh Antonow."
        }
      }
    ]
  },
  {
    "id": "T0029",
    "key": "home_inv:ua:chrono_cholera_vaccine_an2_mriya",
    "only": [
      "ua"
    ],
    "level": 5,
    "category": "home_everyday",
    "mechanic": "UI_CHRONO_SEQUENCE",
    "prompt": {
      "uk": "Розстав винаходи України на часовій лінії: від найдавнішого до найновішого",
      "en": "Place the inventions of Ukraine on the timeline from the earliest to the latest",
      "pl": "Ułóż wynalazki Ukrainy na osi czasu: od najdawniejszego do najnowszego"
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
        "id": "cholera_vaccine",
        "emoji": "💉",
        "label": {
          "uk": "Щеплення від холери",
          "en": "The cholera vaccine",
          "pl": "Szczepionka przeciw cholerze"
        }
      },
      {
        "id": "an2",
        "emoji": "🌾",
        "label": {
          "uk": "Біплан Ан-2",
          "en": "The An-2 biplane",
          "pl": "Dwupłatowiec An-2"
        }
      },
      {
        "id": "mriya",
        "emoji": "✈️",
        "label": {
          "uk": "Літак «Мрія»",
          "en": "The Mriya aeroplane",
          "pl": "Samolot Mrija"
        }
      }
    ],
    "initial": [
      "an2",
      "mriya",
      "cholera_vaccine"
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
          "uk": "Роки винаходу: Біплан Ан-2 — 1947, Літак «Мрія» — 1988, Щеплення від холери — 1892.",
          "en": "Years of invention: The An-2 biplane — 1947, The Mriya aeroplane — 1988, The cholera vaccine — 1892.",
          "pl": "Lata wynalezienia: Dwupłatowiec An-2 — 1947, Samolot Mrija — 1988, Szczepionka przeciw cholerze — 1892."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:slot_1,cholera_vaccine",
        "text": {
          "uk": "Перша картка на осі — Щеплення від холери.",
          "en": "The first card on the timeline is The cholera vaccine.",
          "pl": "Pierwsza karta na osi to Szczepionka przeciw cholerze."
        }
      }
    ]
  },
  {
    "id": "T0030",
    "key": "home_inv:ua:sort_an2",
    "only": [
      "ua"
    ],
    "level": 5,
    "category": "home_aviation_space",
    "mechanic": "UI_SORTER_BINS",
    "prompt": {
      "uk": "У яку скриньку покласти картку «Біплан Ан-2»?",
      "en": "Which box does the card “The An-2 biplane” go in?",
      "pl": "Do którego pudełka włożyć kartę „Dwupłatowiec An-2”?"
    },
    "item": {
      "id": "an2",
      "emoji": "🌾",
      "label": {
        "uk": "Біплан Ан-2",
        "en": "The An-2 biplane",
        "pl": "Dwupłatowiec An-2"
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
          "uk": "Наука й медицина",
          "en": "Science and medicine",
          "pl": "Nauka i medycyna"
        }
      },
      {
        "id": "home",
        "emoji": "🏠",
        "label": {
          "uk": "Дім, побут і дозвілля",
          "en": "Home, everyday life and fun",
          "pl": "Dom, życie codzienne i rozrywka"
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
          "uk": "Цей літак має два крила, одне над одним.",
          "en": "This aeroplane has two wings, one above the other.",
          "pl": "Ten samolot ma dwa skrzydła, jedno nad drugim."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Він може сісти навіть на коротку лісову галявину.",
          "en": "It can land even in a short forest clearing.",
          "pl": "Może wylądować nawet na krótkiej leśnej polanie."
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

## Рівень 6 — 🇺🇦 Зварювання в космосі
```json
[
  {
    "id": "T0031",
    "key": "home_inv:ua:mystery_space_welding",
    "only": [
      "ua"
    ],
    "level": 6,
    "category": "home_medicine_chemistry",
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
        "emoji": "🛰️",
        "label": {
          "uk": "Корабель «Союз-6»",
          "en": "The spacecraft Soyuz 6",
          "pl": "Statek Sojuz 6"
        }
      },
      {
        "id": "clue_2",
        "emoji": "⚡",
        "label": {
          "uk": "Апарат «Вулкан»",
          "en": "The Vulkan welding unit",
          "pl": "Aparat Wulkan"
        }
      },
      {
        "id": "clue_3",
        "emoji": "🌌",
        "label": {
          "uk": "Невагомість",
          "en": "Weightlessness",
          "pl": "Nieważkość"
        }
      }
    ],
    "options": [
      {
        "id": "ruslan",
        "emoji": "🛬",
        "label": {
          "uk": "Літак «Руслан»",
          "en": "The Ruslan aeroplane",
          "pl": "Samolot Rusłan"
        }
      },
      {
        "id": "space_welding",
        "emoji": "🛰️",
        "label": {
          "uk": "Зварювання в космосі",
          "en": "Welding in space",
          "pl": "Spawanie w kosmosie"
        }
      },
      {
        "id": "korolov_rocket",
        "img": "things/inv_rocket",
        "emoji": "🚀",
        "label": {
          "uk": "Ракета Р-7 Корольова",
          "en": "Korolov’s R-7 rocket",
          "pl": "Rakieta R-7 Korolowa"
        }
      },
      {
        "id": "beehive",
        "emoji": "🐝",
        "label": {
          "uk": "Рамковий вулик Прокоповича",
          "en": "Prokopovych’s frame beehive",
          "pl": "Ul ramowy Prokopowycza"
        }
      },
      {
        "id": "tram",
        "img": "things/inv_tram",
        "emoji": "🚋",
        "label": {
          "uk": "Перший електричний трамвай Києва",
          "en": "Kyiv’s first electric tram",
          "pl": "Pierwszy tramwaj elektryczny w Kijowie"
        }
      },
      {
        "id": "welding",
        "img": "things/inv_welding",
        "emoji": "🌉",
        "label": {
          "uk": "Зварний міст Патона",
          "en": "Paton’s welded bridge",
          "pl": "Spawany most Patona"
        }
      },
      {
        "id": "kinetoscope",
        "img": "things/inv_cinema",
        "emoji": "🎥",
        "label": {
          "uk": "Кіноапарат Тимченка",
          "en": "Tymchenko’s film machine",
          "pl": "Aparat filmowy Tymczenki"
        }
      },
      {
        "id": "an2",
        "emoji": "🌾",
        "label": {
          "uk": "Біплан Ан-2",
          "en": "The An-2 biplane",
          "pl": "Dwupłatowiec An-2"
        }
      },
      {
        "id": "kondratyuk_route",
        "emoji": "🌙",
        "label": {
          "uk": "Траса Кондратюка",
          "en": "The Kondratyuk route",
          "pl": "Trasa Kondratiuka"
        }
      }
    ],
    "correctId": "space_welding",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:clue_1",
        "text": {
          "uk": "Цей апарат створили в київському інституті Патона.",
          "en": "This machine was made at the Paton Institute in Kyiv.",
          "pl": "To urządzenie stworzono w kijowskim Instytucie Patona."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "pulse:clue_2,clue_3",
        "text": {
          "uk": "У 1969 році ним уперше зварювали метал у космосі.",
          "en": "In 1969 it was used to weld metal in space for the first time.",
          "pl": "W 1969 roku po raz pierwszy spawano nim metal w kosmosie."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Зварювання в космосі.",
          "en": "Four cards are left — Welding in space is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Spawanie w kosmosie."
        }
      }
    ]
  },
  {
    "id": "T0032",
    "key": "home_inv:ua:who_space_welding",
    "only": [
      "ua"
    ],
    "level": 6,
    "category": "home_medicine_chemistry",
    "mechanic": "UI_GRID_CHOICE",
    "prompt": {
      "uk": "Який винахід пов’язаний із цим: Інститут Патона, Київ?",
      "en": "Which invention goes with this: the Paton Institute, Kyiv?",
      "pl": "Który wynalazek wiąże się z tym: Instytut Patona, Kijów?"
    },
    "options": [
      {
        "id": "ruslan",
        "emoji": "🛬",
        "label": {
          "uk": "Літак «Руслан»",
          "en": "The Ruslan aeroplane",
          "pl": "Samolot Rusłan"
        }
      },
      {
        "id": "space_welding",
        "emoji": "🛰️",
        "label": {
          "uk": "Зварювання в космосі",
          "en": "Welding in space",
          "pl": "Spawanie w kosmosie"
        }
      },
      {
        "id": "kondratyuk_route",
        "emoji": "🌙",
        "label": {
          "uk": "Траса Кондратюка",
          "en": "The Kondratyuk route",
          "pl": "Trasa Kondratiuka"
        }
      },
      {
        "id": "mriya",
        "img": "things/inv_mriya",
        "emoji": "✈️",
        "label": {
          "uk": "Літак «Мрія»",
          "en": "The Mriya aeroplane",
          "pl": "Samolot Mrija"
        }
      },
      {
        "id": "kerosene_lamp",
        "img": "things/inv_kerosene",
        "emoji": "🪔",
        "label": {
          "uk": "Гасова лампа Лукасевича",
          "en": "Łukasiewicz’s kerosene lamp",
          "pl": "Lampa naftowa Łukasiewicza"
        }
      },
      {
        "id": "cholera_vaccine",
        "img": "things/inv_vaccine",
        "emoji": "💉",
        "label": {
          "uk": "Щеплення від холери",
          "en": "The cholera vaccine",
          "pl": "Szczepionka przeciw cholerze"
        }
      },
      {
        "id": "an2",
        "emoji": "🌾",
        "label": {
          "uk": "Біплан Ан-2",
          "en": "The An-2 biplane",
          "pl": "Dwupłatowiec An-2"
        }
      },
      {
        "id": "korolov_rocket",
        "img": "things/inv_rocket",
        "emoji": "🚀",
        "label": {
          "uk": "Ракета Р-7 Корольова",
          "en": "Korolov’s R-7 rocket",
          "pl": "Rakieta R-7 Korolowa"
        }
      },
      {
        "id": "xray_tube",
        "img": "things/inv_xray",
        "emoji": "🩻",
        "label": {
          "uk": "Лампа Пулюя",
          "en": "The Puluj lamp",
          "pl": "Lampa Puluja"
        }
      }
    ],
    "correctId": "space_welding",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Цей апарат створили в київському інституті Патона.",
          "en": "This machine was made at the Paton Institute in Kyiv.",
          "pl": "To urządzenie stworzono w kijowskim Instytucie Patona."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "У 1969 році ним уперше зварювали метал у космосі.",
          "en": "In 1969 it was used to weld metal in space for the first time.",
          "pl": "W 1969 roku po raz pierwszy spawano nim metal w kosmosie."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Зварювання в космосі.",
          "en": "Four cards are left — Welding in space is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Spawanie w kosmosie."
        }
      }
    ]
  },
  {
    "id": "T0033",
    "key": "home_inv:ua:match_beehive_mriya_space_welding",
    "only": [
      "ua"
    ],
    "level": 6,
    "category": "home_medicine_chemistry",
    "mechanic": "UI_DRAG_MATCH",
    "prompt": {
      "uk": "З’єднай кожен винахід із тим, хто чи де його придумав",
      "en": "Match each invention with who or where it was thought up",
      "pl": "Połącz każdy wynalazek z tym, kto lub gdzie go wymyślił"
    },
    "items": [
      {
        "id": "space_welding",
        "emoji": "🛰️",
        "label": {
          "uk": "Зварювання в космосі",
          "en": "Welding in space",
          "pl": "Spawanie w kosmosie"
        }
      },
      {
        "id": "beehive",
        "emoji": "🐝",
        "label": {
          "uk": "Рамковий вулик Прокоповича",
          "en": "Prokopovych’s frame beehive",
          "pl": "Ul ramowy Prokopowycza"
        }
      },
      {
        "id": "mriya",
        "emoji": "✈️",
        "label": {
          "uk": "Літак «Мрія»",
          "en": "The Mriya aeroplane",
          "pl": "Samolot Mrija"
        }
      }
    ],
    "slots": [
      {
        "id": "slot_beehive",
        "emoji": "🐝",
        "label": {
          "uk": "Петро Прокопович",
          "en": "Petro Prokopovych",
          "pl": "Petro Prokopowycz"
        }
      },
      {
        "id": "slot_mriya",
        "emoji": "⚙️",
        "label": {
          "uk": "конструктори Антонова, Київ",
          "en": "the Antonov designers, Kyiv",
          "pl": "konstruktorzy Antonowa, Kijów"
        }
      },
      {
        "id": "slot_space_welding",
        "emoji": "🛰️",
        "label": {
          "uk": "Інститут Патона, Київ",
          "en": "the Paton Institute, Kyiv",
          "pl": "Instytut Patona, Kijów"
        }
      }
    ],
    "pairs": {
      "space_welding": "slot_space_welding",
      "beehive": "slot_beehive",
      "mriya": "slot_mriya"
    },
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Згадай, хто придумав кожну річ і в якому місті.",
          "en": "Think who thought up each thing and in which city.",
          "pl": "Pomyśl, kto wymyślił każdą rzecz i w jakim mieście."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей апарат створили в київському інституті Патона.",
          "en": "This machine was made at the Paton Institute in Kyiv.",
          "pl": "To urządzenie stworzono w kijowskim Instytucie Patona."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:space_welding,slot_space_welding",
        "text": {
          "uk": "Перша пара світиться: Зварювання в космосі — Інститут Патона, Київ.",
          "en": "The first pair is glowing: Welding in space — the Paton Institute, Kyiv.",
          "pl": "Pierwsza para świeci: Spawanie w kosmosie — Instytut Patona, Kijów."
        }
      }
    ]
  },
  {
    "id": "T0034",
    "key": "home_inv:ua:chrono_beehive_kondratyuk_route_space_welding",
    "only": [
      "ua"
    ],
    "level": 6,
    "category": "home_everyday",
    "mechanic": "UI_CHRONO_SEQUENCE",
    "prompt": {
      "uk": "Розстав винаходи України на часовій лінії: від найдавнішого до найновішого",
      "en": "Place the inventions of Ukraine on the timeline from the earliest to the latest",
      "pl": "Ułóż wynalazki Ukrainy na osi czasu: od najdawniejszego do najnowszego"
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
        "id": "beehive",
        "emoji": "🐝",
        "label": {
          "uk": "Рамковий вулик Прокоповича",
          "en": "Prokopovych’s frame beehive",
          "pl": "Ul ramowy Prokopowycza"
        }
      },
      {
        "id": "kondratyuk_route",
        "emoji": "🌙",
        "label": {
          "uk": "Траса Кондратюка",
          "en": "The Kondratyuk route",
          "pl": "Trasa Kondratiuka"
        }
      },
      {
        "id": "space_welding",
        "emoji": "🛰️",
        "label": {
          "uk": "Зварювання в космосі",
          "en": "Welding in space",
          "pl": "Spawanie w kosmosie"
        }
      }
    ],
    "initial": [
      "space_welding",
      "beehive",
      "kondratyuk_route"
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
          "uk": "Роки винаходу: Зварювання в космосі — 1969, Рамковий вулик Прокоповича — 1814, Траса Кондратюка — 1929.",
          "en": "Years of invention: Welding in space — 1969, Prokopovych’s frame beehive — 1814, The Kondratyuk route — 1929.",
          "pl": "Lata wynalezienia: Spawanie w kosmosie — 1969, Ul ramowy Prokopowycza — 1814, Trasa Kondratiuka — 1929."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:slot_1,beehive",
        "text": {
          "uk": "Перша картка на осі — Рамковий вулик Прокоповича.",
          "en": "The first card on the timeline is Prokopovych’s frame beehive.",
          "pl": "Pierwsza karta na osi to Ul ramowy Prokopowycza."
        }
      }
    ]
  },
  {
    "id": "T0035",
    "key": "home_inv:ua:sort_space_welding",
    "only": [
      "ua"
    ],
    "level": 6,
    "category": "home_medicine_chemistry",
    "mechanic": "UI_SORTER_BINS",
    "prompt": {
      "uk": "У яку скриньку покласти картку «Зварювання в космосі»?",
      "en": "Which box does the card “Welding in space” go in?",
      "pl": "Do którego pudełka włożyć kartę „Spawanie w kosmosie”?"
    },
    "item": {
      "id": "space_welding",
      "emoji": "🛰️",
      "label": {
        "uk": "Зварювання в космосі",
        "en": "Welding in space",
        "pl": "Spawanie w kosmosie"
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
          "uk": "Наука й медицина",
          "en": "Science and medicine",
          "pl": "Nauka i medycyna"
        }
      },
      {
        "id": "home",
        "emoji": "🏠",
        "label": {
          "uk": "Дім, побут і дозвілля",
          "en": "Home, everyday life and fun",
          "pl": "Dom, życie codzienne i rozrywka"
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
          "uk": "Цей апарат створили в київському інституті Патона.",
          "en": "This machine was made at the Paton Institute in Kyiv.",
          "pl": "To urządzenie stworzono w kijowskim Instytucie Patona."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "У 1969 році ним уперше зварювали метал у космосі.",
          "en": "In 1969 it was used to weld metal in space for the first time.",
          "pl": "W 1969 roku po raz pierwszy spawano nim metal w kosmosie."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": null,
        "text": {
          "uk": "Цей винахід — у скриньці «Наука й медицина».",
          "en": "This invention goes in the box “Science and medicine”.",
          "pl": "Ten wynalazek trafia do pudełka „Nauka i medycyna”."
        }
      }
    ]
  }
]
```

## Рівень 1 — 🇵🇱 перші великі винаходи
```json
[
  {
    "id": "T0036",
    "key": "home_inv:pl:mystery_vitamins",
    "only": [
      "pl"
    ],
    "level": 1,
    "category": "home_medicine_chemistry",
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
        "emoji": "🍊",
        "label": {
          "uk": "Апельсин",
          "en": "An orange",
          "pl": "Pomarańcza"
        }
      },
      {
        "id": "clue_2",
        "emoji": "🍚",
        "label": {
          "uk": "Рис із лушпинням",
          "en": "Rice with its husk",
          "pl": "Ryż z łuską"
        }
      },
      {
        "id": "clue_3",
        "emoji": "💊",
        "label": {
          "uk": "Вітамінні таблетки",
          "en": "Vitamin tablets",
          "pl": "Tabletki z witaminami"
        }
      }
    ],
    "options": [
      {
        "id": "enigma",
        "img": "things/inv_pl_enigma",
        "emoji": "🔐",
        "label": {
          "uk": "Розгадка шифру «Енігми»",
          "en": "Breaking the Enigma code",
          "pl": "Złamanie szyfru Enigmy"
        }
      },
      {
        "id": "lunar_rover_wheels",
        "img": "things/inv_pl_rover",
        "emoji": "🌙",
        "label": {
          "uk": "Місячний автомобіль",
          "en": "The lunar rover",
          "pl": "Łazik księżycowy"
        }
      },
      {
        "id": "mine_detector",
        "img": "things/inv_pl_detector",
        "emoji": "🧲",
        "label": {
          "uk": "Міношукач Косацького",
          "en": "Kosacki’s mine detector",
          "pl": "Wykrywacz min Kosackiego"
        }
      },
      {
        "id": "kerosene_lamp",
        "img": "things/inv_pl_lamp",
        "emoji": "🪔",
        "label": {
          "uk": "Гасова лампа Лукасевича",
          "en": "Łukasiewicz’s kerosene lamp",
          "pl": "Lampa naftowa Łukasiewicza"
        }
      },
      {
        "id": "czochralski_crystal",
        "img": "things/inv_pl_crystal",
        "emoji": "💎",
        "label": {
          "uk": "Метод Чохральського",
          "en": "The Czochralski method",
          "pl": "Metoda Czochralskiego"
        }
      },
      {
        "id": "vitamins",
        "img": "things/inv_pl_vitamins",
        "emoji": "🍊",
        "label": {
          "uk": "Вітаміни",
          "en": "Vitamins",
          "pl": "Witaminy"
        }
      },
      {
        "id": "esperanto",
        "img": "things/inv_pl_esperanto",
        "emoji": "💬",
        "label": {
          "uk": "Мова есперанто",
          "en": "The language Esperanto",
          "pl": "Język esperanto"
        }
      },
      {
        "id": "walkie_talkie",
        "img": "things/inv_pl_radio",
        "emoji": "📻",
        "label": {
          "uk": "Переносна рація",
          "en": "The walkie-talkie",
          "pl": "Krótkofalówka"
        }
      },
      {
        "id": "bulletproof_vest",
        "img": "things/inv_pl_vest",
        "emoji": "🦺",
        "label": {
          "uk": "Шовковий захисний жилет",
          "en": "The silk protective vest",
          "pl": "Jedwabna kamizelka ochronna"
        }
      }
    ],
    "correctId": "vitamins",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:clue_1",
        "text": {
          "uk": "Цей польський біохімік вивчав, що в їжі потрібне для здоров’я.",
          "en": "This Polish biochemist studied what in food we need to stay healthy.",
          "pl": "Ten polski biochemik badał, czego w jedzeniu potrzeba dla zdrowia."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "pulse:clue_2,clue_3",
        "text": {
          "uk": "У 1912 році він придумав слово «вітамін».",
          "en": "In 1912 he came up with the word vitamin.",
          "pl": "W 1912 roku wymyślił słowo „witamina”."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Вітаміни.",
          "en": "Four cards are left — Vitamins is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Witaminy."
        }
      }
    ]
  },
  {
    "id": "T0037",
    "key": "home_inv:pl:mystery_enigma",
    "only": [
      "pl"
    ],
    "level": 1,
    "category": "home_communication",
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
        "emoji": "🔐",
        "label": {
          "uk": "Шифрувальна машина",
          "en": "A cipher machine",
          "pl": "Maszyna szyfrująca"
        }
      },
      {
        "id": "clue_2",
        "emoji": "➗",
        "label": {
          "uk": "Математика",
          "en": "Mathematics",
          "pl": "Matematyka"
        }
      },
      {
        "id": "clue_3",
        "emoji": "🔤",
        "label": {
          "uk": "Таємні повідомлення",
          "en": "Secret messages",
          "pl": "Tajne wiadomości"
        }
      }
    ],
    "options": [
      {
        "id": "vitamins",
        "img": "things/inv_pl_vitamins",
        "emoji": "🍊",
        "label": {
          "uk": "Вітаміни",
          "en": "Vitamins",
          "pl": "Witaminy"
        }
      },
      {
        "id": "lunar_rover_wheels",
        "img": "things/inv_pl_rover",
        "emoji": "🌙",
        "label": {
          "uk": "Місячний автомобіль",
          "en": "The lunar rover",
          "pl": "Łazik księżycowy"
        }
      },
      {
        "id": "walkie_talkie",
        "img": "things/inv_pl_radio",
        "emoji": "📻",
        "label": {
          "uk": "Переносна рація",
          "en": "The walkie-talkie",
          "pl": "Krótkofalówka"
        }
      },
      {
        "id": "czochralski_crystal",
        "img": "things/inv_pl_crystal",
        "emoji": "💎",
        "label": {
          "uk": "Метод Чохральського",
          "en": "The Czochralski method",
          "pl": "Metoda Czochralskiego"
        }
      },
      {
        "id": "typhus_vaccine",
        "img": "things/inv_pl_vaccine",
        "emoji": "🧫",
        "label": {
          "uk": "Щеплення від висипного тифу",
          "en": "The typhus vaccine",
          "pl": "Szczepionka przeciw tyfusowi"
        }
      },
      {
        "id": "mine_detector",
        "img": "things/inv_pl_detector",
        "emoji": "🧲",
        "label": {
          "uk": "Міношукач Косацького",
          "en": "Kosacki’s mine detector",
          "pl": "Wykrywacz min Kosackiego"
        }
      },
      {
        "id": "enigma",
        "img": "things/inv_pl_enigma",
        "emoji": "🔐",
        "label": {
          "uk": "Розгадка шифру «Енігми»",
          "en": "Breaking the Enigma code",
          "pl": "Złamanie szyfru Enigmy"
        }
      },
      {
        "id": "esperanto",
        "img": "things/inv_pl_esperanto",
        "emoji": "💬",
        "label": {
          "uk": "Мова есперанто",
          "en": "The language Esperanto",
          "pl": "Język esperanto"
        }
      },
      {
        "id": "bulletproof_vest",
        "img": "things/inv_pl_vest",
        "emoji": "🦺",
        "label": {
          "uk": "Шовковий захисний жилет",
          "en": "The silk protective vest",
          "pl": "Jedwabna kamizelka ochronna"
        }
      }
    ],
    "correctId": "enigma",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:clue_1",
        "text": {
          "uk": "Цей польський математик розгадував таємні шифри.",
          "en": "This Polish mathematician cracked secret codes.",
          "pl": "Ten polski matematyk łamał tajne szyfry."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "pulse:clue_2,clue_3",
        "text": {
          "uk": "У 1932 році він першим розгадав шифр машини «Енігма».",
          "en": "In 1932 he was the first to crack the code of the Enigma machine.",
          "pl": "W 1932 roku jako pierwszy złamał szyfr maszyny Enigma."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Розгадка шифру «Енігми».",
          "en": "Four cards are left — Breaking the Enigma code is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Złamanie szyfru Enigmy."
        }
      }
    ]
  },
  {
    "id": "T0038",
    "key": "home_inv:pl:match_esperanto_lunar_rover_wheels_mine_detector",
    "only": [
      "pl"
    ],
    "level": 1,
    "category": "home_communication",
    "mechanic": "UI_DRAG_MATCH",
    "prompt": {
      "uk": "З’єднай кожен винахід із тим, хто чи де його придумав",
      "en": "Match each invention with who or where it was thought up",
      "pl": "Połącz każdy wynalazek z tym, kto lub gdzie go wymyślił"
    },
    "items": [
      {
        "id": "esperanto",
        "emoji": "💬",
        "label": {
          "uk": "Мова есперанто",
          "en": "The language Esperanto",
          "pl": "Język esperanto"
        }
      },
      {
        "id": "mine_detector",
        "emoji": "🧲",
        "label": {
          "uk": "Міношукач Косацького",
          "en": "Kosacki’s mine detector",
          "pl": "Wykrywacz min Kosackiego"
        }
      },
      {
        "id": "lunar_rover_wheels",
        "emoji": "🌙",
        "label": {
          "uk": "Місячний автомобіль",
          "en": "The lunar rover",
          "pl": "Łazik księżycowy"
        }
      }
    ],
    "slots": [
      {
        "id": "slot_esperanto",
        "emoji": "💬",
        "label": {
          "uk": "Людвік Заменгоф",
          "en": "L. L. Zamenhof",
          "pl": "Ludwik Zamenhof"
        }
      },
      {
        "id": "slot_mine_detector",
        "emoji": "🧲",
        "label": {
          "uk": "Юзеф Косацький",
          "en": "Józef Kosacki",
          "pl": "Józef Kosacki"
        }
      },
      {
        "id": "slot_lunar_rover_wheels",
        "emoji": "🌙",
        "label": {
          "uk": "Мечислав Беккер",
          "en": "Mieczysław Bekker",
          "pl": "Mieczysław Bekker"
        }
      }
    ],
    "pairs": {
      "esperanto": "slot_esperanto",
      "mine_detector": "slot_mine_detector",
      "lunar_rover_wheels": "slot_lunar_rover_wheels"
    },
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Згадай, хто придумав кожну річ і в якому місті.",
          "en": "Think who thought up each thing and in which city.",
          "pl": "Pomyśl, kto wymyślił każdą rzecz i w jakim mieście."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цю мову придумав лікар із Білостоку.",
          "en": "This language was made up by a doctor from Białystok.",
          "pl": "Ten język wymyślił lekarz z Białegostoku."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:esperanto,slot_esperanto",
        "text": {
          "uk": "Перша пара світиться: Мова есперанто — Людвік Заменгоф.",
          "en": "The first pair is glowing: The language Esperanto — L. L. Zamenhof.",
          "pl": "Pierwsza para świeci: Język esperanto — Ludwik Zamenhof."
        }
      }
    ]
  },
  {
    "id": "T0039",
    "key": "home_inv:pl:sort_walkie_talkie",
    "only": [
      "pl"
    ],
    "level": 1,
    "category": "home_communication",
    "mechanic": "UI_SORTER_BINS",
    "prompt": {
      "uk": "У яку скриньку покласти картку «Переносна рація»?",
      "en": "Which box does the card “The walkie-talkie” go in?",
      "pl": "Do którego pudełka włożyć kartę „Krótkofalówka”?"
    },
    "item": {
      "id": "walkie_talkie",
      "emoji": "📻",
      "label": {
        "uk": "Переносна рація",
        "en": "The walkie-talkie",
        "pl": "Krótkofalówka"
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
          "uk": "Наука й медицина",
          "en": "Science and medicine",
          "pl": "Nauka i medycyna"
        }
      },
      {
        "id": "home",
        "emoji": "🏠",
        "label": {
          "uk": "Дім, побут і дозвілля",
          "en": "Home, everyday life and fun",
          "pl": "Dom, życie codzienne i rozrywka"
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
          "uk": "Цей польський інженер працював у США у фірмі Motorola.",
          "en": "This Polish engineer worked at Motorola in the USA.",
          "pl": "Ten polski inżynier pracował w USA w firmie Motorola."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Він сконструював рацію, яку носили на спині.",
          "en": "He designed a radio that was carried on the back.",
          "pl": "Zaprojektował radio noszone na plecach."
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
  },
  {
    "id": "T0040",
    "key": "home_inv:pl:chrono_esperanto_vitamins_lunar_rover_wheels",
    "only": [
      "pl"
    ],
    "level": 1,
    "category": "home_everyday",
    "mechanic": "UI_CHRONO_SEQUENCE",
    "prompt": {
      "uk": "Розстав винаходи Польщі на часовій лінії: від найдавнішого до найновішого",
      "en": "Place the inventions of Poland on the timeline from the earliest to the latest",
      "pl": "Ułóż wynalazki Polski na osi czasu: od najdawniejszego do najnowszego"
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
        "id": "esperanto",
        "emoji": "💬",
        "label": {
          "uk": "Мова есперанто",
          "en": "The language Esperanto",
          "pl": "Język esperanto"
        }
      },
      {
        "id": "vitamins",
        "emoji": "🍊",
        "label": {
          "uk": "Вітаміни",
          "en": "Vitamins",
          "pl": "Witaminy"
        }
      },
      {
        "id": "lunar_rover_wheels",
        "emoji": "🌙",
        "label": {
          "uk": "Місячний автомобіль",
          "en": "The lunar rover",
          "pl": "Łazik księżycowy"
        }
      }
    ],
    "initial": [
      "vitamins",
      "lunar_rover_wheels",
      "esperanto"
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
          "uk": "Роки винаходу: Вітаміни — 1912, Місячний автомобіль — 1971, Мова есперанто — 1887.",
          "en": "Years of invention: Vitamins — 1912, The lunar rover — 1971, The language Esperanto — 1887.",
          "pl": "Lata wynalezienia: Witaminy — 1912, Łazik księżycowy — 1971, Język esperanto — 1887."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:slot_1,esperanto",
        "text": {
          "uk": "Перша картка на осі — Мова есперанто.",
          "en": "The first card on the timeline is The language Esperanto.",
          "pl": "Pierwsza karta na osi to Język esperanto."
        }
      }
    ]
  }
]
```

## Рівень 2 — 🇵🇱 Телектроскоп Щепаника
```json
[
  {
    "id": "T0041",
    "key": "home_inv:pl:mystery_telectroscope",
    "only": [
      "pl"
    ],
    "level": 2,
    "category": "home_communication",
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
        "emoji": "📺",
        "label": {
          "uk": "Картинка здалеку на екрані",
          "en": "A faraway picture on a screen",
          "pl": "Obraz z daleka na ekranie"
        }
      },
      {
        "id": "clue_2",
        "emoji": "🧶",
        "label": {
          "uk": "Кольорові нитки для ткацтва",
          "en": "Coloured threads for weaving",
          "pl": "Kolorowe nici do tkania"
        }
      },
      {
        "id": "clue_3",
        "emoji": "🏅",
        "label": {
          "uk": "Прізвисько «польський Едісон»",
          "en": "The nickname the Polish Edison",
          "pl": "Przydomek „polski Edison”"
        }
      }
    ],
    "options": [
      {
        "id": "lunar_rover_wheels",
        "img": "things/inv_pl_rover",
        "emoji": "🌙",
        "label": {
          "uk": "Місячний автомобіль",
          "en": "The lunar rover",
          "pl": "Łazik księżycowy"
        }
      },
      {
        "id": "enigma",
        "img": "things/inv_pl_enigma",
        "emoji": "🔐",
        "label": {
          "uk": "Розгадка шифру «Енігми»",
          "en": "Breaking the Enigma code",
          "pl": "Złamanie szyfru Enigmy"
        }
      },
      {
        "id": "mine_detector",
        "img": "things/inv_pl_detector",
        "emoji": "🧲",
        "label": {
          "uk": "Міношукач Косацького",
          "en": "Kosacki’s mine detector",
          "pl": "Wykrywacz min Kosackiego"
        }
      },
      {
        "id": "telectroscope",
        "emoji": "📺",
        "label": {
          "uk": "Телектроскоп Щепаника",
          "en": "Szczepanik’s telectroscope",
          "pl": "Telektroskop Szczepanika"
        }
      },
      {
        "id": "esperanto",
        "img": "things/inv_pl_esperanto",
        "emoji": "💬",
        "label": {
          "uk": "Мова есперанто",
          "en": "The language Esperanto",
          "pl": "Język esperanto"
        }
      },
      {
        "id": "walkie_talkie",
        "img": "things/inv_pl_radio",
        "emoji": "📻",
        "label": {
          "uk": "Переносна рація",
          "en": "The walkie-talkie",
          "pl": "Krótkofalówka"
        }
      },
      {
        "id": "vitamins",
        "img": "things/inv_pl_vitamins",
        "emoji": "🍊",
        "label": {
          "uk": "Вітаміни",
          "en": "Vitamins",
          "pl": "Witaminy"
        }
      },
      {
        "id": "kerosene_lamp",
        "img": "things/inv_pl_lamp",
        "emoji": "🪔",
        "label": {
          "uk": "Гасова лампа Лукасевича",
          "en": "Łukasiewicz’s kerosene lamp",
          "pl": "Lampa naftowa Łukasiewicza"
        }
      },
      {
        "id": "bulletproof_vest",
        "img": "things/inv_pl_vest",
        "emoji": "🦺",
        "label": {
          "uk": "Шовковий захисний жилет",
          "en": "The silk protective vest",
          "pl": "Jedwabna kamizelka ochronna"
        }
      }
    ],
    "correctId": "telectroscope",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:clue_1",
        "text": {
          "uk": "Цього винахідника називали «польським Едісоном».",
          "en": "This inventor was called the Polish Edison.",
          "pl": "Tego wynalazcę nazywano „polskim Edisonem”."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "pulse:clue_2,clue_3",
        "text": {
          "uk": "Він придумав прилад, щоб передавати картинку на відстань.",
          "en": "He thought up a device to send a picture over a distance.",
          "pl": "Wymyślił urządzenie do przesyłania obrazu na odległość."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Телектроскоп Щепаника.",
          "en": "Four cards are left — Szczepanik’s telectroscope is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Telektroskop Szczepanika."
        }
      }
    ]
  },
  {
    "id": "T0042",
    "key": "home_inv:pl:who_telectroscope",
    "only": [
      "pl"
    ],
    "level": 2,
    "category": "home_communication",
    "mechanic": "UI_GRID_CHOICE",
    "prompt": {
      "uk": "Який винахід пов’язаний із цим: Ян Щепаник?",
      "en": "Which invention goes with this: Jan Szczepanik?",
      "pl": "Który wynalazek wiąże się z tym: Jan Szczepanik?"
    },
    "options": [
      {
        "id": "walkie_talkie",
        "img": "things/inv_pl_radio",
        "emoji": "📻",
        "label": {
          "uk": "Переносна рація",
          "en": "The walkie-talkie",
          "pl": "Krótkofalówka"
        }
      },
      {
        "id": "kerosene_lamp",
        "img": "things/inv_pl_lamp",
        "emoji": "🪔",
        "label": {
          "uk": "Гасова лампа Лукасевича",
          "en": "Łukasiewicz’s kerosene lamp",
          "pl": "Lampa naftowa Łukasiewicza"
        }
      },
      {
        "id": "enigma",
        "img": "things/inv_pl_enigma",
        "emoji": "🔐",
        "label": {
          "uk": "Розгадка шифру «Енігми»",
          "en": "Breaking the Enigma code",
          "pl": "Złamanie szyfru Enigmy"
        }
      },
      {
        "id": "telectroscope",
        "emoji": "📺",
        "label": {
          "uk": "Телектроскоп Щепаника",
          "en": "Szczepanik’s telectroscope",
          "pl": "Telektroskop Szczepanika"
        }
      },
      {
        "id": "mine_detector",
        "img": "things/inv_pl_detector",
        "emoji": "🧲",
        "label": {
          "uk": "Міношукач Косацького",
          "en": "Kosacki’s mine detector",
          "pl": "Wykrywacz min Kosackiego"
        }
      },
      {
        "id": "typhus_vaccine",
        "img": "things/inv_pl_vaccine",
        "emoji": "🧫",
        "label": {
          "uk": "Щеплення від висипного тифу",
          "en": "The typhus vaccine",
          "pl": "Szczepionka przeciw tyfusowi"
        }
      },
      {
        "id": "bulletproof_vest",
        "img": "things/inv_pl_vest",
        "emoji": "🦺",
        "label": {
          "uk": "Шовковий захисний жилет",
          "en": "The silk protective vest",
          "pl": "Jedwabna kamizelka ochronna"
        }
      },
      {
        "id": "esperanto",
        "img": "things/inv_pl_esperanto",
        "emoji": "💬",
        "label": {
          "uk": "Мова есперанто",
          "en": "The language Esperanto",
          "pl": "Język esperanto"
        }
      },
      {
        "id": "czochralski_crystal",
        "img": "things/inv_pl_crystal",
        "emoji": "💎",
        "label": {
          "uk": "Метод Чохральського",
          "en": "The Czochralski method",
          "pl": "Metoda Czochralskiego"
        }
      }
    ],
    "correctId": "telectroscope",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Цього винахідника називали «польським Едісоном».",
          "en": "This inventor was called the Polish Edison.",
          "pl": "Tego wynalazcę nazywano „polskim Edisonem”."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Він придумав прилад, щоб передавати картинку на відстань.",
          "en": "He thought up a device to send a picture over a distance.",
          "pl": "Wymyślił urządzenie do przesyłania obrazu na odległość."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Телектроскоп Щепаника.",
          "en": "Four cards are left — Szczepanik’s telectroscope is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Telektroskop Szczepanika."
        }
      }
    ]
  },
  {
    "id": "T0043",
    "key": "home_inv:pl:match_bulletproof_vest_telectroscope_vitamins",
    "only": [
      "pl"
    ],
    "level": 2,
    "category": "home_communication",
    "mechanic": "UI_DRAG_MATCH",
    "prompt": {
      "uk": "З’єднай кожен винахід із тим, хто чи де його придумав",
      "en": "Match each invention with who or where it was thought up",
      "pl": "Połącz każdy wynalazek z tym, kto lub gdzie go wymyślił"
    },
    "items": [
      {
        "id": "telectroscope",
        "emoji": "📺",
        "label": {
          "uk": "Телектроскоп Щепаника",
          "en": "Szczepanik’s telectroscope",
          "pl": "Telektroskop Szczepanika"
        }
      },
      {
        "id": "vitamins",
        "emoji": "🍊",
        "label": {
          "uk": "Вітаміни",
          "en": "Vitamins",
          "pl": "Witaminy"
        }
      },
      {
        "id": "bulletproof_vest",
        "emoji": "🦺",
        "label": {
          "uk": "Шовковий захисний жилет",
          "en": "The silk protective vest",
          "pl": "Jedwabna kamizelka ochronna"
        }
      }
    ],
    "slots": [
      {
        "id": "slot_vitamins",
        "emoji": "🍊",
        "label": {
          "uk": "Казимир Функ",
          "en": "Casimir Funk",
          "pl": "Kazimierz Funk"
        }
      },
      {
        "id": "slot_bulletproof_vest",
        "emoji": "🧵",
        "label": {
          "uk": "Казимир Жеглень",
          "en": "Kazimierz Żeglen",
          "pl": "Kazimierz Żeglen"
        }
      },
      {
        "id": "slot_telectroscope",
        "emoji": "📺",
        "label": {
          "uk": "Ян Щепаник",
          "en": "Jan Szczepanik",
          "pl": "Jan Szczepanik"
        }
      }
    ],
    "pairs": {
      "telectroscope": "slot_telectroscope",
      "vitamins": "slot_vitamins",
      "bulletproof_vest": "slot_bulletproof_vest"
    },
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Згадай, хто придумав кожну річ і в якому місті.",
          "en": "Think who thought up each thing and in which city.",
          "pl": "Pomyśl, kto wymyślił każdą rzecz i w jakim mieście."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цього винахідника називали «польським Едісоном».",
          "en": "This inventor was called the Polish Edison.",
          "pl": "Tego wynalazcę nazywano „polskim Edisonem”."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:telectroscope,slot_telectroscope",
        "text": {
          "uk": "Перша пара світиться: Телектроскоп Щепаника — Ян Щепаник.",
          "en": "The first pair is glowing: Szczepanik’s telectroscope — Jan Szczepanik.",
          "pl": "Pierwsza para świeci: Telektroskop Szczepanika — Jan Szczepanik."
        }
      }
    ]
  },
  {
    "id": "T0044",
    "key": "home_inv:pl:chrono_telectroscope_typhus_vaccine_lunar_rover_wheels",
    "only": [
      "pl"
    ],
    "level": 2,
    "category": "home_everyday",
    "mechanic": "UI_CHRONO_SEQUENCE",
    "prompt": {
      "uk": "Розстав винаходи Польщі на часовій лінії: від найдавнішого до найновішого",
      "en": "Place the inventions of Poland on the timeline from the earliest to the latest",
      "pl": "Ułóż wynalazki Polski na osi czasu: od najdawniejszego do najnowszego"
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
        "id": "telectroscope",
        "emoji": "📺",
        "label": {
          "uk": "Телектроскоп Щепаника",
          "en": "Szczepanik’s telectroscope",
          "pl": "Telektroskop Szczepanika"
        }
      },
      {
        "id": "typhus_vaccine",
        "emoji": "🧫",
        "label": {
          "uk": "Щеплення від висипного тифу",
          "en": "The typhus vaccine",
          "pl": "Szczepionka przeciw tyfusowi"
        }
      },
      {
        "id": "lunar_rover_wheels",
        "emoji": "🌙",
        "label": {
          "uk": "Місячний автомобіль",
          "en": "The lunar rover",
          "pl": "Łazik księżycowy"
        }
      }
    ],
    "initial": [
      "lunar_rover_wheels",
      "typhus_vaccine",
      "telectroscope"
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
          "uk": "Роки винаходу: Місячний автомобіль — 1971, Щеплення від висипного тифу — бл. 1930, Телектроскоп Щепаника — 1897.",
          "en": "Years of invention: The lunar rover — 1971, The typhus vaccine — c. 1930, Szczepanik’s telectroscope — 1897.",
          "pl": "Lata wynalezienia: Łazik księżycowy — 1971, Szczepionka przeciw tyfusowi — ok. 1930, Telektroskop Szczepanika — 1897."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:slot_1,telectroscope",
        "text": {
          "uk": "Перша картка на осі — Телектроскоп Щепаника.",
          "en": "The first card on the timeline is Szczepanik’s telectroscope.",
          "pl": "Pierwsza karta na osi to Telektroskop Szczepanika."
        }
      }
    ]
  },
  {
    "id": "T0045",
    "key": "home_inv:pl:sort_telectroscope",
    "only": [
      "pl"
    ],
    "level": 2,
    "category": "home_communication",
    "mechanic": "UI_SORTER_BINS",
    "prompt": {
      "uk": "У яку скриньку покласти картку «Телектроскоп Щепаника»?",
      "en": "Which box does the card “Szczepanik’s telectroscope” go in?",
      "pl": "Do którego pudełka włożyć kartę „Telektroskop Szczepanika”?"
    },
    "item": {
      "id": "telectroscope",
      "emoji": "📺",
      "label": {
        "uk": "Телектроскоп Щепаника",
        "en": "Szczepanik’s telectroscope",
        "pl": "Telektroskop Szczepanika"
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
          "uk": "Наука й медицина",
          "en": "Science and medicine",
          "pl": "Nauka i medycyna"
        }
      },
      {
        "id": "home",
        "emoji": "🏠",
        "label": {
          "uk": "Дім, побут і дозвілля",
          "en": "Home, everyday life and fun",
          "pl": "Dom, życie codzienne i rozrywka"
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
          "uk": "Цього винахідника називали «польським Едісоном».",
          "en": "This inventor was called the Polish Edison.",
          "pl": "Tego wynalazcę nazywano „polskim Edisonem”."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Він придумав прилад, щоб передавати картинку на відстань.",
          "en": "He thought up a device to send a picture over a distance.",
          "pl": "Wymyślił urządzenie do przesyłania obrazu na odległość."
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

## Рівень 3 — 🇵🇱 Щеплення від поліомієліту
```json
[
  {
    "id": "T0046",
    "key": "home_inv:pl:mystery_polio_vaccine",
    "only": [
      "pl"
    ],
    "level": 3,
    "category": "home_medicine_chemistry",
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
          "uk": "Краплі, які ковтають",
          "en": "Drops you swallow",
          "pl": "Krople do połknięcia"
        }
      },
      {
        "id": "clue_2",
        "emoji": "🧒",
        "label": {
          "uk": "Здорові діти",
          "en": "Healthy children",
          "pl": "Zdrowe dzieci"
        }
      },
      {
        "id": "clue_3",
        "emoji": "🔬",
        "label": {
          "uk": "Лабораторія в США",
          "en": "A laboratory in the USA",
          "pl": "Laboratorium w USA"
        }
      }
    ],
    "options": [
      {
        "id": "polio_vaccine",
        "emoji": "💧",
        "label": {
          "uk": "Щеплення від поліомієліту",
          "en": "The polio vaccine",
          "pl": "Szczepionka przeciw polio"
        }
      },
      {
        "id": "kerosene_lamp",
        "img": "things/inv_pl_lamp",
        "emoji": "🪔",
        "label": {
          "uk": "Гасова лампа Лукасевича",
          "en": "Łukasiewicz’s kerosene lamp",
          "pl": "Lampa naftowa Łukasiewicza"
        }
      },
      {
        "id": "vitamins",
        "img": "things/inv_pl_vitamins",
        "emoji": "🍊",
        "label": {
          "uk": "Вітаміни",
          "en": "Vitamins",
          "pl": "Witaminy"
        }
      },
      {
        "id": "czochralski_crystal",
        "img": "things/inv_pl_crystal",
        "emoji": "💎",
        "label": {
          "uk": "Метод Чохральського",
          "en": "The Czochralski method",
          "pl": "Metoda Czochralskiego"
        }
      },
      {
        "id": "telectroscope",
        "emoji": "📺",
        "label": {
          "uk": "Телектроскоп Щепаника",
          "en": "Szczepanik’s telectroscope",
          "pl": "Telektroskop Szczepanika"
        }
      },
      {
        "id": "mine_detector",
        "img": "things/inv_pl_detector",
        "emoji": "🧲",
        "label": {
          "uk": "Міношукач Косацького",
          "en": "Kosacki’s mine detector",
          "pl": "Wykrywacz min Kosackiego"
        }
      },
      {
        "id": "lunar_rover_wheels",
        "img": "things/inv_pl_rover",
        "emoji": "🌙",
        "label": {
          "uk": "Місячний автомобіль",
          "en": "The lunar rover",
          "pl": "Łazik księżycowy"
        }
      },
      {
        "id": "typhus_vaccine",
        "img": "things/inv_pl_vaccine",
        "emoji": "🧫",
        "label": {
          "uk": "Щеплення від висипного тифу",
          "en": "The typhus vaccine",
          "pl": "Szczepionka przeciw tyfusowi"
        }
      },
      {
        "id": "esperanto",
        "img": "things/inv_pl_esperanto",
        "emoji": "💬",
        "label": {
          "uk": "Мова есперанто",
          "en": "The language Esperanto",
          "pl": "Język esperanto"
        }
      }
    ],
    "correctId": "polio_vaccine",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:clue_1",
        "text": {
          "uk": "Цей учений народився у Варшаві й працював у США.",
          "en": "This scientist was born in Warsaw and worked in the USA.",
          "pl": "Ten uczony urodził się w Warszawie i pracował w USA."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "pulse:clue_2,clue_3",
        "text": {
          "uk": "Він створив перше щеплення від поліомієліту у вигляді крапель.",
          "en": "He created the first polio vaccine in the form of drops.",
          "pl": "Stworzył pierwszą szczepionkę przeciw polio w postaci kropli."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Щеплення від поліомієліту.",
          "en": "Four cards are left — The polio vaccine is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Szczepionka przeciw polio."
        }
      }
    ]
  },
  {
    "id": "T0047",
    "key": "home_inv:pl:who_polio_vaccine",
    "only": [
      "pl"
    ],
    "level": 3,
    "category": "home_medicine_chemistry",
    "mechanic": "UI_GRID_CHOICE",
    "prompt": {
      "uk": "Який винахід пов’язаний із цим: Гіларій Копровський?",
      "en": "Which invention goes with this: Hilary Koprowski?",
      "pl": "Który wynalazek wiąże się z tym: Hilary Koprowski?"
    },
    "options": [
      {
        "id": "telectroscope",
        "emoji": "📺",
        "label": {
          "uk": "Телектроскоп Щепаника",
          "en": "Szczepanik’s telectroscope",
          "pl": "Telektroskop Szczepanika"
        }
      },
      {
        "id": "enigma",
        "img": "things/inv_pl_enigma",
        "emoji": "🔐",
        "label": {
          "uk": "Розгадка шифру «Енігми»",
          "en": "Breaking the Enigma code",
          "pl": "Złamanie szyfru Enigmy"
        }
      },
      {
        "id": "esperanto",
        "img": "things/inv_pl_esperanto",
        "emoji": "💬",
        "label": {
          "uk": "Мова есперанто",
          "en": "The language Esperanto",
          "pl": "Język esperanto"
        }
      },
      {
        "id": "typhus_vaccine",
        "img": "things/inv_pl_vaccine",
        "emoji": "🧫",
        "label": {
          "uk": "Щеплення від висипного тифу",
          "en": "The typhus vaccine",
          "pl": "Szczepionka przeciw tyfusowi"
        }
      },
      {
        "id": "polio_vaccine",
        "emoji": "💧",
        "label": {
          "uk": "Щеплення від поліомієліту",
          "en": "The polio vaccine",
          "pl": "Szczepionka przeciw polio"
        }
      },
      {
        "id": "kerosene_lamp",
        "img": "things/inv_pl_lamp",
        "emoji": "🪔",
        "label": {
          "uk": "Гасова лампа Лукасевича",
          "en": "Łukasiewicz’s kerosene lamp",
          "pl": "Lampa naftowa Łukasiewicza"
        }
      },
      {
        "id": "lunar_rover_wheels",
        "img": "things/inv_pl_rover",
        "emoji": "🌙",
        "label": {
          "uk": "Місячний автомобіль",
          "en": "The lunar rover",
          "pl": "Łazik księżycowy"
        }
      },
      {
        "id": "vitamins",
        "img": "things/inv_pl_vitamins",
        "emoji": "🍊",
        "label": {
          "uk": "Вітаміни",
          "en": "Vitamins",
          "pl": "Witaminy"
        }
      },
      {
        "id": "walkie_talkie",
        "img": "things/inv_pl_radio",
        "emoji": "📻",
        "label": {
          "uk": "Переносна рація",
          "en": "The walkie-talkie",
          "pl": "Krótkofalówka"
        }
      }
    ],
    "correctId": "polio_vaccine",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Цей учений народився у Варшаві й працював у США.",
          "en": "This scientist was born in Warsaw and worked in the USA.",
          "pl": "Ten uczony urodził się w Warszawie i pracował w USA."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Він створив перше щеплення від поліомієліту у вигляді крапель.",
          "en": "He created the first polio vaccine in the form of drops.",
          "pl": "Stworzył pierwszą szczepionkę przeciw polio w postaci kropli."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Щеплення від поліомієліту.",
          "en": "Four cards are left — The polio vaccine is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Szczepionka przeciw polio."
        }
      }
    ]
  },
  {
    "id": "T0048",
    "key": "home_inv:pl:match_enigma_polio_vaccine_vitamins",
    "only": [
      "pl"
    ],
    "level": 3,
    "category": "home_medicine_chemistry",
    "mechanic": "UI_DRAG_MATCH",
    "prompt": {
      "uk": "З’єднай кожен винахід із тим, хто чи де його придумав",
      "en": "Match each invention with who or where it was thought up",
      "pl": "Połącz każdy wynalazek z tym, kto lub gdzie go wymyślił"
    },
    "items": [
      {
        "id": "polio_vaccine",
        "emoji": "💧",
        "label": {
          "uk": "Щеплення від поліомієліту",
          "en": "The polio vaccine",
          "pl": "Szczepionka przeciw polio"
        }
      },
      {
        "id": "enigma",
        "emoji": "🔐",
        "label": {
          "uk": "Розгадка шифру «Енігми»",
          "en": "Breaking the Enigma code",
          "pl": "Złamanie szyfru Enigmy"
        }
      },
      {
        "id": "vitamins",
        "emoji": "🍊",
        "label": {
          "uk": "Вітаміни",
          "en": "Vitamins",
          "pl": "Witaminy"
        }
      }
    ],
    "slots": [
      {
        "id": "slot_vitamins",
        "emoji": "🍊",
        "label": {
          "uk": "Казимир Функ",
          "en": "Casimir Funk",
          "pl": "Kazimierz Funk"
        }
      },
      {
        "id": "slot_enigma",
        "emoji": "🔐",
        "label": {
          "uk": "Маріан Реєвський",
          "en": "Marian Rejewski",
          "pl": "Marian Rejewski"
        }
      },
      {
        "id": "slot_polio_vaccine",
        "emoji": "💧",
        "label": {
          "uk": "Гіларій Копровський",
          "en": "Hilary Koprowski",
          "pl": "Hilary Koprowski"
        }
      }
    ],
    "pairs": {
      "polio_vaccine": "slot_polio_vaccine",
      "enigma": "slot_enigma",
      "vitamins": "slot_vitamins"
    },
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Згадай, хто придумав кожну річ і в якому місті.",
          "en": "Think who thought up each thing and in which city.",
          "pl": "Pomyśl, kto wymyślił każdą rzecz i w jakim mieście."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей учений народився у Варшаві й працював у США.",
          "en": "This scientist was born in Warsaw and worked in the USA.",
          "pl": "Ten uczony urodził się w Warszawie i pracował w USA."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:polio_vaccine,slot_polio_vaccine",
        "text": {
          "uk": "Перша пара світиться: Щеплення від поліомієліту — Гіларій Копровський.",
          "en": "The first pair is glowing: The polio vaccine — Hilary Koprowski.",
          "pl": "Pierwsza para świeci: Szczepionka przeciw polio — Hilary Koprowski."
        }
      }
    ]
  },
  {
    "id": "T0049",
    "key": "home_inv:pl:chrono_esperanto_vitamins_polio_vaccine",
    "only": [
      "pl"
    ],
    "level": 3,
    "category": "home_everyday",
    "mechanic": "UI_CHRONO_SEQUENCE",
    "prompt": {
      "uk": "Розстав винаходи Польщі на часовій лінії: від найдавнішого до найновішого",
      "en": "Place the inventions of Poland on the timeline from the earliest to the latest",
      "pl": "Ułóż wynalazki Polski na osi czasu: od najdawniejszego do najnowszego"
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
        "id": "esperanto",
        "emoji": "💬",
        "label": {
          "uk": "Мова есперанто",
          "en": "The language Esperanto",
          "pl": "Język esperanto"
        }
      },
      {
        "id": "vitamins",
        "emoji": "🍊",
        "label": {
          "uk": "Вітаміни",
          "en": "Vitamins",
          "pl": "Witaminy"
        }
      },
      {
        "id": "polio_vaccine",
        "emoji": "💧",
        "label": {
          "uk": "Щеплення від поліомієліту",
          "en": "The polio vaccine",
          "pl": "Szczepionka przeciw polio"
        }
      }
    ],
    "initial": [
      "polio_vaccine",
      "esperanto",
      "vitamins"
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
          "uk": "Роки винаходу: Щеплення від поліомієліту — 1950, Мова есперанто — 1887, Вітаміни — 1912.",
          "en": "Years of invention: The polio vaccine — 1950, The language Esperanto — 1887, Vitamins — 1912.",
          "pl": "Lata wynalezienia: Szczepionka przeciw polio — 1950, Język esperanto — 1887, Witaminy — 1912."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:slot_1,esperanto",
        "text": {
          "uk": "Перша картка на осі — Мова есперанто.",
          "en": "The first card on the timeline is The language Esperanto.",
          "pl": "Pierwsza karta na osi to Język esperanto."
        }
      }
    ]
  },
  {
    "id": "T0050",
    "key": "home_inv:pl:sort_polio_vaccine",
    "only": [
      "pl"
    ],
    "level": 3,
    "category": "home_medicine_chemistry",
    "mechanic": "UI_SORTER_BINS",
    "prompt": {
      "uk": "У яку скриньку покласти картку «Щеплення від поліомієліту»?",
      "en": "Which box does the card “The polio vaccine” go in?",
      "pl": "Do którego pudełka włożyć kartę „Szczepionka przeciw polio”?"
    },
    "item": {
      "id": "polio_vaccine",
      "emoji": "💧",
      "label": {
        "uk": "Щеплення від поліомієліту",
        "en": "The polio vaccine",
        "pl": "Szczepionka przeciw polio"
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
          "uk": "Наука й медицина",
          "en": "Science and medicine",
          "pl": "Nauka i medycyna"
        }
      },
      {
        "id": "home",
        "emoji": "🏠",
        "label": {
          "uk": "Дім, побут і дозвілля",
          "en": "Home, everyday life and fun",
          "pl": "Dom, życie codzienne i rozrywka"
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
          "uk": "Цей учений народився у Варшаві й працював у США.",
          "en": "This scientist was born in Warsaw and worked in the USA.",
          "pl": "Ten uczony urodził się w Warszawie i pracował w USA."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Він створив перше щеплення від поліомієліту у вигляді крапель.",
          "en": "He created the first polio vaccine in the form of drops.",
          "pl": "Stworzył pierwszą szczepionkę przeciw polio w postaci kropli."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": null,
        "text": {
          "uk": "Цей винахід — у скриньці «Наука й медицина».",
          "en": "This invention goes in the box “Science and medicine”.",
          "pl": "Ten wynalazek trafia do pudełka „Nauka i medycyna”."
        }
      }
    ]
  }
]
```

## Рівень 4 — 🇵🇱 Магнітофон «Награ»
```json
[
  {
    "id": "T0051",
    "key": "home_inv:pl:mystery_nagra",
    "only": [
      "pl"
    ],
    "level": 4,
    "category": "home_communication",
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
        "emoji": "🎙️",
        "label": {
          "uk": "Мікрофон",
          "en": "A microphone",
          "pl": "Mikrofon"
        }
      },
      {
        "id": "clue_2",
        "emoji": "📼",
        "label": {
          "uk": "Магнітна стрічка",
          "en": "Magnetic tape",
          "pl": "Taśma magnetyczna"
        }
      },
      {
        "id": "clue_3",
        "emoji": "🎬",
        "label": {
          "uk": "Знімальний майданчик фільму",
          "en": "A film set",
          "pl": "Plan filmowy"
        }
      }
    ],
    "options": [
      {
        "id": "mine_detector",
        "img": "things/inv_pl_detector",
        "emoji": "🧲",
        "label": {
          "uk": "Міношукач Косацького",
          "en": "Kosacki’s mine detector",
          "pl": "Wykrywacz min Kosackiego"
        }
      },
      {
        "id": "vitamins",
        "img": "things/inv_pl_vitamins",
        "emoji": "🍊",
        "label": {
          "uk": "Вітаміни",
          "en": "Vitamins",
          "pl": "Witaminy"
        }
      },
      {
        "id": "lunar_rover_wheels",
        "img": "things/inv_pl_rover",
        "emoji": "🌙",
        "label": {
          "uk": "Місячний автомобіль",
          "en": "The lunar rover",
          "pl": "Łazik księżycowy"
        }
      },
      {
        "id": "kerosene_lamp",
        "img": "things/inv_pl_lamp",
        "emoji": "🪔",
        "label": {
          "uk": "Гасова лампа Лукасевича",
          "en": "Łukasiewicz’s kerosene lamp",
          "pl": "Lampa naftowa Łukasiewicza"
        }
      },
      {
        "id": "esperanto",
        "img": "things/inv_pl_esperanto",
        "emoji": "💬",
        "label": {
          "uk": "Мова есперанто",
          "en": "The language Esperanto",
          "pl": "Język esperanto"
        }
      },
      {
        "id": "nagra",
        "emoji": "🎙️",
        "label": {
          "uk": "Магнітофон «Награ»",
          "en": "The Nagra tape recorder",
          "pl": "Magnetofon Nagra"
        }
      },
      {
        "id": "czochralski_crystal",
        "img": "things/inv_pl_crystal",
        "emoji": "💎",
        "label": {
          "uk": "Метод Чохральського",
          "en": "The Czochralski method",
          "pl": "Metoda Czochralskiego"
        }
      },
      {
        "id": "telectroscope",
        "emoji": "📺",
        "label": {
          "uk": "Телектроскоп Щепаника",
          "en": "Szczepanik’s telectroscope",
          "pl": "Telektroskop Szczepanika"
        }
      },
      {
        "id": "polio_vaccine",
        "emoji": "💧",
        "label": {
          "uk": "Щеплення від поліомієліту",
          "en": "The polio vaccine",
          "pl": "Szczepionka przeciw polio"
        }
      }
    ],
    "correctId": "nagra",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:clue_1",
        "text": {
          "uk": "Цей інженер народився у Варшаві й працював у Швейцарії.",
          "en": "This engineer was born in Warsaw and worked in Switzerland.",
          "pl": "Ten inżynier urodził się w Warszawie i pracował w Szwajcarii."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "pulse:clue_2,clue_3",
        "text": {
          "uk": "Його переносний магнітофон записував звук для фільмів.",
          "en": "His portable tape recorder recorded sound for films.",
          "pl": "Jego przenośny magnetofon nagrywał dźwięk do filmów."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Магнітофон «Награ».",
          "en": "Four cards are left — The Nagra tape recorder is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Magnetofon Nagra."
        }
      }
    ]
  },
  {
    "id": "T0052",
    "key": "home_inv:pl:who_nagra",
    "only": [
      "pl"
    ],
    "level": 4,
    "category": "home_communication",
    "mechanic": "UI_GRID_CHOICE",
    "prompt": {
      "uk": "Який винахід пов’язаний із цим: Стефан Кудельський?",
      "en": "Which invention goes with this: Stefan Kudelski?",
      "pl": "Który wynalazek wiąże się z tym: Stefan Kudelski?"
    },
    "options": [
      {
        "id": "vitamins",
        "img": "things/inv_pl_vitamins",
        "emoji": "🍊",
        "label": {
          "uk": "Вітаміни",
          "en": "Vitamins",
          "pl": "Witaminy"
        }
      },
      {
        "id": "typhus_vaccine",
        "img": "things/inv_pl_vaccine",
        "emoji": "🧫",
        "label": {
          "uk": "Щеплення від висипного тифу",
          "en": "The typhus vaccine",
          "pl": "Szczepionka przeciw tyfusowi"
        }
      },
      {
        "id": "lunar_rover_wheels",
        "img": "things/inv_pl_rover",
        "emoji": "🌙",
        "label": {
          "uk": "Місячний автомобіль",
          "en": "The lunar rover",
          "pl": "Łazik księżycowy"
        }
      },
      {
        "id": "enigma",
        "img": "things/inv_pl_enigma",
        "emoji": "🔐",
        "label": {
          "uk": "Розгадка шифру «Енігми»",
          "en": "Breaking the Enigma code",
          "pl": "Złamanie szyfru Enigmy"
        }
      },
      {
        "id": "telectroscope",
        "emoji": "📺",
        "label": {
          "uk": "Телектроскоп Щепаника",
          "en": "Szczepanik’s telectroscope",
          "pl": "Telektroskop Szczepanika"
        }
      },
      {
        "id": "nagra",
        "emoji": "🎙️",
        "label": {
          "uk": "Магнітофон «Награ»",
          "en": "The Nagra tape recorder",
          "pl": "Magnetofon Nagra"
        }
      },
      {
        "id": "czochralski_crystal",
        "img": "things/inv_pl_crystal",
        "emoji": "💎",
        "label": {
          "uk": "Метод Чохральського",
          "en": "The Czochralski method",
          "pl": "Metoda Czochralskiego"
        }
      },
      {
        "id": "kerosene_lamp",
        "img": "things/inv_pl_lamp",
        "emoji": "🪔",
        "label": {
          "uk": "Гасова лампа Лукасевича",
          "en": "Łukasiewicz’s kerosene lamp",
          "pl": "Lampa naftowa Łukasiewicza"
        }
      },
      {
        "id": "polio_vaccine",
        "emoji": "💧",
        "label": {
          "uk": "Щеплення від поліомієліту",
          "en": "The polio vaccine",
          "pl": "Szczepionka przeciw polio"
        }
      }
    ],
    "correctId": "nagra",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Цей інженер народився у Варшаві й працював у Швейцарії.",
          "en": "This engineer was born in Warsaw and worked in Switzerland.",
          "pl": "Ten inżynier urodził się w Warszawie i pracował w Szwajcarii."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Його переносний магнітофон записував звук для фільмів.",
          "en": "His portable tape recorder recorded sound for films.",
          "pl": "Jego przenośny magnetofon nagrywał dźwięk do filmów."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Магнітофон «Награ».",
          "en": "Four cards are left — The Nagra tape recorder is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Magnetofon Nagra."
        }
      }
    ]
  },
  {
    "id": "T0053",
    "key": "home_inv:pl:match_lunar_rover_wheels_nagra_telectroscope",
    "only": [
      "pl"
    ],
    "level": 4,
    "category": "home_communication",
    "mechanic": "UI_DRAG_MATCH",
    "prompt": {
      "uk": "З’єднай кожен винахід із тим, хто чи де його придумав",
      "en": "Match each invention with who or where it was thought up",
      "pl": "Połącz każdy wynalazek z tym, kto lub gdzie go wymyślił"
    },
    "items": [
      {
        "id": "nagra",
        "emoji": "🎙️",
        "label": {
          "uk": "Магнітофон «Награ»",
          "en": "The Nagra tape recorder",
          "pl": "Magnetofon Nagra"
        }
      },
      {
        "id": "telectroscope",
        "emoji": "📺",
        "label": {
          "uk": "Телектроскоп Щепаника",
          "en": "Szczepanik’s telectroscope",
          "pl": "Telektroskop Szczepanika"
        }
      },
      {
        "id": "lunar_rover_wheels",
        "emoji": "🌙",
        "label": {
          "uk": "Місячний автомобіль",
          "en": "The lunar rover",
          "pl": "Łazik księżycowy"
        }
      }
    ],
    "slots": [
      {
        "id": "slot_telectroscope",
        "emoji": "📺",
        "label": {
          "uk": "Ян Щепаник",
          "en": "Jan Szczepanik",
          "pl": "Jan Szczepanik"
        }
      },
      {
        "id": "slot_lunar_rover_wheels",
        "emoji": "🌙",
        "label": {
          "uk": "Мечислав Беккер",
          "en": "Mieczysław Bekker",
          "pl": "Mieczysław Bekker"
        }
      },
      {
        "id": "slot_nagra",
        "emoji": "🎙️",
        "label": {
          "uk": "Стефан Кудельський",
          "en": "Stefan Kudelski",
          "pl": "Stefan Kudelski"
        }
      }
    ],
    "pairs": {
      "nagra": "slot_nagra",
      "telectroscope": "slot_telectroscope",
      "lunar_rover_wheels": "slot_lunar_rover_wheels"
    },
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Згадай, хто придумав кожну річ і в якому місті.",
          "en": "Think who thought up each thing and in which city.",
          "pl": "Pomyśl, kto wymyślił każdą rzecz i w jakim mieście."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей інженер народився у Варшаві й працював у Швейцарії.",
          "en": "This engineer was born in Warsaw and worked in Switzerland.",
          "pl": "Ten inżynier urodził się w Warszawie i pracował w Szwajcarii."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:nagra,slot_nagra",
        "text": {
          "uk": "Перша пара світиться: Магнітофон «Награ» — Стефан Кудельський.",
          "en": "The first pair is glowing: The Nagra tape recorder — Stefan Kudelski.",
          "pl": "Pierwsza para świeci: Magnetofon Nagra — Stefan Kudelski."
        }
      }
    ]
  },
  {
    "id": "T0054",
    "key": "home_inv:pl:chrono_kerosene_lamp_bulletproof_vest_nagra",
    "only": [
      "pl"
    ],
    "level": 4,
    "category": "home_everyday",
    "mechanic": "UI_CHRONO_SEQUENCE",
    "prompt": {
      "uk": "Розстав винаходи Польщі на часовій лінії: від найдавнішого до найновішого",
      "en": "Place the inventions of Poland on the timeline from the earliest to the latest",
      "pl": "Ułóż wynalazki Polski na osi czasu: od najdawniejszego do najnowszego"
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
        "id": "kerosene_lamp",
        "emoji": "🪔",
        "label": {
          "uk": "Гасова лампа Лукасевича",
          "en": "Łukasiewicz’s kerosene lamp",
          "pl": "Lampa naftowa Łukasiewicza"
        }
      },
      {
        "id": "bulletproof_vest",
        "emoji": "🦺",
        "label": {
          "uk": "Шовковий захисний жилет",
          "en": "The silk protective vest",
          "pl": "Jedwabna kamizelka ochronna"
        }
      },
      {
        "id": "nagra",
        "emoji": "🎙️",
        "label": {
          "uk": "Магнітофон «Награ»",
          "en": "The Nagra tape recorder",
          "pl": "Magnetofon Nagra"
        }
      }
    ],
    "initial": [
      "kerosene_lamp",
      "nagra",
      "bulletproof_vest"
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
          "uk": "Роки винаходу: Гасова лампа Лукасевича — 1853, Магнітофон «Награ» — 1951, Шовковий захисний жилет — бл. 1897.",
          "en": "Years of invention: Łukasiewicz’s kerosene lamp — 1853, The Nagra tape recorder — 1951, The silk protective vest — c. 1897.",
          "pl": "Lata wynalezienia: Lampa naftowa Łukasiewicza — 1853, Magnetofon Nagra — 1951, Jedwabna kamizelka ochronna — ok. 1897."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:slot_1,kerosene_lamp",
        "text": {
          "uk": "Перша картка на осі — Гасова лампа Лукасевича.",
          "en": "The first card on the timeline is Łukasiewicz’s kerosene lamp.",
          "pl": "Pierwsza karta na osi to Lampa naftowa Łukasiewicza."
        }
      }
    ]
  },
  {
    "id": "T0055",
    "key": "home_inv:pl:sort_nagra",
    "only": [
      "pl"
    ],
    "level": 4,
    "category": "home_communication",
    "mechanic": "UI_SORTER_BINS",
    "prompt": {
      "uk": "У яку скриньку покласти картку «Магнітофон «Награ»»?",
      "en": "Which box does the card “The Nagra tape recorder” go in?",
      "pl": "Do którego pudełka włożyć kartę „Magnetofon Nagra”?"
    },
    "item": {
      "id": "nagra",
      "emoji": "🎙️",
      "label": {
        "uk": "Магнітофон «Награ»",
        "en": "The Nagra tape recorder",
        "pl": "Magnetofon Nagra"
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
          "uk": "Наука й медицина",
          "en": "Science and medicine",
          "pl": "Nauka i medycyna"
        }
      },
      {
        "id": "home",
        "emoji": "🏠",
        "label": {
          "uk": "Дім, побут і дозвілля",
          "en": "Home, everyday life and fun",
          "pl": "Dom, życie codzienne i rozrywka"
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
          "uk": "Цей інженер народився у Варшаві й працював у Швейцарії.",
          "en": "This engineer was born in Warsaw and worked in Switzerland.",
          "pl": "Ten inżynier urodził się w Warszawie i pracował w Szwajcarii."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Його переносний магнітофон записував звук для фільмів.",
          "en": "His portable tape recorder recorded sound for films.",
          "pl": "Jego przenośny magnetofon nagrywał dźwięk do filmów."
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

## Рівень 5 — 🇵🇱 Комп’ютер КАР-65
```json
[
  {
    "id": "T0056",
    "key": "home_inv:pl:mystery_kar65",
    "only": [
      "pl"
    ],
    "level": 5,
    "category": "home_communication",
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
        "emoji": "🖥️",
        "label": {
          "uk": "Шафи з електронікою",
          "en": "Cabinets full of electronics",
          "pl": "Szafy z elektroniką"
        }
      },
      {
        "id": "clue_2",
        "emoji": "🔢",
        "label": {
          "uk": "Швидкі обчислення",
          "en": "Fast calculations",
          "pl": "Szybkie obliczenia"
        }
      },
      {
        "id": "clue_3",
        "emoji": "🏛️",
        "label": {
          "uk": "Інститут у Варшаві",
          "en": "An institute in Warsaw",
          "pl": "Instytut w Warszawie"
        }
      }
    ],
    "options": [
      {
        "id": "bulletproof_vest",
        "img": "things/inv_pl_vest",
        "emoji": "🦺",
        "label": {
          "uk": "Шовковий захисний жилет",
          "en": "The silk protective vest",
          "pl": "Jedwabna kamizelka ochronna"
        }
      },
      {
        "id": "nagra",
        "emoji": "🎙️",
        "label": {
          "uk": "Магнітофон «Награ»",
          "en": "The Nagra tape recorder",
          "pl": "Magnetofon Nagra"
        }
      },
      {
        "id": "mine_detector",
        "img": "things/inv_pl_detector",
        "emoji": "🧲",
        "label": {
          "uk": "Міношукач Косацького",
          "en": "Kosacki’s mine detector",
          "pl": "Wykrywacz min Kosackiego"
        }
      },
      {
        "id": "typhus_vaccine",
        "img": "things/inv_pl_vaccine",
        "emoji": "🧫",
        "label": {
          "uk": "Щеплення від висипного тифу",
          "en": "The typhus vaccine",
          "pl": "Szczepionka przeciw tyfusowi"
        }
      },
      {
        "id": "lunar_rover_wheels",
        "img": "things/inv_pl_rover",
        "emoji": "🌙",
        "label": {
          "uk": "Місячний автомобіль",
          "en": "The lunar rover",
          "pl": "Łazik księżycowy"
        }
      },
      {
        "id": "kar65",
        "emoji": "🖥️",
        "label": {
          "uk": "Комп’ютер КАР-65",
          "en": "The KAR-65 computer",
          "pl": "Komputer KAR-65"
        }
      },
      {
        "id": "walkie_talkie",
        "img": "things/inv_pl_radio",
        "emoji": "📻",
        "label": {
          "uk": "Переносна рація",
          "en": "The walkie-talkie",
          "pl": "Krótkofalówka"
        }
      },
      {
        "id": "telectroscope",
        "emoji": "📺",
        "label": {
          "uk": "Телектроскоп Щепаника",
          "en": "Szczepanik’s telectroscope",
          "pl": "Telektroskop Szczepanika"
        }
      },
      {
        "id": "polio_vaccine",
        "emoji": "💧",
        "label": {
          "uk": "Щеплення від поліомієліту",
          "en": "The polio vaccine",
          "pl": "Szczepionka przeciw polio"
        }
      }
    ],
    "correctId": "kar65",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:clue_1",
        "text": {
          "uk": "Цей польський інженер будував перші комп’ютери в Польщі.",
          "en": "This Polish engineer built some of the first computers in Poland.",
          "pl": "Ten polski inżynier budował pierwsze komputery w Polsce."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "pulse:clue_2,clue_3",
        "text": {
          "uk": "Його комп’ютер КАР-65 допомагав ученим швидко рахувати.",
          "en": "His KAR-65 computer helped scientists calculate quickly.",
          "pl": "Jego komputer KAR-65 pomagał naukowcom szybko liczyć."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Комп’ютер КАР-65.",
          "en": "Four cards are left — The KAR-65 computer is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Komputer KAR-65."
        }
      }
    ]
  },
  {
    "id": "T0057",
    "key": "home_inv:pl:who_kar65",
    "only": [
      "pl"
    ],
    "level": 5,
    "category": "home_communication",
    "mechanic": "UI_GRID_CHOICE",
    "prompt": {
      "uk": "Який винахід пов’язаний із цим: Яцек Карпінський?",
      "en": "Which invention goes with this: Jacek Karpiński?",
      "pl": "Który wynalazek wiąże się z tym: Jacek Karpiński?"
    },
    "options": [
      {
        "id": "esperanto",
        "img": "things/inv_pl_esperanto",
        "emoji": "💬",
        "label": {
          "uk": "Мова есперанто",
          "en": "The language Esperanto",
          "pl": "Język esperanto"
        }
      },
      {
        "id": "nagra",
        "emoji": "🎙️",
        "label": {
          "uk": "Магнітофон «Награ»",
          "en": "The Nagra tape recorder",
          "pl": "Magnetofon Nagra"
        }
      },
      {
        "id": "mine_detector",
        "img": "things/inv_pl_detector",
        "emoji": "🧲",
        "label": {
          "uk": "Міношукач Косацького",
          "en": "Kosacki’s mine detector",
          "pl": "Wykrywacz min Kosackiego"
        }
      },
      {
        "id": "polio_vaccine",
        "emoji": "💧",
        "label": {
          "uk": "Щеплення від поліомієліту",
          "en": "The polio vaccine",
          "pl": "Szczepionka przeciw polio"
        }
      },
      {
        "id": "kar65",
        "emoji": "🖥️",
        "label": {
          "uk": "Комп’ютер КАР-65",
          "en": "The KAR-65 computer",
          "pl": "Komputer KAR-65"
        }
      },
      {
        "id": "enigma",
        "img": "things/inv_pl_enigma",
        "emoji": "🔐",
        "label": {
          "uk": "Розгадка шифру «Енігми»",
          "en": "Breaking the Enigma code",
          "pl": "Złamanie szyfru Enigmy"
        }
      },
      {
        "id": "czochralski_crystal",
        "img": "things/inv_pl_crystal",
        "emoji": "💎",
        "label": {
          "uk": "Метод Чохральського",
          "en": "The Czochralski method",
          "pl": "Metoda Czochralskiego"
        }
      },
      {
        "id": "walkie_talkie",
        "img": "things/inv_pl_radio",
        "emoji": "📻",
        "label": {
          "uk": "Переносна рація",
          "en": "The walkie-talkie",
          "pl": "Krótkofalówka"
        }
      },
      {
        "id": "telectroscope",
        "emoji": "📺",
        "label": {
          "uk": "Телектроскоп Щепаника",
          "en": "Szczepanik’s telectroscope",
          "pl": "Telektroskop Szczepanika"
        }
      }
    ],
    "correctId": "kar65",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Цей польський інженер будував перші комп’ютери в Польщі.",
          "en": "This Polish engineer built some of the first computers in Poland.",
          "pl": "Ten polski inżynier budował pierwsze komputery w Polsce."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Його комп’ютер КАР-65 допомагав ученим швидко рахувати.",
          "en": "His KAR-65 computer helped scientists calculate quickly.",
          "pl": "Jego komputer KAR-65 pomagał naukowcom szybko liczyć."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Комп’ютер КАР-65.",
          "en": "Four cards are left — The KAR-65 computer is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Komputer KAR-65."
        }
      }
    ]
  },
  {
    "id": "T0058",
    "key": "home_inv:pl:match_kar65_vitamins_walkie_talkie",
    "only": [
      "pl"
    ],
    "level": 5,
    "category": "home_communication",
    "mechanic": "UI_DRAG_MATCH",
    "prompt": {
      "uk": "З’єднай кожен винахід із тим, хто чи де його придумав",
      "en": "Match each invention with who or where it was thought up",
      "pl": "Połącz każdy wynalazek z tym, kto lub gdzie go wymyślił"
    },
    "items": [
      {
        "id": "kar65",
        "emoji": "🖥️",
        "label": {
          "uk": "Комп’ютер КАР-65",
          "en": "The KAR-65 computer",
          "pl": "Komputer KAR-65"
        }
      },
      {
        "id": "walkie_talkie",
        "emoji": "📻",
        "label": {
          "uk": "Переносна рація",
          "en": "The walkie-talkie",
          "pl": "Krótkofalówka"
        }
      },
      {
        "id": "vitamins",
        "emoji": "🍊",
        "label": {
          "uk": "Вітаміни",
          "en": "Vitamins",
          "pl": "Witaminy"
        }
      }
    ],
    "slots": [
      {
        "id": "slot_walkie_talkie",
        "emoji": "📻",
        "label": {
          "uk": "Генрик Магнуський",
          "en": "Henryk Magnuski",
          "pl": "Henryk Magnuski"
        }
      },
      {
        "id": "slot_kar65",
        "emoji": "🖥️",
        "label": {
          "uk": "Яцек Карпінський",
          "en": "Jacek Karpiński",
          "pl": "Jacek Karpiński"
        }
      },
      {
        "id": "slot_vitamins",
        "emoji": "🍊",
        "label": {
          "uk": "Казимир Функ",
          "en": "Casimir Funk",
          "pl": "Kazimierz Funk"
        }
      }
    ],
    "pairs": {
      "kar65": "slot_kar65",
      "walkie_talkie": "slot_walkie_talkie",
      "vitamins": "slot_vitamins"
    },
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Згадай, хто придумав кожну річ і в якому місті.",
          "en": "Think who thought up each thing and in which city.",
          "pl": "Pomyśl, kto wymyślił każdą rzecz i w jakim mieście."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей польський інженер будував перші комп’ютери в Польщі.",
          "en": "This Polish engineer built some of the first computers in Poland.",
          "pl": "Ten polski inżynier budował pierwsze komputery w Polsce."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:kar65,slot_kar65",
        "text": {
          "uk": "Перша пара світиться: Комп’ютер КАР-65 — Яцек Карпінський.",
          "en": "The first pair is glowing: The KAR-65 computer — Jacek Karpiński.",
          "pl": "Pierwsza para świeci: Komputer KAR-65 — Jacek Karpiński."
        }
      }
    ]
  },
  {
    "id": "T0059",
    "key": "home_inv:pl:chrono_kerosene_lamp_walkie_talkie_kar65",
    "only": [
      "pl"
    ],
    "level": 5,
    "category": "home_everyday",
    "mechanic": "UI_CHRONO_SEQUENCE",
    "prompt": {
      "uk": "Розстав винаходи Польщі на часовій лінії: від найдавнішого до найновішого",
      "en": "Place the inventions of Poland on the timeline from the earliest to the latest",
      "pl": "Ułóż wynalazki Polski na osi czasu: od najdawniejszego do najnowszego"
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
        "id": "kerosene_lamp",
        "emoji": "🪔",
        "label": {
          "uk": "Гасова лампа Лукасевича",
          "en": "Łukasiewicz’s kerosene lamp",
          "pl": "Lampa naftowa Łukasiewicza"
        }
      },
      {
        "id": "walkie_talkie",
        "emoji": "📻",
        "label": {
          "uk": "Переносна рація",
          "en": "The walkie-talkie",
          "pl": "Krótkofalówka"
        }
      },
      {
        "id": "kar65",
        "emoji": "🖥️",
        "label": {
          "uk": "Комп’ютер КАР-65",
          "en": "The KAR-65 computer",
          "pl": "Komputer KAR-65"
        }
      }
    ],
    "initial": [
      "walkie_talkie",
      "kerosene_lamp",
      "kar65"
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
          "uk": "Роки винаходу: Переносна рація — 1940, Гасова лампа Лукасевича — 1853, Комп’ютер КАР-65 — 1965.",
          "en": "Years of invention: The walkie-talkie — 1940, Łukasiewicz’s kerosene lamp — 1853, The KAR-65 computer — 1965.",
          "pl": "Lata wynalezienia: Krótkofalówka — 1940, Lampa naftowa Łukasiewicza — 1853, Komputer KAR-65 — 1965."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:slot_1,kerosene_lamp",
        "text": {
          "uk": "Перша картка на осі — Гасова лампа Лукасевича.",
          "en": "The first card on the timeline is Łukasiewicz’s kerosene lamp.",
          "pl": "Pierwsza karta na osi to Lampa naftowa Łukasiewicza."
        }
      }
    ]
  },
  {
    "id": "T0060",
    "key": "home_inv:pl:sort_kar65",
    "only": [
      "pl"
    ],
    "level": 5,
    "category": "home_communication",
    "mechanic": "UI_SORTER_BINS",
    "prompt": {
      "uk": "У яку скриньку покласти картку «Комп’ютер КАР-65»?",
      "en": "Which box does the card “The KAR-65 computer” go in?",
      "pl": "Do którego pudełka włożyć kartę „Komputer KAR-65”?"
    },
    "item": {
      "id": "kar65",
      "emoji": "🖥️",
      "label": {
        "uk": "Комп’ютер КАР-65",
        "en": "The KAR-65 computer",
        "pl": "Komputer KAR-65"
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
          "uk": "Наука й медицина",
          "en": "Science and medicine",
          "pl": "Nauka i medycyna"
        }
      },
      {
        "id": "home",
        "emoji": "🏠",
        "label": {
          "uk": "Дім, побут і дозвілля",
          "en": "Home, everyday life and fun",
          "pl": "Dom, życie codzienne i rozrywka"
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
          "uk": "Цей польський інженер будував перші комп’ютери в Польщі.",
          "en": "This Polish engineer built some of the first computers in Poland.",
          "pl": "Ten polski inżynier budował pierwsze komputery w Polsce."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Його комп’ютер КАР-65 допомагав ученим швидко рахувати.",
          "en": "His KAR-65 computer helped scientists calculate quickly.",
          "pl": "Jego komputer KAR-65 pomagał naukowcom szybko liczyć."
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

## Рівень 6 — 🇵🇱 Аероскоп Прошинського
```json
[
  {
    "id": "T0061",
    "key": "home_inv:pl:mystery_aeroscope",
    "only": [
      "pl"
    ],
    "level": 6,
    "category": "home_communication",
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
        "emoji": "🎥",
        "label": {
          "uk": "Ручна кінокамера",
          "en": "A hand-held film camera",
          "pl": "Ręczna kamera filmowa"
        }
      },
      {
        "id": "clue_2",
        "emoji": "💨",
        "label": {
          "uk": "Стиснене повітря",
          "en": "Compressed air",
          "pl": "Sprężone powietrze"
        }
      },
      {
        "id": "clue_3",
        "emoji": "✈️",
        "label": {
          "uk": "Зйомка з літака",
          "en": "Filming from an aeroplane",
          "pl": "Filmowanie z samolotu"
        }
      }
    ],
    "options": [
      {
        "id": "kar65",
        "emoji": "🖥️",
        "label": {
          "uk": "Комп’ютер КАР-65",
          "en": "The KAR-65 computer",
          "pl": "Komputer KAR-65"
        }
      },
      {
        "id": "walkie_talkie",
        "img": "things/inv_pl_radio",
        "emoji": "📻",
        "label": {
          "uk": "Переносна рація",
          "en": "The walkie-talkie",
          "pl": "Krótkofalówka"
        }
      },
      {
        "id": "mine_detector",
        "img": "things/inv_pl_detector",
        "emoji": "🧲",
        "label": {
          "uk": "Міношукач Косацького",
          "en": "Kosacki’s mine detector",
          "pl": "Wykrywacz min Kosackiego"
        }
      },
      {
        "id": "enigma",
        "img": "things/inv_pl_enigma",
        "emoji": "🔐",
        "label": {
          "uk": "Розгадка шифру «Енігми»",
          "en": "Breaking the Enigma code",
          "pl": "Złamanie szyfru Enigmy"
        }
      },
      {
        "id": "kerosene_lamp",
        "img": "things/inv_pl_lamp",
        "emoji": "🪔",
        "label": {
          "uk": "Гасова лампа Лукасевича",
          "en": "Łukasiewicz’s kerosene lamp",
          "pl": "Lampa naftowa Łukasiewicza"
        }
      },
      {
        "id": "polio_vaccine",
        "emoji": "💧",
        "label": {
          "uk": "Щеплення від поліомієліту",
          "en": "The polio vaccine",
          "pl": "Szczepionka przeciw polio"
        }
      },
      {
        "id": "nagra",
        "emoji": "🎙️",
        "label": {
          "uk": "Магнітофон «Награ»",
          "en": "The Nagra tape recorder",
          "pl": "Magnetofon Nagra"
        }
      },
      {
        "id": "telectroscope",
        "emoji": "📺",
        "label": {
          "uk": "Телектроскоп Щепаника",
          "en": "Szczepanik’s telectroscope",
          "pl": "Telektroskop Szczepanika"
        }
      },
      {
        "id": "aeroscope",
        "emoji": "🎥",
        "label": {
          "uk": "Аероскоп Прошинського",
          "en": "Prószyński’s aeroscope",
          "pl": "Aeroskop Prószyńskiego"
        }
      }
    ],
    "correctId": "aeroscope",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:clue_1",
        "text": {
          "uk": "Цей польський винахідник придумав легку кінокамеру.",
          "en": "This Polish inventor thought up a light film camera.",
          "pl": "Ten polski wynalazca wymyślił lekką kamerę filmową."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "pulse:clue_2,clue_3",
        "text": {
          "uk": "Його камера працювала на стисненому повітрі, тож оператор тримав її в руках.",
          "en": "His camera ran on compressed air, so the operator could hold it in his hands.",
          "pl": "Jego kamera działała na sprężone powietrze, więc operator trzymał ją w rękach."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Аероскоп Прошинського.",
          "en": "Four cards are left — Prószyński’s aeroscope is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Aeroskop Prószyńskiego."
        }
      }
    ]
  },
  {
    "id": "T0062",
    "key": "home_inv:pl:who_aeroscope",
    "only": [
      "pl"
    ],
    "level": 6,
    "category": "home_communication",
    "mechanic": "UI_GRID_CHOICE",
    "prompt": {
      "uk": "Який винахід пов’язаний із цим: Казимир Прошинський?",
      "en": "Which invention goes with this: Kazimierz Prószyński?",
      "pl": "Który wynalazek wiąże się z tym: Kazimierz Prószyński?"
    },
    "options": [
      {
        "id": "telectroscope",
        "emoji": "📺",
        "label": {
          "uk": "Телектроскоп Щепаника",
          "en": "Szczepanik’s telectroscope",
          "pl": "Telektroskop Szczepanika"
        }
      },
      {
        "id": "esperanto",
        "img": "things/inv_pl_esperanto",
        "emoji": "💬",
        "label": {
          "uk": "Мова есперанто",
          "en": "The language Esperanto",
          "pl": "Język esperanto"
        }
      },
      {
        "id": "kerosene_lamp",
        "img": "things/inv_pl_lamp",
        "emoji": "🪔",
        "label": {
          "uk": "Гасова лампа Лукасевича",
          "en": "Łukasiewicz’s kerosene lamp",
          "pl": "Lampa naftowa Łukasiewicza"
        }
      },
      {
        "id": "polio_vaccine",
        "emoji": "💧",
        "label": {
          "uk": "Щеплення від поліомієліту",
          "en": "The polio vaccine",
          "pl": "Szczepionka przeciw polio"
        }
      },
      {
        "id": "aeroscope",
        "emoji": "🎥",
        "label": {
          "uk": "Аероскоп Прошинського",
          "en": "Prószyński’s aeroscope",
          "pl": "Aeroskop Prószyńskiego"
        }
      },
      {
        "id": "typhus_vaccine",
        "img": "things/inv_pl_vaccine",
        "emoji": "🧫",
        "label": {
          "uk": "Щеплення від висипного тифу",
          "en": "The typhus vaccine",
          "pl": "Szczepionka przeciw tyfusowi"
        }
      },
      {
        "id": "nagra",
        "emoji": "🎙️",
        "label": {
          "uk": "Магнітофон «Награ»",
          "en": "The Nagra tape recorder",
          "pl": "Magnetofon Nagra"
        }
      },
      {
        "id": "enigma",
        "img": "things/inv_pl_enigma",
        "emoji": "🔐",
        "label": {
          "uk": "Розгадка шифру «Енігми»",
          "en": "Breaking the Enigma code",
          "pl": "Złamanie szyfru Enigmy"
        }
      },
      {
        "id": "kar65",
        "emoji": "🖥️",
        "label": {
          "uk": "Комп’ютер КАР-65",
          "en": "The KAR-65 computer",
          "pl": "Komputer KAR-65"
        }
      }
    ],
    "correctId": "aeroscope",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Цей польський винахідник придумав легку кінокамеру.",
          "en": "This Polish inventor thought up a light film camera.",
          "pl": "Ten polski wynalazca wymyślił lekką kamerę filmową."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Його камера працювала на стисненому повітрі, тож оператор тримав її в руках.",
          "en": "His camera ran on compressed air, so the operator could hold it in his hands.",
          "pl": "Jego kamera działała na sprężone powietrze, więc operator trzymał ją w rękach."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Аероскоп Прошинського.",
          "en": "Four cards are left — Prószyński’s aeroscope is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Aeroskop Prószyńskiego."
        }
      }
    ]
  },
  {
    "id": "T0063",
    "key": "home_inv:pl:match_aeroscope_nagra_polio_vaccine",
    "only": [
      "pl"
    ],
    "level": 6,
    "category": "home_communication",
    "mechanic": "UI_DRAG_MATCH",
    "prompt": {
      "uk": "З’єднай кожен винахід із тим, хто чи де його придумав",
      "en": "Match each invention with who or where it was thought up",
      "pl": "Połącz każdy wynalazek z tym, kto lub gdzie go wymyślił"
    },
    "items": [
      {
        "id": "aeroscope",
        "emoji": "🎥",
        "label": {
          "uk": "Аероскоп Прошинського",
          "en": "Prószyński’s aeroscope",
          "pl": "Aeroskop Prószyńskiego"
        }
      },
      {
        "id": "nagra",
        "emoji": "🎙️",
        "label": {
          "uk": "Магнітофон «Награ»",
          "en": "The Nagra tape recorder",
          "pl": "Magnetofon Nagra"
        }
      },
      {
        "id": "polio_vaccine",
        "emoji": "💧",
        "label": {
          "uk": "Щеплення від поліомієліту",
          "en": "The polio vaccine",
          "pl": "Szczepionka przeciw polio"
        }
      }
    ],
    "slots": [
      {
        "id": "slot_nagra",
        "emoji": "🎙️",
        "label": {
          "uk": "Стефан Кудельський",
          "en": "Stefan Kudelski",
          "pl": "Stefan Kudelski"
        }
      },
      {
        "id": "slot_aeroscope",
        "emoji": "🎥",
        "label": {
          "uk": "Казимир Прошинський",
          "en": "Kazimierz Prószyński",
          "pl": "Kazimierz Prószyński"
        }
      },
      {
        "id": "slot_polio_vaccine",
        "emoji": "💧",
        "label": {
          "uk": "Гіларій Копровський",
          "en": "Hilary Koprowski",
          "pl": "Hilary Koprowski"
        }
      }
    ],
    "pairs": {
      "aeroscope": "slot_aeroscope",
      "nagra": "slot_nagra",
      "polio_vaccine": "slot_polio_vaccine"
    },
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Згадай, хто придумав кожну річ і в якому місті.",
          "en": "Think who thought up each thing and in which city.",
          "pl": "Pomyśl, kto wymyślił każdą rzecz i w jakim mieście."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей польський винахідник придумав легку кінокамеру.",
          "en": "This Polish inventor thought up a light film camera.",
          "pl": "Ten polski wynalazca wymyślił lekką kamerę filmową."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:aeroscope,slot_aeroscope",
        "text": {
          "uk": "Перша пара світиться: Аероскоп Прошинського — Казимир Прошинський.",
          "en": "The first pair is glowing: Prószyński’s aeroscope — Kazimierz Prószyński.",
          "pl": "Pierwsza para świeci: Aeroskop Prószyńskiego — Kazimierz Prószyński."
        }
      }
    ]
  },
  {
    "id": "T0064",
    "key": "home_inv:pl:chrono_kerosene_lamp_aeroscope_kar65",
    "only": [
      "pl"
    ],
    "level": 6,
    "category": "home_everyday",
    "mechanic": "UI_CHRONO_SEQUENCE",
    "prompt": {
      "uk": "Розстав винаходи Польщі на часовій лінії: від найдавнішого до найновішого",
      "en": "Place the inventions of Poland on the timeline from the earliest to the latest",
      "pl": "Ułóż wynalazki Polski na osi czasu: od najdawniejszego do najnowszego"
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
        "id": "kerosene_lamp",
        "emoji": "🪔",
        "label": {
          "uk": "Гасова лампа Лукасевича",
          "en": "Łukasiewicz’s kerosene lamp",
          "pl": "Lampa naftowa Łukasiewicza"
        }
      },
      {
        "id": "aeroscope",
        "emoji": "🎥",
        "label": {
          "uk": "Аероскоп Прошинського",
          "en": "Prószyński’s aeroscope",
          "pl": "Aeroskop Prószyńskiego"
        }
      },
      {
        "id": "kar65",
        "emoji": "🖥️",
        "label": {
          "uk": "Комп’ютер КАР-65",
          "en": "The KAR-65 computer",
          "pl": "Komputer KAR-65"
        }
      }
    ],
    "initial": [
      "kar65",
      "aeroscope",
      "kerosene_lamp"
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
          "uk": "Роки винаходу: Комп’ютер КАР-65 — 1965, Аероскоп Прошинського — 1909, Гасова лампа Лукасевича — 1853.",
          "en": "Years of invention: The KAR-65 computer — 1965, Prószyński’s aeroscope — 1909, Łukasiewicz’s kerosene lamp — 1853.",
          "pl": "Lata wynalezienia: Komputer KAR-65 — 1965, Aeroskop Prószyńskiego — 1909, Lampa naftowa Łukasiewicza — 1853."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:slot_1,kerosene_lamp",
        "text": {
          "uk": "Перша картка на осі — Гасова лампа Лукасевича.",
          "en": "The first card on the timeline is Łukasiewicz’s kerosene lamp.",
          "pl": "Pierwsza karta na osi to Lampa naftowa Łukasiewicza."
        }
      }
    ]
  },
  {
    "id": "T0065",
    "key": "home_inv:pl:sort_aeroscope",
    "only": [
      "pl"
    ],
    "level": 6,
    "category": "home_communication",
    "mechanic": "UI_SORTER_BINS",
    "prompt": {
      "uk": "У яку скриньку покласти картку «Аероскоп Прошинського»?",
      "en": "Which box does the card “Prószyński’s aeroscope” go in?",
      "pl": "Do którego pudełka włożyć kartę „Aeroskop Prószyńskiego”?"
    },
    "item": {
      "id": "aeroscope",
      "emoji": "🎥",
      "label": {
        "uk": "Аероскоп Прошинського",
        "en": "Prószyński’s aeroscope",
        "pl": "Aeroskop Prószyńskiego"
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
          "uk": "Наука й медицина",
          "en": "Science and medicine",
          "pl": "Nauka i medycyna"
        }
      },
      {
        "id": "home",
        "emoji": "🏠",
        "label": {
          "uk": "Дім, побут і дозвілля",
          "en": "Home, everyday life and fun",
          "pl": "Dom, życie codzienne i rozrywka"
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
          "uk": "Цей польський винахідник придумав легку кінокамеру.",
          "en": "This Polish inventor thought up a light film camera.",
          "pl": "Ten polski wynalazca wymyślił lekką kamerę filmową."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Його камера працювала на стисненому повітрі, тож оператор тримав її в руках.",
          "en": "His camera ran on compressed air, so the operator could hold it in his hands.",
          "pl": "Jego kamera działała na sprężone powietrze, więc operator trzymał ją w rękach."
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

## Рівень 7 — 🇵🇱 Скраплене повітря
```json
[
  {
    "id": "T0066",
    "key": "home_inv:pl:mystery_liquid_air",
    "only": [
      "pl"
    ],
    "level": 7,
    "category": "home_medicine_chemistry",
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
        "emoji": "❄️",
        "label": {
          "uk": "Сильний холод",
          "en": "Bitter cold",
          "pl": "Silny mróz"
        }
      },
      {
        "id": "clue_2",
        "emoji": "💧",
        "label": {
          "uk": "Краплі кисню",
          "en": "Drops of oxygen",
          "pl": "Krople tlenu"
        }
      },
      {
        "id": "clue_3",
        "emoji": "🧪",
        "label": {
          "uk": "Лабораторія в Кракові",
          "en": "A laboratory in Kraków",
          "pl": "Laboratorium w Krakowie"
        }
      }
    ],
    "options": [
      {
        "id": "polio_vaccine",
        "emoji": "💧",
        "label": {
          "uk": "Щеплення від поліомієліту",
          "en": "The polio vaccine",
          "pl": "Szczepionka przeciw polio"
        }
      },
      {
        "id": "liquid_air",
        "emoji": "❄️",
        "label": {
          "uk": "Скраплене повітря",
          "en": "Liquid air",
          "pl": "Skroplone powietrze"
        }
      },
      {
        "id": "enigma",
        "img": "things/inv_pl_enigma",
        "emoji": "🔐",
        "label": {
          "uk": "Розгадка шифру «Енігми»",
          "en": "Breaking the Enigma code",
          "pl": "Złamanie szyfru Enigmy"
        }
      },
      {
        "id": "kar65",
        "emoji": "🖥️",
        "label": {
          "uk": "Комп’ютер КАР-65",
          "en": "The KAR-65 computer",
          "pl": "Komputer KAR-65"
        }
      },
      {
        "id": "esperanto",
        "img": "things/inv_pl_esperanto",
        "emoji": "💬",
        "label": {
          "uk": "Мова есперанто",
          "en": "The language Esperanto",
          "pl": "Język esperanto"
        }
      },
      {
        "id": "aeroscope",
        "emoji": "🎥",
        "label": {
          "uk": "Аероскоп Прошинського",
          "en": "Prószyński’s aeroscope",
          "pl": "Aeroskop Prószyńskiego"
        }
      },
      {
        "id": "czochralski_crystal",
        "img": "things/inv_pl_crystal",
        "emoji": "💎",
        "label": {
          "uk": "Метод Чохральського",
          "en": "The Czochralski method",
          "pl": "Metoda Czochralskiego"
        }
      },
      {
        "id": "telectroscope",
        "emoji": "📺",
        "label": {
          "uk": "Телектроскоп Щепаника",
          "en": "Szczepanik’s telectroscope",
          "pl": "Telektroskop Szczepanika"
        }
      },
      {
        "id": "nagra",
        "emoji": "🎙️",
        "label": {
          "uk": "Магнітофон «Награ»",
          "en": "The Nagra tape recorder",
          "pl": "Magnetofon Nagra"
        }
      }
    ],
    "correctId": "liquid_air",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:clue_1",
        "text": {
          "uk": "Цей дослід зробили двоє вчених у Кракові.",
          "en": "This experiment was made by two scientists in Kraków.",
          "pl": "Ten eksperyment przeprowadziło dwóch uczonych w Krakowie."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "pulse:clue_2,clue_3",
        "text": {
          "uk": "У 1883 році вони вперше перетворили кисень і азот повітря на рідину.",
          "en": "In 1883 they were the first to turn the oxygen and nitrogen of the air into a liquid.",
          "pl": "W 1883 roku jako pierwsi skroplili tlen i azot z powietrza."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Скраплене повітря.",
          "en": "Four cards are left — Liquid air is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Skroplone powietrze."
        }
      }
    ]
  },
  {
    "id": "T0067",
    "key": "home_inv:pl:who_liquid_air",
    "only": [
      "pl"
    ],
    "level": 7,
    "category": "home_medicine_chemistry",
    "mechanic": "UI_GRID_CHOICE",
    "prompt": {
      "uk": "Який винахід пов’язаний із цим: Ольшевський і Врублевський, Краків?",
      "en": "Which invention goes with this: Olszewski and Wróblewski, Kraków?",
      "pl": "Który wynalazek wiąże się z tym: Olszewski i Wróblewski, Kraków?"
    },
    "options": [
      {
        "id": "typhus_vaccine",
        "img": "things/inv_pl_vaccine",
        "emoji": "🧫",
        "label": {
          "uk": "Щеплення від висипного тифу",
          "en": "The typhus vaccine",
          "pl": "Szczepionka przeciw tyfusowi"
        }
      },
      {
        "id": "telectroscope",
        "emoji": "📺",
        "label": {
          "uk": "Телектроскоп Щепаника",
          "en": "Szczepanik’s telectroscope",
          "pl": "Telektroskop Szczepanika"
        }
      },
      {
        "id": "kar65",
        "emoji": "🖥️",
        "label": {
          "uk": "Комп’ютер КАР-65",
          "en": "The KAR-65 computer",
          "pl": "Komputer KAR-65"
        }
      },
      {
        "id": "liquid_air",
        "emoji": "❄️",
        "label": {
          "uk": "Скраплене повітря",
          "en": "Liquid air",
          "pl": "Skroplone powietrze"
        }
      },
      {
        "id": "mine_detector",
        "img": "things/inv_pl_detector",
        "emoji": "🧲",
        "label": {
          "uk": "Міношукач Косацького",
          "en": "Kosacki’s mine detector",
          "pl": "Wykrywacz min Kosackiego"
        }
      },
      {
        "id": "polio_vaccine",
        "emoji": "💧",
        "label": {
          "uk": "Щеплення від поліомієліту",
          "en": "The polio vaccine",
          "pl": "Szczepionka przeciw polio"
        }
      },
      {
        "id": "nagra",
        "emoji": "🎙️",
        "label": {
          "uk": "Магнітофон «Награ»",
          "en": "The Nagra tape recorder",
          "pl": "Magnetofon Nagra"
        }
      },
      {
        "id": "esperanto",
        "img": "things/inv_pl_esperanto",
        "emoji": "💬",
        "label": {
          "uk": "Мова есперанто",
          "en": "The language Esperanto",
          "pl": "Język esperanto"
        }
      },
      {
        "id": "aeroscope",
        "emoji": "🎥",
        "label": {
          "uk": "Аероскоп Прошинського",
          "en": "Prószyński’s aeroscope",
          "pl": "Aeroskop Prószyńskiego"
        }
      }
    ],
    "correctId": "liquid_air",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Цей дослід зробили двоє вчених у Кракові.",
          "en": "This experiment was made by two scientists in Kraków.",
          "pl": "Ten eksperyment przeprowadziło dwóch uczonych w Krakowie."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "У 1883 році вони вперше перетворили кисень і азот повітря на рідину.",
          "en": "In 1883 they were the first to turn the oxygen and nitrogen of the air into a liquid.",
          "pl": "W 1883 roku jako pierwsi skroplili tlen i azot z powietrza."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Скраплене повітря.",
          "en": "Four cards are left — Liquid air is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Skroplone powietrze."
        }
      }
    ]
  },
  {
    "id": "T0068",
    "key": "home_inv:pl:match_bulletproof_vest_esperanto_liquid_air",
    "only": [
      "pl"
    ],
    "level": 7,
    "category": "home_medicine_chemistry",
    "mechanic": "UI_DRAG_MATCH",
    "prompt": {
      "uk": "З’єднай кожен винахід із тим, хто чи де його придумав",
      "en": "Match each invention with who or where it was thought up",
      "pl": "Połącz każdy wynalazek z tym, kto lub gdzie go wymyślił"
    },
    "items": [
      {
        "id": "liquid_air",
        "emoji": "❄️",
        "label": {
          "uk": "Скраплене повітря",
          "en": "Liquid air",
          "pl": "Skroplone powietrze"
        }
      },
      {
        "id": "esperanto",
        "emoji": "💬",
        "label": {
          "uk": "Мова есперанто",
          "en": "The language Esperanto",
          "pl": "Język esperanto"
        }
      },
      {
        "id": "bulletproof_vest",
        "emoji": "🦺",
        "label": {
          "uk": "Шовковий захисний жилет",
          "en": "The silk protective vest",
          "pl": "Jedwabna kamizelka ochronna"
        }
      }
    ],
    "slots": [
      {
        "id": "slot_bulletproof_vest",
        "emoji": "🧵",
        "label": {
          "uk": "Казимир Жеглень",
          "en": "Kazimierz Żeglen",
          "pl": "Kazimierz Żeglen"
        }
      },
      {
        "id": "slot_esperanto",
        "emoji": "💬",
        "label": {
          "uk": "Людвік Заменгоф",
          "en": "L. L. Zamenhof",
          "pl": "Ludwik Zamenhof"
        }
      },
      {
        "id": "slot_liquid_air",
        "emoji": "❄️",
        "label": {
          "uk": "Ольшевський і Врублевський, Краків",
          "en": "Olszewski and Wróblewski, Kraków",
          "pl": "Olszewski i Wróblewski, Kraków"
        }
      }
    ],
    "pairs": {
      "liquid_air": "slot_liquid_air",
      "esperanto": "slot_esperanto",
      "bulletproof_vest": "slot_bulletproof_vest"
    },
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Згадай, хто придумав кожну річ і в якому місті.",
          "en": "Think who thought up each thing and in which city.",
          "pl": "Pomyśl, kto wymyślił każdą rzecz i w jakim mieście."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей дослід зробили двоє вчених у Кракові.",
          "en": "This experiment was made by two scientists in Kraków.",
          "pl": "Ten eksperyment przeprowadziło dwóch uczonych w Krakowie."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:liquid_air,slot_liquid_air",
        "text": {
          "uk": "Перша пара світиться: Скраплене повітря — Ольшевський і Врублевський, Краків.",
          "en": "The first pair is glowing: Liquid air — Olszewski and Wróblewski, Kraków.",
          "pl": "Pierwsza para świeci: Skroplone powietrze — Olszewski i Wróblewski, Kraków."
        }
      }
    ]
  },
  {
    "id": "T0069",
    "key": "home_inv:pl:chrono_liquid_air_aeroscope_polio_vaccine",
    "only": [
      "pl"
    ],
    "level": 7,
    "category": "home_everyday",
    "mechanic": "UI_CHRONO_SEQUENCE",
    "prompt": {
      "uk": "Розстав винаходи Польщі на часовій лінії: від найдавнішого до найновішого",
      "en": "Place the inventions of Poland on the timeline from the earliest to the latest",
      "pl": "Ułóż wynalazki Polski na osi czasu: od najdawniejszego do najnowszego"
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
        "id": "liquid_air",
        "emoji": "❄️",
        "label": {
          "uk": "Скраплене повітря",
          "en": "Liquid air",
          "pl": "Skroplone powietrze"
        }
      },
      {
        "id": "aeroscope",
        "emoji": "🎥",
        "label": {
          "uk": "Аероскоп Прошинського",
          "en": "Prószyński’s aeroscope",
          "pl": "Aeroskop Prószyńskiego"
        }
      },
      {
        "id": "polio_vaccine",
        "emoji": "💧",
        "label": {
          "uk": "Щеплення від поліомієліту",
          "en": "The polio vaccine",
          "pl": "Szczepionka przeciw polio"
        }
      }
    ],
    "initial": [
      "aeroscope",
      "liquid_air",
      "polio_vaccine"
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
          "uk": "Роки винаходу: Аероскоп Прошинського — 1909, Скраплене повітря — 1883, Щеплення від поліомієліту — 1950.",
          "en": "Years of invention: Prószyński’s aeroscope — 1909, Liquid air — 1883, The polio vaccine — 1950.",
          "pl": "Lata wynalezienia: Aeroskop Prószyńskiego — 1909, Skroplone powietrze — 1883, Szczepionka przeciw polio — 1950."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:slot_1,liquid_air",
        "text": {
          "uk": "Перша картка на осі — Скраплене повітря.",
          "en": "The first card on the timeline is Liquid air.",
          "pl": "Pierwsza karta na osi to Skroplone powietrze."
        }
      }
    ]
  },
  {
    "id": "T0070",
    "key": "home_inv:pl:sort_liquid_air",
    "only": [
      "pl"
    ],
    "level": 7,
    "category": "home_medicine_chemistry",
    "mechanic": "UI_SORTER_BINS",
    "prompt": {
      "uk": "У яку скриньку покласти картку «Скраплене повітря»?",
      "en": "Which box does the card “Liquid air” go in?",
      "pl": "Do którego pudełka włożyć kartę „Skroplone powietrze”?"
    },
    "item": {
      "id": "liquid_air",
      "emoji": "❄️",
      "label": {
        "uk": "Скраплене повітря",
        "en": "Liquid air",
        "pl": "Skroplone powietrze"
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
          "uk": "Наука й медицина",
          "en": "Science and medicine",
          "pl": "Nauka i medycyna"
        }
      },
      {
        "id": "home",
        "emoji": "🏠",
        "label": {
          "uk": "Дім, побут і дозвілля",
          "en": "Home, everyday life and fun",
          "pl": "Dom, życie codzienne i rozrywka"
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
          "uk": "Цей дослід зробили двоє вчених у Кракові.",
          "en": "This experiment was made by two scientists in Kraków.",
          "pl": "Ten eksperyment przeprowadziło dwóch uczonych w Krakowie."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "У 1883 році вони вперше перетворили кисень і азот повітря на рідину.",
          "en": "In 1883 they were the first to turn the oxygen and nitrogen of the air into a liquid.",
          "pl": "W 1883 roku jako pierwsi skroplili tlen i azot z powietrza."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": null,
        "text": {
          "uk": "Цей винахід — у скриньці «Наука й медицина».",
          "en": "This invention goes in the box “Science and medicine”.",
          "pl": "Ten wynalazek trafia do pudełka „Nauka i medycyna”."
        }
      }
    ]
  }
]
```

## Рівень 8 — 🇵🇱 Перший зварний дорожній міст
```json
[
  {
    "id": "T0071",
    "key": "home_inv:pl:mystery_welded_bridge",
    "only": [
      "pl"
    ],
    "level": 8,
    "category": "home_aviation_space",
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
        "emoji": "🌉",
        "label": {
          "uk": "Міст через річку Слудвю",
          "en": "A bridge over the river Słudwia",
          "pl": "Most na rzece Słudwi"
        }
      },
      {
        "id": "clue_2",
        "emoji": "⚡",
        "label": {
          "uk": "Зварювання",
          "en": "Welding",
          "pl": "Spawanie"
        }
      },
      {
        "id": "clue_3",
        "emoji": "🛣️",
        "label": {
          "uk": "Дорога біля Ловіча",
          "en": "A road near Łowicz",
          "pl": "Droga pod Łowiczem"
        }
      }
    ],
    "options": [
      {
        "id": "czochralski_crystal",
        "img": "things/inv_pl_crystal",
        "emoji": "💎",
        "label": {
          "uk": "Метод Чохральського",
          "en": "The Czochralski method",
          "pl": "Metoda Czochralskiego"
        }
      },
      {
        "id": "aeroscope",
        "emoji": "🎥",
        "label": {
          "uk": "Аероскоп Прошинського",
          "en": "Prószyński’s aeroscope",
          "pl": "Aeroskop Prószyńskiego"
        }
      },
      {
        "id": "nagra",
        "emoji": "🎙️",
        "label": {
          "uk": "Магнітофон «Награ»",
          "en": "The Nagra tape recorder",
          "pl": "Magnetofon Nagra"
        }
      },
      {
        "id": "telectroscope",
        "emoji": "📺",
        "label": {
          "uk": "Телектроскоп Щепаника",
          "en": "Szczepanik’s telectroscope",
          "pl": "Telektroskop Szczepanika"
        }
      },
      {
        "id": "kar65",
        "emoji": "🖥️",
        "label": {
          "uk": "Комп’ютер КАР-65",
          "en": "The KAR-65 computer",
          "pl": "Komputer KAR-65"
        }
      },
      {
        "id": "welded_bridge",
        "emoji": "🌉",
        "label": {
          "uk": "Перший зварний дорожній міст",
          "en": "The first welded road bridge",
          "pl": "Pierwszy spawany most drogowy"
        }
      },
      {
        "id": "esperanto",
        "img": "things/inv_pl_esperanto",
        "emoji": "💬",
        "label": {
          "uk": "Мова есперанто",
          "en": "The language Esperanto",
          "pl": "Język esperanto"
        }
      },
      {
        "id": "polio_vaccine",
        "emoji": "💧",
        "label": {
          "uk": "Щеплення від поліомієліту",
          "en": "The polio vaccine",
          "pl": "Szczepionka przeciw polio"
        }
      },
      {
        "id": "liquid_air",
        "emoji": "❄️",
        "label": {
          "uk": "Скраплене повітря",
          "en": "Liquid air",
          "pl": "Skroplone powietrze"
        }
      }
    ],
    "correctId": "welded_bridge",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:clue_1",
        "text": {
          "uk": "Цей міст збудували біля міста Лович.",
          "en": "This bridge was built near the town of Łowicz.",
          "pl": "Ten most zbudowano pod Łowiczem."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "pulse:clue_2,clue_3",
        "text": {
          "uk": "У 1929 році він став першим у світі зварним дорожнім мостом.",
          "en": "In 1929 it became the world’s first welded road bridge.",
          "pl": "W 1929 roku stał się pierwszym na świecie spawanym mostem drogowym."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Перший зварний дорожній міст.",
          "en": "Four cards are left — The first welded road bridge is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Pierwszy spawany most drogowy."
        }
      }
    ]
  },
  {
    "id": "T0072",
    "key": "home_inv:pl:who_welded_bridge",
    "only": [
      "pl"
    ],
    "level": 8,
    "category": "home_aviation_space",
    "mechanic": "UI_GRID_CHOICE",
    "prompt": {
      "uk": "Який винахід пов’язаний із цим: Стефан Брила?",
      "en": "Which invention goes with this: Stefan Bryła?",
      "pl": "Który wynalazek wiąże się z tym: Stefan Bryła?"
    },
    "options": [
      {
        "id": "polio_vaccine",
        "emoji": "💧",
        "label": {
          "uk": "Щеплення від поліомієліту",
          "en": "The polio vaccine",
          "pl": "Szczepionka przeciw polio"
        }
      },
      {
        "id": "nagra",
        "emoji": "🎙️",
        "label": {
          "uk": "Магнітофон «Награ»",
          "en": "The Nagra tape recorder",
          "pl": "Magnetofon Nagra"
        }
      },
      {
        "id": "welded_bridge",
        "emoji": "🌉",
        "label": {
          "uk": "Перший зварний дорожній міст",
          "en": "The first welded road bridge",
          "pl": "Pierwszy spawany most drogowy"
        }
      },
      {
        "id": "aeroscope",
        "emoji": "🎥",
        "label": {
          "uk": "Аероскоп Прошинського",
          "en": "Prószyński’s aeroscope",
          "pl": "Aeroskop Prószyńskiego"
        }
      },
      {
        "id": "kar65",
        "emoji": "🖥️",
        "label": {
          "uk": "Комп’ютер КАР-65",
          "en": "The KAR-65 computer",
          "pl": "Komputer KAR-65"
        }
      },
      {
        "id": "walkie_talkie",
        "img": "things/inv_pl_radio",
        "emoji": "📻",
        "label": {
          "uk": "Переносна рація",
          "en": "The walkie-talkie",
          "pl": "Krótkofalówka"
        }
      },
      {
        "id": "lunar_rover_wheels",
        "img": "things/inv_pl_rover",
        "emoji": "🌙",
        "label": {
          "uk": "Місячний автомобіль",
          "en": "The lunar rover",
          "pl": "Łazik księżycowy"
        }
      },
      {
        "id": "telectroscope",
        "emoji": "📺",
        "label": {
          "uk": "Телектроскоп Щепаника",
          "en": "Szczepanik’s telectroscope",
          "pl": "Telektroskop Szczepanika"
        }
      },
      {
        "id": "liquid_air",
        "emoji": "❄️",
        "label": {
          "uk": "Скраплене повітря",
          "en": "Liquid air",
          "pl": "Skroplone powietrze"
        }
      }
    ],
    "correctId": "welded_bridge",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Цей міст збудували біля міста Лович.",
          "en": "This bridge was built near the town of Łowicz.",
          "pl": "Ten most zbudowano pod Łowiczem."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "У 1929 році він став першим у світі зварним дорожнім мостом.",
          "en": "In 1929 it became the world’s first welded road bridge.",
          "pl": "W 1929 roku stał się pierwszym na świecie spawanym mostem drogowym."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Перший зварний дорожній міст.",
          "en": "Four cards are left — The first welded road bridge is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Pierwszy spawany most drogowy."
        }
      }
    ]
  },
  {
    "id": "T0073",
    "key": "home_inv:pl:match_czochralski_crystal_vitamins_welded_bridge",
    "only": [
      "pl"
    ],
    "level": 8,
    "category": "home_aviation_space",
    "mechanic": "UI_DRAG_MATCH",
    "prompt": {
      "uk": "З’єднай кожен винахід із тим, хто чи де його придумав",
      "en": "Match each invention with who or where it was thought up",
      "pl": "Połącz każdy wynalazek z tym, kto lub gdzie go wymyślił"
    },
    "items": [
      {
        "id": "welded_bridge",
        "emoji": "🌉",
        "label": {
          "uk": "Перший зварний дорожній міст",
          "en": "The first welded road bridge",
          "pl": "Pierwszy spawany most drogowy"
        }
      },
      {
        "id": "czochralski_crystal",
        "emoji": "💎",
        "label": {
          "uk": "Метод Чохральського",
          "en": "The Czochralski method",
          "pl": "Metoda Czochralskiego"
        }
      },
      {
        "id": "vitamins",
        "emoji": "🍊",
        "label": {
          "uk": "Вітаміни",
          "en": "Vitamins",
          "pl": "Witaminy"
        }
      }
    ],
    "slots": [
      {
        "id": "slot_welded_bridge",
        "emoji": "🌉",
        "label": {
          "uk": "Стефан Брила",
          "en": "Stefan Bryła",
          "pl": "Stefan Bryła"
        }
      },
      {
        "id": "slot_vitamins",
        "emoji": "🍊",
        "label": {
          "uk": "Казимир Функ",
          "en": "Casimir Funk",
          "pl": "Kazimierz Funk"
        }
      },
      {
        "id": "slot_czochralski_crystal",
        "emoji": "💎",
        "label": {
          "uk": "Ян Чохральський",
          "en": "Jan Czochralski",
          "pl": "Jan Czochralski"
        }
      }
    ],
    "pairs": {
      "welded_bridge": "slot_welded_bridge",
      "czochralski_crystal": "slot_czochralski_crystal",
      "vitamins": "slot_vitamins"
    },
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Згадай, хто придумав кожну річ і в якому місті.",
          "en": "Think who thought up each thing and in which city.",
          "pl": "Pomyśl, kto wymyślił każdą rzecz i w jakim mieście."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей міст збудували біля міста Лович.",
          "en": "This bridge was built near the town of Łowicz.",
          "pl": "Ten most zbudowano pod Łowiczem."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:welded_bridge,slot_welded_bridge",
        "text": {
          "uk": "Перша пара світиться: Перший зварний дорожній міст — Стефан Брила.",
          "en": "The first pair is glowing: The first welded road bridge — Stefan Bryła.",
          "pl": "Pierwsza para świeci: Pierwszy spawany most drogowy — Stefan Bryła."
        }
      }
    ]
  },
  {
    "id": "T0074",
    "key": "home_inv:pl:chrono_esperanto_welded_bridge_lunar_rover_wheels",
    "only": [
      "pl"
    ],
    "level": 8,
    "category": "home_everyday",
    "mechanic": "UI_CHRONO_SEQUENCE",
    "prompt": {
      "uk": "Розстав винаходи Польщі на часовій лінії: від найдавнішого до найновішого",
      "en": "Place the inventions of Poland on the timeline from the earliest to the latest",
      "pl": "Ułóż wynalazki Polski na osi czasu: od najdawniejszego do najnowszego"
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
        "id": "esperanto",
        "emoji": "💬",
        "label": {
          "uk": "Мова есперанто",
          "en": "The language Esperanto",
          "pl": "Język esperanto"
        }
      },
      {
        "id": "welded_bridge",
        "emoji": "🌉",
        "label": {
          "uk": "Перший зварний дорожній міст",
          "en": "The first welded road bridge",
          "pl": "Pierwszy spawany most drogowy"
        }
      },
      {
        "id": "lunar_rover_wheels",
        "emoji": "🌙",
        "label": {
          "uk": "Місячний автомобіль",
          "en": "The lunar rover",
          "pl": "Łazik księżycowy"
        }
      }
    ],
    "initial": [
      "lunar_rover_wheels",
      "welded_bridge",
      "esperanto"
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
          "uk": "Роки винаходу: Місячний автомобіль — 1971, Перший зварний дорожній міст — 1929, Мова есперанто — 1887.",
          "en": "Years of invention: The lunar rover — 1971, The first welded road bridge — 1929, The language Esperanto — 1887.",
          "pl": "Lata wynalezienia: Łazik księżycowy — 1971, Pierwszy spawany most drogowy — 1929, Język esperanto — 1887."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:slot_1,esperanto",
        "text": {
          "uk": "Перша картка на осі — Мова есперанто.",
          "en": "The first card on the timeline is The language Esperanto.",
          "pl": "Pierwsza karta na osi to Język esperanto."
        }
      }
    ]
  },
  {
    "id": "T0075",
    "key": "home_inv:pl:sort_welded_bridge",
    "only": [
      "pl"
    ],
    "level": 8,
    "category": "home_aviation_space",
    "mechanic": "UI_SORTER_BINS",
    "prompt": {
      "uk": "У яку скриньку покласти картку «Перший зварний дорожній міст»?",
      "en": "Which box does the card “The first welded road bridge” go in?",
      "pl": "Do którego pudełka włożyć kartę „Pierwszy spawany most drogowy”?"
    },
    "item": {
      "id": "welded_bridge",
      "emoji": "🌉",
      "label": {
        "uk": "Перший зварний дорожній міст",
        "en": "The first welded road bridge",
        "pl": "Pierwszy spawany most drogowy"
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
          "uk": "Наука й медицина",
          "en": "Science and medicine",
          "pl": "Nauka i medycyna"
        }
      },
      {
        "id": "home",
        "emoji": "🏠",
        "label": {
          "uk": "Дім, побут і дозвілля",
          "en": "Home, everyday life and fun",
          "pl": "Dom, życie codzienne i rozrywka"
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
          "uk": "Цей міст збудували біля міста Лович.",
          "en": "This bridge was built near the town of Łowicz.",
          "pl": "Ten most zbudowano pod Łowiczem."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "У 1929 році він став першим у світі зварним дорожнім мостом.",
          "en": "In 1929 it became the world’s first welded road bridge.",
          "pl": "W 1929 roku stał się pierwszym na świecie spawanym mostem drogowym."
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

## Рівень 1 — 🇺🇸 перші великі винаходи
```json
[
  {
    "id": "T0076",
    "key": "home_inv:us:mystery_model_t",
    "only": [
      "us"
    ],
    "level": 1,
    "category": "home_aviation_space",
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
        "emoji": "🚙",
        "label": {
          "uk": "Чорний автомобіль",
          "en": "A black car",
          "pl": "Czarny samochód"
        }
      },
      {
        "id": "clue_2",
        "emoji": "🏭",
        "label": {
          "uk": "Конвеєр",
          "en": "An assembly line",
          "pl": "Taśma montażowa"
        }
      },
      {
        "id": "clue_3",
        "emoji": "👨‍👩‍👧",
        "label": {
          "uk": "Машина для звичайної родини",
          "en": "A car for an ordinary family",
          "pl": "Auto dla zwykłej rodziny"
        }
      }
    ],
    "options": [
      {
        "id": "airplane",
        "img": "things/inv_plane",
        "emoji": "✈️",
        "label": {
          "uk": "Літак братів Райт",
          "en": "The Wright brothers’ aeroplane",
          "pl": "Samolot braci Wright"
        }
      },
      {
        "id": "cookie",
        "emoji": "🍪",
        "label": {
          "uk": "Печиво з шоколадною крихтою",
          "en": "The chocolate chip cookie",
          "pl": "Ciastko z kawałkami czekolady"
        }
      },
      {
        "id": "telephone",
        "img": "things/inv_telephone",
        "emoji": "☎️",
        "label": {
          "uk": "Телефон Белла",
          "en": "Bell’s telephone",
          "pl": "Telefon Bella"
        }
      },
      {
        "id": "lightning_rod",
        "emoji": "⚡",
        "label": {
          "uk": "Громовідвід Франкліна",
          "en": "Franklin’s lightning rod",
          "pl": "Piorunochron Franklina"
        }
      },
      {
        "id": "crayons",
        "emoji": "🖍️",
        "label": {
          "uk": "Воскові олівці Crayola",
          "en": "Crayola crayons",
          "pl": "Kredki świecowe Crayola"
        }
      },
      {
        "id": "telegraph",
        "emoji": "📠",
        "label": {
          "uk": "Телеграф і абетка Морзе",
          "en": "The telegraph and Morse code",
          "pl": "Telegraf i alfabet Morse’a"
        }
      },
      {
        "id": "model_t",
        "emoji": "🚙",
        "label": {
          "uk": "Автомобіль «Модель Т»",
          "en": "The Model T car",
          "pl": "Samochód Model T"
        }
      },
      {
        "id": "ferris_wheel",
        "emoji": "🎡",
        "label": {
          "uk": "Оглядове колесо",
          "en": "The Ferris wheel",
          "pl": "Diabelski młyn"
        }
      },
      {
        "id": "light_bulb",
        "img": "things/inv_bulb",
        "emoji": "💡",
        "label": {
          "uk": "Лампочка Едісона",
          "en": "Edison’s light bulb",
          "pl": "Żarówka Edisona"
        }
      }
    ],
    "correctId": "model_t",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:clue_1",
        "text": {
          "uk": "Цей автомобіль з’явився в 1908 році.",
          "en": "This car appeared in 1908.",
          "pl": "Ten samochód pojawił się w 1908 roku."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "pulse:clue_2,clue_3",
        "text": {
          "uk": "Завдяки конвеєру його могли купити багато родин.",
          "en": "Thanks to the assembly line many families could buy one.",
          "pl": "Dzięki taśmie montażowej mogło go kupić wiele rodzin."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Автомобіль «Модель Т».",
          "en": "Four cards are left — The Model T car is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Samochód Model T."
        }
      }
    ]
  },
  {
    "id": "T0077",
    "key": "home_inv:us:mystery_cookie",
    "only": [
      "us"
    ],
    "level": 1,
    "category": "home_everyday",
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
        "emoji": "🍪",
        "label": {
          "uk": "Печиво",
          "en": "A cookie",
          "pl": "Ciastko"
        }
      },
      {
        "id": "clue_2",
        "emoji": "🍫",
        "label": {
          "uk": "Шматочки шоколаду в тісті",
          "en": "Bits of chocolate in the dough",
          "pl": "Kawałki czekolady w cieście"
        }
      },
      {
        "id": "clue_3",
        "emoji": "🏡",
        "label": {
          "uk": "Затишний заїжджий дім",
          "en": "A cosy roadside inn",
          "pl": "Przytulny zajazd"
        }
      }
    ],
    "options": [
      {
        "id": "cookie",
        "emoji": "🍪",
        "label": {
          "uk": "Печиво з шоколадною крихтою",
          "en": "The chocolate chip cookie",
          "pl": "Ciastko z kawałkami czekolady"
        }
      },
      {
        "id": "lightning_rod",
        "emoji": "⚡",
        "label": {
          "uk": "Громовідвід Франкліна",
          "en": "Franklin’s lightning rod",
          "pl": "Piorunochron Franklina"
        }
      },
      {
        "id": "model_t",
        "emoji": "🚙",
        "label": {
          "uk": "Автомобіль «Модель Т»",
          "en": "The Model T car",
          "pl": "Samochód Model T"
        }
      },
      {
        "id": "airplane",
        "img": "things/inv_plane",
        "emoji": "✈️",
        "label": {
          "uk": "Літак братів Райт",
          "en": "The Wright brothers’ aeroplane",
          "pl": "Samolot braci Wright"
        }
      },
      {
        "id": "crayons",
        "emoji": "🖍️",
        "label": {
          "uk": "Воскові олівці Crayola",
          "en": "Crayola crayons",
          "pl": "Kredki świecowe Crayola"
        }
      },
      {
        "id": "light_bulb",
        "img": "things/inv_bulb",
        "emoji": "💡",
        "label": {
          "uk": "Лампочка Едісона",
          "en": "Edison’s light bulb",
          "pl": "Żarówka Edisona"
        }
      },
      {
        "id": "telegraph",
        "emoji": "📠",
        "label": {
          "uk": "Телеграф і абетка Морзе",
          "en": "The telegraph and Morse code",
          "pl": "Telegraf i alfabet Morse’a"
        }
      },
      {
        "id": "telephone",
        "img": "things/inv_telephone",
        "emoji": "☎️",
        "label": {
          "uk": "Телефон Белла",
          "en": "Bell’s telephone",
          "pl": "Telefon Bella"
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
    "correctId": "cookie",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:clue_1",
        "text": {
          "uk": "Цей смачний винахід з’явився на кухні заїжджого дому.",
          "en": "This tasty invention appeared in the kitchen of an inn.",
          "pl": "Ten smaczny wynalazek powstał w kuchni zajazdu."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "pulse:clue_2,clue_3",
        "text": {
          "uk": "У 1938 році Рут Вейкфілд додала в тісто шматочки шоколаду.",
          "en": "In 1938 Ruth Wakefield added bits of chocolate to the dough.",
          "pl": "W 1938 roku Ruth Wakefield dodała do ciasta kawałki czekolady."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Печиво з шоколадною крихтою.",
          "en": "Four cards are left — The chocolate chip cookie is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Ciastko z kawałkami czekolady."
        }
      }
    ]
  },
  {
    "id": "T0078",
    "key": "home_inv:us:match_crayons_ferris_wheel_telegraph",
    "only": [
      "us"
    ],
    "level": 1,
    "category": "home_communication",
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
          "uk": "Телеграф і абетка Морзе",
          "en": "The telegraph and Morse code",
          "pl": "Telegraf i alfabet Morse’a"
        }
      },
      {
        "id": "crayons",
        "emoji": "🖍️",
        "label": {
          "uk": "Воскові олівці Crayola",
          "en": "Crayola crayons",
          "pl": "Kredki świecowe Crayola"
        }
      },
      {
        "id": "ferris_wheel",
        "emoji": "🎡",
        "label": {
          "uk": "Оглядове колесо",
          "en": "The Ferris wheel",
          "pl": "Diabelski młyn"
        }
      }
    ],
    "slots": [
      {
        "id": "slot_crayons",
        "emoji": "🖍️",
        "label": {
          "uk": "фірма Binney & Smith",
          "en": "the company Binney & Smith",
          "pl": "firma Binney & Smith"
        }
      },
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
        "id": "slot_ferris_wheel",
        "emoji": "🎡",
        "label": {
          "uk": "Джордж Ферріс, Чикаго",
          "en": "George Ferris, Chicago",
          "pl": "George Ferris, Chicago"
        }
      }
    ],
    "pairs": {
      "telegraph": "slot_telegraph",
      "crayons": "slot_crayons",
      "ferris_wheel": "slot_ferris_wheel"
    },
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Згадай, хто придумав кожну річ і в якому місті.",
          "en": "Think who thought up each thing and in which city.",
          "pl": "Pomyśl, kto wymyślił każdą rzecz i w jakim mieście."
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
          "uk": "Перша пара світиться: Телеграф і абетка Морзе — Семюел Морзе.",
          "en": "The first pair is glowing: The telegraph and Morse code — Samuel Morse.",
          "pl": "Pierwsza para świeci: Telegraf i alfabet Morse’a — Samuel Morse."
        }
      }
    ]
  },
  {
    "id": "T0079",
    "key": "home_inv:us:sort_elevator",
    "only": [
      "us"
    ],
    "level": 1,
    "category": "home_aviation_space",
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
          "uk": "Наука й медицина",
          "en": "Science and medicine",
          "pl": "Nauka i medycyna"
        }
      },
      {
        "id": "home",
        "emoji": "🏠",
        "label": {
          "uk": "Дім, побут і дозвілля",
          "en": "Home, everyday life and fun",
          "pl": "Dom, życie codzienne i rozrywka"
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
        "board": null,
        "text": {
          "uk": "Цей винахід — у скриньці «Транспорт і подорожі».",
          "en": "This invention goes in the box “Transport and travel”.",
          "pl": "Ten wynalazek trafia do pudełka „Transport i podróże”."
        }
      }
    ]
  },
  {
    "id": "T0080",
    "key": "home_inv:us:chrono_lightning_rod_model_t_cookie",
    "only": [
      "us"
    ],
    "level": 1,
    "category": "home_everyday",
    "mechanic": "UI_CHRONO_SEQUENCE",
    "prompt": {
      "uk": "Розстав винаходи США на часовій лінії: від найдавнішого до найновішого",
      "en": "Place the inventions of the USA on the timeline from the earliest to the latest",
      "pl": "Ułóż wynalazki USA na osi czasu: od najdawniejszego do najnowszego"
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
        "id": "lightning_rod",
        "emoji": "⚡",
        "label": {
          "uk": "Громовідвід Франкліна",
          "en": "Franklin’s lightning rod",
          "pl": "Piorunochron Franklina"
        }
      },
      {
        "id": "model_t",
        "emoji": "🚙",
        "label": {
          "uk": "Автомобіль «Модель Т»",
          "en": "The Model T car",
          "pl": "Samochód Model T"
        }
      },
      {
        "id": "cookie",
        "emoji": "🍪",
        "label": {
          "uk": "Печиво з шоколадною крихтою",
          "en": "The chocolate chip cookie",
          "pl": "Ciastko z kawałkami czekolady"
        }
      }
    ],
    "initial": [
      "cookie",
      "model_t",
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
          "uk": "Роки винаходу: Печиво з шоколадною крихтою — 1938, Автомобіль «Модель Т» — 1908, Громовідвід Франкліна — 1752.",
          "en": "Years of invention: The chocolate chip cookie — 1938, The Model T car — 1908, Franklin’s lightning rod — 1752.",
          "pl": "Lata wynalezienia: Ciastko z kawałkami czekolady — 1938, Samochód Model T — 1908, Piorunochron Franklina — 1752."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:slot_1,lightning_rod",
        "text": {
          "uk": "Перша картка на осі — Громовідвід Франкліна.",
          "en": "The first card on the timeline is Franklin’s lightning rod.",
          "pl": "Pierwsza karta na osi to Piorunochron Franklina."
        }
      }
    ]
  }
]
```

## Рівень 2 — 🇺🇸 Транзистор
```json
[
  {
    "id": "T0081",
    "key": "home_inv:us:mystery_transistor",
    "only": [
      "us"
    ],
    "level": 2,
    "category": "home_communication",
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
        "emoji": "📟",
        "label": {
          "uk": "Крихітна деталь із трьома ніжками",
          "en": "A tiny part with three legs",
          "pl": "Malutki element z trzema nóżkami"
        }
      },
      {
        "id": "clue_2",
        "emoji": "📻",
        "label": {
          "uk": "Кишеньковий радіоприймач",
          "en": "A pocket radio",
          "pl": "Radio kieszonkowe"
        }
      },
      {
        "id": "clue_3",
        "emoji": "💻",
        "label": {
          "uk": "Мільйони таких деталей у комп’ютері",
          "en": "Millions of them in a computer",
          "pl": "Miliony takich elementów w komputerze"
        }
      }
    ],
    "options": [
      {
        "id": "ferris_wheel",
        "emoji": "🎡",
        "label": {
          "uk": "Оглядове колесо",
          "en": "The Ferris wheel",
          "pl": "Diabelski młyn"
        }
      },
      {
        "id": "crayons",
        "emoji": "🖍️",
        "label": {
          "uk": "Воскові олівці Crayola",
          "en": "Crayola crayons",
          "pl": "Kredki świecowe Crayola"
        }
      },
      {
        "id": "telephone",
        "img": "things/inv_telephone",
        "emoji": "☎️",
        "label": {
          "uk": "Телефон Белла",
          "en": "Bell’s telephone",
          "pl": "Telefon Bella"
        }
      },
      {
        "id": "telegraph",
        "emoji": "📠",
        "label": {
          "uk": "Телеграф і абетка Морзе",
          "en": "The telegraph and Morse code",
          "pl": "Telegraf i alfabet Morse’a"
        }
      },
      {
        "id": "model_t",
        "emoji": "🚙",
        "label": {
          "uk": "Автомобіль «Модель Т»",
          "en": "The Model T car",
          "pl": "Samochód Model T"
        }
      },
      {
        "id": "light_bulb",
        "img": "things/inv_bulb",
        "emoji": "💡",
        "label": {
          "uk": "Лампочка Едісона",
          "en": "Edison’s light bulb",
          "pl": "Żarówka Edisona"
        }
      },
      {
        "id": "airplane",
        "img": "things/inv_plane",
        "emoji": "✈️",
        "label": {
          "uk": "Літак братів Райт",
          "en": "The Wright brothers’ aeroplane",
          "pl": "Samolot braci Wright"
        }
      },
      {
        "id": "transistor",
        "emoji": "📟",
        "label": {
          "uk": "Транзистор",
          "en": "The transistor",
          "pl": "Tranzystor"
        }
      },
      {
        "id": "cookie",
        "emoji": "🍪",
        "label": {
          "uk": "Печиво з шоколадною крихтою",
          "en": "The chocolate chip cookie",
          "pl": "Ciastko z kawałkami czekolady"
        }
      }
    ],
    "correctId": "transistor",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:clue_1",
        "text": {
          "uk": "Ця крихітна деталь керує струмом в електроніці.",
          "en": "This tiny part controls current in electronics.",
          "pl": "Ten malutki element steruje prądem w elektronice."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "pulse:clue_2,clue_3",
        "text": {
          "uk": "Її створили в США в 1947 році, і завдяки їй з’явилися маленькі радіо й комп’ютери.",
          "en": "It was made in the USA in 1947, and thanks to it small radios and computers appeared.",
          "pl": "Stworzono go w USA w 1947 roku i dzięki niemu powstały małe radia i komputery."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Транзистор.",
          "en": "Four cards are left — The transistor is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Tranzystor."
        }
      }
    ]
  },
  {
    "id": "T0082",
    "key": "home_inv:us:who_transistor",
    "only": [
      "us"
    ],
    "level": 2,
    "category": "home_communication",
    "mechanic": "UI_GRID_CHOICE",
    "prompt": {
      "uk": "Який винахід пов’язаний із цим: лабораторія Белла, США?",
      "en": "Which invention goes with this: Bell Labs, USA?",
      "pl": "Który wynalazek wiąże się z tym: Laboratoria Bella, USA?"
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
        "id": "ferris_wheel",
        "emoji": "🎡",
        "label": {
          "uk": "Оглядове колесо",
          "en": "The Ferris wheel",
          "pl": "Diabelski młyn"
        }
      },
      {
        "id": "telephone",
        "img": "things/inv_telephone",
        "emoji": "☎️",
        "label": {
          "uk": "Телефон Белла",
          "en": "Bell’s telephone",
          "pl": "Telefon Bella"
        }
      },
      {
        "id": "crayons",
        "emoji": "🖍️",
        "label": {
          "uk": "Воскові олівці Crayola",
          "en": "Crayola crayons",
          "pl": "Kredki świecowe Crayola"
        }
      },
      {
        "id": "transistor",
        "emoji": "📟",
        "label": {
          "uk": "Транзистор",
          "en": "The transistor",
          "pl": "Tranzystor"
        }
      },
      {
        "id": "light_bulb",
        "img": "things/inv_bulb",
        "emoji": "💡",
        "label": {
          "uk": "Лампочка Едісона",
          "en": "Edison’s light bulb",
          "pl": "Żarówka Edisona"
        }
      },
      {
        "id": "telegraph",
        "emoji": "📠",
        "label": {
          "uk": "Телеграф і абетка Морзе",
          "en": "The telegraph and Morse code",
          "pl": "Telegraf i alfabet Morse’a"
        }
      },
      {
        "id": "model_t",
        "emoji": "🚙",
        "label": {
          "uk": "Автомобіль «Модель Т»",
          "en": "The Model T car",
          "pl": "Samochód Model T"
        }
      },
      {
        "id": "lightning_rod",
        "emoji": "⚡",
        "label": {
          "uk": "Громовідвід Франкліна",
          "en": "Franklin’s lightning rod",
          "pl": "Piorunochron Franklina"
        }
      }
    ],
    "correctId": "transistor",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Ця крихітна деталь керує струмом в електроніці.",
          "en": "This tiny part controls current in electronics.",
          "pl": "Ten malutki element steruje prądem w elektronice."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Її створили в США в 1947 році, і завдяки їй з’явилися маленькі радіо й комп’ютери.",
          "en": "It was made in the USA in 1947, and thanks to it small radios and computers appeared.",
          "pl": "Stworzono go w USA w 1947 roku i dzięki niemu powstały małe radia i komputery."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Транзистор.",
          "en": "Four cards are left — The transistor is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Tranzystor."
        }
      }
    ]
  },
  {
    "id": "T0083",
    "key": "home_inv:us:match_cookie_light_bulb_transistor",
    "only": [
      "us"
    ],
    "level": 2,
    "category": "home_communication",
    "mechanic": "UI_DRAG_MATCH",
    "prompt": {
      "uk": "З’єднай кожен винахід із тим, хто чи де його придумав",
      "en": "Match each invention with who or where it was thought up",
      "pl": "Połącz każdy wynalazek z tym, kto lub gdzie go wymyślił"
    },
    "items": [
      {
        "id": "transistor",
        "emoji": "📟",
        "label": {
          "uk": "Транзистор",
          "en": "The transistor",
          "pl": "Tranzystor"
        }
      },
      {
        "id": "light_bulb",
        "emoji": "💡",
        "label": {
          "uk": "Лампочка Едісона",
          "en": "Edison’s light bulb",
          "pl": "Żarówka Edisona"
        }
      },
      {
        "id": "cookie",
        "emoji": "🍪",
        "label": {
          "uk": "Печиво з шоколадною крихтою",
          "en": "The chocolate chip cookie",
          "pl": "Ciastko z kawałkami czekolady"
        }
      }
    ],
    "slots": [
      {
        "id": "slot_cookie",
        "emoji": "🍪",
        "label": {
          "uk": "Рут Вейкфілд, Массачусетс",
          "en": "Ruth Wakefield, Massachusetts",
          "pl": "Ruth Wakefield, Massachusetts"
        }
      },
      {
        "id": "slot_light_bulb",
        "emoji": "🔥",
        "label": {
          "uk": "Томас Едісон, Менло-Парк",
          "en": "Thomas Edison, Menlo Park",
          "pl": "Thomas Edison, Menlo Park"
        }
      },
      {
        "id": "slot_transistor",
        "emoji": "📟",
        "label": {
          "uk": "лабораторія Белла, США",
          "en": "Bell Labs, USA",
          "pl": "Laboratoria Bella, USA"
        }
      }
    ],
    "pairs": {
      "transistor": "slot_transistor",
      "light_bulb": "slot_light_bulb",
      "cookie": "slot_cookie"
    },
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Згадай, хто придумав кожну річ і в якому місті.",
          "en": "Think who thought up each thing and in which city.",
          "pl": "Pomyśl, kto wymyślił każdą rzecz i w jakim mieście."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Ця крихітна деталь керує струмом в електроніці.",
          "en": "This tiny part controls current in electronics.",
          "pl": "Ten malutki element steruje prądem w elektronice."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:transistor,slot_transistor",
        "text": {
          "uk": "Перша пара світиться: Транзистор — лабораторія Белла, США.",
          "en": "The first pair is glowing: The transistor — Bell Labs, USA.",
          "pl": "Pierwsza para świeci: Tranzystor — Laboratoria Bella, USA."
        }
      }
    ]
  },
  {
    "id": "T0084",
    "key": "home_inv:us:chrono_lightning_rod_ferris_wheel_transistor",
    "only": [
      "us"
    ],
    "level": 2,
    "category": "home_everyday",
    "mechanic": "UI_CHRONO_SEQUENCE",
    "prompt": {
      "uk": "Розстав винаходи США на часовій лінії: від найдавнішого до найновішого",
      "en": "Place the inventions of the USA on the timeline from the earliest to the latest",
      "pl": "Ułóż wynalazki USA na osi czasu: od najdawniejszego do najnowszego"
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
        "id": "lightning_rod",
        "emoji": "⚡",
        "label": {
          "uk": "Громовідвід Франкліна",
          "en": "Franklin’s lightning rod",
          "pl": "Piorunochron Franklina"
        }
      },
      {
        "id": "ferris_wheel",
        "emoji": "🎡",
        "label": {
          "uk": "Оглядове колесо",
          "en": "The Ferris wheel",
          "pl": "Diabelski młyn"
        }
      },
      {
        "id": "transistor",
        "emoji": "📟",
        "label": {
          "uk": "Транзистор",
          "en": "The transistor",
          "pl": "Tranzystor"
        }
      }
    ],
    "initial": [
      "transistor",
      "lightning_rod",
      "ferris_wheel"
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
          "uk": "Роки винаходу: Транзистор — 1947, Громовідвід Франкліна — 1752, Оглядове колесо — 1893.",
          "en": "Years of invention: The transistor — 1947, Franklin’s lightning rod — 1752, The Ferris wheel — 1893.",
          "pl": "Lata wynalezienia: Tranzystor — 1947, Piorunochron Franklina — 1752, Diabelski młyn — 1893."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:slot_1,lightning_rod",
        "text": {
          "uk": "Перша картка на осі — Громовідвід Франкліна.",
          "en": "The first card on the timeline is Franklin’s lightning rod.",
          "pl": "Pierwsza karta na osi to Piorunochron Franklina."
        }
      }
    ]
  },
  {
    "id": "T0085",
    "key": "home_inv:us:sort_transistor",
    "only": [
      "us"
    ],
    "level": 2,
    "category": "home_communication",
    "mechanic": "UI_SORTER_BINS",
    "prompt": {
      "uk": "У яку скриньку покласти картку «Транзистор»?",
      "en": "Which box does the card “The transistor” go in?",
      "pl": "Do którego pudełka włożyć kartę „Tranzystor”?"
    },
    "item": {
      "id": "transistor",
      "emoji": "📟",
      "label": {
        "uk": "Транзистор",
        "en": "The transistor",
        "pl": "Tranzystor"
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
          "uk": "Наука й медицина",
          "en": "Science and medicine",
          "pl": "Nauka i medycyna"
        }
      },
      {
        "id": "home",
        "emoji": "🏠",
        "label": {
          "uk": "Дім, побут і дозвілля",
          "en": "Home, everyday life and fun",
          "pl": "Dom, życie codzienne i rozrywka"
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
          "uk": "Ця крихітна деталь керує струмом в електроніці.",
          "en": "This tiny part controls current in electronics.",
          "pl": "Ten malutki element steruje prądem w elektronice."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Її створили в США в 1947 році, і завдяки їй з’явилися маленькі радіо й комп’ютери.",
          "en": "It was made in the USA in 1947, and thanks to it small radios and computers appeared.",
          "pl": "Stworzono go w USA w 1947 roku i dzięki niemu powstały małe radia i komputery."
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

## Рівень 3 — 🇺🇸 Світлофор із сигналом «увага»
```json
[
  {
    "id": "T0086",
    "key": "home_inv:us:mystery_traffic_light",
    "only": [
      "us"
    ],
    "level": 3,
    "category": "home_aviation_space",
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
        "emoji": "🚦",
        "label": {
          "uk": "Три сигнали",
          "en": "Three signals",
          "pl": "Trzy sygnały"
        }
      },
      {
        "id": "clue_2",
        "emoji": "🚗",
        "label": {
          "uk": "Перехрестя",
          "en": "A crossroads",
          "pl": "Skrzyżowanie"
        }
      },
      {
        "id": "clue_3",
        "emoji": "⚠️",
        "label": {
          "uk": "Сигнал «приготуйся»",
          "en": "A “get ready” signal",
          "pl": "Sygnał „uwaga”"
        }
      }
    ],
    "options": [
      {
        "id": "cookie",
        "emoji": "🍪",
        "label": {
          "uk": "Печиво з шоколадною крихтою",
          "en": "The chocolate chip cookie",
          "pl": "Ciastko z kawałkami czekolady"
        }
      },
      {
        "id": "model_t",
        "emoji": "🚙",
        "label": {
          "uk": "Автомобіль «Модель Т»",
          "en": "The Model T car",
          "pl": "Samochód Model T"
        }
      },
      {
        "id": "crayons",
        "emoji": "🖍️",
        "label": {
          "uk": "Воскові олівці Crayola",
          "en": "Crayola crayons",
          "pl": "Kredki świecowe Crayola"
        }
      },
      {
        "id": "traffic_light",
        "emoji": "🚦",
        "label": {
          "uk": "Світлофор із сигналом «увага»",
          "en": "The three-signal traffic light",
          "pl": "Sygnalizator z trzecim sygnałem"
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
        "id": "transistor",
        "emoji": "📟",
        "label": {
          "uk": "Транзистор",
          "en": "The transistor",
          "pl": "Tranzystor"
        }
      },
      {
        "id": "telegraph",
        "emoji": "📠",
        "label": {
          "uk": "Телеграф і абетка Морзе",
          "en": "The telegraph and Morse code",
          "pl": "Telegraf i alfabet Morse’a"
        }
      },
      {
        "id": "light_bulb",
        "img": "things/inv_bulb",
        "emoji": "💡",
        "label": {
          "uk": "Лампочка Едісона",
          "en": "Edison’s light bulb",
          "pl": "Żarówka Edisona"
        }
      },
      {
        "id": "lightning_rod",
        "emoji": "⚡",
        "label": {
          "uk": "Громовідвід Франкліна",
          "en": "Franklin’s lightning rod",
          "pl": "Piorunochron Franklina"
        }
      }
    ],
    "correctId": "traffic_light",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:clue_1",
        "text": {
          "uk": "Цей винахід допомагає машинам по черзі проїжджати перехрестя.",
          "en": "This invention helps cars take turns at a crossroads.",
          "pl": "Ten wynalazek pomaga autom po kolei przejeżdżać skrzyżowanie."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "pulse:clue_2,clue_3",
        "text": {
          "uk": "У 1923 році Морган запатентував сигнал, що попереджає водіїв зупинитися.",
          "en": "In 1923 Morgan patented a signal that warns drivers to stop.",
          "pl": "W 1923 roku Morgan opatentował sygnał ostrzegający kierowców, by się zatrzymali."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Світлофор із сигналом «увага».",
          "en": "Four cards are left — The three-signal traffic light is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Sygnalizator z trzecim sygnałem."
        }
      }
    ]
  },
  {
    "id": "T0087",
    "key": "home_inv:us:who_traffic_light",
    "only": [
      "us"
    ],
    "level": 3,
    "category": "home_aviation_space",
    "mechanic": "UI_GRID_CHOICE",
    "prompt": {
      "uk": "Який винахід пов’язаний із цим: Гаррет Морган?",
      "en": "Which invention goes with this: Garrett Morgan?",
      "pl": "Który wynalazek wiąże się z tym: Garrett Morgan?"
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
        "id": "ferris_wheel",
        "emoji": "🎡",
        "label": {
          "uk": "Оглядове колесо",
          "en": "The Ferris wheel",
          "pl": "Diabelski młyn"
        }
      },
      {
        "id": "telegraph",
        "emoji": "📠",
        "label": {
          "uk": "Телеграф і абетка Морзе",
          "en": "The telegraph and Morse code",
          "pl": "Telegraf i alfabet Morse’a"
        }
      },
      {
        "id": "airplane",
        "img": "things/inv_plane",
        "emoji": "✈️",
        "label": {
          "uk": "Літак братів Райт",
          "en": "The Wright brothers’ aeroplane",
          "pl": "Samolot braci Wright"
        }
      },
      {
        "id": "telephone",
        "img": "things/inv_telephone",
        "emoji": "☎️",
        "label": {
          "uk": "Телефон Белла",
          "en": "Bell’s telephone",
          "pl": "Telefon Bella"
        }
      },
      {
        "id": "transistor",
        "emoji": "📟",
        "label": {
          "uk": "Транзистор",
          "en": "The transistor",
          "pl": "Tranzystor"
        }
      },
      {
        "id": "traffic_light",
        "emoji": "🚦",
        "label": {
          "uk": "Світлофор із сигналом «увага»",
          "en": "The three-signal traffic light",
          "pl": "Sygnalizator z trzecim sygnałem"
        }
      },
      {
        "id": "lightning_rod",
        "emoji": "⚡",
        "label": {
          "uk": "Громовідвід Франкліна",
          "en": "Franklin’s lightning rod",
          "pl": "Piorunochron Franklina"
        }
      },
      {
        "id": "model_t",
        "emoji": "🚙",
        "label": {
          "uk": "Автомобіль «Модель Т»",
          "en": "The Model T car",
          "pl": "Samochód Model T"
        }
      }
    ],
    "correctId": "traffic_light",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Цей винахід допомагає машинам по черзі проїжджати перехрестя.",
          "en": "This invention helps cars take turns at a crossroads.",
          "pl": "Ten wynalazek pomaga autom po kolei przejeżdżać skrzyżowanie."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "У 1923 році Морган запатентував сигнал, що попереджає водіїв зупинитися.",
          "en": "In 1923 Morgan patented a signal that warns drivers to stop.",
          "pl": "W 1923 roku Morgan opatentował sygnał ostrzegający kierowców, by się zatrzymali."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Світлофор із сигналом «увага».",
          "en": "Four cards are left — The three-signal traffic light is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Sygnalizator z trzecim sygnałem."
        }
      }
    ]
  },
  {
    "id": "T0088",
    "key": "home_inv:us:match_airplane_model_t_traffic_light",
    "only": [
      "us"
    ],
    "level": 3,
    "category": "home_aviation_space",
    "mechanic": "UI_DRAG_MATCH",
    "prompt": {
      "uk": "З’єднай кожен винахід із тим, хто чи де його придумав",
      "en": "Match each invention with who or where it was thought up",
      "pl": "Połącz każdy wynalazek z tym, kto lub gdzie go wymyślił"
    },
    "items": [
      {
        "id": "traffic_light",
        "emoji": "🚦",
        "label": {
          "uk": "Світлофор із сигналом «увага»",
          "en": "The three-signal traffic light",
          "pl": "Sygnalizator z trzecim sygnałem"
        }
      },
      {
        "id": "airplane",
        "emoji": "✈️",
        "label": {
          "uk": "Літак братів Райт",
          "en": "The Wright brothers’ aeroplane",
          "pl": "Samolot braci Wright"
        }
      },
      {
        "id": "model_t",
        "emoji": "🚙",
        "label": {
          "uk": "Автомобіль «Модель Т»",
          "en": "The Model T car",
          "pl": "Samochód Model T"
        }
      }
    ],
    "slots": [
      {
        "id": "slot_airplane",
        "emoji": "🪽",
        "label": {
          "uk": "брати Райт, Кітті-Гок",
          "en": "the Wright brothers, Kitty Hawk",
          "pl": "bracia Wright, Kitty Hawk"
        }
      },
      {
        "id": "slot_model_t",
        "emoji": "🚙",
        "label": {
          "uk": "Генрі Форд, Детройт",
          "en": "Henry Ford, Detroit",
          "pl": "Henry Ford, Detroit"
        }
      },
      {
        "id": "slot_traffic_light",
        "emoji": "🚦",
        "label": {
          "uk": "Гаррет Морган",
          "en": "Garrett Morgan",
          "pl": "Garrett Morgan"
        }
      }
    ],
    "pairs": {
      "traffic_light": "slot_traffic_light",
      "airplane": "slot_airplane",
      "model_t": "slot_model_t"
    },
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Згадай, хто придумав кожну річ і в якому місті.",
          "en": "Think who thought up each thing and in which city.",
          "pl": "Pomyśl, kto wymyślił każdą rzecz i w jakim mieście."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей винахід допомагає машинам по черзі проїжджати перехрестя.",
          "en": "This invention helps cars take turns at a crossroads.",
          "pl": "Ten wynalazek pomaga autom po kolei przejeżdżać skrzyżowanie."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:traffic_light,slot_traffic_light",
        "text": {
          "uk": "Перша пара світиться: Світлофор із сигналом «увага» — Гаррет Морган.",
          "en": "The first pair is glowing: The three-signal traffic light — Garrett Morgan.",
          "pl": "Pierwsza para świeci: Sygnalizator z trzecim sygnałem — Garrett Morgan."
        }
      }
    ]
  },
  {
    "id": "T0089",
    "key": "home_inv:us:chrono_elevator_ferris_wheel_traffic_light",
    "only": [
      "us"
    ],
    "level": 3,
    "category": "home_everyday",
    "mechanic": "UI_CHRONO_SEQUENCE",
    "prompt": {
      "uk": "Розстав винаходи США на часовій лінії: від найдавнішого до найновішого",
      "en": "Place the inventions of the USA on the timeline from the earliest to the latest",
      "pl": "Ułóż wynalazki USA na osi czasu: od najdawniejszego do najnowszego"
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
        "id": "elevator",
        "emoji": "🛗",
        "label": {
          "uk": "Безпечний ліфт",
          "en": "The safety elevator",
          "pl": "Bezpieczna winda"
        }
      },
      {
        "id": "ferris_wheel",
        "emoji": "🎡",
        "label": {
          "uk": "Оглядове колесо",
          "en": "The Ferris wheel",
          "pl": "Diabelski młyn"
        }
      },
      {
        "id": "traffic_light",
        "emoji": "🚦",
        "label": {
          "uk": "Світлофор із сигналом «увага»",
          "en": "The three-signal traffic light",
          "pl": "Sygnalizator z trzecim sygnałem"
        }
      }
    ],
    "initial": [
      "traffic_light",
      "elevator",
      "ferris_wheel"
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
          "uk": "Роки винаходу: Світлофор із сигналом «увага» — 1923, Безпечний ліфт — 1852, Оглядове колесо — 1893.",
          "en": "Years of invention: The three-signal traffic light — 1923, The safety elevator — 1852, The Ferris wheel — 1893.",
          "pl": "Lata wynalezienia: Sygnalizator z trzecim sygnałem — 1923, Bezpieczna winda — 1852, Diabelski młyn — 1893."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:slot_1,elevator",
        "text": {
          "uk": "Перша картка на осі — Безпечний ліфт.",
          "en": "The first card on the timeline is The safety elevator.",
          "pl": "Pierwsza karta na osi to Bezpieczna winda."
        }
      }
    ]
  },
  {
    "id": "T0090",
    "key": "home_inv:us:sort_traffic_light",
    "only": [
      "us"
    ],
    "level": 3,
    "category": "home_aviation_space",
    "mechanic": "UI_SORTER_BINS",
    "prompt": {
      "uk": "У яку скриньку покласти картку «Світлофор із сигналом «увага»»?",
      "en": "Which box does the card “The three-signal traffic light” go in?",
      "pl": "Do którego pudełka włożyć kartę „Sygnalizator z trzecim sygnałem”?"
    },
    "item": {
      "id": "traffic_light",
      "emoji": "🚦",
      "label": {
        "uk": "Світлофор із сигналом «увага»",
        "en": "The three-signal traffic light",
        "pl": "Sygnalizator z trzecim sygnałem"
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
          "uk": "Наука й медицина",
          "en": "Science and medicine",
          "pl": "Nauka i medycyna"
        }
      },
      {
        "id": "home",
        "emoji": "🏠",
        "label": {
          "uk": "Дім, побут і дозвілля",
          "en": "Home, everyday life and fun",
          "pl": "Dom, życie codzienne i rozrywka"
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
          "uk": "Цей винахід допомагає машинам по черзі проїжджати перехрестя.",
          "en": "This invention helps cars take turns at a crossroads.",
          "pl": "Ten wynalazek pomaga autom po kolei przejeżdżać skrzyżowanie."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "У 1923 році Морган запатентував сигнал, що попереджає водіїв зупинитися.",
          "en": "In 1923 Morgan patented a signal that warns drivers to stop.",
          "pl": "W 1923 roku Morgan opatentował sygnał ostrzegający kierowców, by się zatrzymali."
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

## Рівень 4 — 🇺🇸 Миттєвий фотоапарат
```json
[
  {
    "id": "T0091",
    "key": "home_inv:us:mystery_polaroid",
    "only": [
      "us"
    ],
    "level": 4,
    "category": "home_communication",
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
        "emoji": "📸",
        "label": {
          "uk": "Фото, що виїжджає з камери",
          "en": "A photo that slides out of the camera",
          "pl": "Zdjęcie wysuwające się z aparatu"
        }
      },
      {
        "id": "clue_2",
        "emoji": "⏳",
        "label": {
          "uk": "Знімок за хвилину",
          "en": "A picture in a minute",
          "pl": "Zdjęcie w minutę"
        }
      },
      {
        "id": "clue_3",
        "emoji": "👧",
        "label": {
          "uk": "Запитання маленької доньки",
          "en": "A little daughter’s question",
          "pl": "Pytanie małej córeczki"
        }
      }
    ],
    "options": [
      {
        "id": "traffic_light",
        "emoji": "🚦",
        "label": {
          "uk": "Світлофор із сигналом «увага»",
          "en": "The three-signal traffic light",
          "pl": "Sygnalizator z trzecim sygnałem"
        }
      },
      {
        "id": "polaroid",
        "emoji": "📸",
        "label": {
          "uk": "Миттєвий фотоапарат",
          "en": "The instant camera",
          "pl": "Aparat natychmiastowy"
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
        "id": "telephone",
        "img": "things/inv_telephone",
        "emoji": "☎️",
        "label": {
          "uk": "Телефон Белла",
          "en": "Bell’s telephone",
          "pl": "Telefon Bella"
        }
      },
      {
        "id": "cookie",
        "emoji": "🍪",
        "label": {
          "uk": "Печиво з шоколадною крихтою",
          "en": "The chocolate chip cookie",
          "pl": "Ciastko z kawałkami czekolady"
        }
      },
      {
        "id": "transistor",
        "emoji": "📟",
        "label": {
          "uk": "Транзистор",
          "en": "The transistor",
          "pl": "Tranzystor"
        }
      },
      {
        "id": "light_bulb",
        "img": "things/inv_bulb",
        "emoji": "💡",
        "label": {
          "uk": "Лампочка Едісона",
          "en": "Edison’s light bulb",
          "pl": "Żarówka Edisona"
        }
      },
      {
        "id": "lightning_rod",
        "emoji": "⚡",
        "label": {
          "uk": "Громовідвід Франкліна",
          "en": "Franklin’s lightning rod",
          "pl": "Piorunochron Franklina"
        }
      },
      {
        "id": "crayons",
        "emoji": "🖍️",
        "label": {
          "uk": "Воскові олівці Crayola",
          "en": "Crayola crayons",
          "pl": "Kredki świecowe Crayola"
        }
      }
    ],
    "correctId": "polaroid",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:clue_1",
        "text": {
          "uk": "Цей фотоапарат дає готове фото за хвилину.",
          "en": "This camera gives you a finished photo in a minute.",
          "pl": "Ten aparat daje gotowe zdjęcie w minutę."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "pulse:clue_2,clue_3",
        "text": {
          "uk": "Ленд придумав його, коли донька спитала, чому фото треба так довго чекати.",
          "en": "Land thought of it when his daughter asked why you had to wait so long for a photo.",
          "pl": "Land wymyślił go, gdy córka zapytała, czemu na zdjęcie trzeba tak długo czekać."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Миттєвий фотоапарат.",
          "en": "Four cards are left — The instant camera is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Aparat natychmiastowy."
        }
      }
    ]
  },
  {
    "id": "T0092",
    "key": "home_inv:us:who_polaroid",
    "only": [
      "us"
    ],
    "level": 4,
    "category": "home_communication",
    "mechanic": "UI_GRID_CHOICE",
    "prompt": {
      "uk": "Який винахід пов’язаний із цим: Едвін Ленд?",
      "en": "Which invention goes with this: Edwin Land?",
      "pl": "Który wynalazek wiąże się z tym: Edwin Land?"
    },
    "options": [
      {
        "id": "telegraph",
        "emoji": "📠",
        "label": {
          "uk": "Телеграф і абетка Морзе",
          "en": "The telegraph and Morse code",
          "pl": "Telegraf i alfabet Morse’a"
        }
      },
      {
        "id": "model_t",
        "emoji": "🚙",
        "label": {
          "uk": "Автомобіль «Модель Т»",
          "en": "The Model T car",
          "pl": "Samochód Model T"
        }
      },
      {
        "id": "traffic_light",
        "emoji": "🚦",
        "label": {
          "uk": "Світлофор із сигналом «увага»",
          "en": "The three-signal traffic light",
          "pl": "Sygnalizator z trzecim sygnałem"
        }
      },
      {
        "id": "light_bulb",
        "img": "things/inv_bulb",
        "emoji": "💡",
        "label": {
          "uk": "Лампочка Едісона",
          "en": "Edison’s light bulb",
          "pl": "Żarówka Edisona"
        }
      },
      {
        "id": "transistor",
        "emoji": "📟",
        "label": {
          "uk": "Транзистор",
          "en": "The transistor",
          "pl": "Tranzystor"
        }
      },
      {
        "id": "polaroid",
        "emoji": "📸",
        "label": {
          "uk": "Миттєвий фотоапарат",
          "en": "The instant camera",
          "pl": "Aparat natychmiastowy"
        }
      },
      {
        "id": "lightning_rod",
        "emoji": "⚡",
        "label": {
          "uk": "Громовідвід Франкліна",
          "en": "Franklin’s lightning rod",
          "pl": "Piorunochron Franklina"
        }
      },
      {
        "id": "cookie",
        "emoji": "🍪",
        "label": {
          "uk": "Печиво з шоколадною крихтою",
          "en": "The chocolate chip cookie",
          "pl": "Ciastko z kawałkami czekolady"
        }
      },
      {
        "id": "airplane",
        "img": "things/inv_plane",
        "emoji": "✈️",
        "label": {
          "uk": "Літак братів Райт",
          "en": "The Wright brothers’ aeroplane",
          "pl": "Samolot braci Wright"
        }
      }
    ],
    "correctId": "polaroid",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Цей фотоапарат дає готове фото за хвилину.",
          "en": "This camera gives you a finished photo in a minute.",
          "pl": "Ten aparat daje gotowe zdjęcie w minutę."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Ленд придумав його, коли донька спитала, чому фото треба так довго чекати.",
          "en": "Land thought of it when his daughter asked why you had to wait so long for a photo.",
          "pl": "Land wymyślił go, gdy córka zapytała, czemu na zdjęcie trzeba tak długo czekać."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Миттєвий фотоапарат.",
          "en": "Four cards are left — The instant camera is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Aparat natychmiastowy."
        }
      }
    ]
  },
  {
    "id": "T0093",
    "key": "home_inv:us:match_crayons_model_t_polaroid",
    "only": [
      "us"
    ],
    "level": 4,
    "category": "home_communication",
    "mechanic": "UI_DRAG_MATCH",
    "prompt": {
      "uk": "З’єднай кожен винахід із тим, хто чи де його придумав",
      "en": "Match each invention with who or where it was thought up",
      "pl": "Połącz każdy wynalazek z tym, kto lub gdzie go wymyślił"
    },
    "items": [
      {
        "id": "polaroid",
        "emoji": "📸",
        "label": {
          "uk": "Миттєвий фотоапарат",
          "en": "The instant camera",
          "pl": "Aparat natychmiastowy"
        }
      },
      {
        "id": "model_t",
        "emoji": "🚙",
        "label": {
          "uk": "Автомобіль «Модель Т»",
          "en": "The Model T car",
          "pl": "Samochód Model T"
        }
      },
      {
        "id": "crayons",
        "emoji": "🖍️",
        "label": {
          "uk": "Воскові олівці Crayola",
          "en": "Crayola crayons",
          "pl": "Kredki świecowe Crayola"
        }
      }
    ],
    "slots": [
      {
        "id": "slot_crayons",
        "emoji": "🖍️",
        "label": {
          "uk": "фірма Binney & Smith",
          "en": "the company Binney & Smith",
          "pl": "firma Binney & Smith"
        }
      },
      {
        "id": "slot_polaroid",
        "emoji": "📸",
        "label": {
          "uk": "Едвін Ленд",
          "en": "Edwin Land",
          "pl": "Edwin Land"
        }
      },
      {
        "id": "slot_model_t",
        "emoji": "🚙",
        "label": {
          "uk": "Генрі Форд, Детройт",
          "en": "Henry Ford, Detroit",
          "pl": "Henry Ford, Detroit"
        }
      }
    ],
    "pairs": {
      "polaroid": "slot_polaroid",
      "model_t": "slot_model_t",
      "crayons": "slot_crayons"
    },
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Згадай, хто придумав кожну річ і в якому місті.",
          "en": "Think who thought up each thing and in which city.",
          "pl": "Pomyśl, kto wymyślił każdą rzecz i w jakim mieście."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей фотоапарат дає готове фото за хвилину.",
          "en": "This camera gives you a finished photo in a minute.",
          "pl": "Ten aparat daje gotowe zdjęcie w minutę."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:polaroid,slot_polaroid",
        "text": {
          "uk": "Перша пара світиться: Миттєвий фотоапарат — Едвін Ленд.",
          "en": "The first pair is glowing: The instant camera — Edwin Land.",
          "pl": "Pierwsza para świeci: Aparat natychmiastowy — Edwin Land."
        }
      }
    ]
  },
  {
    "id": "T0094",
    "key": "home_inv:us:chrono_elevator_crayons_polaroid",
    "only": [
      "us"
    ],
    "level": 4,
    "category": "home_everyday",
    "mechanic": "UI_CHRONO_SEQUENCE",
    "prompt": {
      "uk": "Розстав винаходи США на часовій лінії: від найдавнішого до найновішого",
      "en": "Place the inventions of the USA on the timeline from the earliest to the latest",
      "pl": "Ułóż wynalazki USA na osi czasu: od najdawniejszego do najnowszego"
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
        "id": "elevator",
        "emoji": "🛗",
        "label": {
          "uk": "Безпечний ліфт",
          "en": "The safety elevator",
          "pl": "Bezpieczna winda"
        }
      },
      {
        "id": "crayons",
        "emoji": "🖍️",
        "label": {
          "uk": "Воскові олівці Crayola",
          "en": "Crayola crayons",
          "pl": "Kredki świecowe Crayola"
        }
      },
      {
        "id": "polaroid",
        "emoji": "📸",
        "label": {
          "uk": "Миттєвий фотоапарат",
          "en": "The instant camera",
          "pl": "Aparat natychmiastowy"
        }
      }
    ],
    "initial": [
      "crayons",
      "polaroid",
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
          "uk": "Роки винаходу: Воскові олівці Crayola — 1903, Миттєвий фотоапарат — 1948, Безпечний ліфт — 1852.",
          "en": "Years of invention: Crayola crayons — 1903, The instant camera — 1948, The safety elevator — 1852.",
          "pl": "Lata wynalezienia: Kredki świecowe Crayola — 1903, Aparat natychmiastowy — 1948, Bezpieczna winda — 1852."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:slot_1,elevator",
        "text": {
          "uk": "Перша картка на осі — Безпечний ліфт.",
          "en": "The first card on the timeline is The safety elevator.",
          "pl": "Pierwsza karta na osi to Bezpieczna winda."
        }
      }
    ]
  },
  {
    "id": "T0095",
    "key": "home_inv:us:sort_polaroid",
    "only": [
      "us"
    ],
    "level": 4,
    "category": "home_communication",
    "mechanic": "UI_SORTER_BINS",
    "prompt": {
      "uk": "У яку скриньку покласти картку «Миттєвий фотоапарат»?",
      "en": "Which box does the card “The instant camera” go in?",
      "pl": "Do którego pudełka włożyć kartę „Aparat natychmiastowy”?"
    },
    "item": {
      "id": "polaroid",
      "emoji": "📸",
      "label": {
        "uk": "Миттєвий фотоапарат",
        "en": "The instant camera",
        "pl": "Aparat natychmiastowy"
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
          "uk": "Наука й медицина",
          "en": "Science and medicine",
          "pl": "Nauka i medycyna"
        }
      },
      {
        "id": "home",
        "emoji": "🏠",
        "label": {
          "uk": "Дім, побут і дозвілля",
          "en": "Home, everyday life and fun",
          "pl": "Dom, życie codzienne i rozrywka"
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
          "uk": "Цей фотоапарат дає готове фото за хвилину.",
          "en": "This camera gives you a finished photo in a minute.",
          "pl": "Ten aparat daje gotowe zdjęcie w minutę."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Ленд придумав його, коли донька спитала, чому фото треба так довго чекати.",
          "en": "Land thought of it when his daughter asked why you had to wait so long for a photo.",
          "pl": "Land wymyślił go, gdy córka zapytała, czemu na zdjęcie trzeba tak długo czekać."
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

## Рівень 5 — 🇺🇸 Супутникова навігація GPS
```json
[
  {
    "id": "T0096",
    "key": "home_inv:us:mystery_gps",
    "only": [
      "us"
    ],
    "level": 5,
    "category": "home_aviation_space",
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
        "emoji": "🛰️",
        "label": {
          "uk": "Супутники на орбіті",
          "en": "Satellites in orbit",
          "pl": "Satelity na orbicie"
        }
      },
      {
        "id": "clue_2",
        "emoji": "📍",
        "label": {
          "uk": "Точка на карті",
          "en": "A dot on a map",
          "pl": "Punkt na mapie"
        }
      },
      {
        "id": "clue_3",
        "emoji": "🚗",
        "label": {
          "uk": "Навігатор у машині",
          "en": "A navigator in a car",
          "pl": "Nawigacja w samochodzie"
        }
      }
    ],
    "options": [
      {
        "id": "light_bulb",
        "img": "things/inv_bulb",
        "emoji": "💡",
        "label": {
          "uk": "Лампочка Едісона",
          "en": "Edison’s light bulb",
          "pl": "Żarówka Edisona"
        }
      },
      {
        "id": "gps",
        "emoji": "🛰️",
        "label": {
          "uk": "Супутникова навігація GPS",
          "en": "GPS satellite navigation",
          "pl": "Nawigacja satelitarna GPS"
        }
      },
      {
        "id": "transistor",
        "emoji": "📟",
        "label": {
          "uk": "Транзистор",
          "en": "The transistor",
          "pl": "Tranzystor"
        }
      },
      {
        "id": "ferris_wheel",
        "emoji": "🎡",
        "label": {
          "uk": "Оглядове колесо",
          "en": "The Ferris wheel",
          "pl": "Diabelski młyn"
        }
      },
      {
        "id": "traffic_light",
        "emoji": "🚦",
        "label": {
          "uk": "Світлофор із сигналом «увага»",
          "en": "The three-signal traffic light",
          "pl": "Sygnalizator z trzecim sygnałem"
        }
      },
      {
        "id": "telegraph",
        "emoji": "📠",
        "label": {
          "uk": "Телеграф і абетка Морзе",
          "en": "The telegraph and Morse code",
          "pl": "Telegraf i alfabet Morse’a"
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
        "id": "model_t",
        "emoji": "🚙",
        "label": {
          "uk": "Автомобіль «Модель Т»",
          "en": "The Model T car",
          "pl": "Samochód Model T"
        }
      },
      {
        "id": "polaroid",
        "emoji": "📸",
        "label": {
          "uk": "Миттєвий фотоапарат",
          "en": "The instant camera",
          "pl": "Aparat natychmiastowy"
        }
      }
    ],
    "correctId": "gps",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:clue_1",
        "text": {
          "uk": "Цей винахід показує, де ти на Землі.",
          "en": "This invention shows where you are on Earth.",
          "pl": "Ten wynalazek pokazuje, gdzie jesteś na Ziemi."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "pulse:clue_2,clue_3",
        "text": {
          "uk": "Перший його супутник запустили в 1978 році.",
          "en": "Its first satellite was launched in 1978.",
          "pl": "Jego pierwszego satelitę wystrzelono w 1978 roku."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Супутникова навігація GPS.",
          "en": "Four cards are left — GPS satellite navigation is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Nawigacja satelitarna GPS."
        }
      }
    ]
  },
  {
    "id": "T0097",
    "key": "home_inv:us:who_gps",
    "only": [
      "us"
    ],
    "level": 5,
    "category": "home_aviation_space",
    "mechanic": "UI_GRID_CHOICE",
    "prompt": {
      "uk": "Який винахід пов’язаний із цим: інженери США?",
      "en": "Which invention goes with this: engineers in the USA?",
      "pl": "Który wynalazek wiąże się z tym: inżynierowie w USA?"
    },
    "options": [
      {
        "id": "traffic_light",
        "emoji": "🚦",
        "label": {
          "uk": "Світлофор із сигналом «увага»",
          "en": "The three-signal traffic light",
          "pl": "Sygnalizator z trzecim sygnałem"
        }
      },
      {
        "id": "polaroid",
        "emoji": "📸",
        "label": {
          "uk": "Миттєвий фотоапарат",
          "en": "The instant camera",
          "pl": "Aparat natychmiastowy"
        }
      },
      {
        "id": "gps",
        "emoji": "🛰️",
        "label": {
          "uk": "Супутникова навігація GPS",
          "en": "GPS satellite navigation",
          "pl": "Nawigacja satelitarna GPS"
        }
      },
      {
        "id": "lightning_rod",
        "emoji": "⚡",
        "label": {
          "uk": "Громовідвід Франкліна",
          "en": "Franklin’s lightning rod",
          "pl": "Piorunochron Franklina"
        }
      },
      {
        "id": "model_t",
        "emoji": "🚙",
        "label": {
          "uk": "Автомобіль «Модель Т»",
          "en": "The Model T car",
          "pl": "Samochód Model T"
        }
      },
      {
        "id": "cookie",
        "emoji": "🍪",
        "label": {
          "uk": "Печиво з шоколадною крихтою",
          "en": "The chocolate chip cookie",
          "pl": "Ciastko z kawałkami czekolady"
        }
      },
      {
        "id": "crayons",
        "emoji": "🖍️",
        "label": {
          "uk": "Воскові олівці Crayola",
          "en": "Crayola crayons",
          "pl": "Kredki świecowe Crayola"
        }
      },
      {
        "id": "transistor",
        "emoji": "📟",
        "label": {
          "uk": "Транзистор",
          "en": "The transistor",
          "pl": "Tranzystor"
        }
      },
      {
        "id": "light_bulb",
        "img": "things/inv_bulb",
        "emoji": "💡",
        "label": {
          "uk": "Лампочка Едісона",
          "en": "Edison’s light bulb",
          "pl": "Żarówka Edisona"
        }
      }
    ],
    "correctId": "gps",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Цей винахід показує, де ти на Землі.",
          "en": "This invention shows where you are on Earth.",
          "pl": "Ten wynalazek pokazuje, gdzie jesteś na Ziemi."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Перший його супутник запустили в 1978 році.",
          "en": "Its first satellite was launched in 1978.",
          "pl": "Jego pierwszego satelitę wystrzelono w 1978 roku."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Супутникова навігація GPS.",
          "en": "Four cards are left — GPS satellite navigation is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Nawigacja satelitarna GPS."
        }
      }
    ]
  },
  {
    "id": "T0098",
    "key": "home_inv:us:match_crayons_gps_telegraph",
    "only": [
      "us"
    ],
    "level": 5,
    "category": "home_aviation_space",
    "mechanic": "UI_DRAG_MATCH",
    "prompt": {
      "uk": "З’єднай кожен винахід із тим, хто чи де його придумав",
      "en": "Match each invention with who or where it was thought up",
      "pl": "Połącz każdy wynalazek z tym, kto lub gdzie go wymyślił"
    },
    "items": [
      {
        "id": "gps",
        "emoji": "🛰️",
        "label": {
          "uk": "Супутникова навігація GPS",
          "en": "GPS satellite navigation",
          "pl": "Nawigacja satelitarna GPS"
        }
      },
      {
        "id": "telegraph",
        "emoji": "📠",
        "label": {
          "uk": "Телеграф і абетка Морзе",
          "en": "The telegraph and Morse code",
          "pl": "Telegraf i alfabet Morse’a"
        }
      },
      {
        "id": "crayons",
        "emoji": "🖍️",
        "label": {
          "uk": "Воскові олівці Crayola",
          "en": "Crayola crayons",
          "pl": "Kredki świecowe Crayola"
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
        "id": "slot_crayons",
        "emoji": "🖍️",
        "label": {
          "uk": "фірма Binney & Smith",
          "en": "the company Binney & Smith",
          "pl": "firma Binney & Smith"
        }
      },
      {
        "id": "slot_gps",
        "emoji": "🛰️",
        "label": {
          "uk": "інженери США",
          "en": "engineers in the USA",
          "pl": "inżynierowie w USA"
        }
      }
    ],
    "pairs": {
      "gps": "slot_gps",
      "telegraph": "slot_telegraph",
      "crayons": "slot_crayons"
    },
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Згадай, хто придумав кожну річ і в якому місті.",
          "en": "Think who thought up each thing and in which city.",
          "pl": "Pomyśl, kto wymyślił każdą rzecz i w jakim mieście."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей винахід показує, де ти на Землі.",
          "en": "This invention shows where you are on Earth.",
          "pl": "Ten wynalazek pokazuje, gdzie jesteś na Ziemi."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:gps,slot_gps",
        "text": {
          "uk": "Перша пара світиться: Супутникова навігація GPS — інженери США.",
          "en": "The first pair is glowing: GPS satellite navigation — engineers in the USA.",
          "pl": "Pierwsza para świeci: Nawigacja satelitarna GPS — inżynierowie w USA."
        }
      }
    ]
  },
  {
    "id": "T0099",
    "key": "home_inv:us:chrono_lightning_rod_polaroid_gps",
    "only": [
      "us"
    ],
    "level": 5,
    "category": "home_everyday",
    "mechanic": "UI_CHRONO_SEQUENCE",
    "prompt": {
      "uk": "Розстав винаходи США на часовій лінії: від найдавнішого до найновішого",
      "en": "Place the inventions of the USA on the timeline from the earliest to the latest",
      "pl": "Ułóż wynalazki USA na osi czasu: od najdawniejszego do najnowszego"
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
        "id": "lightning_rod",
        "emoji": "⚡",
        "label": {
          "uk": "Громовідвід Франкліна",
          "en": "Franklin’s lightning rod",
          "pl": "Piorunochron Franklina"
        }
      },
      {
        "id": "polaroid",
        "emoji": "📸",
        "label": {
          "uk": "Миттєвий фотоапарат",
          "en": "The instant camera",
          "pl": "Aparat natychmiastowy"
        }
      },
      {
        "id": "gps",
        "emoji": "🛰️",
        "label": {
          "uk": "Супутникова навігація GPS",
          "en": "GPS satellite navigation",
          "pl": "Nawigacja satelitarna GPS"
        }
      }
    ],
    "initial": [
      "polaroid",
      "lightning_rod",
      "gps"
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
          "uk": "Роки винаходу: Миттєвий фотоапарат — 1948, Громовідвід Франкліна — 1752, Супутникова навігація GPS — 1978.",
          "en": "Years of invention: The instant camera — 1948, Franklin’s lightning rod — 1752, GPS satellite navigation — 1978.",
          "pl": "Lata wynalezienia: Aparat natychmiastowy — 1948, Piorunochron Franklina — 1752, Nawigacja satelitarna GPS — 1978."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:slot_1,lightning_rod",
        "text": {
          "uk": "Перша картка на осі — Громовідвід Франкліна.",
          "en": "The first card on the timeline is Franklin’s lightning rod.",
          "pl": "Pierwsza karta na osi to Piorunochron Franklina."
        }
      }
    ]
  },
  {
    "id": "T0100",
    "key": "home_inv:us:sort_gps",
    "only": [
      "us"
    ],
    "level": 5,
    "category": "home_aviation_space",
    "mechanic": "UI_SORTER_BINS",
    "prompt": {
      "uk": "У яку скриньку покласти картку «Супутникова навігація GPS»?",
      "en": "Which box does the card “GPS satellite navigation” go in?",
      "pl": "Do którego pudełka włożyć kartę „Nawigacja satelitarna GPS”?"
    },
    "item": {
      "id": "gps",
      "emoji": "🛰️",
      "label": {
        "uk": "Супутникова навігація GPS",
        "en": "GPS satellite navigation",
        "pl": "Nawigacja satelitarna GPS"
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
          "uk": "Наука й медицина",
          "en": "Science and medicine",
          "pl": "Nauka i medycyna"
        }
      },
      {
        "id": "home",
        "emoji": "🏠",
        "label": {
          "uk": "Дім, побут і дозвілля",
          "en": "Home, everyday life and fun",
          "pl": "Dom, życie codzienne i rozrywka"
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
          "uk": "Цей винахід показує, де ти на Землі.",
          "en": "This invention shows where you are on Earth.",
          "pl": "Ten wynalazek pokazuje, gdzie jesteś na Ziemi."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Перший його супутник запустили в 1978 році.",
          "en": "Its first satellite was launched in 1978.",
          "pl": "Jego pierwszego satelitę wystrzelono w 1978 roku."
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

## Рівень 6 — 🇺🇸 Ракета «Сатурн-5»
```json
[
  {
    "id": "T0101",
    "key": "home_inv:us:mystery_saturn_v",
    "only": [
      "us"
    ],
    "level": 6,
    "category": "home_aviation_space",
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
        "emoji": "🚀",
        "label": {
          "uk": "Велетенська біла ракета",
          "en": "A giant white rocket",
          "pl": "Olbrzymia biała rakieta"
        }
      },
      {
        "id": "clue_2",
        "emoji": "🌕",
        "label": {
          "uk": "Політ до Місяця",
          "en": "A flight to the Moon",
          "pl": "Lot na Księżyc"
        }
      },
      {
        "id": "clue_3",
        "emoji": "🔥",
        "label": {
          "uk": "Полум’я старту",
          "en": "The flames of a launch",
          "pl": "Płomienie startu"
        }
      }
    ],
    "options": [
      {
        "id": "gps",
        "emoji": "🛰️",
        "label": {
          "uk": "Супутникова навігація GPS",
          "en": "GPS satellite navigation",
          "pl": "Nawigacja satelitarna GPS"
        }
      },
      {
        "id": "transistor",
        "emoji": "📟",
        "label": {
          "uk": "Транзистор",
          "en": "The transistor",
          "pl": "Tranzystor"
        }
      },
      {
        "id": "airplane",
        "img": "things/inv_plane",
        "emoji": "✈️",
        "label": {
          "uk": "Літак братів Райт",
          "en": "The Wright brothers’ aeroplane",
          "pl": "Samolot braci Wright"
        }
      },
      {
        "id": "telegraph",
        "emoji": "📠",
        "label": {
          "uk": "Телеграф і абетка Морзе",
          "en": "The telegraph and Morse code",
          "pl": "Telegraf i alfabet Morse’a"
        }
      },
      {
        "id": "ferris_wheel",
        "emoji": "🎡",
        "label": {
          "uk": "Оглядове колесо",
          "en": "The Ferris wheel",
          "pl": "Diabelski młyn"
        }
      },
      {
        "id": "saturn_v",
        "emoji": "🚀",
        "label": {
          "uk": "Ракета «Сатурн-5»",
          "en": "The Saturn V rocket",
          "pl": "Rakieta Saturn V"
        }
      },
      {
        "id": "polaroid",
        "emoji": "📸",
        "label": {
          "uk": "Миттєвий фотоапарат",
          "en": "The instant camera",
          "pl": "Aparat natychmiastowy"
        }
      },
      {
        "id": "traffic_light",
        "emoji": "🚦",
        "label": {
          "uk": "Світлофор із сигналом «увага»",
          "en": "The three-signal traffic light",
          "pl": "Sygnalizator z trzecim sygnałem"
        }
      },
      {
        "id": "model_t",
        "emoji": "🚙",
        "label": {
          "uk": "Автомобіль «Модель Т»",
          "en": "The Model T car",
          "pl": "Samochód Model T"
        }
      }
    ],
    "correctId": "saturn_v",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:clue_1",
        "text": {
          "uk": "Ця ракета вища за багатоповерховий будинок.",
          "en": "This rocket is taller than a block of flats.",
          "pl": "Ta rakieta jest wyższa niż wieżowiec."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "pulse:clue_2,clue_3",
        "text": {
          "uk": "Вона доправила астронавтів «Аполлона» до Місяця.",
          "en": "It carried the Apollo astronauts to the Moon.",
          "pl": "Zaniosła astronautów Apollo na Księżyc."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Ракета «Сатурн-5».",
          "en": "Four cards are left — The Saturn V rocket is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Rakieta Saturn V."
        }
      }
    ]
  },
  {
    "id": "T0102",
    "key": "home_inv:us:who_saturn_v",
    "only": [
      "us"
    ],
    "level": 6,
    "category": "home_aviation_space",
    "mechanic": "UI_GRID_CHOICE",
    "prompt": {
      "uk": "Який винахід пов’язаний із цим: NASA?",
      "en": "Which invention goes with this: NASA?",
      "pl": "Który wynalazek wiąże się z tym: NASA?"
    },
    "options": [
      {
        "id": "polaroid",
        "emoji": "📸",
        "label": {
          "uk": "Миттєвий фотоапарат",
          "en": "The instant camera",
          "pl": "Aparat natychmiastowy"
        }
      },
      {
        "id": "gps",
        "emoji": "🛰️",
        "label": {
          "uk": "Супутникова навігація GPS",
          "en": "GPS satellite navigation",
          "pl": "Nawigacja satelitarna GPS"
        }
      },
      {
        "id": "ferris_wheel",
        "emoji": "🎡",
        "label": {
          "uk": "Оглядове колесо",
          "en": "The Ferris wheel",
          "pl": "Diabelski młyn"
        }
      },
      {
        "id": "cookie",
        "emoji": "🍪",
        "label": {
          "uk": "Печиво з шоколадною крихтою",
          "en": "The chocolate chip cookie",
          "pl": "Ciastko z kawałkami czekolady"
        }
      },
      {
        "id": "saturn_v",
        "emoji": "🚀",
        "label": {
          "uk": "Ракета «Сатурн-5»",
          "en": "The Saturn V rocket",
          "pl": "Rakieta Saturn V"
        }
      },
      {
        "id": "light_bulb",
        "img": "things/inv_bulb",
        "emoji": "💡",
        "label": {
          "uk": "Лампочка Едісона",
          "en": "Edison’s light bulb",
          "pl": "Żarówka Edisona"
        }
      },
      {
        "id": "traffic_light",
        "emoji": "🚦",
        "label": {
          "uk": "Світлофор із сигналом «увага»",
          "en": "The three-signal traffic light",
          "pl": "Sygnalizator z trzecim sygnałem"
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
        "id": "transistor",
        "emoji": "📟",
        "label": {
          "uk": "Транзистор",
          "en": "The transistor",
          "pl": "Tranzystor"
        }
      }
    ],
    "correctId": "saturn_v",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Ця ракета вища за багатоповерховий будинок.",
          "en": "This rocket is taller than a block of flats.",
          "pl": "Ta rakieta jest wyższa niż wieżowiec."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Вона доправила астронавтів «Аполлона» до Місяця.",
          "en": "It carried the Apollo astronauts to the Moon.",
          "pl": "Zaniosła astronautów Apollo na Księżyc."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Ракета «Сатурн-5».",
          "en": "Four cards are left — The Saturn V rocket is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Rakieta Saturn V."
        }
      }
    ]
  },
  {
    "id": "T0103",
    "key": "home_inv:us:match_model_t_saturn_v_telephone",
    "only": [
      "us"
    ],
    "level": 6,
    "category": "home_aviation_space",
    "mechanic": "UI_DRAG_MATCH",
    "prompt": {
      "uk": "З’єднай кожен винахід із тим, хто чи де його придумав",
      "en": "Match each invention with who or where it was thought up",
      "pl": "Połącz każdy wynalazek z tym, kto lub gdzie go wymyślił"
    },
    "items": [
      {
        "id": "saturn_v",
        "emoji": "🚀",
        "label": {
          "uk": "Ракета «Сатурн-5»",
          "en": "The Saturn V rocket",
          "pl": "Rakieta Saturn V"
        }
      },
      {
        "id": "telephone",
        "emoji": "☎️",
        "label": {
          "uk": "Телефон Белла",
          "en": "Bell’s telephone",
          "pl": "Telefon Bella"
        }
      },
      {
        "id": "model_t",
        "emoji": "🚙",
        "label": {
          "uk": "Автомобіль «Модель Т»",
          "en": "The Model T car",
          "pl": "Samochód Model T"
        }
      }
    ],
    "slots": [
      {
        "id": "slot_model_t",
        "emoji": "🚙",
        "label": {
          "uk": "Генрі Форд, Детройт",
          "en": "Henry Ford, Detroit",
          "pl": "Henry Ford, Detroit"
        }
      },
      {
        "id": "slot_telephone",
        "emoji": "🗣️",
        "label": {
          "uk": "Александер Грем Белл, Бостон",
          "en": "Alexander Graham Bell, Boston",
          "pl": "Alexander Graham Bell, Boston"
        }
      },
      {
        "id": "slot_saturn_v",
        "emoji": "🚀",
        "label": {
          "uk": "NASA",
          "en": "NASA",
          "pl": "NASA"
        }
      }
    ],
    "pairs": {
      "saturn_v": "slot_saturn_v",
      "telephone": "slot_telephone",
      "model_t": "slot_model_t"
    },
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Згадай, хто придумав кожну річ і в якому місті.",
          "en": "Think who thought up each thing and in which city.",
          "pl": "Pomyśl, kto wymyślił każdą rzecz i w jakim mieście."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Ця ракета вища за багатоповерховий будинок.",
          "en": "This rocket is taller than a block of flats.",
          "pl": "Ta rakieta jest wyższa niż wieżowiec."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:saturn_v,slot_saturn_v",
        "text": {
          "uk": "Перша пара світиться: Ракета «Сатурн-5» — NASA.",
          "en": "The first pair is glowing: The Saturn V rocket — NASA.",
          "pl": "Pierwsza para świeci: Rakieta Saturn V — NASA."
        }
      }
    ]
  },
  {
    "id": "T0104",
    "key": "home_inv:us:chrono_telephone_traffic_light_saturn_v",
    "only": [
      "us"
    ],
    "level": 6,
    "category": "home_everyday",
    "mechanic": "UI_CHRONO_SEQUENCE",
    "prompt": {
      "uk": "Розстав винаходи США на часовій лінії: від найдавнішого до найновішого",
      "en": "Place the inventions of the USA on the timeline from the earliest to the latest",
      "pl": "Ułóż wynalazki USA na osi czasu: od najdawniejszego do najnowszego"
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
        "id": "telephone",
        "emoji": "☎️",
        "label": {
          "uk": "Телефон Белла",
          "en": "Bell’s telephone",
          "pl": "Telefon Bella"
        }
      },
      {
        "id": "traffic_light",
        "emoji": "🚦",
        "label": {
          "uk": "Світлофор із сигналом «увага»",
          "en": "The three-signal traffic light",
          "pl": "Sygnalizator z trzecim sygnałem"
        }
      },
      {
        "id": "saturn_v",
        "emoji": "🚀",
        "label": {
          "uk": "Ракета «Сатурн-5»",
          "en": "The Saturn V rocket",
          "pl": "Rakieta Saturn V"
        }
      }
    ],
    "initial": [
      "telephone",
      "saturn_v",
      "traffic_light"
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
          "uk": "Роки винаходу: Телефон Белла — 1876, Ракета «Сатурн-5» — 1967, Світлофор із сигналом «увага» — 1923.",
          "en": "Years of invention: Bell’s telephone — 1876, The Saturn V rocket — 1967, The three-signal traffic light — 1923.",
          "pl": "Lata wynalezienia: Telefon Bella — 1876, Rakieta Saturn V — 1967, Sygnalizator z trzecim sygnałem — 1923."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:slot_1,telephone",
        "text": {
          "uk": "Перша картка на осі — Телефон Белла.",
          "en": "The first card on the timeline is Bell’s telephone.",
          "pl": "Pierwsza karta na osi to Telefon Bella."
        }
      }
    ]
  },
  {
    "id": "T0105",
    "key": "home_inv:us:sort_saturn_v",
    "only": [
      "us"
    ],
    "level": 6,
    "category": "home_aviation_space",
    "mechanic": "UI_SORTER_BINS",
    "prompt": {
      "uk": "У яку скриньку покласти картку «Ракета «Сатурн-5»»?",
      "en": "Which box does the card “The Saturn V rocket” go in?",
      "pl": "Do którego pudełka włożyć kartę „Rakieta Saturn V”?"
    },
    "item": {
      "id": "saturn_v",
      "emoji": "🚀",
      "label": {
        "uk": "Ракета «Сатурн-5»",
        "en": "The Saturn V rocket",
        "pl": "Rakieta Saturn V"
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
          "uk": "Наука й медицина",
          "en": "Science and medicine",
          "pl": "Nauka i medycyna"
        }
      },
      {
        "id": "home",
        "emoji": "🏠",
        "label": {
          "uk": "Дім, побут і дозвілля",
          "en": "Home, everyday life and fun",
          "pl": "Dom, życie codzienne i rozrywka"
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
          "uk": "Ця ракета вища за багатоповерховий будинок.",
          "en": "This rocket is taller than a block of flats.",
          "pl": "Ta rakieta jest wyższa niż wieżowiec."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Вона доправила астронавтів «Аполлона» до Місяця.",
          "en": "It carried the Apollo astronauts to the Moon.",
          "pl": "Zaniosła astronautów Apollo na Księżyc."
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

## Рівень 1 — 🇨🇦 перші великі винаходи
```json
[
  {
    "id": "T0106",
    "key": "home_inv:ca:mystery_insulin",
    "only": [
      "ca"
    ],
    "level": 1,
    "category": "home_medicine_chemistry",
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
        "emoji": "💉",
        "label": {
          "uk": "Укол",
          "en": "An injection",
          "pl": "Zastrzyk"
        }
      },
      {
        "id": "clue_2",
        "emoji": "🩸",
        "label": {
          "uk": "Цукор у крові",
          "en": "Sugar in the blood",
          "pl": "Cukier we krwi"
        }
      },
      {
        "id": "clue_3",
        "emoji": "🏅",
        "label": {
          "uk": "Нобелівська премія 1923 року",
          "en": "The Nobel Prize of 1923",
          "pl": "Nagroda Nobla z 1923 roku"
        }
      }
    ],
    "options": [
      {
        "id": "snowblower",
        "emoji": "🌨️",
        "label": {
          "uk": "Снігоприбиральна машина",
          "en": "The snowblower",
          "pl": "Odśnieżarka"
        }
      },
      {
        "id": "insulin",
        "emoji": "💉",
        "label": {
          "uk": "Інсулін",
          "en": "Insulin",
          "pl": "Insulina"
        }
      },
      {
        "id": "paint_roller",
        "emoji": "🖌️",
        "label": {
          "uk": "Валик для фарбування",
          "en": "The paint roller",
          "pl": "Wałek malarski"
        }
      },
      {
        "id": "radio_voice",
        "emoji": "📻",
        "label": {
          "uk": "Радіопередача голосу й музики",
          "en": "Broadcasting voice and music by radio",
          "pl": "Audycja radiowa z głosem i muzyką"
        }
      },
      {
        "id": "time_zones",
        "emoji": "🕐",
        "label": {
          "uk": "Годинні пояси",
          "en": "Time zones",
          "pl": "Strefy czasowe"
        }
      },
      {
        "id": "peanut_butter",
        "emoji": "🥜",
        "label": {
          "uk": "Арахісова паста",
          "en": "Peanut paste",
          "pl": "Pasta orzechowa"
        }
      },
      {
        "id": "basketball",
        "emoji": "🏀",
        "label": {
          "uk": "Баскетбол",
          "en": "Basketball",
          "pl": "Koszykówka"
        }
      },
      {
        "id": "canadarm",
        "emoji": "🦾",
        "label": {
          "uk": "Космічна рука «Канадарм»",
          "en": "The Canadarm",
          "pl": "Ramię Canadarm"
        }
      },
      {
        "id": "imax",
        "emoji": "🎞️",
        "label": {
          "uk": "Кіно IMAX",
          "en": "IMAX cinema",
          "pl": "Kino IMAX"
        }
      }
    ],
    "correctId": "insulin",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:clue_1",
        "text": {
          "uk": "Ці ліки допомагають людям із діабетом.",
          "en": "This medicine helps people with diabetes.",
          "pl": "Ten lek pomaga ludziom z cukrzycą."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "pulse:clue_2,clue_3",
        "text": {
          "uk": "Його відкрили в Торонто в 1921 році.",
          "en": "It was discovered in Toronto in 1921.",
          "pl": "Odkryto go w Toronto w 1921 roku."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Інсулін.",
          "en": "Four cards are left — Insulin is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Insulina."
        }
      }
    ]
  },
  {
    "id": "T0107",
    "key": "home_inv:ca:mystery_basketball",
    "only": [
      "ca"
    ],
    "level": 1,
    "category": "home_everyday",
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
        "emoji": "🏀",
        "label": {
          "uk": "М’яч",
          "en": "A ball",
          "pl": "Piłka"
        }
      },
      {
        "id": "clue_2",
        "emoji": "🧺",
        "label": {
          "uk": "Кошики для персиків",
          "en": "Peach baskets",
          "pl": "Kosze na brzoskwinie"
        }
      },
      {
        "id": "clue_3",
        "emoji": "🏫",
        "label": {
          "uk": "Спортзал",
          "en": "A gym",
          "pl": "Sala gimnastyczna"
        }
      }
    ],
    "options": [
      {
        "id": "canadarm",
        "emoji": "🦾",
        "label": {
          "uk": "Космічна рука «Канадарм»",
          "en": "The Canadarm",
          "pl": "Ramię Canadarm"
        }
      },
      {
        "id": "snowblower",
        "emoji": "🌨️",
        "label": {
          "uk": "Снігоприбиральна машина",
          "en": "The snowblower",
          "pl": "Odśnieżarka"
        }
      },
      {
        "id": "time_zones",
        "emoji": "🕐",
        "label": {
          "uk": "Годинні пояси",
          "en": "Time zones",
          "pl": "Strefy czasowe"
        }
      },
      {
        "id": "paint_roller",
        "emoji": "🖌️",
        "label": {
          "uk": "Валик для фарбування",
          "en": "The paint roller",
          "pl": "Wałek malarski"
        }
      },
      {
        "id": "snowmobile",
        "emoji": "🛷",
        "label": {
          "uk": "Снігохід",
          "en": "The snowmobile",
          "pl": "Skuter śnieżny"
        }
      },
      {
        "id": "peanut_butter",
        "emoji": "🥜",
        "label": {
          "uk": "Арахісова паста",
          "en": "Peanut paste",
          "pl": "Pasta orzechowa"
        }
      },
      {
        "id": "basketball",
        "emoji": "🏀",
        "label": {
          "uk": "Баскетбол",
          "en": "Basketball",
          "pl": "Koszykówka"
        }
      },
      {
        "id": "insulin",
        "emoji": "💉",
        "label": {
          "uk": "Інсулін",
          "en": "Insulin",
          "pl": "Insulina"
        }
      },
      {
        "id": "imax",
        "emoji": "🎞️",
        "label": {
          "uk": "Кіно IMAX",
          "en": "IMAX cinema",
          "pl": "Kino IMAX"
        }
      }
    ],
    "correctId": "basketball",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:clue_1",
        "text": {
          "uk": "У цю гру грають, закидаючи м’яч у кошик.",
          "en": "In this game you throw a ball into a basket.",
          "pl": "W tę grę gra się, rzucając piłkę do kosza."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "pulse:clue_2,clue_3",
        "text": {
          "uk": "Її придумав канадський учитель у 1891 році.",
          "en": "A Canadian teacher made it up in 1891.",
          "pl": "Wymyślił ją kanadyjski nauczyciel w 1891 roku."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Баскетбол.",
          "en": "Four cards are left — Basketball is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Koszykówka."
        }
      }
    ]
  },
  {
    "id": "T0108",
    "key": "home_inv:ca:match_canadarm_imax_snowmobile",
    "only": [
      "ca"
    ],
    "level": 1,
    "category": "home_aviation_space",
    "mechanic": "UI_DRAG_MATCH",
    "prompt": {
      "uk": "З’єднай кожен винахід із тим, хто чи де його придумав",
      "en": "Match each invention with who or where it was thought up",
      "pl": "Połącz każdy wynalazek z tym, kto lub gdzie go wymyślił"
    },
    "items": [
      {
        "id": "snowmobile",
        "emoji": "🛷",
        "label": {
          "uk": "Снігохід",
          "en": "The snowmobile",
          "pl": "Skuter śnieżny"
        }
      },
      {
        "id": "canadarm",
        "emoji": "🦾",
        "label": {
          "uk": "Космічна рука «Канадарм»",
          "en": "The Canadarm",
          "pl": "Ramię Canadarm"
        }
      },
      {
        "id": "imax",
        "emoji": "🎞️",
        "label": {
          "uk": "Кіно IMAX",
          "en": "IMAX cinema",
          "pl": "Kino IMAX"
        }
      }
    ],
    "slots": [
      {
        "id": "slot_imax",
        "emoji": "🎞️",
        "label": {
          "uk": "кінематографісти Канади",
          "en": "Canadian film-makers",
          "pl": "kanadyjscy filmowcy"
        }
      },
      {
        "id": "slot_canadarm",
        "emoji": "🦾",
        "label": {
          "uk": "інженери Канади для NASA",
          "en": "Canadian engineers for NASA",
          "pl": "kanadyjscy inżynierowie dla NASA"
        }
      },
      {
        "id": "slot_snowmobile",
        "emoji": "🛷",
        "label": {
          "uk": "Жозеф-Арман Бомбардьє",
          "en": "Joseph-Armand Bombardier",
          "pl": "Joseph-Armand Bombardier"
        }
      }
    ],
    "pairs": {
      "snowmobile": "slot_snowmobile",
      "canadarm": "slot_canadarm",
      "imax": "slot_imax"
    },
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Згадай, хто придумав кожну річ і в якому місті.",
          "en": "Think who thought up each thing and in which city.",
          "pl": "Pomyśl, kto wymyślił każdą rzecz i w jakim mieście."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Ця машина мчить глибоким снігом.",
          "en": "This machine speeds across deep snow.",
          "pl": "Ta maszyna mknie po głębokim śniegu."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:snowmobile,slot_snowmobile",
        "text": {
          "uk": "Перша пара світиться: Снігохід — Жозеф-Арман Бомбардьє.",
          "en": "The first pair is glowing: The snowmobile — Joseph-Armand Bombardier.",
          "pl": "Pierwsza para świeci: Skuter śnieżny — Joseph-Armand Bombardier."
        }
      }
    ]
  },
  {
    "id": "T0109",
    "key": "home_inv:ca:sort_peanut_butter",
    "only": [
      "ca"
    ],
    "level": 1,
    "category": "home_everyday",
    "mechanic": "UI_SORTER_BINS",
    "prompt": {
      "uk": "У яку скриньку покласти картку «Арахісова паста»?",
      "en": "Which box does the card “Peanut paste” go in?",
      "pl": "Do którego pudełka włożyć kartę „Pasta orzechowa”?"
    },
    "item": {
      "id": "peanut_butter",
      "emoji": "🥜",
      "label": {
        "uk": "Арахісова паста",
        "en": "Peanut paste",
        "pl": "Pasta orzechowa"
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
          "uk": "Наука й медицина",
          "en": "Science and medicine",
          "pl": "Nauka i medycyna"
        }
      },
      {
        "id": "home",
        "emoji": "🏠",
        "label": {
          "uk": "Дім, побут і дозвілля",
          "en": "Home, everyday life and fun",
          "pl": "Dom, życie codzienne i rozrywka"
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
          "uk": "Цю смачну пасту роблять із підсмаженого арахісу.",
          "en": "This tasty paste is made from roasted peanuts.",
          "pl": "Tę smaczną pastę robi się z prażonych orzeszków ziemnych."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "У 1884 році на неї отримав патент аптекар із Монреаля.",
          "en": "In 1884 a pharmacist from Montreal got a patent for it.",
          "pl": "W 1884 roku patent na nią otrzymał aptekarz z Montrealu."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": null,
        "text": {
          "uk": "Цей винахід — у скриньці «Дім, побут і дозвілля».",
          "en": "This invention goes in the box “Home, everyday life and fun”.",
          "pl": "Ten wynalazek trafia do pudełka „Dom, życie codzienne i rozrywka”."
        }
      }
    ]
  },
  {
    "id": "T0110",
    "key": "home_inv:ca:chrono_time_zones_radio_voice_canadarm",
    "only": [
      "ca"
    ],
    "level": 1,
    "category": "home_everyday",
    "mechanic": "UI_CHRONO_SEQUENCE",
    "prompt": {
      "uk": "Розстав винаходи Канади на часовій лінії: від найдавнішого до найновішого",
      "en": "Place the inventions of Canada on the timeline from the earliest to the latest",
      "pl": "Ułóż wynalazki Kanady na osi czasu: od najdawniejszego do najnowszego"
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
        "id": "time_zones",
        "emoji": "🕐",
        "label": {
          "uk": "Годинні пояси",
          "en": "Time zones",
          "pl": "Strefy czasowe"
        }
      },
      {
        "id": "radio_voice",
        "emoji": "📻",
        "label": {
          "uk": "Радіопередача голосу й музики",
          "en": "Broadcasting voice and music by radio",
          "pl": "Audycja radiowa z głosem i muzyką"
        }
      },
      {
        "id": "canadarm",
        "emoji": "🦾",
        "label": {
          "uk": "Космічна рука «Канадарм»",
          "en": "The Canadarm",
          "pl": "Ramię Canadarm"
        }
      }
    ],
    "initial": [
      "canadarm",
      "radio_voice",
      "time_zones"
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
          "uk": "Роки винаходу: Космічна рука «Канадарм» — 1981, Радіопередача голосу й музики — 1906, Годинні пояси — 1879.",
          "en": "Years of invention: The Canadarm — 1981, Broadcasting voice and music by radio — 1906, Time zones — 1879.",
          "pl": "Lata wynalezienia: Ramię Canadarm — 1981, Audycja radiowa z głosem i muzyką — 1906, Strefy czasowe — 1879."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:slot_1,time_zones",
        "text": {
          "uk": "Перша картка на осі — Годинні пояси.",
          "en": "The first card on the timeline is Time zones.",
          "pl": "Pierwsza karta na osi to Strefy czasowe."
        }
      }
    ]
  }
]
```

## Рівень 2 — 🇨🇦 Гвинт Робертсона
```json
[
  {
    "id": "T0111",
    "key": "home_inv:ca:mystery_robertson_screw",
    "only": [
      "ca"
    ],
    "level": 2,
    "category": "home_everyday",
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
        "emoji": "🔩",
        "label": {
          "uk": "Квадратна дірочка в голівці",
          "en": "A square hole in the head",
          "pl": "Kwadratowe gniazdo w łebku"
        }
      },
      {
        "id": "clue_2",
        "emoji": "🪛",
        "label": {
          "uk": "Викрутка, що тримається міцно",
          "en": "A screwdriver that holds tight",
          "pl": "Śrubokręt, który mocno trzyma"
        }
      },
      {
        "id": "clue_3",
        "emoji": "🪑",
        "label": {
          "uk": "Меблі",
          "en": "Furniture",
          "pl": "Meble"
        }
      }
    ],
    "options": [
      {
        "id": "time_zones",
        "emoji": "🕐",
        "label": {
          "uk": "Годинні пояси",
          "en": "Time zones",
          "pl": "Strefy czasowe"
        }
      },
      {
        "id": "imax",
        "emoji": "🎞️",
        "label": {
          "uk": "Кіно IMAX",
          "en": "IMAX cinema",
          "pl": "Kino IMAX"
        }
      },
      {
        "id": "snowmobile",
        "emoji": "🛷",
        "label": {
          "uk": "Снігохід",
          "en": "The snowmobile",
          "pl": "Skuter śnieżny"
        }
      },
      {
        "id": "robertson_screw",
        "emoji": "🔩",
        "label": {
          "uk": "Гвинт Робертсона",
          "en": "The Robertson screw",
          "pl": "Wkręt Robertsona"
        }
      },
      {
        "id": "peanut_butter",
        "emoji": "🥜",
        "label": {
          "uk": "Арахісова паста",
          "en": "Peanut paste",
          "pl": "Pasta orzechowa"
        }
      },
      {
        "id": "paint_roller",
        "emoji": "🖌️",
        "label": {
          "uk": "Валик для фарбування",
          "en": "The paint roller",
          "pl": "Wałek malarski"
        }
      },
      {
        "id": "insulin",
        "emoji": "💉",
        "label": {
          "uk": "Інсулін",
          "en": "Insulin",
          "pl": "Insulina"
        }
      },
      {
        "id": "canadarm",
        "emoji": "🦾",
        "label": {
          "uk": "Космічна рука «Канадарм»",
          "en": "The Canadarm",
          "pl": "Ramię Canadarm"
        }
      },
      {
        "id": "snowblower",
        "emoji": "🌨️",
        "label": {
          "uk": "Снігоприбиральна машина",
          "en": "The snowblower",
          "pl": "Odśnieżarka"
        }
      }
    ],
    "correctId": "robertson_screw",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:clue_1",
        "text": {
          "uk": "Цей гвинт має квадратну дірочку в голівці.",
          "en": "This screw has a square hole in its head.",
          "pl": "Ten wkręt ma kwadratowe gniazdo w łebku."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "pulse:clue_2,clue_3",
        "text": {
          "uk": "Викрутка тримається в ньому міцно й зручно.",
          "en": "A screwdriver holds firmly and easily in it.",
          "pl": "Śrubokręt trzyma się w nim mocno i wygodnie."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Гвинт Робертсона.",
          "en": "Four cards are left — The Robertson screw is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Wkręt Robertsona."
        }
      }
    ]
  },
  {
    "id": "T0112",
    "key": "home_inv:ca:who_robertson_screw",
    "only": [
      "ca"
    ],
    "level": 2,
    "category": "home_everyday",
    "mechanic": "UI_GRID_CHOICE",
    "prompt": {
      "uk": "Який винахід пов’язаний із цим: Пітер Робертсон?",
      "en": "Which invention goes with this: Peter Robertson?",
      "pl": "Który wynalazek wiąże się z tym: Peter Robertson?"
    },
    "options": [
      {
        "id": "robertson_screw",
        "emoji": "🔩",
        "label": {
          "uk": "Гвинт Робертсона",
          "en": "The Robertson screw",
          "pl": "Wkręt Robertsona"
        }
      },
      {
        "id": "time_zones",
        "emoji": "🕐",
        "label": {
          "uk": "Годинні пояси",
          "en": "Time zones",
          "pl": "Strefy czasowe"
        }
      },
      {
        "id": "basketball",
        "emoji": "🏀",
        "label": {
          "uk": "Баскетбол",
          "en": "Basketball",
          "pl": "Koszykówka"
        }
      },
      {
        "id": "peanut_butter",
        "emoji": "🥜",
        "label": {
          "uk": "Арахісова паста",
          "en": "Peanut paste",
          "pl": "Pasta orzechowa"
        }
      },
      {
        "id": "canadarm",
        "emoji": "🦾",
        "label": {
          "uk": "Космічна рука «Канадарм»",
          "en": "The Canadarm",
          "pl": "Ramię Canadarm"
        }
      },
      {
        "id": "radio_voice",
        "emoji": "📻",
        "label": {
          "uk": "Радіопередача голосу й музики",
          "en": "Broadcasting voice and music by radio",
          "pl": "Audycja radiowa z głosem i muzyką"
        }
      },
      {
        "id": "snowblower",
        "emoji": "🌨️",
        "label": {
          "uk": "Снігоприбиральна машина",
          "en": "The snowblower",
          "pl": "Odśnieżarka"
        }
      },
      {
        "id": "imax",
        "emoji": "🎞️",
        "label": {
          "uk": "Кіно IMAX",
          "en": "IMAX cinema",
          "pl": "Kino IMAX"
        }
      },
      {
        "id": "paint_roller",
        "emoji": "🖌️",
        "label": {
          "uk": "Валик для фарбування",
          "en": "The paint roller",
          "pl": "Wałek malarski"
        }
      }
    ],
    "correctId": "robertson_screw",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Цей гвинт має квадратну дірочку в голівці.",
          "en": "This screw has a square hole in its head.",
          "pl": "Ten wkręt ma kwadratowe gniazdo w łebku."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Викрутка тримається в ньому міцно й зручно.",
          "en": "A screwdriver holds firmly and easily in it.",
          "pl": "Śrubokręt trzyma się w nim mocno i wygodnie."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Гвинт Робертсона.",
          "en": "Four cards are left — The Robertson screw is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Wkręt Robertsona."
        }
      }
    ]
  },
  {
    "id": "T0113",
    "key": "home_inv:ca:match_canadarm_paint_roller_robertson_screw",
    "only": [
      "ca"
    ],
    "level": 2,
    "category": "home_everyday",
    "mechanic": "UI_DRAG_MATCH",
    "prompt": {
      "uk": "З’єднай кожен винахід із тим, хто чи де його придумав",
      "en": "Match each invention with who or where it was thought up",
      "pl": "Połącz każdy wynalazek z tym, kto lub gdzie go wymyślił"
    },
    "items": [
      {
        "id": "robertson_screw",
        "emoji": "🔩",
        "label": {
          "uk": "Гвинт Робертсона",
          "en": "The Robertson screw",
          "pl": "Wkręt Robertsona"
        }
      },
      {
        "id": "paint_roller",
        "emoji": "🖌️",
        "label": {
          "uk": "Валик для фарбування",
          "en": "The paint roller",
          "pl": "Wałek malarski"
        }
      },
      {
        "id": "canadarm",
        "emoji": "🦾",
        "label": {
          "uk": "Космічна рука «Канадарм»",
          "en": "The Canadarm",
          "pl": "Ramię Canadarm"
        }
      }
    ],
    "slots": [
      {
        "id": "slot_canadarm",
        "emoji": "🦾",
        "label": {
          "uk": "інженери Канади для NASA",
          "en": "Canadian engineers for NASA",
          "pl": "kanadyjscy inżynierowie dla NASA"
        }
      },
      {
        "id": "slot_robertson_screw",
        "emoji": "🔩",
        "label": {
          "uk": "Пітер Робертсон",
          "en": "Peter Robertson",
          "pl": "Peter Robertson"
        }
      },
      {
        "id": "slot_paint_roller",
        "emoji": "🖌️",
        "label": {
          "uk": "Норман Брікі, Торонто",
          "en": "Norman Breakey, Toronto",
          "pl": "Norman Breakey, Toronto"
        }
      }
    ],
    "pairs": {
      "robertson_screw": "slot_robertson_screw",
      "paint_roller": "slot_paint_roller",
      "canadarm": "slot_canadarm"
    },
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Згадай, хто придумав кожну річ і в якому місті.",
          "en": "Think who thought up each thing and in which city.",
          "pl": "Pomyśl, kto wymyślił każdą rzecz i w jakim mieście."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей гвинт має квадратну дірочку в голівці.",
          "en": "This screw has a square hole in its head.",
          "pl": "Ten wkręt ma kwadratowe gniazdo w łebku."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:robertson_screw,slot_robertson_screw",
        "text": {
          "uk": "Перша пара світиться: Гвинт Робертсона — Пітер Робертсон.",
          "en": "The first pair is glowing: The Robertson screw — Peter Robertson.",
          "pl": "Pierwsza para świeci: Wkręt Robertsona — Peter Robertson."
        }
      }
    ]
  },
  {
    "id": "T0114",
    "key": "home_inv:ca:chrono_time_zones_robertson_screw_imax",
    "only": [
      "ca"
    ],
    "level": 2,
    "category": "home_everyday",
    "mechanic": "UI_CHRONO_SEQUENCE",
    "prompt": {
      "uk": "Розстав винаходи Канади на часовій лінії: від найдавнішого до найновішого",
      "en": "Place the inventions of Canada on the timeline from the earliest to the latest",
      "pl": "Ułóż wynalazki Kanady na osi czasu: od najdawniejszego do najnowszego"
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
        "id": "time_zones",
        "emoji": "🕐",
        "label": {
          "uk": "Годинні пояси",
          "en": "Time zones",
          "pl": "Strefy czasowe"
        }
      },
      {
        "id": "robertson_screw",
        "emoji": "🔩",
        "label": {
          "uk": "Гвинт Робертсона",
          "en": "The Robertson screw",
          "pl": "Wkręt Robertsona"
        }
      },
      {
        "id": "imax",
        "emoji": "🎞️",
        "label": {
          "uk": "Кіно IMAX",
          "en": "IMAX cinema",
          "pl": "Kino IMAX"
        }
      }
    ],
    "initial": [
      "robertson_screw",
      "time_zones",
      "imax"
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
          "uk": "Роки винаходу: Гвинт Робертсона — 1908, Годинні пояси — 1879, Кіно IMAX — 1970.",
          "en": "Years of invention: The Robertson screw — 1908, Time zones — 1879, IMAX cinema — 1970.",
          "pl": "Lata wynalezienia: Wkręt Robertsona — 1908, Strefy czasowe — 1879, Kino IMAX — 1970."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:slot_1,time_zones",
        "text": {
          "uk": "Перша картка на осі — Годинні пояси.",
          "en": "The first card on the timeline is Time zones.",
          "pl": "Pierwsza karta na osi to Strefy czasowe."
        }
      }
    ]
  },
  {
    "id": "T0115",
    "key": "home_inv:ca:sort_robertson_screw",
    "only": [
      "ca"
    ],
    "level": 2,
    "category": "home_everyday",
    "mechanic": "UI_SORTER_BINS",
    "prompt": {
      "uk": "У яку скриньку покласти картку «Гвинт Робертсона»?",
      "en": "Which box does the card “The Robertson screw” go in?",
      "pl": "Do którego pudełka włożyć kartę „Wkręt Robertsona”?"
    },
    "item": {
      "id": "robertson_screw",
      "emoji": "🔩",
      "label": {
        "uk": "Гвинт Робертсона",
        "en": "The Robertson screw",
        "pl": "Wkręt Robertsona"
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
          "uk": "Наука й медицина",
          "en": "Science and medicine",
          "pl": "Nauka i medycyna"
        }
      },
      {
        "id": "home",
        "emoji": "🏠",
        "label": {
          "uk": "Дім, побут і дозвілля",
          "en": "Home, everyday life and fun",
          "pl": "Dom, życie codzienne i rozrywka"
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
          "uk": "Цей гвинт має квадратну дірочку в голівці.",
          "en": "This screw has a square hole in its head.",
          "pl": "Ten wkręt ma kwadratowe gniazdo w łebku."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Викрутка тримається в ньому міцно й зручно.",
          "en": "A screwdriver holds firmly and easily in it.",
          "pl": "Śrubokręt trzyma się w nim mocno i wygodnie."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": null,
        "text": {
          "uk": "Цей винахід — у скриньці «Дім, побут і дозвілля».",
          "en": "This invention goes in the box “Home, everyday life and fun”.",
          "pl": "Ten wynalazek trafia do pudełka „Dom, życie codzienne i rozrywka”."
        }
      }
    ]
  }
]
```

## Рівень 3 — 🇨🇦 Мова програмування Java
```json
[
  {
    "id": "T0116",
    "key": "home_inv:ca:mystery_java",
    "only": [
      "ca"
    ],
    "level": 3,
    "category": "home_communication",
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
        "emoji": "☕",
        "label": {
          "uk": "Чашка кави на логотипі",
          "en": "A cup of coffee on the logo",
          "pl": "Filiżanka kawy w logo"
        }
      },
      {
        "id": "clue_2",
        "emoji": "💻",
        "label": {
          "uk": "Програми для комп’ютерів",
          "en": "Programs for computers",
          "pl": "Programy komputerowe"
        }
      },
      {
        "id": "clue_3",
        "emoji": "📱",
        "label": {
          "uk": "Застосунки в телефоні",
          "en": "Apps on a phone",
          "pl": "Aplikacje w telefonie"
        }
      }
    ],
    "options": [
      {
        "id": "imax",
        "emoji": "🎞️",
        "label": {
          "uk": "Кіно IMAX",
          "en": "IMAX cinema",
          "pl": "Kino IMAX"
        }
      },
      {
        "id": "java",
        "emoji": "☕",
        "label": {
          "uk": "Мова програмування Java",
          "en": "The Java programming language",
          "pl": "Język programowania Java"
        }
      },
      {
        "id": "peanut_butter",
        "emoji": "🥜",
        "label": {
          "uk": "Арахісова паста",
          "en": "Peanut paste",
          "pl": "Pasta orzechowa"
        }
      },
      {
        "id": "basketball",
        "emoji": "🏀",
        "label": {
          "uk": "Баскетбол",
          "en": "Basketball",
          "pl": "Koszykówka"
        }
      },
      {
        "id": "paint_roller",
        "emoji": "🖌️",
        "label": {
          "uk": "Валик для фарбування",
          "en": "The paint roller",
          "pl": "Wałek malarski"
        }
      },
      {
        "id": "radio_voice",
        "emoji": "📻",
        "label": {
          "uk": "Радіопередача голосу й музики",
          "en": "Broadcasting voice and music by radio",
          "pl": "Audycja radiowa z głosem i muzyką"
        }
      },
      {
        "id": "time_zones",
        "emoji": "🕐",
        "label": {
          "uk": "Годинні пояси",
          "en": "Time zones",
          "pl": "Strefy czasowe"
        }
      },
      {
        "id": "snowblower",
        "emoji": "🌨️",
        "label": {
          "uk": "Снігоприбиральна машина",
          "en": "The snowblower",
          "pl": "Odśnieżarka"
        }
      },
      {
        "id": "robertson_screw",
        "emoji": "🔩",
        "label": {
          "uk": "Гвинт Робертсона",
          "en": "The Robertson screw",
          "pl": "Wkręt Robertsona"
        }
      }
    ],
    "correctId": "java",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:clue_1",
        "text": {
          "uk": "Цією мовою пишуть програми для комп’ютерів.",
          "en": "Programs for computers are written in this language.",
          "pl": "W tym języku pisze się programy komputerowe."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "pulse:clue_2,clue_3",
        "text": {
          "uk": "Її створив канадський програміст Гослінг у 1995 році.",
          "en": "The Canadian programmer Gosling created it in 1995.",
          "pl": "Stworzył go kanadyjski programista Gosling w 1995 roku."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Мова програмування Java.",
          "en": "Four cards are left — The Java programming language is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Język programowania Java."
        }
      }
    ]
  },
  {
    "id": "T0117",
    "key": "home_inv:ca:who_java",
    "only": [
      "ca"
    ],
    "level": 3,
    "category": "home_communication",
    "mechanic": "UI_GRID_CHOICE",
    "prompt": {
      "uk": "Який винахід пов’язаний із цим: Джеймс Гослінг?",
      "en": "Which invention goes with this: James Gosling?",
      "pl": "Który wynalazek wiąże się z tym: James Gosling?"
    },
    "options": [
      {
        "id": "time_zones",
        "emoji": "🕐",
        "label": {
          "uk": "Годинні пояси",
          "en": "Time zones",
          "pl": "Strefy czasowe"
        }
      },
      {
        "id": "canadarm",
        "emoji": "🦾",
        "label": {
          "uk": "Космічна рука «Канадарм»",
          "en": "The Canadarm",
          "pl": "Ramię Canadarm"
        }
      },
      {
        "id": "imax",
        "emoji": "🎞️",
        "label": {
          "uk": "Кіно IMAX",
          "en": "IMAX cinema",
          "pl": "Kino IMAX"
        }
      },
      {
        "id": "basketball",
        "emoji": "🏀",
        "label": {
          "uk": "Баскетбол",
          "en": "Basketball",
          "pl": "Koszykówka"
        }
      },
      {
        "id": "java",
        "emoji": "☕",
        "label": {
          "uk": "Мова програмування Java",
          "en": "The Java programming language",
          "pl": "Język programowania Java"
        }
      },
      {
        "id": "paint_roller",
        "emoji": "🖌️",
        "label": {
          "uk": "Валик для фарбування",
          "en": "The paint roller",
          "pl": "Wałek malarski"
        }
      },
      {
        "id": "robertson_screw",
        "emoji": "🔩",
        "label": {
          "uk": "Гвинт Робертсона",
          "en": "The Robertson screw",
          "pl": "Wkręt Robertsona"
        }
      },
      {
        "id": "insulin",
        "emoji": "💉",
        "label": {
          "uk": "Інсулін",
          "en": "Insulin",
          "pl": "Insulina"
        }
      },
      {
        "id": "peanut_butter",
        "emoji": "🥜",
        "label": {
          "uk": "Арахісова паста",
          "en": "Peanut paste",
          "pl": "Pasta orzechowa"
        }
      }
    ],
    "correctId": "java",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Цією мовою пишуть програми для комп’ютерів.",
          "en": "Programs for computers are written in this language.",
          "pl": "W tym języku pisze się programy komputerowe."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Її створив канадський програміст Гослінг у 1995 році.",
          "en": "The Canadian programmer Gosling created it in 1995.",
          "pl": "Stworzył go kanadyjski programista Gosling w 1995 roku."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Мова програмування Java.",
          "en": "Four cards are left — The Java programming language is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Język programowania Java."
        }
      }
    ]
  },
  {
    "id": "T0118",
    "key": "home_inv:ca:match_imax_java_radio_voice",
    "only": [
      "ca"
    ],
    "level": 3,
    "category": "home_communication",
    "mechanic": "UI_DRAG_MATCH",
    "prompt": {
      "uk": "З’єднай кожен винахід із тим, хто чи де його придумав",
      "en": "Match each invention with who or where it was thought up",
      "pl": "Połącz każdy wynalazek z tym, kto lub gdzie go wymyślił"
    },
    "items": [
      {
        "id": "java",
        "emoji": "☕",
        "label": {
          "uk": "Мова програмування Java",
          "en": "The Java programming language",
          "pl": "Język programowania Java"
        }
      },
      {
        "id": "imax",
        "emoji": "🎞️",
        "label": {
          "uk": "Кіно IMAX",
          "en": "IMAX cinema",
          "pl": "Kino IMAX"
        }
      },
      {
        "id": "radio_voice",
        "emoji": "📻",
        "label": {
          "uk": "Радіопередача голосу й музики",
          "en": "Broadcasting voice and music by radio",
          "pl": "Audycja radiowa z głosem i muzyką"
        }
      }
    ],
    "slots": [
      {
        "id": "slot_imax",
        "emoji": "🎞️",
        "label": {
          "uk": "кінематографісти Канади",
          "en": "Canadian film-makers",
          "pl": "kanadyjscy filmowcy"
        }
      },
      {
        "id": "slot_java",
        "emoji": "☕",
        "label": {
          "uk": "Джеймс Гослінг",
          "en": "James Gosling",
          "pl": "James Gosling"
        }
      },
      {
        "id": "slot_radio_voice",
        "emoji": "📻",
        "label": {
          "uk": "Реджинальд Фессенден",
          "en": "Reginald Fessenden",
          "pl": "Reginald Fessenden"
        }
      }
    ],
    "pairs": {
      "java": "slot_java",
      "imax": "slot_imax",
      "radio_voice": "slot_radio_voice"
    },
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Згадай, хто придумав кожну річ і в якому місті.",
          "en": "Think who thought up each thing and in which city.",
          "pl": "Pomyśl, kto wymyślił każdą rzecz i w jakim mieście."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цією мовою пишуть програми для комп’ютерів.",
          "en": "Programs for computers are written in this language.",
          "pl": "W tym języku pisze się programy komputerowe."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:java,slot_java",
        "text": {
          "uk": "Перша пара світиться: Мова програмування Java — Джеймс Гослінг.",
          "en": "The first pair is glowing: The Java programming language — James Gosling.",
          "pl": "Pierwsza para świeci: Język programowania Java — James Gosling."
        }
      }
    ]
  },
  {
    "id": "T0119",
    "key": "home_inv:ca:chrono_basketball_snowblower_java",
    "only": [
      "ca"
    ],
    "level": 3,
    "category": "home_everyday",
    "mechanic": "UI_CHRONO_SEQUENCE",
    "prompt": {
      "uk": "Розстав винаходи Канади на часовій лінії: від найдавнішого до найновішого",
      "en": "Place the inventions of Canada on the timeline from the earliest to the latest",
      "pl": "Ułóż wynalazki Kanady na osi czasu: od najdawniejszego do najnowszego"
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
        "id": "basketball",
        "emoji": "🏀",
        "label": {
          "uk": "Баскетбол",
          "en": "Basketball",
          "pl": "Koszykówka"
        }
      },
      {
        "id": "snowblower",
        "emoji": "🌨️",
        "label": {
          "uk": "Снігоприбиральна машина",
          "en": "The snowblower",
          "pl": "Odśnieżarka"
        }
      },
      {
        "id": "java",
        "emoji": "☕",
        "label": {
          "uk": "Мова програмування Java",
          "en": "The Java programming language",
          "pl": "Język programowania Java"
        }
      }
    ],
    "initial": [
      "java",
      "snowblower",
      "basketball"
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
          "uk": "Роки винаходу: Мова програмування Java — 1995, Снігоприбиральна машина — бл. 1925, Баскетбол — 1891.",
          "en": "Years of invention: The Java programming language — 1995, The snowblower — c. 1925, Basketball — 1891.",
          "pl": "Lata wynalezienia: Język programowania Java — 1995, Odśnieżarka — ok. 1925, Koszykówka — 1891."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:slot_1,basketball",
        "text": {
          "uk": "Перша картка на осі — Баскетбол.",
          "en": "The first card on the timeline is Basketball.",
          "pl": "Pierwsza karta na osi to Koszykówka."
        }
      }
    ]
  },
  {
    "id": "T0120",
    "key": "home_inv:ca:sort_java",
    "only": [
      "ca"
    ],
    "level": 3,
    "category": "home_communication",
    "mechanic": "UI_SORTER_BINS",
    "prompt": {
      "uk": "У яку скриньку покласти картку «Мова програмування Java»?",
      "en": "Which box does the card “The Java programming language” go in?",
      "pl": "Do którego pudełka włożyć kartę „Język programowania Java”?"
    },
    "item": {
      "id": "java",
      "emoji": "☕",
      "label": {
        "uk": "Мова програмування Java",
        "en": "The Java programming language",
        "pl": "Język programowania Java"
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
          "uk": "Наука й медицина",
          "en": "Science and medicine",
          "pl": "Nauka i medycyna"
        }
      },
      {
        "id": "home",
        "emoji": "🏠",
        "label": {
          "uk": "Дім, побут і дозвілля",
          "en": "Home, everyday life and fun",
          "pl": "Dom, życie codzienne i rozrywka"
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
          "uk": "Цією мовою пишуть програми для комп’ютерів.",
          "en": "Programs for computers are written in this language.",
          "pl": "W tym języku pisze się programy komputerowe."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Її створив канадський програміст Гослінг у 1995 році.",
          "en": "The Canadian programmer Gosling created it in 1995.",
          "pl": "Stworzył go kanadyjski programista Gosling w 1995 roku."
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

## Рівень 4 — 🇨🇦 Гавайська піца
```json
[
  {
    "id": "T0121",
    "key": "home_inv:ca:mystery_hawaiian_pizza",
    "only": [
      "ca"
    ],
    "level": 4,
    "category": "home_everyday",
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
        "emoji": "🍍",
        "label": {
          "uk": "Ананас",
          "en": "Pineapple",
          "pl": "Ananas"
        }
      },
      {
        "id": "clue_2",
        "emoji": "🍕",
        "label": {
          "uk": "Піца",
          "en": "A pizza",
          "pl": "Pizza"
        }
      },
      {
        "id": "clue_3",
        "emoji": "🍽️",
        "label": {
          "uk": "Маленький ресторан в Онтаріо",
          "en": "A small restaurant in Ontario",
          "pl": "Mała restauracja w Ontario"
        }
      }
    ],
    "options": [
      {
        "id": "java",
        "emoji": "☕",
        "label": {
          "uk": "Мова програмування Java",
          "en": "The Java programming language",
          "pl": "Język programowania Java"
        }
      },
      {
        "id": "snowmobile",
        "emoji": "🛷",
        "label": {
          "uk": "Снігохід",
          "en": "The snowmobile",
          "pl": "Skuter śnieżny"
        }
      },
      {
        "id": "robertson_screw",
        "emoji": "🔩",
        "label": {
          "uk": "Гвинт Робертсона",
          "en": "The Robertson screw",
          "pl": "Wkręt Robertsona"
        }
      },
      {
        "id": "canadarm",
        "emoji": "🦾",
        "label": {
          "uk": "Космічна рука «Канадарм»",
          "en": "The Canadarm",
          "pl": "Ramię Canadarm"
        }
      },
      {
        "id": "insulin",
        "emoji": "💉",
        "label": {
          "uk": "Інсулін",
          "en": "Insulin",
          "pl": "Insulina"
        }
      },
      {
        "id": "snowblower",
        "emoji": "🌨️",
        "label": {
          "uk": "Снігоприбиральна машина",
          "en": "The snowblower",
          "pl": "Odśnieżarka"
        }
      },
      {
        "id": "imax",
        "emoji": "🎞️",
        "label": {
          "uk": "Кіно IMAX",
          "en": "IMAX cinema",
          "pl": "Kino IMAX"
        }
      },
      {
        "id": "peanut_butter",
        "emoji": "🥜",
        "label": {
          "uk": "Арахісова паста",
          "en": "Peanut paste",
          "pl": "Pasta orzechowa"
        }
      },
      {
        "id": "hawaiian_pizza",
        "emoji": "🍍",
        "label": {
          "uk": "Гавайська піца",
          "en": "Hawaiian pizza",
          "pl": "Pizza hawajska"
        }
      }
    ],
    "correctId": "hawaiian_pizza",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:clue_1",
        "text": {
          "uk": "На цю піцу кладуть ананас.",
          "en": "This pizza has pineapple on it.",
          "pl": "Na tę pizzę kładzie się ananasa."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "pulse:clue_2,clue_3",
        "text": {
          "uk": "Її придумали в Канаді, а назвали на честь Гаваїв.",
          "en": "It was made up in Canada and named after Hawaii.",
          "pl": "Wymyślono ją w Kanadzie, a nazwano od Hawajów."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Гавайська піца.",
          "en": "Four cards are left — Hawaiian pizza is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Pizza hawajska."
        }
      }
    ]
  },
  {
    "id": "T0122",
    "key": "home_inv:ca:who_hawaiian_pizza",
    "only": [
      "ca"
    ],
    "level": 4,
    "category": "home_everyday",
    "mechanic": "UI_GRID_CHOICE",
    "prompt": {
      "uk": "Який винахід пов’язаний із цим: Сем Панопулос, Онтаріо?",
      "en": "Which invention goes with this: Sam Panopoulos, Ontario?",
      "pl": "Który wynalazek wiąże się z tym: Sam Panopoulos, Ontario?"
    },
    "options": [
      {
        "id": "java",
        "emoji": "☕",
        "label": {
          "uk": "Мова програмування Java",
          "en": "The Java programming language",
          "pl": "Język programowania Java"
        }
      },
      {
        "id": "imax",
        "emoji": "🎞️",
        "label": {
          "uk": "Кіно IMAX",
          "en": "IMAX cinema",
          "pl": "Kino IMAX"
        }
      },
      {
        "id": "hawaiian_pizza",
        "emoji": "🍍",
        "label": {
          "uk": "Гавайська піца",
          "en": "Hawaiian pizza",
          "pl": "Pizza hawajska"
        }
      },
      {
        "id": "paint_roller",
        "emoji": "🖌️",
        "label": {
          "uk": "Валик для фарбування",
          "en": "The paint roller",
          "pl": "Wałek malarski"
        }
      },
      {
        "id": "insulin",
        "emoji": "💉",
        "label": {
          "uk": "Інсулін",
          "en": "Insulin",
          "pl": "Insulina"
        }
      },
      {
        "id": "snowmobile",
        "emoji": "🛷",
        "label": {
          "uk": "Снігохід",
          "en": "The snowmobile",
          "pl": "Skuter śnieżny"
        }
      },
      {
        "id": "time_zones",
        "emoji": "🕐",
        "label": {
          "uk": "Годинні пояси",
          "en": "Time zones",
          "pl": "Strefy czasowe"
        }
      },
      {
        "id": "canadarm",
        "emoji": "🦾",
        "label": {
          "uk": "Космічна рука «Канадарм»",
          "en": "The Canadarm",
          "pl": "Ramię Canadarm"
        }
      },
      {
        "id": "robertson_screw",
        "emoji": "🔩",
        "label": {
          "uk": "Гвинт Робертсона",
          "en": "The Robertson screw",
          "pl": "Wkręt Robertsona"
        }
      }
    ],
    "correctId": "hawaiian_pizza",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "На цю піцу кладуть ананас.",
          "en": "This pizza has pineapple on it.",
          "pl": "Na tę pizzę kładzie się ananasa."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Її придумали в Канаді, а назвали на честь Гаваїв.",
          "en": "It was made up in Canada and named after Hawaii.",
          "pl": "Wymyślono ją w Kanadzie, a nazwano od Hawajów."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Гавайська піца.",
          "en": "Four cards are left — Hawaiian pizza is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Pizza hawajska."
        }
      }
    ]
  },
  {
    "id": "T0123",
    "key": "home_inv:ca:match_hawaiian_pizza_java_snowmobile",
    "only": [
      "ca"
    ],
    "level": 4,
    "category": "home_everyday",
    "mechanic": "UI_DRAG_MATCH",
    "prompt": {
      "uk": "З’єднай кожен винахід із тим, хто чи де його придумав",
      "en": "Match each invention with who or where it was thought up",
      "pl": "Połącz każdy wynalazek z tym, kto lub gdzie go wymyślił"
    },
    "items": [
      {
        "id": "hawaiian_pizza",
        "emoji": "🍍",
        "label": {
          "uk": "Гавайська піца",
          "en": "Hawaiian pizza",
          "pl": "Pizza hawajska"
        }
      },
      {
        "id": "snowmobile",
        "emoji": "🛷",
        "label": {
          "uk": "Снігохід",
          "en": "The snowmobile",
          "pl": "Skuter śnieżny"
        }
      },
      {
        "id": "java",
        "emoji": "☕",
        "label": {
          "uk": "Мова програмування Java",
          "en": "The Java programming language",
          "pl": "Język programowania Java"
        }
      }
    ],
    "slots": [
      {
        "id": "slot_snowmobile",
        "emoji": "🛷",
        "label": {
          "uk": "Жозеф-Арман Бомбардьє",
          "en": "Joseph-Armand Bombardier",
          "pl": "Joseph-Armand Bombardier"
        }
      },
      {
        "id": "slot_hawaiian_pizza",
        "emoji": "🍍",
        "label": {
          "uk": "Сем Панопулос, Онтаріо",
          "en": "Sam Panopoulos, Ontario",
          "pl": "Sam Panopoulos, Ontario"
        }
      },
      {
        "id": "slot_java",
        "emoji": "☕",
        "label": {
          "uk": "Джеймс Гослінг",
          "en": "James Gosling",
          "pl": "James Gosling"
        }
      }
    ],
    "pairs": {
      "hawaiian_pizza": "slot_hawaiian_pizza",
      "snowmobile": "slot_snowmobile",
      "java": "slot_java"
    },
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Згадай, хто придумав кожну річ і в якому місті.",
          "en": "Think who thought up each thing and in which city.",
          "pl": "Pomyśl, kto wymyślił każdą rzecz i w jakim mieście."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "На цю піцу кладуть ананас.",
          "en": "This pizza has pineapple on it.",
          "pl": "Na tę pizzę kładzie się ananasa."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:hawaiian_pizza,slot_hawaiian_pizza",
        "text": {
          "uk": "Перша пара світиться: Гавайська піца — Сем Панопулос, Онтаріо.",
          "en": "The first pair is glowing: Hawaiian pizza — Sam Panopoulos, Ontario.",
          "pl": "Pierwsza para świeci: Pizza hawajska — Sam Panopoulos, Ontario."
        }
      }
    ]
  },
  {
    "id": "T0124",
    "key": "home_inv:ca:chrono_insulin_hawaiian_pizza_java",
    "only": [
      "ca"
    ],
    "level": 4,
    "category": "home_everyday",
    "mechanic": "UI_CHRONO_SEQUENCE",
    "prompt": {
      "uk": "Розстав винаходи Канади на часовій лінії: від найдавнішого до найновішого",
      "en": "Place the inventions of Canada on the timeline from the earliest to the latest",
      "pl": "Ułóż wynalazki Kanady na osi czasu: od najdawniejszego do najnowszego"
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
        "id": "insulin",
        "emoji": "💉",
        "label": {
          "uk": "Інсулін",
          "en": "Insulin",
          "pl": "Insulina"
        }
      },
      {
        "id": "hawaiian_pizza",
        "emoji": "🍍",
        "label": {
          "uk": "Гавайська піца",
          "en": "Hawaiian pizza",
          "pl": "Pizza hawajska"
        }
      },
      {
        "id": "java",
        "emoji": "☕",
        "label": {
          "uk": "Мова програмування Java",
          "en": "The Java programming language",
          "pl": "Język programowania Java"
        }
      }
    ],
    "initial": [
      "java",
      "insulin",
      "hawaiian_pizza"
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
          "uk": "Роки винаходу: Мова програмування Java — 1995, Інсулін — 1921, Гавайська піца — 1962.",
          "en": "Years of invention: The Java programming language — 1995, Insulin — 1921, Hawaiian pizza — 1962.",
          "pl": "Lata wynalezienia: Język programowania Java — 1995, Insulina — 1921, Pizza hawajska — 1962."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:slot_1,insulin",
        "text": {
          "uk": "Перша картка на осі — Інсулін.",
          "en": "The first card on the timeline is Insulin.",
          "pl": "Pierwsza karta na osi to Insulina."
        }
      }
    ]
  },
  {
    "id": "T0125",
    "key": "home_inv:ca:sort_hawaiian_pizza",
    "only": [
      "ca"
    ],
    "level": 4,
    "category": "home_everyday",
    "mechanic": "UI_SORTER_BINS",
    "prompt": {
      "uk": "У яку скриньку покласти картку «Гавайська піца»?",
      "en": "Which box does the card “Hawaiian pizza” go in?",
      "pl": "Do którego pudełka włożyć kartę „Pizza hawajska”?"
    },
    "item": {
      "id": "hawaiian_pizza",
      "emoji": "🍍",
      "label": {
        "uk": "Гавайська піца",
        "en": "Hawaiian pizza",
        "pl": "Pizza hawajska"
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
          "uk": "Наука й медицина",
          "en": "Science and medicine",
          "pl": "Nauka i medycyna"
        }
      },
      {
        "id": "home",
        "emoji": "🏠",
        "label": {
          "uk": "Дім, побут і дозвілля",
          "en": "Home, everyday life and fun",
          "pl": "Dom, życie codzienne i rozrywka"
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
          "uk": "На цю піцу кладуть ананас.",
          "en": "This pizza has pineapple on it.",
          "pl": "Na tę pizzę kładzie się ananasa."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Її придумали в Канаді, а назвали на честь Гаваїв.",
          "en": "It was made up in Canada and named after Hawaii.",
          "pl": "Wymyślono ją w Kanadzie, a nazwano od Hawajów."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": null,
        "text": {
          "uk": "Цей винахід — у скриньці «Дім, побут і дозвілля».",
          "en": "This invention goes in the box “Home, everyday life and fun”.",
          "pl": "Ten wynalazek trafia do pudełka „Dom, życie codzienne i rozrywka”."
        }
      }
    ]
  }
]
```

## Рівень 5 — 🇨🇦 Електричний візок для людей з інвалідністю
```json
[
  {
    "id": "T0126",
    "key": "home_inv:ca:mystery_wheelchair",
    "only": [
      "ca"
    ],
    "level": 5,
    "category": "home_aviation_space",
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
        "emoji": "🦽",
        "label": {
          "uk": "Візок із моторчиком",
          "en": "A chair with a little motor",
          "pl": "Wózek z silniczkiem"
        }
      },
      {
        "id": "clue_2",
        "emoji": "🕹️",
        "label": {
          "uk": "Ручка керування",
          "en": "A control stick",
          "pl": "Drążek sterowania"
        }
      },
      {
        "id": "clue_3",
        "emoji": "🔋",
        "label": {
          "uk": "Акумулятор",
          "en": "A battery",
          "pl": "Akumulator"
        }
      }
    ],
    "options": [
      {
        "id": "basketball",
        "emoji": "🏀",
        "label": {
          "uk": "Баскетбол",
          "en": "Basketball",
          "pl": "Koszykówka"
        }
      },
      {
        "id": "java",
        "emoji": "☕",
        "label": {
          "uk": "Мова програмування Java",
          "en": "The Java programming language",
          "pl": "Język programowania Java"
        }
      },
      {
        "id": "hawaiian_pizza",
        "emoji": "🍍",
        "label": {
          "uk": "Гавайська піца",
          "en": "Hawaiian pizza",
          "pl": "Pizza hawajska"
        }
      },
      {
        "id": "robertson_screw",
        "emoji": "🔩",
        "label": {
          "uk": "Гвинт Робертсона",
          "en": "The Robertson screw",
          "pl": "Wkręt Robertsona"
        }
      },
      {
        "id": "snowblower",
        "emoji": "🌨️",
        "label": {
          "uk": "Снігоприбиральна машина",
          "en": "The snowblower",
          "pl": "Odśnieżarka"
        }
      },
      {
        "id": "canadarm",
        "emoji": "🦾",
        "label": {
          "uk": "Космічна рука «Канадарм»",
          "en": "The Canadarm",
          "pl": "Ramię Canadarm"
        }
      },
      {
        "id": "wheelchair",
        "emoji": "🦽",
        "label": {
          "uk": "Електричний візок для людей з інвалідністю",
          "en": "The electric wheelchair",
          "pl": "Elektryczny wózek inwalidzki"
        }
      },
      {
        "id": "peanut_butter",
        "emoji": "🥜",
        "label": {
          "uk": "Арахісова паста",
          "en": "Peanut paste",
          "pl": "Pasta orzechowa"
        }
      },
      {
        "id": "imax",
        "emoji": "🎞️",
        "label": {
          "uk": "Кіно IMAX",
          "en": "IMAX cinema",
          "pl": "Kino IMAX"
        }
      }
    ],
    "correctId": "wheelchair",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:clue_1",
        "text": {
          "uk": "Цей візок їде сам, коли людина натискає ручку.",
          "en": "This chair moves by itself when a person pushes a control.",
          "pl": "Ten wózek jedzie sam, gdy człowiek przesunie drążek."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "pulse:clue_2,clue_3",
        "text": {
          "uk": "Канадський інженер Кляйн створив його для людей, яким важко ходити.",
          "en": "The Canadian engineer Klein made it for people who find walking hard.",
          "pl": "Kanadyjski inżynier Klein stworzył go dla ludzi, którym trudno chodzić."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Електричний візок для людей з інвалідністю.",
          "en": "Four cards are left — The electric wheelchair is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Elektryczny wózek inwalidzki."
        }
      }
    ]
  },
  {
    "id": "T0127",
    "key": "home_inv:ca:who_wheelchair",
    "only": [
      "ca"
    ],
    "level": 5,
    "category": "home_aviation_space",
    "mechanic": "UI_GRID_CHOICE",
    "prompt": {
      "uk": "Який винахід пов’язаний із цим: Джордж Кляйн?",
      "en": "Which invention goes with this: George Klein?",
      "pl": "Który wynalazek wiąże się z tym: George Klein?"
    },
    "options": [
      {
        "id": "java",
        "emoji": "☕",
        "label": {
          "uk": "Мова програмування Java",
          "en": "The Java programming language",
          "pl": "Język programowania Java"
        }
      },
      {
        "id": "paint_roller",
        "emoji": "🖌️",
        "label": {
          "uk": "Валик для фарбування",
          "en": "The paint roller",
          "pl": "Wałek malarski"
        }
      },
      {
        "id": "radio_voice",
        "emoji": "📻",
        "label": {
          "uk": "Радіопередача голосу й музики",
          "en": "Broadcasting voice and music by radio",
          "pl": "Audycja radiowa z głosem i muzyką"
        }
      },
      {
        "id": "robertson_screw",
        "emoji": "🔩",
        "label": {
          "uk": "Гвинт Робертсона",
          "en": "The Robertson screw",
          "pl": "Wkręt Robertsona"
        }
      },
      {
        "id": "canadarm",
        "emoji": "🦾",
        "label": {
          "uk": "Космічна рука «Канадарм»",
          "en": "The Canadarm",
          "pl": "Ramię Canadarm"
        }
      },
      {
        "id": "wheelchair",
        "emoji": "🦽",
        "label": {
          "uk": "Електричний візок для людей з інвалідністю",
          "en": "The electric wheelchair",
          "pl": "Elektryczny wózek inwalidzki"
        }
      },
      {
        "id": "peanut_butter",
        "emoji": "🥜",
        "label": {
          "uk": "Арахісова паста",
          "en": "Peanut paste",
          "pl": "Pasta orzechowa"
        }
      },
      {
        "id": "snowblower",
        "emoji": "🌨️",
        "label": {
          "uk": "Снігоприбиральна машина",
          "en": "The snowblower",
          "pl": "Odśnieżarka"
        }
      },
      {
        "id": "hawaiian_pizza",
        "emoji": "🍍",
        "label": {
          "uk": "Гавайська піца",
          "en": "Hawaiian pizza",
          "pl": "Pizza hawajska"
        }
      }
    ],
    "correctId": "wheelchair",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Цей візок їде сам, коли людина натискає ручку.",
          "en": "This chair moves by itself when a person pushes a control.",
          "pl": "Ten wózek jedzie sam, gdy człowiek przesunie drążek."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Канадський інженер Кляйн створив його для людей, яким важко ходити.",
          "en": "The Canadian engineer Klein made it for people who find walking hard.",
          "pl": "Kanadyjski inżynier Klein stworzył go dla ludzi, którym trudno chodzić."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Електричний візок для людей з інвалідністю.",
          "en": "Four cards are left — The electric wheelchair is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Elektryczny wózek inwalidzki."
        }
      }
    ]
  },
  {
    "id": "T0128",
    "key": "home_inv:ca:match_basketball_imax_wheelchair",
    "only": [
      "ca"
    ],
    "level": 5,
    "category": "home_aviation_space",
    "mechanic": "UI_DRAG_MATCH",
    "prompt": {
      "uk": "З’єднай кожен винахід із тим, хто чи де його придумав",
      "en": "Match each invention with who or where it was thought up",
      "pl": "Połącz każdy wynalazek z tym, kto lub gdzie go wymyślił"
    },
    "items": [
      {
        "id": "wheelchair",
        "emoji": "🦽",
        "label": {
          "uk": "Електричний візок для людей з інвалідністю",
          "en": "The electric wheelchair",
          "pl": "Elektryczny wózek inwalidzki"
        }
      },
      {
        "id": "basketball",
        "emoji": "🏀",
        "label": {
          "uk": "Баскетбол",
          "en": "Basketball",
          "pl": "Koszykówka"
        }
      },
      {
        "id": "imax",
        "emoji": "🎞️",
        "label": {
          "uk": "Кіно IMAX",
          "en": "IMAX cinema",
          "pl": "Kino IMAX"
        }
      }
    ],
    "slots": [
      {
        "id": "slot_basketball",
        "emoji": "🏀",
        "label": {
          "uk": "Джеймс Нейсміт, канадець",
          "en": "James Naismith, a Canadian",
          "pl": "James Naismith, Kanadyjczyk"
        }
      },
      {
        "id": "slot_wheelchair",
        "emoji": "🦽",
        "label": {
          "uk": "Джордж Кляйн",
          "en": "George Klein",
          "pl": "George Klein"
        }
      },
      {
        "id": "slot_imax",
        "emoji": "🎞️",
        "label": {
          "uk": "кінематографісти Канади",
          "en": "Canadian film-makers",
          "pl": "kanadyjscy filmowcy"
        }
      }
    ],
    "pairs": {
      "wheelchair": "slot_wheelchair",
      "basketball": "slot_basketball",
      "imax": "slot_imax"
    },
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Згадай, хто придумав кожну річ і в якому місті.",
          "en": "Think who thought up each thing and in which city.",
          "pl": "Pomyśl, kto wymyślił każdą rzecz i w jakim mieście."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Цей візок їде сам, коли людина натискає ручку.",
          "en": "This chair moves by itself when a person pushes a control.",
          "pl": "Ten wózek jedzie sam, gdy człowiek przesunie drążek."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:wheelchair,slot_wheelchair",
        "text": {
          "uk": "Перша пара світиться: Електричний візок для людей з інвалідністю — Джордж Кляйн.",
          "en": "The first pair is glowing: The electric wheelchair — George Klein.",
          "pl": "Pierwsza para świeci: Elektryczny wózek inwalidzki — George Klein."
        }
      }
    ]
  },
  {
    "id": "T0129",
    "key": "home_inv:ca:chrono_peanut_butter_snowblower_wheelchair",
    "only": [
      "ca"
    ],
    "level": 5,
    "category": "home_everyday",
    "mechanic": "UI_CHRONO_SEQUENCE",
    "prompt": {
      "uk": "Розстав винаходи Канади на часовій лінії: від найдавнішого до найновішого",
      "en": "Place the inventions of Canada on the timeline from the earliest to the latest",
      "pl": "Ułóż wynalazki Kanady na osi czasu: od najdawniejszego do najnowszego"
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
        "id": "peanut_butter",
        "emoji": "🥜",
        "label": {
          "uk": "Арахісова паста",
          "en": "Peanut paste",
          "pl": "Pasta orzechowa"
        }
      },
      {
        "id": "snowblower",
        "emoji": "🌨️",
        "label": {
          "uk": "Снігоприбиральна машина",
          "en": "The snowblower",
          "pl": "Odśnieżarka"
        }
      },
      {
        "id": "wheelchair",
        "emoji": "🦽",
        "label": {
          "uk": "Електричний візок для людей з інвалідністю",
          "en": "The electric wheelchair",
          "pl": "Elektryczny wózek inwalidzki"
        }
      }
    ],
    "initial": [
      "peanut_butter",
      "wheelchair",
      "snowblower"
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
          "uk": "Роки винаходу: Арахісова паста — 1884, Електричний візок для людей з інвалідністю — бл. 1953, Снігоприбиральна машина — бл. 1925.",
          "en": "Years of invention: Peanut paste — 1884, The electric wheelchair — c. 1953, The snowblower — c. 1925.",
          "pl": "Lata wynalezienia: Pasta orzechowa — 1884, Elektryczny wózek inwalidzki — ok. 1953, Odśnieżarka — ok. 1925."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:slot_1,peanut_butter",
        "text": {
          "uk": "Перша картка на осі — Арахісова паста.",
          "en": "The first card on the timeline is Peanut paste.",
          "pl": "Pierwsza karta na osi to Pasta orzechowa."
        }
      }
    ]
  },
  {
    "id": "T0130",
    "key": "home_inv:ca:sort_wheelchair",
    "only": [
      "ca"
    ],
    "level": 5,
    "category": "home_aviation_space",
    "mechanic": "UI_SORTER_BINS",
    "prompt": {
      "uk": "У яку скриньку покласти картку «Електричний візок для людей з інвалідністю»?",
      "en": "Which box does the card “The electric wheelchair” go in?",
      "pl": "Do którego pudełka włożyć kartę „Elektryczny wózek inwalidzki”?"
    },
    "item": {
      "id": "wheelchair",
      "emoji": "🦽",
      "label": {
        "uk": "Електричний візок для людей з інвалідністю",
        "en": "The electric wheelchair",
        "pl": "Elektryczny wózek inwalidzki"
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
          "uk": "Наука й медицина",
          "en": "Science and medicine",
          "pl": "Nauka i medycyna"
        }
      },
      {
        "id": "home",
        "emoji": "🏠",
        "label": {
          "uk": "Дім, побут і дозвілля",
          "en": "Home, everyday life and fun",
          "pl": "Dom, życie codzienne i rozrywka"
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
          "uk": "Цей візок їде сам, коли людина натискає ручку.",
          "en": "This chair moves by itself when a person pushes a control.",
          "pl": "Ten wózek jedzie sam, gdy człowiek przesunie drążek."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Канадський інженер Кляйн створив його для людей, яким важко ходити.",
          "en": "The Canadian engineer Klein made it for people who find walking hard.",
          "pl": "Kanadyjski inżynier Klein stworzył go dla ludzi, którym trudno chodzić."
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

## Рівень 6 — 🇨🇦 Настільна гра Trivial Pursuit
```json
[
  {
    "id": "T0131",
    "key": "home_inv:ca:mystery_trivial_pursuit",
    "only": [
      "ca"
    ],
    "level": 6,
    "category": "home_everyday",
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
        "emoji": "🎲",
        "label": {
          "uk": "Кубик",
          "en": "A dice",
          "pl": "Kostka do gry"
        }
      },
      {
        "id": "clue_2",
        "emoji": "🥧",
        "label": {
          "uk": "Фішка-«пиріг» із шматочками",
          "en": "A pie-shaped token with wedges",
          "pl": "Pionek w kształcie ciasta z kawałkami"
        }
      },
      {
        "id": "clue_3",
        "emoji": "❓",
        "label": {
          "uk": "Картки із запитаннями",
          "en": "Question cards",
          "pl": "Karty z pytaniami"
        }
      }
    ],
    "options": [
      {
        "id": "robertson_screw",
        "emoji": "🔩",
        "label": {
          "uk": "Гвинт Робертсона",
          "en": "The Robertson screw",
          "pl": "Wkręt Robertsona"
        }
      },
      {
        "id": "java",
        "emoji": "☕",
        "label": {
          "uk": "Мова програмування Java",
          "en": "The Java programming language",
          "pl": "Język programowania Java"
        }
      },
      {
        "id": "trivial_pursuit",
        "emoji": "🎲",
        "label": {
          "uk": "Настільна гра Trivial Pursuit",
          "en": "The board game Trivial Pursuit",
          "pl": "Gra planszowa Trivial Pursuit"
        }
      },
      {
        "id": "wheelchair",
        "emoji": "🦽",
        "label": {
          "uk": "Електричний візок для людей з інвалідністю",
          "en": "The electric wheelchair",
          "pl": "Elektryczny wózek inwalidzki"
        }
      },
      {
        "id": "imax",
        "emoji": "🎞️",
        "label": {
          "uk": "Кіно IMAX",
          "en": "IMAX cinema",
          "pl": "Kino IMAX"
        }
      },
      {
        "id": "hawaiian_pizza",
        "emoji": "🍍",
        "label": {
          "uk": "Гавайська піца",
          "en": "Hawaiian pizza",
          "pl": "Pizza hawajska"
        }
      },
      {
        "id": "snowmobile",
        "emoji": "🛷",
        "label": {
          "uk": "Снігохід",
          "en": "The snowmobile",
          "pl": "Skuter śnieżny"
        }
      },
      {
        "id": "canadarm",
        "emoji": "🦾",
        "label": {
          "uk": "Космічна рука «Канадарм»",
          "en": "The Canadarm",
          "pl": "Ramię Canadarm"
        }
      },
      {
        "id": "snowblower",
        "emoji": "🌨️",
        "label": {
          "uk": "Снігоприбиральна машина",
          "en": "The snowblower",
          "pl": "Odśnieżarka"
        }
      }
    ],
    "correctId": "trivial_pursuit",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": "pulse:clue_1",
        "text": {
          "uk": "У цій грі відповідають на запитання й збирають кольорові шматочки.",
          "en": "In this game you answer questions and collect coloured wedges.",
          "pl": "W tej grze odpowiada się na pytania i zbiera kolorowe kawałki."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": "pulse:clue_2,clue_3",
        "text": {
          "uk": "Її придумали в Монреалі в 1979 році.",
          "en": "It was made up in Montreal in 1979.",
          "pl": "Wymyślono ją w Montrealu w 1979 roku."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Настільна гра Trivial Pursuit.",
          "en": "Four cards are left — The board game Trivial Pursuit is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Gra planszowa Trivial Pursuit."
        }
      }
    ]
  },
  {
    "id": "T0132",
    "key": "home_inv:ca:who_trivial_pursuit",
    "only": [
      "ca"
    ],
    "level": 6,
    "category": "home_everyday",
    "mechanic": "UI_GRID_CHOICE",
    "prompt": {
      "uk": "Який винахід пов’язаний із цим: двоє журналістів із Монреаля?",
      "en": "Which invention goes with this: two journalists from Montreal?",
      "pl": "Który wynalazek wiąże się z tym: dwóch dziennikarzy z Montrealu?"
    },
    "options": [
      {
        "id": "basketball",
        "emoji": "🏀",
        "label": {
          "uk": "Баскетбол",
          "en": "Basketball",
          "pl": "Koszykówka"
        }
      },
      {
        "id": "wheelchair",
        "emoji": "🦽",
        "label": {
          "uk": "Електричний візок для людей з інвалідністю",
          "en": "The electric wheelchair",
          "pl": "Elektryczny wózek inwalidzki"
        }
      },
      {
        "id": "time_zones",
        "emoji": "🕐",
        "label": {
          "uk": "Годинні пояси",
          "en": "Time zones",
          "pl": "Strefy czasowe"
        }
      },
      {
        "id": "hawaiian_pizza",
        "emoji": "🍍",
        "label": {
          "uk": "Гавайська піца",
          "en": "Hawaiian pizza",
          "pl": "Pizza hawajska"
        }
      },
      {
        "id": "paint_roller",
        "emoji": "🖌️",
        "label": {
          "uk": "Валик для фарбування",
          "en": "The paint roller",
          "pl": "Wałek malarski"
        }
      },
      {
        "id": "robertson_screw",
        "emoji": "🔩",
        "label": {
          "uk": "Гвинт Робертсона",
          "en": "The Robertson screw",
          "pl": "Wkręt Robertsona"
        }
      },
      {
        "id": "canadarm",
        "emoji": "🦾",
        "label": {
          "uk": "Космічна рука «Канадарм»",
          "en": "The Canadarm",
          "pl": "Ramię Canadarm"
        }
      },
      {
        "id": "java",
        "emoji": "☕",
        "label": {
          "uk": "Мова програмування Java",
          "en": "The Java programming language",
          "pl": "Język programowania Java"
        }
      },
      {
        "id": "trivial_pursuit",
        "emoji": "🎲",
        "label": {
          "uk": "Настільна гра Trivial Pursuit",
          "en": "The board game Trivial Pursuit",
          "pl": "Gra planszowa Trivial Pursuit"
        }
      }
    ],
    "correctId": "trivial_pursuit",
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "У цій грі відповідають на запитання й збирають кольорові шматочки.",
          "en": "In this game you answer questions and collect coloured wedges.",
          "pl": "W tej grze odpowiada się na pytania i zbiera kolorowe kawałki."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Її придумали в Монреалі в 1979 році.",
          "en": "It was made up in Montreal in 1979.",
          "pl": "Wymyślono ją w Montrealu w 1979 roku."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "narrow:4",
        "text": {
          "uk": "Залишилося чотири картки — серед них Настільна гра Trivial Pursuit.",
          "en": "Four cards are left — The board game Trivial Pursuit is among them.",
          "pl": "Zostały cztery karty — jest wśród nich Gra planszowa Trivial Pursuit."
        }
      }
    ]
  },
  {
    "id": "T0133",
    "key": "home_inv:ca:match_paint_roller_peanut_butter_trivial_pursuit",
    "only": [
      "ca"
    ],
    "level": 6,
    "category": "home_everyday",
    "mechanic": "UI_DRAG_MATCH",
    "prompt": {
      "uk": "З’єднай кожен винахід із тим, хто чи де його придумав",
      "en": "Match each invention with who or where it was thought up",
      "pl": "Połącz każdy wynalazek z tym, kto lub gdzie go wymyślił"
    },
    "items": [
      {
        "id": "trivial_pursuit",
        "emoji": "🎲",
        "label": {
          "uk": "Настільна гра Trivial Pursuit",
          "en": "The board game Trivial Pursuit",
          "pl": "Gra planszowa Trivial Pursuit"
        }
      },
      {
        "id": "peanut_butter",
        "emoji": "🥜",
        "label": {
          "uk": "Арахісова паста",
          "en": "Peanut paste",
          "pl": "Pasta orzechowa"
        }
      },
      {
        "id": "paint_roller",
        "emoji": "🖌️",
        "label": {
          "uk": "Валик для фарбування",
          "en": "The paint roller",
          "pl": "Wałek malarski"
        }
      }
    ],
    "slots": [
      {
        "id": "slot_trivial_pursuit",
        "emoji": "🎲",
        "label": {
          "uk": "двоє журналістів із Монреаля",
          "en": "two journalists from Montreal",
          "pl": "dwóch dziennikarzy z Montrealu"
        }
      },
      {
        "id": "slot_peanut_butter",
        "emoji": "🥜",
        "label": {
          "uk": "Марселлус Едсон, Монреаль",
          "en": "Marcellus Edson, Montreal",
          "pl": "Marcellus Edson, Montreal"
        }
      },
      {
        "id": "slot_paint_roller",
        "emoji": "🖌️",
        "label": {
          "uk": "Норман Брікі, Торонто",
          "en": "Norman Breakey, Toronto",
          "pl": "Norman Breakey, Toronto"
        }
      }
    ],
    "pairs": {
      "trivial_pursuit": "slot_trivial_pursuit",
      "peanut_butter": "slot_peanut_butter",
      "paint_roller": "slot_paint_roller"
    },
    "hints": [
      {
        "n": 1,
        "kind": "clue",
        "board": null,
        "text": {
          "uk": "Згадай, хто придумав кожну річ і в якому місті.",
          "en": "Think who thought up each thing and in which city.",
          "pl": "Pomyśl, kto wymyślił każdą rzecz i w jakim mieście."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "У цій грі відповідають на запитання й збирають кольорові шматочки.",
          "en": "In this game you answer questions and collect coloured wedges.",
          "pl": "W tej grze odpowiada się na pytania i zbiera kolorowe kawałki."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:trivial_pursuit,slot_trivial_pursuit",
        "text": {
          "uk": "Перша пара світиться: Настільна гра Trivial Pursuit — двоє журналістів із Монреаля.",
          "en": "The first pair is glowing: The board game Trivial Pursuit — two journalists from Montreal.",
          "pl": "Pierwsza para świeci: Gra planszowa Trivial Pursuit — dwóch dziennikarzy z Montrealu."
        }
      }
    ]
  },
  {
    "id": "T0134",
    "key": "home_inv:ca:chrono_radio_voice_wheelchair_trivial_pursuit",
    "only": [
      "ca"
    ],
    "level": 6,
    "category": "home_everyday",
    "mechanic": "UI_CHRONO_SEQUENCE",
    "prompt": {
      "uk": "Розстав винаходи Канади на часовій лінії: від найдавнішого до найновішого",
      "en": "Place the inventions of Canada on the timeline from the earliest to the latest",
      "pl": "Ułóż wynalazki Kanady na osi czasu: od najdawniejszego do najnowszego"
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
        "id": "radio_voice",
        "emoji": "📻",
        "label": {
          "uk": "Радіопередача голосу й музики",
          "en": "Broadcasting voice and music by radio",
          "pl": "Audycja radiowa z głosem i muzyką"
        }
      },
      {
        "id": "wheelchair",
        "emoji": "🦽",
        "label": {
          "uk": "Електричний візок для людей з інвалідністю",
          "en": "The electric wheelchair",
          "pl": "Elektryczny wózek inwalidzki"
        }
      },
      {
        "id": "trivial_pursuit",
        "emoji": "🎲",
        "label": {
          "uk": "Настільна гра Trivial Pursuit",
          "en": "The board game Trivial Pursuit",
          "pl": "Gra planszowa Trivial Pursuit"
        }
      }
    ],
    "initial": [
      "wheelchair",
      "trivial_pursuit",
      "radio_voice"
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
          "uk": "Роки винаходу: Електричний візок для людей з інвалідністю — бл. 1953, Настільна гра Trivial Pursuit — 1979, Радіопередача голосу й музики — 1906.",
          "en": "Years of invention: The electric wheelchair — c. 1953, The board game Trivial Pursuit — 1979, Broadcasting voice and music by radio — 1906.",
          "pl": "Lata wynalezienia: Elektryczny wózek inwalidzki — ok. 1953, Gra planszowa Trivial Pursuit — 1979, Audycja radiowa z głosem i muzyką — 1906."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": "pulse:slot_1,radio_voice",
        "text": {
          "uk": "Перша картка на осі — Радіопередача голосу й музики.",
          "en": "The first card on the timeline is Broadcasting voice and music by radio.",
          "pl": "Pierwsza karta na osi to Audycja radiowa z głosem i muzyką."
        }
      }
    ]
  },
  {
    "id": "T0135",
    "key": "home_inv:ca:sort_trivial_pursuit",
    "only": [
      "ca"
    ],
    "level": 6,
    "category": "home_everyday",
    "mechanic": "UI_SORTER_BINS",
    "prompt": {
      "uk": "У яку скриньку покласти картку «Настільна гра Trivial Pursuit»?",
      "en": "Which box does the card “The board game Trivial Pursuit” go in?",
      "pl": "Do którego pudełka włożyć kartę „Gra planszowa Trivial Pursuit”?"
    },
    "item": {
      "id": "trivial_pursuit",
      "emoji": "🎲",
      "label": {
        "uk": "Настільна гра Trivial Pursuit",
        "en": "The board game Trivial Pursuit",
        "pl": "Gra planszowa Trivial Pursuit"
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
          "uk": "Наука й медицина",
          "en": "Science and medicine",
          "pl": "Nauka i medycyna"
        }
      },
      {
        "id": "home",
        "emoji": "🏠",
        "label": {
          "uk": "Дім, побут і дозвілля",
          "en": "Home, everyday life and fun",
          "pl": "Dom, życie codzienne i rozrywka"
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
          "uk": "У цій грі відповідають на запитання й збирають кольорові шматочки.",
          "en": "In this game you answer questions and collect coloured wedges.",
          "pl": "W tej grze odpowiada się na pytania i zbiera kolorowe kawałki."
        }
      },
      {
        "n": 2,
        "kind": "strategy",
        "board": null,
        "text": {
          "uk": "Її придумали в Монреалі в 1979 році.",
          "en": "It was made up in Montreal in 1979.",
          "pl": "Wymyślono ją w Montrealu w 1979 roku."
        }
      },
      {
        "n": 3,
        "kind": "almost",
        "board": null,
        "text": {
          "uk": "Цей винахід — у скриньці «Дім, побут і дозвілля».",
          "en": "This invention goes in the box “Home, everyday life and fun”.",
          "pl": "Ten wynalazek trafia do pudełka „Dom, życie codzienne i rozrywka”."
        }
      }
    ]
  }
]
```

