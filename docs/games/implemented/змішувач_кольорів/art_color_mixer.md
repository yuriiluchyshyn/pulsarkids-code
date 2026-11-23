<!-- game-task-pack v1 -->

# 🎨 Змішувач Кольорів

- місце: rewrite (повністю замінити вміст і дошку наявної гри `art:mixer`; `id`, `gameId` і `publishDate` лишаються)
- галактика: art
- гра: mixer
- gameId: art_color_mixer, вік: 4–10, зірочки: 1–3
- progression: path, рівнів (steps): 50, tasksPerLevel: 10 (5 нових + 5 повторення), вікно повторення: 5 — по одному з кожного рівня (`ПРАВИЛА_ІГОР.md`, правило 1)
- механіка: UI_COLOR_MIX — переписана дошка (див. «Механіка»), hasText: true
- мови: uk, en, pl (основна — uk)
- зображення: ні (зразок і чаша малюються кодом; на завершенні — емодзі предмета з `target.emoji`)
- підказки: драбина з 3 — візуальні + коротка фраза: 1 `compare` (зразок поруч із сумішшю) → 2 `pulse:<тюбики>` (блимають потрібні тюбики й блиск) → 3 `ghost:answer` (напівпрозорі краплі рецепта над тюбиками)
- факти: так, по 1 на завдання

**Що робить дитина.** Бачить зразок кольору й назву, капає фарби в чашу, і чаша **одразу** показує
суміш — навіть коли дитина пішла не тим шляхом. Будь-яку краплю можна забрати. Завдання
завершується й дитину вітають **лише** тоді, коли в чаші вийшов саме цей колір (і з тим самим блиском).

**Картка гри** (`config` / `cards`):

| | uk | en | pl |
| --- | --- | --- | --- |
| label | Змішувач Кольорів | Color Mixer | Mieszalnik Kolorów |
| blurb | Капай фарби в чашу і змішуй 300 кольорів — від зеленого до кіноварі, з блиском і без | Drip paints into a bowl and mix 300 colors — from green to vermilion, with glitter or without | Kapnij farby do miski i zmieszaj 300 kolorów — od zielonego po cynober, z brokatem i bez |
| intro | Подивись на зразок і капни фарби в чашу. Чаша одразу покаже, що вийшло: світліше, темніше чи вже саме те! | Look at the sample and drip paints into the bowl. It shows at once what you made: lighter, darker or just right! | Spójrz na wzór i kapnij farby do miski. Od razu zobaczysz, co wyszło: jaśniej, ciemniej czy w sam raz! |

## Математика

U₀ = 50 × 5 = 250, запас 20 % → U = 300; є: 300 (264 кольори + 36 блискучих варіантів знайомих кольорів); підказок: 900; фактів: 300; мов: 3

Зі списку в 300 назв синоніми й майже однакові відтінки злито в один колір (назва-синонім живе
в каталозі; сам список злиття — нижче), русизми прибрано. Кожен колір — одне завдання; 36 завдань —
знайомий колір із блиском («рожевий з перламутровим блиском»), щоб блиск був не лише в металевих
кольорах. Повний перелік із рецептами — `кольори_за_складністю.md` у цій самій папці.

Злито: Помаранчевий ← Оранж, Жовто-гарячий; Бордовий ← Бургунді, Винний, Сангрія; Фуксія ← Маджента; Карміновий ← Кошеніль; Багряний ← Криваво-червоний; Алізариновий ← Мареновий; Рожево-персиковий ← Тілесний; Вохра ← Вохристий; Гірчичний ← Мустард; Кукурудзяний ← Маїсовий; Лляний ← Лляно-білий; Мідно-коричневий ← Бурбон; Слонова кістка ← Антично-білий; Бісквітний ← Мигдалевий; М’ятний ← М’ятно-зелений; Фісташковий ← Фісташково-зелений; Трав’яний ← Трав’янисто-зелений; Оливковий ← Маслиновий; Зелений чай ← Чайний; Лісовий ← Зелений ліс; Моховий ← Зелень моху; Капустяний ← Савойський; Волошковий ← Васильковий; Лазуровий ← Азур; Джинсовий ← Денім; Барвінковий ← Перванш; Крижаний ← Льодистий; Опівнічно-синій ← Нічна синява, Нічний; Сталевий синій ← Захисний синій; Білий ← Сніжно-білий; Чорний ← Ебонітовий; Попелястий ← Попелясто-сірий; Перлинний ← Жемчужний; Молочний ← Галалітовий, Порцеляновий, Брудно-білий; Крейдяний ← Алебастровий; Папірусний ← Пергаментний. Прибрано як незрозуміле: «Ніфритово-синій» (описка, такого кольору немає).

## Механіка — UI_COLOR_MIX (переписати повністю)

Нинішній `ColorMixLayout` (чаша зі смужками, сама виливається й трусить на хибному рецепті,
рецепт — набір без кількостей) **замінюється**. Тип `ColorMixPayload`, `isRecipe`, а також
`PAINTS` / `MIXES` / `STEPS` / `MIX_STAGES` / `mixKind` у `games/art/content/data.ts` для змішувача
йдуть геть. `COLORS` і `LEARN_STEPS` лишаються: ними живе «Вивчаємо кольори» (`art:colors`), яку
не чіпаємо. У картці гри `mechanics` — `Mechanics.ColorMix` (зараз помилково `DragMatch`),
`steps: 50`, `tasksPerLevel: 10`, `difficulty: [1, 3]`.

### Екран (зверху вниз, телефон без прокрутки)

1. **Завдання** з 🔊 («Зроби кораловий колір.»).
2. **Сцена**: ліворуч **зразок** — коло цільового кольору `target.hex` (з ефектом блиску, якщо `target.glitter`),
   під ним назва кольору; праворуч **чаша** з поточною сумішшю. Між ними — місце для стрілки підказки `compare`.
3. **Тюбики** — 5–8 (`tubes`), кожен: кругла пляма кольору + назва фарби (`tubeName` у мові екрана);
   ≥ 56 px, у два ряди, якщо їх більше шести.
4. **Полиця блисків** (`glitters`, 0–5) — лише в завданнях, де колір із блиском (`target.glitter`); на полиці — усі відкриті блиски.
5. **Ряд крапель** під сценою: кожна налита крапля — крапелька кольору свого тюбика, у порядку, як падали,
   далі контури вільного місця (`maxDrops` = 12). Над кожним тюбиком — стільки маленьких крапельок, скільки
   його в чаші. Кнопок «забрати» / «вилити» немає: тап на чашу забирає останню краплю, тап на краплю в ряду —
   саме її; якщо затримати палець на ряду, краплі збільшуються, ковзанням уліво-вправо вибирається одна,
   і коли палець відпущено — її забрано.

### Дії і миттєвий колір

- Тап на тюбик = **одна крапля**: крапля падає в чашу, і чаша **одразу** (плавний перехід ≤ 250 мс)
  набуває кольору суміші всіх крапель. Ніяких смуг: завжди суміш.
- Суміш рахується моделлю пігментів Кубелки–Мунка — бібліотека **spectral.js 3.0.0** (MIT,
  `npm i spectral.js@3.0.0`): `spectral.mix([color(tube), drops], …).toString()`. Саме нею
  пораховано `target.hex` у цьому паку (той самий рецепт дає рівно той самий колір). Звичайне
  середнє RGB не годиться: жовта + синя дало б сіру, а не зелену.
- Одна крапля одного тюбика — колір самого тюбика.
- Тап на блиск — додає його в чашу (ефект поверх кольору, колір не змінює); інший блиск заміняє
  попередній; тап на той самий — прибирає. У чаші не більше одного блиску.
- Чаша повна (`maxDrops`) — тюбики трохи бліднуть, обідок чаші світиться (тап забирає краплю). Нічого не скидається саме.

### Коли завдання розв’язане

Після кожної дії гра перевіряє: **(а)** пропорції крапель у чаші дорівнюють `recipe` з точністю
до множника (2 : 6 — те саме, що 1 : 3), **або (б)** відстань OKLab між сумішшю і `target.hex` ≤ 0.012
(дитина знайшла інший шлях до того самого кольору) — **і** блиск у чаші той, що `glitter` (або обидва `null`).
Тоді чаша булькає, колір перетікає на зразок, емодзі предмета (`target.emoji`) «фарбується», з’являється
назва кольору, звук успіху, `callbacks.onSuccess()`, потім факт. Найменша відстань між двома
кольорами гри без блиску — 0.024, тож поріг 0.012 не сплутає сусідів.

**Нуль агресії:** ні трусіння, ні автоматичного виливання, ні звуку помилки. Для драбини підказок
гра тихо рахує «помилки» (`callbacks.onMistake()`): (1) капнули фарбу, якої немає в `recipe` — раз на
кожен такий тюбик; (2) крапель стало на 2 більше за суму `recipe`, а кольору немає — і далі раз на кожні
+3 краплі. Забрана крапля — не помилка. Поріг першої
сходинки — звичайний (дві помилки, на повторі — одна).

### Підказки на дошці (`hints[].board`)

| `board` | Що показує дошка |
| --- | --- |
| `compare` | Чаша ділиться навпіл: ліва половина — суміш зараз, права — зразок. Між зразком і чашею — піктограма напряму, порахована наживо з OKLab: ☀️ «світліше», 🌙 «темніше», 🔥 «тепліше», ❄️ «холодніше», 🌈 «яскравіше», 🌫️ «спокійніше». Назву тюбика не показує. Лишається до кінця завдання. |
| `pulse:<tube>,<tube>[,glitter:<id>]` | Потрібні тюбики (і блиск) м’яко блимають (`::after`-кільце, `transform`/`opacity`), решта бліднуть до 50 %. |
| `ghost:answer` | Над кожним потрібним тюбиком напівпрозорі краплі за рецептом (●●● над білою, ● над червоною), над блиском — ✨. Зайві краплі в ряду під чашею (фарба не з рецепта або понад рецепт) блимають, обідок чаші світиться. Капає дитина сама. |

### Тюбики

Готові тюбики (зелена, помаранчева, фіолетова, коричнева) — **рівно** той колір, який дитина вже
змішала сама на ранніх рівнях; так готова фарба — не новий колір, а скорочення. Одним тюбиком
розв’язується лише колір, що має назву самого тюбика (червоний, жовтий, синій, білий, чорний,
пурпуровий, ціановий).

| id | hex | uk (наз. / род.) | en | pl (mian. / dop.) | з рівня | що це |
| --- | --- | --- | --- | --- | --- | --- |
| `red` | #E8175D | червона / червоної | red | czerwona / czerwonej | 1 | основна |
| `yellow` | #FFD800 | жовта / жовтої | yellow | żółta / żółtej | 1 | основна |
| `blue` | #1F3FBF | синя / синьої | blue | niebieska / niebieskiej | 1 | основна |
| `white` | #FFFFFF | біла / білої | white | biała / białej | 1 | основна |
| `black` | #1C1C1C | чорна / чорної | black | czarna / czarnej | 1 | основна |
| `green` | #659E3F | зелена / зеленої | green | zielona / zielonej | 5 | готова: жовта ×1 + синя ×1 |
| `orange` | #FF822F | помаранчева / помаранчевої | orange | pomarańczowa / pomarańczowej | 5 | готова: жовта ×2 + червона ×1 |
| `violet` | #9558A9 | фіолетова / фіолетової | purple | fioletowa / fioletowej | 6 | готова: червона ×1 + синя ×1 + біла ×1 |
| `brown` | #784B38 | коричнева / коричневої | brown | brązowa / brązowej | 11 | готова: чорна ×2 + червона ×1 + жовта ×1 |
| `magenta` | #D1137A | пурпурова / пурпурової | magenta | purpurowa / purpurowej | 5 | основна |
| `cyan` | #0098D4 | ціанова / ціанової | cyan | cyjanowa / cyjanowej | 7 | основна |

Що на столі: ступінь 1 — п’ять основних (червона, жовта, синя, біла, чорна); далі до них додаються тюбики
рецепта і вже відкриті готові тюбики, найближчі за кольором до зразка. Стіл росте (не більше ніж): 6 тюбиків (з 5-го), 7 тюбиків (з 9-го), 8 тюбиків (з 37-го). Список
тюбиків кожного завдання вже в `payload.tubes`.

### Блиски

| id | uk (наз. / оруд.) | en | pl (mian. / narz.) | як виглядає | з рівня |
| --- | --- | --- | --- | --- | --- |
| `gold` | золотий / золотим | gold | złoty / złotym | теплі золоті іскри | 21 |
| `silver` | срібний / срібним | silver | srebrny / srebrnym | холодні срібні іскри | 18 |
| `pearl` | перламутровий / перламутровим | pearl | perłowy / perłowym | м'який перламутровий перелив | 23 |
| `crystal` | кришталевий / кришталевим | crystal | kryształowy / kryształowym | гострі білі зірочки-відблиски | 22 |
| `rainbow` | райдужний / райдужним | rainbow | tęczowy / tęczowym | райдужний перелив | 22 |

### Вступи (`introFor(step)`)

Рівень, де починається ступінь, називає його; новий тюбик і новий блиск — на рівні, де вони вперше потрібні.

| Рівень | uk | en | pl |
| --- | --- | --- | --- |
| 1 | Капай фарби в чашу — вона одразу покаже, що вийшло. Інколи однієї фарби треба більше крапель, ніж іншої! | Drip paints into the bowl — it shows the mix at once. Sometimes one paint needs more drops than another! | Kapnij farby do miski — od razu pokaże, co wyszło. Czasem jednej farby trzeba więcej kropli niż drugiej! |
| 5 | Тепер кольори з трьох крапель. На столі нові фарби: зелена (це жовта із синьою), помаранчева (це червона з жовтою) і яскрава пурпурова. | Now colors take three drops. New paints on the table: green (yellow with blue), orange (red with yellow) and bright magenta. | Teraz kolory potrzebują trzech kropli. Na stole nowe farby: zielona (żółta z niebieską), pomarańczowa (czerwona z żółtą) i jaskrawa purpurowa. |
| 6 | На столі нова фарба — фіолетова. Це той самий колір, що виходить із червоної, синьої і білої. | A new paint on the table: purple. It is the same color you get from red, blue and white. | Na stole nowa farba — fioletowa. To ten sam kolor, który wychodzi z czerwonej, niebieskiej i białej. |
| 7 | На столі нова фарба — ціанова, ясна, як вода в басейні. | A new paint on the table: cyan, clear like water in a pool. | Na stole nowa farba — cyjanowa, jasna jak woda w basenie. |
| 9 | Тюбиків на столі стало більше — дивись уважно, які потрібні. | There are more tubes on the table now — look carefully which ones you need. | Na stole jest więcej tubek — przyjrzyj się, których potrzebujesz. |
| 10 | Тепер по чотири краплі. Біла фарба робить колір світлішим, а чорна — темнішим. | Now four drops each. White paint makes a color lighter, and black makes it darker. | Teraz po cztery krople. Biała farba rozjaśnia kolor, a czarna go przyciemnia. |
| 11 | На столі нова фарба — коричнева. Це той самий колір, що виходить із червоної, жовтої і чорної. | A new paint on the table: brown. It is the same color you get from red, yellow and black. | Na stole nowa farba — brązowa. To ten sam kolor, który wychodzi z czerwonej, żółtej i czarnej. |
| 18 | Найчарівніші кольори: п’ять крапель і більше, а ще блиски! Новинка — срібний блиск! Він не змінює колір, а додає холодні іскорки. | The most magical colors: five drops or more, and glitter too! New: silver glitter! It does not change the color, it adds cool sparkles. | Najbardziej magiczne kolory: pięć kropli i więcej, a do tego brokat! Nowość — srebrny brokat! Nie zmienia koloru, tylko dodaje chłodne iskierki. |
| 21 | Новинка — золотий блиск: теплі золоті іскорки поверх фарби. | New: gold glitter — warm golden sparkles on top of the paint. | Nowość — złoty brokat: ciepłe złote iskierki na farbie. |
| 22 | Новинка — райдужний блиск: фарба переливається всіма кольорами. Новинка — кришталевий блиск: гострі білі зірочки, як на льоду. | New: rainbow glitter — the paint shimmers in every color. New: crystal glitter — sharp white twinkles, like on ice. | Nowość — tęczowy brokat: farba mieni się wszystkimi kolorami. Nowość — kryształowy brokat: ostre białe gwiazdki jak na lodzie. |
| 23 | Новинка — перламутровий блиск: м’який перелив, як усередині мушлі. | New: pearl glitter — a soft sheen, like inside a shell. | Nowość — perłowy brokat: miękki połysk jak we wnętrzu muszli. |
| 37 | Тюбиків на столі стало більше — дивись уважно, які потрібні. | There are more tubes on the table now — look carefully which ones you need. | Na stole jest więcej tubek — przyjrzyj się, których potrzebujesz. |

### Формат завдання

```json
{
  "payload": {
    "target": {
      "color": "coral",
      "name": {
        "uk": "Кораловий",
        "en": "coral",
        "pl": "koralowy"
      },
      "hex": "#FF7350",
      "glitter": null,
      "emoji": "🪸"
    },
    "tubes": [
      "red",
      "yellow",
      "blue",
      "white",
      "black",
      "orange"
    ],
    "glitters": [
      "gold",
      "silver"
    ],
    "recipe": {
      "red": 1,
      "yellow": 1,
      "white": 1
    },
    "glitter": null,
    "maxDrops": 12
  }
}
```

`recipe` — найменші цілі краплі (будь-яке кратне теж правильне). Тексти тюбиків і блисків — один раз
у словнику гри (таблиці вище), у завданні — лише їхні `id`.

### Що перевірити тестом

- для кожного завдання `spectral.mix(recipe)` дає рівно `target.hex`;
- кожен тюбик `recipe` є в `tubes`, `glitter` — у `glitters`, сума крапель ≤ `maxDrops`;
- кратний рецепт (×2) приймається, рецепт без однієї краплі — ні; чужий блиск — ні;
- жодні два кольори гри без блиску не ближчі за поріг прийняття ×2.

### Факти, що різняться мовами (`own`)

T0007 (Помаранчевий), T0010 (Рожевий), T0023 (Вишневий), T0038 (Бордовий), T0047 (Сливовий), T0048 (Абрикосовий), T0092 (Волошковий), T0100 (Ліловий), T0163 (Бурштиновий), T0220 (Барвінковий), T0288 (Базальтовий), T0289 (Дика орхідея) — текст у кожній мові свій (додати в `TODO.md` §3 для перевірки носієм).

## План рівнів

Складність — за ТЗ «Оновлення існуючих ігор» (27.10.2026, розділ 2.7): чотири ступені за кількістю
інгредієнтів (крапель) і блисками. Усередині ступеня — від відомих назв до рідкісних і від меншого столу до більшого.

| Ступінь | Рівні | Завдань | Що в ньому |
| --- | --- | --- | --- |
| 1 | 1–4 | 27 | лише основні фарби (червона, жовта, синя, біла, чорна), не більше двох, до 3 крапель: зелений, помаранчевий, рожевий… |
| 2 | 5–9 | 29 | три краплі: три різні фарби або готовий тюбик (зелена, помаранчева) |
| 3 | 10–17 | 45 | чотири краплі: пропорції й тон — біла світлить, чорна темнить (коричневий, сірий, пастельні) |
| 4 | 18–50 | 199 | п’ять крапель і більше та блиски (срібний, золотий, райдужний, кришталевий, перламутровий) |

Готовий тюбик з’являється лише після того, як дитина сама змішала його колір. Після 50-го рівня — нескінченний режим
(ТЗ 1.2): завдання з усіх рівнів у випадковому порядку.

| Рівень | Нових | Тюбиків на столі | Що відкриває |
| --- | --- | --- | --- |
| 1 | 10 | 5 | **ступінь 1 — дві основні фарби:** синій, білий, жовтий, чорний, червоний, зелений, помаранчевий, блакитний, сірий, лимонний — *нові тюбики: червона, жовта, синя, біла, чорна* |
| 2 | 6 | 5 | світло-сірий, томатний, салатовий, банановий, вогняний, баклажановий |
| 3 | 6 | 5 | вугільний, темно-зелений, бетонний, ожиновий, чорнильний, болотяний |
| 4 | 5 | 5 | селеровий, індиго, жовто-оливковий, електрик, карміновий |
| 5 | 6 | 6 | **ступінь 2 — три краплі:** фіолетовий, зелене яблуко, огірковий, пурпуровий, сливовий, абрикосовий — *нові тюбики: зелена, пурпурова, помаранчева* |
| 6 | 6 | 6 | фісташковий, блідо-зелений, горіховий, блідо-фіолетовий, кораловий, ківі — *нові тюбики: фіолетова* |
| 7 | 6 | 6 | цегляний, темно-фіолетовий, фіалковий, глина, ціановий, гліцинія — *нові тюбики: ціанова* |
| 8 | 6 | 6 | павичевий, дубовий, лазуровий, арктичний синій, бісквітний, неоново-зелений |
| 9 | 5 | 7 | голубиний, спаржа, конюшиновий, ультрамарин, буйволової шкіри |
| 10 | 6 | 5 | **ступінь 3 — чотири краплі, тон:** рожевий, коричневий, малиновий, темно-сірий, кукурудзяний, небесний |
| 11 | 6 | 6 | світло-зелений, м’ятний, капучино, крижаний, лаймовий, крейдяний — *нові тюбики: коричнева* |
| 12 | 6 | 6 | фуксія, лососевий, солом’яний, моховий, весняна зелень, карамельний |
| 13 | 5 | 6 | кокосовий, темно-червоний, верблюжий, гіркий шоколад, пляшковий |
| 14 | 6 | 6 | армійський зелений, королівський синій, цитрусовий зелений, опівнічно-синій, золотисто-коричневий, мідно-коричневий |
| 15 | 5 | 6 | темно-оливковий, вохра, нефритовий, багряний, хакі |
| 16 | 6 | 6 | крокус, теракотовий, гіацинтовий, ковила, амарантовий, петрель |
| 17 | 5 | 6 | мусон, свинцевий, майоліка, хромовий зелений, лавровий |
| 18 | 6 | 6 | **ступінь 4 — п’ять крапель і блиски:** вишневий, морквяний, трав’яний, кремовий, сріблястий, персиковий — *новий срібний блиск* |
| 19 | 6 | 5 | світло-блакитний, джинсовий, медовий, рудий, шоколадний, темно-синій |
| 20 | 6 | 6 | бордовий, бежевий, бузковий, пісочний, лавандовий, бірюзовий |
| 21 | 6 | 6 | золотий, суничний, блідо-блакитний, оливковий, асфальтовий, попелястий — *новий золотий блиск* |
| 22 | 6 | 6 | синій з райдужним блиском, мідний, лісовий, білий з кришталевим блиском, кавовий, какао — *новий райдужний блиск; новий кришталевий блиск* |
| 23 | 6 | 6 | світло-бежевий, синій зі срібним блиском, канарковий, білий з райдужним блиском, перлинний, жовтий із золотим блиском — *новий перламутровий блиск* |
| 24 | 6 | 6 | кавуновий, капустяний, волошковий, мишачий, блідо-жовтий, жовтий з кришталевим блиском |
| 25 | 6 | 6 | чорний з райдужним блиском, смарагдовий, виноградний, ліловий, молочний шоколад, червоний зі срібним блиском |
| 26 | 6 | 6 | гірчичний, пастельно-фіолетовий, золотисто-жовтий, крижано-білий, молочний, червоний із золотим блиском |
| 27 | 6 | 7 | бронзовий, ванільний, деревний, пастельно-синій, осінній лист, зелений із золотим блиском |
| 28 | 6 | 7 | рожево-персиковий, грушевий, ялиновий, каштановий, океанський синій, зелений з райдужним блиском |
| 29 | 6 | 7 | пастельно-рожевий, графітовий, морська хвиля, пастельно-зелений, пастельно-жовтий, зелений зі срібним блиском |
| 30 | 6 | 7 | пшеничний, фламінго, світло-ліловий, помаранчевий із золотим блиском, алюмінієвий, помаранчевий з райдужним блиском |
| 31 | 6 | 7 | помаранчевий з кришталевим блиском, блакитний зі срібним блиском, блакитний з райдужним блиском, сірий з райдужним блиском, антрацитовий, темно-пурпуровий |
| 32 | 6 | 7 | платиновий, рожевий з перламутровим блиском, бурштиновий, незабудковий, гальковий, рожевий з райдужним блиском |
| 33 | 6 | 7 | кобальтовий, рожевий із золотим блиском, лілейний, фіолетовий з перламутровим блиском, хвойний, тропічний ліс |
| 34 | 6 | 7 | світло-оливковий, мокрий асфальт, аметистовий, коричневий із золотим блиском, грозове небо, гранатовий |
| 35 | 6 | 7 | мальва, лляний, світло-сірий зі срібним блиском, заячий, тіффані, ірис |
| 36 | 6 | 7 | зелений чай, слонова кістка, кремовий з перламутровим блиском, сигнальний жовтий, малахітовий, коричний |
| 37 | 6 | 8 | орхідеєвий, димчастий, небесний зі срібним блиском, рубіновий, папоротевий, сивий |
| 38 | 6 | 8 | каррі, сталевий синій, світло-зелений з кришталевим блиском, металевий, тюльпановий, морська зелень |
| 39 | 6 | 8 | темно-бордовий, папірусний, м’ятний з перламутровим блиском, м’ятний зі срібним блиском, перламутрово-фіолетовий, геранієвий |
| 40 | 6 | 8 | барвінковий, шафрановий, персиковий з перламутровим блиском, аквамарин, сапфіровий, сизо-блакитний |
| 41 | 6 | 8 | попелясто-рожевий, гвоздиковий, темно-синій зі срібним блиском, пудровий, іржавий, лілово-рожевий |
| 42 | 6 | 8 | фарфоровий, обсидіановий, темно-синій з райдужним блиском, цинковий, темно-синій із золотим блиском, лазурно-синій |
| 43 | 6 | 8 | шартрез, берлінська лазур, клематіс, бежевий із золотим блиском, махагоновий, онікс |
| 44 | 6 | 8 | бежевий з перламутровим блиском, фуксин, бузковий з райдужним блиском, пурпурно-синій, полинний, оливково-коричневий |
| 45 | 6 | 8 | кіновар, лавандовий зі срібним блиском, тиціановий, маренго, кварцовий, ісландський зелений |
| 46 | 6 | 8 | амарантово-пурпуровий, космічний пил, бірюзовий з райдужним блиском, бристольський синій, кипарисовий, кумачевий |
| 47 | 6 | 8 | хризопразовий, темно-зелений з райдужним блиском, бірюзовий зі срібним блиском, космічний синій, камея, екзотичний зелений |
| 48 | 6 | 8 | неаполітанський жовтий, лаймовий із золотим блиском, палевий, авіаційний, миртовий, олов’яний |
| 49 | 7 | 8 | базальтовий, блідо-блакитний з кришталевим блиском, сепія, дика орхідея, фікус, чортополох, алізариновий |
| 50 | 6 | 8 | кедровий, шамуа, пастельно-рожевий з кришталевим блиском, геліотроп, вірідіан, екрю |

## Категорії

- `reds` — червоні, рожеві й помаранчеві (42)
- `yellows` — жовті, коричневі й бежеві (53)
- `greens` — зелені (52)
- `blues` — сині й блакитні (42)
- `purples` — фіолетові й лілові (30)
- `grays` — білі, сірі, чорні й металеві (38)
- `shiny` — знайомий колір + блиск (43)

---
## Рівень 1 — синій, білий, жовтий… (завдання T0001–T0010)

```json
[
  {
    "id": "T0001",
    "key": "mix:blue",
    "level": 1,
    "category": "blues",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби синій колір.",
      "en": "Mix blue paint.",
      "pl": "Zrób kolor niebieski."
    },
    "payload": {
      "target": {
        "color": "blue",
        "name": {
          "uk": "Синій",
          "en": "blue",
          "pl": "niebieski"
        },
        "hex": "#1F3FBF",
        "glitter": null,
        "emoji": "🫐"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black"
      ],
      "glitters": [],
      "recipe": {
        "blue": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Подивись на зразок і знайди тюбик такого самого кольору.",
          "en": "Look at the sample and find a tube of the same color.",
          "pl": "Spójrz na wzór i znajdź tubkę tego samego koloru."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:blue",
        "text": {
          "uk": "Тобі знадобиться лише синя фарба.",
          "en": "You need just one paint: blue.",
          "pl": "Wystarczy ci sama niebieska farba."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Одна крапля синьої.",
          "en": "One drop of blue.",
          "pl": "Jedna kropla niebieskiej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Синя фарба в природі рідкісна: пір’я сойки синє лише через свою будову, а не фарбу.",
          "en": "Blue is rare in nature: a jay’s feathers look blue because of their structure, not a dye.",
          "pl": "Niebieski barwnik jest w przyrodzie rzadki: pióra sójki są niebieskie dzięki budowie, nie barwnikowi."
        }
      }
    ]
  },
  {
    "id": "T0002",
    "key": "mix:white",
    "level": 1,
    "category": "grays",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби білий колір.",
      "en": "Mix white paint.",
      "pl": "Zrób kolor biały."
    },
    "payload": {
      "target": {
        "color": "white",
        "name": {
          "uk": "Білий",
          "en": "white",
          "pl": "biały"
        },
        "hex": "#FFFFFF",
        "glitter": null,
        "emoji": "⚪"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black"
      ],
      "glitters": [],
      "recipe": {
        "white": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Подивись на зразок і знайди тюбик такого самого кольору.",
          "en": "Look at the sample and find a tube of the same color.",
          "pl": "Spójrz na wzór i znajdź tubkę tego samego koloru."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white",
        "text": {
          "uk": "Тобі знадобиться лише біла фарба.",
          "en": "You need just one paint: white.",
          "pl": "Wystarczy ci sama biała farba."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Одна крапля білої.",
          "en": "One drop of white.",
          "pl": "Jedna kropla białej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Біле світло — це всі кольори веселки разом.",
          "en": "White light is all the colors of the rainbow together.",
          "pl": "Białe światło to wszystkie kolory tęczy razem."
        }
      }
    ]
  },
  {
    "id": "T0003",
    "key": "mix:yellow",
    "level": 1,
    "category": "yellows",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби жовтий колір.",
      "en": "Mix yellow paint.",
      "pl": "Zrób kolor żółty."
    },
    "payload": {
      "target": {
        "color": "yellow",
        "name": {
          "uk": "Жовтий",
          "en": "yellow",
          "pl": "żółty"
        },
        "hex": "#FFD800",
        "glitter": null,
        "emoji": "🌻"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black"
      ],
      "glitters": [],
      "recipe": {
        "yellow": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Подивись на зразок і знайди тюбик такого самого кольору.",
          "en": "Look at the sample and find a tube of the same color.",
          "pl": "Spójrz na wzór i znajdź tubkę tego samego koloru."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:yellow",
        "text": {
          "uk": "Тобі знадобиться лише жовта фарба.",
          "en": "You need just one paint: yellow.",
          "pl": "Wystarczy ci sama żółta farba."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Одна крапля жовтої.",
          "en": "One drop of yellow.",
          "pl": "Jedna kropla żółtej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Жовтий здається нашим очам найяскравішим кольором, тому ним фарбують знаки, які треба помітити.",
          "en": "Yellow looks the brightest of all colors to our eyes, so it is used for signs we must notice.",
          "pl": "Żółty wydaje się naszym oczom najjaśniejszy, dlatego maluje się nim znaki, które trzeba zauważyć."
        }
      }
    ]
  },
  {
    "id": "T0004",
    "key": "mix:black",
    "level": 1,
    "category": "grays",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби чорний колір.",
      "en": "Mix black paint.",
      "pl": "Zrób kolor czarny."
    },
    "payload": {
      "target": {
        "color": "black",
        "name": {
          "uk": "Чорний",
          "en": "black",
          "pl": "czarny"
        },
        "hex": "#1C1C1C",
        "glitter": null,
        "emoji": "🐈‍⬛"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black"
      ],
      "glitters": [],
      "recipe": {
        "black": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Подивись на зразок і знайди тюбик такого самого кольору.",
          "en": "Look at the sample and find a tube of the same color.",
          "pl": "Spójrz na wzór i znajdź tubkę tego samego koloru."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:black",
        "text": {
          "uk": "Тобі знадобиться лише чорна фарба.",
          "en": "You need just one paint: black.",
          "pl": "Wystarczy ci sama czarna farba."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Одна крапля чорної.",
          "en": "One drop of black.",
          "pl": "Jedna kropla czarnej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Чорне на сонці нагрівається найсильніше, бо поглинає майже все світло.",
          "en": "Black things get hottest in the sun because they soak up almost all the light.",
          "pl": "Czarne rzeczy najmocniej nagrzewają się na słońcu, bo pochłaniają prawie całe światło."
        }
      }
    ]
  },
  {
    "id": "T0005",
    "key": "mix:red",
    "level": 1,
    "category": "reds",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби червоний колір.",
      "en": "Mix red paint.",
      "pl": "Zrób kolor czerwony."
    },
    "payload": {
      "target": {
        "color": "red",
        "name": {
          "uk": "Червоний",
          "en": "red",
          "pl": "czerwony"
        },
        "hex": "#E8175D",
        "glitter": null,
        "emoji": "❤️"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black"
      ],
      "glitters": [],
      "recipe": {
        "red": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Подивись на зразок і знайди тюбик такого самого кольору.",
          "en": "Look at the sample and find a tube of the same color.",
          "pl": "Spójrz na wzór i znajdź tubkę tego samego koloru."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:red",
        "text": {
          "uk": "Тобі знадобиться лише червона фарба.",
          "en": "You need just one paint: red.",
          "pl": "Wystarczy ci sama czerwona farba."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Одна крапля червоної.",
          "en": "One drop of red.",
          "pl": "Jedna kropla czerwonej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Червоний — колір із найдовшою хвилею світла, тому у веселці він завжди зверху.",
          "en": "Red light has the longest waves, which is why red is always at the top of a rainbow.",
          "pl": "Czerwone światło ma najdłuższe fale, dlatego w tęczy czerwień jest zawsze na górze."
        }
      }
    ]
  },
  {
    "id": "T0006",
    "key": "mix:green",
    "level": 1,
    "category": "greens",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби зелений колір.",
      "en": "Mix green paint.",
      "pl": "Zrób kolor zielony."
    },
    "payload": {
      "target": {
        "color": "green",
        "name": {
          "uk": "Зелений",
          "en": "green",
          "pl": "zielony"
        },
        "hex": "#659E3F",
        "glitter": null,
        "emoji": "🐸"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black"
      ],
      "glitters": [],
      "recipe": {
        "yellow": 1,
        "blue": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею.",
          "en": "The sample is calm, not too bright. Compare it with your bowl.",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:yellow,blue",
        "text": {
          "uk": "Тобі знадобляться жовта і синя фарби.",
          "en": "You’ll need yellow and blue paint.",
          "pl": "Przydadzą ci się farby: żółta i niebieska."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Одна крапля жовтої і одна крапля синьої.",
          "en": "One drop of yellow and one drop of blue.",
          "pl": "Jedna kropla żółtej i jedna kropla niebieskiej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Листя зелене, бо в ньому є хлорофіл — зелена речовина, яка ловить сонячне світло.",
          "en": "Leaves are green because of chlorophyll, a green substance that catches sunlight.",
          "pl": "Liście są zielone dzięki chlorofilowi — zielonej substancji, która łapie światło słońca."
        }
      }
    ]
  },
  {
    "id": "T0007",
    "key": "mix:orange",
    "level": 1,
    "category": "reds",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби помаранчевий колір.",
      "en": "Mix orange paint.",
      "pl": "Zrób kolor pomarańczowy."
    },
    "payload": {
      "target": {
        "color": "orange",
        "name": {
          "uk": "Помаранчевий",
          "en": "orange",
          "pl": "pomarańczowy"
        },
        "hex": "#FF822F",
        "glitter": null,
        "emoji": "🍊"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black"
      ],
      "glitters": [],
      "recipe": {
        "red": 1,
        "yellow": 2
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок яскравий і соковитий. Порівняй його зі своєю чашею.",
          "en": "The sample is bright and bold. Compare it with your bowl.",
          "pl": "Wzór jest jaskrawy i soczysty. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:yellow,red",
        "text": {
          "uk": "Тобі знадобляться жовта і червона фарби.",
          "en": "You’ll need yellow and red paint.",
          "pl": "Przydadzą ci się farby: żółta i czerwona."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Дві краплі жовтої і одна крапля червоної.",
          "en": "Two drops of yellow and one drop of red.",
          "pl": "Dwie krople żółtej i jedna kropla czerwonej."
        }
      }
    ],
    "facts": [
      {
        "own": true,
        "text": {
          "uk": "Слово «помаранчевий» походить від «помаранча» — так раніше називали апельсин.",
          "en": "The color was named after the fruit: people said “orange” for the fruit first and for the color later.",
          "pl": "Kolor nazwano od owocu: słowo „pomarańcza” znaczy dosłownie „rajskie jabłko”."
        }
      }
    ]
  },
  {
    "id": "T0008",
    "key": "mix:lightBlue",
    "level": 1,
    "category": "blues",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби блакитний колір.",
      "en": "Mix light blue paint.",
      "pl": "Zrób kolor błękitny."
    },
    "payload": {
      "target": {
        "color": "lightBlue",
        "name": {
          "uk": "Блакитний",
          "en": "light blue",
          "pl": "błękitny"
        },
        "hex": "#A8CCF8",
        "glitter": null,
        "emoji": "🐳"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black"
      ],
      "glitters": [],
      "recipe": {
        "blue": 1,
        "white": 2
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок світлий і ніжний. Порівняй його зі своєю чашею.",
          "en": "The sample is light and soft. Compare it with your bowl.",
          "pl": "Wzór jest jasny i delikatny. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,blue",
        "text": {
          "uk": "Тобі знадобляться біла і синя фарби.",
          "en": "You’ll need white and blue paint.",
          "pl": "Przydadzą ci się farby: biała i niebieska."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Дві краплі білої і одна крапля синьої.",
          "en": "Two drops of white and one drop of blue.",
          "pl": "Dwie krople białej i jedna kropla niebieskiej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Небо блакитне, бо повітря розсіює синє світло сильніше, ніж червоне.",
          "en": "The sky is blue because air scatters blue light more than red light.",
          "pl": "Niebo jest błękitne, bo powietrze rozprasza niebieskie światło mocniej niż czerwone."
        }
      }
    ]
  },
  {
    "id": "T0009",
    "key": "mix:gray",
    "level": 1,
    "category": "grays",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби сірий колір.",
      "en": "Mix gray paint.",
      "pl": "Zrób kolor szary."
    },
    "payload": {
      "target": {
        "color": "gray",
        "name": {
          "uk": "Сірий",
          "en": "gray",
          "pl": "szary"
        },
        "hex": "#767676",
        "glitter": null,
        "emoji": "🐘"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black"
      ],
      "glitters": [],
      "recipe": {
        "white": 1,
        "black": 2
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок сіруватий, зовсім не яскравий. Порівняй його зі своєю чашею.",
          "en": "The sample is grayish, not bright at all. Compare it with your bowl.",
          "pl": "Wzór jest szarawy, wcale nie jaskrawy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:black,white",
        "text": {
          "uk": "Тобі знадобляться чорна і біла фарби.",
          "en": "You’ll need black and white paint.",
          "pl": "Przydadzą ci się farby: czarna i biała."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Дві краплі чорної і одна крапля білої.",
          "en": "Two drops of black and one drop of white.",
          "pl": "Dwie krople czarnej i jedna kropla białej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Слони обсипаються пилом і багнюкою, щоб сонце не пекло їм шкіру.",
          "en": "Elephants cover themselves with dust and mud so the sun does not burn their skin.",
          "pl": "Słonie obsypują się pyłem i błotem, żeby słońce nie paliło im skóry."
        }
      }
    ]
  },
  {
    "id": "T0010",
    "key": "mix:lemon",
    "level": 1,
    "category": "yellows",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби лимонний колір.",
      "en": "Mix lemon paint.",
      "pl": "Zrób kolor cytrynowy."
    },
    "payload": {
      "target": {
        "color": "lemon",
        "name": {
          "uk": "Лимонний",
          "en": "lemon",
          "pl": "cytrynowy"
        },
        "hex": "#FEE741",
        "glitter": null,
        "emoji": "🍋"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black"
      ],
      "glitters": [],
      "recipe": {
        "yellow": 1,
        "white": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок світлий і ніжний. Порівняй його зі своєю чашею.",
          "en": "The sample is light and soft. Compare it with your bowl.",
          "pl": "Wzór jest jasny i delikatny. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:yellow,white",
        "text": {
          "uk": "Тобі знадобляться жовта і біла фарби.",
          "en": "You’ll need yellow and white paint.",
          "pl": "Przydadzą ci się farby: żółta i biała."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Одна крапля жовтої і одна крапля білої.",
          "en": "One drop of yellow and one drop of white.",
          "pl": "Jedna kropla żółtej i jedna kropla białej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "У лимоні так багато кислоти, що ним можна відчистити потемнілу мідну монетку.",
          "en": "A lemon is so sour that its juice can clean a dark copper coin.",
          "pl": "Cytryna jest tak kwaśna, że jej sokiem można wyczyścić ciemną miedzianą monetę."
        }
      }
    ]
  }
]
```

## Рівень 2 — світло-сірий, томатний, салатовий… (завдання T0011–T0016)

```json
[
  {
    "id": "T0011",
    "key": "mix:lightGray",
    "level": 2,
    "category": "grays",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби світло-сірий колір.",
      "en": "Mix light gray paint.",
      "pl": "Zrób kolor jasnoszary."
    },
    "payload": {
      "target": {
        "color": "lightGray",
        "name": {
          "uk": "Світло-сірий",
          "en": "light gray",
          "pl": "jasnoszary"
        },
        "hex": "#CDCDCD",
        "glitter": null,
        "emoji": "☁️"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black"
      ],
      "glitters": [],
      "recipe": {
        "white": 2,
        "black": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок світлий і ніжний. Порівняй його зі своєю чашею.",
          "en": "The sample is light and soft. Compare it with your bowl.",
          "pl": "Wzór jest jasny i delikatny. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,black",
        "text": {
          "uk": "Тобі знадобляться біла і чорна фарби.",
          "en": "You’ll need white and black paint.",
          "pl": "Przydadzą ci się farby: biała i czarna."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Дві краплі білої і одна крапля чорної.",
          "en": "Two drops of white and one drop of black.",
          "pl": "Dwie krople białej i jedna kropla czarnej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Хмари білі, а коли в них багато води, вони стають сірими й темнішими.",
          "en": "Clouds are white, but when they hold lots of water they turn gray and darker.",
          "pl": "Chmury są białe, a gdy mają w sobie dużo wody, robią się szare i ciemniejsze."
        }
      }
    ]
  },
  {
    "id": "T0012",
    "key": "mix:tomato",
    "level": 2,
    "category": "reds",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби томатний колір.",
      "en": "Mix tomato red paint.",
      "pl": "Zrób kolor pomidorowy."
    },
    "payload": {
      "target": {
        "color": "tomato",
        "name": {
          "uk": "Томатний",
          "en": "tomato red",
          "pl": "pomidorowy"
        },
        "hex": "#F2383D",
        "glitter": null,
        "emoji": "🍅"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black"
      ],
      "glitters": [],
      "recipe": {
        "red": 2,
        "yellow": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок яскравий і соковитий. Порівняй його зі своєю чашею.",
          "en": "The sample is bright and bold. Compare it with your bowl.",
          "pl": "Wzór jest jaskrawy i soczysty. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:red,yellow",
        "text": {
          "uk": "Тобі знадобляться червона і жовта фарби.",
          "en": "You’ll need red and yellow paint.",
          "pl": "Przydadzą ci się farby: czerwona i żółta."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Дві краплі червоної і одна крапля жовтої.",
          "en": "Two drops of red and one drop of yellow.",
          "pl": "Dwie krople czerwonej i jedna kropla żółtej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Помідори вперше почали вирощувати в Америці, а до Європи вони приплили на кораблях.",
          "en": "Tomatoes were first grown in the Americas and came to Europe on ships.",
          "pl": "Pomidory najpierw uprawiano w Ameryce, a do Europy przypłynęły statkami."
        }
      }
    ]
  },
  {
    "id": "T0013",
    "key": "mix:salad",
    "level": 2,
    "category": "greens",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби салатовий колір.",
      "en": "Mix lettuce green paint.",
      "pl": "Zrób kolor sałatkowy."
    },
    "payload": {
      "target": {
        "color": "salad",
        "name": {
          "uk": "Салатовий",
          "en": "lettuce green",
          "pl": "sałatkowy"
        },
        "hex": "#9FBE30",
        "glitter": null,
        "emoji": "🥬"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black"
      ],
      "glitters": [],
      "recipe": {
        "yellow": 2,
        "blue": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок яскравий і соковитий. Порівняй його зі своєю чашею.",
          "en": "The sample is bright and bold. Compare it with your bowl.",
          "pl": "Wzór jest jaskrawy i soczysty. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:yellow,blue",
        "text": {
          "uk": "Тобі знадобляться жовта і синя фарби.",
          "en": "You’ll need yellow and blue paint.",
          "pl": "Przydadzą ci się farby: żółta i niebieska."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Дві краплі жовтої і одна крапля синьої.",
          "en": "Two drops of yellow and one drop of blue.",
          "pl": "Dwie krople żółtej i jedna kropla niebieskiej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Листя салату майже все складається з води.",
          "en": "Lettuce leaves are almost all water.",
          "pl": "Liście sałaty to prawie sama woda."
        }
      }
    ]
  },
  {
    "id": "T0014",
    "key": "mix:banana",
    "level": 2,
    "category": "yellows",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби банановий колір.",
      "en": "Mix banana yellow paint.",
      "pl": "Zrób kolor bananowy."
    },
    "payload": {
      "target": {
        "color": "banana",
        "name": {
          "uk": "Банановий",
          "en": "banana yellow",
          "pl": "bananowy"
        },
        "hex": "#FDF26F",
        "glitter": null,
        "emoji": "🍌"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black"
      ],
      "glitters": [],
      "recipe": {
        "yellow": 1,
        "white": 2
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок світлий і ніжний. Порівняй його зі своєю чашею.",
          "en": "The sample is light and soft. Compare it with your bowl.",
          "pl": "Wzór jest jasny i delikatny. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,yellow",
        "text": {
          "uk": "Тобі знадобляться біла і жовта фарби.",
          "en": "You’ll need white and yellow paint.",
          "pl": "Przydadzą ci się farby: biała i żółta."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Дві краплі білої і одна крапля жовтої.",
          "en": "Two drops of white and one drop of yellow.",
          "pl": "Dwie krople białej i jedna kropla żółtej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Банани ростуть гронами, вигинаючись догори, ніби тягнуться до сонця.",
          "en": "Bananas grow in bunches and curve upwards, as if reaching for the sun.",
          "pl": "Banany rosną w kiściach i wyginają się do góry, jakby sięgały do słońca."
        }
      }
    ]
  },
  {
    "id": "T0015",
    "key": "mix:fiery",
    "level": 2,
    "category": "reds",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби вогняний колір.",
      "en": "Mix fiery orange paint.",
      "pl": "Zrób kolor ognisty."
    },
    "payload": {
      "target": {
        "color": "fiery",
        "name": {
          "uk": "Вогняний",
          "en": "fiery orange",
          "pl": "ognisty"
        },
        "hex": "#FC5735",
        "glitter": null,
        "emoji": "🔥"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black"
      ],
      "glitters": [],
      "recipe": {
        "red": 1,
        "yellow": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок яскравий і соковитий. Порівняй його зі своєю чашею.",
          "en": "The sample is bright and bold. Compare it with your bowl.",
          "pl": "Wzór jest jaskrawy i soczysty. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:red,yellow",
        "text": {
          "uk": "Тобі знадобляться червона і жовта фарби.",
          "en": "You’ll need red and yellow paint.",
          "pl": "Przydadzą ci się farby: czerwona i żółta."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Одна крапля червоної і одна крапля жовтої.",
          "en": "One drop of red and one drop of yellow.",
          "pl": "Jedna kropla czerwonej i jedna kropla żółtej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Найгарячіша частина полум’я газової плити — не жовта, а блакитна.",
          "en": "The hottest part of a gas flame is not yellow but blue.",
          "pl": "Najgorętsza część płomienia kuchenki gazowej jest niebieska, nie żółta."
        }
      }
    ]
  },
  {
    "id": "T0016",
    "key": "mix:eggplant",
    "level": 2,
    "category": "purples",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби баклажановий колір.",
      "en": "Mix aubergine paint.",
      "pl": "Zrób kolor bakłażanowy."
    },
    "payload": {
      "target": {
        "color": "eggplant",
        "name": {
          "uk": "Баклажановий",
          "en": "aubergine",
          "pl": "bakłażanowy"
        },
        "hex": "#47243A",
        "glitter": null,
        "emoji": "🍆"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black"
      ],
      "glitters": [],
      "recipe": {
        "red": 1,
        "black": 2
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок дуже темний. Порівняй його зі своєю чашею.",
          "en": "The sample is very dark. Compare it with your bowl.",
          "pl": "Wzór jest bardzo ciemny. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:black,red",
        "text": {
          "uk": "Тобі знадобляться чорна і червона фарби.",
          "en": "You’ll need black and red paint.",
          "pl": "Przydadzą ci się farby: czarna i czerwona."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Дві краплі чорної і одна крапля червоної.",
          "en": "Two drops of black and one drop of red.",
          "pl": "Dwie krople czarnej i jedna kropla czerwonej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Баклажан — родич помідора й картоплі, хоча зовсім на них не схожий.",
          "en": "The aubergine is a cousin of the tomato and the potato, although it looks nothing like them.",
          "pl": "Bakłażan to krewny pomidora i ziemniaka, choć wcale do nich niepodobny."
        }
      }
    ]
  }
]
```

## Рівень 3 — вугільний, темно-зелений, бетонний… (завдання T0017–T0022)

```json
[
  {
    "id": "T0017",
    "key": "mix:coal",
    "level": 3,
    "category": "grays",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби вугільний колір.",
      "en": "Mix charcoal paint.",
      "pl": "Zrób kolor węglowy."
    },
    "payload": {
      "target": {
        "color": "coal",
        "name": {
          "uk": "Вугільний",
          "en": "charcoal",
          "pl": "węglowy"
        },
        "hex": "#222A30",
        "glitter": null,
        "emoji": "⚫"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black"
      ],
      "glitters": [],
      "recipe": {
        "blue": 1,
        "black": 2
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок дуже темний. Порівняй його зі своєю чашею.",
          "en": "The sample is very dark. Compare it with your bowl.",
          "pl": "Wzór jest bardzo ciemny. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:black,blue",
        "text": {
          "uk": "Тобі знадобляться чорна і синя фарби.",
          "en": "You’ll need black and blue paint.",
          "pl": "Przydadzą ci się farby: czarna i niebieska."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Дві краплі чорної і одна крапля синьої.",
          "en": "Two drops of black and one drop of blue.",
          "pl": "Dwie krople czarnej i jedna kropla niebieskiej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Вуглинкою можна малювати: художники роблять нею перші начерки.",
          "en": "You can draw with charcoal: artists use it for their first sketches.",
          "pl": "Węglem można rysować: artyści robią nim pierwsze szkice."
        }
      }
    ]
  },
  {
    "id": "T0018",
    "key": "mix:darkGreen",
    "level": 3,
    "category": "greens",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби темно-зелений колір.",
      "en": "Mix dark green paint.",
      "pl": "Zrób kolor ciemnozielony."
    },
    "payload": {
      "target": {
        "color": "darkGreen",
        "name": {
          "uk": "Темно-зелений",
          "en": "dark green",
          "pl": "ciemnozielony"
        },
        "hex": "#2F784C",
        "glitter": null,
        "emoji": "🌲"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black"
      ],
      "glitters": [],
      "recipe": {
        "yellow": 1,
        "blue": 2
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею.",
          "en": "The sample is calm, not too bright. Compare it with your bowl.",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:blue,yellow",
        "text": {
          "uk": "Тобі знадобляться синя і жовта фарби.",
          "en": "You’ll need blue and yellow paint.",
          "pl": "Przydadzą ci się farby: niebieska i żółta."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Дві краплі синьої і одна крапля жовтої.",
          "en": "Two drops of blue and one drop of yellow.",
          "pl": "Dwie krople niebieskiej i jedna kropla żółtej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Листя в затінку часто темніше: у ньому більше зеленої речовини, щоб ловити рідке світло.",
          "en": "Leaves in the shade are often darker: they hold more green to catch the little light there is.",
          "pl": "Liście w cieniu są często ciemniejsze: mają więcej zieleni, by łapać skąpe światło."
        }
      }
    ]
  },
  {
    "id": "T0019",
    "key": "mix:concrete",
    "level": 3,
    "category": "grays",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби бетонний колір.",
      "en": "Mix concrete gray paint.",
      "pl": "Zrób kolor betonowy."
    },
    "payload": {
      "target": {
        "color": "concrete",
        "name": {
          "uk": "Бетонний",
          "en": "concrete gray",
          "pl": "betonowy"
        },
        "hex": "#A7A7A7",
        "glitter": null,
        "emoji": "🏗️"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black"
      ],
      "glitters": [],
      "recipe": {
        "white": 1,
        "black": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок сіруватий, зовсім не яскравий. Порівняй його зі своєю чашею.",
          "en": "The sample is grayish, not bright at all. Compare it with your bowl.",
          "pl": "Wzór jest szarawy, wcale nie jaskrawy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,black",
        "text": {
          "uk": "Тобі знадобляться біла і чорна фарби.",
          "en": "You’ll need white and black paint.",
          "pl": "Przydadzą ci się farby: biała i czarna."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Одна крапля білої і одна крапля чорної.",
          "en": "One drop of white and one drop of black.",
          "pl": "Jedna kropla białej i jedna kropla czarnej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Бетон із роками стає тільки міцнішим.",
          "en": "Concrete keeps getting stronger for years after it is poured.",
          "pl": "Beton z latami robi się coraz mocniejszy."
        }
      }
    ]
  },
  {
    "id": "T0020",
    "key": "mix:blackberry",
    "level": 3,
    "category": "purples",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби ожиновий колір.",
      "en": "Mix blackberry paint.",
      "pl": "Zrób kolor jeżynowy."
    },
    "payload": {
      "target": {
        "color": "blackberry",
        "name": {
          "uk": "Ожиновий",
          "en": "blackberry",
          "pl": "jeżynowy"
        },
        "hex": "#582A6E",
        "glitter": null,
        "emoji": "🫐"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black"
      ],
      "glitters": [],
      "recipe": {
        "red": 1,
        "blue": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок темнуватий. Порівняй його зі своєю чашею.",
          "en": "The sample is rather dark. Compare it with your bowl.",
          "pl": "Wzór jest dość ciemny. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:red,blue",
        "text": {
          "uk": "Тобі знадобляться червона і синя фарби.",
          "en": "You’ll need red and blue paint.",
          "pl": "Przydadzą ci się farby: czerwona i niebieska."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Одна крапля червоної і одна крапля синьої.",
          "en": "One drop of red and one drop of blue.",
          "pl": "Jedna kropla czerwonej i jedna kropla niebieskiej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Ягоди ожини спершу зелені, потім червоні, а дозрілі — майже чорні.",
          "en": "Blackberries start green, turn red and are almost black when ripe.",
          "pl": "Jeżyny są najpierw zielone, potem czerwone, a dojrzałe — prawie czarne."
        }
      }
    ]
  },
  {
    "id": "T0021",
    "key": "mix:ink",
    "level": 3,
    "category": "blues",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби чорнильний колір.",
      "en": "Mix ink blue paint.",
      "pl": "Zrób kolor atramentowy."
    },
    "payload": {
      "target": {
        "color": "ink",
        "name": {
          "uk": "Чорнильний",
          "en": "ink blue",
          "pl": "atramentowy"
        },
        "hex": "#22384F",
        "glitter": null,
        "emoji": "🖋️"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black"
      ],
      "glitters": [],
      "recipe": {
        "blue": 1,
        "black": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок темнуватий. Порівняй його зі своєю чашею.",
          "en": "The sample is rather dark. Compare it with your bowl.",
          "pl": "Wzór jest dość ciemny. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:blue,black",
        "text": {
          "uk": "Тобі знадобляться синя і чорна фарби.",
          "en": "You’ll need blue and black paint.",
          "pl": "Przydadzą ci się farby: niebieska i czarna."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Одна крапля синьої і одна крапля чорної.",
          "en": "One drop of blue and one drop of black.",
          "pl": "Jedna kropla niebieskiej i jedna kropla czarnej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Колись писали гусячими перами, вмочуючи їх у чорнильницю.",
          "en": "People once wrote with goose feathers dipped into an inkwell.",
          "pl": "Dawniej pisano gęsimi piórami maczanymi w kałamarzu."
        }
      }
    ]
  },
  {
    "id": "T0022",
    "key": "mix:swamp",
    "level": 3,
    "category": "greens",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби болотяний колір.",
      "en": "Mix swamp green paint.",
      "pl": "Zrób kolor bagienny."
    },
    "payload": {
      "target": {
        "color": "swamp",
        "name": {
          "uk": "Болотяний",
          "en": "swamp green",
          "pl": "bagienny"
        },
        "hex": "#686A32",
        "glitter": null,
        "emoji": "🦆"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black"
      ],
      "glitters": [],
      "recipe": {
        "yellow": 1,
        "black": 2
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею.",
          "en": "The sample is calm, not too bright. Compare it with your bowl.",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:black,yellow",
        "text": {
          "uk": "Тобі знадобляться чорна і жовта фарби.",
          "en": "You’ll need black and yellow paint.",
          "pl": "Przydadzą ci się farby: czarna i żółta."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Дві краплі чорної і одна крапля жовтої.",
          "en": "Two drops of black and one drop of yellow.",
          "pl": "Dwie krople czarnej i jedna kropla żółtej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Болота — домівка для жаб, качок і лелек, і вони тримають воду, як губка.",
          "en": "Swamps are home to frogs, ducks and storks, and they hold water like a sponge.",
          "pl": "Bagna to dom żab, kaczek i bocianów, a wodę trzymają jak gąbka."
        }
      }
    ]
  }
]
```

## Рівень 4 — селеровий, індиго, жовто-оливковий… (завдання T0023–T0027)

```json
[
  {
    "id": "T0023",
    "key": "mix:celery",
    "level": 4,
    "category": "greens",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби селеровий колір.",
      "en": "Mix celery green paint.",
      "pl": "Zrób kolor selerowy."
    },
    "payload": {
      "target": {
        "color": "celery",
        "name": {
          "uk": "Селеровий",
          "en": "celery green",
          "pl": "selerowy"
        },
        "hex": "#C6BE24",
        "glitter": null,
        "emoji": "🥬"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black"
      ],
      "glitters": [],
      "recipe": {
        "yellow": 2,
        "black": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок яскравий і соковитий. Порівняй його зі своєю чашею.",
          "en": "The sample is bright and bold. Compare it with your bowl.",
          "pl": "Wzór jest jaskrawy i soczysty. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:yellow,black",
        "text": {
          "uk": "Тобі знадобляться жовта і чорна фарби.",
          "en": "You’ll need yellow and black paint.",
          "pl": "Przydadzą ci się farby: żółta i czarna."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Дві краплі жовтої і одна крапля чорної.",
          "en": "Two drops of yellow and one drop of black.",
          "pl": "Dwie krople żółtej i jedna kropla czarnej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "У селери їдять і стебла, і листя, і корінь.",
          "en": "With celery you can eat the stalks, the leaves and the root.",
          "pl": "Z selera je się łodygi, liście i korzeń."
        }
      }
    ]
  },
  {
    "id": "T0024",
    "key": "mix:indigo",
    "level": 4,
    "category": "blues",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби індиго.",
      "en": "Mix indigo paint.",
      "pl": "Zrób kolor indygo."
    },
    "payload": {
      "target": {
        "color": "indigo",
        "name": {
          "uk": "Індиго",
          "en": "indigo",
          "pl": "indygo"
        },
        "hex": "#3F2E83",
        "glitter": null,
        "emoji": "👖"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black"
      ],
      "glitters": [],
      "recipe": {
        "red": 1,
        "blue": 2
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок темнуватий. Порівняй його зі своєю чашею.",
          "en": "The sample is rather dark. Compare it with your bowl.",
          "pl": "Wzór jest dość ciemny. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:blue,red",
        "text": {
          "uk": "Тобі знадобляться синя і червона фарби.",
          "en": "You’ll need blue and red paint.",
          "pl": "Przydadzą ci się farby: niebieska i czerwona."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Дві краплі синьої і одна крапля червоної.",
          "en": "Two drops of blue and one drop of red.",
          "pl": "Dwie krople niebieskiej i jedna kropla czerwonej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Індиго — давня синя фарба з рослини; нею фарбують джинси.",
          "en": "Indigo is an old blue dye from a plant; it is used to dye jeans.",
          "pl": "Indygo to dawny niebieski barwnik z rośliny; barwi się nim dżinsy."
        }
      }
    ]
  },
  {
    "id": "T0025",
    "key": "mix:yellowOlive",
    "level": 4,
    "category": "greens",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби жовто-оливковий колір.",
      "en": "Mix yellow olive paint.",
      "pl": "Zrób kolor żółtooliwkowy."
    },
    "payload": {
      "target": {
        "color": "yellowOlive",
        "name": {
          "uk": "Жовто-оливковий",
          "en": "yellow olive",
          "pl": "żółtooliwkowy"
        },
        "hex": "#9B9A30",
        "glitter": null,
        "emoji": "🫒"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black"
      ],
      "glitters": [],
      "recipe": {
        "yellow": 1,
        "black": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею.",
          "en": "The sample is calm, not too bright. Compare it with your bowl.",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:yellow,black",
        "text": {
          "uk": "Тобі знадобляться жовта і чорна фарби.",
          "en": "You’ll need yellow and black paint.",
          "pl": "Przydadzą ci się farby: żółta i czarna."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Одна крапля жовтої і одна крапля чорної.",
          "en": "One drop of yellow and one drop of black.",
          "pl": "Jedna kropla żółtej i jedna kropla czarnej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Свіжа оливкова олія часто буває жовто-зеленою.",
          "en": "Fresh olive oil is often yellowish green.",
          "pl": "Świeża oliwa z oliwek bywa często żółtozielona."
        }
      }
    ]
  },
  {
    "id": "T0026",
    "key": "mix:electric",
    "level": 4,
    "category": "blues",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби електрик.",
      "en": "Mix electric blue paint.",
      "pl": "Zrób kolor elektryczny niebieski."
    },
    "payload": {
      "target": {
        "color": "electric",
        "name": {
          "uk": "Електрик",
          "en": "electric blue",
          "pl": "elektryczny niebieski"
        },
        "hex": "#4379E0",
        "glitter": null,
        "emoji": "⚡"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black"
      ],
      "glitters": [],
      "recipe": {
        "blue": 2,
        "white": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок яскравий і соковитий. Порівняй його зі своєю чашею.",
          "en": "The sample is bright and bold. Compare it with your bowl.",
          "pl": "Wzór jest jaskrawy i soczysty. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:blue,white",
        "text": {
          "uk": "Тобі знадобляться синя і біла фарби.",
          "en": "You’ll need blue and white paint.",
          "pl": "Przydadzą ci się farby: niebieska i biała."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Дві краплі синьої і одна крапля білої.",
          "en": "Two drops of blue and one drop of white.",
          "pl": "Dwie krople niebieskiej i jedna kropla białej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Блискавка часто здається синьо-білою, бо дуже гаряче повітря світиться.",
          "en": "Lightning often looks blue-white because extremely hot air glows.",
          "pl": "Błyskawica często wydaje się niebieskobiała, bo bardzo gorące powietrze świeci."
        }
      }
    ]
  },
  {
    "id": "T0027",
    "key": "mix:carmine",
    "level": 4,
    "category": "reds",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби карміновий колір.",
      "en": "Mix carmine paint.",
      "pl": "Zrób kolor karminowy."
    },
    "payload": {
      "target": {
        "color": "carmine",
        "name": {
          "uk": "Карміновий",
          "en": "carmine",
          "pl": "karminowy"
        },
        "hex": "#A4255A",
        "glitter": null,
        "emoji": "🐞"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black"
      ],
      "glitters": [],
      "recipe": {
        "red": 2,
        "black": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок яскравий і соковитий. Порівняй його зі своєю чашею.",
          "en": "The sample is bright and bold. Compare it with your bowl.",
          "pl": "Wzór jest jaskrawy i soczysty. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:red,black",
        "text": {
          "uk": "Тобі знадобляться червона і чорна фарби.",
          "en": "You’ll need red and black paint.",
          "pl": "Przydadzą ci się farby: czerwona i czarna."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Дві краплі червоної і одна крапля чорної.",
          "en": "Two drops of red and one drop of black.",
          "pl": "Dwie krople czerwonej i jedna kropla czarnej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Кармін здавна роблять із кошенілі — маленьких комах, що живуть на кактусах.",
          "en": "Carmine has long been made from cochineal — tiny insects that live on cactuses.",
          "pl": "Karmin od dawna robi się z koszenili — małych owadów żyjących na kaktusach."
        }
      }
    ]
  }
]
```

## Рівень 5 — фіолетовий, зелене яблуко, огірковий… (завдання T0028–T0033)

```json
[
  {
    "id": "T0028",
    "key": "mix:violet",
    "level": 5,
    "category": "purples",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби фіолетовий колір.",
      "en": "Mix purple paint.",
      "pl": "Zrób kolor fioletowy."
    },
    "payload": {
      "target": {
        "color": "violet",
        "name": {
          "uk": "Фіолетовий",
          "en": "purple",
          "pl": "fioletowy"
        },
        "hex": "#9558A9",
        "glitter": null,
        "emoji": "🍇"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black"
      ],
      "glitters": [],
      "recipe": {
        "red": 1,
        "blue": 1,
        "white": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею.",
          "en": "The sample is calm, not too bright. Compare it with your bowl.",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:red,blue,white",
        "text": {
          "uk": "Тобі знадобляться червона, синя і біла фарби.",
          "en": "You’ll need red, blue and white paint.",
          "pl": "Przydadzą ci się farby: czerwona, niebieska i biała."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Одна крапля червоної, одна крапля синьої і одна крапля білої.",
          "en": "One drop of red, one drop of blue and one drop of white.",
          "pl": "Jedna kropla czerwonej, jedna kropla niebieskiej i jedna kropla białej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Фіолетовий — останній колір веселки, а за ним іде світло, якого ми вже не бачимо.",
          "en": "Violet is the last color of the rainbow; beyond it is light our eyes cannot see.",
          "pl": "Fiolet to ostatni kolor tęczy, a za nim jest światło, którego już nie widzimy."
        }
      }
    ]
  },
  {
    "id": "T0029",
    "key": "mix:greenApple",
    "level": 5,
    "category": "greens",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби колір зеленого яблука.",
      "en": "Mix green apple paint.",
      "pl": "Zrób kolor zielonego jabłka."
    },
    "payload": {
      "target": {
        "color": "greenApple",
        "name": {
          "uk": "Зелене яблуко",
          "en": "green apple",
          "pl": "zielone jabłko"
        },
        "hex": "#79AD35",
        "glitter": null,
        "emoji": "🍏"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green"
      ],
      "glitters": [],
      "recipe": {
        "yellow": 1,
        "green": 2
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок яскравий і соковитий. Порівняй його зі своєю чашею.",
          "en": "The sample is bright and bold. Compare it with your bowl.",
          "pl": "Wzór jest jaskrawy i soczysty. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:green,yellow",
        "text": {
          "uk": "Тобі знадобляться зелена і жовта фарби.",
          "en": "You’ll need green and yellow paint.",
          "pl": "Przydadzą ci się farby: zielona i żółta."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Дві краплі зеленої і одна крапля жовтої.",
          "en": "Two drops of green and one drop of yellow.",
          "pl": "Dwie krople zielonej i jedna kropla żółtej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Зелені яблука зазвичай кисліші за червоні.",
          "en": "Green apples are usually more sour than red ones.",
          "pl": "Zielone jabłka są zwykle kwaśniejsze od czerwonych."
        }
      }
    ]
  },
  {
    "id": "T0030",
    "key": "mix:cucumber",
    "level": 5,
    "category": "greens",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби огірковий колір.",
      "en": "Mix cucumber green paint.",
      "pl": "Zrób kolor ogórkowy."
    },
    "payload": {
      "target": {
        "color": "cucumber",
        "name": {
          "uk": "Огірковий",
          "en": "cucumber green",
          "pl": "ogórkowy"
        },
        "hex": "#61863C",
        "glitter": null,
        "emoji": "🥒"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black"
      ],
      "glitters": [],
      "recipe": {
        "yellow": 1,
        "blue": 1,
        "black": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею.",
          "en": "The sample is calm, not too bright. Compare it with your bowl.",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:yellow,blue,black",
        "text": {
          "uk": "Тобі знадобляться жовта, синя і чорна фарби.",
          "en": "You’ll need yellow, blue and black paint.",
          "pl": "Przydadzą ci się farby: żółta, niebieska i czarna."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Одна крапля жовтої, одна крапля синьої і одна крапля чорної.",
          "en": "One drop of yellow, one drop of blue and one drop of black.",
          "pl": "Jedna kropla żółtej, jedna kropla niebieskiej i jedna kropla czarnej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Огірки ростуть на ліані з вусиками, якими вона чіпляється за опору.",
          "en": "Cucumbers grow on a vine with curly tendrils that cling to supports.",
          "pl": "Ogórki rosną na pnączu z wąsami, którymi czepia się podpór."
        }
      }
    ]
  },
  {
    "id": "T0031",
    "key": "mix:purpur",
    "level": 5,
    "category": "reds",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби пурпуровий колір.",
      "en": "Mix purple red paint.",
      "pl": "Zrób kolor purpurowy."
    },
    "payload": {
      "target": {
        "color": "purpur",
        "name": {
          "uk": "Пурпуровий",
          "en": "purple red",
          "pl": "purpurowy"
        },
        "hex": "#D1137A",
        "glitter": null,
        "emoji": "🐚"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "magenta"
      ],
      "glitters": [],
      "recipe": {
        "magenta": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Подивись на зразок і знайди тюбик такого самого кольору.",
          "en": "Look at the sample and find a tube of the same color.",
          "pl": "Spójrz na wzór i znajdź tubkę tego samego koloru."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:magenta",
        "text": {
          "uk": "Тобі знадобиться лише пурпурова фарба.",
          "en": "You need just one paint: magenta.",
          "pl": "Wystarczy ci sama purpurowa farba."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Одна крапля пурпурової.",
          "en": "One drop of magenta.",
          "pl": "Jedna kropla purpurowej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Давні фінікійці робили пурпурову фарбу з морських равликів — вона була така дорога, що її носили королі.",
          "en": "Long ago purple dye was made from sea snails; it was so costly that only kings wore it.",
          "pl": "Dawni Fenicjanie robili purpurę z morskich ślimaków — była tak droga, że nosili ją królowie."
        }
      }
    ]
  },
  {
    "id": "T0032",
    "key": "mix:plum",
    "level": 5,
    "category": "purples",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби сливовий колір.",
      "en": "Mix plum paint.",
      "pl": "Zrób kolor śliwkowy."
    },
    "payload": {
      "target": {
        "color": "plum",
        "name": {
          "uk": "Сливовий",
          "en": "plum",
          "pl": "śliwkowy"
        },
        "hex": "#6A2457",
        "glitter": null,
        "emoji": "🫐"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "magenta"
      ],
      "glitters": [],
      "recipe": {
        "black": 1,
        "magenta": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок темнуватий. Порівняй його зі своєю чашею.",
          "en": "The sample is rather dark. Compare it with your bowl.",
          "pl": "Wzór jest dość ciemny. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:black,magenta",
        "text": {
          "uk": "Тобі знадобляться чорна і пурпурова фарби.",
          "en": "You’ll need black and magenta paint.",
          "pl": "Przydadzą ci się farby: czarna i purpurowa."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Одна крапля чорної і одна крапля пурпурової.",
          "en": "One drop of black and one drop of magenta.",
          "pl": "Jedna kropla czarnej i jedna kropla purpurowej."
        }
      }
    ],
    "facts": [
      {
        "own": true,
        "text": {
          "uk": "Сушені сливи називаються чорносливом.",
          "en": "Dried plums are called prunes.",
          "pl": "Suszone śliwki to suszone węgierki — przysmak na zimę."
        }
      }
    ]
  },
  {
    "id": "T0033",
    "key": "mix:apricot",
    "level": 5,
    "category": "reds",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби абрикосовий колір.",
      "en": "Mix apricot paint.",
      "pl": "Zrób kolor morelowy."
    },
    "payload": {
      "target": {
        "color": "apricot",
        "name": {
          "uk": "Абрикосовий",
          "en": "apricot",
          "pl": "morelowy"
        },
        "hex": "#FFB265",
        "glitter": null,
        "emoji": "🟠"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "orange"
      ],
      "glitters": [],
      "recipe": {
        "white": 1,
        "orange": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок світлий і ніжний. Порівняй його зі своєю чашею.",
          "en": "The sample is light and soft. Compare it with your bowl.",
          "pl": "Wzór jest jasny i delikatny. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,orange",
        "text": {
          "uk": "Тобі знадобляться біла і помаранчева фарби.",
          "en": "You’ll need white and orange paint.",
          "pl": "Przydadzą ci się farby: biała i pomarańczowa."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Одна крапля білої і одна крапля помаранчевої.",
          "en": "One drop of white and one drop of orange.",
          "pl": "Jedna kropla białej i jedna kropla pomarańczowej."
        }
      }
    ],
    "facts": [
      {
        "own": true,
        "text": {
          "uk": "Сушені абрикоси називаються курагою.",
          "en": "Dried apricots are a sweet snack that keeps for months.",
          "pl": "Suszone morele są słodkie i mogą leżeć wiele miesięcy."
        }
      }
    ]
  }
]
```

## Рівень 6 — фісташковий, блідо-зелений, горіховий… (завдання T0034–T0039)

```json
[
  {
    "id": "T0034",
    "key": "mix:pistachio",
    "level": 6,
    "category": "greens",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби фісташковий колір.",
      "en": "Mix pistachio paint.",
      "pl": "Zrób kolor pistacjowy."
    },
    "payload": {
      "target": {
        "color": "pistachio",
        "name": {
          "uk": "Фісташковий",
          "en": "pistachio",
          "pl": "pistacjowy"
        },
        "hex": "#9FCC78",
        "glitter": null,
        "emoji": "🥜"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green"
      ],
      "glitters": [],
      "recipe": {
        "white": 1,
        "green": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею.",
          "en": "The sample is calm, not too bright. Compare it with your bowl.",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,green",
        "text": {
          "uk": "Тобі знадобляться біла і зелена фарби.",
          "en": "You’ll need white and green paint.",
          "pl": "Przydadzą ci się farby: biała i zielona."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Одна крапля білої і одна крапля зеленої.",
          "en": "One drop of white and one drop of green.",
          "pl": "Jedna kropla białej i jedna kropla zielonej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Горішки фісташки зелені всередині, а шкаралупка сама тріскається, коли вони дозрівають.",
          "en": "Pistachio nuts are green inside, and the shell cracks open by itself when they ripen.",
          "pl": "Pistacje są zielone w środku, a skorupka sama pęka, gdy dojrzeją."
        }
      }
    ]
  },
  {
    "id": "T0035",
    "key": "mix:paleGreen",
    "level": 6,
    "category": "greens",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби блідо-зелений колір.",
      "en": "Mix pale green paint.",
      "pl": "Zrób kolor bladozielony."
    },
    "payload": {
      "target": {
        "color": "paleGreen",
        "name": {
          "uk": "Блідо-зелений",
          "en": "pale green",
          "pl": "bladozielony"
        },
        "hex": "#C4E3A6",
        "glitter": null,
        "emoji": "🍃"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green"
      ],
      "glitters": [],
      "recipe": {
        "white": 2,
        "green": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок світлий і ніжний. Порівняй його зі своєю чашею.",
          "en": "The sample is light and soft. Compare it with your bowl.",
          "pl": "Wzór jest jasny i delikatny. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,green",
        "text": {
          "uk": "Тобі знадобляться біла і зелена фарби.",
          "en": "You’ll need white and green paint.",
          "pl": "Przydadzą ci się farby: biała i zielona."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Дві краплі білої і одна крапля зеленої.",
          "en": "Two drops of white and one drop of green.",
          "pl": "Dwie krople białej i jedna kropla zielonej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Перші весняні листочки блідо-зелені: зеленої речовини в них іще мало.",
          "en": "The first spring leaves are pale green: they have little green substance yet.",
          "pl": "Pierwsze wiosenne listki są bladozielone: mają jeszcze mało zielonego barwnika."
        }
      }
    ]
  },
  {
    "id": "T0036",
    "key": "mix:walnut",
    "level": 6,
    "category": "yellows",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби горіховий колір.",
      "en": "Mix walnut paint.",
      "pl": "Zrób kolor orzechowy."
    },
    "payload": {
      "target": {
        "color": "walnut",
        "name": {
          "uk": "Горіховий",
          "en": "walnut",
          "pl": "orzechowy"
        },
        "hex": "#7F5E48",
        "glitter": null,
        "emoji": "🌰"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green"
      ],
      "glitters": [],
      "recipe": {
        "red": 1,
        "green": 2
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею.",
          "en": "The sample is calm, not too bright. Compare it with your bowl.",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:green,red",
        "text": {
          "uk": "Тобі знадобляться зелена і червона фарби.",
          "en": "You’ll need green and red paint.",
          "pl": "Przydadzą ci się farby: zielona i czerwona."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Дві краплі зеленої і одна крапля червоної.",
          "en": "Two drops of green and one drop of red.",
          "pl": "Dwie krople zielonej i jedna kropla czerwonej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Ядро волоського горіха схоже на маленький мозок з двох половинок.",
          "en": "The inside of a walnut looks like a tiny brain in two halves.",
          "pl": "Wnętrze orzecha włoskiego wygląda jak mały mózg z dwóch połówek."
        }
      }
    ]
  },
  {
    "id": "T0037",
    "key": "mix:paleViolet",
    "level": 6,
    "category": "purples",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби блідо-фіолетовий колір.",
      "en": "Mix pale violet paint.",
      "pl": "Zrób kolor bladofioletowy."
    },
    "payload": {
      "target": {
        "color": "paleViolet",
        "name": {
          "uk": "Блідо-фіолетовий",
          "en": "pale violet",
          "pl": "bladofioletowy"
        },
        "hex": "#E5C9EB",
        "glitter": null,
        "emoji": "🌸"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "violet"
      ],
      "glitters": [],
      "recipe": {
        "white": 2,
        "violet": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок світлий і ніжний. Порівняй його зі своєю чашею.",
          "en": "The sample is light and soft. Compare it with your bowl.",
          "pl": "Wzór jest jasny i delikatny. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,violet",
        "text": {
          "uk": "Тобі знадобляться біла і фіолетова фарби.",
          "en": "You’ll need white and purple paint.",
          "pl": "Przydadzą ci się farby: biała i fioletowa."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Дві краплі білої і одна крапля фіолетової.",
          "en": "Two drops of white and one drop of purple.",
          "pl": "Dwie krople białej i jedna kropla fioletowej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Аметист на яскравому сонці з часом блідне.",
          "en": "An amethyst left in bright sunlight slowly fades.",
          "pl": "Ametyst w ostrym słońcu z czasem blednie."
        }
      }
    ]
  },
  {
    "id": "T0038",
    "key": "mix:coral",
    "level": 6,
    "category": "reds",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби кораловий колір.",
      "en": "Mix coral paint.",
      "pl": "Zrób kolor koralowy."
    },
    "payload": {
      "target": {
        "color": "coral",
        "name": {
          "uk": "Кораловий",
          "en": "coral",
          "pl": "koralowy"
        },
        "hex": "#FF7350",
        "glitter": null,
        "emoji": "🪸"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "orange"
      ],
      "glitters": [],
      "recipe": {
        "red": 1,
        "yellow": 1,
        "white": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок яскравий і соковитий. Порівняй його зі своєю чашею.",
          "en": "The sample is bright and bold. Compare it with your bowl.",
          "pl": "Wzór jest jaskrawy i soczysty. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:red,yellow,white",
        "text": {
          "uk": "Тобі знадобляться червона, жовта і біла фарби.",
          "en": "You’ll need red, yellow and white paint.",
          "pl": "Przydadzą ci się farby: czerwona, żółta i biała."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Одна крапля червоної, одна крапля жовтої і одна крапля білої.",
          "en": "One drop of red, one drop of yellow and one drop of white.",
          "pl": "Jedna kropla czerwonej, jedna kropla żółtej i jedna kropla białej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Корали — це не каміння і не рослини, а крихітні тваринки, що живуть великими родинами.",
          "en": "Corals are not stones or plants: they are tiny animals that live together in huge groups.",
          "pl": "Koralowce to nie kamienie ani rośliny, tylko malutkie zwierzęta żyjące w wielkich grupach."
        }
      }
    ]
  },
  {
    "id": "T0039",
    "key": "mix:kiwi",
    "level": 6,
    "category": "greens",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби ківі.",
      "en": "Mix kiwi green paint.",
      "pl": "Zrób kolor kiwi."
    },
    "payload": {
      "target": {
        "color": "kiwi",
        "name": {
          "uk": "Ківі",
          "en": "kiwi green",
          "pl": "kolor kiwi"
        },
        "hex": "#87BA57",
        "glitter": null,
        "emoji": "🥝"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green"
      ],
      "glitters": [],
      "recipe": {
        "yellow": 1,
        "blue": 1,
        "white": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею.",
          "en": "The sample is calm, not too bright. Compare it with your bowl.",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:yellow,blue,white",
        "text": {
          "uk": "Тобі знадобляться жовта, синя і біла фарби.",
          "en": "You’ll need yellow, blue and white paint.",
          "pl": "Przydadzą ci się farby: żółta, niebieska i biała."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Одна крапля жовтої, одна крапля синьої і одна крапля білої.",
          "en": "One drop of yellow, one drop of blue and one drop of white.",
          "pl": "Jedna kropla żółtej, jedna kropla niebieskiej i jedna kropla białej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Ківі назвали на честь новозеландської пташки ківі — вона теж маленька, кругла й пухнаста.",
          "en": "The kiwi fruit is named after New Zealand’s kiwi bird — small, round and fuzzy too.",
          "pl": "Kiwi nazwano od nowozelandzkiego ptaka kiwi — też jest mały, okrągły i puszysty."
        }
      }
    ]
  }
]
```

## Рівень 7 — цегляний, темно-фіолетовий, фіалковий… (завдання T0040–T0045)

```json
[
  {
    "id": "T0040",
    "key": "mix:brick",
    "level": 7,
    "category": "reds",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби цегляний колір.",
      "en": "Mix brick red paint.",
      "pl": "Zrób kolor ceglasty."
    },
    "payload": {
      "target": {
        "color": "brick",
        "name": {
          "uk": "Цегляний",
          "en": "brick red",
          "pl": "ceglasty"
        },
        "hex": "#AE553A",
        "glitter": null,
        "emoji": "🧱"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black"
      ],
      "glitters": [],
      "recipe": {
        "red": 1,
        "yellow": 1,
        "black": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею.",
          "en": "The sample is calm, not too bright. Compare it with your bowl.",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:red,yellow,black",
        "text": {
          "uk": "Тобі знадобляться червона, жовта і чорна фарби.",
          "en": "You’ll need red, yellow and black paint.",
          "pl": "Przydadzą ci się farby: czerwona, żółta i czarna."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Одна крапля червоної, одна крапля жовтої і одна крапля чорної.",
          "en": "One drop of red, one drop of yellow and one drop of black.",
          "pl": "Jedna kropla czerwonej, jedna kropla żółtej i jedna kropla czarnej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Цеглу роблять з глини й випалюють у печі — від вогню вона твердне й червоніє.",
          "en": "Bricks are made of clay baked in a kiln; the fire makes them hard and red.",
          "pl": "Cegłę robi się z gliny wypalanej w piecu — ogień czyni ją twardą i czerwoną."
        }
      }
    ]
  },
  {
    "id": "T0041",
    "key": "mix:darkViolet",
    "level": 7,
    "category": "purples",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби темно-фіолетовий колір.",
      "en": "Mix dark violet paint.",
      "pl": "Zrób kolor ciemnofioletowy."
    },
    "payload": {
      "target": {
        "color": "darkViolet",
        "name": {
          "uk": "Темно-фіолетовий",
          "en": "dark violet",
          "pl": "ciemnofioletowy"
        },
        "hex": "#4E2A5A",
        "glitter": null,
        "emoji": "🔮"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black"
      ],
      "glitters": [],
      "recipe": {
        "red": 1,
        "blue": 1,
        "black": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок темнуватий. Порівняй його зі своєю чашею.",
          "en": "The sample is rather dark. Compare it with your bowl.",
          "pl": "Wzór jest dość ciemny. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:red,blue,black",
        "text": {
          "uk": "Тобі знадобляться червона, синя і чорна фарби.",
          "en": "You’ll need red, blue and black paint.",
          "pl": "Przydadzą ci się farby: czerwona, niebieska i czarna."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Одна крапля червоної, одна крапля синьої і одна крапля чорної.",
          "en": "One drop of red, one drop of blue and one drop of black.",
          "pl": "Jedna kropla czerwonej, jedna kropla niebieskiej i jedna kropla czarnej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Бувають темно-фіолетові морква, картопля й капуста — їх забарвлює та сама речовина, що й чорницю.",
          "en": "There are dark violet carrots, potatoes and cabbages — colored by the same substance as blueberries.",
          "pl": "Są ciemnofioletowe marchewki, ziemniaki i kapusty — barwi je ta sama substancja co borówki."
        }
      }
    ]
  },
  {
    "id": "T0042",
    "key": "mix:violetFlower",
    "level": 7,
    "category": "purples",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби фіалковий колір.",
      "en": "Mix violet paint.",
      "pl": "Zrób kolor fiołkowy."
    },
    "payload": {
      "target": {
        "color": "violetFlower",
        "name": {
          "uk": "Фіалковий",
          "en": "violet",
          "pl": "fiołkowy"
        },
        "hex": "#915AC2",
        "glitter": null,
        "emoji": "🌸"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "magenta"
      ],
      "glitters": [],
      "recipe": {
        "blue": 1,
        "white": 1,
        "magenta": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок яскравий і соковитий. Порівняй його зі своєю чашею.",
          "en": "The sample is bright and bold. Compare it with your bowl.",
          "pl": "Wzór jest jaskrawy i soczysty. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:blue,white,magenta",
        "text": {
          "uk": "Тобі знадобляться синя, біла і пурпурова фарби.",
          "en": "You’ll need blue, white and magenta paint.",
          "pl": "Przydadzą ci się farby: niebieska, biała i purpurowa."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Одна крапля синьої, одна крапля білої і одна крапля пурпурової.",
          "en": "One drop of blue, one drop of white and one drop of magenta.",
          "pl": "Jedna kropla niebieskiej, jedna kropla białej i jedna kropla purpurowej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Фіалку можна виростити з одного листочка, поставленого у воду.",
          "en": "An African violet can be grown from a single leaf put in water.",
          "pl": "Fiołka afrykańskiego można wyhodować z jednego listka wstawionego do wody."
        }
      }
    ]
  },
  {
    "id": "T0043",
    "key": "mix:clay",
    "level": 7,
    "category": "yellows",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби колір глини.",
      "en": "Mix clay paint.",
      "pl": "Zrób kolor gliniany."
    },
    "payload": {
      "target": {
        "color": "clay",
        "name": {
          "uk": "Глина",
          "en": "clay",
          "pl": "gliniany"
        },
        "hex": "#AF623C",
        "glitter": null,
        "emoji": "🏺"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green"
      ],
      "glitters": [],
      "recipe": {
        "red": 1,
        "yellow": 1,
        "green": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею.",
          "en": "The sample is calm, not too bright. Compare it with your bowl.",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:red,yellow,green",
        "text": {
          "uk": "Тобі знадобляться червона, жовта і зелена фарби.",
          "en": "You’ll need red, yellow and green paint.",
          "pl": "Przydadzą ci się farby: czerwona, żółta i zielona."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Одна крапля червоної, одна крапля жовтої і одна крапля зеленої.",
          "en": "One drop of red, one drop of yellow and one drop of green.",
          "pl": "Jedna kropla czerwonej, jedna kropla żółtej i jedna kropla zielonej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Мокра глина м’яка, як пластилін, а висохла стає твердою.",
          "en": "Wet clay is soft like play dough; dry clay turns hard.",
          "pl": "Mokra glina jest miękka jak plastelina, a wyschnięta staje się twarda."
        }
      }
    ]
  },
  {
    "id": "T0044",
    "key": "mix:cyan",
    "level": 7,
    "category": "blues",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби ціановий колір.",
      "en": "Mix cyan paint.",
      "pl": "Zrób kolor cyjanowy."
    },
    "payload": {
      "target": {
        "color": "cyan",
        "name": {
          "uk": "Ціановий",
          "en": "cyan",
          "pl": "cyjanowy"
        },
        "hex": "#0098D4",
        "glitter": null,
        "emoji": "🖨️"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "cyan"
      ],
      "glitters": [],
      "recipe": {
        "cyan": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Подивись на зразок і знайди тюбик такого самого кольору.",
          "en": "Look at the sample and find a tube of the same color.",
          "pl": "Spójrz na wzór i znajdź tubkę tego samego koloru."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:cyan",
        "text": {
          "uk": "Тобі знадобиться лише ціанова фарба.",
          "en": "You need just one paint: cyan.",
          "pl": "Wystarczy ci sama cyjanowa farba."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Одна крапля ціанової.",
          "en": "One drop of cyan.",
          "pl": "Jedna kropla cyjanowej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Принтер друкує всі кольори лише чотирма фарбами: ціановою, пурпурною, жовтою і чорною.",
          "en": "A printer makes every color with just four inks: cyan, magenta, yellow and black.",
          "pl": "Drukarka drukuje wszystkie kolory czterema tuszami: cyjanowym, purpurowym, żółtym i czarnym."
        }
      }
    ]
  },
  {
    "id": "T0045",
    "key": "mix:wisteria",
    "level": 7,
    "category": "purples",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби колір гліцинії.",
      "en": "Mix wisteria paint.",
      "pl": "Zrób kolor glicyniowy."
    },
    "payload": {
      "target": {
        "color": "wisteria",
        "name": {
          "uk": "Гліцинія",
          "en": "wisteria",
          "pl": "glicyniowy"
        },
        "hex": "#D0A4DB",
        "glitter": null,
        "emoji": "🌸"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "violet"
      ],
      "glitters": [],
      "recipe": {
        "white": 1,
        "violet": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею.",
          "en": "The sample is calm, not too bright. Compare it with your bowl.",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,violet",
        "text": {
          "uk": "Тобі знадобляться біла і фіолетова фарби.",
          "en": "You’ll need white and purple paint.",
          "pl": "Przydadzą ci się farby: biała i fioletowa."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Одна крапля білої і одна крапля фіолетової.",
          "en": "One drop of white and one drop of purple.",
          "pl": "Jedna kropla białej i jedna kropla fioletowej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Гліцинія — ліана, що звисає довгими гронами квітів.",
          "en": "Wisteria is a climbing plant that hangs down in long bunches of flowers.",
          "pl": "Glicynia to pnącze zwisające długimi gronami kwiatów."
        }
      }
    ]
  }
]
```

## Рівень 8 — павичевий, дубовий, лазуровий… (завдання T0046–T0051)

```json
[
  {
    "id": "T0046",
    "key": "mix:peacock",
    "level": 8,
    "category": "blues",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби павичевий колір.",
      "en": "Mix peacock blue paint.",
      "pl": "Zrób kolor pawi."
    },
    "payload": {
      "target": {
        "color": "peacock",
        "name": {
          "uk": "Павичевий",
          "en": "peacock blue",
          "pl": "pawi"
        },
        "hex": "#246D78",
        "glitter": null,
        "emoji": "🦚"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "cyan"
      ],
      "glitters": [],
      "recipe": {
        "black": 1,
        "cyan": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею.",
          "en": "The sample is calm, not too bright. Compare it with your bowl.",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:black,cyan",
        "text": {
          "uk": "Тобі знадобляться чорна і ціанова фарби.",
          "en": "You’ll need black and cyan paint.",
          "pl": "Przydadzą ci się farby: czarna i cyjanowa."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Одна крапля чорної і одна крапля ціанової.",
          "en": "One drop of black and one drop of cyan.",
          "pl": "Jedna kropla czarnej i jedna kropla cyjanowej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Пір’я павича переливається синім і зеленим, хоча синьої фарби в ньому немає.",
          "en": "A peacock’s feathers shimmer blue and green, although they hold no blue dye.",
          "pl": "Pióra pawia mienią się niebiesko i zielono, choć nie ma w nich niebieskiego barwnika."
        }
      }
    ]
  },
  {
    "id": "T0047",
    "key": "mix:oak",
    "level": 8,
    "category": "yellows",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби дубовий колір.",
      "en": "Mix oak paint.",
      "pl": "Zrób kolor dębowy."
    },
    "payload": {
      "target": {
        "color": "oak",
        "name": {
          "uk": "Дубовий",
          "en": "oak",
          "pl": "dębowy"
        },
        "hex": "#886B39",
        "glitter": null,
        "emoji": "🌳"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "orange"
      ],
      "glitters": [],
      "recipe": {
        "black": 1,
        "orange": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею.",
          "en": "The sample is calm, not too bright. Compare it with your bowl.",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:black,orange",
        "text": {
          "uk": "Тобі знадобляться чорна і помаранчева фарби.",
          "en": "You’ll need black and orange paint.",
          "pl": "Przydadzą ci się farby: czarna i pomarańczowa."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Одна крапля чорної і одна крапля помаранчевої.",
          "en": "One drop of black and one drop of orange.",
          "pl": "Jedna kropla czarnej i jedna kropla pomarańczowej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Жолуді — плоди дуба; ними ласують білки, сойки й кабани.",
          "en": "Acorns are the fruit of the oak; squirrels, jays and wild boars love them.",
          "pl": "Żołędzie to owoce dębu; zajadają się nimi wiewiórki, sójki i dziki."
        }
      }
    ]
  },
  {
    "id": "T0048",
    "key": "mix:azure",
    "level": 8,
    "category": "blues",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби лазуровий колір.",
      "en": "Mix azure paint.",
      "pl": "Zrób kolor lazurowy."
    },
    "payload": {
      "target": {
        "color": "azure",
        "name": {
          "uk": "Лазуровий",
          "en": "azure",
          "pl": "lazurowy"
        },
        "hex": "#0087D3",
        "glitter": null,
        "emoji": "🏖️"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "cyan"
      ],
      "glitters": [],
      "recipe": {
        "blue": 1,
        "cyan": 2
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею.",
          "en": "The sample is calm, not too bright. Compare it with your bowl.",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:cyan,blue",
        "text": {
          "uk": "Тобі знадобляться ціанова і синя фарби.",
          "en": "You’ll need cyan and blue paint.",
          "pl": "Przydadzą ci się farby: cyjanowa i niebieska."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Дві краплі ціанової і одна крапля синьої.",
          "en": "Two drops of cyan and one drop of blue.",
          "pl": "Dwie krople cyjanowej i jedna kropla niebieskiej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Лазуровим берегом називають узбережжя Франції з дуже синім морем.",
          "en": "The Côte d’Azur — the Azure Coast — is a part of France with a very blue sea.",
          "pl": "Lazurowe Wybrzeże to część Francji z bardzo niebieskim morzem."
        }
      }
    ]
  },
  {
    "id": "T0049",
    "key": "mix:arctic",
    "level": 8,
    "category": "blues",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби арктичний синій колір.",
      "en": "Mix arctic blue paint.",
      "pl": "Zrób kolor arktyczny niebieski."
    },
    "payload": {
      "target": {
        "color": "arctic",
        "name": {
          "uk": "Арктичний синій",
          "en": "arctic blue",
          "pl": "arktyczny niebieski"
        },
        "hex": "#25AFE0",
        "glitter": null,
        "emoji": "🧊"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "cyan"
      ],
      "glitters": [],
      "recipe": {
        "white": 1,
        "cyan": 2
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею.",
          "en": "The sample is calm, not too bright. Compare it with your bowl.",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:cyan,white",
        "text": {
          "uk": "Тобі знадобляться ціанова і біла фарби.",
          "en": "You’ll need cyan and white paint.",
          "pl": "Przydadzą ci się farby: cyjanowa i biała."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Дві краплі ціанової і одна крапля білої.",
          "en": "Two drops of cyan and one drop of white.",
          "pl": "Dwie krople cyjanowej i jedna kropla białej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Айсберги здаються блакитними, бо щільний лід поглинає червоне світло.",
          "en": "Icebergs look blue because thick ice soaks up red light.",
          "pl": "Góry lodowe wydają się niebieskie, bo gęsty lód pochłania czerwone światło."
        }
      }
    ]
  },
  {
    "id": "T0050",
    "key": "mix:biscuit",
    "level": 8,
    "category": "yellows",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби бісквітний колір.",
      "en": "Mix bisque paint.",
      "pl": "Zrób kolor biszkoptowy."
    },
    "payload": {
      "target": {
        "color": "biscuit",
        "name": {
          "uk": "Бісквітний",
          "en": "bisque",
          "pl": "biszkoptowy"
        },
        "hex": "#FFD195",
        "glitter": null,
        "emoji": "🍰"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "orange"
      ],
      "glitters": [],
      "recipe": {
        "white": 2,
        "orange": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок світлий і ніжний. Порівняй його зі своєю чашею.",
          "en": "The sample is light and soft. Compare it with your bowl.",
          "pl": "Wzór jest jasny i delikatny. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,orange",
        "text": {
          "uk": "Тобі знадобляться біла і помаранчева фарби.",
          "en": "You’ll need white and orange paint.",
          "pl": "Przydadzą ci się farby: biała i pomarańczowa."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Дві краплі білої і одна крапля помаранчевої.",
          "en": "Two drops of white and one drop of orange.",
          "pl": "Dwie krople białej i jedna kropla pomarańczowej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Бісквіт пухкий, бо збиті яйця наповнюють тісто бульбашками повітря.",
          "en": "Sponge cake is fluffy because whipped eggs fill the batter with air bubbles.",
          "pl": "Biszkopt jest puszysty, bo ubite jajka wypełniają ciasto pęcherzykami powietrza."
        }
      }
    ]
  },
  {
    "id": "T0051",
    "key": "mix:neonGreen",
    "level": 8,
    "category": "greens",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби неоново-зелений колір.",
      "en": "Mix neon green paint.",
      "pl": "Zrób neonową zieleń."
    },
    "payload": {
      "target": {
        "color": "neonGreen",
        "name": {
          "uk": "Неоново-зелений",
          "en": "neon green",
          "pl": "neonowa zieleń"
        },
        "hex": "#77D02C",
        "glitter": null,
        "emoji": "💚"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "cyan"
      ],
      "glitters": [],
      "recipe": {
        "yellow": 2,
        "cyan": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок яскравий і соковитий. Порівняй його зі своєю чашею.",
          "en": "The sample is bright and bold. Compare it with your bowl.",
          "pl": "Wzór jest jaskrawy i soczysty. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:yellow,cyan",
        "text": {
          "uk": "Тобі знадобляться жовта і ціанова фарби.",
          "en": "You’ll need yellow and cyan paint.",
          "pl": "Przydadzą ci się farby: żółta i cyjanowa."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Дві краплі жовтої і одна крапля ціанової.",
          "en": "Two drops of yellow and one drop of cyan.",
          "pl": "Dwie krople żółtej i jedna kropla cyjanowej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Неонові вивіски світяться, бо в їхніх трубках світиться газ.",
          "en": "Neon signs glow because the gas inside their tubes gives off light.",
          "pl": "Neony świecą, bo świeci gaz w ich rurkach."
        }
      }
    ]
  }
]
```

## Рівень 9 — голубиний, спаржа, конюшиновий… (завдання T0052–T0056)

```json
[
  {
    "id": "T0052",
    "key": "mix:dove",
    "level": 9,
    "category": "blues",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби голубиний колір.",
      "en": "Mix dove blue paint.",
      "pl": "Zrób kolor gołębi."
    },
    "payload": {
      "target": {
        "color": "dove",
        "name": {
          "uk": "Голубиний",
          "en": "dove blue",
          "pl": "gołębi"
        },
        "hex": "#6F90AB",
        "glitter": null,
        "emoji": "🕊️"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "violet"
      ],
      "glitters": [],
      "recipe": {
        "blue": 1,
        "white": 1,
        "black": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею.",
          "en": "The sample is calm, not too bright. Compare it with your bowl.",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:blue,white,black",
        "text": {
          "uk": "Тобі знадобляться синя, біла і чорна фарби.",
          "en": "You’ll need blue, white and black paint.",
          "pl": "Przydadzą ci się farby: niebieska, biała i czarna."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Одна крапля синьої, одна крапля білої і одна крапля чорної.",
          "en": "One drop of blue, one drop of white and one drop of black.",
          "pl": "Jedna kropla niebieskiej, jedna kropla białej i jedna kropla czarnej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Голуби завжди знаходять дорогу додому, тому колись ними пересилали листи.",
          "en": "Pigeons always find their way home, so they were once used to carry letters.",
          "pl": "Gołębie zawsze trafiają do domu, dlatego dawniej przenosiły listy."
        }
      }
    ]
  },
  {
    "id": "T0053",
    "key": "mix:asparagus",
    "level": 9,
    "category": "greens",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби колір спаржі.",
      "en": "Mix asparagus paint.",
      "pl": "Zrób kolor szparagowy."
    },
    "payload": {
      "target": {
        "color": "asparagus",
        "name": {
          "uk": "Спаржа",
          "en": "asparagus",
          "pl": "szparagowy"
        },
        "hex": "#8EA772",
        "glitter": null,
        "emoji": "🌱"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green"
      ],
      "glitters": [],
      "recipe": {
        "white": 1,
        "black": 1,
        "green": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею.",
          "en": "The sample is calm, not too bright. Compare it with your bowl.",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,black,green",
        "text": {
          "uk": "Тобі знадобляться біла, чорна і зелена фарби.",
          "en": "You’ll need white, black and green paint.",
          "pl": "Przydadzą ci się farby: biała, czarna i zielona."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Одна крапля білої, одна крапля чорної і одна крапля зеленої.",
          "en": "One drop of white, one drop of black and one drop of green.",
          "pl": "Jedna kropla białej, jedna kropla czarnej i jedna kropla zielonej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Спаржа росте так швидко, що за день може витягнутися на кілька сантиметрів.",
          "en": "Asparagus grows so fast it can get several centimetres taller in one day.",
          "pl": "Szparagi rosną tak szybko, że w ciągu dnia mogą urosnąć o kilka centymetrów."
        }
      }
    ]
  },
  {
    "id": "T0054",
    "key": "mix:clover",
    "level": 9,
    "category": "greens",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби конюшиновий колір.",
      "en": "Mix clover green paint.",
      "pl": "Zrób kolor koniczynowy."
    },
    "payload": {
      "target": {
        "color": "clover",
        "name": {
          "uk": "Конюшиновий",
          "en": "clover green",
          "pl": "koniczynowy"
        },
        "hex": "#299F49",
        "glitter": null,
        "emoji": "🍀"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "cyan"
      ],
      "glitters": [],
      "recipe": {
        "yellow": 1,
        "blue": 1,
        "cyan": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок яскравий і соковитий. Порівняй його зі своєю чашею.",
          "en": "The sample is bright and bold. Compare it with your bowl.",
          "pl": "Wzór jest jaskrawy i soczysty. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:yellow,blue,cyan",
        "text": {
          "uk": "Тобі знадобляться жовта, синя і ціанова фарби.",
          "en": "You’ll need yellow, blue and cyan paint.",
          "pl": "Przydadzą ci się farby: żółta, niebieska i cyjanowa."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Одна крапля жовтої, одна крапля синьої і одна крапля ціанової.",
          "en": "One drop of yellow, one drop of blue and one drop of cyan.",
          "pl": "Jedna kropla żółtej, jedna kropla niebieskiej i jedna kropla cyjanowej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Конюшина зазвичай має три листочки, а з чотирма трапляється дуже рідко.",
          "en": "Clover usually has three leaflets; one with four is very rare.",
          "pl": "Koniczyna ma zwykle trzy listki, a z czterema trafia się bardzo rzadko."
        }
      }
    ]
  },
  {
    "id": "T0055",
    "key": "mix:ultramarine",
    "level": 9,
    "category": "blues",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби ультрамарин.",
      "en": "Mix ultramarine paint.",
      "pl": "Zrób ultramarynę."
    },
    "payload": {
      "target": {
        "color": "ultramarine",
        "name": {
          "uk": "Ультрамарин",
          "en": "ultramarine",
          "pl": "ultramaryna"
        },
        "hex": "#2D47B7",
        "glitter": null,
        "emoji": "🏔️"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "violet"
      ],
      "glitters": [],
      "recipe": {
        "blue": 2,
        "violet": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок темнуватий. Порівняй його зі своєю чашею.",
          "en": "The sample is rather dark. Compare it with your bowl.",
          "pl": "Wzór jest dość ciemny. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:blue,violet",
        "text": {
          "uk": "Тобі знадобляться синя і фіолетова фарби.",
          "en": "You’ll need blue and purple paint.",
          "pl": "Przydadzą ci się farby: niebieska i fioletowa."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Дві краплі синьої і одна крапля фіолетової.",
          "en": "Two drops of blue and one drop of purple.",
          "pl": "Dwie krople niebieskiej i jedna kropla fioletowej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Ультрамарин колись робили з каменю лазуриту, який везли з-за моря, — так і вийшла назва «заморський».",
          "en": "Ultramarine was once made from lapis lazuli brought from overseas — the name means “beyond the sea”.",
          "pl": "Ultramarynę robiono z lazurytu przywożonego zza morza — stąd nazwa „zamorska”."
        }
      }
    ]
  },
  {
    "id": "T0056",
    "key": "mix:buff",
    "level": 9,
    "category": "yellows",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби колір буйволової шкіри.",
      "en": "Mix buff paint.",
      "pl": "Zrób kolor płowy."
    },
    "payload": {
      "target": {
        "color": "buff",
        "name": {
          "uk": "Буйволової шкіри",
          "en": "buff",
          "pl": "płowy"
        },
        "hex": "#D79C6E",
        "glitter": null,
        "emoji": "🐃"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "orange",
        "violet"
      ],
      "glitters": [],
      "recipe": {
        "white": 1,
        "orange": 1,
        "violet": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею.",
          "en": "The sample is calm, not too bright. Compare it with your bowl.",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,orange,violet",
        "text": {
          "uk": "Тобі знадобляться біла, помаранчева і фіолетова фарби.",
          "en": "You’ll need white, orange and purple paint.",
          "pl": "Przydadzą ci się farby: biała, pomarańczowa i fioletowa."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Одна крапля білої, одна крапля помаранчевої і одна крапля фіолетової.",
          "en": "One drop of white, one drop of orange and one drop of purple.",
          "pl": "Jedna kropla białej, jedna kropla pomarańczowej i jedna kropla fioletowej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Буйволи люблять лежати в болоті: багнюка захищає їх від спеки й комах.",
          "en": "Buffalo love to lie in mud: it protects them from heat and insects.",
          "pl": "Bawoły lubią leżeć w błocie: chroni je przed upałem i owadami."
        }
      }
    ]
  }
]
```

## Рівень 10 — рожевий, коричневий, малиновий… (завдання T0057–T0062)

```json
[
  {
    "id": "T0057",
    "key": "mix:pink",
    "level": 10,
    "category": "reds",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби рожевий колір.",
      "en": "Mix pink paint.",
      "pl": "Zrób kolor różowy."
    },
    "payload": {
      "target": {
        "color": "pink",
        "name": {
          "uk": "Рожевий",
          "en": "pink",
          "pl": "różowy"
        },
        "hex": "#FFA5DA",
        "glitter": null,
        "emoji": "🌸"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black"
      ],
      "glitters": [],
      "recipe": {
        "red": 1,
        "white": 3
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок світлий і ніжний. Порівняй його зі своєю чашею.",
          "en": "The sample is light and soft. Compare it with your bowl.",
          "pl": "Wzór jest jasny i delikatny. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,red",
        "text": {
          "uk": "Тобі знадобляться біла і червона фарби.",
          "en": "You’ll need white and red paint.",
          "pl": "Przydadzą ci się farby: biała i czerwona."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Три краплі білої і одна крапля червоної.",
          "en": "Three drops of white and one drop of red.",
          "pl": "Trzy krople białej i jedna kropla czerwonej."
        }
      }
    ],
    "facts": [
      {
        "own": true,
        "text": {
          "uk": "Назва «рожевий» — від квітки, яку в давнину називали «рожа».",
          "en": "Pink got its name from a garden flower called the pink, whose petal edges look cut with pinking shears.",
          "pl": "Nazwa „różowy” pochodzi od róży — kwiatu, który ma wiele odcieni tego koloru."
        }
      }
    ]
  },
  {
    "id": "T0058",
    "key": "mix:brown",
    "level": 10,
    "category": "yellows",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби коричневий колір.",
      "en": "Mix brown paint.",
      "pl": "Zrób kolor brązowy."
    },
    "payload": {
      "target": {
        "color": "brown",
        "name": {
          "uk": "Коричневий",
          "en": "brown",
          "pl": "brązowy"
        },
        "hex": "#784B38",
        "glitter": null,
        "emoji": "🐻"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black"
      ],
      "glitters": [],
      "recipe": {
        "red": 1,
        "yellow": 1,
        "black": 2
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок темнуватий. Порівняй його зі своєю чашею.",
          "en": "The sample is rather dark. Compare it with your bowl.",
          "pl": "Wzór jest dość ciemny. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:black,red,yellow",
        "text": {
          "uk": "Тобі знадобляться чорна, червона і жовта фарби.",
          "en": "You’ll need black, red and yellow paint.",
          "pl": "Przydadzą ci się farby: czarna, czerwona i żółta."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Дві краплі чорної, одна крапля червоної і одна крапля жовтої.",
          "en": "Two drops of black, one drop of red and one drop of yellow.",
          "pl": "Dwie krople czarnej, jedna kropla czerwonej i jedna kropla żółtej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Багато лісових звірів коричневі: так їх важко помітити серед стовбурів і опалого листя.",
          "en": "Many forest animals are brown, which makes them hard to spot among tree trunks and fallen leaves.",
          "pl": "Wiele leśnych zwierząt jest brązowych — trudno je dostrzec wśród pni i opadłych liści."
        }
      }
    ]
  },
  {
    "id": "T0059",
    "key": "mix:raspberry",
    "level": 10,
    "category": "reds",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби малиновий колір.",
      "en": "Mix raspberry paint.",
      "pl": "Zrób kolor malinowy."
    },
    "payload": {
      "target": {
        "color": "raspberry",
        "name": {
          "uk": "Малиновий",
          "en": "raspberry",
          "pl": "malinowy"
        },
        "hex": "#BC235C",
        "glitter": null,
        "emoji": "🍓"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black"
      ],
      "glitters": [],
      "recipe": {
        "red": 3,
        "black": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок яскравий і соковитий. Порівняй його зі своєю чашею.",
          "en": "The sample is bright and bold. Compare it with your bowl.",
          "pl": "Wzór jest jaskrawy i soczysty. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:red,black",
        "text": {
          "uk": "Тобі знадобляться червона і чорна фарби.",
          "en": "You’ll need red and black paint.",
          "pl": "Przydadzą ci się farby: czerwona i czarna."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Три краплі червоної і одна крапля чорної.",
          "en": "Three drops of red and one drop of black.",
          "pl": "Trzy krople czerwonej i jedna kropla czarnej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Малина — це не одна ягідка, а багато маленьких кульок, зрослих разом.",
          "en": "A raspberry is not one berry but lots of tiny round bits grown together.",
          "pl": "Malina to nie jedna jagoda, tylko wiele malutkich kuleczek zrośniętych razem."
        }
      }
    ]
  },
  {
    "id": "T0060",
    "key": "mix:darkGray",
    "level": 10,
    "category": "grays",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби темно-сірий колір.",
      "en": "Mix dark gray paint.",
      "pl": "Zrób kolor ciemnoszary."
    },
    "payload": {
      "target": {
        "color": "darkGray",
        "name": {
          "uk": "Темно-сірий",
          "en": "dark gray",
          "pl": "ciemnoszary"
        },
        "hex": "#5A5A5A",
        "glitter": null,
        "emoji": "🐺"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black"
      ],
      "glitters": [],
      "recipe": {
        "white": 1,
        "black": 3
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок темнуватий. Порівняй його зі своєю чашею.",
          "en": "The sample is rather dark. Compare it with your bowl.",
          "pl": "Wzór jest dość ciemny. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:black,white",
        "text": {
          "uk": "Тобі знадобляться чорна і біла фарби.",
          "en": "You’ll need black and white paint.",
          "pl": "Przydadzą ci się farby: czarna i biała."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Три краплі чорної і одна крапля білої.",
          "en": "Three drops of black and one drop of white.",
          "pl": "Trzy krople czarnej i jedna kropla białej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Вовки бувають сірі, чорні й навіть білі.",
          "en": "Wolves can be gray, black or even white.",
          "pl": "Wilki bywają szare, czarne, a nawet białe."
        }
      }
    ]
  },
  {
    "id": "T0061",
    "key": "mix:corn",
    "level": 10,
    "category": "yellows",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби кукурудзяний колір.",
      "en": "Mix corn yellow paint.",
      "pl": "Zrób kolor kukurydziany."
    },
    "payload": {
      "target": {
        "color": "corn",
        "name": {
          "uk": "Кукурудзяний",
          "en": "corn yellow",
          "pl": "kukurydziany"
        },
        "hex": "#FDF78D",
        "glitter": null,
        "emoji": "🌽"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black"
      ],
      "glitters": [],
      "recipe": {
        "yellow": 1,
        "white": 3
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок світлий і ніжний. Порівняй його зі своєю чашею.",
          "en": "The sample is light and soft. Compare it with your bowl.",
          "pl": "Wzór jest jasny i delikatny. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,yellow",
        "text": {
          "uk": "Тобі знадобляться біла і жовта фарби.",
          "en": "You’ll need white and yellow paint.",
          "pl": "Przydadzą ci się farby: biała i żółta."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Три краплі білої і одна крапля жовтої.",
          "en": "Three drops of white and one drop of yellow.",
          "pl": "Trzy krople białej i jedna kropla żółtej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "На одному качані кукурудзи сотні зернят, розкладених рівними рядами.",
          "en": "One ear of corn has hundreds of kernels in neat rows.",
          "pl": "Jedna kolba kukurydzy ma setki ziaren ułożonych w równych rzędach."
        }
      }
    ]
  },
  {
    "id": "T0062",
    "key": "mix:skyBlue",
    "level": 10,
    "category": "blues",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби небесний колір.",
      "en": "Mix sky blue paint.",
      "pl": "Zrób niebiański błękit."
    },
    "payload": {
      "target": {
        "color": "skyBlue",
        "name": {
          "uk": "Небесний",
          "en": "sky blue",
          "pl": "niebiański błękit"
        },
        "hex": "#A2BCCF",
        "glitter": null,
        "emoji": "☁️"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black"
      ],
      "glitters": [],
      "recipe": {
        "blue": 1,
        "white": 2,
        "black": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок сіруватий, зовсім не яскравий. Порівняй його зі своєю чашею.",
          "en": "The sample is grayish, not bright at all. Compare it with your bowl.",
          "pl": "Wzór jest szarawy, wcale nie jaskrawy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,blue,black",
        "text": {
          "uk": "Тобі знадобляться біла, синя і чорна фарби.",
          "en": "You’ll need white, blue and black paint.",
          "pl": "Przydadzą ci się farby: biała, niebieska i czarna."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Дві краплі білої, одна крапля синьої і одна крапля чорної.",
          "en": "Two drops of white, one drop of blue and one drop of black.",
          "pl": "Dwie krople białej, jedna kropla niebieskiej i jedna kropla czarnej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "У ясний день небо найсиніше вгорі, а біля обрію воно світлішає.",
          "en": "On a clear day the sky is bluest overhead and paler near the horizon.",
          "pl": "W pogodny dzień niebo jest najbardziej niebieskie w górze, a przy horyzoncie jaśnieje."
        }
      }
    ]
  }
]
```

## Рівень 11 — світло-зелений, м’ятний, капучино… (завдання T0063–T0068)

```json
[
  {
    "id": "T0063",
    "key": "mix:lightGreen",
    "level": 11,
    "category": "greens",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби світло-зелений колір.",
      "en": "Mix light green paint.",
      "pl": "Zrób kolor jasnozielony."
    },
    "payload": {
      "target": {
        "color": "lightGreen",
        "name": {
          "uk": "Світло-зелений",
          "en": "light green",
          "pl": "jasnozielony"
        },
        "hex": "#ABD379",
        "glitter": null,
        "emoji": "🐛"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black"
      ],
      "glitters": [],
      "recipe": {
        "yellow": 1,
        "blue": 1,
        "white": 2
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок світлий і ніжний. Порівняй його зі своєю чашею.",
          "en": "The sample is light and soft. Compare it with your bowl.",
          "pl": "Wzór jest jasny i delikatny. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,yellow,blue",
        "text": {
          "uk": "Тобі знадобляться біла, жовта і синя фарби.",
          "en": "You’ll need white, yellow and blue paint.",
          "pl": "Przydadzą ci się farby: biała, żółta i niebieska."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Дві краплі білої, одна крапля жовтої і одна крапля синьої.",
          "en": "Two drops of white, one drop of yellow and one drop of blue.",
          "pl": "Dwie krople białej, jedna kropla żółtej i jedna kropla niebieskiej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Деякі гусениці світло-зелені, як листочки, які вони їдять, — так вони ховаються.",
          "en": "Some caterpillars are light green like the leaves they eat — that is how they hide.",
          "pl": "Niektóre gąsienice są jasnozielone jak liście, które jedzą — tak się ukrywają."
        }
      }
    ]
  },
  {
    "id": "T0064",
    "key": "mix:mint",
    "level": 11,
    "category": "greens",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби м’ятний колір.",
      "en": "Mix mint paint.",
      "pl": "Zrób kolor miętowy."
    },
    "payload": {
      "target": {
        "color": "mint",
        "name": {
          "uk": "М’ятний",
          "en": "mint",
          "pl": "miętowy"
        },
        "hex": "#9DCAA9",
        "glitter": null,
        "emoji": "🌿"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green"
      ],
      "glitters": [],
      "recipe": {
        "blue": 1,
        "white": 2,
        "green": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею.",
          "en": "The sample is calm, not too bright. Compare it with your bowl.",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,blue,green",
        "text": {
          "uk": "Тобі знадобляться біла, синя і зелена фарби.",
          "en": "You’ll need white, blue and green paint.",
          "pl": "Przydadzą ci się farby: biała, niebieska i zielona."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Дві краплі білої, одна крапля синьої і одна крапля зеленої.",
          "en": "Two drops of white, one drop of blue and one drop of green.",
          "pl": "Dwie krople białej, jedna kropla niebieskiej i jedna kropla zielonej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Листочок м’яти здається холодним у роті, хоча насправді він не холодний.",
          "en": "A mint leaf feels cold in your mouth, although it is not cold at all.",
          "pl": "Listek mięty wydaje się w ustach zimny, choć wcale taki nie jest."
        }
      }
    ]
  },
  {
    "id": "T0065",
    "key": "mix:cappuccino",
    "level": 11,
    "category": "yellows",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби капучино.",
      "en": "Mix cappuccino paint.",
      "pl": "Zrób kolor cappuccino."
    },
    "payload": {
      "target": {
        "color": "cappuccino",
        "name": {
          "uk": "Капучино",
          "en": "cappuccino",
          "pl": "cappuccino"
        },
        "hex": "#A97A63",
        "glitter": null,
        "emoji": "☕"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "brown"
      ],
      "glitters": [],
      "recipe": {
        "white": 1,
        "brown": 2
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею.",
          "en": "The sample is calm, not too bright. Compare it with your bowl.",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:brown,white",
        "text": {
          "uk": "Тобі знадобляться коричнева і біла фарби.",
          "en": "You’ll need brown and white paint.",
          "pl": "Przydadzą ci się farby: brązowa i biała."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Дві краплі коричневої і одна крапля білої.",
          "en": "Two drops of brown and one drop of white.",
          "pl": "Dwie krople brązowej i jedna kropla białej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Капучино назвали на честь ченців-капуцинів: колір напою схожий на колір їхнього одягу.",
          "en": "Cappuccino is named after Capuchin monks: the drink is the color of their robes.",
          "pl": "Cappuccino nazwano od mnichów kapucynów: napój ma kolor ich habitów."
        }
      }
    ]
  },
  {
    "id": "T0066",
    "key": "mix:icy",
    "level": 11,
    "category": "blues",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби крижаний колір.",
      "en": "Mix icy blue paint.",
      "pl": "Zrób kolor lodowy."
    },
    "payload": {
      "target": {
        "color": "icy",
        "name": {
          "uk": "Крижаний",
          "en": "icy blue",
          "pl": "lodowy"
        },
        "hex": "#C1DCFA",
        "glitter": null,
        "emoji": "❄️"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "orange"
      ],
      "glitters": [],
      "recipe": {
        "blue": 1,
        "white": 3
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок світлий і ніжний. Порівняй його зі своєю чашею.",
          "en": "The sample is light and soft. Compare it with your bowl.",
          "pl": "Wzór jest jasny i delikatny. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,blue",
        "text": {
          "uk": "Тобі знадобляться біла і синя фарби.",
          "en": "You’ll need white and blue paint.",
          "pl": "Przydadzą ci się farby: biała i niebieska."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Три краплі білої і одна крапля синьої.",
          "en": "Three drops of white and one drop of blue.",
          "pl": "Trzy krople białej i jedna kropla niebieskiej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Кожна сніжинка має шість променів.",
          "en": "Every snowflake has six arms.",
          "pl": "Każdy płatek śniegu ma sześć ramion."
        }
      }
    ]
  },
  {
    "id": "T0067",
    "key": "mix:lime",
    "level": 11,
    "category": "greens",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби лаймовий колір.",
      "en": "Mix lime paint.",
      "pl": "Zrób kolor limonkowy."
    },
    "payload": {
      "target": {
        "color": "lime",
        "name": {
          "uk": "Лаймовий",
          "en": "lime",
          "pl": "limonkowy"
        },
        "hex": "#BBCA26",
        "glitter": null,
        "emoji": "🍈"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green"
      ],
      "glitters": [],
      "recipe": {
        "yellow": 3,
        "blue": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок світлий і ніжний. Порівняй його зі своєю чашею.",
          "en": "The sample is light and soft. Compare it with your bowl.",
          "pl": "Wzór jest jasny i delikatny. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:yellow,blue",
        "text": {
          "uk": "Тобі знадобляться жовта і синя фарби.",
          "en": "You’ll need yellow and blue paint.",
          "pl": "Przydadzą ci się farby: żółta i niebieska."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Три краплі жовтої і одна крапля синьої.",
          "en": "Three drops of yellow and one drop of blue.",
          "pl": "Trzy krople żółtej i jedna kropla niebieskiej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Лайм — маленький зелений родич лимона, ще ароматніший за нього.",
          "en": "A lime is a small green cousin of the lemon, with an even stronger smell.",
          "pl": "Limonka to mała zielona krewna cytryny, jeszcze bardziej aromatyczna."
        }
      }
    ]
  },
  {
    "id": "T0068",
    "key": "mix:chalk",
    "level": 11,
    "category": "grays",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби крейдяний колір.",
      "en": "Mix chalk white paint.",
      "pl": "Zrób kolor kredowy."
    },
    "payload": {
      "target": {
        "color": "chalk",
        "name": {
          "uk": "Крейдяний",
          "en": "chalk white",
          "pl": "kredowy"
        },
        "hex": "#DDDDDD",
        "glitter": null,
        "emoji": "✍️"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "orange"
      ],
      "glitters": [],
      "recipe": {
        "white": 3,
        "black": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок світлий і ніжний. Порівняй його зі своєю чашею.",
          "en": "The sample is light and soft. Compare it with your bowl.",
          "pl": "Wzór jest jasny i delikatny. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,black",
        "text": {
          "uk": "Тобі знадобляться біла і чорна фарби.",
          "en": "You’ll need white and black paint.",
          "pl": "Przydadzą ci się farby: biała i czarna."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Три краплі білої і одна крапля чорної.",
          "en": "Three drops of white and one drop of black.",
          "pl": "Trzy krople białej i jedna kropla czarnej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Крейда — це рештки крихітних морських істот, що жили мільйони років тому.",
          "en": "Chalk is made of tiny sea creatures that lived millions of years ago.",
          "pl": "Kreda to szczątki malutkich morskich stworzeń sprzed milionów lat."
        }
      }
    ]
  }
]
```

## Рівень 12 — фуксія, лососевий, солом’яний… (завдання T0069–T0074)

```json
[
  {
    "id": "T0069",
    "key": "mix:fuchsia",
    "level": 12,
    "category": "reds",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби фуксію.",
      "en": "Mix fuchsia paint.",
      "pl": "Zrób kolor fuksjowy."
    },
    "payload": {
      "target": {
        "color": "fuchsia",
        "name": {
          "uk": "Фуксія",
          "en": "fuchsia",
          "pl": "fuksjowy"
        },
        "hex": "#DE278F",
        "glitter": null,
        "emoji": "🌺"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "magenta"
      ],
      "glitters": [],
      "recipe": {
        "white": 1,
        "magenta": 3
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок яскравий і соковитий. Порівняй його зі своєю чашею.",
          "en": "The sample is bright and bold. Compare it with your bowl.",
          "pl": "Wzór jest jaskrawy i soczysty. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:magenta,white",
        "text": {
          "uk": "Тобі знадобляться пурпурова і біла фарби.",
          "en": "You’ll need magenta and white paint.",
          "pl": "Przydadzą ci się farby: purpurowa i biała."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Три краплі пурпурової і одна крапля білої.",
          "en": "Three drops of magenta and one drop of white.",
          "pl": "Trzy krople purpurowej i jedna kropla białej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Колір назвали на честь квітки фуксії, а квітку — на честь ботаніка Леонарта Фукса. Схожий колір звуть «маджента».",
          "en": "The color is named after the fuchsia flower, and the flower after the botanist Leonhart Fuchs.",
          "pl": "Kolor nazwano od kwiatu fuksji, a kwiat — od botanika Leonharta Fuchsa."
        }
      }
    ]
  },
  {
    "id": "T0070",
    "key": "mix:salmon",
    "level": 12,
    "category": "reds",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби лососевий колір.",
      "en": "Mix salmon paint.",
      "pl": "Zrób kolor łososiowy."
    },
    "payload": {
      "target": {
        "color": "salmon",
        "name": {
          "uk": "Лососевий",
          "en": "salmon",
          "pl": "łososiowy"
        },
        "hex": "#FF9674",
        "glitter": null,
        "emoji": "🐟"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "orange"
      ],
      "glitters": [],
      "recipe": {
        "red": 1,
        "yellow": 1,
        "white": 2
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею.",
          "en": "The sample is calm, not too bright. Compare it with your bowl.",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,red,yellow",
        "text": {
          "uk": "Тобі знадобляться біла, червона і жовта фарби.",
          "en": "You’ll need white, red and yellow paint.",
          "pl": "Przydadzą ci się farby: biała, czerwona i żółta."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Дві краплі білої, одна крапля червоної і одна крапля жовтої.",
          "en": "Two drops of white, one drop of red and one drop of yellow.",
          "pl": "Dwie krople białej, jedna kropla czerwonej i jedna kropla żółtej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "М’ясо лосося рожеве, бо риба їсть крихітних рачків з особливою рожевою речовиною.",
          "en": "Salmon flesh is pink because the fish eat tiny shrimp-like animals full of a pink substance.",
          "pl": "Mięso łososia jest różowe, bo ryba je malutkie skorupiaki z różowym barwnikiem."
        }
      }
    ]
  },
  {
    "id": "T0071",
    "key": "mix:straw",
    "level": 12,
    "category": "yellows",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби солом’яний колір.",
      "en": "Mix straw paint.",
      "pl": "Zrób kolor słomkowy."
    },
    "payload": {
      "target": {
        "color": "straw",
        "name": {
          "uk": "Солом’яний",
          "en": "straw",
          "pl": "słomkowy"
        },
        "hex": "#CFD371",
        "glitter": null,
        "emoji": "🌾"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "orange"
      ],
      "glitters": [],
      "recipe": {
        "yellow": 1,
        "white": 2,
        "black": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок світлий і ніжний. Порівняй його зі своєю чашею.",
          "en": "The sample is light and soft. Compare it with your bowl.",
          "pl": "Wzór jest jasny i delikatny. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,yellow,black",
        "text": {
          "uk": "Тобі знадобляться біла, жовта і чорна фарби.",
          "en": "You’ll need white, yellow and black paint.",
          "pl": "Przydadzą ci się farby: biała, żółta i czarna."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Дві краплі білої, одна крапля жовтої і одна крапля чорної.",
          "en": "Two drops of white, one drop of yellow and one drop of black.",
          "pl": "Dwie krople białej, jedna kropla żółtej i jedna kropla czarnej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Солома — це сухі стебла пшениці чи жита після того, як з них вибрали зерно.",
          "en": "Straw is the dry stalks of wheat or rye left after the grain is taken out.",
          "pl": "Słoma to suche źdźbła pszenicy lub żyta po wymłóceniu ziarna."
        }
      }
    ]
  },
  {
    "id": "T0072",
    "key": "mix:moss",
    "level": 12,
    "category": "greens",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби моховий колір.",
      "en": "Mix moss green paint.",
      "pl": "Zrób kolor mszysty."
    },
    "payload": {
      "target": {
        "color": "moss",
        "name": {
          "uk": "Моховий",
          "en": "moss green",
          "pl": "mszysty"
        },
        "hex": "#878B4A",
        "glitter": null,
        "emoji": "🪨"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green"
      ],
      "glitters": [],
      "recipe": {
        "yellow": 1,
        "white": 1,
        "black": 2
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею.",
          "en": "The sample is calm, not too bright. Compare it with your bowl.",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:black,yellow,white",
        "text": {
          "uk": "Тобі знадобляться чорна, жовта і біла фарби.",
          "en": "You’ll need black, yellow and white paint.",
          "pl": "Przydadzą ci się farby: czarna, żółta i biała."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Дві краплі чорної, одна крапля жовтої і одна крапля білої.",
          "en": "Two drops of black, one drop of yellow and one drop of white.",
          "pl": "Dwie krople czarnej, jedna kropla żółtej i jedna kropla białej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Мох не має справжнього коріння і вбирає воду всім тілом, як губка.",
          "en": "Moss has no real roots and soaks up water with its whole body, like a sponge.",
          "pl": "Mech nie ma prawdziwych korzeni i chłonie wodę całym sobą jak gąbka."
        }
      }
    ]
  },
  {
    "id": "T0073",
    "key": "mix:springGreen",
    "level": 12,
    "category": "greens",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби весняну зелень.",
      "en": "Mix spring green paint.",
      "pl": "Zrób wiosenną zieleń."
    },
    "payload": {
      "target": {
        "color": "springGreen",
        "name": {
          "uk": "Весняна зелень",
          "en": "spring green",
          "pl": "wiosenna zieleń"
        },
        "hex": "#A9C73A",
        "glitter": null,
        "emoji": "🌱"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green"
      ],
      "glitters": [],
      "recipe": {
        "yellow": 2,
        "blue": 1,
        "white": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок яскравий і соковитий. Порівняй його зі своєю чашею.",
          "en": "The sample is bright and bold. Compare it with your bowl.",
          "pl": "Wzór jest jaskrawy i soczysty. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:yellow,blue,white",
        "text": {
          "uk": "Тобі знадобляться жовта, синя і біла фарби.",
          "en": "You’ll need yellow, blue and white paint.",
          "pl": "Przydadzą ci się farby: żółta, niebieska i biała."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Дві краплі жовтої, одна крапля синьої і одна крапля білої.",
          "en": "Two drops of yellow, one drop of blue and one drop of white.",
          "pl": "Dwie krople żółtej, jedna kropla niebieskiej i jedna kropla białej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Абрикоса навесні спершу цвіте, а вже потім вкривається листям.",
          "en": "In spring an apricot tree blossoms first and grows its leaves afterwards.",
          "pl": "Morela wiosną najpierw kwitnie, a dopiero potem wypuszcza liście."
        }
      }
    ]
  },
  {
    "id": "T0074",
    "key": "mix:caramel",
    "level": 12,
    "category": "yellows",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби карамельний колір.",
      "en": "Mix caramel paint.",
      "pl": "Zrób kolor karmelowy."
    },
    "payload": {
      "target": {
        "color": "caramel",
        "name": {
          "uk": "Карамельний",
          "en": "caramel",
          "pl": "karmelowy"
        },
        "hex": "#C89048",
        "glitter": null,
        "emoji": "🍮"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "orange"
      ],
      "glitters": [],
      "recipe": {
        "white": 1,
        "black": 1,
        "orange": 2
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею.",
          "en": "The sample is calm, not too bright. Compare it with your bowl.",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:orange,white,black",
        "text": {
          "uk": "Тобі знадобляться помаранчева, біла і чорна фарби.",
          "en": "You’ll need orange, white and black paint.",
          "pl": "Przydadzą ci się farby: pomarańczowa, biała i czarna."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Дві краплі помаранчевої, одна крапля білої і одна крапля чорної.",
          "en": "Two drops of orange, one drop of white and one drop of black.",
          "pl": "Dwie krople pomarańczowej, jedna kropla białej i jedna kropla czarnej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Карамель виходить, якщо довго гріти цукор: білий цукор стає золотим, а потім коричневим.",
          "en": "Caramel is sugar heated for a long time: white sugar turns golden, then brown.",
          "pl": "Karmel powstaje, gdy długo podgrzewa się cukier: biały cukier robi się złoty, potem brązowy."
        }
      }
    ]
  }
]
```

## Рівень 13 — кокосовий, темно-червоний, верблюжий… (завдання T0075–T0079)

```json
[
  {
    "id": "T0075",
    "key": "mix:coconut",
    "level": 13,
    "category": "yellows",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби кокосовий колір.",
      "en": "Mix coconut brown paint.",
      "pl": "Zrób kolor kokosowy."
    },
    "payload": {
      "target": {
        "color": "coconut",
        "name": {
          "uk": "Кокосовий",
          "en": "coconut brown",
          "pl": "kokosowy"
        },
        "hex": "#9D5D42",
        "glitter": null,
        "emoji": "🥥"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "orange"
      ],
      "glitters": [],
      "recipe": {
        "red": 1,
        "blue": 1,
        "orange": 2
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею.",
          "en": "The sample is calm, not too bright. Compare it with your bowl.",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:orange,red,blue",
        "text": {
          "uk": "Тобі знадобляться помаранчева, червона і синя фарби.",
          "en": "You’ll need orange, red and blue paint.",
          "pl": "Przydadzą ci się farby: pomarańczowa, czerwona i niebieska."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Дві краплі помаранчевої, одна крапля червоної і одна крапля синьої.",
          "en": "Two drops of orange, one drop of red and one drop of blue.",
          "pl": "Dwie krople pomarańczowej, jedna kropla czerwonej i jedna kropla niebieskiej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Кокос може багато днів плисти морем і прорости на далекому острові.",
          "en": "A coconut can float on the sea for many days and sprout on a faraway island.",
          "pl": "Kokos może wiele dni płynąć po morzu i wykiełkować na dalekiej wyspie."
        }
      }
    ]
  },
  {
    "id": "T0076",
    "key": "mix:darkRed",
    "level": 13,
    "category": "reds",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби темно-червоний колір.",
      "en": "Mix dark red paint.",
      "pl": "Zrób kolor ciemnoczerwony."
    },
    "payload": {
      "target": {
        "color": "darkRed",
        "name": {
          "uk": "Темно-червоний",
          "en": "dark red",
          "pl": "ciemnoczerwony"
        },
        "hex": "#974045",
        "glitter": null,
        "emoji": "🌹"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "brown"
      ],
      "glitters": [],
      "recipe": {
        "red": 2,
        "yellow": 1,
        "blue": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею.",
          "en": "The sample is calm, not too bright. Compare it with your bowl.",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:red,yellow,blue",
        "text": {
          "uk": "Тобі знадобляться червона, жовта і синя фарби.",
          "en": "You’ll need red, yellow and blue paint.",
          "pl": "Przydadzą ci się farby: czerwona, żółta i niebieska."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Дві краплі червоної, одна крапля жовтої і одна крапля синьої.",
          "en": "Two drops of red, one drop of yellow and one drop of blue.",
          "pl": "Dwie krople czerwonej, jedna kropla żółtej i jedna kropla niebieskiej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Темно-червоні троянди в сутінках здаються майже чорними: увечері очі гірше бачать червоне.",
          "en": "Dark red roses look almost black at dusk: in dim light our eyes see red poorly.",
          "pl": "Ciemnoczerwone róże o zmierzchu wyglądają prawie na czarne: wieczorem oczy słabo widzą czerwień."
        }
      }
    ]
  },
  {
    "id": "T0077",
    "key": "mix:camel",
    "level": 13,
    "category": "yellows",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби верблюжий колір.",
      "en": "Mix camel paint.",
      "pl": "Zrób kolor wielbłądzi."
    },
    "payload": {
      "target": {
        "color": "camel",
        "name": {
          "uk": "Верблюжий",
          "en": "camel",
          "pl": "wielbłądzi"
        },
        "hex": "#BC915F",
        "glitter": null,
        "emoji": "🐪"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "violet"
      ],
      "glitters": [],
      "recipe": {
        "yellow": 1,
        "white": 1,
        "violet": 2
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею.",
          "en": "The sample is calm, not too bright. Compare it with your bowl.",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:violet,yellow,white",
        "text": {
          "uk": "Тобі знадобляться фіолетова, жовта і біла фарби.",
          "en": "You’ll need purple, yellow and white paint.",
          "pl": "Przydadzą ci się farby: fioletowa, żółta i biała."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Дві краплі фіолетової, одна крапля жовтої і одна крапля білої.",
          "en": "Two drops of purple, one drop of yellow and one drop of white.",
          "pl": "Dwie krople fioletowej, jedna kropla żółtej i jedna kropla białej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "У горбі верблюда не вода, а жир — запас їжі на довгу дорогу.",
          "en": "A camel’s hump holds fat, not water — food stored for a long journey.",
          "pl": "W garbie wielbłąda nie ma wody, tylko tłuszcz — zapas jedzenia na długą drogę."
        }
      }
    ]
  },
  {
    "id": "T0078",
    "key": "mix:darkChocolate",
    "level": 13,
    "category": "yellows",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби колір гіркого шоколаду.",
      "en": "Mix dark chocolate paint.",
      "pl": "Zrób kolor gorzkiej czekolady."
    },
    "payload": {
      "target": {
        "color": "darkChocolate",
        "name": {
          "uk": "Гіркий шоколад",
          "en": "dark chocolate",
          "pl": "gorzka czekolada"
        },
        "hex": "#322D29",
        "glitter": null,
        "emoji": "🍫"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "brown"
      ],
      "glitters": [],
      "recipe": {
        "black": 2,
        "brown": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок дуже темний. Порівняй його зі своєю чашею.",
          "en": "The sample is very dark. Compare it with your bowl.",
          "pl": "Wzór jest bardzo ciemny. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:black,brown",
        "text": {
          "uk": "Тобі знадобляться чорна і коричнева фарби.",
          "en": "You’ll need black and brown paint.",
          "pl": "Przydadzą ci się farby: czarna i brązowa."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Дві краплі чорної і одна крапля коричневої.",
          "en": "Two drops of black and one drop of brown.",
          "pl": "Dwie krople czarnej i jedna kropla brązowej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Гіркий шоколад темний, бо в ньому багато какао і мало молока.",
          "en": "Dark chocolate is dark because it has lots of cocoa and little milk.",
          "pl": "Gorzka czekolada jest ciemna, bo ma dużo kakao i mało mleka."
        }
      }
    ]
  },
  {
    "id": "T0079",
    "key": "mix:bottle",
    "level": 13,
    "category": "greens",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби пляшковий колір.",
      "en": "Mix bottle green paint.",
      "pl": "Zrób butelkową zieleń."
    },
    "payload": {
      "target": {
        "color": "bottle",
        "name": {
          "uk": "Пляшковий",
          "en": "bottle green",
          "pl": "butelkowa zieleń"
        },
        "hex": "#146756",
        "glitter": null,
        "emoji": "🫙"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green"
      ],
      "glitters": [],
      "recipe": {
        "yellow": 1,
        "blue": 3
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок темнуватий. Порівняй його зі своєю чашею.",
          "en": "The sample is rather dark. Compare it with your bowl.",
          "pl": "Wzór jest dość ciemny. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:blue,yellow",
        "text": {
          "uk": "Тобі знадобляться синя і жовта фарби.",
          "en": "You’ll need blue and yellow paint.",
          "pl": "Przydadzą ci się farby: niebieska i żółta."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Три краплі синьої і одна крапля жовтої.",
          "en": "Three drops of blue and one drop of yellow.",
          "pl": "Trzy krople niebieskiej i jedna kropla żółtej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Скло стає зеленим від крихітної домішки заліза в піску, з якого його варять.",
          "en": "Glass turns green from a tiny bit of iron in the sand it is made from.",
          "pl": "Szkło robi się zielone od odrobiny żelaza w piasku, z którego się je wytapia."
        }
      }
    ]
  }
]
```

## Рівень 14 — армійський зелений, королівський синій, цитрусовий зелений… (завдання T0080–T0085)

```json
[
  {
    "id": "T0080",
    "key": "mix:army",
    "level": 14,
    "category": "greens",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби армійський зелений колір.",
      "en": "Mix army green paint.",
      "pl": "Zrób wojskową zieleń."
    },
    "payload": {
      "target": {
        "color": "army",
        "name": {
          "uk": "Армійський зелений",
          "en": "army green",
          "pl": "wojskowa zieleń"
        },
        "hex": "#4E502F",
        "glitter": null,
        "emoji": "🏕️"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "violet"
      ],
      "glitters": [],
      "recipe": {
        "yellow": 1,
        "black": 3
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок темнуватий. Порівняй його зі своєю чашею.",
          "en": "The sample is rather dark. Compare it with your bowl.",
          "pl": "Wzór jest dość ciemny. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:black,yellow",
        "text": {
          "uk": "Тобі знадобляться чорна і жовта фарби.",
          "en": "You’ll need black and yellow paint.",
          "pl": "Przydadzą ci się farby: czarna i żółta."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Три краплі чорної і одна крапля жовтої.",
          "en": "Three drops of black and one drop of yellow.",
          "pl": "Trzy krople czarnej i jedna kropla żółtej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Такий колір погано видно серед трави й дерев, тому його люблять ті, хто спостерігає за птахами.",
          "en": "This color is hard to see among grass and trees, so birdwatchers like to wear it.",
          "pl": "Ten kolor słabo widać wśród trawy i drzew, dlatego lubią go obserwatorzy ptaków."
        }
      }
    ]
  },
  {
    "id": "T0081",
    "key": "mix:royal",
    "level": 14,
    "category": "blues",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби королівський синій колір.",
      "en": "Mix royal blue paint.",
      "pl": "Zrób kolor królewski niebieski."
    },
    "payload": {
      "target": {
        "color": "royal",
        "name": {
          "uk": "Королівський синій",
          "en": "royal blue",
          "pl": "królewski niebieski"
        },
        "hex": "#3262D6",
        "glitter": null,
        "emoji": "👑"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "violet"
      ],
      "glitters": [],
      "recipe": {
        "blue": 3,
        "white": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок яскравий і соковитий. Порівняй його зі своєю чашею.",
          "en": "The sample is bright and bold. Compare it with your bowl.",
          "pl": "Wzór jest jaskrawy i soczysty. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:blue,white",
        "text": {
          "uk": "Тобі знадобляться синя і біла фарби.",
          "en": "You’ll need blue and white paint.",
          "pl": "Przydadzą ci się farby: niebieska i biała."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Три краплі синьої і одна крапля білої.",
          "en": "Three drops of blue and one drop of white.",
          "pl": "Trzy krople niebieskiej i jedna kropla białej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Колір назвали королівським, бо колись у такій сукні вбралася англійська королева.",
          "en": "It is called royal blue because an English queen once wore a dress of this color.",
          "pl": "Kolor nazwano królewskim, bo kiedyś w sukni tego koloru wystąpiła angielska królowa."
        }
      }
    ]
  },
  {
    "id": "T0082",
    "key": "mix:citrus",
    "level": 14,
    "category": "greens",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби цитрусовий зелений колір.",
      "en": "Mix citrus green paint.",
      "pl": "Zrób cytrusową zieleń."
    },
    "payload": {
      "target": {
        "color": "citrus",
        "name": {
          "uk": "Цитрусовий зелений",
          "en": "citrus green",
          "pl": "cytrusowa zieleń"
        },
        "hex": "#95D623",
        "glitter": null,
        "emoji": "🍋"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "cyan"
      ],
      "glitters": [],
      "recipe": {
        "yellow": 3,
        "cyan": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок світлий і ніжний. Порівняй його зі своєю чашею.",
          "en": "The sample is light and soft. Compare it with your bowl.",
          "pl": "Wzór jest jasny i delikatny. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:yellow,cyan",
        "text": {
          "uk": "Тобі знадобляться жовта і ціанова фарби.",
          "en": "You’ll need yellow and cyan paint.",
          "pl": "Przydadzą ci się farby: żółta i cyjanowa."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Три краплі жовтої і одна крапля ціанової.",
          "en": "Three drops of yellow and one drop of cyan.",
          "pl": "Trzy krople żółtej i jedna kropla cyjanowej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "До цитрусів належать лимони, апельсини, лайми й мандарини — у всіх шкірка пахне олійкою.",
          "en": "Lemons, oranges, limes and tangerines are citrus fruits — all their peels smell of oil.",
          "pl": "Do cytrusów należą cytryny, pomarańcze, limonki i mandarynki — skórka każdego pachnie olejkiem."
        }
      }
    ]
  },
  {
    "id": "T0083",
    "key": "mix:midnight",
    "level": 14,
    "category": "blues",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби опівнічно-синій колір.",
      "en": "Mix midnight blue paint.",
      "pl": "Zrób granat nocy."
    },
    "payload": {
      "target": {
        "color": "midnight",
        "name": {
          "uk": "Опівнічно-синій",
          "en": "midnight blue",
          "pl": "granat nocy"
        },
        "hex": "#353395",
        "glitter": null,
        "emoji": "🌌"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "violet"
      ],
      "glitters": [],
      "recipe": {
        "red": 1,
        "blue": 3
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок темнуватий. Порівняй його зі своєю чашею.",
          "en": "The sample is rather dark. Compare it with your bowl.",
          "pl": "Wzór jest dość ciemny. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:blue,red",
        "text": {
          "uk": "Тобі знадобляться синя і червона фарби.",
          "en": "You’ll need blue and red paint.",
          "pl": "Przydadzą ci się farby: niebieska i czerwona."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Три краплі синьої і одна крапля червоної.",
          "en": "Three drops of blue and one drop of red.",
          "pl": "Trzy krople niebieskiej i jedna kropla czerwonej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Опівночі небо не зовсім чорне: воно темно-синє, і на ньому видно зорі.",
          "en": "At midnight the sky is not quite black: it is deep blue, with stars on it.",
          "pl": "O północy niebo nie jest całkiem czarne: jest granatowe, z gwiazdami."
        }
      }
    ]
  },
  {
    "id": "T0084",
    "key": "mix:goldenBrown",
    "level": 14,
    "category": "yellows",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби золотисто-коричневий колір.",
      "en": "Mix golden brown paint.",
      "pl": "Zrób kolor złotobrązowy."
    },
    "payload": {
      "target": {
        "color": "goldenBrown",
        "name": {
          "uk": "Золотисто-коричневий",
          "en": "golden brown",
          "pl": "złotobrązowy"
        },
        "hex": "#8F6133",
        "glitter": null,
        "emoji": "🥐"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "brown"
      ],
      "glitters": [],
      "recipe": {
        "yellow": 1,
        "brown": 3
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею.",
          "en": "The sample is calm, not too bright. Compare it with your bowl.",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:brown,yellow",
        "text": {
          "uk": "Тобі знадобляться коричнева і жовта фарби.",
          "en": "You’ll need brown and yellow paint.",
          "pl": "Przydadzą ci się farby: brązowa i żółta."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Три краплі коричневої і одна крапля жовтої.",
          "en": "Three drops of brown and one drop of yellow.",
          "pl": "Trzy krople brązowej i jedna kropla żółtej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Хліб і круасани в печі стають золотисто-коричневими, бо від жару змінюються цукри й білки тіста.",
          "en": "Bread and croissants turn golden brown in the oven as the heat changes the sugars in the dough.",
          "pl": "Chleb i rogaliki w piecu robią się złotobrązowe, bo żar zmienia cukry w cieście."
        }
      }
    ]
  },
  {
    "id": "T0085",
    "key": "mix:copperBrown",
    "level": 14,
    "category": "yellows",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби мідно-коричневий колір.",
      "en": "Mix copper brown paint.",
      "pl": "Zrób kolor miedzianobrązowy."
    },
    "payload": {
      "target": {
        "color": "copperBrown",
        "name": {
          "uk": "Мідно-коричневий",
          "en": "copper brown",
          "pl": "miedzianobrązowy"
        },
        "hex": "#966750",
        "glitter": null,
        "emoji": "🐕"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "brown"
      ],
      "glitters": [],
      "recipe": {
        "white": 1,
        "brown": 3
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею.",
          "en": "The sample is calm, not too bright. Compare it with your bowl.",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:brown,white",
        "text": {
          "uk": "Тобі знадобляться коричнева і біла фарби.",
          "en": "You’ll need brown and white paint.",
          "pl": "Przydadzą ci się farby: brązowa i biała."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Три краплі коричневої і одна крапля білої.",
          "en": "Three drops of brown and one drop of white.",
          "pl": "Trzy krople brązowej i jedna kropla białej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Мідно-коричневу шерсть має ірландський сетер — собака з довгими вухами.",
          "en": "The Irish setter, a dog with long ears, has a copper-brown coat.",
          "pl": "Seter irlandzki, pies o długich uszach, ma miedzianobrązową sierść."
        }
      }
    ]
  }
]
```

## Рівень 15 — темно-оливковий, вохра, нефритовий… (завдання T0086–T0090)

```json
[
  {
    "id": "T0086",
    "key": "mix:darkOlive",
    "level": 15,
    "category": "greens",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби темно-оливковий колір.",
      "en": "Mix dark olive paint.",
      "pl": "Zrób kolor ciemnooliwkowy."
    },
    "payload": {
      "target": {
        "color": "darkOlive",
        "name": {
          "uk": "Темно-оливковий",
          "en": "dark olive",
          "pl": "ciemnooliwkowy"
        },
        "hex": "#536637",
        "glitter": null,
        "emoji": "🐢"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green"
      ],
      "glitters": [],
      "recipe": {
        "yellow": 1,
        "blue": 1,
        "black": 2
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею.",
          "en": "The sample is calm, not too bright. Compare it with your bowl.",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:black,yellow,blue",
        "text": {
          "uk": "Тобі знадобляться чорна, жовта і синя фарби.",
          "en": "You’ll need black, yellow and blue paint.",
          "pl": "Przydadzą ci się farby: czarna, żółta i niebieska."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Дві краплі чорної, одна крапля жовтої і одна крапля синьої.",
          "en": "Two drops of black, one drop of yellow and one drop of blue.",
          "pl": "Dwie krople czarnej, jedna kropla żółtej i jedna kropla niebieskiej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Багато черепах темно-оливкові, тож на дні ставка їх не помітно.",
          "en": "Many turtles are dark olive, so you cannot spot them at the bottom of a pond.",
          "pl": "Wiele żółwi jest ciemnooliwkowych, więc na dnie stawu ich nie widać."
        }
      }
    ]
  },
  {
    "id": "T0087",
    "key": "mix:ochre",
    "level": 15,
    "category": "yellows",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби вохру.",
      "en": "Mix ochre paint.",
      "pl": "Zrób kolor ochrowy."
    },
    "payload": {
      "target": {
        "color": "ochre",
        "name": {
          "uk": "Вохра",
          "en": "ochre",
          "pl": "ochrowy"
        },
        "hex": "#D37E34",
        "glitter": null,
        "emoji": "🪨"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green"
      ],
      "glitters": [],
      "recipe": {
        "red": 1,
        "yellow": 2,
        "black": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею.",
          "en": "The sample is calm, not too bright. Compare it with your bowl.",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:yellow,red,black",
        "text": {
          "uk": "Тобі знадобляться жовта, червона і чорна фарби.",
          "en": "You’ll need yellow, red and black paint.",
          "pl": "Przydadzą ci się farby: żółta, czerwona i czarna."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Дві краплі жовтої, одна крапля червоної і одна крапля чорної.",
          "en": "Two drops of yellow, one drop of red and one drop of black.",
          "pl": "Dwie krople żółtej, jedna kropla czerwonej i jedna kropla czarnej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Вохра — це глина з залізом; нею малювали ще перші художники на стінах печер.",
          "en": "Ochre is earth with iron in it; the first artists painted cave walls with it.",
          "pl": "Ochra to glinka z żelazem; malowali nią już pierwsi artyści na ścianach jaskiń."
        }
      }
    ]
  },
  {
    "id": "T0088",
    "key": "mix:jade",
    "level": 15,
    "category": "greens",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби нефритовий колір.",
      "en": "Mix jade paint.",
      "pl": "Zrób kolor nefrytowy."
    },
    "payload": {
      "target": {
        "color": "jade",
        "name": {
          "uk": "Нефритовий",
          "en": "jade",
          "pl": "nefrytowy"
        },
        "hex": "#4B9261",
        "glitter": null,
        "emoji": "🗿"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green"
      ],
      "glitters": [],
      "recipe": {
        "yellow": 1,
        "blue": 2,
        "white": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею.",
          "en": "The sample is calm, not too bright. Compare it with your bowl.",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:blue,yellow,white",
        "text": {
          "uk": "Тобі знадобляться синя, жовта і біла фарби.",
          "en": "You’ll need blue, yellow and white paint.",
          "pl": "Przydadzą ci się farby: niebieska, żółta i biała."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Дві краплі синьої, одна крапля жовтої і одна крапля білої.",
          "en": "Two drops of blue, one drop of yellow and one drop of white.",
          "pl": "Dwie krople niebieskiej, jedna kropla żółtej i jedna kropla białej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "У Китаї з нефриту здавна вирізають прикраси та фігурки; цей камінь дуже міцний.",
          "en": "In China people have carved jewellery and figures from jade for thousands of years; it is a very tough stone.",
          "pl": "W Chinach od dawna rzeźbi się z nefrytu ozdoby i figurki; to bardzo wytrzymały kamień."
        }
      }
    ]
  },
  {
    "id": "T0089",
    "key": "mix:crimson",
    "level": 15,
    "category": "reds",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби багряний колір.",
      "en": "Mix crimson paint.",
      "pl": "Zrób kolor szkarłatny."
    },
    "payload": {
      "target": {
        "color": "crimson",
        "name": {
          "uk": "Багряний",
          "en": "crimson",
          "pl": "szkarłatny"
        },
        "hex": "#BB3C40",
        "glitter": null,
        "emoji": "🍁"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "brown"
      ],
      "glitters": [],
      "recipe": {
        "red": 2,
        "yellow": 1,
        "black": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок яскравий і соковитий. Порівняй його зі своєю чашею.",
          "en": "The sample is bright and bold. Compare it with your bowl.",
          "pl": "Wzór jest jaskrawy i soczysty. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:red,yellow,black",
        "text": {
          "uk": "Тобі знадобляться червона, жовта і чорна фарби.",
          "en": "You’ll need red, yellow and black paint.",
          "pl": "Przydadzą ci się farby: czerwona, żółta i czarna."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Дві краплі червоної, одна крапля жовтої і одна крапля чорної.",
          "en": "Two drops of red, one drop of yellow and one drop of black.",
          "pl": "Dwie krople czerwonej, jedna kropla żółtej i jedna kropla czarnej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Восени клен багряніє: зелена фарба в листі зникає, і з’являється червона.",
          "en": "In autumn maple leaves turn crimson: the green fades and red appears.",
          "pl": "Jesienią liście klonu stają się szkarłatne: zieleń znika i pojawia się czerwień."
        }
      }
    ]
  },
  {
    "id": "T0090",
    "key": "mix:khaki",
    "level": 15,
    "category": "greens",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби хакі.",
      "en": "Mix khaki paint.",
      "pl": "Zrób kolor khaki."
    },
    "payload": {
      "target": {
        "color": "khaki",
        "name": {
          "uk": "Хакі",
          "en": "khaki",
          "pl": "khaki"
        },
        "hex": "#7C7851",
        "glitter": null,
        "emoji": "🦎"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "violet"
      ],
      "glitters": [],
      "recipe": {
        "yellow": 1,
        "blue": 1,
        "violet": 2
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею.",
          "en": "The sample is calm, not too bright. Compare it with your bowl.",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:violet,yellow,blue",
        "text": {
          "uk": "Тобі знадобляться фіолетова, жовта і синя фарби.",
          "en": "You’ll need purple, yellow and blue paint.",
          "pl": "Przydadzą ci się farby: fioletowa, żółta i niebieska."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Дві краплі фіолетової, одна крапля жовтої і одна крапля синьої.",
          "en": "Two drops of purple, one drop of yellow and one drop of blue.",
          "pl": "Dwie krople fioletowej, jedna kropla żółtej i jedna kropla niebieskiej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "«Хакі» мовою гінді означає «кольору пилу».",
          "en": "“Khaki” comes from a Hindi word meaning “dust-colored”.",
          "pl": "„Khaki” pochodzi od słowa w hindi, które znaczy „koloru kurzu”."
        }
      }
    ]
  }
]
```

## Рівень 16 — крокус, теракотовий, гіацинтовий… (завдання T0091–T0096)

```json
[
  {
    "id": "T0091",
    "key": "mix:crocus",
    "level": 16,
    "category": "purples",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби колір крокусу.",
      "en": "Mix crocus paint.",
      "pl": "Zrób kolor krokusowy."
    },
    "payload": {
      "target": {
        "color": "crocus",
        "name": {
          "uk": "Крокус",
          "en": "crocus",
          "pl": "krokusowy"
        },
        "hex": "#9E8ECC",
        "glitter": null,
        "emoji": "🌸"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "cyan"
      ],
      "glitters": [],
      "recipe": {
        "red": 1,
        "white": 2,
        "cyan": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею.",
          "en": "The sample is calm, not too bright. Compare it with your bowl.",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,red,cyan",
        "text": {
          "uk": "Тобі знадобляться біла, червона і ціанова фарби.",
          "en": "You’ll need white, red and cyan paint.",
          "pl": "Przydadzą ci się farby: biała, czerwona i cyjanowa."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Дві краплі білої, одна крапля червоної і одна крапля ціанової.",
          "en": "Two drops of white, one drop of red and one drop of cyan.",
          "pl": "Dwie krople białej, jedna kropla czerwonej i jedna kropla cyjanowej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Крокуси часто розквітають, коли ще лежить сніг.",
          "en": "Crocuses often bloom while snow is still on the ground.",
          "pl": "Krokusy często zakwitają, gdy jeszcze leży śnieg."
        }
      }
    ]
  },
  {
    "id": "T0092",
    "key": "mix:terracotta",
    "level": 16,
    "category": "reds",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби теракотовий колір.",
      "en": "Mix terracotta paint.",
      "pl": "Zrób kolor terakotowy."
    },
    "payload": {
      "target": {
        "color": "terracotta",
        "name": {
          "uk": "Теракотовий",
          "en": "terracotta",
          "pl": "terakotowy"
        },
        "hex": "#C15B3D",
        "glitter": null,
        "emoji": "🏺"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "orange"
      ],
      "glitters": [],
      "recipe": {
        "red": 1,
        "black": 1,
        "orange": 2
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею.",
          "en": "The sample is calm, not too bright. Compare it with your bowl.",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:orange,red,black",
        "text": {
          "uk": "Тобі знадобляться помаранчева, червона і чорна фарби.",
          "en": "You’ll need orange, red and black paint.",
          "pl": "Przydadzą ci się farby: pomarańczowa, czerwona i czarna."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Дві краплі помаранчевої, одна крапля червоної і одна крапля чорної.",
          "en": "Two drops of orange, one drop of red and one drop of black.",
          "pl": "Dwie krople pomarańczowej, jedna kropla czerwonej i jedna kropla czarnej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "«Теракота» італійською означає «печена земля» — так звуть посуд і фігурки з обпаленої глини.",
          "en": "“Terracotta” is Italian for “baked earth” — pots and figures made of fired clay.",
          "pl": "„Terakota” po włosku znaczy „pieczona ziemia” — tak nazywa się naczynia z wypalanej gliny."
        }
      }
    ]
  },
  {
    "id": "T0093",
    "key": "mix:hyacinth",
    "level": 16,
    "category": "blues",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби гіацинтовий колір.",
      "en": "Mix hyacinth paint.",
      "pl": "Zrób kolor hiacyntowy."
    },
    "payload": {
      "target": {
        "color": "hyacinth",
        "name": {
          "uk": "Гіацинтовий",
          "en": "hyacinth",
          "pl": "hiacyntowy"
        },
        "hex": "#5F52C2",
        "glitter": null,
        "emoji": "🪻"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "magenta"
      ],
      "glitters": [],
      "recipe": {
        "blue": 2,
        "white": 1,
        "magenta": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок яскравий і соковитий. Порівняй його зі своєю чашею.",
          "en": "The sample is bright and bold. Compare it with your bowl.",
          "pl": "Wzór jest jaskrawy i soczysty. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:blue,white,magenta",
        "text": {
          "uk": "Тобі знадобляться синя, біла і пурпурова фарби.",
          "en": "You’ll need blue, white and magenta paint.",
          "pl": "Przydadzą ci się farby: niebieska, biała i purpurowa."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Дві краплі синьої, одна крапля білої і одна крапля пурпурової.",
          "en": "Two drops of blue, one drop of white and one drop of magenta.",
          "pl": "Dwie krople niebieskiej, jedna kropla białej i jedna kropla purpurowej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Гіацинти цвітуть навесні й пахнуть так сильно, що аромат чути на всю кімнату.",
          "en": "Hyacinths bloom in spring and smell so strong that the scent fills the whole room.",
          "pl": "Hiacynty kwitną wiosną i pachną tak mocno, że zapach czuć w całym pokoju."
        }
      }
    ]
  },
  {
    "id": "T0094",
    "key": "mix:feathergrass",
    "level": 16,
    "category": "grays",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби колір ковили.",
      "en": "Mix feather grass paint.",
      "pl": "Zrób kolor ostnicowy."
    },
    "payload": {
      "target": {
        "color": "feathergrass",
        "name": {
          "uk": "Ковила",
          "en": "feather grass",
          "pl": "ostnicowy"
        },
        "hex": "#E2CBBB",
        "glitter": null,
        "emoji": "🌾"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "brown"
      ],
      "glitters": [],
      "recipe": {
        "white": 2,
        "brown": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок світлий і ніжний. Порівняй його зі своєю чашею.",
          "en": "The sample is light and soft. Compare it with your bowl.",
          "pl": "Wzór jest jasny i delikatny. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,brown",
        "text": {
          "uk": "Тобі знадобляться біла і коричнева фарби.",
          "en": "You’ll need white and brown paint.",
          "pl": "Przydadzą ci się farby: biała i brązowa."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Дві краплі білої і одна крапля коричневої.",
          "en": "Two drops of white and one drop of brown.",
          "pl": "Dwie krople białej i jedna kropla brązowej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Ковила — степова трава з довгими пухнастими остюками; у степу вона хвилюється, як море.",
          "en": "Feather grass is a steppe grass with long fluffy bristles that wave like the sea.",
          "pl": "Ostnica to stepowa trawa z długimi puszystymi ośćmi, która faluje jak morze."
        }
      }
    ]
  },
  {
    "id": "T0095",
    "key": "mix:amaranth",
    "level": 16,
    "category": "reds",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби амарантовий колір.",
      "en": "Mix amaranth paint.",
      "pl": "Zrób kolor amarantowy."
    },
    "payload": {
      "target": {
        "color": "amaranth",
        "name": {
          "uk": "Амарантовий",
          "en": "amaranth",
          "pl": "amarantowy"
        },
        "hex": "#DA304F",
        "glitter": null,
        "emoji": "🌾"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "magenta"
      ],
      "glitters": [],
      "recipe": {
        "yellow": 1,
        "magenta": 3
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок яскравий і соковитий. Порівняй його зі своєю чашею.",
          "en": "The sample is bright and bold. Compare it with your bowl.",
          "pl": "Wzór jest jaskrawy i soczysty. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:magenta,yellow",
        "text": {
          "uk": "Тобі знадобляться пурпурова і жовта фарби.",
          "en": "You’ll need magenta and yellow paint.",
          "pl": "Przydadzą ci się farby: purpurowa i żółta."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Три краплі пурпурової і одна крапля жовтої.",
          "en": "Three drops of magenta and one drop of yellow.",
          "pl": "Trzy krople purpurowej i jedna kropla żółtej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Амарант — рослина з пухнастими червоними китицями; її насіння їдять, як крупу.",
          "en": "Amaranth is a plant with fluffy red tassels; its seeds are eaten like a grain.",
          "pl": "Amarantus to roślina z puszystymi czerwonymi kłosami; jej nasiona je się jak kaszę."
        }
      }
    ]
  },
  {
    "id": "T0096",
    "key": "mix:petrel",
    "level": 16,
    "category": "blues",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби петрель.",
      "en": "Mix petrel blue paint.",
      "pl": "Zrób kolor petrelowy."
    },
    "payload": {
      "target": {
        "color": "petrel",
        "name": {
          "uk": "Петрель",
          "en": "petrel blue",
          "pl": "petrelowy"
        },
        "hex": "#225667",
        "glitter": null,
        "emoji": "🐦"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "orange"
      ],
      "glitters": [],
      "recipe": {
        "blue": 3,
        "orange": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок темнуватий. Порівняй його зі своєю чашею.",
          "en": "The sample is rather dark. Compare it with your bowl.",
          "pl": "Wzór jest dość ciemny. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:blue,orange",
        "text": {
          "uk": "Тобі знадобляться синя і помаранчева фарби.",
          "en": "You’ll need blue and orange paint.",
          "pl": "Przydadzą ci się farby: niebieska i pomarańczowa."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Три краплі синьої і одна крапля помаранчевої.",
          "en": "Three drops of blue and one drop of orange.",
          "pl": "Trzy krople niebieskiej i jedna kropla pomarańczowej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Петрель — так англійською звуть буревісника, морського птаха, що літає над хвилями.",
          "en": "A petrel is a seabird that flies low over the waves.",
          "pl": "Petrel to ptak morski, który lata nisko nad falami."
        }
      }
    ]
  }
]
```

## Рівень 17 — мусон, свинцевий, майоліка… (завдання T0097–T0101)

```json
[
  {
    "id": "T0097",
    "key": "mix:monsoon",
    "level": 17,
    "category": "grays",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби колір мусону.",
      "en": "Mix monsoon gray paint.",
      "pl": "Zrób kolor monsunowy."
    },
    "payload": {
      "target": {
        "color": "monsoon",
        "name": {
          "uk": "Мусон",
          "en": "monsoon gray",
          "pl": "monsunowy"
        },
        "hex": "#7B9195",
        "glitter": null,
        "emoji": "🌦️"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "brown"
      ],
      "glitters": [],
      "recipe": {
        "blue": 1,
        "white": 1,
        "brown": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок сіруватий, зовсім не яскравий. Порівняй його зі своєю чашею.",
          "en": "The sample is grayish, not bright at all. Compare it with your bowl.",
          "pl": "Wzór jest szarawy, wcale nie jaskrawy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:blue,white,brown",
        "text": {
          "uk": "Тобі знадобляться синя, біла і коричнева фарби.",
          "en": "You’ll need blue, white and brown paint.",
          "pl": "Przydadzą ci się farby: niebieska, biała i brązowa."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Одна крапля синьої, одна крапля білої і одна крапля коричневої.",
          "en": "One drop of blue, one drop of white and one drop of brown.",
          "pl": "Jedna kropla niebieskiej, jedna kropla białej i jedna kropla brązowej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Мусон — вітер, що двічі на рік змінює напрям і приносить дощі.",
          "en": "A monsoon is a wind that changes direction twice a year and brings rain.",
          "pl": "Monsun to wiatr, który dwa razy w roku zmienia kierunek i przynosi deszcze."
        }
      }
    ]
  },
  {
    "id": "T0098",
    "key": "mix:lead",
    "level": 17,
    "category": "grays",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби свинцевий колір.",
      "en": "Mix lead gray paint.",
      "pl": "Zrób kolor ołowiany."
    },
    "payload": {
      "target": {
        "color": "lead",
        "name": {
          "uk": "Свинцевий",
          "en": "lead gray",
          "pl": "ołowiany"
        },
        "hex": "#606F79",
        "glitter": null,
        "emoji": "🌧️"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "violet"
      ],
      "glitters": [],
      "recipe": {
        "blue": 1,
        "white": 1,
        "black": 2
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок сіруватий, зовсім не яскравий. Порівняй його зі своєю чашею.",
          "en": "The sample is grayish, not bright at all. Compare it with your bowl.",
          "pl": "Wzór jest szarawy, wcale nie jaskrawy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:black,blue,white",
        "text": {
          "uk": "Тобі знадобляться чорна, синя і біла фарби.",
          "en": "You’ll need black, blue and white paint.",
          "pl": "Przydadzą ci się farby: czarna, niebieska i biała."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Дві краплі чорної, одна крапля синьої і одна крапля білої.",
          "en": "Two drops of black, one drop of blue and one drop of white.",
          "pl": "Dwie krople czarnej, jedna kropla niebieskiej i jedna kropla białej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Свинцевими звуть важкі сірі хмари перед дощем.",
          "en": "Heavy gray clouds before rain are often called leaden.",
          "pl": "Ciężkie szare chmury przed deszczem nazywa się ołowianymi."
        }
      }
    ]
  },
  {
    "id": "T0099",
    "key": "mix:majolica",
    "level": 17,
    "category": "blues",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби колір майоліки.",
      "en": "Mix majolica blue paint.",
      "pl": "Zrób kolor majoliki."
    },
    "payload": {
      "target": {
        "color": "majolica",
        "name": {
          "uk": "Майоліка",
          "en": "majolica blue",
          "pl": "kolor majoliki"
        },
        "hex": "#4473AF",
        "glitter": null,
        "emoji": "🏺"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "violet"
      ],
      "glitters": [],
      "recipe": {
        "blue": 2,
        "white": 1,
        "black": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею.",
          "en": "The sample is calm, not too bright. Compare it with your bowl.",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:blue,white,black",
        "text": {
          "uk": "Тобі знадобляться синя, біла і чорна фарби.",
          "en": "You’ll need blue, white and black paint.",
          "pl": "Przydadzą ci się farby: niebieska, biała i czarna."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Дві краплі синьої, одна крапля білої і одна крапля чорної.",
          "en": "Two drops of blue, one drop of white and one drop of black.",
          "pl": "Dwie krople niebieskiej, jedna kropla białej i jedna kropla czarnej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Майоліка — глиняний посуд під кольоровою глазур’ю; назва пішла від острова Мальорка.",
          "en": "Majolica is pottery with colored glaze; its name comes from the island of Majorca.",
          "pl": "Majolika to naczynia z kolorowym szkliwem; nazwa pochodzi od wyspy Majorki."
        }
      }
    ]
  },
  {
    "id": "T0100",
    "key": "mix:chromeGreen",
    "level": 17,
    "category": "greens",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби хромовий зелений колір.",
      "en": "Mix chrome green paint.",
      "pl": "Zrób zieleń chromową."
    },
    "payload": {
      "target": {
        "color": "chromeGreen",
        "name": {
          "uk": "Хромовий зелений",
          "en": "chrome green",
          "pl": "zieleń chromowa"
        },
        "hex": "#356F48",
        "glitter": null,
        "emoji": "🎨"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green"
      ],
      "glitters": [],
      "recipe": {
        "yellow": 1,
        "blue": 2,
        "black": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею.",
          "en": "The sample is calm, not too bright. Compare it with your bowl.",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:blue,yellow,black",
        "text": {
          "uk": "Тобі знадобляться синя, жовта і чорна фарби.",
          "en": "You’ll need blue, yellow and black paint.",
          "pl": "Przydadzą ci się farby: niebieska, żółta i czarna."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Дві краплі синьої, одна крапля жовтої і одна крапля чорної.",
          "en": "Two drops of blue, one drop of yellow and one drop of black.",
          "pl": "Dwie krople niebieskiej, jedna kropla żółtej i jedna kropla czarnej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Цю фарбу роблять з хрому — того самого металу, що дає зелений колір смарагдам.",
          "en": "This paint is made with chromium — the same metal that makes emeralds green.",
          "pl": "Tę farbę robi się z chromu — tego samego metalu, który barwi szmaragdy."
        }
      }
    ]
  },
  {
    "id": "T0101",
    "key": "mix:laurel",
    "level": 17,
    "category": "greens",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби лавровий колір.",
      "en": "Mix laurel green paint.",
      "pl": "Zrób kolor laurowy."
    },
    "payload": {
      "target": {
        "color": "laurel",
        "name": {
          "uk": "Лавровий",
          "en": "laurel green",
          "pl": "laurowy"
        },
        "hex": "#B0C09A",
        "glitter": null,
        "emoji": "🌿"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "orange"
      ],
      "glitters": [],
      "recipe": {
        "blue": 1,
        "white": 2,
        "orange": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею.",
          "en": "The sample is calm, not too bright. Compare it with your bowl.",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,blue,orange",
        "text": {
          "uk": "Тобі знадобляться біла, синя і помаранчева фарби.",
          "en": "You’ll need white, blue and orange paint.",
          "pl": "Przydadzą ci się farby: biała, niebieska i pomarańczowa."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Дві краплі білої, одна крапля синьої і одна крапля помаранчевої.",
          "en": "Two drops of white, one drop of blue and one drop of orange.",
          "pl": "Dwie krople białej, jedna kropla niebieskiej i jedna kropla pomarańczowej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "У Давній Греції переможців змагань нагороджували вінком з лаврового листя.",
          "en": "In ancient Greece winners of contests were crowned with a wreath of laurel leaves.",
          "pl": "W starożytnej Grecji zwycięzców nagradzano wieńcem z liści laurowych."
        }
      }
    ]
  }
]
```

## Рівень 18 — вишневий, морквяний, трав’яний… (завдання T0102–T0107)

```json
[
  {
    "id": "T0102",
    "key": "mix:cherry",
    "level": 18,
    "category": "reds",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби вишневий колір.",
      "en": "Mix cherry red paint.",
      "pl": "Zrób kolor wiśniowy."
    },
    "payload": {
      "target": {
        "color": "cherry",
        "name": {
          "uk": "Вишневий",
          "en": "cherry red",
          "pl": "wiśniowy"
        },
        "hex": "#902656",
        "glitter": null,
        "emoji": "🍒"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black"
      ],
      "glitters": [],
      "recipe": {
        "red": 3,
        "black": 2
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок темнуватий. Порівняй його зі своєю чашею.",
          "en": "The sample is rather dark. Compare it with your bowl.",
          "pl": "Wzór jest dość ciemny. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:red,black",
        "text": {
          "uk": "Тобі знадобляться червона і чорна фарби.",
          "en": "You’ll need red and black paint.",
          "pl": "Przydadzą ci się farby: czerwona i czarna."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Три краплі червоної і дві краплі чорної.",
          "en": "Three drops of red and two drops of black.",
          "pl": "Trzy krople czerwonej i dwie krople czarnej."
        }
      }
    ],
    "facts": [
      {
        "own": true,
        "text": {
          "uk": "Вишня — символ України: «садок вишневий коло хати» написав Тарас Шевченко.",
          "en": "Cherry trees bloom with white or pink flowers in spring, and the fruit ripens in early summer.",
          "pl": "Wiśnie kwitną wiosną na biało, a owoce dojrzewają na początku lata."
        }
      }
    ]
  },
  {
    "id": "T0103",
    "key": "mix:carrot",
    "level": 18,
    "category": "reds",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби морквяний колір.",
      "en": "Mix carrot orange paint.",
      "pl": "Zrób kolor marchewkowy."
    },
    "payload": {
      "target": {
        "color": "carrot",
        "name": {
          "uk": "Морквяний",
          "en": "carrot orange",
          "pl": "marchewkowy"
        },
        "hex": "#FF6F31",
        "glitter": null,
        "emoji": "🥕"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black"
      ],
      "glitters": [],
      "recipe": {
        "red": 2,
        "yellow": 3
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок яскравий і соковитий. Порівняй його зі своєю чашею.",
          "en": "The sample is bright and bold. Compare it with your bowl.",
          "pl": "Wzór jest jaskrawy i soczysty. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:yellow,red",
        "text": {
          "uk": "Тобі знадобляться жовта і червона фарби.",
          "en": "You’ll need yellow and red paint.",
          "pl": "Przydadzą ci się farby: żółta i czerwona."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Три краплі жовтої і дві краплі червоної.",
          "en": "Three drops of yellow and two drops of red.",
          "pl": "Trzy krople żółtej i dwie krople czerwonej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Колись морква була фіолетовою і жовтою, а помаранчевою її зробили садівники.",
          "en": "Long ago carrots were purple and yellow; gardeners bred the orange ones.",
          "pl": "Dawniej marchew była fioletowa i żółta, a pomarańczową wyhodowali ogrodnicy."
        }
      }
    ]
  },
  {
    "id": "T0104",
    "key": "mix:grass",
    "level": 18,
    "category": "greens",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби трав’яний колір.",
      "en": "Mix grass green paint.",
      "pl": "Zrób kolor trawiasty."
    },
    "payload": {
      "target": {
        "color": "grass",
        "name": {
          "uk": "Трав’яний",
          "en": "grass green",
          "pl": "trawiasty"
        },
        "hex": "#88B237",
        "glitter": null,
        "emoji": "🌱"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black"
      ],
      "glitters": [],
      "recipe": {
        "yellow": 3,
        "blue": 2
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок яскравий і соковитий. Порівняй його зі своєю чашею.",
          "en": "The sample is bright and bold. Compare it with your bowl.",
          "pl": "Wzór jest jaskrawy i soczysty. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:yellow,blue",
        "text": {
          "uk": "Тобі знадобляться жовта і синя фарби.",
          "en": "You’ll need yellow and blue paint.",
          "pl": "Przydadzą ci się farby: żółta i niebieska."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Три краплі жовтої і дві краплі синьої.",
          "en": "Three drops of yellow and two drops of blue.",
          "pl": "Trzy krople żółtej i dwie krople niebieskiej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Трава росте від самого низу, тому її можна косити знову й знову.",
          "en": "Grass grows from the bottom, so it can be mown again and again.",
          "pl": "Trawa rośnie od samego dołu, dlatego można ją kosić wiele razy."
        }
      }
    ]
  },
  {
    "id": "T0105",
    "key": "mix:cream",
    "level": 18,
    "category": "yellows",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби кремовий колір.",
      "en": "Mix cream paint.",
      "pl": "Zrób kolor kremowy."
    },
    "payload": {
      "target": {
        "color": "cream",
        "name": {
          "uk": "Кремовий",
          "en": "cream",
          "pl": "kremowy"
        },
        "hex": "#FFE6C0",
        "glitter": null,
        "emoji": "🍦"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "orange"
      ],
      "glitters": [
        "silver"
      ],
      "recipe": {
        "white": 4,
        "orange": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок світлий і ніжний. Порівняй його зі своєю чашею.",
          "en": "The sample is light and soft. Compare it with your bowl.",
          "pl": "Wzór jest jasny i delikatny. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,orange",
        "text": {
          "uk": "Тобі знадобляться біла і помаранчева фарби.",
          "en": "You’ll need white and orange paint.",
          "pl": "Przydadzą ci się farby: biała i pomarańczowa."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Чотири краплі білої і одна крапля помаранчевої.",
          "en": "Four drops of white and one drop of orange.",
          "pl": "Cztery krople białej i jedna kropla pomarańczowej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Вершки жовтуваті, бо корови їдять траву, а в ній є жовта речовина — каротин.",
          "en": "Cream is a little yellow because cows eat grass, which holds a yellow substance called carotene.",
          "pl": "Śmietanka jest żółtawa, bo krowy jedzą trawę, a w niej jest żółty karoten."
        }
      }
    ]
  },
  {
    "id": "T0106",
    "key": "mix:silver",
    "level": 18,
    "category": "grays",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби сріблястий колір.",
      "en": "Mix silver paint.",
      "pl": "Zrób kolor srebrny."
    },
    "payload": {
      "target": {
        "color": "silver",
        "name": {
          "uk": "Сріблястий",
          "en": "silver",
          "pl": "srebrny"
        },
        "hex": "#BFC0BF",
        "glitter": "silver",
        "emoji": "🥄"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black"
      ],
      "glitters": [
        "silver"
      ],
      "recipe": {
        "white": 3,
        "black": 2
      },
      "glitter": "silver",
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок світлий і ніжний. Порівняй його зі своєю чашею. І він блищить!",
          "en": "The sample is light and soft. Compare it with your bowl. And it sparkles!",
          "pl": "Wzór jest jasny i delikatny. Porównaj go ze swoją miską. I błyszczy!"
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,black,glitter:silver",
        "text": {
          "uk": "Тобі знадобляться біла і чорна фарби. І ще срібний блиск.",
          "en": "You’ll need white and black paint. And silver glitter too.",
          "pl": "Przydadzą ci się farby: biała i czarna. I jeszcze srebrny brokat."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Три краплі білої і дві краплі чорної. А потім — срібний блиск.",
          "en": "Three drops of white and two drops of black. Then add silver glitter.",
          "pl": "Trzy krople białej i dwie krople czarnej. A potem srebrny brokat."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Срібло відбиває світло найкраще з усіх металів, тому з нього колись робили дзеркала.",
          "en": "Silver reflects light better than any other metal, so mirrors were once made with it.",
          "pl": "Srebro odbija światło najlepiej ze wszystkich metali, dlatego robiono z niego lustra."
        }
      }
    ]
  },
  {
    "id": "T0107",
    "key": "mix:peach",
    "level": 18,
    "category": "reds",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби персиковий колір.",
      "en": "Mix peach paint.",
      "pl": "Zrób kolor brzoskwiniowy."
    },
    "payload": {
      "target": {
        "color": "peach",
        "name": {
          "uk": "Персиковий",
          "en": "peach",
          "pl": "brzoskwiniowy"
        },
        "hex": "#FFAD8F",
        "glitter": null,
        "emoji": "🍑"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black"
      ],
      "glitters": [
        "silver"
      ],
      "recipe": {
        "red": 1,
        "yellow": 1,
        "white": 3
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок світлий і ніжний. Порівняй його зі своєю чашею.",
          "en": "The sample is light and soft. Compare it with your bowl.",
          "pl": "Wzór jest jasny i delikatny. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,red,yellow",
        "text": {
          "uk": "Тобі знадобляться біла, червона і жовта фарби.",
          "en": "You’ll need white, red and yellow paint.",
          "pl": "Przydadzą ci się farby: biała, czerwona i żółta."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Три краплі білої, одна крапля червоної і одна крапля жовтої.",
          "en": "Three drops of white, one drop of red and one drop of yellow.",
          "pl": "Trzy krople białej, jedna kropla czerwonej i jedna kropla żółtej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Шкірка персика вкрита м’яким пушком, а в нектарина вона гладенька.",
          "en": "A peach has soft fuzzy skin, while a nectarine is smooth.",
          "pl": "Skórka brzoskwini jest pokryta meszkiem, a nektarynki — gładka."
        }
      }
    ]
  }
]
```

## Рівень 19 — світло-блакитний, джинсовий, медовий… (завдання T0108–T0113)

```json
[
  {
    "id": "T0108",
    "key": "mix:lightSkyBlue",
    "level": 19,
    "category": "blues",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби світло-блакитний колір.",
      "en": "Mix light sky blue paint.",
      "pl": "Zrób kolor jasnobłękitny."
    },
    "payload": {
      "target": {
        "color": "lightSkyBlue",
        "name": {
          "uk": "Світло-блакитний",
          "en": "light sky blue",
          "pl": "jasnobłękitny"
        },
        "hex": "#BBD0DE",
        "glitter": null,
        "emoji": "🏞️"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black"
      ],
      "glitters": [
        "silver"
      ],
      "recipe": {
        "blue": 1,
        "white": 3,
        "black": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок світлий і ніжний. Порівняй його зі своєю чашею.",
          "en": "The sample is light and soft. Compare it with your bowl.",
          "pl": "Wzór jest jasny i delikatny. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,blue,black",
        "text": {
          "uk": "Тобі знадобляться біла, синя і чорна фарби.",
          "en": "You’ll need white, blue and black paint.",
          "pl": "Przydadzą ci się farby: biała, niebieska i czarna."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Три краплі білої, одна крапля синьої і одна крапля чорної.",
          "en": "Three drops of white, one drop of blue and one drop of black.",
          "pl": "Trzy krople białej, jedna kropla niebieskiej i jedna kropla czarnej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Гірські озера бувають світло-блакитними від дрібного кам’яного пилу у воді.",
          "en": "Mountain lakes can be light blue because of fine rock dust in the water.",
          "pl": "Górskie jeziora bywają jasnobłękitne od drobnego pyłu skalnego w wodzie."
        }
      }
    ]
  },
  {
    "id": "T0109",
    "key": "mix:denim",
    "level": 19,
    "category": "blues",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби джинсовий колір.",
      "en": "Mix denim paint.",
      "pl": "Zrób kolor dżinsowy."
    },
    "payload": {
      "target": {
        "color": "denim",
        "name": {
          "uk": "Джинсовий",
          "en": "denim",
          "pl": "dżinsowy"
        },
        "hex": "#3162B2",
        "glitter": null,
        "emoji": "👖"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black"
      ],
      "glitters": [
        "silver"
      ],
      "recipe": {
        "blue": 3,
        "white": 1,
        "black": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею.",
          "en": "The sample is calm, not too bright. Compare it with your bowl.",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:blue,white,black",
        "text": {
          "uk": "Тобі знадобляться синя, біла і чорна фарби.",
          "en": "You’ll need blue, white and black paint.",
          "pl": "Przydadzą ci się farby: niebieska, biała i czarna."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Три краплі синьої, одна крапля білої і одна крапля чорної.",
          "en": "Three drops of blue, one drop of white and one drop of black.",
          "pl": "Trzy krople niebieskiej, jedna kropla białej i jedna kropla czarnej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Слово «денім» походить від французького міста Нім, де ткали міцну тканину.",
          "en": "“Denim” comes from “de Nîmes” — from the French town of Nîmes, where the strong cloth was woven.",
          "pl": "Słowo „denim” pochodzi od francuskiego miasta Nîmes, gdzie tkano mocny materiał."
        }
      }
    ]
  },
  {
    "id": "T0110",
    "key": "mix:honey",
    "level": 19,
    "category": "yellows",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби медовий колір.",
      "en": "Mix honey paint.",
      "pl": "Zrób kolor miodowy."
    },
    "payload": {
      "target": {
        "color": "honey",
        "name": {
          "uk": "Медовий",
          "en": "honey",
          "pl": "miodowy"
        },
        "hex": "#E2982E",
        "glitter": null,
        "emoji": "🍯"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black"
      ],
      "glitters": [
        "silver"
      ],
      "recipe": {
        "red": 1,
        "yellow": 3,
        "black": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею.",
          "en": "The sample is calm, not too bright. Compare it with your bowl.",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:yellow,red,black",
        "text": {
          "uk": "Тобі знадобляться жовта, червона і чорна фарби.",
          "en": "You’ll need yellow, red and black paint.",
          "pl": "Przydadzą ci się farby: żółta, czerwona i czarna."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Три краплі жовтої, одна крапля червоної і одна крапля чорної.",
          "en": "Three drops of yellow, one drop of red and one drop of black.",
          "pl": "Trzy krople żółtej, jedna kropla czerwonej i jedna kropla czarnej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Мед майже ніколи не псується: його знаходили в давніх єгипетських пірамідах.",
          "en": "Honey almost never goes bad: it has been found in ancient Egyptian pyramids.",
          "pl": "Miód prawie się nie psuje: znaleziono go w starożytnych egipskich piramidach."
        }
      }
    ]
  },
  {
    "id": "T0111",
    "key": "mix:ginger",
    "level": 19,
    "category": "reds",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби рудий колір.",
      "en": "Mix ginger paint.",
      "pl": "Zrób kolor rudy."
    },
    "payload": {
      "target": {
        "color": "ginger",
        "name": {
          "uk": "Рудий",
          "en": "ginger",
          "pl": "rudy"
        },
        "hex": "#D55838",
        "glitter": null,
        "emoji": "🦊"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black"
      ],
      "glitters": [
        "silver"
      ],
      "recipe": {
        "red": 2,
        "yellow": 2,
        "black": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок яскравий і соковитий. Порівняй його зі своєю чашею.",
          "en": "The sample is bright and bold. Compare it with your bowl.",
          "pl": "Wzór jest jaskrawy i soczysty. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:red,yellow,black",
        "text": {
          "uk": "Тобі знадобляться червона, жовта і чорна фарби.",
          "en": "You’ll need red, yellow and black paint.",
          "pl": "Przydadzą ci się farby: czerwona, żółta i czarna."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Дві краплі червоної, дві краплі жовтої і одна крапля чорної.",
          "en": "Two drops of red, two drops of yellow and one drop of black.",
          "pl": "Dwie krople czerwonej, dwie krople żółtej i jedna kropla czarnej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "У рудої лисиці кінчик хвоста часто білий.",
          "en": "A red fox often has a white tip on its tail.",
          "pl": "Ruda lisica ma często biały koniuszek ogona."
        }
      }
    ]
  },
  {
    "id": "T0112",
    "key": "mix:chocolate",
    "level": 19,
    "category": "yellows",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби шоколадний колір.",
      "en": "Mix chocolate paint.",
      "pl": "Zrób kolor czekoladowy."
    },
    "payload": {
      "target": {
        "color": "chocolate",
        "name": {
          "uk": "Шоколадний",
          "en": "chocolate",
          "pl": "czekoladowy"
        },
        "hex": "#5A4134",
        "glitter": null,
        "emoji": "🍫"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black"
      ],
      "glitters": [
        "silver"
      ],
      "recipe": {
        "red": 1,
        "yellow": 1,
        "black": 3
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок темнуватий. Порівняй його зі своєю чашею.",
          "en": "The sample is rather dark. Compare it with your bowl.",
          "pl": "Wzór jest dość ciemny. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:black,red,yellow",
        "text": {
          "uk": "Тобі знадобляться чорна, червона і жовта фарби.",
          "en": "You’ll need black, red and yellow paint.",
          "pl": "Przydadzą ci się farby: czarna, czerwona i żółta."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Три краплі чорної, одна крапля червоної і одна крапля жовтої.",
          "en": "Three drops of black, one drop of red and one drop of yellow.",
          "pl": "Trzy krople czarnej, jedna kropla czerwonej i jedna kropla żółtej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Шоколад роблять з бобів какао, плоди якого ростуть просто на стовбурі дерева.",
          "en": "Chocolate is made from cocoa beans, whose pods grow right on the tree trunk.",
          "pl": "Czekoladę robi się z ziaren kakao, których owoce rosną prosto na pniu drzewa."
        }
      }
    ]
  },
  {
    "id": "T0113",
    "key": "mix:darkBlue",
    "level": 19,
    "category": "blues",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби темно-синій колір.",
      "en": "Mix dark blue paint.",
      "pl": "Zrób kolor granatowy."
    },
    "payload": {
      "target": {
        "color": "darkBlue",
        "name": {
          "uk": "Темно-синій",
          "en": "dark blue",
          "pl": "granatowy"
        },
        "hex": "#333582",
        "glitter": null,
        "emoji": "🌃"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black"
      ],
      "glitters": [
        "silver"
      ],
      "recipe": {
        "red": 1,
        "blue": 3,
        "black": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок темнуватий. Порівняй його зі своєю чашею.",
          "en": "The sample is rather dark. Compare it with your bowl.",
          "pl": "Wzór jest dość ciemny. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:blue,red,black",
        "text": {
          "uk": "Тобі знадобляться синя, червона і чорна фарби.",
          "en": "You’ll need blue, red and black paint.",
          "pl": "Przydadzą ci się farby: niebieska, czerwona i czarna."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Три краплі синьої, одна крапля червоної і одна крапля чорної.",
          "en": "Three drops of blue, one drop of red and one drop of black.",
          "pl": "Trzy krople niebieskiej, jedna kropla czerwonej i jedna kropla czarnej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Чим глибше в море, тим темніша вода: сонячне світло туди майже не доходить.",
          "en": "The deeper you go in the sea, the darker the water: sunlight hardly reaches there.",
          "pl": "Im głębiej w morzu, tym ciemniejsza woda: światło słońca prawie tam nie dociera."
        }
      }
    ]
  }
]
```

## Рівень 20 — бордовий, бежевий, бузковий… (завдання T0114–T0119)

```json
[
  {
    "id": "T0114",
    "key": "mix:bordeaux",
    "level": 20,
    "category": "reds",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби бордовий колір.",
      "en": "Mix burgundy paint.",
      "pl": "Zrób kolor bordowy."
    },
    "payload": {
      "target": {
        "color": "bordeaux",
        "name": {
          "uk": "Бордовий",
          "en": "burgundy",
          "pl": "bordowy"
        },
        "hex": "#8B393F",
        "glitter": null,
        "emoji": "🧣"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black"
      ],
      "glitters": [
        "silver"
      ],
      "recipe": {
        "red": 2,
        "yellow": 1,
        "black": 2
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок темнуватий. Порівняй його зі своєю чашею.",
          "en": "The sample is rather dark. Compare it with your bowl.",
          "pl": "Wzór jest dość ciemny. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:red,black,yellow",
        "text": {
          "uk": "Тобі знадобляться червона, чорна і жовта фарби.",
          "en": "You’ll need red, black and yellow paint.",
          "pl": "Przydadzą ci się farby: czerwona, czarna i żółta."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Дві краплі червоної, дві краплі чорної і одна крапля жовтої.",
          "en": "Two drops of red, two drops of black and one drop of yellow.",
          "pl": "Dwie krople czerwonej, dwie krople czarnej i jedna kropla żółtej."
        }
      }
    ],
    "facts": [
      {
        "own": true,
        "text": {
          "uk": "Назва «бордовий» походить від французького міста Бордо. Схожий колір звуть «бургунді».",
          "en": "The word comes from Burgundy, a region of France. A very similar color is called bordeaux.",
          "pl": "Nazwa „bordowy” pochodzi od francuskiego miasta Bordeaux."
        }
      }
    ]
  },
  {
    "id": "T0115",
    "key": "mix:beige",
    "level": 20,
    "category": "yellows",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби бежевий колір.",
      "en": "Mix beige paint.",
      "pl": "Zrób kolor beżowy."
    },
    "payload": {
      "target": {
        "color": "beige",
        "name": {
          "uk": "Бежевий",
          "en": "beige",
          "pl": "beżowy"
        },
        "hex": "#DFD2AD",
        "glitter": null,
        "emoji": "🥜"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "orange"
      ],
      "glitters": [
        "silver"
      ],
      "recipe": {
        "white": 3,
        "black": 1,
        "orange": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок світлий і ніжний. Порівняй його зі своєю чашею.",
          "en": "The sample is light and soft. Compare it with your bowl.",
          "pl": "Wzór jest jasny i delikatny. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,black,orange",
        "text": {
          "uk": "Тобі знадобляться біла, чорна і помаранчева фарби.",
          "en": "You’ll need white, black and orange paint.",
          "pl": "Przydadzą ci się farby: biała, czarna i pomarańczowa."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Три краплі білої, одна крапля чорної і одна крапля помаранчевої.",
          "en": "Three drops of white, one drop of black and one drop of orange.",
          "pl": "Trzy krople białej, jedna kropla czarnej i jedna kropla pomarańczowej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Слово «беж» прийшло з французької і означало колір невибіленої вовни.",
          "en": "“Beige” is a French word for the color of wool that has not been bleached.",
          "pl": "Słowo „beż” przyszło z francuskiego i oznaczało kolor niebielonej wełny."
        }
      }
    ]
  },
  {
    "id": "T0116",
    "key": "mix:lilac",
    "level": 20,
    "category": "purples",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби бузковий колір.",
      "en": "Mix lilac paint.",
      "pl": "Zrób kolor liliowy."
    },
    "payload": {
      "target": {
        "color": "lilac",
        "name": {
          "uk": "Бузковий",
          "en": "lilac",
          "pl": "liliowy"
        },
        "hex": "#C19EC7",
        "glitter": null,
        "emoji": "🪻"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "violet"
      ],
      "glitters": [
        "silver"
      ],
      "recipe": {
        "white": 2,
        "black": 1,
        "violet": 2
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею.",
          "en": "The sample is calm, not too bright. Compare it with your bowl.",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,violet,black",
        "text": {
          "uk": "Тобі знадобляться біла, фіолетова і чорна фарби.",
          "en": "You’ll need white, purple and black paint.",
          "pl": "Przydadzą ci się farby: biała, fioletowa i czarna."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Дві краплі білої, дві краплі фіолетової і одна крапля чорної.",
          "en": "Two drops of white, two drops of purple and one drop of black.",
          "pl": "Dwie krople białej, dwie krople fioletowej i jedna kropla czarnej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Бузок цвіте наприкінці весни, і серед його квіточок інколи трапляються «щасливі» з п’ятьма пелюстками.",
          "en": "Lilac blooms in late spring; now and then a “lucky” flower with five petals turns up.",
          "pl": "Bez kwitnie późną wiosną, a wśród kwiatków trafiają się „szczęśliwe” z pięcioma płatkami."
        }
      }
    ]
  },
  {
    "id": "T0117",
    "key": "mix:sand",
    "level": 20,
    "category": "yellows",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби пісочний колір.",
      "en": "Mix sand paint.",
      "pl": "Zrób kolor piaskowy."
    },
    "payload": {
      "target": {
        "color": "sand",
        "name": {
          "uk": "Пісочний",
          "en": "sand",
          "pl": "piaskowy"
        },
        "hex": "#D0AF7C",
        "glitter": null,
        "emoji": "🏖️"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "violet"
      ],
      "glitters": [
        "silver"
      ],
      "recipe": {
        "yellow": 1,
        "white": 2,
        "violet": 2
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею.",
          "en": "The sample is calm, not too bright. Compare it with your bowl.",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,violet,yellow",
        "text": {
          "uk": "Тобі знадобляться біла, фіолетова і жовта фарби.",
          "en": "You’ll need white, purple and yellow paint.",
          "pl": "Przydadzą ci się farby: biała, fioletowa i żółta."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Дві краплі білої, дві краплі фіолетової і одна крапля жовтої.",
          "en": "Two drops of white, two drops of purple and one drop of yellow.",
          "pl": "Dwie krople białej, dwie krople fioletowej i jedna kropla żółtej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Пісок — це крихітні шматочки каміння й мушель, які подрібнили вода й вітер.",
          "en": "Sand is tiny bits of rock and shells ground down by water and wind.",
          "pl": "Piasek to malutkie kawałki skał i muszli rozdrobnione przez wodę i wiatr."
        }
      }
    ]
  },
  {
    "id": "T0118",
    "key": "mix:lavender",
    "level": 20,
    "category": "purples",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби лавандовий колір.",
      "en": "Mix lavender paint.",
      "pl": "Zrób kolor lawendowy."
    },
    "payload": {
      "target": {
        "color": "lavender",
        "name": {
          "uk": "Лавандовий",
          "en": "lavender",
          "pl": "lawendowy"
        },
        "hex": "#AB9EDB",
        "glitter": null,
        "emoji": "🪻"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "violet"
      ],
      "glitters": [
        "silver"
      ],
      "recipe": {
        "blue": 1,
        "white": 2,
        "violet": 2
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею.",
          "en": "The sample is calm, not too bright. Compare it with your bowl.",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,violet,blue",
        "text": {
          "uk": "Тобі знадобляться біла, фіолетова і синя фарби.",
          "en": "You’ll need white, purple and blue paint.",
          "pl": "Przydadzą ci się farby: biała, fioletowa i niebieska."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Дві краплі білої, дві краплі фіолетової і одна крапля синьої.",
          "en": "Two drops of white, two drops of purple and one drop of blue.",
          "pl": "Dwie krople białej, dwie krople fioletowej i jedna kropla niebieskiej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Лаванду кладуть у шафу, щоб речі гарно пахли, а міль трималася подалі.",
          "en": "Lavender is put in wardrobes so clothes smell nice and moths stay away.",
          "pl": "Lawendę wkłada się do szafy, żeby ubrania ładnie pachniały, a mole trzymały się z daleka."
        }
      }
    ]
  },
  {
    "id": "T0119",
    "key": "mix:turquoise",
    "level": 20,
    "category": "blues",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби бірюзовий колір.",
      "en": "Mix turquoise paint.",
      "pl": "Zrób kolor turkusowy."
    },
    "payload": {
      "target": {
        "color": "turquoise",
        "name": {
          "uk": "Бірюзовий",
          "en": "turquoise",
          "pl": "turkusowy"
        },
        "hex": "#6FAAAD",
        "glitter": null,
        "emoji": "🐠"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green"
      ],
      "glitters": [
        "silver"
      ],
      "recipe": {
        "blue": 2,
        "white": 2,
        "green": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею.",
          "en": "The sample is calm, not too bright. Compare it with your bowl.",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:blue,white,green",
        "text": {
          "uk": "Тобі знадобляться синя, біла і зелена фарби.",
          "en": "You’ll need blue, white and green paint.",
          "pl": "Przydadzą ci się farby: niebieska, biała i zielona."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Дві краплі синьої, дві краплі білої і одна крапля зеленої.",
          "en": "Two drops of blue, two drops of white and one drop of green.",
          "pl": "Dwie krople niebieskiej, dwie krople białej i jedna kropla zielonej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Бірюза — камінь, який з роками може змінювати колір від блакитного до зеленкуватого.",
          "en": "Turquoise is a stone that can change over the years from sky blue to greenish.",
          "pl": "Turkus to kamień, który z latami może zmieniać kolor z błękitnego na zielonkawy."
        }
      }
    ]
  }
]
```

## Рівень 21 — золотий, суничний, блідо-блакитний… (завдання T0120–T0125)

```json
[
  {
    "id": "T0120",
    "key": "mix:gold",
    "level": 21,
    "category": "yellows",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби золотий колір.",
      "en": "Mix gold paint.",
      "pl": "Zrób kolor złoty."
    },
    "payload": {
      "target": {
        "color": "gold",
        "name": {
          "uk": "Золотий",
          "en": "gold",
          "pl": "złoty"
        },
        "hex": "#D4A127",
        "glitter": "gold",
        "emoji": "👑"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "orange"
      ],
      "glitters": [
        "gold",
        "silver"
      ],
      "recipe": {
        "yellow": 2,
        "black": 1,
        "orange": 2
      },
      "glitter": "gold",
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею. І він блищить!",
          "en": "The sample is calm, not too bright. Compare it with your bowl. And it sparkles!",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską. I błyszczy!"
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:yellow,orange,black,glitter:gold",
        "text": {
          "uk": "Тобі знадобляться жовта, помаранчева і чорна фарби. І ще золотий блиск.",
          "en": "You’ll need yellow, orange and black paint. And gold glitter too.",
          "pl": "Przydadzą ci się farby: żółta, pomarańczowa i czarna. I jeszcze złoty brokat."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Дві краплі жовтої, дві краплі помаранчевої і одна крапля чорної. А потім — золотий блиск.",
          "en": "Two drops of yellow, two drops of orange and one drop of black. Then add gold glitter.",
          "pl": "Dwie krople żółtej, dwie krople pomarańczowej i jedna kropla czarnej. A potem złoty brokat."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Золото не іржавіє: золоті прикраси, яким тисячі років, блищать, як нові.",
          "en": "Gold never rusts: golden jewellery thousands of years old still shines like new.",
          "pl": "Złoto nie rdzewieje: złote ozdoby sprzed tysięcy lat lśnią jak nowe."
        }
      }
    ]
  },
  {
    "id": "T0121",
    "key": "mix:strawberry",
    "level": 21,
    "category": "reds",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби суничний колір.",
      "en": "Mix strawberry paint.",
      "pl": "Zrób kolor poziomkowy."
    },
    "payload": {
      "target": {
        "color": "strawberry",
        "name": {
          "uk": "Суничний",
          "en": "strawberry",
          "pl": "poziomkowy"
        },
        "hex": "#EB264B",
        "glitter": null,
        "emoji": "🍓"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "magenta"
      ],
      "glitters": [
        "gold",
        "silver"
      ],
      "recipe": {
        "red": 4,
        "yellow": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок яскравий і соковитий. Порівняй його зі своєю чашею.",
          "en": "The sample is bright and bold. Compare it with your bowl.",
          "pl": "Wzór jest jaskrawy i soczysty. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:red,yellow",
        "text": {
          "uk": "Тобі знадобляться червона і жовта фарби.",
          "en": "You’ll need red and yellow paint.",
          "pl": "Przydadzą ci się farby: czerwona i żółta."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Чотири краплі червоної і одна крапля жовтої.",
          "en": "Four drops of red and one drop of yellow.",
          "pl": "Cztery krople czerwonej i jedna kropla żółtej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Зернятка суниці — не всередині, а зовні ягідки.",
          "en": "A strawberry carries its seeds on the outside, not inside.",
          "pl": "Poziomka ma pestki na zewnątrz, a nie w środku."
        }
      }
    ]
  },
  {
    "id": "T0122",
    "key": "mix:paleBlue",
    "level": 21,
    "category": "blues",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби блідо-блакитний колір.",
      "en": "Mix pale blue paint.",
      "pl": "Zrób kolor bladoniebieski."
    },
    "payload": {
      "target": {
        "color": "paleBlue",
        "name": {
          "uk": "Блідо-блакитний",
          "en": "pale blue",
          "pl": "bladoniebieski"
        },
        "hex": "#CFE4FB",
        "glitter": null,
        "emoji": "🥚"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "orange"
      ],
      "glitters": [
        "gold",
        "silver"
      ],
      "recipe": {
        "blue": 1,
        "white": 4
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок майже білий — лише ледь-ледь кольоровий. Порівняй його зі своєю чашею.",
          "en": "The sample is almost white, with just a touch of color. Compare it with your bowl.",
          "pl": "Wzór jest prawie biały — tylko odrobinę kolorowy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,blue",
        "text": {
          "uk": "Тобі знадобляться біла і синя фарби.",
          "en": "You’ll need white and blue paint.",
          "pl": "Przydadzą ci się farby: biała i niebieska."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Чотири краплі білої і одна крапля синьої.",
          "en": "Four drops of white and one drop of blue.",
          "pl": "Cztery krople białej i jedna kropla niebieskiej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Яйця шпаків бувають ніжно-блакитними.",
          "en": "Starling eggs are often a soft pale blue.",
          "pl": "Jaja szpaków bywają delikatnie bladoniebieskie."
        }
      }
    ]
  },
  {
    "id": "T0123",
    "key": "mix:olive",
    "level": 21,
    "category": "greens",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби оливковий колір.",
      "en": "Mix olive paint.",
      "pl": "Zrób kolor oliwkowy."
    },
    "payload": {
      "target": {
        "color": "olive",
        "name": {
          "uk": "Оливковий",
          "en": "olive",
          "pl": "oliwkowy"
        },
        "hex": "#7D7F32",
        "glitter": null,
        "emoji": "🫒"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green"
      ],
      "glitters": [
        "gold",
        "silver"
      ],
      "recipe": {
        "yellow": 2,
        "black": 3
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею.",
          "en": "The sample is calm, not too bright. Compare it with your bowl.",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:black,yellow",
        "text": {
          "uk": "Тобі знадобляться чорна і жовта фарби.",
          "en": "You’ll need black and yellow paint.",
          "pl": "Przydadzą ci się farby: czarna i żółta."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Три краплі чорної і дві краплі жовтої.",
          "en": "Three drops of black and two drops of yellow.",
          "pl": "Trzy krople czarnej i dwie krople żółtej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Зелені й чорні оливки ростуть на одному дереві — чорні просто довше дозрівали.",
          "en": "Green and black olives grow on the same tree — the black ones just ripened longer.",
          "pl": "Zielone i czarne oliwki rosną na tym samym drzewie — czarne po prostu dłużej dojrzewały."
        }
      }
    ]
  },
  {
    "id": "T0124",
    "key": "mix:asphalt",
    "level": 21,
    "category": "grays",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби асфальтовий колір.",
      "en": "Mix asphalt gray paint.",
      "pl": "Zrób kolor asfaltowy."
    },
    "payload": {
      "target": {
        "color": "asphalt",
        "name": {
          "uk": "Асфальтовий",
          "en": "asphalt gray",
          "pl": "asfaltowy"
        },
        "hex": "#494949",
        "glitter": null,
        "emoji": "🛣️"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "brown"
      ],
      "glitters": [
        "gold",
        "silver"
      ],
      "recipe": {
        "white": 1,
        "black": 4
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок темнуватий. Порівняй його зі своєю чашею.",
          "en": "The sample is rather dark. Compare it with your bowl.",
          "pl": "Wzór jest dość ciemny. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:black,white",
        "text": {
          "uk": "Тобі знадобляться чорна і біла фарби.",
          "en": "You’ll need black and white paint.",
          "pl": "Przydadzą ci się farby: czarna i biała."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Чотири краплі чорної і одна крапля білої.",
          "en": "Four drops of black and one drop of white.",
          "pl": "Cztery krople czarnej i jedna kropla białej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Асфальт кладуть гарячим, а він застигає, коли холоне.",
          "en": "Asphalt is laid hot and sets hard as it cools.",
          "pl": "Asfalt kładzie się na gorąco, a twardnieje, gdy stygnie."
        }
      }
    ]
  },
  {
    "id": "T0125",
    "key": "mix:ash",
    "level": 21,
    "category": "grays",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби попелястий колір.",
      "en": "Mix ash gray paint.",
      "pl": "Zrób kolor popielaty."
    },
    "payload": {
      "target": {
        "color": "ash",
        "name": {
          "uk": "Попелястий",
          "en": "ash gray",
          "pl": "popielaty"
        },
        "hex": "#BFC0BF",
        "glitter": null,
        "emoji": "🌫️"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "orange"
      ],
      "glitters": [
        "gold",
        "silver"
      ],
      "recipe": {
        "white": 3,
        "black": 2
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок світлий і ніжний. Порівняй його зі своєю чашею.",
          "en": "The sample is light and soft. Compare it with your bowl.",
          "pl": "Wzór jest jasny i delikatny. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,black",
        "text": {
          "uk": "Тобі знадобляться біла і чорна фарби.",
          "en": "You’ll need white and black paint.",
          "pl": "Przydadzą ci się farby: biała i czarna."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Три краплі білої і дві краплі чорної.",
          "en": "Three drops of white and two drops of black.",
          "pl": "Trzy krople białej i dwie krople czarnej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Попелом від дров підживлюють городи — це добриво для рослин.",
          "en": "Wood ash is spread on gardens — it feeds the plants.",
          "pl": "Popiołem z drewna nawozi się ogródki — to pokarm dla roślin."
        }
      }
    ]
  }
]
```

## Рівень 22 — синій з райдужним блиском, мідний, лісовий… (завдання T0126–T0131)

```json
[
  {
    "id": "T0126",
    "key": "mix:blue+rainbow",
    "level": 22,
    "category": "shiny",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби синій колір з райдужним блиском.",
      "en": "Mix blue paint with rainbow glitter.",
      "pl": "Zrób kolor niebieski z tęczowym brokatem."
    },
    "payload": {
      "target": {
        "color": "blue",
        "name": {
          "uk": "Синій з райдужним блиском",
          "en": "blue with rainbow glitter",
          "pl": "niebieski z tęczowym brokatem"
        },
        "hex": "#1F3FBF",
        "glitter": "rainbow",
        "emoji": "🦋"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "violet"
      ],
      "glitters": [
        "gold",
        "silver",
        "rainbow"
      ],
      "recipe": {
        "blue": 1
      },
      "glitter": "rainbow",
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Подивись на зразок і знайди тюбик такого самого кольору. І він блищить!",
          "en": "Look at the sample and find a tube of the same color. And it sparkles!",
          "pl": "Spójrz na wzór i znajdź tubkę tego samego koloru. I błyszczy!"
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:blue,glitter:rainbow",
        "text": {
          "uk": "Тобі знадобиться лише синя фарба. І ще райдужний блиск.",
          "en": "You need just one paint: blue. And rainbow glitter too.",
          "pl": "Wystarczy ci sama niebieska farba. I jeszcze tęczowy brokat."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Одна крапля синьої. А потім — райдужний блиск.",
          "en": "One drop of blue. Then add rainbow glitter.",
          "pl": "Jedna kropla niebieskiej. A potem tęczowy brokat."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Крила метелика морфо переливаються, бо лусочки на них відбивають світло, як дзеркальця.",
          "en": "A morpho butterfly’s wings shimmer because their scales reflect light like tiny mirrors.",
          "pl": "Skrzydła motyla morfo mienią się, bo łuski odbijają światło jak lusterka."
        }
      }
    ]
  },
  {
    "id": "T0127",
    "key": "mix:copper",
    "level": 22,
    "category": "reds",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби мідний колір.",
      "en": "Mix copper paint.",
      "pl": "Zrób kolor miedziany."
    },
    "payload": {
      "target": {
        "color": "copper",
        "name": {
          "uk": "Мідний",
          "en": "copper",
          "pl": "miedziany"
        },
        "hex": "#BA7C37",
        "glitter": "gold",
        "emoji": "🪙"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "orange"
      ],
      "glitters": [
        "gold",
        "silver",
        "rainbow"
      ],
      "recipe": {
        "black": 1,
        "orange": 2
      },
      "glitter": "gold",
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею. І він блищить!",
          "en": "The sample is calm, not too bright. Compare it with your bowl. And it sparkles!",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską. I błyszczy!"
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:orange,black,glitter:gold",
        "text": {
          "uk": "Тобі знадобляться помаранчева і чорна фарби. І ще золотий блиск.",
          "en": "You’ll need orange and black paint. And gold glitter too.",
          "pl": "Przydadzą ci się farby: pomarańczowa i czarna. I jeszcze złoty brokat."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Дві краплі помаранчевої і одна крапля чорної. А потім — золотий блиск.",
          "en": "Two drops of orange and one drop of black. Then add gold glitter.",
          "pl": "Dwie krople pomarańczowej i jedna kropla czarnej. A potem złoty brokat."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Мідь добре проводить струм, тому з неї роблять дроти в зарядках.",
          "en": "Copper carries electricity very well, so it is used for the wires in chargers.",
          "pl": "Miedź dobrze przewodzi prąd, dlatego robi się z niej przewody w ładowarkach."
        }
      }
    ]
  },
  {
    "id": "T0128",
    "key": "mix:forest",
    "level": 22,
    "category": "greens",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби лісовий колір.",
      "en": "Mix forest green paint.",
      "pl": "Zrób kolor leśny."
    },
    "payload": {
      "target": {
        "color": "forest",
        "name": {
          "uk": "Лісовий",
          "en": "forest green",
          "pl": "leśny"
        },
        "hex": "#448747",
        "glitter": null,
        "emoji": "🌳"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green"
      ],
      "glitters": [
        "gold",
        "silver",
        "rainbow"
      ],
      "recipe": {
        "yellow": 2,
        "blue": 3
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею.",
          "en": "The sample is calm, not too bright. Compare it with your bowl.",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:blue,yellow",
        "text": {
          "uk": "Тобі знадобляться синя і жовта фарби.",
          "en": "You’ll need blue and yellow paint.",
          "pl": "Przydadzą ci się farby: niebieska i żółta."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Три краплі синьої і дві краплі жовтої.",
          "en": "Three drops of blue and two drops of yellow.",
          "pl": "Trzy krople niebieskiej i dwie krople żółtej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Ліс — домівка для більшості тварин і рослин суходолу.",
          "en": "Forests are home to most of the animals and plants that live on land.",
          "pl": "Las to dom dla większości zwierząt i roślin żyjących na lądzie."
        }
      }
    ]
  },
  {
    "id": "T0129",
    "key": "mix:white+crystal",
    "level": 22,
    "category": "shiny",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби білий колір з кришталевим блиском.",
      "en": "Mix white paint with crystal glitter.",
      "pl": "Zrób kolor biały z kryształowym brokatem."
    },
    "payload": {
      "target": {
        "color": "white",
        "name": {
          "uk": "Білий з кришталевим блиском",
          "en": "white with crystal glitter",
          "pl": "biały z kryształowym brokatem"
        },
        "hex": "#FFFFFF",
        "glitter": "crystal",
        "emoji": "❄️"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "orange"
      ],
      "glitters": [
        "gold",
        "silver",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "white": 1
      },
      "glitter": "crystal",
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Подивись на зразок і знайди тюбик такого самого кольору. І він блищить!",
          "en": "Look at the sample and find a tube of the same color. And it sparkles!",
          "pl": "Spójrz na wzór i znajdź tubkę tego samego koloru. I błyszczy!"
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,glitter:crystal",
        "text": {
          "uk": "Тобі знадобиться лише біла фарба. І ще кришталевий блиск.",
          "en": "You need just one paint: white. And crystal glitter too.",
          "pl": "Wystarczy ci sama biała farba. I jeszcze kryształowy brokat."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Одна крапля білої. А потім — кришталевий блиск.",
          "en": "One drop of white. Then add crystal glitter.",
          "pl": "Jedna kropla białej. A potem kryształowy brokat."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "У морозний сонячний день у повітрі блищать крижані голочки — «діамантовий пил».",
          "en": "On frosty sunny days tiny ice needles sparkle in the air — “diamond dust”.",
          "pl": "W mroźny słoneczny dzień w powietrzu lśnią lodowe igiełki — „diamentowy pył”."
        }
      }
    ]
  },
  {
    "id": "T0130",
    "key": "mix:coffee",
    "level": 22,
    "category": "yellows",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби кавовий колір.",
      "en": "Mix coffee paint.",
      "pl": "Zrób kolor kawowy."
    },
    "payload": {
      "target": {
        "color": "coffee",
        "name": {
          "uk": "Кавовий",
          "en": "coffee",
          "pl": "kawowy"
        },
        "hex": "#694B3A",
        "glitter": null,
        "emoji": "☕"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "brown"
      ],
      "glitters": [
        "gold",
        "silver",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "blue": 1,
        "brown": 4
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок темнуватий. Порівняй його зі своєю чашею.",
          "en": "The sample is rather dark. Compare it with your bowl.",
          "pl": "Wzór jest dość ciemny. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:brown,blue",
        "text": {
          "uk": "Тобі знадобляться коричнева і синя фарби.",
          "en": "You’ll need brown and blue paint.",
          "pl": "Przydadzą ci się farby: brązowa i niebieska."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Чотири краплі коричневої і одна крапля синьої.",
          "en": "Four drops of brown and one drop of blue.",
          "pl": "Cztery krople brązowej i jedna kropla niebieskiej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Кавові зерна — це кісточки ягід кавового дерева; спершу вони зелені.",
          "en": "Coffee beans are the seeds of berries from the coffee plant; at first they are green.",
          "pl": "Ziarna kawy to pestki owoców kawowca; na początku są zielone."
        }
      }
    ]
  },
  {
    "id": "T0131",
    "key": "mix:cocoa",
    "level": 22,
    "category": "yellows",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби какао.",
      "en": "Mix cocoa paint.",
      "pl": "Zrób kolor kakaowy."
    },
    "payload": {
      "target": {
        "color": "cocoa",
        "name": {
          "uk": "Какао",
          "en": "cocoa",
          "pl": "kakaowy"
        },
        "hex": "#875935",
        "glitter": null,
        "emoji": "🥛"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "brown"
      ],
      "glitters": [
        "gold",
        "silver",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "yellow": 1,
        "brown": 4
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею.",
          "en": "The sample is calm, not too bright. Compare it with your bowl.",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:brown,yellow",
        "text": {
          "uk": "Тобі знадобляться коричнева і жовта фарби.",
          "en": "You’ll need brown and yellow paint.",
          "pl": "Przydadzą ci się farby: brązowa i żółta."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Чотири краплі коричневої і одна крапля жовтої.",
          "en": "Four drops of brown and one drop of yellow.",
          "pl": "Cztery krople brązowej i jedna kropla żółtej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Какао-боби ростуть у великих плодах, схожих на маленькі дині, — по кілька десятків у кожному.",
          "en": "Cocoa beans grow inside big pods like little melons — dozens in each.",
          "pl": "Ziarna kakao rosną w dużych owocach podobnych do małych melonów — po kilkadziesiąt w każdym."
        }
      }
    ]
  }
]
```

## Рівень 23 — світло-бежевий, синій зі срібним блиском, канарковий… (завдання T0132–T0137)

```json
[
  {
    "id": "T0132",
    "key": "mix:lightBeige",
    "level": 23,
    "category": "yellows",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби світло-бежевий колір.",
      "en": "Mix light beige paint.",
      "pl": "Zrób kolor jasnobeżowy."
    },
    "payload": {
      "target": {
        "color": "lightBeige",
        "name": {
          "uk": "Світло-бежевий",
          "en": "light beige",
          "pl": "jasnobeżowy"
        },
        "hex": "#F0E3DA",
        "glitter": null,
        "emoji": "🧸"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "brown"
      ],
      "glitters": [
        "gold",
        "silver",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "white": 4,
        "brown": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок майже білий — лише ледь-ледь кольоровий. Порівняй його зі своєю чашею.",
          "en": "The sample is almost white, with just a touch of color. Compare it with your bowl.",
          "pl": "Wzór jest prawie biały — tylko odrobinę kolorowy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,brown",
        "text": {
          "uk": "Тобі знадобляться біла і коричнева фарби.",
          "en": "You’ll need white and brown paint.",
          "pl": "Przydadzą ci się farby: biała i brązowa."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Чотири краплі білої і одна крапля коричневої.",
          "en": "Four drops of white and one drop of brown.",
          "pl": "Cztery krople białej i jedna kropla brązowej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Плюшевого ведмедика назвали «Тедді» на честь американського президента Теодора Рузвельта.",
          "en": "The teddy bear is named after the American president Theodore “Teddy” Roosevelt.",
          "pl": "Pluszowego misia nazwano „Teddy” od amerykańskiego prezydenta Theodore’a Roosevelta."
        }
      }
    ]
  },
  {
    "id": "T0133",
    "key": "mix:blue+silver",
    "level": 23,
    "category": "shiny",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби синій колір зі срібним блиском.",
      "en": "Mix blue paint with silver glitter.",
      "pl": "Zrób kolor niebieski ze srebrnym brokatem."
    },
    "payload": {
      "target": {
        "color": "blue",
        "name": {
          "uk": "Синій зі срібним блиском",
          "en": "blue with silver glitter",
          "pl": "niebieski ze srebrnym brokatem"
        },
        "hex": "#1F3FBF",
        "glitter": "silver",
        "emoji": "🐟"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "violet"
      ],
      "glitters": [
        "gold",
        "silver",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "blue": 1
      },
      "glitter": "silver",
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Подивись на зразок і знайди тюбик такого самого кольору. І він блищить!",
          "en": "Look at the sample and find a tube of the same color. And it sparkles!",
          "pl": "Spójrz na wzór i znajdź tubkę tego samego koloru. I błyszczy!"
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:blue,glitter:silver",
        "text": {
          "uk": "Тобі знадобиться лише синя фарба. І ще срібний блиск.",
          "en": "You need just one paint: blue. And silver glitter too.",
          "pl": "Wystarczy ci sama niebieska farba. I jeszcze srebrny brokat."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Одна крапля синьої. А потім — срібний блиск.",
          "en": "One drop of blue. Then add silver glitter.",
          "pl": "Jedna kropla niebieskiej. A potem srebrny brokat."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Луска оселедця срібляста — так риба зливається з блиском води.",
          "en": "Herring scales are silvery so the fish blends in with the shine of the water.",
          "pl": "Łuska śledzia jest srebrzysta — tak ryba zlewa się z blaskiem wody."
        }
      }
    ]
  },
  {
    "id": "T0134",
    "key": "mix:canary",
    "level": 23,
    "category": "yellows",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби канарковий колір.",
      "en": "Mix canary yellow paint.",
      "pl": "Zrób kolor kanarkowy."
    },
    "payload": {
      "target": {
        "color": "canary",
        "name": {
          "uk": "Канарковий",
          "en": "canary yellow",
          "pl": "kanarkowy"
        },
        "hex": "#E9D312",
        "glitter": null,
        "emoji": "🐤"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "orange"
      ],
      "glitters": [
        "gold",
        "silver",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "yellow": 5,
        "black": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок світлий і ніжний. Порівняй його зі своєю чашею.",
          "en": "The sample is light and soft. Compare it with your bowl.",
          "pl": "Wzór jest jasny i delikatny. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:yellow,black",
        "text": {
          "uk": "Тобі знадобляться жовта і чорна фарби.",
          "en": "You’ll need yellow and black paint.",
          "pl": "Przydadzą ci się farby: żółta i czarna."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "П’ять крапель жовтої і одна крапля чорної.",
          "en": "Five drops of yellow and one drop of black.",
          "pl": "Pięć kropli żółtej i jedna kropla czarnej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Дикі канарки зеленкувато-жовті, а яскраво-жовтих вивели люди.",
          "en": "Wild canaries are greenish yellow; people bred the bright yellow ones.",
          "pl": "Dzikie kanarki są zielonkawożółte, a jaskrawożółte wyhodowali ludzie."
        }
      }
    ]
  },
  {
    "id": "T0135",
    "key": "mix:white+rainbow",
    "level": 23,
    "category": "shiny",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби білий колір з райдужним блиском.",
      "en": "Mix white paint with rainbow glitter.",
      "pl": "Zrób kolor biały z tęczowym brokatem."
    },
    "payload": {
      "target": {
        "color": "white",
        "name": {
          "uk": "Білий з райдужним блиском",
          "en": "white with rainbow glitter",
          "pl": "biały z tęczowym brokatem"
        },
        "hex": "#FFFFFF",
        "glitter": "rainbow",
        "emoji": "🫧"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "orange"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "white": 1
      },
      "glitter": "rainbow",
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Подивись на зразок і знайди тюбик такого самого кольору. І він блищить!",
          "en": "Look at the sample and find a tube of the same color. And it sparkles!",
          "pl": "Spójrz na wzór i znajdź tubkę tego samego koloru. I błyszczy!"
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,glitter:rainbow",
        "text": {
          "uk": "Тобі знадобиться лише біла фарба. І ще райдужний блиск.",
          "en": "You need just one paint: white. And rainbow glitter too.",
          "pl": "Wystarczy ci sama biała farba. I jeszcze tęczowy brokat."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Одна крапля білої. А потім — райдужний блиск.",
          "en": "One drop of white. Then add rainbow glitter.",
          "pl": "Jedna kropla białej. A potem tęczowy brokat."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Мильна бульбашка переливається, бо світло відбивається від її тоненької плівки.",
          "en": "A soap bubble shimmers because light reflects off its very thin skin.",
          "pl": "Bańka mydlana mieni się, bo światło odbija się od jej cieniutkiej błonki."
        }
      }
    ]
  },
  {
    "id": "T0136",
    "key": "mix:pearl",
    "level": 23,
    "category": "grays",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби перлинний колір.",
      "en": "Mix pearl paint.",
      "pl": "Zrób kolor perłowy."
    },
    "payload": {
      "target": {
        "color": "pearl",
        "name": {
          "uk": "Перлинний",
          "en": "pearl",
          "pl": "perłowy"
        },
        "hex": "#E5E5E5",
        "glitter": "pearl",
        "emoji": "🦪"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "orange"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "white": 4,
        "black": 1
      },
      "glitter": "pearl",
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок майже білий — лише ледь-ледь кольоровий. Порівняй його зі своєю чашею. І він блищить!",
          "en": "The sample is almost white, with just a touch of color. Compare it with your bowl. And it sparkles!",
          "pl": "Wzór jest prawie biały — tylko odrobinę kolorowy. Porównaj go ze swoją miską. I błyszczy!"
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,black,glitter:pearl",
        "text": {
          "uk": "Тобі знадобляться біла і чорна фарби. І ще перламутровий блиск.",
          "en": "You’ll need white and black paint. And pearl glitter too.",
          "pl": "Przydadzą ci się farby: biała i czarna. I jeszcze perłowy brokat."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Чотири краплі білої і одна крапля чорної. А потім — перламутровий блиск.",
          "en": "Four drops of white and one drop of black. Then add pearl glitter.",
          "pl": "Cztery krople białej i jedna kropla czarnej. A potem perłowy brokat."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Перлина росте в мушлі, коли туди потрапляє піщинка, а молюск обгортає її перламутром.",
          "en": "A pearl grows when a speck gets into a shell and the animal coats it with mother-of-pearl.",
          "pl": "Perła rośnie, gdy do muszli wpadnie ziarenko, a mięczak otacza je masą perłową."
        }
      }
    ]
  },
  {
    "id": "T0137",
    "key": "mix:yellow+gold",
    "level": 23,
    "category": "shiny",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби жовтий колір із золотим блиском.",
      "en": "Mix yellow paint with gold glitter.",
      "pl": "Zrób kolor żółty ze złotym brokatem."
    },
    "payload": {
      "target": {
        "color": "yellow",
        "name": {
          "uk": "Жовтий із золотим блиском",
          "en": "yellow with gold glitter",
          "pl": "żółty ze złotym brokatem"
        },
        "hex": "#FFD800",
        "glitter": "gold",
        "emoji": "🏞️"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "orange"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "yellow": 1
      },
      "glitter": "gold",
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Подивись на зразок і знайди тюбик такого самого кольору. І він блищить!",
          "en": "Look at the sample and find a tube of the same color. And it sparkles!",
          "pl": "Spójrz na wzór i znajdź tubkę tego samego koloru. I błyszczy!"
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:yellow,glitter:gold",
        "text": {
          "uk": "Тобі знадобиться лише жовта фарба. І ще золотий блиск.",
          "en": "You need just one paint: yellow. And gold glitter too.",
          "pl": "Wystarczy ci sama żółta farba. I jeszcze złoty brokat."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Одна крапля жовтої. А потім — золотий блиск.",
          "en": "One drop of yellow. Then add gold glitter.",
          "pl": "Jedna kropla żółtej. A potem złoty brokat."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "У піску деяких річок трапляються крихітні зернятка справжнього золота.",
          "en": "The sand of some rivers holds tiny grains of real gold.",
          "pl": "W piasku niektórych rzek trafiają się drobinki prawdziwego złota."
        }
      }
    ]
  }
]
```

## Рівень 24 — кавуновий, капустяний, волошковий… (завдання T0138–T0143)

```json
[
  {
    "id": "T0138",
    "key": "mix:watermelon",
    "level": 24,
    "category": "reds",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби кавуновий колір.",
      "en": "Mix watermelon paint.",
      "pl": "Zrób kolor arbuzowy."
    },
    "payload": {
      "target": {
        "color": "watermelon",
        "name": {
          "uk": "Кавуновий",
          "en": "watermelon",
          "pl": "arbuzowy"
        },
        "hex": "#FF666F",
        "glitter": null,
        "emoji": "🍉"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "orange"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "red": 2,
        "yellow": 1,
        "white": 2
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок яскравий і соковитий. Порівняй його зі своєю чашею.",
          "en": "The sample is bright and bold. Compare it with your bowl.",
          "pl": "Wzór jest jaskrawy i soczysty. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:red,white,yellow",
        "text": {
          "uk": "Тобі знадобляться червона, біла і жовта фарби.",
          "en": "You’ll need red, white and yellow paint.",
          "pl": "Przydadzą ci się farby: czerwona, biała i żółta."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Дві краплі червоної, дві краплі білої і одна крапля жовтої.",
          "en": "Two drops of red, two drops of white and one drop of yellow.",
          "pl": "Dwie krople czerwonej, dwie krople białej i jedna kropla żółtej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Кавун майже весь складається з води — її в ньому понад дев’ять десятих.",
          "en": "A watermelon is mostly water — more than nine tenths of it.",
          "pl": "Arbuz to prawie sama woda — ponad dziewięć dziesiątych."
        }
      }
    ]
  },
  {
    "id": "T0139",
    "key": "mix:cabbage",
    "level": 24,
    "category": "greens",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби капустяний колір.",
      "en": "Mix cabbage green paint.",
      "pl": "Zrób kolor kapuściany."
    },
    "payload": {
      "target": {
        "color": "cabbage",
        "name": {
          "uk": "Капустяний",
          "en": "cabbage green",
          "pl": "kapuściany"
        },
        "hex": "#9BBF77",
        "glitter": null,
        "emoji": "🥬"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "white": 2,
        "black": 1,
        "green": 2
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею.",
          "en": "The sample is calm, not too bright. Compare it with your bowl.",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,green,black",
        "text": {
          "uk": "Тобі знадобляться біла, зелена і чорна фарби.",
          "en": "You’ll need white, green and black paint.",
          "pl": "Przydadzą ci się farby: biała, zielona i czarna."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Дві краплі білої, дві краплі зеленої і одна крапля чорної.",
          "en": "Two drops of white, two drops of green and one drop of black.",
          "pl": "Dwie krople białej, dwie krople zielonej i jedna kropla czarnej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Савойська капуста має хвилясте, ніби зім’яте листя.",
          "en": "Savoy cabbage has wavy leaves that look crumpled.",
          "pl": "Kapusta włoska ma faliste, jakby pogniecione liście."
        }
      }
    ]
  },
  {
    "id": "T0140",
    "key": "mix:cornflower",
    "level": 24,
    "category": "blues",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби волошковий колір.",
      "en": "Mix cornflower blue paint.",
      "pl": "Zrób kolor chabrowy."
    },
    "payload": {
      "target": {
        "color": "cornflower",
        "name": {
          "uk": "Волошковий",
          "en": "cornflower blue",
          "pl": "chabrowy"
        },
        "hex": "#5E93EA",
        "glitter": null,
        "emoji": "💠"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "violet"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "blue": 4,
        "white": 3
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею.",
          "en": "The sample is calm, not too bright. Compare it with your bowl.",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:blue,white",
        "text": {
          "uk": "Тобі знадобляться синя і біла фарби.",
          "en": "You’ll need blue and white paint.",
          "pl": "Przydadzą ci się farby: niebieska i biała."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Чотири краплі синьої і три краплі білої.",
          "en": "Four drops of blue and three drops of white.",
          "pl": "Cztery krople niebieskiej i trzy krople białej."
        }
      }
    ],
    "facts": [
      {
        "own": true,
        "text": {
          "uk": "Волошки ростуть у полі серед пшениці; у народі їх ще звуть васильками.",
          "en": "Cornflowers grow in wheat fields, which is how they got their name.",
          "pl": "Chabry rosną w polu wśród zboża; to jedne z najbardziej niebieskich kwiatów."
        }
      }
    ]
  },
  {
    "id": "T0141",
    "key": "mix:mouse",
    "level": 24,
    "category": "grays",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби мишачий колір.",
      "en": "Mix mouse gray paint.",
      "pl": "Zrób kolor mysi."
    },
    "payload": {
      "target": {
        "color": "mouse",
        "name": {
          "uk": "Мишачий",
          "en": "mouse gray",
          "pl": "mysi"
        },
        "hex": "#939393",
        "glitter": null,
        "emoji": "🐭"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "white": 3,
        "black": 4
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок сіруватий, зовсім не яскравий. Порівняй його зі своєю чашею.",
          "en": "The sample is grayish, not bright at all. Compare it with your bowl.",
          "pl": "Wzór jest szarawy, wcale nie jaskrawy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:black,white",
        "text": {
          "uk": "Тобі знадобляться чорна і біла фарби.",
          "en": "You’ll need black and white paint.",
          "pl": "Przydadzą ci się farby: czarna i biała."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Чотири краплі чорної і три краплі білої.",
          "en": "Four drops of black and three drops of white.",
          "pl": "Cztery krople czarnej i trzy krople białej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Миша може протиснутися крізь дірочку завширшки з олівець.",
          "en": "A mouse can squeeze through a hole as wide as a pencil.",
          "pl": "Mysz potrafi przecisnąć się przez dziurkę szeroką jak ołówek."
        }
      }
    ]
  },
  {
    "id": "T0142",
    "key": "mix:paleYellow",
    "level": 24,
    "category": "yellows",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби блідо-жовтий колір.",
      "en": "Mix pale yellow paint.",
      "pl": "Zrób kolor bladożółty."
    },
    "payload": {
      "target": {
        "color": "paleYellow",
        "name": {
          "uk": "Блідо-жовтий",
          "en": "pale yellow",
          "pl": "bladożółty"
        },
        "hex": "#FDFCBA",
        "glitter": null,
        "emoji": "🌼"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "orange"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "yellow": 1,
        "white": 6
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок світлий і ніжний. Порівняй його зі своєю чашею.",
          "en": "The sample is light and soft. Compare it with your bowl.",
          "pl": "Wzór jest jasny i delikatny. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,yellow",
        "text": {
          "uk": "Тобі знадобляться біла і жовта фарби.",
          "en": "You’ll need white and yellow paint.",
          "pl": "Przydadzą ci się farby: biała i żółta."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Шість крапель білої і одна крапля жовтої.",
          "en": "Six drops of white and one drop of yellow.",
          "pl": "Sześć kropli białej i jedna kropla żółtej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Первоцвіт — одна з перших весняних квітів, і найчастіше він блідо-жовтий.",
          "en": "The primrose is one of the first spring flowers, and it is usually pale yellow.",
          "pl": "Pierwiosnek to jeden z pierwszych wiosennych kwiatów i zwykle jest bladożółty."
        }
      }
    ]
  },
  {
    "id": "T0143",
    "key": "mix:yellow+crystal",
    "level": 24,
    "category": "shiny",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби жовтий колір з кришталевим блиском.",
      "en": "Mix yellow paint with crystal glitter.",
      "pl": "Zrób kolor żółty z kryształowym brokatem."
    },
    "payload": {
      "target": {
        "color": "yellow",
        "name": {
          "uk": "Жовтий з кришталевим блиском",
          "en": "yellow with crystal glitter",
          "pl": "żółty z kryształowym brokatem"
        },
        "hex": "#FFD800",
        "glitter": "crystal",
        "emoji": "🌋"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "orange"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "yellow": 1
      },
      "glitter": "crystal",
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Подивись на зразок і знайди тюбик такого самого кольору. І він блищить!",
          "en": "Look at the sample and find a tube of the same color. And it sparkles!",
          "pl": "Spójrz na wzór i znajdź tubkę tego samego koloru. I błyszczy!"
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:yellow,glitter:crystal",
        "text": {
          "uk": "Тобі знадобиться лише жовта фарба. І ще кришталевий блиск.",
          "en": "You need just one paint: yellow. And crystal glitter too.",
          "pl": "Wystarczy ci sama żółta farba. I jeszcze kryształowy brokat."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Одна крапля жовтої. А потім — кришталевий блиск.",
          "en": "One drop of yellow. Then add crystal glitter.",
          "pl": "Jedna kropla żółtej. A potem kryształowy brokat."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Кристали сірки яскраво-жовті й ростуть біля вулканів.",
          "en": "Sulphur crystals are bright yellow and grow near volcanoes.",
          "pl": "Kryształy siarki są jaskrawożółte i rosną przy wulkanach."
        }
      }
    ]
  }
]
```

## Рівень 25 — чорний з райдужним блиском, смарагдовий, виноградний… (завдання T0144–T0149)

```json
[
  {
    "id": "T0144",
    "key": "mix:black+rainbow",
    "level": 25,
    "category": "shiny",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби чорний колір з райдужним блиском.",
      "en": "Mix black paint with rainbow glitter.",
      "pl": "Zrób kolor czarny z tęczowym brokatem."
    },
    "payload": {
      "target": {
        "color": "black",
        "name": {
          "uk": "Чорний з райдужним блиском",
          "en": "black with rainbow glitter",
          "pl": "czarny z tęczowym brokatem"
        },
        "hex": "#1C1C1C",
        "glitter": "rainbow",
        "emoji": "🐦‍⬛"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "brown"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "black": 1
      },
      "glitter": "rainbow",
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Подивись на зразок і знайди тюбик такого самого кольору. І він блищить!",
          "en": "Look at the sample and find a tube of the same color. And it sparkles!",
          "pl": "Spójrz na wzór i znajdź tubkę tego samego koloru. I błyszczy!"
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:black,glitter:rainbow",
        "text": {
          "uk": "Тобі знадобиться лише чорна фарба. І ще райдужний блиск.",
          "en": "You need just one paint: black. And rainbow glitter too.",
          "pl": "Wystarczy ci sama czarna farba. I jeszcze tęczowy brokat."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Одна крапля чорної. А потім — райдужний блиск.",
          "en": "One drop of black. Then add rainbow glitter.",
          "pl": "Jedna kropla czarnej. A potem tęczowy brokat."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Пір’я шпака чорне, але на сонці переливається зеленим і фіолетовим.",
          "en": "A starling’s feathers are black but shimmer green and purple in the sun.",
          "pl": "Pióra szpaka są czarne, ale w słońcu mienią się zielono i fioletowo."
        }
      }
    ]
  },
  {
    "id": "T0145",
    "key": "mix:emerald",
    "level": 25,
    "category": "greens",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби смарагдовий колір.",
      "en": "Mix emerald paint.",
      "pl": "Zrób kolor szmaragdowy."
    },
    "payload": {
      "target": {
        "color": "emerald",
        "name": {
          "uk": "Смарагдовий",
          "en": "emerald",
          "pl": "szmaragdowy"
        },
        "hex": "#4B9261",
        "glitter": "crystal",
        "emoji": "💍"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "yellow": 1,
        "blue": 2,
        "white": 1
      },
      "glitter": "crystal",
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею. І він блищить!",
          "en": "The sample is calm, not too bright. Compare it with your bowl. And it sparkles!",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską. I błyszczy!"
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:blue,yellow,white,glitter:crystal",
        "text": {
          "uk": "Тобі знадобляться синя, жовта і біла фарби. І ще кришталевий блиск.",
          "en": "You’ll need blue, yellow and white paint. And crystal glitter too.",
          "pl": "Przydadzą ci się farby: niebieska, żółta i biała. I jeszcze kryształowy brokat."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Дві краплі синьої, одна крапля жовтої і одна крапля білої. А потім — кришталевий блиск.",
          "en": "Two drops of blue, one drop of yellow and one drop of white. Then add crystal glitter.",
          "pl": "Dwie krople niebieskiej, jedna kropla żółtej i jedna kropla białej. A potem kryształowy brokat."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Смарагди зелені завдяки крихітній домішці металу хрому.",
          "en": "Emeralds are green thanks to a tiny bit of the metal chromium inside.",
          "pl": "Szmaragdy są zielone dzięki odrobinie metalu — chromu."
        }
      }
    ]
  },
  {
    "id": "T0146",
    "key": "mix:grape",
    "level": 25,
    "category": "purples",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби виноградний колір.",
      "en": "Mix grape paint.",
      "pl": "Zrób kolor winogronowy."
    },
    "payload": {
      "target": {
        "color": "grape",
        "name": {
          "uk": "Виноградний",
          "en": "grape",
          "pl": "winogronowy"
        },
        "hex": "#6D3AA5",
        "glitter": null,
        "emoji": "🍇"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "magenta"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "blue": 2,
        "white": 1,
        "magenta": 2
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок темнуватий. Порівняй його зі своєю чашею.",
          "en": "The sample is rather dark. Compare it with your bowl.",
          "pl": "Wzór jest dość ciemny. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:blue,magenta,white",
        "text": {
          "uk": "Тобі знадобляться синя, пурпурова і біла фарби.",
          "en": "You’ll need blue, magenta and white paint.",
          "pl": "Przydadzą ci się farby: niebieska, purpurowa i biała."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Дві краплі синьої, дві краплі пурпурової і одна крапля білої.",
          "en": "Two drops of blue, two drops of magenta and one drop of white.",
          "pl": "Dwie krople niebieskiej, dwie krople purpurowej i jedna kropla białej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Виноград росте гронами, і на одному гроні буває понад сотню ягід.",
          "en": "Grapes grow in bunches, and one bunch can have more than a hundred grapes.",
          "pl": "Winogrona rosną w kiściach, a jedna kiść może mieć ponad sto owoców."
        }
      }
    ]
  },
  {
    "id": "T0147",
    "key": "mix:mauve",
    "level": 25,
    "category": "purples",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби ліловий колір.",
      "en": "Mix mauve paint.",
      "pl": "Zrób kolor lila."
    },
    "payload": {
      "target": {
        "color": "mauve",
        "name": {
          "uk": "Ліловий",
          "en": "mauve",
          "pl": "lila"
        },
        "hex": "#C05EC2",
        "glitter": null,
        "emoji": "🪻"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "magenta"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "blue": 1,
        "white": 2,
        "magenta": 2
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок яскравий і соковитий. Порівняй його зі своєю чашею.",
          "en": "The sample is bright and bold. Compare it with your bowl.",
          "pl": "Wzór jest jaskrawy i soczysty. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,magenta,blue",
        "text": {
          "uk": "Тобі знадобляться біла, пурпурова і синя фарби.",
          "en": "You’ll need white, magenta and blue paint.",
          "pl": "Przydadzą ci się farby: biała, purpurowa i niebieska."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Дві краплі білої, дві краплі пурпурової і одна крапля синьої.",
          "en": "Two drops of white, two drops of magenta and one drop of blue.",
          "pl": "Dwie krople białej, dwie krople purpurowej i jedna kropla niebieskiej."
        }
      }
    ],
    "facts": [
      {
        "own": true,
        "text": {
          "uk": "Слово «ліловий» прийшло від французького «lilas» — так французи звуть бузок.",
          "en": "The word “lilac” comes from Persian, through the French “lilas”.",
          "pl": "Słowo „lila” pochodzi od francuskiego „lilas”, czyli bzu."
        }
      }
    ]
  },
  {
    "id": "T0148",
    "key": "mix:milkChocolate",
    "level": 25,
    "category": "yellows",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби колір молочного шоколаду.",
      "en": "Mix milk chocolate paint.",
      "pl": "Zrób kolor mlecznej czekolady."
    },
    "payload": {
      "target": {
        "color": "milkChocolate",
        "name": {
          "uk": "Молочний шоколад",
          "en": "milk chocolate",
          "pl": "mleczna czekolada"
        },
        "hex": "#7F5236",
        "glitter": null,
        "emoji": "🍫"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "brown"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "yellow": 1,
        "brown": 6
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею.",
          "en": "The sample is calm, not too bright. Compare it with your bowl.",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:brown,yellow",
        "text": {
          "uk": "Тобі знадобляться коричнева і жовта фарби.",
          "en": "You’ll need brown and yellow paint.",
          "pl": "Przydadzą ci się farby: brązowa i żółta."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Шість крапель коричневої і одна крапля жовтої.",
          "en": "Six drops of brown and one drop of yellow.",
          "pl": "Sześć kropli brązowej i jedna kropla żółtej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Молочний шоколад вигадали у Швейцарії, додавши до шоколаду молоко.",
          "en": "Milk chocolate was invented in Switzerland by adding milk to chocolate.",
          "pl": "Czekoladę mleczną wymyślono w Szwajcarii, dodając do czekolady mleko."
        }
      }
    ]
  },
  {
    "id": "T0149",
    "key": "mix:red+silver",
    "level": 25,
    "category": "shiny",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби червоний колір зі срібним блиском.",
      "en": "Mix red paint with silver glitter.",
      "pl": "Zrób kolor czerwony ze srebrnym brokatem."
    },
    "payload": {
      "target": {
        "color": "red",
        "name": {
          "uk": "Червоний зі срібним блиском",
          "en": "red with silver glitter",
          "pl": "czerwony ze srebrnym brokatem"
        },
        "hex": "#E8175D",
        "glitter": "silver",
        "emoji": "🎄"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "magenta"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "red": 1
      },
      "glitter": "silver",
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Подивись на зразок і знайди тюбик такого самого кольору. І він блищить!",
          "en": "Look at the sample and find a tube of the same color. And it sparkles!",
          "pl": "Spójrz na wzór i znajdź tubkę tego samego koloru. I błyszczy!"
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:red,glitter:silver",
        "text": {
          "uk": "Тобі знадобиться лише червона фарба. І ще срібний блиск.",
          "en": "You need just one paint: red. And silver glitter too.",
          "pl": "Wystarczy ci sama czerwona farba. I jeszcze srebrny brokat."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Одна крапля червоної. А потім — срібний блиск.",
          "en": "One drop of red. Then add silver glitter.",
          "pl": "Jedna kropla czerwonej. A potem srebrny brokat."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Ялинкові кульки роблять зі скла й зсередини вкривають блискучим шаром.",
          "en": "Glass tree ornaments are coated inside with a shiny layer.",
          "pl": "Szklane bombki pokrywa się od środka błyszczącą warstwą."
        }
      }
    ]
  }
]
```

## Рівень 26 — гірчичний, пастельно-фіолетовий, золотисто-жовтий… (завдання T0150–T0155)

```json
[
  {
    "id": "T0150",
    "key": "mix:mustard",
    "level": 26,
    "category": "yellows",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби гірчичний колір.",
      "en": "Mix mustard paint.",
      "pl": "Zrób kolor musztardowy."
    },
    "payload": {
      "target": {
        "color": "mustard",
        "name": {
          "uk": "Гірчичний",
          "en": "mustard",
          "pl": "musztardowy"
        },
        "hex": "#D5A92E",
        "glitter": null,
        "emoji": "🌭"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "orange"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "red": 1,
        "yellow": 4,
        "blue": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею.",
          "en": "The sample is calm, not too bright. Compare it with your bowl.",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:yellow,red,blue",
        "text": {
          "uk": "Тобі знадобляться жовта, червона і синя фарби.",
          "en": "You’ll need yellow, red and blue paint.",
          "pl": "Przydadzą ci się farby: żółta, czerwona i niebieska."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Чотири краплі жовтої, одна крапля червоної і одна крапля синьої.",
          "en": "Four drops of yellow, one drop of red and one drop of blue.",
          "pl": "Cztery krople żółtej, jedna kropla czerwonej i jedna kropla niebieskiej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Гірчицю роблять з насіння гірчиці, а яскраво-жовтою її часто робить куркума.",
          "en": "Mustard is made from mustard seeds; turmeric often makes it bright yellow.",
          "pl": "Musztardę robi się z nasion gorczycy, a żółtą barwę często daje jej kurkuma."
        }
      }
    ]
  },
  {
    "id": "T0151",
    "key": "mix:pastelViolet",
    "level": 26,
    "category": "purples",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби пастельно-фіолетовий колір.",
      "en": "Mix pastel violet paint.",
      "pl": "Zrób pastelowy fiolet."
    },
    "payload": {
      "target": {
        "color": "pastelViolet",
        "name": {
          "uk": "Пастельно-фіолетовий",
          "en": "pastel violet",
          "pl": "pastelowy fiolet"
        },
        "hex": "#DEB4E4",
        "glitter": null,
        "emoji": "🦄"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "orange"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "red": 1,
        "blue": 1,
        "white": 4
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок світлий і ніжний. Порівняй його зі своєю чашею.",
          "en": "The sample is light and soft. Compare it with your bowl.",
          "pl": "Wzór jest jasny i delikatny. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,red,blue",
        "text": {
          "uk": "Тобі знадобляться біла, червона і синя фарби.",
          "en": "You’ll need white, red and blue paint.",
          "pl": "Przydadzą ci się farby: biała, czerwona i niebieska."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Чотири краплі білої, одна крапля червоної і одна крапля синьої.",
          "en": "Four drops of white, one drop of red and one drop of blue.",
          "pl": "Cztery krople białej, jedna kropla czerwonej i jedna kropla niebieskiej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Слово «пастель» походить від італійського «pasta» — «тісто», бо крейду для неї замішували, як тісто.",
          "en": "The word “pastel” comes from the Italian “pasta” — dough — because the chalk was mixed like dough.",
          "pl": "Słowo „pastel” pochodzi od włoskiego „pasta” — ciasto, bo kredę do niej wyrabiano jak ciasto."
        }
      }
    ]
  },
  {
    "id": "T0152",
    "key": "mix:goldenYellow",
    "level": 26,
    "category": "yellows",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби золотисто-жовтий колір.",
      "en": "Mix golden yellow paint.",
      "pl": "Zrób kolor złocistożółty."
    },
    "payload": {
      "target": {
        "color": "goldenYellow",
        "name": {
          "uk": "Золотисто-жовтий",
          "en": "golden yellow",
          "pl": "złocistożółty"
        },
        "hex": "#FFC219",
        "glitter": null,
        "emoji": "🌻"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "orange"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "red": 1,
        "yellow": 7
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок світлий і ніжний. Порівняй його зі своєю чашею.",
          "en": "The sample is light and soft. Compare it with your bowl.",
          "pl": "Wzór jest jasny i delikatny. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:yellow,red",
        "text": {
          "uk": "Тобі знадобляться жовта і червона фарби.",
          "en": "You’ll need yellow and red paint.",
          "pl": "Przydadzą ci się farby: żółta i czerwona."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Сім крапель жовтої і одна крапля червоної.",
          "en": "Seven drops of yellow and one drop of red.",
          "pl": "Siedem kropli żółtej i jedna kropla czerwonej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Молодий соняшник повертає голівку за сонцем.",
          "en": "A young sunflower turns its head to follow the sun.",
          "pl": "Młody słonecznik obraca główkę za słońcem."
        }
      }
    ]
  },
  {
    "id": "T0153",
    "key": "mix:iceWhite",
    "level": 26,
    "category": "grays",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби крижано-білий колір.",
      "en": "Mix ice white paint.",
      "pl": "Zrób lodową biel."
    },
    "payload": {
      "target": {
        "color": "iceWhite",
        "name": {
          "uk": "Крижано-білий",
          "en": "ice white",
          "pl": "lodowa biel"
        },
        "hex": "#E2EFFD",
        "glitter": null,
        "emoji": "🧊"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "orange"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "blue": 1,
        "white": 7
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок майже білий — лише ледь-ледь кольоровий. Порівняй його зі своєю чашею.",
          "en": "The sample is almost white, with just a touch of color. Compare it with your bowl.",
          "pl": "Wzór jest prawie biały — tylko odrobinę kolorowy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,blue",
        "text": {
          "uk": "Тобі знадобляться біла і синя фарби.",
          "en": "You’ll need white and blue paint.",
          "pl": "Przydadzą ci się farby: biała i niebieska."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Сім крапель білої і одна крапля синьої.",
          "en": "Seven drops of white and one drop of blue.",
          "pl": "Siedem kropli białej i jedna kropla niebieskiej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Лід легший за воду, тому крижини плавають.",
          "en": "Ice is lighter than water, which is why ice floats.",
          "pl": "Lód jest lżejszy od wody, dlatego kry pływają."
        }
      }
    ]
  },
  {
    "id": "T0154",
    "key": "mix:milky",
    "level": 26,
    "category": "grays",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби молочний колір.",
      "en": "Mix milk white paint.",
      "pl": "Zrób kolor mleczny."
    },
    "payload": {
      "target": {
        "color": "milky",
        "name": {
          "uk": "Молочний",
          "en": "milk white",
          "pl": "mleczny"
        },
        "hex": "#F0F0F0",
        "glitter": null,
        "emoji": "🥛"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "orange"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "white": 7,
        "black": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок майже білий — лише ледь-ледь кольоровий. Порівняй його зі своєю чашею.",
          "en": "The sample is almost white, with just a touch of color. Compare it with your bowl.",
          "pl": "Wzór jest prawie biały — tylko odrobinę kolorowy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,black",
        "text": {
          "uk": "Тобі знадобляться біла і чорна фарби.",
          "en": "You’ll need white and black paint.",
          "pl": "Przydadzą ci się farby: biała i czarna."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Сім крапель білої і одна крапля чорної.",
          "en": "Seven drops of white and one drop of black.",
          "pl": "Siedem kropli białej i jedna kropla czarnej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "З молока колись робили навіть пластмасу — галаліт, з якого виготовляли ґудзики.",
          "en": "Milk was once even made into a plastic called galalith, used for buttons.",
          "pl": "Z mleka robiono kiedyś nawet plastik — galalit, z którego robiono guziki."
        }
      }
    ]
  },
  {
    "id": "T0155",
    "key": "mix:red+gold",
    "level": 26,
    "category": "shiny",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби червоний колір із золотим блиском.",
      "en": "Mix red paint with gold glitter.",
      "pl": "Zrób kolor czerwony ze złotym brokatem."
    },
    "payload": {
      "target": {
        "color": "red",
        "name": {
          "uk": "Червоний із золотим блиском",
          "en": "red with gold glitter",
          "pl": "czerwony ze złotym brokatem"
        },
        "hex": "#E8175D",
        "glitter": "gold",
        "emoji": "🎏"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "magenta"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "red": 1
      },
      "glitter": "gold",
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Подивись на зразок і знайди тюбик такого самого кольору. І він блищить!",
          "en": "Look at the sample and find a tube of the same color. And it sparkles!",
          "pl": "Spójrz na wzór i znajdź tubkę tego samego koloru. I błyszczy!"
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:red,glitter:gold",
        "text": {
          "uk": "Тобі знадобиться лише червона фарба. І ще золотий блиск.",
          "en": "You need just one paint: red. And gold glitter too.",
          "pl": "Wystarczy ci sama czerwona farba. I jeszcze złoty brokat."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Одна крапля червоної. А потім — золотий блиск.",
          "en": "One drop of red. Then add gold glitter.",
          "pl": "Jedna kropla czerwonej. A potem złoty brokat."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Коропи кої бувають червоні, білі й золоті; деякі живуть понад 50 років.",
          "en": "Koi carp can be red, white and gold; some live more than 50 years.",
          "pl": "Karpie koi bywają czerwone, białe i złote; niektóre żyją ponad 50 lat."
        }
      }
    ]
  }
]
```

## Рівень 27 — бронзовий, ванільний, деревний… (завдання T0156–T0161)

```json
[
  {
    "id": "T0156",
    "key": "mix:bronze",
    "level": 27,
    "category": "yellows",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби бронзовий колір.",
      "en": "Mix bronze paint.",
      "pl": "Zrób metaliczny brąz."
    },
    "payload": {
      "target": {
        "color": "bronze",
        "name": {
          "uk": "Бронзовий",
          "en": "bronze",
          "pl": "brązowy metaliczny"
        },
        "hex": "#A67336",
        "glitter": "gold",
        "emoji": "🥉"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "red": 1,
        "yellow": 2,
        "black": 2
      },
      "glitter": "gold",
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею. І він блищить!",
          "en": "The sample is calm, not too bright. Compare it with your bowl. And it sparkles!",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską. I błyszczy!"
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:yellow,black,red,glitter:gold",
        "text": {
          "uk": "Тобі знадобляться жовта, чорна і червона фарби. І ще золотий блиск.",
          "en": "You’ll need yellow, black and red paint. And gold glitter too.",
          "pl": "Przydadzą ci się farby: żółta, czarna i czerwona. I jeszcze złoty brokat."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Дві краплі жовтої, дві краплі чорної і одна крапля червоної. А потім — золотий блиск.",
          "en": "Two drops of yellow, two drops of black and one drop of red. Then add gold glitter.",
          "pl": "Dwie krople żółtej, dwie krople czarnej i jedna kropla czerwonej. A potem złoty brokat."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Бронзу роблять, сплавляючи мідь з оловом; через неї цілу епоху назвали бронзовою добою.",
          "en": "Bronze is copper melted together with tin; a whole age of history is named after it.",
          "pl": "Brąz to stop miedzi z cyną; od niego nazwano całą epokę brązu."
        }
      }
    ]
  },
  {
    "id": "T0157",
    "key": "mix:vanilla",
    "level": 27,
    "category": "yellows",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби ванільний колір.",
      "en": "Mix vanilla paint.",
      "pl": "Zrób kolor waniliowy."
    },
    "payload": {
      "target": {
        "color": "vanilla",
        "name": {
          "uk": "Ванільний",
          "en": "vanilla",
          "pl": "waniliowy"
        },
        "hex": "#EFE6A3",
        "glitter": null,
        "emoji": "🍨"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "violet"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "yellow": 1,
        "white": 4,
        "violet": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок світлий і ніжний. Порівняй його зі своєю чашею.",
          "en": "The sample is light and soft. Compare it with your bowl.",
          "pl": "Wzór jest jasny i delikatny. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,yellow,violet",
        "text": {
          "uk": "Тобі знадобляться біла, жовта і фіолетова фарби.",
          "en": "You’ll need white, yellow and purple paint.",
          "pl": "Przydadzą ci się farby: biała, żółta i fioletowa."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Чотири краплі білої, одна крапля жовтої і одна крапля фіолетової.",
          "en": "Four drops of white, one drop of yellow and one drop of purple.",
          "pl": "Cztery krople białej, jedna kropla żółtej i jedna kropla fioletowej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Ваніль — це стручки орхідеї, які сушать, доки вони не потемніють і не запахнуть.",
          "en": "Vanilla comes from the pods of an orchid, dried until they turn dark and smell sweet.",
          "pl": "Wanilia to strączki storczyka suszone, aż ściemnieją i zaczną pachnieć."
        }
      }
    ]
  },
  {
    "id": "T0158",
    "key": "mix:wood",
    "level": 27,
    "category": "yellows",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби деревний колір.",
      "en": "Mix wood brown paint.",
      "pl": "Zrób kolor drewniany."
    },
    "payload": {
      "target": {
        "color": "wood",
        "name": {
          "uk": "Деревний",
          "en": "wood brown",
          "pl": "drewniany"
        },
        "hex": "#A06E3D",
        "glitter": null,
        "emoji": "🪵"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "brown"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "red": 2,
        "yellow": 3,
        "blue": 2
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею.",
          "en": "The sample is calm, not too bright. Compare it with your bowl.",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:yellow,red,blue",
        "text": {
          "uk": "Тобі знадобляться жовта, червона і синя фарби.",
          "en": "You’ll need yellow, red and blue paint.",
          "pl": "Przydadzą ci się farby: żółta, czerwona i niebieska."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Три краплі жовтої, дві краплі червоної і дві краплі синьої.",
          "en": "Three drops of yellow, two drops of red and two drops of blue.",
          "pl": "Trzy krople żółtej, dwie krople czerwonej i dwie krople niebieskiej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "За кільцями на пеньку можна дізнатися, скільки дереву років: одне кільце — один рік.",
          "en": "The rings on a tree stump tell its age: one ring for each year.",
          "pl": "Po słojach na pniu można poznać wiek drzewa: jeden słój to jeden rok."
        }
      }
    ]
  },
  {
    "id": "T0159",
    "key": "mix:pastelBlue",
    "level": 27,
    "category": "blues",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби пастельно-синій колір.",
      "en": "Mix pastel blue paint.",
      "pl": "Zrób kolor pastelowy niebieski."
    },
    "payload": {
      "target": {
        "color": "pastelBlue",
        "name": {
          "uk": "Пастельно-синій",
          "en": "pastel blue",
          "pl": "pastelowy niebieski"
        },
        "hex": "#A7C8E6",
        "glitter": null,
        "emoji": "🎈"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "orange"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "blue": 2,
        "white": 4,
        "black": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок світлий і ніжний. Порівняй його зі своєю чашею.",
          "en": "The sample is light and soft. Compare it with your bowl.",
          "pl": "Wzór jest jasny i delikatny. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,blue,black",
        "text": {
          "uk": "Тобі знадобляться біла, синя і чорна фарби.",
          "en": "You’ll need white, blue and black paint.",
          "pl": "Przydadzą ci się farby: biała, niebieska i czarna."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Чотири краплі білої, дві краплі синьої і одна крапля чорної.",
          "en": "Four drops of white, two drops of blue and one drop of black.",
          "pl": "Cztery krople białej, dwie krople niebieskiej i jedna kropla czarnej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Пастельні крейди такі м’які, що колір можна розтерти пальцем.",
          "en": "Pastel chalks are so soft you can smudge the color with your finger.",
          "pl": "Pastele są tak miękkie, że kolor można rozetrzeć palcem."
        }
      }
    ]
  },
  {
    "id": "T0160",
    "key": "mix:autumnLeaf",
    "level": 27,
    "category": "yellows",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби колір осіннього листя.",
      "en": "Mix autumn leaf paint.",
      "pl": "Zrób kolor jesiennego liścia."
    },
    "payload": {
      "target": {
        "color": "autumnLeaf",
        "name": {
          "uk": "Осінній лист",
          "en": "autumn leaf",
          "pl": "jesienny liść"
        },
        "hex": "#C46C37",
        "glitter": null,
        "emoji": "🍂"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "orange"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "red": 2,
        "yellow": 3,
        "black": 2
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею.",
          "en": "The sample is calm, not too bright. Compare it with your bowl.",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:yellow,red,black",
        "text": {
          "uk": "Тобі знадобляться жовта, червона і чорна фарби.",
          "en": "You’ll need yellow, red and black paint.",
          "pl": "Przydadzą ci się farby: żółta, czerwona i czarna."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Три краплі жовтої, дві краплі червоної і дві краплі чорної.",
          "en": "Three drops of yellow, two drops of red and two drops of black.",
          "pl": "Trzy krople żółtej, dwie krople czerwonej i dwie krople czarnej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Восени дерева перестають робити зелену речовину, і в листі проступає жовта й помаранчева, що була там завжди.",
          "en": "In autumn trees stop making green, and the yellow and orange that were always in the leaf show through.",
          "pl": "Jesienią drzewa przestają robić zielony barwnik i w liściach widać żółty i pomarańczowy, które były tam zawsze."
        }
      }
    ]
  },
  {
    "id": "T0161",
    "key": "mix:green+gold",
    "level": 27,
    "category": "shiny",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби зелений колір із золотим блиском.",
      "en": "Mix green paint with gold glitter.",
      "pl": "Zrób kolor zielony ze złotym brokatem."
    },
    "payload": {
      "target": {
        "color": "green",
        "name": {
          "uk": "Зелений із золотим блиском",
          "en": "green with gold glitter",
          "pl": "zielony ze złotym brokatem"
        },
        "hex": "#659E3F",
        "glitter": "gold",
        "emoji": "🪲"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green",
        "orange"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "yellow": 1,
        "blue": 1
      },
      "glitter": "gold",
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею. І він блищить!",
          "en": "The sample is calm, not too bright. Compare it with your bowl. And it sparkles!",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską. I błyszczy!"
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:yellow,blue,glitter:gold",
        "text": {
          "uk": "Тобі знадобляться жовта і синя фарби. І ще золотий блиск.",
          "en": "You’ll need yellow and blue paint. And gold glitter too.",
          "pl": "Przydadzą ci się farby: żółta i niebieska. I jeszcze złoty brokat."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Одна крапля жовтої і одна крапля синьої. А потім — золотий блиск.",
          "en": "One drop of yellow and one drop of blue. Then add gold glitter.",
          "pl": "Jedna kropla żółtej i jedna kropla niebieskiej. A potem złoty brokat."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Жук-бронзівка має зелену спинку, що виблискує, як метал.",
          "en": "The rose chafer beetle has a green back that gleams like metal.",
          "pl": "Kruszczyca złotawka ma zielony grzbiet lśniący jak metal."
        }
      }
    ]
  }
]
```

## Рівень 28 — рожево-персиковий, грушевий, ялиновий… (завдання T0162–T0167)

```json
[
  {
    "id": "T0162",
    "key": "mix:rosePeach",
    "level": 28,
    "category": "reds",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби рожево-персиковий колір.",
      "en": "Mix peach pink paint.",
      "pl": "Zrób kolor różowo-brzoskwiniowy."
    },
    "payload": {
      "target": {
        "color": "rosePeach",
        "name": {
          "uk": "Рожево-персиковий",
          "en": "peach pink",
          "pl": "różowo-brzoskwiniowy"
        },
        "hex": "#FFC8AF",
        "glitter": null,
        "emoji": "🩰"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green",
        "orange"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "red": 1,
        "yellow": 1,
        "white": 5
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок світлий і ніжний. Порівняй його зі своєю чашею.",
          "en": "The sample is light and soft. Compare it with your bowl.",
          "pl": "Wzór jest jasny i delikatny. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,red,yellow",
        "text": {
          "uk": "Тобі знадобляться біла, червона і жовта фарби.",
          "en": "You’ll need white, red and yellow paint.",
          "pl": "Przydadzą ci się farby: biała, czerwona i żółta."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "П’ять крапель білої, одна крапля червоної і одна крапля жовтої.",
          "en": "Five drops of white, one drop of red and one drop of yellow.",
          "pl": "Pięć kropli białej, jedna kropla czerwonej i jedna kropla żółtej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Балетні пуанти часто бувають рожево-персикові, щоб нога танцівниці здавалася довшою.",
          "en": "Ballet pointe shoes are often peachy pink so the dancer’s leg looks longer.",
          "pl": "Baletowe pointy są często różowo-brzoskwiniowe, żeby noga tancerki wydawała się dłuższa."
        }
      }
    ]
  },
  {
    "id": "T0163",
    "key": "mix:pear",
    "level": 28,
    "category": "greens",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби грушевий колір.",
      "en": "Mix pear green paint.",
      "pl": "Zrób kolor gruszkowy."
    },
    "payload": {
      "target": {
        "color": "pear",
        "name": {
          "uk": "Грушевий",
          "en": "pear green",
          "pl": "gruszkowy"
        },
        "hex": "#CFDD49",
        "glitter": null,
        "emoji": "🍐"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green",
        "orange"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "yellow": 3,
        "blue": 1,
        "white": 3
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок світлий і ніжний. Порівняй його зі своєю чашею.",
          "en": "The sample is light and soft. Compare it with your bowl.",
          "pl": "Wzór jest jasny i delikatny. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:yellow,white,blue",
        "text": {
          "uk": "Тобі знадобляться жовта, біла і синя фарби.",
          "en": "You’ll need yellow, white and blue paint.",
          "pl": "Przydadzą ci się farby: żółta, biała i niebieska."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Три краплі жовтої, три краплі білої і одна крапля синьої.",
          "en": "Three drops of yellow, three drops of white and one drop of blue.",
          "pl": "Trzy krople żółtej, trzy krople białej i jedna kropla niebieskiej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Груші дозрівають зсередини назовні, тому їх зривають трохи твердими.",
          "en": "Pears ripen from the inside out, so they are picked while still a little hard.",
          "pl": "Gruszki dojrzewają od środka, dlatego zrywa się je jeszcze trochę twarde."
        }
      }
    ]
  },
  {
    "id": "T0164",
    "key": "mix:spruce",
    "level": 28,
    "category": "greens",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби ялиновий колір.",
      "en": "Mix spruce green paint.",
      "pl": "Zrób kolor świerkowy."
    },
    "payload": {
      "target": {
        "color": "spruce",
        "name": {
          "uk": "Ялиновий",
          "en": "spruce green",
          "pl": "świerkowy"
        },
        "hex": "#2D4E42",
        "glitter": null,
        "emoji": "🎄"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "violet",
        "brown"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "yellow": 1,
        "blue": 3,
        "black": 3
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок темнуватий. Порівняй його зі своєю чашею.",
          "en": "The sample is rather dark. Compare it with your bowl.",
          "pl": "Wzór jest dość ciemny. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:blue,black,yellow",
        "text": {
          "uk": "Тобі знадобляться синя, чорна і жовта фарби.",
          "en": "You’ll need blue, black and yellow paint.",
          "pl": "Przydadzą ci się farby: niebieska, czarna i żółta."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Три краплі синьої, три краплі чорної і одна крапля жовтої.",
          "en": "Three drops of blue, three drops of black and one drop of yellow.",
          "pl": "Trzy krople niebieskiej, trzy krople czarnej i jedna kropla żółtej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Ялинка лишається зеленою навіть узимку, тому її прикрашають на свята.",
          "en": "A spruce stays green even in winter, which is why it is decorated for the holidays.",
          "pl": "Świerk zostaje zielony nawet zimą, dlatego stroi się go na święta."
        }
      }
    ]
  },
  {
    "id": "T0165",
    "key": "mix:chestnut",
    "level": 28,
    "category": "yellows",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби каштановий колір.",
      "en": "Mix chestnut paint.",
      "pl": "Zrób kolor kasztanowy."
    },
    "payload": {
      "target": {
        "color": "chestnut",
        "name": {
          "uk": "Каштановий",
          "en": "chestnut",
          "pl": "kasztanowy"
        },
        "hex": "#8F5039",
        "glitter": null,
        "emoji": "🌰"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "violet",
        "brown"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "red": 2,
        "yellow": 2,
        "black": 3
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею.",
          "en": "The sample is calm, not too bright. Compare it with your bowl.",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:black,red,yellow",
        "text": {
          "uk": "Тобі знадобляться чорна, червона і жовта фарби.",
          "en": "You’ll need black, red and yellow paint.",
          "pl": "Przydadzą ci się farby: czarna, czerwona i żółta."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Три краплі чорної, дві краплі червоної і дві краплі жовтої.",
          "en": "Three drops of black, two drops of red and two drops of yellow.",
          "pl": "Trzy krople czarnej, dwie krople czerwonej i dwie krople żółtej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Їстівні каштани смажать на вогні, а кінські каштани їсти не можна.",
          "en": "Sweet chestnuts are roasted over a fire, but horse chestnuts must not be eaten.",
          "pl": "Jadalne kasztany piecze się nad ogniem, ale kasztanowca jeść nie wolno."
        }
      }
    ]
  },
  {
    "id": "T0166",
    "key": "mix:ocean",
    "level": 28,
    "category": "blues",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби океанський синій колір.",
      "en": "Mix ocean blue paint.",
      "pl": "Zrób kolor oceaniczny niebieski."
    },
    "payload": {
      "target": {
        "color": "ocean",
        "name": {
          "uk": "Океанський синій",
          "en": "ocean blue",
          "pl": "oceaniczny niebieski"
        },
        "hex": "#195A9B",
        "glitter": null,
        "emoji": "🐋"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green",
        "violet"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "blue": 5,
        "white": 1,
        "green": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок темнуватий. Порівняй його зі своєю чашею.",
          "en": "The sample is rather dark. Compare it with your bowl.",
          "pl": "Wzór jest dość ciemny. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:blue,white,green",
        "text": {
          "uk": "Тобі знадобляться синя, біла і зелена фарби.",
          "en": "You’ll need blue, white and green paint.",
          "pl": "Przydadzą ci się farby: niebieska, biała i zielona."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "П’ять крапель синьої, одна крапля білої і одна крапля зеленої.",
          "en": "Five drops of blue, one drop of white and one drop of green.",
          "pl": "Pięć kropli niebieskiej, jedna kropla białej i jedna kropla zielonej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Океани вкривають майже три чверті нашої планети.",
          "en": "Oceans cover almost three quarters of our planet.",
          "pl": "Oceany pokrywają prawie trzy czwarte naszej planety."
        }
      }
    ]
  },
  {
    "id": "T0167",
    "key": "mix:green+rainbow",
    "level": 28,
    "category": "shiny",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби зелений колір з райдужним блиском.",
      "en": "Mix green paint with rainbow glitter.",
      "pl": "Zrób kolor zielony z tęczowym brokatem."
    },
    "payload": {
      "target": {
        "color": "green",
        "name": {
          "uk": "Зелений з райдужним блиском",
          "en": "green with rainbow glitter",
          "pl": "zielony z tęczowym brokatem"
        },
        "hex": "#659E3F",
        "glitter": "rainbow",
        "emoji": "🪲"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green",
        "orange"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "yellow": 1,
        "blue": 1
      },
      "glitter": "rainbow",
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею. І він блищить!",
          "en": "The sample is calm, not too bright. Compare it with your bowl. And it sparkles!",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską. I błyszczy!"
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:yellow,blue,glitter:rainbow",
        "text": {
          "uk": "Тобі знадобляться жовта і синя фарби. І ще райдужний блиск.",
          "en": "You’ll need yellow and blue paint. And rainbow glitter too.",
          "pl": "Przydadzą ci się farby: żółta i niebieska. I jeszcze tęczowy brokat."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Одна крапля жовтої і одна крапля синьої. А потім — райдужний блиск.",
          "en": "One drop of yellow and one drop of blue. Then add rainbow glitter.",
          "pl": "Jedna kropla żółtej i jedna kropla niebieskiej. A potem tęczowy brokat."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Жуки-златки переливаються зеленим, синім і золотим.",
          "en": "Jewel beetles shimmer green, blue and gold.",
          "pl": "Bogatki mienią się zielono, niebiesko i złoto."
        }
      }
    ]
  }
]
```

## Рівень 29 — пастельно-рожевий, графітовий, морська хвиля… (завдання T0168–T0173)

```json
[
  {
    "id": "T0168",
    "key": "mix:pastelPink",
    "level": 29,
    "category": "reds",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби пастельно-рожевий колір.",
      "en": "Mix pastel pink paint.",
      "pl": "Zrób pastelowy róż."
    },
    "payload": {
      "target": {
        "color": "pastelPink",
        "name": {
          "uk": "Пастельно-рожевий",
          "en": "pastel pink",
          "pl": "pastelowy róż"
        },
        "hex": "#F1C4D1",
        "glitter": null,
        "emoji": "🎀"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green",
        "orange"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "red": 1,
        "white": 5,
        "green": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок світлий і ніжний. Порівняй його зі своєю чашею.",
          "en": "The sample is light and soft. Compare it with your bowl.",
          "pl": "Wzór jest jasny i delikatny. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,red,green",
        "text": {
          "uk": "Тобі знадобляться біла, червона і зелена фарби.",
          "en": "You’ll need white, red and green paint.",
          "pl": "Przydadzą ci się farby: biała, czerwona i zielona."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "П’ять крапель білої, одна крапля червоної і одна крапля зеленої.",
          "en": "Five drops of white, one drop of red and one drop of green.",
          "pl": "Pięć kropli białej, jedna kropla czerwonej i jedna kropla zielonej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Пастель — це м’які кольорові крейди; малюнки ними виходять ніжні, ніби в тумані.",
          "en": "Pastels are soft colored chalks; pictures made with them look gentle and misty.",
          "pl": "Pastele to miękkie kolorowe kredki; rysunki nimi wyglądają delikatnie, jak we mgle."
        }
      }
    ]
  },
  {
    "id": "T0169",
    "key": "mix:graphite",
    "level": 29,
    "category": "grays",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби графітовий колір.",
      "en": "Mix graphite paint.",
      "pl": "Zrób kolor grafitowy."
    },
    "payload": {
      "target": {
        "color": "graphite",
        "name": {
          "uk": "Графітовий",
          "en": "graphite",
          "pl": "grafitowy"
        },
        "hex": "#344859",
        "glitter": null,
        "emoji": "✏️"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "violet",
        "brown"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "blue": 3,
        "white": 1,
        "black": 4
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок темнуватий. Порівняй його зі своєю чашею.",
          "en": "The sample is rather dark. Compare it with your bowl.",
          "pl": "Wzór jest dość ciemny. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:black,blue,white",
        "text": {
          "uk": "Тобі знадобляться чорна, синя і біла фарби.",
          "en": "You’ll need black, blue and white paint.",
          "pl": "Przydadzą ci się farby: czarna, niebieska i biała."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Чотири краплі чорної, три краплі синьої і одна крапля білої.",
          "en": "Four drops of black, three drops of blue and one drop of white.",
          "pl": "Cztery krople czarnej, trzy krople niebieskiej i jedna kropla białej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Стрижень олівця роблять не зі свинцю, а з графіту, змішаного з глиною.",
          "en": "Pencil “lead” is not lead at all but graphite mixed with clay.",
          "pl": "Grafit w ołówku to nie ołów, tylko grafit zmieszany z glinką."
        }
      }
    ]
  },
  {
    "id": "T0170",
    "key": "mix:seaWave",
    "level": 29,
    "category": "blues",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби колір морської хвилі.",
      "en": "Mix sea wave paint.",
      "pl": "Zrób kolor morskiej fali."
    },
    "payload": {
      "target": {
        "color": "seaWave",
        "name": {
          "uk": "Морська хвиля",
          "en": "sea wave",
          "pl": "kolor morskiej fali"
        },
        "hex": "#569D9B",
        "glitter": null,
        "emoji": "🌊"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green",
        "violet"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "yellow": 1,
        "blue": 4,
        "white": 3
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею.",
          "en": "The sample is calm, not too bright. Compare it with your bowl.",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:blue,white,yellow",
        "text": {
          "uk": "Тобі знадобляться синя, біла і жовта фарби.",
          "en": "You’ll need blue, white and yellow paint.",
          "pl": "Przydadzą ci się farby: niebieska, biała i żółta."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Чотири краплі синьої, три краплі білої і одна крапля жовтої.",
          "en": "Four drops of blue, three drops of white and one drop of yellow.",
          "pl": "Cztery krople niebieskiej, trzy krople białej i jedna kropla żółtej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Хвилі в морі піднімає вітер: що сильніший вітер, то вищі хвилі.",
          "en": "Waves on the sea are raised by the wind: the stronger the wind, the higher the waves.",
          "pl": "Fale na morzu podnosi wiatr: im silniejszy wiatr, tym wyższe fale."
        }
      }
    ]
  },
  {
    "id": "T0171",
    "key": "mix:pastelGreen",
    "level": 29,
    "category": "greens",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби пастельно-зелений колір.",
      "en": "Mix pastel green paint.",
      "pl": "Zrób pastelową zieleń."
    },
    "payload": {
      "target": {
        "color": "pastelGreen",
        "name": {
          "uk": "Пастельно-зелений",
          "en": "pastel green",
          "pl": "pastelowa zieleń"
        },
        "hex": "#BEE0BE",
        "glitter": null,
        "emoji": "🧩"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green",
        "orange"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "yellow": 1,
        "blue": 2,
        "white": 6
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок світлий і ніжний. Порівняй його зі своєю чашею.",
          "en": "The sample is light and soft. Compare it with your bowl.",
          "pl": "Wzór jest jasny i delikatny. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,blue,yellow",
        "text": {
          "uk": "Тобі знадобляться біла, синя і жовта фарби.",
          "en": "You’ll need white, blue and yellow paint.",
          "pl": "Przydadzą ci się farby: biała, niebieska i żółta."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Шість крапель білої, дві краплі синьої і одна крапля жовтої.",
          "en": "Six drops of white, two drops of blue and one drop of yellow.",
          "pl": "Sześć kropli białej, dwie krople niebieskiej i jedna kropla żółtej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Пастельні кольори виходять, коли до яскравої фарби додають багато білої.",
          "en": "Pastel colors appear when lots of white is added to a bright paint.",
          "pl": "Kolory pastelowe powstają, gdy do jaskrawej farby doda się dużo białej."
        }
      }
    ]
  },
  {
    "id": "T0172",
    "key": "mix:pastelYellow",
    "level": 29,
    "category": "yellows",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби пастельно-жовтий колір.",
      "en": "Mix pastel yellow paint.",
      "pl": "Zrób kolor pastelowy żółty."
    },
    "payload": {
      "target": {
        "color": "pastelYellow",
        "name": {
          "uk": "Пастельно-жовтий",
          "en": "pastel yellow",
          "pl": "pastelowy żółty"
        },
        "hex": "#ECEF8D",
        "glitter": null,
        "emoji": "🐥"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green",
        "orange"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "yellow": 2,
        "white": 6,
        "black": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок світлий і ніжний. Порівняй його зі своєю чашею.",
          "en": "The sample is light and soft. Compare it with your bowl.",
          "pl": "Wzór jest jasny i delikatny. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,yellow,black",
        "text": {
          "uk": "Тобі знадобляться біла, жовта і чорна фарби.",
          "en": "You’ll need white, yellow and black paint.",
          "pl": "Przydadzą ci się farby: biała, żółta i czarna."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Шість крапель білої, дві краплі жовтої і одна крапля чорної.",
          "en": "Six drops of white, two drops of yellow and one drop of black.",
          "pl": "Sześć kropli białej, dwie krople żółtej i jedna kropla czarnej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Курчата вилуплюються вкриті жовтим пухом, а пір’я виростає пізніше.",
          "en": "Chicks hatch covered in yellow fluff; their feathers grow later.",
          "pl": "Kurczęta wykluwają się w żółtym puchu, a pióra wyrastają później."
        }
      }
    ]
  },
  {
    "id": "T0173",
    "key": "mix:green+silver",
    "level": 29,
    "category": "shiny",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби зелений колір зі срібним блиском.",
      "en": "Mix green paint with silver glitter.",
      "pl": "Zrób kolor zielony ze srebrnym brokatem."
    },
    "payload": {
      "target": {
        "color": "green",
        "name": {
          "uk": "Зелений зі срібним блиском",
          "en": "green with silver glitter",
          "pl": "zielony ze srebrnym brokatem"
        },
        "hex": "#659E3F",
        "glitter": "silver",
        "emoji": "🌿"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green",
        "cyan"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "yellow": 1,
        "blue": 1
      },
      "glitter": "silver",
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею. І він блищить!",
          "en": "The sample is calm, not too bright. Compare it with your bowl. And it sparkles!",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską. I błyszczy!"
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:yellow,blue,glitter:silver",
        "text": {
          "uk": "Тобі знадобляться жовта і синя фарби. І ще срібний блиск.",
          "en": "You’ll need yellow and blue paint. And silver glitter too.",
          "pl": "Przydadzą ci się farby: żółta i niebieska. I jeszcze srebrny brokat."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Одна крапля жовтої і одна крапля синьої. А потім — срібний блиск.",
          "en": "One drop of yellow and one drop of blue. Then add silver glitter.",
          "pl": "Jedna kropla żółtej i jedna kropla niebieskiej. A potem srebrny brokat."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Листя оливи зверху зелене, а знизу сріблясте.",
          "en": "Olive leaves are green on top and silvery underneath.",
          "pl": "Liście oliwki są zielone z wierzchu, a srebrzyste od spodu."
        }
      }
    ]
  }
]
```

## Рівень 30 — пшеничний, фламінго, світло-ліловий… (завдання T0174–T0179)

```json
[
  {
    "id": "T0174",
    "key": "mix:wheat",
    "level": 30,
    "category": "yellows",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби пшеничний колір.",
      "en": "Mix wheat paint.",
      "pl": "Zrób kolor pszeniczny."
    },
    "payload": {
      "target": {
        "color": "wheat",
        "name": {
          "uk": "Пшеничний",
          "en": "wheat",
          "pl": "pszeniczny"
        },
        "hex": "#F0DBAF",
        "glitter": null,
        "emoji": "🌾"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green",
        "orange"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "white": 6,
        "black": 1,
        "orange": 2
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок світлий і ніжний. Порівняй його зі своєю чашею.",
          "en": "The sample is light and soft. Compare it with your bowl.",
          "pl": "Wzór jest jasny i delikatny. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,orange,black",
        "text": {
          "uk": "Тобі знадобляться біла, помаранчева і чорна фарби.",
          "en": "You’ll need white, orange and black paint.",
          "pl": "Przydadzą ci się farby: biała, pomarańczowa i czarna."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Шість крапель білої, дві краплі помаранчевої і одна крапля чорної.",
          "en": "Six drops of white, two drops of orange and one drop of black.",
          "pl": "Sześć kropli białej, dwie krople pomarańczowej i jedna kropla czarnej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "З одного колоска пшениці можна вибрати кілька десятків зернят.",
          "en": "One ear of wheat holds a few dozen grains.",
          "pl": "Z jednego kłosa pszenicy można wyłuskać kilkadziesiąt ziaren."
        }
      }
    ]
  },
  {
    "id": "T0175",
    "key": "mix:flamingo",
    "level": 30,
    "category": "reds",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби колір фламінго.",
      "en": "Mix flamingo pink paint.",
      "pl": "Zrób róż flaminga."
    },
    "payload": {
      "target": {
        "color": "flamingo",
        "name": {
          "uk": "Фламінго",
          "en": "flamingo pink",
          "pl": "róż flaminga"
        },
        "hex": "#FF8EAE",
        "glitter": null,
        "emoji": "🦩"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "orange",
        "magenta"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "red": 3,
        "yellow": 1,
        "white": 6
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею.",
          "en": "The sample is calm, not too bright. Compare it with your bowl.",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,red,yellow",
        "text": {
          "uk": "Тобі знадобляться біла, червона і жовта фарби.",
          "en": "You’ll need white, red and yellow paint.",
          "pl": "Przydadzą ci się farby: biała, czerwona i żółta."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Шість крапель білої, три краплі червоної і одна крапля жовтої.",
          "en": "Six drops of white, three drops of red and one drop of yellow.",
          "pl": "Sześć kropli białej, trzy krople czerwonej i jedna kropla żółtej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Фламінго народжуються сірими, а рожевими стають від рачків, яких їдять.",
          "en": "Flamingos hatch gray and turn pink from the tiny shrimp they eat.",
          "pl": "Flamingi wykluwają się szare, a różowe stają się od skorupiaków, które jedzą."
        }
      }
    ]
  },
  {
    "id": "T0176",
    "key": "mix:lightLilac",
    "level": 30,
    "category": "purples",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби світло-ліловий колір.",
      "en": "Mix light lilac paint.",
      "pl": "Zrób kolor jasnoliliowy."
    },
    "payload": {
      "target": {
        "color": "lightLilac",
        "name": {
          "uk": "Світло-ліловий",
          "en": "light lilac",
          "pl": "jasnoliliowy"
        },
        "hex": "#D2CAEF",
        "glitter": null,
        "emoji": "🦄"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "orange",
        "cyan"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "red": 1,
        "blue": 2,
        "white": 7
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок світлий і ніжний. Порівняй його зі своєю чашею.",
          "en": "The sample is light and soft. Compare it with your bowl.",
          "pl": "Wzór jest jasny i delikatny. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,blue,red",
        "text": {
          "uk": "Тобі знадобляться біла, синя і червона фарби.",
          "en": "You’ll need white, blue and red paint.",
          "pl": "Przydadzą ci się farby: biała, niebieska i czerwona."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Сім крапель білої, дві краплі синьої і одна крапля червоної.",
          "en": "Seven drops of white, two drops of blue and one drop of red.",
          "pl": "Siedem kropli białej, dwie krople niebieskiej i jedna kropla czerwonej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Улітку лавандові поля на півдні Франції стають світло-ліловими аж до обрію.",
          "en": "In summer the lavender fields of southern France turn light lilac as far as the eye can see.",
          "pl": "Latem pola lawendy na południu Francji robią się jasnoliliowe aż po horyzont."
        }
      }
    ]
  },
  {
    "id": "T0177",
    "key": "mix:orange+gold",
    "level": 30,
    "category": "shiny",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби помаранчевий колір із золотим блиском.",
      "en": "Mix orange paint with gold glitter.",
      "pl": "Zrób kolor pomarańczowy ze złotym brokatem."
    },
    "payload": {
      "target": {
        "color": "orange",
        "name": {
          "uk": "Помаранчевий із золотим блиском",
          "en": "orange with gold glitter",
          "pl": "pomarańczowy ze złotym brokatem"
        },
        "hex": "#FF822F",
        "glitter": "gold",
        "emoji": "🐠"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green",
        "orange"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "red": 1,
        "yellow": 2
      },
      "glitter": "gold",
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок яскравий і соковитий. Порівняй його зі своєю чашею. І він блищить!",
          "en": "The sample is bright and bold. Compare it with your bowl. And it sparkles!",
          "pl": "Wzór jest jaskrawy i soczysty. Porównaj go ze swoją miską. I błyszczy!"
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:yellow,red,glitter:gold",
        "text": {
          "uk": "Тобі знадобляться жовта і червона фарби. І ще золотий блиск.",
          "en": "You’ll need yellow and red paint. And gold glitter too.",
          "pl": "Przydadzą ci się farby: żółta i czerwona. I jeszcze złoty brokat."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Дві краплі жовтої і одна крапля червоної. А потім — золотий блиск.",
          "en": "Two drops of yellow and one drop of red. Then add gold glitter.",
          "pl": "Dwie krople żółtej i jedna kropla czerwonej. A potem złoty brokat."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Золоті рибки — родичі карасів; їх вивели в Китаї понад тисячу років тому.",
          "en": "Goldfish are cousins of carp; they were bred in China over a thousand years ago.",
          "pl": "Złote rybki to krewne karasi; wyhodowano je w Chinach ponad tysiąc lat temu."
        }
      }
    ]
  },
  {
    "id": "T0178",
    "key": "mix:aluminium",
    "level": 30,
    "category": "grays",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби алюмінієвий колір.",
      "en": "Mix aluminium paint.",
      "pl": "Zrób kolor aluminiowy."
    },
    "payload": {
      "target": {
        "color": "aluminium",
        "name": {
          "uk": "Алюмінієвий",
          "en": "aluminium",
          "pl": "aluminiowy"
        },
        "hex": "#A7A7A7",
        "glitter": "silver",
        "emoji": "🥫"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green",
        "cyan"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "white": 1,
        "black": 1
      },
      "glitter": "silver",
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок сіруватий, зовсім не яскравий. Порівняй його зі своєю чашею. І він блищить!",
          "en": "The sample is grayish, not bright at all. Compare it with your bowl. And it sparkles!",
          "pl": "Wzór jest szarawy, wcale nie jaskrawy. Porównaj go ze swoją miską. I błyszczy!"
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,black,glitter:silver",
        "text": {
          "uk": "Тобі знадобляться біла і чорна фарби. І ще срібний блиск.",
          "en": "You’ll need white and black paint. And silver glitter too.",
          "pl": "Przydadzą ci się farby: biała i czarna. I jeszcze srebrny brokat."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Одна крапля білої і одна крапля чорної. А потім — срібний блиск.",
          "en": "One drop of white and one drop of black. Then add silver glitter.",
          "pl": "Jedna kropla białej i jedna kropla czarnej. A potem srebrny brokat."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Алюміній такий легкий, що з нього роблять літаки й бляшанки.",
          "en": "Aluminium is so light that planes and cans are made of it.",
          "pl": "Aluminium jest tak lekkie, że robi się z niego samoloty i puszki."
        }
      }
    ]
  },
  {
    "id": "T0179",
    "key": "mix:orange+rainbow",
    "level": 30,
    "category": "shiny",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби помаранчевий колір з райдужним блиском.",
      "en": "Mix orange paint with rainbow glitter.",
      "pl": "Zrób kolor pomarańczowy z tęczowym brokatem."
    },
    "payload": {
      "target": {
        "color": "orange",
        "name": {
          "uk": "Помаранчевий з райдужним блиском",
          "en": "orange with rainbow glitter",
          "pl": "pomarańczowy z tęczowym brokatem"
        },
        "hex": "#FF822F",
        "glitter": "rainbow",
        "emoji": "🔥"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green",
        "orange"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "red": 1,
        "yellow": 2
      },
      "glitter": "rainbow",
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок яскравий і соковитий. Порівняй його зі своєю чашею. І він блищить!",
          "en": "The sample is bright and bold. Compare it with your bowl. And it sparkles!",
          "pl": "Wzór jest jaskrawy i soczysty. Porównaj go ze swoją miską. I błyszczy!"
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:yellow,red,glitter:rainbow",
        "text": {
          "uk": "Тобі знадобляться жовта і червона фарби. І ще райдужний блиск.",
          "en": "You’ll need yellow and red paint. And rainbow glitter too.",
          "pl": "Przydadzą ci się farby: żółta i czerwona. I jeszcze tęczowy brokat."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Дві краплі жовтої і одна крапля червоної. А потім — райдужний блиск.",
          "en": "Two drops of yellow and one drop of red. Then add rainbow glitter.",
          "pl": "Dwie krople żółtej i jedna kropla czerwonej. A potem tęczowy brokat."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Буває помаранчевий опал — його так і звуть «вогняним».",
          "en": "There is an orange opal, called the fire opal.",
          "pl": "Bywa pomarańczowy opal — nazywa się go ognistym."
        }
      }
    ]
  }
]
```

## Рівень 31 — помаранчевий з кришталевим блиском, блакитний зі срібним блиском, блакитний з райдужним блиском… (завдання T0180–T0185)

```json
[
  {
    "id": "T0180",
    "key": "mix:orange+crystal",
    "level": 31,
    "category": "shiny",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби помаранчевий колір з кришталевим блиском.",
      "en": "Mix orange paint with crystal glitter.",
      "pl": "Zrób kolor pomarańczowy z kryształowym brokatem."
    },
    "payload": {
      "target": {
        "color": "orange",
        "name": {
          "uk": "Помаранчевий з кришталевим блиском",
          "en": "orange with crystal glitter",
          "pl": "pomarańczowy z kryształowym brokatem"
        },
        "hex": "#FF822F",
        "glitter": "crystal",
        "emoji": "🔶"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green",
        "orange"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "red": 1,
        "yellow": 2
      },
      "glitter": "crystal",
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок яскравий і соковитий. Порівняй його зі своєю чашею. І він блищить!",
          "en": "The sample is bright and bold. Compare it with your bowl. And it sparkles!",
          "pl": "Wzór jest jaskrawy i soczysty. Porównaj go ze swoją miską. I błyszczy!"
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:yellow,red,glitter:crystal",
        "text": {
          "uk": "Тобі знадобляться жовта і червона фарби. І ще кришталевий блиск.",
          "en": "You’ll need yellow and red paint. And crystal glitter too.",
          "pl": "Przydadzą ci się farby: żółta i czerwona. I jeszcze kryształowy brokat."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Дві краплі жовтої і одна крапля червоної. А потім — кришталевий блиск.",
          "en": "Two drops of yellow and one drop of red. Then add crystal glitter.",
          "pl": "Dwie krople żółtej i jedna kropla czerwonej. A potem kryształowy brokat."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Цитрин — жовто-помаранчевий кристал кварцу.",
          "en": "Citrine is a yellow-orange crystal of quartz.",
          "pl": "Cytryn to żółtopomarańczowy kryształ kwarcu."
        }
      }
    ]
  },
  {
    "id": "T0181",
    "key": "mix:lightBlue+silver",
    "level": 31,
    "category": "shiny",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби блакитний колір зі срібним блиском.",
      "en": "Mix light blue paint with silver glitter.",
      "pl": "Zrób kolor błękitny ze srebrnym brokatem."
    },
    "payload": {
      "target": {
        "color": "lightBlue",
        "name": {
          "uk": "Блакитний зі срібним блиском",
          "en": "light blue with silver glitter",
          "pl": "błękitny ze srebrnym brokatem"
        },
        "hex": "#A8CCF8",
        "glitter": "silver",
        "emoji": "❄️"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "orange",
        "cyan"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "blue": 1,
        "white": 2
      },
      "glitter": "silver",
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок світлий і ніжний. Порівняй його зі своєю чашею. І він блищить!",
          "en": "The sample is light and soft. Compare it with your bowl. And it sparkles!",
          "pl": "Wzór jest jasny i delikatny. Porównaj go ze swoją miską. I błyszczy!"
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,blue,glitter:silver",
        "text": {
          "uk": "Тобі знадобляться біла і синя фарби. І ще срібний блиск.",
          "en": "You’ll need white and blue paint. And silver glitter too.",
          "pl": "Przydadzą ci się farby: biała i niebieska. I jeszcze srebrny brokat."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Дві краплі білої і одна крапля синьої. А потім — срібний блиск.",
          "en": "Two drops of white and one drop of blue. Then add silver glitter.",
          "pl": "Dwie krople białej i jedna kropla niebieskiej. A potem srebrny brokat."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Іній на вікні блищить, бо крихітні кристалики льоду відбивають світло.",
          "en": "Frost on a window sparkles because tiny ice crystals reflect light.",
          "pl": "Szron na szybie lśni, bo malutkie kryształki lodu odbijają światło."
        }
      }
    ]
  },
  {
    "id": "T0182",
    "key": "mix:lightBlue+rainbow",
    "level": 31,
    "category": "shiny",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби блакитний колір з райдужним блиском.",
      "en": "Mix light blue paint with rainbow glitter.",
      "pl": "Zrób kolor błękitny z tęczowym brokatem."
    },
    "payload": {
      "target": {
        "color": "lightBlue",
        "name": {
          "uk": "Блакитний з райдужним блиском",
          "en": "light blue with rainbow glitter",
          "pl": "błękitny z tęczowym brokatem"
        },
        "hex": "#A8CCF8",
        "glitter": "rainbow",
        "emoji": "💎"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "orange",
        "cyan"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "blue": 1,
        "white": 2
      },
      "glitter": "rainbow",
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок світлий і ніжний. Порівняй його зі своєю чашею. І він блищить!",
          "en": "The sample is light and soft. Compare it with your bowl. And it sparkles!",
          "pl": "Wzór jest jasny i delikatny. Porównaj go ze swoją miską. I błyszczy!"
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,blue,glitter:rainbow",
        "text": {
          "uk": "Тобі знадобляться біла і синя фарби. І ще райдужний блиск.",
          "en": "You’ll need white and blue paint. And rainbow glitter too.",
          "pl": "Przydadzą ci się farby: biała i niebieska. I jeszcze tęczowy brokat."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Дві краплі білої і одна крапля синьої. А потім — райдужний блиск.",
          "en": "Two drops of white and one drop of blue. Then add rainbow glitter.",
          "pl": "Dwie krople białej i jedna kropla niebieskiej. A potem tęczowy brokat."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Опал — камінь, усередині якого грають усі кольори веселки.",
          "en": "Opal is a stone with all the colors of the rainbow playing inside.",
          "pl": "Opal to kamień, w którym grają wszystkie kolory tęczy."
        }
      }
    ]
  },
  {
    "id": "T0183",
    "key": "mix:gray+rainbow",
    "level": 31,
    "category": "shiny",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби сірий колір з райдужним блиском.",
      "en": "Mix gray paint with rainbow glitter.",
      "pl": "Zrób kolor szary z tęczowym brokatem."
    },
    "payload": {
      "target": {
        "color": "gray",
        "name": {
          "uk": "Сірий з райдужним блиском",
          "en": "gray with rainbow glitter",
          "pl": "szary z tęczowym brokatem"
        },
        "hex": "#767676",
        "glitter": "rainbow",
        "emoji": "🕊️"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "violet",
        "brown"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "white": 1,
        "black": 2
      },
      "glitter": "rainbow",
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок сіруватий, зовсім не яскравий. Порівняй його зі своєю чашею. І він блищить!",
          "en": "The sample is grayish, not bright at all. Compare it with your bowl. And it sparkles!",
          "pl": "Wzór jest szarawy, wcale nie jaskrawy. Porównaj go ze swoją miską. I błyszczy!"
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:black,white,glitter:rainbow",
        "text": {
          "uk": "Тобі знадобляться чорна і біла фарби. І ще райдужний блиск.",
          "en": "You’ll need black and white paint. And rainbow glitter too.",
          "pl": "Przydadzą ci się farby: czarna i biała. I jeszcze tęczowy brokat."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Дві краплі чорної і одна крапля білої. А потім — райдужний блиск.",
          "en": "Two drops of black and one drop of white. Then add rainbow glitter.",
          "pl": "Dwie krople czarnej i jedna kropla białej. A potem tęczowy brokat."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Шия сірого голуба переливається зеленим і фіолетовим.",
          "en": "A gray pigeon’s neck shimmers green and purple.",
          "pl": "Szyja szarego gołębia mieni się zielono i fioletowo."
        }
      }
    ]
  },
  {
    "id": "T0184",
    "key": "mix:anthracite",
    "level": 31,
    "category": "grays",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби антрацитовий колір.",
      "en": "Mix anthracite paint.",
      "pl": "Zrób kolor antracytowy."
    },
    "payload": {
      "target": {
        "color": "anthracite",
        "name": {
          "uk": "Антрацитовий",
          "en": "anthracite",
          "pl": "antracytowy"
        },
        "hex": "#22303B",
        "glitter": null,
        "emoji": "🪨"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "violet",
        "brown"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "blue": 2,
        "black": 3
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок дуже темний. Порівняй його зі своєю чашею.",
          "en": "The sample is very dark. Compare it with your bowl.",
          "pl": "Wzór jest bardzo ciemny. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:black,blue",
        "text": {
          "uk": "Тобі знадобляться чорна і синя фарби.",
          "en": "You’ll need black and blue paint.",
          "pl": "Przydadzą ci się farby: czarna i niebieska."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Три краплі чорної і дві краплі синьої.",
          "en": "Three drops of black and two drops of blue.",
          "pl": "Trzy krople czarnej i dwie krople niebieskiej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Антрацит — найтвердіше й найблискучіше кам’яне вугілля.",
          "en": "Anthracite is the hardest and shiniest kind of coal.",
          "pl": "Antracyt to najtwardszy i najbardziej błyszczący węgiel kamienny."
        }
      }
    ]
  },
  {
    "id": "T0185",
    "key": "mix:darkPurpur",
    "level": 31,
    "category": "purples",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби темно-пурпуровий колір.",
      "en": "Mix dark purple paint.",
      "pl": "Zrób kolor ciemnopurpurowy."
    },
    "payload": {
      "target": {
        "color": "darkPurpur",
        "name": {
          "uk": "Темно-пурпуровий",
          "en": "dark purple",
          "pl": "ciemnopurpurowy"
        },
        "hex": "#572543",
        "glitter": null,
        "emoji": "🍲"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "violet",
        "brown"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "red": 2,
        "black": 3
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок темнуватий. Порівняй його зі своєю чашею.",
          "en": "The sample is rather dark. Compare it with your bowl.",
          "pl": "Wzór jest dość ciemny. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:black,red",
        "text": {
          "uk": "Тобі знадобляться чорна і червона фарби.",
          "en": "You’ll need black and red paint.",
          "pl": "Przydadzą ci się farby: czarna i czerwona."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Три краплі чорної і дві краплі червоної.",
          "en": "Three drops of black and two drops of red.",
          "pl": "Trzy krople czarnej i dwie krople czerwonej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Буряк дає борщу його колір — у ньому є темно-пурпурова речовина.",
          "en": "Beetroot gives borscht its color — it holds a dark purple substance.",
          "pl": "Burak daje barszczowi kolor — jest w nim ciemnopurpurowy barwnik."
        }
      }
    ]
  }
]
```

## Рівень 32 — платиновий, рожевий з перламутровим блиском, бурштиновий… (завдання T0186–T0191)

```json
[
  {
    "id": "T0186",
    "key": "mix:platinum",
    "level": 32,
    "category": "grays",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби платиновий колір.",
      "en": "Mix platinum paint.",
      "pl": "Zrób kolor platynowy."
    },
    "payload": {
      "target": {
        "color": "platinum",
        "name": {
          "uk": "Платиновий",
          "en": "platinum",
          "pl": "platynowy"
        },
        "hex": "#DDDDDD",
        "glitter": "silver",
        "emoji": "💍"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "orange",
        "cyan"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "white": 3,
        "black": 1
      },
      "glitter": "silver",
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок світлий і ніжний. Порівняй його зі своєю чашею. І він блищить!",
          "en": "The sample is light and soft. Compare it with your bowl. And it sparkles!",
          "pl": "Wzór jest jasny i delikatny. Porównaj go ze swoją miską. I błyszczy!"
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,black,glitter:silver",
        "text": {
          "uk": "Тобі знадобляться біла і чорна фарби. І ще срібний блиск.",
          "en": "You’ll need white and black paint. And silver glitter too.",
          "pl": "Przydadzą ci się farby: biała i czarna. I jeszcze srebrny brokat."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Три краплі білої і одна крапля чорної. А потім — срібний блиск.",
          "en": "Three drops of white and one drop of black. Then add silver glitter.",
          "pl": "Trzy krople białej i jedna kropla czarnej. A potem srebrny brokat."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Платина — важкий і рідкісний метал, рідший за золото.",
          "en": "Platinum is a heavy, rare metal — rarer than gold.",
          "pl": "Platyna to ciężki i rzadki metal — rzadszy od złota."
        }
      }
    ]
  },
  {
    "id": "T0187",
    "key": "mix:pink+pearl",
    "level": 32,
    "category": "shiny",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби рожевий колір з перламутровим блиском.",
      "en": "Mix pink paint with pearl glitter.",
      "pl": "Zrób kolor różowy z perłowym brokatem."
    },
    "payload": {
      "target": {
        "color": "pink",
        "name": {
          "uk": "Рожевий з перламутровим блиском",
          "en": "pink with pearl glitter",
          "pl": "różowy z perłowym brokatem"
        },
        "hex": "#FFA5DA",
        "glitter": "pearl",
        "emoji": "🐚"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "orange",
        "violet"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "red": 1,
        "white": 3
      },
      "glitter": "pearl",
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок світлий і ніжний. Порівняй його зі своєю чашею. І він блищить!",
          "en": "The sample is light and soft. Compare it with your bowl. And it sparkles!",
          "pl": "Wzór jest jasny i delikatny. Porównaj go ze swoją miską. I błyszczy!"
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,red,glitter:pearl",
        "text": {
          "uk": "Тобі знадобляться біла і червона фарби. І ще перламутровий блиск.",
          "en": "You’ll need white and red paint. And pearl glitter too.",
          "pl": "Przydadzą ci się farby: biała i czerwona. I jeszcze perłowy brokat."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Три краплі білої і одна крапля червоної. А потім — перламутровий блиск.",
          "en": "Three drops of white and one drop of red. Then add pearl glitter.",
          "pl": "Trzy krople białej i jedna kropla czerwonej. A potem perłowy brokat."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Усередині деяких мушель перламутр рожевий і переливається.",
          "en": "Inside some shells mother-of-pearl is pink and shimmers.",
          "pl": "W niektórych muszlach masa perłowa jest różowa i się mieni."
        }
      }
    ]
  },
  {
    "id": "T0188",
    "key": "mix:amber",
    "level": 32,
    "category": "reds",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби бурштиновий колір.",
      "en": "Mix amber paint.",
      "pl": "Zrób kolor bursztynowy."
    },
    "payload": {
      "target": {
        "color": "amber",
        "name": {
          "uk": "Бурштиновий",
          "en": "amber",
          "pl": "bursztynowy"
        },
        "hex": "#FFAB24",
        "glitter": null,
        "emoji": "🟠"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green",
        "orange"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "red": 1,
        "yellow": 4
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок світлий і ніжний. Порівняй його зі своєю чашею.",
          "en": "The sample is light and soft. Compare it with your bowl.",
          "pl": "Wzór jest jasny i delikatny. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:yellow,red",
        "text": {
          "uk": "Тобі знадобляться жовта і червона фарби.",
          "en": "You’ll need yellow and red paint.",
          "pl": "Przydadzą ci się farby: żółta i czerwona."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Чотири краплі жовтої і одна крапля червоної.",
          "en": "Four drops of yellow and one drop of red.",
          "pl": "Cztery krople żółtej i jedna kropla czerwonej."
        }
      }
    ],
    "facts": [
      {
        "own": true,
        "text": {
          "uk": "Бурштин — скам’яніла смола давніх дерев; в Україні його знаходять на Поліссі.",
          "en": "Amber is tree resin that turned hard over millions of years.",
          "pl": "Bursztyn to żywica dawnych drzew, która stwardniała przez miliony lat; dużo go nad Bałtykiem."
        }
      }
    ]
  },
  {
    "id": "T0189",
    "key": "mix:forgetMeNot",
    "level": 32,
    "category": "blues",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби незабудковий колір.",
      "en": "Mix forget-me-not blue paint.",
      "pl": "Zrób kolor niezapominajkowy."
    },
    "payload": {
      "target": {
        "color": "forgetMeNot",
        "name": {
          "uk": "Незабудковий",
          "en": "forget-me-not blue",
          "pl": "niezapominajkowy"
        },
        "hex": "#93BEF5",
        "glitter": null,
        "emoji": "🌼"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green",
        "cyan"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "blue": 2,
        "white": 3
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею.",
          "en": "The sample is calm, not too bright. Compare it with your bowl.",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,blue",
        "text": {
          "uk": "Тобі знадобляться біла і синя фарби.",
          "en": "You’ll need white and blue paint.",
          "pl": "Przydadzą ci się farby: biała i niebieska."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Три краплі білої і дві краплі синьої.",
          "en": "Three drops of white and two drops of blue.",
          "pl": "Trzy krople białej i dwie krople niebieskiej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Незабудки — дрібні блакитні квіточки з жовтим вічком посередині.",
          "en": "Forget-me-nots are tiny blue flowers with a yellow eye in the middle.",
          "pl": "Niezapominajki to drobne niebieskie kwiatki z żółtym oczkiem pośrodku."
        }
      }
    ]
  },
  {
    "id": "T0190",
    "key": "mix:pebble",
    "level": 32,
    "category": "grays",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби гальковий колір.",
      "en": "Mix pebble gray paint.",
      "pl": "Zrób kolor kamyczkowy."
    },
    "payload": {
      "target": {
        "color": "pebble",
        "name": {
          "uk": "Гальковий",
          "en": "pebble gray",
          "pl": "kamyczkowy"
        },
        "hex": "#8B8B8B",
        "glitter": null,
        "emoji": "🪨"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green",
        "cyan"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "white": 2,
        "black": 3
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок сіруватий, зовсім не яскравий. Порівняй його зі своєю чашею.",
          "en": "The sample is grayish, not bright at all. Compare it with your bowl.",
          "pl": "Wzór jest szarawy, wcale nie jaskrawy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:black,white",
        "text": {
          "uk": "Тобі знадобляться чорна і біла фарби.",
          "en": "You’ll need black and white paint.",
          "pl": "Przydadzą ci się farby: czarna i biała."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Три краплі чорної і дві краплі білої.",
          "en": "Three drops of black and two drops of white.",
          "pl": "Trzy krople czarnej i dwie krople białej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Галька кругла, бо вода роками котила й шліфувала камінці.",
          "en": "Pebbles are round because water rolled and polished them for years.",
          "pl": "Kamyki są okrągłe, bo woda latami je toczyła i szlifowała."
        }
      }
    ]
  },
  {
    "id": "T0191",
    "key": "mix:pink+rainbow",
    "level": 32,
    "category": "shiny",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби рожевий колір з райдужним блиском.",
      "en": "Mix pink paint with rainbow glitter.",
      "pl": "Zrób kolor różowy z tęczowym brokatem."
    },
    "payload": {
      "target": {
        "color": "pink",
        "name": {
          "uk": "Рожевий з райдужним блиском",
          "en": "pink with rainbow glitter",
          "pl": "różowy z tęczowym brokatem"
        },
        "hex": "#FFA5DA",
        "glitter": "rainbow",
        "emoji": "🐟"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "orange",
        "violet"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "red": 1,
        "white": 3
      },
      "glitter": "rainbow",
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок світлий і ніжний. Порівняй його зі своєю чашею. І він блищить!",
          "en": "The sample is light and soft. Compare it with your bowl. And it sparkles!",
          "pl": "Wzór jest jasny i delikatny. Porównaj go ze swoją miską. I błyszczy!"
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,red,glitter:rainbow",
        "text": {
          "uk": "Тобі знадобляться біла і червона фарби. І ще райдужний блиск.",
          "en": "You’ll need white and red paint. And rainbow glitter too.",
          "pl": "Przydadzą ci się farby: biała i czerwona. I jeszcze tęczowy brokat."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Три краплі білої і одна крапля червоної. А потім — райдужний блиск.",
          "en": "Three drops of white and one drop of red. Then add rainbow glitter.",
          "pl": "Trzy krople białej i jedna kropla czerwonej. A potem tęczowy brokat."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Райдужна форель має рожеву смужку вздовж боку, що переливається.",
          "en": "A rainbow trout has a shimmering pink stripe along its side.",
          "pl": "Pstrąg tęczowy ma wzdłuż boku mieniący się różowy pas."
        }
      }
    ]
  }
]
```

## Рівень 33 — кобальтовий, рожевий із золотим блиском, лілейний… (завдання T0192–T0197)

```json
[
  {
    "id": "T0192",
    "key": "mix:cobalt",
    "level": 33,
    "category": "blues",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби кобальтовий колір.",
      "en": "Mix cobalt blue paint.",
      "pl": "Zrób kolor kobaltowy."
    },
    "payload": {
      "target": {
        "color": "cobalt",
        "name": {
          "uk": "Кобальтовий",
          "en": "cobalt blue",
          "pl": "kobaltowy"
        },
        "hex": "#1C42A9",
        "glitter": null,
        "emoji": "🏺"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "violet",
        "brown"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "blue": 5,
        "black": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок темнуватий. Порівняй його зі своєю чашею.",
          "en": "The sample is rather dark. Compare it with your bowl.",
          "pl": "Wzór jest dość ciemny. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:blue,black",
        "text": {
          "uk": "Тобі знадобляться синя і чорна фарби.",
          "en": "You’ll need blue and black paint.",
          "pl": "Przydadzą ci się farby: niebieska i czarna."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "П’ять крапель синьої і одна крапля чорної.",
          "en": "Five drops of blue and one drop of black.",
          "pl": "Pięć kropli niebieskiej i jedna kropla czarnej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Синій візерунок на старовинному китайському посуді малювали фарбою з кобальту.",
          "en": "The blue patterns on old Chinese porcelain were painted with cobalt.",
          "pl": "Niebieskie wzory na dawnej chińskiej porcelanie malowano farbą z kobaltu."
        }
      }
    ]
  },
  {
    "id": "T0193",
    "key": "mix:pink+gold",
    "level": 33,
    "category": "shiny",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби рожевий колір із золотим блиском.",
      "en": "Mix pink paint with gold glitter.",
      "pl": "Zrób kolor różowy ze złotym brokatem."
    },
    "payload": {
      "target": {
        "color": "pink",
        "name": {
          "uk": "Рожевий із золотим блиском",
          "en": "pink with gold glitter",
          "pl": "różowy ze złotym brokatem"
        },
        "hex": "#FFA5DA",
        "glitter": "gold",
        "emoji": "💍"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "orange",
        "violet"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "red": 1,
        "white": 3
      },
      "glitter": "gold",
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок світлий і ніжний. Порівняй його зі своєю чашею. І він блищить!",
          "en": "The sample is light and soft. Compare it with your bowl. And it sparkles!",
          "pl": "Wzór jest jasny i delikatny. Porównaj go ze swoją miską. I błyszczy!"
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,red,glitter:gold",
        "text": {
          "uk": "Тобі знадобляться біла і червона фарби. І ще золотий блиск.",
          "en": "You’ll need white and red paint. And gold glitter too.",
          "pl": "Przydadzą ci się farby: biała i czerwona. I jeszcze złoty brokat."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Три краплі білої і одна крапля червоної. А потім — золотий блиск.",
          "en": "Three drops of white and one drop of red. Then add gold glitter.",
          "pl": "Trzy krople białej i jedna kropla czerwonej. A potem złoty brokat."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Рожеве золото — це золото з домішкою міді.",
          "en": "Rose gold is gold mixed with a little copper.",
          "pl": "Różowe złoto to złoto z domieszką miedzi."
        }
      }
    ]
  },
  {
    "id": "T0194",
    "key": "mix:lily",
    "level": 33,
    "category": "grays",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби лілейний колір.",
      "en": "Mix lily white paint.",
      "pl": "Zrób liliową biel."
    },
    "payload": {
      "target": {
        "color": "lily",
        "name": {
          "uk": "Лілейний",
          "en": "lily white",
          "pl": "liliowa biel"
        },
        "hex": "#F4E8F7",
        "glitter": null,
        "emoji": "🪷"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "orange",
        "violet"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "white": 5,
        "violet": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок майже білий — лише ледь-ледь кольоровий. Порівняй його зі своєю чашею.",
          "en": "The sample is almost white, with just a touch of color. Compare it with your bowl.",
          "pl": "Wzór jest prawie biały — tylko odrobinę kolorowy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,violet",
        "text": {
          "uk": "Тобі знадобляться біла і фіолетова фарби.",
          "en": "You’ll need white and purple paint.",
          "pl": "Przydadzą ci się farby: biała i fioletowa."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "П’ять крапель білої і одна крапля фіолетової.",
          "en": "Five drops of white and one drop of purple.",
          "pl": "Pięć kropli białej i jedna kropla fioletowej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Квітки латаття, водяної лілії, на ніч закриваються.",
          "en": "Water lily flowers close up for the night.",
          "pl": "Kwiaty grzybieni, czyli lilii wodnych, zamykają się na noc."
        }
      }
    ]
  },
  {
    "id": "T0195",
    "key": "mix:violet+pearl",
    "level": 33,
    "category": "shiny",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби фіолетовий колір з перламутровим блиском.",
      "en": "Mix purple paint with pearl glitter.",
      "pl": "Zrób kolor fioletowy z perłowym brokatem."
    },
    "payload": {
      "target": {
        "color": "violet",
        "name": {
          "uk": "Фіолетовий з перламутровим блиском",
          "en": "purple with pearl glitter",
          "pl": "fioletowy z perłowym brokatem"
        },
        "hex": "#9558A9",
        "glitter": "pearl",
        "emoji": "🐚"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "violet",
        "magenta"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "red": 1,
        "blue": 1,
        "white": 1
      },
      "glitter": "pearl",
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею. І він блищить!",
          "en": "The sample is calm, not too bright. Compare it with your bowl. And it sparkles!",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską. I błyszczy!"
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:red,blue,white,glitter:pearl",
        "text": {
          "uk": "Тобі знадобляться червона, синя і біла фарби. І ще перламутровий блиск.",
          "en": "You’ll need red, blue and white paint. And pearl glitter too.",
          "pl": "Przydadzą ci się farby: czerwona, niebieska i biała. I jeszcze perłowy brokat."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Одна крапля червоної, одна крапля синьої і одна крапля білої. А потім — перламутровий блиск.",
          "en": "One drop of red, one drop of blue and one drop of white. Then add pearl glitter.",
          "pl": "Jedna kropla czerwonej, jedna kropla niebieskiej i jedna kropla białej. A potem perłowy brokat."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Морське вушко — молюск, чия мушля зсередини переливається фіолетовим і зеленим.",
          "en": "The abalone is a sea snail whose shell shimmers violet and green inside.",
          "pl": "Słuchotka to ślimak morski, którego muszla w środku mieni się fioletowo i zielono."
        }
      }
    ]
  },
  {
    "id": "T0196",
    "key": "mix:conifer",
    "level": 33,
    "category": "greens",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби хвойний колір.",
      "en": "Mix conifer green paint.",
      "pl": "Zrób kolor iglasty."
    },
    "payload": {
      "target": {
        "color": "conifer",
        "name": {
          "uk": "Хвойний",
          "en": "conifer green",
          "pl": "iglasty"
        },
        "hex": "#395E40",
        "glitter": null,
        "emoji": "🌲"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green",
        "brown"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "yellow": 1,
        "blue": 2,
        "black": 2
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок темнуватий. Порівняй його зі своєю чашею.",
          "en": "The sample is rather dark. Compare it with your bowl.",
          "pl": "Wzór jest dość ciemny. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:blue,black,yellow",
        "text": {
          "uk": "Тобі знадобляться синя, чорна і жовта фарби.",
          "en": "You’ll need blue, black and yellow paint.",
          "pl": "Przydadzą ci się farby: niebieska, czarna i żółta."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Дві краплі синьої, дві краплі чорної і одна крапля жовтої.",
          "en": "Two drops of blue, two drops of black and one drop of yellow.",
          "pl": "Dwie krople niebieskiej, dwie krople czarnej i jedna kropla żółtej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Хвоя — це вузькі листочки, вкриті воском, тому взимку вона не замерзає.",
          "en": "Needles are narrow leaves coated in wax, so they do not freeze in winter.",
          "pl": "Igły to wąskie listki pokryte woskiem, dlatego zimą nie zamarzają."
        }
      }
    ]
  },
  {
    "id": "T0197",
    "key": "mix:rainforest",
    "level": 33,
    "category": "greens",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби колір тропічного лісу.",
      "en": "Mix rainforest green paint.",
      "pl": "Zrób kolor lasu tropikalnego."
    },
    "payload": {
      "target": {
        "color": "rainforest",
        "name": {
          "uk": "Тропічний ліс",
          "en": "rainforest green",
          "pl": "las tropikalny"
        },
        "hex": "#2B7B67",
        "glitter": null,
        "emoji": "🌴"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green",
        "brown"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "yellow": 1,
        "blue": 3,
        "white": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею.",
          "en": "The sample is calm, not too bright. Compare it with your bowl.",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:blue,yellow,white",
        "text": {
          "uk": "Тобі знадобляться синя, жовта і біла фарби.",
          "en": "You’ll need blue, yellow and white paint.",
          "pl": "Przydadzą ci się farby: niebieska, żółta i biała."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Три краплі синьої, одна крапля жовтої і одна крапля білої.",
          "en": "Three drops of blue, one drop of yellow and one drop of white.",
          "pl": "Trzy krople niebieskiej, jedna kropla żółtej i jedna kropla białej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "У тропічних лісах дощ іде майже щодня, а дерева ростуть у кілька поверхів.",
          "en": "In rainforests it rains almost every day, and the trees grow in several layers.",
          "pl": "W lasach tropikalnych pada prawie codziennie, a drzewa rosną w kilku piętrach."
        }
      }
    ]
  }
]
```

## Рівень 34 — світло-оливковий, мокрий асфальт, аметистовий… (завдання T0198–T0203)

```json
[
  {
    "id": "T0198",
    "key": "mix:lightOlive",
    "level": 34,
    "category": "greens",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби світло-оливковий колір.",
      "en": "Mix light olive paint.",
      "pl": "Zrób kolor jasnooliwkowy."
    },
    "payload": {
      "target": {
        "color": "lightOlive",
        "name": {
          "uk": "Світло-оливковий",
          "en": "light olive",
          "pl": "jasnooliwkowy"
        },
        "hex": "#AAAF6D",
        "glitter": null,
        "emoji": "🫒"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green",
        "orange"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "yellow": 1,
        "white": 2,
        "black": 2
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею.",
          "en": "The sample is calm, not too bright. Compare it with your bowl.",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,black,yellow",
        "text": {
          "uk": "Тобі знадобляться біла, чорна і жовта фарби.",
          "en": "You’ll need white, black and yellow paint.",
          "pl": "Przydadzą ci się farby: biała, czarna i żółta."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Дві краплі білої, дві краплі чорної і одна крапля жовтої.",
          "en": "Two drops of white, two drops of black and one drop of yellow.",
          "pl": "Dwie krople białej, dwie krople czarnej i jedna kropla żółtej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Оливкове дерево може жити й давати плоди понад тисячу років.",
          "en": "An olive tree can live and bear fruit for more than a thousand years.",
          "pl": "Drzewo oliwne może żyć i owocować ponad tysiąc lat."
        }
      }
    ]
  },
  {
    "id": "T0199",
    "key": "mix:wetAsphalt",
    "level": 34,
    "category": "grays",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби колір мокрого асфальту.",
      "en": "Mix wet asphalt paint.",
      "pl": "Zrób kolor mokrego asfaltu."
    },
    "payload": {
      "target": {
        "color": "wetAsphalt",
        "name": {
          "uk": "Мокрий асфальт",
          "en": "wet asphalt",
          "pl": "mokry asfalt"
        },
        "hex": "#363636",
        "glitter": null,
        "emoji": "🌧️"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "violet",
        "brown"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "white": 1,
        "black": 6
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок темнуватий. Порівняй його зі своєю чашею.",
          "en": "The sample is rather dark. Compare it with your bowl.",
          "pl": "Wzór jest dość ciemny. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:black,white",
        "text": {
          "uk": "Тобі знадобляться чорна і біла фарби.",
          "en": "You’ll need black and white paint.",
          "pl": "Przydadzą ci się farby: czarna i biała."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Шість крапель чорної і одна крапля білої.",
          "en": "Six drops of black and one drop of white.",
          "pl": "Sześć kropli czarnej i jedna kropla białej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Мокрий асфальт темніший за сухий, бо вода заповнює дрібні шпаринки.",
          "en": "Wet asphalt looks darker than dry because water fills its tiny gaps.",
          "pl": "Mokry asfalt jest ciemniejszy od suchego, bo woda wypełnia drobne szczeliny."
        }
      }
    ]
  },
  {
    "id": "T0200",
    "key": "mix:amethyst",
    "level": 34,
    "category": "purples",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби аметистовий колір.",
      "en": "Mix amethyst paint.",
      "pl": "Zrób kolor ametystowy."
    },
    "payload": {
      "target": {
        "color": "amethyst",
        "name": {
          "uk": "Аметистовий",
          "en": "amethyst",
          "pl": "ametystowy"
        },
        "hex": "#915AC2",
        "glitter": "crystal",
        "emoji": "💜"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "violet",
        "magenta"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "blue": 1,
        "white": 1,
        "magenta": 1
      },
      "glitter": "crystal",
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок яскравий і соковитий. Порівняй його зі своєю чашею. І він блищить!",
          "en": "The sample is bright and bold. Compare it with your bowl. And it sparkles!",
          "pl": "Wzór jest jaskrawy i soczysty. Porównaj go ze swoją miską. I błyszczy!"
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:blue,white,magenta,glitter:crystal",
        "text": {
          "uk": "Тобі знадобляться синя, біла і пурпурова фарби. І ще кришталевий блиск.",
          "en": "You’ll need blue, white and magenta paint. And crystal glitter too.",
          "pl": "Przydadzą ci się farby: niebieska, biała i purpurowa. I jeszcze kryształowy brokat."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Одна крапля синьої, одна крапля білої і одна крапля пурпурової. А потім — кришталевий блиск.",
          "en": "One drop of blue, one drop of white and one drop of magenta. Then add crystal glitter.",
          "pl": "Jedna kropla niebieskiej, jedna kropla białej i jedna kropla purpurowej. A potem kryształowy brokat."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Аметист — фіолетовий різновид кварцу; усередині каменів-жеод його кристали ростуть, як у печері.",
          "en": "Amethyst is purple quartz; inside hollow stones called geodes its crystals grow like a cave.",
          "pl": "Ametyst to fioletowy kwarc; w pustych kamieniach — geodach — jego kryształy rosną jak w jaskini."
        }
      }
    ]
  },
  {
    "id": "T0201",
    "key": "mix:brown+gold",
    "level": 34,
    "category": "shiny",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби коричневий колір із золотим блиском.",
      "en": "Mix brown paint with gold glitter.",
      "pl": "Zrób kolor brązowy ze złotym brokatem."
    },
    "payload": {
      "target": {
        "color": "brown",
        "name": {
          "uk": "Коричневий із золотим блиском",
          "en": "brown with gold glitter",
          "pl": "brązowy ze złotym brokatem"
        },
        "hex": "#784B38",
        "glitter": "gold",
        "emoji": "🐯"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "violet",
        "brown"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "red": 1,
        "yellow": 1,
        "black": 2
      },
      "glitter": "gold",
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок темнуватий. Порівняй його зі своєю чашею. І він блищить!",
          "en": "The sample is rather dark. Compare it with your bowl. And it sparkles!",
          "pl": "Wzór jest dość ciemny. Porównaj go ze swoją miską. I błyszczy!"
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:black,red,yellow,glitter:gold",
        "text": {
          "uk": "Тобі знадобляться чорна, червона і жовта фарби. І ще золотий блиск.",
          "en": "You’ll need black, red and yellow paint. And gold glitter too.",
          "pl": "Przydadzą ci się farby: czarna, czerwona i żółta. I jeszcze złoty brokat."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Дві краплі чорної, одна крапля червоної і одна крапля жовтої. А потім — золотий блиск.",
          "en": "Two drops of black, one drop of red and one drop of yellow. Then add gold glitter.",
          "pl": "Dwie krople czarnej, jedna kropla czerwonej i jedna kropla żółtej. A potem złoty brokat."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Тигрове око — коричневий камінь із золотистими смужками, що переливаються.",
          "en": "Tiger’s eye is a brown stone with shimmering golden stripes.",
          "pl": "Tygrysie oko to brązowy kamień z mieniącymi się złotymi paskami."
        }
      }
    ]
  },
  {
    "id": "T0202",
    "key": "mix:stormSky",
    "level": 34,
    "category": "blues",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби колір грозового неба.",
      "en": "Mix stormy sky paint.",
      "pl": "Zrób kolor burzowego nieba."
    },
    "payload": {
      "target": {
        "color": "stormSky",
        "name": {
          "uk": "Грозове небо",
          "en": "stormy sky",
          "pl": "burzowe niebo"
        },
        "hex": "#456480",
        "glitter": null,
        "emoji": "⛈️"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "violet",
        "brown"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "blue": 2,
        "white": 1,
        "black": 2
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею.",
          "en": "The sample is calm, not too bright. Compare it with your bowl.",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:blue,black,white",
        "text": {
          "uk": "Тобі знадобляться синя, чорна і біла фарби.",
          "en": "You’ll need blue, black and white paint.",
          "pl": "Przydadzą ci się farby: niebieska, czarna i biała."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Дві краплі синьої, дві краплі чорної і одна крапля білої.",
          "en": "Two drops of blue, two drops of black and one drop of white.",
          "pl": "Dwie krople niebieskiej, dwie krople czarnej i jedna kropla białej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Грозові хмари темні, бо вони дуже товсті й не пропускають сонячне світло.",
          "en": "Storm clouds are dark because they are so thick that sunlight cannot get through.",
          "pl": "Chmury burzowe są ciemne, bo są tak grube, że nie przepuszczają światła."
        }
      }
    ]
  },
  {
    "id": "T0203",
    "key": "mix:pomegranate",
    "level": 34,
    "category": "reds",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби гранатовий колір.",
      "en": "Mix pomegranate red paint.",
      "pl": "Zrób czerwień granatu."
    },
    "payload": {
      "target": {
        "color": "pomegranate",
        "name": {
          "uk": "Гранатовий",
          "en": "pomegranate red",
          "pl": "czerwień granatu"
        },
        "hex": "#A7364A",
        "glitter": null,
        "emoji": "🔴"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "brown",
        "magenta"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "red": 3,
        "yellow": 1,
        "blue": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею.",
          "en": "The sample is calm, not too bright. Compare it with your bowl.",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:red,yellow,blue",
        "text": {
          "uk": "Тобі знадобляться червона, жовта і синя фарби.",
          "en": "You’ll need red, yellow and blue paint.",
          "pl": "Przydadzą ci się farby: czerwona, żółta i niebieska."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Три краплі червоної, одна крапля жовтої і одна крапля синьої.",
          "en": "Three drops of red, one drop of yellow and one drop of blue.",
          "pl": "Trzy krople czerwonej, jedna kropla żółtej i jedna kropla niebieskiej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Усередині граната ховаються сотні соковитих червоних зернят.",
          "en": "A pomegranate hides hundreds of juicy red seeds inside.",
          "pl": "W środku owocu granatu kryją się setki soczystych czerwonych pestek."
        }
      }
    ]
  }
]
```

## Рівень 35 — мальва, лляний, світло-сірий зі срібним блиском… (завдання T0204–T0209)

```json
[
  {
    "id": "T0204",
    "key": "mix:mallow",
    "level": 35,
    "category": "purples",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби колір мальви.",
      "en": "Mix mallow paint.",
      "pl": "Zrób kolor malwowy."
    },
    "payload": {
      "target": {
        "color": "mallow",
        "name": {
          "uk": "Мальва",
          "en": "mallow",
          "pl": "malwowy"
        },
        "hex": "#B37CA1",
        "glitter": null,
        "emoji": "🌺"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "violet",
        "magenta"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "red": 1,
        "white": 2,
        "black": 2
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею.",
          "en": "The sample is calm, not too bright. Compare it with your bowl.",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,black,red",
        "text": {
          "uk": "Тобі знадобляться біла, чорна і червона фарби.",
          "en": "You’ll need white, black and red paint.",
          "pl": "Przydadzą ci się farby: biała, czarna i czerwona."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Дві краплі білої, дві краплі чорної і одна крапля червоної.",
          "en": "Two drops of white, two drops of black and one drop of red.",
          "pl": "Dwie krople białej, dwie krople czarnej i jedna kropla czerwonej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Мальва росте біля хат і плотів; її квіти бувають рожеві, лілові й білі.",
          "en": "Hollyhocks grow by houses and fences; their flowers can be pink, mauve or white.",
          "pl": "Malwy rosną przy domach i płotach; ich kwiaty bywają różowe, liliowe i białe."
        }
      }
    ]
  },
  {
    "id": "T0205",
    "key": "mix:flax",
    "level": 35,
    "category": "yellows",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби лляний колір.",
      "en": "Mix flax paint.",
      "pl": "Zrób kolor lniany."
    },
    "payload": {
      "target": {
        "color": "flax",
        "name": {
          "uk": "Лляний",
          "en": "flax",
          "pl": "lniany"
        },
        "hex": "#EADE8A",
        "glitter": null,
        "emoji": "🧵"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "orange",
        "brown"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "yellow": 1,
        "white": 3,
        "brown": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок світлий і ніжний. Порівняй його зі своєю чашею.",
          "en": "The sample is light and soft. Compare it with your bowl.",
          "pl": "Wzór jest jasny i delikatny. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,yellow,brown",
        "text": {
          "uk": "Тобі знадобляться біла, жовта і коричнева фарби.",
          "en": "You’ll need white, yellow and brown paint.",
          "pl": "Przydadzą ci się farby: biała, żółta i brązowa."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Три краплі білої, одна крапля жовтої і одна крапля коричневої.",
          "en": "Three drops of white, one drop of yellow and one drop of brown.",
          "pl": "Trzy krople białej, jedna kropla żółtej i jedna kropla brązowej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "З льону роблять тканину й олію, а квіточки льону блакитні.",
          "en": "Flax gives us linen cloth and oil, and its little flowers are blue.",
          "pl": "Z lnu robi się tkaninę i olej, a kwiatki lnu są niebieskie."
        }
      }
    ]
  },
  {
    "id": "T0206",
    "key": "mix:lightGray+silver",
    "level": 35,
    "category": "shiny",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби світло-сірий колір зі срібним блиском.",
      "en": "Mix light gray paint with silver glitter.",
      "pl": "Zrób kolor jasnoszary ze srebrnym brokatem."
    },
    "payload": {
      "target": {
        "color": "lightGray",
        "name": {
          "uk": "Світло-сірий зі срібним блиском",
          "en": "light gray with silver glitter",
          "pl": "jasnoszary ze srebrnym brokatem"
        },
        "hex": "#CDCDCD",
        "glitter": "silver",
        "emoji": "🕸️"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "orange",
        "cyan"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "white": 2,
        "black": 1
      },
      "glitter": "silver",
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок світлий і ніжний. Порівняй його зі своєю чашею. І він блищить!",
          "en": "The sample is light and soft. Compare it with your bowl. And it sparkles!",
          "pl": "Wzór jest jasny i delikatny. Porównaj go ze swoją miską. I błyszczy!"
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,black,glitter:silver",
        "text": {
          "uk": "Тобі знадобляться біла і чорна фарби. І ще срібний блиск.",
          "en": "You’ll need white and black paint. And silver glitter too.",
          "pl": "Przydadzą ci się farby: biała i czarna. I jeszcze srebrny brokat."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Дві краплі білої і одна крапля чорної. А потім — срібний блиск.",
          "en": "Two drops of white and one drop of black. Then add silver glitter.",
          "pl": "Dwie krople białej i jedna kropla czarnej. A potem srebrny brokat."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Павутинка павука дуже міцна — міцніша за сталевий дріт такої самої товщини.",
          "en": "Spider silk is very strong — stronger than a steel wire of the same thickness.",
          "pl": "Pajęcza nić jest bardzo mocna — mocniejsza od stalowego drutu tej samej grubości."
        }
      }
    ]
  },
  {
    "id": "T0207",
    "key": "mix:hare",
    "level": 35,
    "category": "grays",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби заячий колір.",
      "en": "Mix hare gray paint.",
      "pl": "Zrób kolor zajęczy."
    },
    "payload": {
      "target": {
        "color": "hare",
        "name": {
          "uk": "Заячий",
          "en": "hare gray",
          "pl": "zajęczy"
        },
        "hex": "#A79F91",
        "glitter": null,
        "emoji": "🐇"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green",
        "brown"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "blue": 1,
        "white": 2,
        "brown": 2
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок сіруватий, зовсім не яскравий. Порівняй його зі своєю чашею.",
          "en": "The sample is grayish, not bright at all. Compare it with your bowl.",
          "pl": "Wzór jest szarawy, wcale nie jaskrawy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,brown,blue",
        "text": {
          "uk": "Тобі знадобляться біла, коричнева і синя фарби.",
          "en": "You’ll need white, brown and blue paint.",
          "pl": "Przydadzą ci się farby: biała, brązowa i niebieska."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Дві краплі білої, дві краплі коричневої і одна крапля синьої.",
          "en": "Two drops of white, two drops of brown and one drop of blue.",
          "pl": "Dwie krople białej, dwie krople brązowej i jedna kropla niebieskiej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Заєць-біляк улітку сірий, а на зиму стає білим.",
          "en": "The mountain hare is gray in summer and turns white for winter.",
          "pl": "Zając bielak latem jest szary, a na zimę robi się biały."
        }
      }
    ]
  },
  {
    "id": "T0208",
    "key": "mix:tiffany",
    "level": 35,
    "category": "blues",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби тіффані.",
      "en": "Mix Tiffany blue paint.",
      "pl": "Zrób kolor Tiffany."
    },
    "payload": {
      "target": {
        "color": "tiffany",
        "name": {
          "uk": "Тіффані",
          "en": "Tiffany blue",
          "pl": "kolor Tiffany"
        },
        "hex": "#98D9DD",
        "glitter": null,
        "emoji": "🎁"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green",
        "cyan"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "white": 3,
        "black": 1,
        "cyan": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок світлий і ніжний. Порівняй його зі своєю чашею.",
          "en": "The sample is light and soft. Compare it with your bowl.",
          "pl": "Wzór jest jasny i delikatny. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,black,cyan",
        "text": {
          "uk": "Тобі знадобляться біла, чорна і ціанова фарби.",
          "en": "You’ll need white, black and cyan paint.",
          "pl": "Przydadzą ci się farby: biała, czarna i cyjanowa."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Три краплі білої, одна крапля чорної і одна крапля ціанової.",
          "en": "Three drops of white, one drop of black and one drop of cyan.",
          "pl": "Trzy krople białej, jedna kropla czarnej i jedna kropla cyjanowej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Такого кольору коробочки відомої ювелірної крамниці з Нью-Йорка, тому його так і назвали.",
          "en": "It is the color of the boxes of a famous New York jewellery shop, hence the name.",
          "pl": "Taki kolor mają pudełka słynnego jubilera z Nowego Jorku — stąd nazwa."
        }
      }
    ]
  },
  {
    "id": "T0209",
    "key": "mix:iris",
    "level": 35,
    "category": "purples",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби колір ірису.",
      "en": "Mix iris paint.",
      "pl": "Zrób kolor irysowy."
    },
    "payload": {
      "target": {
        "color": "iris",
        "name": {
          "uk": "Ірис",
          "en": "iris",
          "pl": "irysowy"
        },
        "hex": "#464DC2",
        "glitter": null,
        "emoji": "🌷"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "violet",
        "magenta"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "blue": 3,
        "white": 1,
        "magenta": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок яскравий і соковитий. Порівняй його зі своєю чашею.",
          "en": "The sample is bright and bold. Compare it with your bowl.",
          "pl": "Wzór jest jaskrawy i soczysty. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:blue,white,magenta",
        "text": {
          "uk": "Тобі знадобляться синя, біла і пурпурова фарби.",
          "en": "You’ll need blue, white and magenta paint.",
          "pl": "Przydadzą ci się farby: niebieska, biała i purpurowa."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Три краплі синьої, одна крапля білої і одна крапля пурпурової.",
          "en": "Three drops of blue, one drop of white and one drop of magenta.",
          "pl": "Trzy krople niebieskiej, jedna kropla białej i jedna kropla purpurowej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Ірис назвали на честь грецької богині веселки Іриди, бо квіти бувають усіх кольорів.",
          "en": "The iris is named after Iris, the Greek goddess of the rainbow, as it comes in many colors.",
          "pl": "Irys nazwano od greckiej bogini tęczy Iris, bo kwitnie w wielu kolorach."
        }
      }
    ]
  }
]
```

## Рівень 36 — зелений чай, слонова кістка, кремовий з перламутровим блиском… (завдання T0210–T0215)

```json
[
  {
    "id": "T0210",
    "key": "mix:greenTea",
    "level": 36,
    "category": "greens",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби колір зеленого чаю.",
      "en": "Mix green tea paint.",
      "pl": "Zrób kolor zielonej herbaty."
    },
    "payload": {
      "target": {
        "color": "greenTea",
        "name": {
          "uk": "Зелений чай",
          "en": "green tea",
          "pl": "zielona herbata"
        },
        "hex": "#BFC488",
        "glitter": null,
        "emoji": "🍵"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green",
        "orange"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "yellow": 1,
        "white": 3,
        "black": 2
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок світлий і ніжний. Порівняй його зі своєю чашею.",
          "en": "The sample is light and soft. Compare it with your bowl.",
          "pl": "Wzór jest jasny i delikatny. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,black,yellow",
        "text": {
          "uk": "Тобі знадобляться біла, чорна і жовта фарби.",
          "en": "You’ll need white, black and yellow paint.",
          "pl": "Przydadzą ci się farby: biała, czarna i żółta."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Три краплі білої, дві краплі чорної і одна крапля жовтої.",
          "en": "Three drops of white, two drops of black and one drop of yellow.",
          "pl": "Trzy krople białej, dwie krople czarnej i jedna kropla żółtej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Зелений і чорний чай роблять з листя однієї рослини — їх лише по-різному сушать.",
          "en": "Green and black tea come from the leaves of the same plant — they are just dried differently.",
          "pl": "Zieloną i czarną herbatę robi się z liści tej samej rośliny — tylko inaczej się je suszy."
        }
      }
    ]
  },
  {
    "id": "T0211",
    "key": "mix:ivory",
    "level": 36,
    "category": "yellows",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби колір слонової кістки.",
      "en": "Mix ivory paint.",
      "pl": "Zrób kolor kości słoniowej."
    },
    "payload": {
      "target": {
        "color": "ivory",
        "name": {
          "uk": "Слонова кістка",
          "en": "ivory",
          "pl": "kość słoniowa"
        },
        "hex": "#FFEED3",
        "glitter": null,
        "emoji": "🐘"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green",
        "orange"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "white": 6,
        "orange": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок майже білий — лише ледь-ледь кольоровий. Порівняй його зі своєю чашею.",
          "en": "The sample is almost white, with just a touch of color. Compare it with your bowl.",
          "pl": "Wzór jest prawie biały — tylko odrobinę kolorowy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,orange",
        "text": {
          "uk": "Тобі знадобляться біла і помаранчева фарби.",
          "en": "You’ll need white and orange paint.",
          "pl": "Przydadzą ci się farby: biała i pomarańczowa."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Шість крапель білої і одна крапля помаранчевої.",
          "en": "Six drops of white and one drop of orange.",
          "pl": "Sześć kropli białej i jedna kropla pomarańczowej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Клавіші старих піаніно робили зі слонової кістки, а тепер — з пластику, щоб берегти слонів.",
          "en": "Old piano keys were made of ivory; now they are plastic to protect elephants.",
          "pl": "Klawisze starych pianin robiono z kości słoniowej, a teraz z plastiku, żeby chronić słonie."
        }
      }
    ]
  },
  {
    "id": "T0212",
    "key": "mix:cream+pearl",
    "level": 36,
    "category": "shiny",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби кремовий колір з перламутровим блиском.",
      "en": "Mix cream paint with pearl glitter.",
      "pl": "Zrób kolor kremowy z perłowym brokatem."
    },
    "payload": {
      "target": {
        "color": "cream",
        "name": {
          "uk": "Кремовий з перламутровим блиском",
          "en": "cream with pearl glitter",
          "pl": "kremowy z perłowym brokatem"
        },
        "hex": "#FFE6C0",
        "glitter": "pearl",
        "emoji": "🔘"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green",
        "orange"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "white": 4,
        "orange": 1
      },
      "glitter": "pearl",
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок світлий і ніжний. Порівняй його зі своєю чашею. І він блищить!",
          "en": "The sample is light and soft. Compare it with your bowl. And it sparkles!",
          "pl": "Wzór jest jasny i delikatny. Porównaj go ze swoją miską. I błyszczy!"
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,orange,glitter:pearl",
        "text": {
          "uk": "Тобі знадобляться біла і помаранчева фарби. І ще перламутровий блиск.",
          "en": "You’ll need white and orange paint. And pearl glitter too.",
          "pl": "Przydadzą ci się farby: biała i pomarańczowa. I jeszcze perłowy brokat."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Чотири краплі білої і одна крапля помаранчевої. А потім — перламутровий блиск.",
          "en": "Four drops of white and one drop of orange. Then add pearl glitter.",
          "pl": "Cztery krople białej i jedna kropla pomarańczowej. A potem perłowy brokat."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Перламутрові ґудзики колись вирізали з мушель річкових молюсків.",
          "en": "Mother-of-pearl buttons were once cut from the shells of river mussels.",
          "pl": "Guziki z masy perłowej wycinano kiedyś z muszli rzecznych małży."
        }
      }
    ]
  },
  {
    "id": "T0213",
    "key": "mix:signalYellow",
    "level": 36,
    "category": "yellows",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби сигнальний жовтий колір.",
      "en": "Mix signal yellow paint.",
      "pl": "Zrób kolor żółty sygnałowy."
    },
    "payload": {
      "target": {
        "color": "signalYellow",
        "name": {
          "uk": "Сигнальний жовтий",
          "en": "signal yellow",
          "pl": "żółty sygnałowy"
        },
        "hex": "#EAA929",
        "glitter": null,
        "emoji": "🚌"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green",
        "orange"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "red": 1,
        "yellow": 4,
        "black": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок яскравий і соковитий. Порівняй його зі своєю чашею.",
          "en": "The sample is bright and bold. Compare it with your bowl.",
          "pl": "Wzór jest jaskrawy i soczysty. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:yellow,red,black",
        "text": {
          "uk": "Тобі знадобляться жовта, червона і чорна фарби.",
          "en": "You’ll need yellow, red and black paint.",
          "pl": "Przydadzą ci się farby: żółta, czerwona i czarna."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Чотири краплі жовтої, одна крапля червоної і одна крапля чорної.",
          "en": "Four drops of yellow, one drop of red and one drop of black.",
          "pl": "Cztery krople żółtej, jedna kropla czerwonej i jedna kropla czarnej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Шкільні автобуси в багатьох країнах жовті, бо цей колір добре видно здалеку.",
          "en": "School buses in many countries are yellow because it is easy to see from far away.",
          "pl": "Autobusy szkolne w wielu krajach są żółte, bo ten kolor dobrze widać z daleka."
        }
      }
    ]
  },
  {
    "id": "T0214",
    "key": "mix:malachite",
    "level": 36,
    "category": "greens",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби малахітовий колір.",
      "en": "Mix malachite paint.",
      "pl": "Zrób kolor malachitowy."
    },
    "payload": {
      "target": {
        "color": "malachite",
        "name": {
          "uk": "Малахітовий",
          "en": "malachite",
          "pl": "malachitowy"
        },
        "hex": "#168C62",
        "glitter": null,
        "emoji": "🪨"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green",
        "cyan"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "yellow": 1,
        "black": 2,
        "cyan": 3
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею.",
          "en": "The sample is calm, not too bright. Compare it with your bowl.",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:cyan,black,yellow",
        "text": {
          "uk": "Тобі знадобляться ціанова, чорна і жовта фарби.",
          "en": "You’ll need cyan, black and yellow paint.",
          "pl": "Przydadzą ci się farby: cyjanowa, czarna i żółta."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Три краплі ціанової, дві краплі чорної і одна крапля жовтої.",
          "en": "Three drops of cyan, two drops of black and one drop of yellow.",
          "pl": "Trzy krople cyjanowej, dwie krople czarnej i jedna kropla żółtej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "На малахіті видно смужки й кільця, схожі на розводи на воді.",
          "en": "Malachite has stripes and rings that look like ripples on water.",
          "pl": "Na malachicie widać paski i pierścienie podobne do zmarszczek na wodzie."
        }
      }
    ]
  },
  {
    "id": "T0215",
    "key": "mix:cinnamon",
    "level": 36,
    "category": "yellows",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби коричний колір.",
      "en": "Mix cinnamon paint.",
      "pl": "Zrób kolor cynamonowy."
    },
    "payload": {
      "target": {
        "color": "cinnamon",
        "name": {
          "uk": "Коричний",
          "en": "cinnamon",
          "pl": "cynamonowy"
        },
        "hex": "#B36B34",
        "glitter": null,
        "emoji": "🥧"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "orange",
        "brown"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "red": 1,
        "yellow": 2,
        "brown": 3
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею.",
          "en": "The sample is calm, not too bright. Compare it with your bowl.",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:brown,yellow,red",
        "text": {
          "uk": "Тобі знадобляться коричнева, жовта і червона фарби.",
          "en": "You’ll need brown, yellow and red paint.",
          "pl": "Przydadzą ci się farby: brązowa, żółta i czerwona."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Три краплі коричневої, дві краплі жовтої і одна крапля червоної.",
          "en": "Three drops of brown, two drops of yellow and one drop of red.",
          "pl": "Trzy krople brązowej, dwie krople żółtej i jedna kropla czerwonej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Кориця — це висушена кора дерева, яка сама скручується в трубочки.",
          "en": "Cinnamon is dried tree bark that curls up into little rolls by itself.",
          "pl": "Cynamon to suszona kora drzewa, która sama zwija się w rurki."
        }
      }
    ]
  }
]
```

## Рівень 37 — орхідеєвий, димчастий, небесний зі срібним блиском… (завдання T0216–T0221)

```json
[
  {
    "id": "T0216",
    "key": "mix:orchid",
    "level": 37,
    "category": "purples",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби орхідеєвий колір.",
      "en": "Mix orchid paint.",
      "pl": "Zrób kolor orchideowy."
    },
    "payload": {
      "target": {
        "color": "orchid",
        "name": {
          "uk": "Орхідеєвий",
          "en": "orchid",
          "pl": "orchideowy"
        },
        "hex": "#D579D3",
        "glitter": null,
        "emoji": "🌸"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "violet",
        "magenta"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "blue": 1,
        "white": 3,
        "magenta": 2
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок яскравий і соковитий. Порівняй його зі своєю чашею.",
          "en": "The sample is bright and bold. Compare it with your bowl.",
          "pl": "Wzór jest jaskrawy i soczysty. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,magenta,blue",
        "text": {
          "uk": "Тобі знадобляться біла, пурпурова і синя фарби.",
          "en": "You’ll need white, magenta and blue paint.",
          "pl": "Przydadzą ci się farby: biała, purpurowa i niebieska."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Три краплі білої, дві краплі пурпурової і одна крапля синьої.",
          "en": "Three drops of white, two drops of magenta and one drop of blue.",
          "pl": "Trzy krople białej, dwie krople purpurowej i jedna kropla niebieskiej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Орхідей у світі понад 25 тисяч видів — це одна з найбільших родин квітів.",
          "en": "There are more than 25 thousand kinds of orchids — one of the largest flower families.",
          "pl": "Na świecie jest ponad 25 tysięcy gatunków storczyków — to jedna z największych rodzin kwiatów."
        }
      }
    ]
  },
  {
    "id": "T0217",
    "key": "mix:smoky",
    "level": 37,
    "category": "grays",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби димчастий колір.",
      "en": "Mix smoky gray paint.",
      "pl": "Zrób kolor dymny."
    },
    "payload": {
      "target": {
        "color": "smoky",
        "name": {
          "uk": "Димчастий",
          "en": "smoky gray",
          "pl": "dymny"
        },
        "hex": "#838383",
        "glitter": null,
        "emoji": "💨"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green",
        "cyan"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "white": 3,
        "black": 5
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок сіруватий, зовсім не яскравий. Порівняй його зі своєю чашею.",
          "en": "The sample is grayish, not bright at all. Compare it with your bowl.",
          "pl": "Wzór jest szarawy, wcale nie jaskrawy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:black,white",
        "text": {
          "uk": "Тобі знадобляться чорна і біла фарби.",
          "en": "You’ll need black and white paint.",
          "pl": "Przydadzą ci się farby: czarna i biała."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "П’ять крапель чорної і три краплі білої.",
          "en": "Five drops of black and three drops of white.",
          "pl": "Pięć kropli czarnej i trzy krople białej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Димчастий кварц — прозорий камінь сіро-коричневого відтінку.",
          "en": "Smoky quartz is a clear stone with a grayish brown shade.",
          "pl": "Kwarc dymny to przezroczysty kamień o szarobrązowym odcieniu."
        }
      }
    ]
  },
  {
    "id": "T0218",
    "key": "mix:skyBlue+silver",
    "level": 37,
    "category": "shiny",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби небесний колір зі срібним блиском.",
      "en": "Mix sky blue paint with silver glitter.",
      "pl": "Zrób niebiański błękit ze srebrnym brokatem."
    },
    "payload": {
      "target": {
        "color": "skyBlue",
        "name": {
          "uk": "Небесний зі срібним блиском",
          "en": "sky blue with silver glitter",
          "pl": "niebiański błękit ze srebrnym brokatem"
        },
        "hex": "#A2BCCF",
        "glitter": "silver",
        "emoji": "🌙"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green",
        "orange",
        "cyan"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "blue": 1,
        "white": 2,
        "black": 1
      },
      "glitter": "silver",
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок сіруватий, зовсім не яскравий. Порівняй його зі своєю чашею. І він блищить!",
          "en": "The sample is grayish, not bright at all. Compare it with your bowl. And it sparkles!",
          "pl": "Wzór jest szarawy, wcale nie jaskrawy. Porównaj go ze swoją miską. I błyszczy!"
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,blue,black,glitter:silver",
        "text": {
          "uk": "Тобі знадобляться біла, синя і чорна фарби. І ще срібний блиск.",
          "en": "You’ll need white, blue and black paint. And silver glitter too.",
          "pl": "Przydadzą ci się farby: biała, niebieska i czarna. I jeszcze srebrny brokat."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Дві краплі білої, одна крапля синьої і одна крапля чорної. А потім — срібний блиск.",
          "en": "Two drops of white, one drop of blue and one drop of black. Then add silver glitter.",
          "pl": "Dwie krople białej, jedna kropla niebieskiej i jedna kropla czarnej. A potem srebrny brokat."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Сріблясті хмари — найвищі хмари на Землі; їх видно влітку після заходу сонця.",
          "en": "Noctilucent clouds are the highest clouds on Earth, seen on summer nights.",
          "pl": "Obłoki srebrzyste to najwyższe chmury na Ziemi; widać je w letnie noce."
        }
      }
    ]
  },
  {
    "id": "T0219",
    "key": "mix:ruby",
    "level": 37,
    "category": "reds",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби рубіновий колір.",
      "en": "Mix ruby paint.",
      "pl": "Zrób kolor rubinowy."
    },
    "payload": {
      "target": {
        "color": "ruby",
        "name": {
          "uk": "Рубіновий",
          "en": "ruby",
          "pl": "rubinowy"
        },
        "hex": "#C63247",
        "glitter": "crystal",
        "emoji": "💎"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "violet",
        "brown",
        "magenta"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "red": 3,
        "yellow": 1,
        "black": 1
      },
      "glitter": "crystal",
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок яскравий і соковитий. Порівняй його зі своєю чашею. І він блищить!",
          "en": "The sample is bright and bold. Compare it with your bowl. And it sparkles!",
          "pl": "Wzór jest jaskrawy i soczysty. Porównaj go ze swoją miską. I błyszczy!"
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:red,yellow,black,glitter:crystal",
        "text": {
          "uk": "Тобі знадобляться червона, жовта і чорна фарби. І ще кришталевий блиск.",
          "en": "You’ll need red, yellow and black paint. And crystal glitter too.",
          "pl": "Przydadzą ci się farby: czerwona, żółta i czarna. I jeszcze kryształowy brokat."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Три краплі червоної, одна крапля жовтої і одна крапля чорної. А потім — кришталевий блиск.",
          "en": "Three drops of red, one drop of yellow and one drop of black. Then add crystal glitter.",
          "pl": "Trzy krople czerwonej, jedna kropla żółtej i jedna kropla czarnej. A potem kryształowy brokat."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Рубін такий твердий, що серед самоцвітів твердіший за нього лише алмаз.",
          "en": "A ruby is so hard that among gemstones only a diamond is harder.",
          "pl": "Rubin jest tak twardy, że spośród kamieni szlachetnych twardszy jest tylko diament."
        }
      }
    ]
  },
  {
    "id": "T0220",
    "key": "mix:fern",
    "level": 37,
    "category": "greens",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби папоротевий колір.",
      "en": "Mix fern green paint.",
      "pl": "Zrób kolor paprociowy."
    },
    "payload": {
      "target": {
        "color": "fern",
        "name": {
          "uk": "Папоротевий",
          "en": "fern green",
          "pl": "paprociowy"
        },
        "hex": "#477942",
        "glitter": null,
        "emoji": "🌿"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green",
        "brown",
        "cyan"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "yellow": 2,
        "blue": 3,
        "black": 2
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею.",
          "en": "The sample is calm, not too bright. Compare it with your bowl.",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:blue,yellow,black",
        "text": {
          "uk": "Тобі знадобляться синя, жовта і чорна фарби.",
          "en": "You’ll need blue, yellow and black paint.",
          "pl": "Przydadzą ci się farby: niebieska, żółta i czarna."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Три краплі синьої, дві краплі жовтої і дві краплі чорної.",
          "en": "Three drops of blue, two drops of yellow and two drops of black.",
          "pl": "Trzy krople niebieskiej, dwie krople żółtej i dwie krople czarnej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Папороть ніколи не цвіте — вона розмножується крихітними спорами.",
          "en": "Ferns never flower — they spread with tiny spores.",
          "pl": "Paproć nigdy nie kwitnie — rozmnaża się malutkimi zarodnikami."
        }
      }
    ]
  },
  {
    "id": "T0221",
    "key": "mix:grayHair",
    "level": 37,
    "category": "grays",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби сивий колір.",
      "en": "Mix silver gray paint.",
      "pl": "Zrób kolor siwy."
    },
    "payload": {
      "target": {
        "color": "grayHair",
        "name": {
          "uk": "Сивий",
          "en": "silver gray",
          "pl": "siwy"
        },
        "hex": "#BEC8CE",
        "glitter": null,
        "emoji": "👴"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green",
        "orange",
        "cyan"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "blue": 1,
        "white": 4,
        "black": 2
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок світлий і ніжний. Порівняй його зі своєю чашею.",
          "en": "The sample is light and soft. Compare it with your bowl.",
          "pl": "Wzór jest jasny i delikatny. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,black,blue",
        "text": {
          "uk": "Тобі знадобляться біла, чорна і синя фарби.",
          "en": "You’ll need white, black and blue paint.",
          "pl": "Przydadzą ci się farby: biała, czarna i niebieska."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Чотири краплі білої, дві краплі чорної і одна крапля синьої.",
          "en": "Four drops of white, two drops of black and one drop of blue.",
          "pl": "Cztery krople białej, dwie krople czarnej i jedna kropla niebieskiej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Волосся сивіє, коли в ньому стає менше фарби.",
          "en": "Hair turns gray when it holds less color.",
          "pl": "Włosy siwieją, gdy jest w nich mniej barwnika."
        }
      }
    ]
  }
]
```

## Рівень 38 — каррі, сталевий синій, світло-зелений з кришталевим блиском… (завдання T0222–T0227)

```json
[
  {
    "id": "T0222",
    "key": "mix:curry",
    "level": 38,
    "category": "yellows",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби каррі.",
      "en": "Mix curry paint.",
      "pl": "Zrób kolor curry."
    },
    "payload": {
      "target": {
        "color": "curry",
        "name": {
          "uk": "Каррі",
          "en": "curry",
          "pl": "curry"
        },
        "hex": "#CEA12E",
        "glitter": null,
        "emoji": "🍛"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green",
        "orange",
        "cyan"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "red": 1,
        "yellow": 4,
        "black": 2
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею.",
          "en": "The sample is calm, not too bright. Compare it with your bowl.",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:yellow,black,red",
        "text": {
          "uk": "Тобі знадобляться жовта, чорна і червона фарби.",
          "en": "You’ll need yellow, black and red paint.",
          "pl": "Przydadzą ci się farby: żółta, czarna i czerwona."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Чотири краплі жовтої, дві краплі чорної і одна крапля червоної.",
          "en": "Four drops of yellow, two drops of black and one drop of red.",
          "pl": "Cztery krople żółtej, dwie krople czarnej i jedna kropla czerwonej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Каррі — суміш багатьох прянощів, а жовтою її робить корінь куркуми.",
          "en": "Curry powder is a mix of many spices; turmeric root makes it yellow.",
          "pl": "Curry to mieszanka wielu przypraw, a żółty kolor daje jej korzeń kurkumy."
        }
      }
    ]
  },
  {
    "id": "T0223",
    "key": "mix:steelBlue",
    "level": 38,
    "category": "blues",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби сталевий синій колір.",
      "en": "Mix steel blue paint.",
      "pl": "Zrób kolor stalowoniebieski."
    },
    "payload": {
      "target": {
        "color": "steelBlue",
        "name": {
          "uk": "Сталевий синій",
          "en": "steel blue",
          "pl": "stalowoniebieski"
        },
        "hex": "#5580AD",
        "glitter": null,
        "emoji": "🔧"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "violet",
        "brown",
        "cyan"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "blue": 3,
        "white": 2,
        "black": 2
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею.",
          "en": "The sample is calm, not too bright. Compare it with your bowl.",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:blue,white,black",
        "text": {
          "uk": "Тобі знадобляться синя, біла і чорна фарби.",
          "en": "You’ll need blue, white and black paint.",
          "pl": "Przydadzą ci się farby: niebieska, biała i czarna."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Три краплі синьої, дві краплі білої і дві краплі чорної.",
          "en": "Three drops of blue, two drops of white and two drops of black.",
          "pl": "Trzy krople niebieskiej, dwie krople białej i dwie krople czarnej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Сталь — це залізо з дрібкою вуглецю: вона міцніша за звичайне залізо.",
          "en": "Steel is iron with a pinch of carbon; it is stronger than plain iron.",
          "pl": "Stal to żelazo z odrobiną węgla; jest mocniejsza od zwykłego żelaza."
        }
      }
    ]
  },
  {
    "id": "T0224",
    "key": "mix:lightGreen+crystal",
    "level": 38,
    "category": "shiny",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби світло-зелений колір з кришталевим блиском.",
      "en": "Mix light green paint with crystal glitter.",
      "pl": "Zrób kolor jasnozielony z kryształowym brokatem."
    },
    "payload": {
      "target": {
        "color": "lightGreen",
        "name": {
          "uk": "Світло-зелений з кришталевим блиском",
          "en": "light green with crystal glitter",
          "pl": "jasnozielony z kryształowym brokatem"
        },
        "hex": "#ABD379",
        "glitter": "crystal",
        "emoji": "💧"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green",
        "orange",
        "cyan"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "yellow": 1,
        "blue": 1,
        "white": 2
      },
      "glitter": "crystal",
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок світлий і ніжний. Порівняй його зі своєю чашею. І він блищить!",
          "en": "The sample is light and soft. Compare it with your bowl. And it sparkles!",
          "pl": "Wzór jest jasny i delikatny. Porównaj go ze swoją miską. I błyszczy!"
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,yellow,blue,glitter:crystal",
        "text": {
          "uk": "Тобі знадобляться біла, жовта і синя фарби. І ще кришталевий блиск.",
          "en": "You’ll need white, yellow and blue paint. And crystal glitter too.",
          "pl": "Przydadzą ci się farby: biała, żółta i niebieska. I jeszcze kryształowy brokat."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Дві краплі білої, одна крапля жовтої і одна крапля синьої. А потім — кришталевий блиск.",
          "en": "Two drops of white, one drop of yellow and one drop of blue. Then add crystal glitter.",
          "pl": "Dwie krople białej, jedna kropla żółtej i jedna kropla niebieskiej. A potem kryształowy brokat."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Ранкова роса блищить на траві, бо кожна крапля — маленька лінза.",
          "en": "Morning dew sparkles on grass because every drop is a tiny lens.",
          "pl": "Poranna rosa lśni na trawie, bo każda kropla to mała soczewka."
        }
      }
    ]
  },
  {
    "id": "T0225",
    "key": "mix:metallic",
    "level": 38,
    "category": "grays",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби металевий колір.",
      "en": "Mix metallic gray paint.",
      "pl": "Zrób kolor metaliczny szary."
    },
    "payload": {
      "target": {
        "color": "metallic",
        "name": {
          "uk": "Металевий",
          "en": "metallic gray",
          "pl": "metaliczny szary"
        },
        "hex": "#7F878C",
        "glitter": "silver",
        "emoji": "🔩"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green",
        "violet",
        "cyan"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "blue": 1,
        "white": 2,
        "black": 3
      },
      "glitter": "silver",
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок сіруватий, зовсім не яскравий. Порівняй його зі своєю чашею. І він блищить!",
          "en": "The sample is grayish, not bright at all. Compare it with your bowl. And it sparkles!",
          "pl": "Wzór jest szarawy, wcale nie jaskrawy. Porównaj go ze swoją miską. I błyszczy!"
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:black,white,blue,glitter:silver",
        "text": {
          "uk": "Тобі знадобляться чорна, біла і синя фарби. І ще срібний блиск.",
          "en": "You’ll need black, white and blue paint. And silver glitter too.",
          "pl": "Przydadzą ci się farby: czarna, biała i niebieska. I jeszcze srebrny brokat."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Три краплі чорної, дві краплі білої і одна крапля синьої. А потім — срібний блиск.",
          "en": "Three drops of black, two drops of white and one drop of blue. Then add silver glitter.",
          "pl": "Trzy krople czarnej, dwie krople białej i jedna kropla niebieskiej. A potem srebrny brokat."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Метали блищать, бо їхня поверхня відбиває майже все світло.",
          "en": "Metals shine because their surface reflects almost all the light.",
          "pl": "Metale błyszczą, bo ich powierzchnia odbija prawie całe światło."
        }
      }
    ]
  },
  {
    "id": "T0226",
    "key": "mix:tulip",
    "level": 38,
    "category": "purples",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби тюльпановий колір.",
      "en": "Mix tulip paint.",
      "pl": "Zrób kolor tulipanowy."
    },
    "payload": {
      "target": {
        "color": "tulip",
        "name": {
          "uk": "Тюльпановий",
          "en": "tulip",
          "pl": "tulipanowy"
        },
        "hex": "#BE4584",
        "glitter": null,
        "emoji": "🌷"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "violet",
        "brown",
        "magenta"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "red": 3,
        "white": 2,
        "black": 2
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок яскравий і соковитий. Порівняй його зі своєю чашею.",
          "en": "The sample is bright and bold. Compare it with your bowl.",
          "pl": "Wzór jest jaskrawy i soczysty. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:red,white,black",
        "text": {
          "uk": "Тобі знадобляться червона, біла і чорна фарби.",
          "en": "You’ll need red, white and black paint.",
          "pl": "Przydadzą ci się farby: czerwona, biała i czarna."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Три краплі червоної, дві краплі білої і дві краплі чорної.",
          "en": "Three drops of red, two drops of white and two drops of black.",
          "pl": "Trzy krople czerwonej, dwie krople białej i dwie krople czarnej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Колись у Нідерландах одна цибулина тюльпана коштувала, як цілий будинок.",
          "en": "Long ago in the Netherlands a single tulip bulb could cost as much as a house.",
          "pl": "Dawniej w Holandii jedna cebulka tulipana kosztowała tyle co cały dom."
        }
      }
    ]
  },
  {
    "id": "T0227",
    "key": "mix:seaGreen",
    "level": 38,
    "category": "greens",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби морську зелень.",
      "en": "Mix sea green paint.",
      "pl": "Zrób morską zieleń."
    },
    "payload": {
      "target": {
        "color": "seaGreen",
        "name": {
          "uk": "Морська зелень",
          "en": "sea green",
          "pl": "morska zieleń"
        },
        "hex": "#378053",
        "glitter": null,
        "emoji": "🌊"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green",
        "brown",
        "cyan"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "yellow": 2,
        "blue": 4,
        "white": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею.",
          "en": "The sample is calm, not too bright. Compare it with your bowl.",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:blue,yellow,white",
        "text": {
          "uk": "Тобі знадобляться синя, жовта і біла фарби.",
          "en": "You’ll need blue, yellow and white paint.",
          "pl": "Przydadzą ci się farby: niebieska, żółta i biała."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Чотири краплі синьої, дві краплі жовтої і одна крапля білої.",
          "en": "Four drops of blue, two drops of yellow and one drop of white.",
          "pl": "Cztery krople niebieskiej, dwie krople żółtej i jedna kropla białej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Морська вода буває зеленою через мільйони крихітних водоростей.",
          "en": "Sea water can look green because of millions of tiny algae.",
          "pl": "Woda morska bywa zielona przez miliony malutkich glonów."
        }
      }
    ]
  }
]
```

## Рівень 39 — темно-бордовий, папірусний, м’ятний з перламутровим блиском… (завдання T0228–T0233)

```json
[
  {
    "id": "T0228",
    "key": "mix:darkBordeaux",
    "level": 39,
    "category": "reds",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби темно-бордовий колір.",
      "en": "Mix dark burgundy paint.",
      "pl": "Zrób kolor ciemnobordowy."
    },
    "payload": {
      "target": {
        "color": "darkBordeaux",
        "name": {
          "uk": "Темно-бордовий",
          "en": "dark burgundy",
          "pl": "ciemnobordowy"
        },
        "hex": "#593238",
        "glitter": null,
        "emoji": "🟤"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "violet",
        "brown",
        "magenta"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "red": 2,
        "yellow": 1,
        "black": 4
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок темнуватий. Порівняй його зі своєю чашею.",
          "en": "The sample is rather dark. Compare it with your bowl.",
          "pl": "Wzór jest dość ciemny. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:black,red,yellow",
        "text": {
          "uk": "Тобі знадобляться чорна, червона і жовта фарби.",
          "en": "You’ll need black, red and yellow paint.",
          "pl": "Przydadzą ci się farby: czarna, czerwona i żółta."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Чотири краплі чорної, дві краплі червоної і одна крапля жовтої.",
          "en": "Four drops of black, two drops of red and one drop of yellow.",
          "pl": "Cztery krople czarnej, dwie krople czerwonej i jedna kropla żółtej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Художники роблять тінь на червоному яблуці не чорною, а темно-бордовою — так тінь виглядає живою.",
          "en": "Painters shade a red apple with dark burgundy, not black, so the shadow looks alive.",
          "pl": "Malarze cieniują czerwone jabłko ciemnym bordo, a nie czernią — wtedy cień wygląda żywo."
        }
      }
    ]
  },
  {
    "id": "T0229",
    "key": "mix:papyrus",
    "level": 39,
    "category": "grays",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби папірусний колір.",
      "en": "Mix papyrus paint.",
      "pl": "Zrób kolor papirusowy."
    },
    "payload": {
      "target": {
        "color": "papyrus",
        "name": {
          "uk": "Папірусний",
          "en": "papyrus",
          "pl": "papirusowy"
        },
        "hex": "#EBE3C9",
        "glitter": null,
        "emoji": "📜"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green",
        "orange",
        "cyan"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "white": 5,
        "black": 1,
        "orange": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок майже білий — лише ледь-ледь кольоровий. Порівняй його зі своєю чашею.",
          "en": "The sample is almost white, with just a touch of color. Compare it with your bowl.",
          "pl": "Wzór jest prawie biały — tylko odrobinę kolorowy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,black,orange",
        "text": {
          "uk": "Тобі знадобляться біла, чорна і помаранчева фарби.",
          "en": "You’ll need white, black and orange paint.",
          "pl": "Przydadzą ci się farby: biała, czarna i pomarańczowa."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "П’ять крапель білої, одна крапля чорної і одна крапля помаранчевої.",
          "en": "Five drops of white, one drop of black and one drop of orange.",
          "pl": "Pięć kropli białej, jedna kropla czarnej i jedna kropla pomarańczowej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Давні єгиптяни робили папір з очерету папірусу, що ріс на берегах Нілу.",
          "en": "Ancient Egyptians made paper from papyrus reeds growing by the Nile.",
          "pl": "Starożytni Egipcjanie robili papier z papirusu rosnącego nad Nilem."
        }
      }
    ]
  },
  {
    "id": "T0230",
    "key": "mix:mint+pearl",
    "level": 39,
    "category": "shiny",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби м’ятний колір з перламутровим блиском.",
      "en": "Mix mint paint with pearl glitter.",
      "pl": "Zrób kolor miętowy z perłowym brokatem."
    },
    "payload": {
      "target": {
        "color": "mint",
        "name": {
          "uk": "М’ятний з перламутровим блиском",
          "en": "mint with pearl glitter",
          "pl": "miętowy z perłowym brokatem"
        },
        "hex": "#9DCAA9",
        "glitter": "pearl",
        "emoji": "🐟"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green",
        "orange",
        "cyan"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "blue": 1,
        "white": 2,
        "green": 1
      },
      "glitter": "pearl",
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею. І він блищить!",
          "en": "The sample is calm, not too bright. Compare it with your bowl. And it sparkles!",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską. I błyszczy!"
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,blue,green,glitter:pearl",
        "text": {
          "uk": "Тобі знадобляться біла, синя і зелена фарби. І ще перламутровий блиск.",
          "en": "You’ll need white, blue and green paint. And pearl glitter too.",
          "pl": "Przydadzą ci się farby: biała, niebieska i zielona. I jeszcze perłowy brokat."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Дві краплі білої, одна крапля синьої і одна крапля зеленої. А потім — перламутровий блиск.",
          "en": "Two drops of white, one drop of blue and one drop of green. Then add pearl glitter.",
          "pl": "Dwie krople białej, jedna kropla niebieskiej i jedna kropla zielonej. A potem perłowy brokat."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Колись блискучу фарбу для штучних перлин робили з риб’ячої луски.",
          "en": "A shiny paint for fake pearls was once made from fish scales.",
          "pl": "Kiedyś błyszczącą farbę do sztucznych pereł robiono z rybich łusek."
        }
      }
    ]
  },
  {
    "id": "T0231",
    "key": "mix:mint+silver",
    "level": 39,
    "category": "shiny",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби м’ятний колір зі срібним блиском.",
      "en": "Mix mint paint with silver glitter.",
      "pl": "Zrób kolor miętowy ze srebrnym brokatem."
    },
    "payload": {
      "target": {
        "color": "mint",
        "name": {
          "uk": "М’ятний зі срібним блиском",
          "en": "mint with silver glitter",
          "pl": "miętowy ze srebrnym brokatem"
        },
        "hex": "#9DCAA9",
        "glitter": "silver",
        "emoji": "🐨"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green",
        "orange",
        "cyan"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "blue": 1,
        "white": 2,
        "green": 1
      },
      "glitter": "silver",
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею. І він блищить!",
          "en": "The sample is calm, not too bright. Compare it with your bowl. And it sparkles!",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską. I błyszczy!"
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,blue,green,glitter:silver",
        "text": {
          "uk": "Тобі знадобляться біла, синя і зелена фарби. І ще срібний блиск.",
          "en": "You’ll need white, blue and green paint. And silver glitter too.",
          "pl": "Przydadzą ci się farby: biała, niebieska i zielona. I jeszcze srebrny brokat."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Дві краплі білої, одна крапля синьої і одна крапля зеленої. А потім — срібний блиск.",
          "en": "Two drops of white, one drop of blue and one drop of green. Then add silver glitter.",
          "pl": "Dwie krople białej, jedna kropla niebieskiej i jedna kropla zielonej. A potem srebrny brokat."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Евкаліпт має сріблясто-зелене листя — улюблену їжу коал.",
          "en": "Eucalyptus has silvery green leaves — the favourite food of koalas.",
          "pl": "Eukaliptus ma srebrzystozielone liście — ulubiony przysmak koali."
        }
      }
    ]
  },
  {
    "id": "T0232",
    "key": "mix:pearlViolet",
    "level": 39,
    "category": "purples",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби перламутрово-фіолетовий колір.",
      "en": "Mix pearly violet paint.",
      "pl": "Zrób perłowy fiolet."
    },
    "payload": {
      "target": {
        "color": "pearlViolet",
        "name": {
          "uk": "Перламутрово-фіолетовий",
          "en": "pearly violet",
          "pl": "perłowy fiolet"
        },
        "hex": "#A598DB",
        "glitter": "pearl",
        "emoji": "🐚"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "orange",
        "violet",
        "cyan"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "red": 1,
        "blue": 2,
        "white": 3
      },
      "glitter": "pearl",
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею. І він блищить!",
          "en": "The sample is calm, not too bright. Compare it with your bowl. And it sparkles!",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską. I błyszczy!"
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,blue,red,glitter:pearl",
        "text": {
          "uk": "Тобі знадобляться біла, синя і червона фарби. І ще перламутровий блиск.",
          "en": "You’ll need white, blue and red paint. And pearl glitter too.",
          "pl": "Przydadzą ci się farby: biała, niebieska i czerwona. I jeszcze perłowy brokat."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Три краплі білої, дві краплі синьої і одна крапля червоної. А потім — перламутровий блиск.",
          "en": "Three drops of white, two drops of blue and one drop of red. Then add pearl glitter.",
          "pl": "Trzy krople białej, dwie krople niebieskiej i jedna kropla czerwonej. A potem perłowy brokat."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Перламутр — це блискучий шар усередині мушлі; його роблять молюски.",
          "en": "Mother-of-pearl is the shiny layer inside a shell, made by the animal that lives in it.",
          "pl": "Masa perłowa to lśniąca warstwa w środku muszli, którą wytwarzają mięczaki."
        }
      }
    ]
  },
  {
    "id": "T0233",
    "key": "mix:geranium",
    "level": 39,
    "category": "reds",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби геранієвий колір.",
      "en": "Mix geranium red paint.",
      "pl": "Zrób kolor pelargoniowy."
    },
    "payload": {
      "target": {
        "color": "geranium",
        "name": {
          "uk": "Геранієвий",
          "en": "geranium red",
          "pl": "pelargoniowy"
        },
        "hex": "#E44A39",
        "glitter": null,
        "emoji": "🌺"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "orange",
        "brown",
        "magenta"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "red": 4,
        "yellow": 3,
        "black": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок яскравий і соковитий. Порівняй його зі своєю чашею.",
          "en": "The sample is bright and bold. Compare it with your bowl.",
          "pl": "Wzór jest jaskrawy i soczysty. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:red,yellow,black",
        "text": {
          "uk": "Тобі знадобляться червона, жовта і чорна фарби.",
          "en": "You’ll need red, yellow and black paint.",
          "pl": "Przydadzą ci się farby: czerwona, żółta i czarna."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Чотири краплі червоної, три краплі жовтої і одна крапля чорної.",
          "en": "Four drops of red, three drops of yellow and one drop of black.",
          "pl": "Cztery krople czerwonej, trzy krople żółtej i jedna kropla czarnej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Герань часто ростять на підвіконнях: її листя пахне, якщо його потерти.",
          "en": "Geraniums often grow on windowsills; their leaves smell when you rub them.",
          "pl": "Pelargonie często rosną na parapetach; ich liście pachną, gdy się je potrze."
        }
      }
    ]
  }
]
```

## Рівень 40 — барвінковий, шафрановий, персиковий з перламутровим блиском… (завдання T0234–T0239)

```json
[
  {
    "id": "T0234",
    "key": "mix:periwinkle",
    "level": 40,
    "category": "blues",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби барвінковий колір.",
      "en": "Mix periwinkle paint.",
      "pl": "Zrób kolor barwinkowy."
    },
    "payload": {
      "target": {
        "color": "periwinkle",
        "name": {
          "uk": "Барвінковий",
          "en": "periwinkle",
          "pl": "barwinkowy"
        },
        "hex": "#97A1E3",
        "glitter": null,
        "emoji": "🌸"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green",
        "violet",
        "cyan"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "red": 1,
        "blue": 3,
        "white": 4
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею.",
          "en": "The sample is calm, not too bright. Compare it with your bowl.",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,blue,red",
        "text": {
          "uk": "Тобі знадобляться біла, синя і червона фарби.",
          "en": "You’ll need white, blue and red paint.",
          "pl": "Przydadzą ci się farby: biała, niebieska i czerwona."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Чотири краплі білої, три краплі синьої і одна крапля червоної.",
          "en": "Four drops of white, three drops of blue and one drop of red.",
          "pl": "Cztery krople białej, trzy krople niebieskiej i jedna kropla czerwonej."
        }
      }
    ],
    "facts": [
      {
        "own": true,
        "text": {
          "uk": "Барвінок зеленіє навіть під снігом, тому в Україні його вважають символом життя.",
          "en": "Periwinkle stays green even under snow; its French name is “pervenche”.",
          "pl": "Barwinek zieleni się nawet pod śniegiem, dlatego uchodzi za symbol życia."
        }
      }
    ]
  },
  {
    "id": "T0235",
    "key": "mix:saffron",
    "level": 40,
    "category": "yellows",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби шафрановий колір.",
      "en": "Mix saffron paint.",
      "pl": "Zrób kolor szafranowy."
    },
    "payload": {
      "target": {
        "color": "saffron",
        "name": {
          "uk": "Шафрановий",
          "en": "saffron",
          "pl": "szafranowy"
        },
        "hex": "#F2BB21",
        "glitter": null,
        "emoji": "🌼"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green",
        "orange",
        "cyan"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "red": 1,
        "yellow": 6,
        "black": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок світлий і ніжний. Порівняй його зі своєю чашею.",
          "en": "The sample is light and soft. Compare it with your bowl.",
          "pl": "Wzór jest jasny i delikatny. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:yellow,red,black",
        "text": {
          "uk": "Тобі знадобляться жовта, червона і чорна фарби.",
          "en": "You’ll need yellow, red and black paint.",
          "pl": "Przydadzą ci się farby: żółta, czerwona i czarna."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Шість крапель жовтої, одна крапля червоної і одна крапля чорної.",
          "en": "Six drops of yellow, one drop of red and one drop of black.",
          "pl": "Sześć kropli żółtej, jedna kropla czerwonej i jedna kropla czarnej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Шафран — найдорожча приправа у світі: це крихітні нитки з квітки крокуса.",
          "en": "Saffron is the most expensive spice in the world: tiny threads from a crocus flower.",
          "pl": "Szafran to najdroższa przyprawa świata: malutkie nitki z kwiatu krokusa."
        }
      }
    ]
  },
  {
    "id": "T0236",
    "key": "mix:peach+pearl",
    "level": 40,
    "category": "shiny",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби персиковий колір з перламутровим блиском.",
      "en": "Mix peach paint with pearl glitter.",
      "pl": "Zrób kolor brzoskwiniowy z perłowym brokatem."
    },
    "payload": {
      "target": {
        "color": "peach",
        "name": {
          "uk": "Персиковий з перламутровим блиском",
          "en": "peach with pearl glitter",
          "pl": "brzoskwiniowy z perłowym brokatem"
        },
        "hex": "#FFAD8F",
        "glitter": "pearl",
        "emoji": "🦪"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green",
        "orange",
        "cyan"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "red": 1,
        "yellow": 1,
        "white": 3
      },
      "glitter": "pearl",
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок світлий і ніжний. Порівняй його зі своєю чашею. І він блищить!",
          "en": "The sample is light and soft. Compare it with your bowl. And it sparkles!",
          "pl": "Wzór jest jasny i delikatny. Porównaj go ze swoją miską. I błyszczy!"
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,red,yellow,glitter:pearl",
        "text": {
          "uk": "Тобі знадобляться біла, червона і жовта фарби. І ще перламутровий блиск.",
          "en": "You’ll need white, red and yellow paint. And pearl glitter too.",
          "pl": "Przydadzą ci się farby: biała, czerwona i żółta. I jeszcze perłowy brokat."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Три краплі білої, одна крапля червоної і одна крапля жовтої. А потім — перламутровий блиск.",
          "en": "Three drops of white, one drop of red and one drop of yellow. Then add pearl glitter.",
          "pl": "Trzy krople białej, jedna kropla czerwonej i jedna kropla żółtej. A potem perłowy brokat."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Перли бувають не лише білі, а й рожеві, золотисті й навіть чорні.",
          "en": "Pearls are not only white: they can be pink, golden and even black.",
          "pl": "Perły bywają nie tylko białe, ale też różowe, złociste, a nawet czarne."
        }
      }
    ]
  },
  {
    "id": "T0237",
    "key": "mix:aquamarine",
    "level": 40,
    "category": "blues",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби аквамарин.",
      "en": "Mix aquamarine paint.",
      "pl": "Zrób akwamarynę."
    },
    "payload": {
      "target": {
        "color": "aquamarine",
        "name": {
          "uk": "Аквамарин",
          "en": "aquamarine",
          "pl": "akwamaryna"
        },
        "hex": "#64D7C2",
        "glitter": "crystal",
        "emoji": "💎"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green",
        "orange",
        "cyan"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "white": 3,
        "green": 1,
        "cyan": 2
      },
      "glitter": "crystal",
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок світлий і ніжний. Порівняй його зі своєю чашею. І він блищить!",
          "en": "The sample is light and soft. Compare it with your bowl. And it sparkles!",
          "pl": "Wzór jest jasny i delikatny. Porównaj go ze swoją miską. I błyszczy!"
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,cyan,green,glitter:crystal",
        "text": {
          "uk": "Тобі знадобляться біла, ціанова і зелена фарби. І ще кришталевий блиск.",
          "en": "You’ll need white, cyan and green paint. And crystal glitter too.",
          "pl": "Przydadzą ci się farby: biała, cyjanowa i zielona. I jeszcze kryształowy brokat."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Три краплі білої, дві краплі ціанової і одна крапля зеленої. А потім — кришталевий блиск.",
          "en": "Three drops of white, two drops of cyan and one drop of green. Then add crystal glitter.",
          "pl": "Trzy krople białej, dwie krople cyjanowej i jedna kropla zielonej. A potem kryształowy brokat."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "«Аквамарин» з латини — «морська вода»; так звуть і блакитний самоцвіт.",
          "en": "“Aquamarine” is Latin for “sea water”; it is also the name of a blue gemstone.",
          "pl": "„Akwamaryna” to po łacinie „woda morska”; tak nazywa się też niebieski kamień szlachetny."
        }
      }
    ]
  },
  {
    "id": "T0238",
    "key": "mix:sapphire",
    "level": 40,
    "category": "blues",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби сапфіровий колір.",
      "en": "Mix sapphire paint.",
      "pl": "Zrób kolor szafirowy."
    },
    "payload": {
      "target": {
        "color": "sapphire",
        "name": {
          "uk": "Сапфіровий",
          "en": "sapphire",
          "pl": "szafirowy"
        },
        "hex": "#2450B7",
        "glitter": "crystal",
        "emoji": "💎"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "violet",
        "brown",
        "cyan"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "blue": 5,
        "white": 1,
        "black": 1
      },
      "glitter": "crystal",
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок темнуватий. Порівняй його зі своєю чашею. І він блищить!",
          "en": "The sample is rather dark. Compare it with your bowl. And it sparkles!",
          "pl": "Wzór jest dość ciemny. Porównaj go ze swoją miską. I błyszczy!"
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:blue,white,black,glitter:crystal",
        "text": {
          "uk": "Тобі знадобляться синя, біла і чорна фарби. І ще кришталевий блиск.",
          "en": "You’ll need blue, white and black paint. And crystal glitter too.",
          "pl": "Przydadzą ci się farby: niebieska, biała i czarna. I jeszcze kryształowy brokat."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "П’ять крапель синьої, одна крапля білої і одна крапля чорної. А потім — кришталевий блиск.",
          "en": "Five drops of blue, one drop of white and one drop of black. Then add crystal glitter.",
          "pl": "Pięć kropli niebieskiej, jedna kropla białej i jedna kropla czarnej. A potem kryształowy brokat."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Сапфіри бувають не лише сині, а й жовті, рожеві та зелені.",
          "en": "Sapphires are not only blue: they can be yellow, pink and green too.",
          "pl": "Szafiry bywają nie tylko niebieskie, ale też żółte, różowe i zielone."
        }
      }
    ]
  },
  {
    "id": "T0239",
    "key": "mix:grayBlue",
    "level": 40,
    "category": "blues",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби сизо-блакитний колір.",
      "en": "Mix gray blue paint.",
      "pl": "Zrób kolor szaroniebieski."
    },
    "payload": {
      "target": {
        "color": "grayBlue",
        "name": {
          "uk": "Сизо-блакитний",
          "en": "gray blue",
          "pl": "szaroniebieski"
        },
        "hex": "#729BC2",
        "glitter": null,
        "emoji": "🫐"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green",
        "violet",
        "cyan"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "blue": 3,
        "white": 3,
        "black": 2
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею.",
          "en": "The sample is calm, not too bright. Compare it with your bowl.",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:blue,white,black",
        "text": {
          "uk": "Тобі знадобляться синя, біла і чорна фарби.",
          "en": "You’ll need blue, white and black paint.",
          "pl": "Przydadzą ci się farby: niebieska, biała i czarna."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Три краплі синьої, три краплі білої і дві краплі чорної.",
          "en": "Three drops of blue, three drops of white and two drops of black.",
          "pl": "Trzy krople niebieskiej, trzy krople białej i dwie krople czarnej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Сизий наліт на сливах і чорниці — це тонкий шар воску, що захищає ягоди.",
          "en": "The dusty bloom on plums and blueberries is a thin wax layer that protects them.",
          "pl": "Siwy nalot na śliwkach i borówkach to cienka warstwa wosku, która je chroni."
        }
      }
    ]
  }
]
```

## Рівень 41 — попелясто-рожевий, гвоздиковий, темно-синій зі срібним блиском… (завдання T0240–T0245)

```json
[
  {
    "id": "T0240",
    "key": "mix:ashRose",
    "level": 41,
    "category": "reds",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби попелясто-рожевий колір.",
      "en": "Mix ash rose paint.",
      "pl": "Zrób popielaty róż."
    },
    "payload": {
      "target": {
        "color": "ashRose",
        "name": {
          "uk": "Попелясто-рожевий",
          "en": "ash rose",
          "pl": "popielaty róż"
        },
        "hex": "#C39B97",
        "glitter": null,
        "emoji": "🌷"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green",
        "orange",
        "violet"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "yellow": 1,
        "white": 3,
        "violet": 4
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок сіруватий, зовсім не яскравий. Порівняй його зі своєю чашею.",
          "en": "The sample is grayish, not bright at all. Compare it with your bowl.",
          "pl": "Wzór jest szarawy, wcale nie jaskrawy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:violet,white,yellow",
        "text": {
          "uk": "Тобі знадобляться фіолетова, біла і жовта фарби.",
          "en": "You’ll need purple, white and yellow paint.",
          "pl": "Przydadzą ci się farby: fioletowa, biała i żółta."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Чотири краплі фіолетової, три краплі білої і одна крапля жовтої.",
          "en": "Four drops of purple, three drops of white and one drop of yellow.",
          "pl": "Cztery krople fioletowej, trzy krople białej i jedna kropla żółtej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "«Попелястий» означає трохи сіруватий, як попіл, — тому цей рожевий тихий і спокійний.",
          "en": "“Ash” means a little grayish, like ashes — that makes this pink quiet and calm.",
          "pl": "„Popielaty” znaczy lekko szarawy jak popiół — dlatego ten róż jest spokojny."
        }
      }
    ]
  },
  {
    "id": "T0241",
    "key": "mix:carnation",
    "level": 41,
    "category": "reds",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби гвоздиковий колір.",
      "en": "Mix carnation pink paint.",
      "pl": "Zrób kolor goździkowy."
    },
    "payload": {
      "target": {
        "color": "carnation",
        "name": {
          "uk": "Гвоздиковий",
          "en": "carnation pink",
          "pl": "goździkowy"
        },
        "hex": "#FF81A3",
        "glitter": null,
        "emoji": "💐"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "orange",
        "violet",
        "magenta"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "red": 3,
        "yellow": 1,
        "white": 5
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок яскравий і соковитий. Порівняй його зі своєю чашею.",
          "en": "The sample is bright and bold. Compare it with your bowl.",
          "pl": "Wzór jest jaskrawy i soczysty. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,red,yellow",
        "text": {
          "uk": "Тобі знадобляться біла, червона і жовта фарби.",
          "en": "You’ll need white, red and yellow paint.",
          "pl": "Przydadzą ci się farby: biała, czerwona i żółta."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "П’ять крапель білої, три краплі червоної і одна крапля жовтої.",
          "en": "Five drops of white, three drops of red and one drop of yellow.",
          "pl": "Pięć kropli białej, trzy krople czerwonej i jedna kropla żółtej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Гвоздика — квітка з зубчастими пелюстками, ніби їх обрізали ножицями.",
          "en": "A carnation has frilly petals that look as if they were cut with scissors.",
          "pl": "Goździk ma ząbkowane płatki, jakby ktoś przyciął je nożyczkami."
        }
      }
    ]
  },
  {
    "id": "T0242",
    "key": "mix:darkBlue+silver",
    "level": 41,
    "category": "shiny",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби темно-синій колір зі срібним блиском.",
      "en": "Mix dark blue paint with silver glitter.",
      "pl": "Zrób kolor granatowy ze srebrnym brokatem."
    },
    "payload": {
      "target": {
        "color": "darkBlue",
        "name": {
          "uk": "Темно-синій зі срібним блиском",
          "en": "dark blue with silver glitter",
          "pl": "granatowy ze srebrnym brokatem"
        },
        "hex": "#333582",
        "glitter": "silver",
        "emoji": "🌌"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "violet",
        "brown",
        "cyan"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "red": 1,
        "blue": 3,
        "black": 1
      },
      "glitter": "silver",
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок темнуватий. Порівняй його зі своєю чашею. І він блищить!",
          "en": "The sample is rather dark. Compare it with your bowl. And it sparkles!",
          "pl": "Wzór jest dość ciemny. Porównaj go ze swoją miską. I błyszczy!"
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:blue,red,black,glitter:silver",
        "text": {
          "uk": "Тобі знадобляться синя, червона і чорна фарби. І ще срібний блиск.",
          "en": "You’ll need blue, red and black paint. And silver glitter too.",
          "pl": "Przydadzą ci się farby: niebieska, czerwona i czarna. I jeszcze srebrny brokat."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Три краплі синьої, одна крапля червоної і одна крапля чорної. А потім — срібний блиск.",
          "en": "Three drops of blue, one drop of red and one drop of black. Then add silver glitter.",
          "pl": "Trzy krople niebieskiej, jedna kropla czerwonej i jedna kropla czarnej. A potem srebrny brokat."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Зорі мерехтять, бо їхнє світло тремтить, проходячи крізь повітря.",
          "en": "Stars twinkle because their light wobbles as it passes through the air.",
          "pl": "Gwiazdy migoczą, bo ich światło drga, przechodząc przez powietrze."
        }
      }
    ]
  },
  {
    "id": "T0243",
    "key": "mix:powder",
    "level": 41,
    "category": "reds",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби пудровий колір.",
      "en": "Mix powder pink paint.",
      "pl": "Zrób pudrowy róż."
    },
    "payload": {
      "target": {
        "color": "powder",
        "name": {
          "uk": "Пудровий",
          "en": "powder pink",
          "pl": "pudrowy róż"
        },
        "hex": "#FFD6C2",
        "glitter": null,
        "emoji": "🧁"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green",
        "orange",
        "cyan"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "red": 1,
        "yellow": 1,
        "white": 7
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок світлий і ніжний. Порівняй його зі своєю чашею.",
          "en": "The sample is light and soft. Compare it with your bowl.",
          "pl": "Wzór jest jasny i delikatny. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,red,yellow",
        "text": {
          "uk": "Тобі знадобляться біла, червона і жовта фарби.",
          "en": "You’ll need white, red and yellow paint.",
          "pl": "Przydadzą ci się farby: biała, czerwona i żółta."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Сім крапель білої, одна крапля червоної і одна крапля жовтої.",
          "en": "Seven drops of white, one drop of red and one drop of yellow.",
          "pl": "Siedem kropli białej, jedna kropla czerwonej i jedna kropla żółtej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Пудровим колір назвали за схожість із ніжною пудрою — легким порошком для обличчя.",
          "en": "The color is named after face powder — a light, soft dust.",
          "pl": "Kolor nazwano od pudru — lekkiego, delikatnego proszku."
        }
      }
    ]
  },
  {
    "id": "T0244",
    "key": "mix:rust",
    "level": 41,
    "category": "reds",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби іржавий колір.",
      "en": "Mix rust paint.",
      "pl": "Zrób kolor rdzawy."
    },
    "payload": {
      "target": {
        "color": "rust",
        "name": {
          "uk": "Іржавий",
          "en": "rust",
          "pl": "rdzawy"
        },
        "hex": "#A94D3F",
        "glitter": null,
        "emoji": "🔩"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "violet",
        "brown",
        "magenta"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "red": 4,
        "yellow": 3,
        "blue": 2
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею.",
          "en": "The sample is calm, not too bright. Compare it with your bowl.",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:red,yellow,blue",
        "text": {
          "uk": "Тобі знадобляться червона, жовта і синя фарби.",
          "en": "You’ll need red, yellow and blue paint.",
          "pl": "Przydadzą ci się farby: czerwona, żółta i niebieska."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Чотири краплі червоної, три краплі жовтої і дві краплі синьої.",
          "en": "Four drops of red, three drops of yellow and two drops of blue.",
          "pl": "Cztery krople czerwonej, trzy krople żółtej i dwie krople niebieskiej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Іржа з’являється, коли залізо довго торкається води й повітря.",
          "en": "Rust appears when iron touches water and air for a long time.",
          "pl": "Rdza pojawia się, gdy żelazo długo styka się z wodą i powietrzem."
        }
      }
    ]
  },
  {
    "id": "T0245",
    "key": "mix:mauvePink",
    "level": 41,
    "category": "purples",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби лілово-рожевий колір.",
      "en": "Mix mauve pink paint.",
      "pl": "Zrób kolor liliowo-różowy."
    },
    "payload": {
      "target": {
        "color": "mauvePink",
        "name": {
          "uk": "Лілово-рожевий",
          "en": "mauve pink",
          "pl": "liliowo-różowy"
        },
        "hex": "#D291BB",
        "glitter": null,
        "emoji": "🎀"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "orange",
        "violet",
        "cyan"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "red": 2,
        "white": 5,
        "black": 3
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею.",
          "en": "The sample is calm, not too bright. Compare it with your bowl.",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,black,red",
        "text": {
          "uk": "Тобі знадобляться біла, чорна і червона фарби.",
          "en": "You’ll need white, black and red paint.",
          "pl": "Przydadzą ci się farby: biała, czarna i czerwona."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "П’ять крапель білої, три краплі чорної і дві краплі червоної.",
          "en": "Five drops of white, three drops of black and two drops of red.",
          "pl": "Pięć kropli białej, trzy krople czarnej i dwie krople czerwonej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Першу штучну фарбу для тканин, вигадану 1856 року, назвали «мов» — вона була лілова.",
          "en": "The first man-made dye for cloth, invented in 1856, was called mauve.",
          "pl": "Pierwszy sztuczny barwnik do tkanin, wynaleziony w 1856 roku, nazwano „mauve”."
        }
      }
    ]
  }
]
```

## Рівень 42 — фарфоровий, обсидіановий, темно-синій з райдужним блиском… (завдання T0246–T0251)

```json
[
  {
    "id": "T0246",
    "key": "mix:porcelain",
    "level": 42,
    "category": "blues",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби фарфоровий колір.",
      "en": "Mix porcelain blue paint.",
      "pl": "Zrób kolor porcelanowy niebieski."
    },
    "payload": {
      "target": {
        "color": "porcelain",
        "name": {
          "uk": "Фарфоровий",
          "en": "porcelain blue",
          "pl": "porcelanowy niebieski"
        },
        "hex": "#4E81C3",
        "glitter": null,
        "emoji": "🫖"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "violet",
        "brown",
        "cyan"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "blue": 5,
        "white": 3,
        "black": 2
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею.",
          "en": "The sample is calm, not too bright. Compare it with your bowl.",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:blue,white,black",
        "text": {
          "uk": "Тобі знадобляться синя, біла і чорна фарби.",
          "en": "You’ll need blue, white and black paint.",
          "pl": "Przydadzą ci się farby: niebieska, biała i czarna."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "П’ять крапель синьої, три краплі білої і дві краплі чорної.",
          "en": "Five drops of blue, three drops of white and two drops of black.",
          "pl": "Pięć kropli niebieskiej, trzy krople białej i dwie krople czarnej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Фарфор вигадали в Китаї; його роблять з білої глини й випалюють дуже гарячим вогнем.",
          "en": "Porcelain was invented in China; it is white clay fired in a very hot kiln.",
          "pl": "Porcelanę wymyślono w Chinach; robi się ją z białej glinki wypalanej w bardzo gorącym piecu."
        }
      }
    ]
  },
  {
    "id": "T0247",
    "key": "mix:obsidian",
    "level": 42,
    "category": "grays",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби обсидіановий колір.",
      "en": "Mix obsidian paint.",
      "pl": "Zrób kolor obsydianowy."
    },
    "payload": {
      "target": {
        "color": "obsidian",
        "name": {
          "uk": "Обсидіановий",
          "en": "obsidian",
          "pl": "obsydianowy"
        },
        "hex": "#222A30",
        "glitter": "crystal",
        "emoji": "🗿"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "violet",
        "brown",
        "magenta"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "blue": 1,
        "black": 2
      },
      "glitter": "crystal",
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок дуже темний. Порівняй його зі своєю чашею. І він блищить!",
          "en": "The sample is very dark. Compare it with your bowl. And it sparkles!",
          "pl": "Wzór jest bardzo ciemny. Porównaj go ze swoją miską. I błyszczy!"
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:black,blue,glitter:crystal",
        "text": {
          "uk": "Тобі знадобляться чорна і синя фарби. І ще кришталевий блиск.",
          "en": "You’ll need black and blue paint. And crystal glitter too.",
          "pl": "Przydadzą ci się farby: czarna i niebieska. I jeszcze kryształowy brokat."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Дві краплі чорної і одна крапля синьої. А потім — кришталевий блиск.",
          "en": "Two drops of black and one drop of blue. Then add crystal glitter.",
          "pl": "Dwie krople czarnej i jedna kropla niebieskiej. A potem kryształowy brokat."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Обсидіан — вулканічне скло: лава застигла так швидко, що не встигла стати звичайним каменем.",
          "en": "Obsidian is volcanic glass: lava cooled so fast it had no time to become ordinary rock.",
          "pl": "Obsydian to szkło wulkaniczne: lawa zastygła tak szybko, że nie zdążyła stać się zwykłą skałą."
        }
      }
    ]
  },
  {
    "id": "T0248",
    "key": "mix:darkBlue+rainbow",
    "level": 42,
    "category": "shiny",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби темно-синій колір з райдужним блиском.",
      "en": "Mix dark blue paint with rainbow glitter.",
      "pl": "Zrób kolor granatowy z tęczowym brokatem."
    },
    "payload": {
      "target": {
        "color": "darkBlue",
        "name": {
          "uk": "Темно-синій з райдужним блиском",
          "en": "dark blue with rainbow glitter",
          "pl": "granatowy z tęczowym brokatem"
        },
        "hex": "#333582",
        "glitter": "rainbow",
        "emoji": "🐦"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "violet",
        "brown",
        "cyan"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "red": 1,
        "blue": 3,
        "black": 1
      },
      "glitter": "rainbow",
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок темнуватий. Порівняй його зі своєю чашею. І він блищить!",
          "en": "The sample is rather dark. Compare it with your bowl. And it sparkles!",
          "pl": "Wzór jest dość ciemny. Porównaj go ze swoją miską. I błyszczy!"
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:blue,red,black,glitter:rainbow",
        "text": {
          "uk": "Тобі знадобляться синя, червона і чорна фарби. І ще райдужний блиск.",
          "en": "You’ll need blue, red and black paint. And rainbow glitter too.",
          "pl": "Przydadzą ci się farby: niebieska, czerwona i czarna. I jeszcze tęczowy brokat."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Три краплі синьої, одна крапля червоної і одна крапля чорної. А потім — райдужний блиск.",
          "en": "Three drops of blue, one drop of red and one drop of black. Then add rainbow glitter.",
          "pl": "Trzy krople niebieskiej, jedna kropla czerwonej i jedna kropla czarnej. A potem tęczowy brokat."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Хвіст сороки здалеку чорний, а зблизька переливається синім і зеленим.",
          "en": "A magpie’s tail looks black from afar but shimmers blue and green up close.",
          "pl": "Ogon sroki z daleka jest czarny, a z bliska mieni się niebiesko i zielono."
        }
      }
    ]
  },
  {
    "id": "T0249",
    "key": "mix:zinc",
    "level": 42,
    "category": "grays",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби цинковий колір.",
      "en": "Mix zinc paint.",
      "pl": "Zrób kolor cynkowy."
    },
    "payload": {
      "target": {
        "color": "zinc",
        "name": {
          "uk": "Цинковий",
          "en": "zinc",
          "pl": "cynkowy"
        },
        "hex": "#CDCDCD",
        "glitter": "silver",
        "emoji": "🪣"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green",
        "orange",
        "cyan"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "white": 2,
        "black": 1
      },
      "glitter": "silver",
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок світлий і ніжний. Порівняй його зі своєю чашею. І він блищить!",
          "en": "The sample is light and soft. Compare it with your bowl. And it sparkles!",
          "pl": "Wzór jest jasny i delikatny. Porównaj go ze swoją miską. I błyszczy!"
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,black,glitter:silver",
        "text": {
          "uk": "Тобі знадобляться біла і чорна фарби. І ще срібний блиск.",
          "en": "You’ll need white and black paint. And silver glitter too.",
          "pl": "Przydadzą ci się farby: biała i czarna. I jeszcze srebrny brokat."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Дві краплі білої і одна крапля чорної. А потім — срібний блиск.",
          "en": "Two drops of white and one drop of black. Then add silver glitter.",
          "pl": "Dwie krople białej i jedna kropla czarnej. A potem srebrny brokat."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Цинком вкривають залізні відра й цвяхи, щоб вони не іржавіли.",
          "en": "Iron buckets and nails are coated with zinc so they do not rust.",
          "pl": "Żelazne wiadra i gwoździe pokrywa się cynkiem, żeby nie rdzewiały."
        }
      }
    ]
  },
  {
    "id": "T0250",
    "key": "mix:darkBlue+gold",
    "level": 42,
    "category": "shiny",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби темно-синій колір із золотим блиском.",
      "en": "Mix dark blue paint with gold glitter.",
      "pl": "Zrób kolor granatowy ze złotym brokatem."
    },
    "payload": {
      "target": {
        "color": "darkBlue",
        "name": {
          "uk": "Темно-синій із золотим блиском",
          "en": "dark blue with gold glitter",
          "pl": "granatowy ze złotym brokatem"
        },
        "hex": "#333582",
        "glitter": "gold",
        "emoji": "🇪🇺"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "violet",
        "brown",
        "cyan"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "red": 1,
        "blue": 3,
        "black": 1
      },
      "glitter": "gold",
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок темнуватий. Порівняй його зі своєю чашею. І він блищить!",
          "en": "The sample is rather dark. Compare it with your bowl. And it sparkles!",
          "pl": "Wzór jest dość ciemny. Porównaj go ze swoją miską. I błyszczy!"
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:blue,red,black,glitter:gold",
        "text": {
          "uk": "Тобі знадобляться синя, червона і чорна фарби. І ще золотий блиск.",
          "en": "You’ll need blue, red and black paint. And gold glitter too.",
          "pl": "Przydadzą ci się farby: niebieska, czerwona i czarna. I jeszcze złoty brokat."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Три краплі синьої, одна крапля червоної і одна крапля чорної. А потім — золотий блиск.",
          "en": "Three drops of blue, one drop of red and one drop of black. Then add gold glitter.",
          "pl": "Trzy krople niebieskiej, jedna kropla czerwonej i jedna kropla czarnej. A potem złoty brokat."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "На синьому прапорі Європейського Союзу дванадцять золотих зірок.",
          "en": "The blue flag of the European Union has twelve golden stars.",
          "pl": "Na niebieskiej fladze Unii Europejskiej jest dwanaście złotych gwiazd."
        }
      }
    ]
  },
  {
    "id": "T0251",
    "key": "mix:azureBlue",
    "level": 42,
    "category": "blues",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби лазурно-синій колір.",
      "en": "Mix lapis blue paint.",
      "pl": "Zrób kolor lazurowoniebieski."
    },
    "payload": {
      "target": {
        "color": "azureBlue",
        "name": {
          "uk": "Лазурно-синій",
          "en": "lapis blue",
          "pl": "lazurowoniebieski"
        },
        "hex": "#2A56CF",
        "glitter": null,
        "emoji": "🏔️"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "violet",
        "brown",
        "cyan"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "blue": 4,
        "white": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок яскравий і соковитий. Порівняй його зі своєю чашею.",
          "en": "The sample is bright and bold. Compare it with your bowl.",
          "pl": "Wzór jest jaskrawy i soczysty. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:blue,white",
        "text": {
          "uk": "Тобі знадобляться синя і біла фарби.",
          "en": "You’ll need blue and white paint.",
          "pl": "Przydadzą ci się farby: niebieska i biała."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Чотири краплі синьої і одна крапля білої.",
          "en": "Four drops of blue and one drop of white.",
          "pl": "Cztery krople niebieskiej i jedna kropla białej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Лазурит, від якого пішло слово «лазурний», добувають у горах Афганістану вже тисячі років.",
          "en": "Lapis lazuli has been dug from the mountains of Afghanistan for thousands of years.",
          "pl": "Lazuryt wydobywa się w górach Afganistanu od tysięcy lat."
        }
      }
    ]
  }
]
```

## Рівень 43 — шартрез, берлінська лазур, клематіс… (завдання T0252–T0257)

```json
[
  {
    "id": "T0252",
    "key": "mix:chartreuse",
    "level": 43,
    "category": "greens",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби шартрез.",
      "en": "Mix chartreuse paint.",
      "pl": "Zrób kolor chartreuse."
    },
    "payload": {
      "target": {
        "color": "chartreuse",
        "name": {
          "uk": "Шартрез",
          "en": "chartreuse",
          "pl": "chartreuse"
        },
        "hex": "#CBD01F",
        "glitter": null,
        "emoji": "🍏"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green",
        "orange",
        "cyan"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "yellow": 4,
        "blue": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок світлий і ніжний. Порівняй його зі своєю чашею.",
          "en": "The sample is light and soft. Compare it with your bowl.",
          "pl": "Wzór jest jasny i delikatny. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:yellow,blue",
        "text": {
          "uk": "Тобі знадобляться жовта і синя фарби.",
          "en": "You’ll need yellow and blue paint.",
          "pl": "Przydadzą ci się farby: żółta i niebieska."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Чотири краплі жовтої і одна крапля синьої.",
          "en": "Four drops of yellow and one drop of blue.",
          "pl": "Cztery krople żółtej i jedna kropla niebieskiej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Назва походить від гірського масиву Шартрез у Франції.",
          "en": "The name comes from the Chartreuse Mountains in France.",
          "pl": "Nazwa pochodzi od gór Chartreuse we Francji."
        }
      }
    ]
  },
  {
    "id": "T0253",
    "key": "mix:prussian",
    "level": 43,
    "category": "blues",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби берлінську лазур.",
      "en": "Mix Prussian blue paint.",
      "pl": "Zrób błękit pruski."
    },
    "payload": {
      "target": {
        "color": "prussian",
        "name": {
          "uk": "Берлінська лазур",
          "en": "Prussian blue",
          "pl": "błękit pruski"
        },
        "hex": "#1F3F68",
        "glitter": null,
        "emoji": "🏙️"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "violet",
        "brown",
        "cyan"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "blue": 3,
        "black": 2
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок темнуватий. Порівняй його зі своєю чашею.",
          "en": "The sample is rather dark. Compare it with your bowl.",
          "pl": "Wzór jest dość ciemny. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:blue,black",
        "text": {
          "uk": "Тобі знадобляться синя і чорна фарби.",
          "en": "You’ll need blue and black paint.",
          "pl": "Przydadzą ci się farby: niebieska i czarna."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Три краплі синьої і дві краплі чорної.",
          "en": "Three drops of blue and two drops of black.",
          "pl": "Trzy krople niebieskiej i dwie krople czarnej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Цю синю фарбу випадково отримали в Берліні понад 300 років тому.",
          "en": "This blue paint was discovered by accident in Berlin more than 300 years ago.",
          "pl": "Tę niebieską farbę otrzymano przypadkiem w Berlinie ponad 300 lat temu."
        }
      }
    ]
  },
  {
    "id": "T0254",
    "key": "mix:clematis",
    "level": 43,
    "category": "purples",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби колір клематісу.",
      "en": "Mix clematis paint.",
      "pl": "Zrób kolor powojnikowy."
    },
    "payload": {
      "target": {
        "color": "clematis",
        "name": {
          "uk": "Клематіс",
          "en": "clematis",
          "pl": "powojnikowy"
        },
        "hex": "#8358AA",
        "glitter": null,
        "emoji": "🌸"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "violet",
        "brown",
        "magenta"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "blue": 1,
        "violet": 4
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею.",
          "en": "The sample is calm, not too bright. Compare it with your bowl.",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:violet,blue",
        "text": {
          "uk": "Тобі знадобляться фіолетова і синя фарби.",
          "en": "You’ll need purple and blue paint.",
          "pl": "Przydadzą ci się farby: fioletowa i niebieska."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Чотири краплі фіолетової і одна крапля синьої.",
          "en": "Four drops of purple and one drop of blue.",
          "pl": "Cztery krople fioletowej i jedna kropla niebieskiej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Клематіс — ліана, що вчіпляється за опору черешками свого листя.",
          "en": "Clematis is a climbing plant that holds on to supports with its leaf stalks.",
          "pl": "Powojnik to pnącze, które czepia się podpór ogonkami liści."
        }
      }
    ]
  },
  {
    "id": "T0255",
    "key": "mix:beige+gold",
    "level": 43,
    "category": "shiny",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби бежевий колір із золотим блиском.",
      "en": "Mix beige paint with gold glitter.",
      "pl": "Zrób kolor beżowy ze złotym brokatem."
    },
    "payload": {
      "target": {
        "color": "beige",
        "name": {
          "uk": "Бежевий із золотим блиском",
          "en": "beige with gold glitter",
          "pl": "beżowy ze złotym brokatem"
        },
        "hex": "#DFD2AD",
        "glitter": "gold",
        "emoji": "✨"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green",
        "orange",
        "cyan"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "white": 3,
        "black": 1,
        "orange": 1
      },
      "glitter": "gold",
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок світлий і ніжний. Порівняй його зі своєю чашею. І він блищить!",
          "en": "The sample is light and soft. Compare it with your bowl. And it sparkles!",
          "pl": "Wzór jest jasny i delikatny. Porównaj go ze swoją miską. I błyszczy!"
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,black,orange,glitter:gold",
        "text": {
          "uk": "Тобі знадобляться біла, чорна і помаранчева фарби. І ще золотий блиск.",
          "en": "You’ll need white, black and orange paint. And gold glitter too.",
          "pl": "Przydadzą ci się farby: biała, czarna i pomarańczowa. I jeszcze złoty brokat."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Три краплі білої, одна крапля чорної і одна крапля помаранчевої. А потім — золотий блиск.",
          "en": "Three drops of white, one drop of black and one drop of orange. Then add gold glitter.",
          "pl": "Trzy krople białej, jedna kropla czarnej i jedna kropla pomarańczowej. A potem złoty brokat."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Слюда — мінерал, що розщеплюється на тонкі блискучі пластинки; його додають у блискітки.",
          "en": "Mica is a mineral that splits into thin shiny flakes; it is used in glitter.",
          "pl": "Mika to minerał, który rozszczepia się na cienkie lśniące płatki; dodaje się go do brokatu."
        }
      }
    ]
  },
  {
    "id": "T0256",
    "key": "mix:mahogany",
    "level": 43,
    "category": "reds",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби махагоновий колір.",
      "en": "Mix mahogany paint.",
      "pl": "Zrób kolor mahoniowy."
    },
    "payload": {
      "target": {
        "color": "mahogany",
        "name": {
          "uk": "Махагоновий",
          "en": "mahogany",
          "pl": "mahoniowy"
        },
        "hex": "#7E423B",
        "glitter": null,
        "emoji": "🪑"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "violet",
        "brown",
        "magenta"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "red": 1,
        "brown": 4
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок темнуватий. Порівняй його зі своєю чашею.",
          "en": "The sample is rather dark. Compare it with your bowl.",
          "pl": "Wzór jest dość ciemny. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:brown,red",
        "text": {
          "uk": "Тобі знадобляться коричнева і червона фарби.",
          "en": "You’ll need brown and red paint.",
          "pl": "Przydadzą ci się farby: brązowa i czerwona."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Чотири краплі коричневої і одна крапля червоної.",
          "en": "Four drops of brown and one drop of red.",
          "pl": "Cztery krople brązowej i jedna kropla czerwonej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Махагоні — тропічне дерево з червонуватою деревиною; з нього роблять гітари й меблі.",
          "en": "Mahogany is a tropical tree with reddish wood used for guitars and furniture.",
          "pl": "Mahoń to tropikalne drzewo o czerwonawym drewnie; robi się z niego gitary i meble."
        }
      }
    ]
  },
  {
    "id": "T0257",
    "key": "mix:onyx",
    "level": 43,
    "category": "grays",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби онікс.",
      "en": "Mix onyx paint.",
      "pl": "Zrób kolor onyksowy."
    },
    "payload": {
      "target": {
        "color": "onyx",
        "name": {
          "uk": "Онікс",
          "en": "onyx",
          "pl": "onyksowy"
        },
        "hex": "#3E3E3E",
        "glitter": null,
        "emoji": "🖤"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "violet",
        "brown",
        "magenta"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "white": 1,
        "black": 5
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок темнуватий. Порівняй його зі своєю чашею.",
          "en": "The sample is rather dark. Compare it with your bowl.",
          "pl": "Wzór jest dość ciemny. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:black,white",
        "text": {
          "uk": "Тобі знадобляться чорна і біла фарби.",
          "en": "You’ll need black and white paint.",
          "pl": "Przydadzą ci się farby: czarna i biała."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "П’ять крапель чорної і одна крапля білої.",
          "en": "Five drops of black and one drop of white.",
          "pl": "Pięć kropli czarnej i jedna kropla białej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Онікс — смугастий камінь, з якого вирізають камеї й намистини.",
          "en": "Onyx is a banded stone carved into cameos and beads.",
          "pl": "Onyks to pasiasty kamień, z którego rzeźbi się kamee i koraliki."
        }
      }
    ]
  }
]
```

## Рівень 44 — бежевий з перламутровим блиском, фуксин, бузковий з райдужним блиском… (завдання T0258–T0263)

```json
[
  {
    "id": "T0258",
    "key": "mix:beige+pearl",
    "level": 44,
    "category": "shiny",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби бежевий колір з перламутровим блиском.",
      "en": "Mix beige paint with pearl glitter.",
      "pl": "Zrób kolor beżowy z perłowym brokatem."
    },
    "payload": {
      "target": {
        "color": "beige",
        "name": {
          "uk": "Бежевий з перламутровим блиском",
          "en": "beige with pearl glitter",
          "pl": "beżowy z perłowym brokatem"
        },
        "hex": "#DFD2AD",
        "glitter": "pearl",
        "emoji": "🦪"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green",
        "orange",
        "cyan"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "white": 3,
        "black": 1,
        "orange": 1
      },
      "glitter": "pearl",
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок світлий і ніжний. Порівняй його зі своєю чашею. І він блищить!",
          "en": "The sample is light and soft. Compare it with your bowl. And it sparkles!",
          "pl": "Wzór jest jasny i delikatny. Porównaj go ze swoją miską. I błyszczy!"
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,black,orange,glitter:pearl",
        "text": {
          "uk": "Тобі знадобляться біла, чорна і помаранчева фарби. І ще перламутровий блиск.",
          "en": "You’ll need white, black and orange paint. And pearl glitter too.",
          "pl": "Przydadzą ci się farby: biała, czarna i pomarańczowa. I jeszcze perłowy brokat."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Три краплі білої, одна крапля чорної і одна крапля помаранчевої. А потім — перламутровий блиск.",
          "en": "Three drops of white, one drop of black and one drop of orange. Then add pearl glitter.",
          "pl": "Trzy krople białej, jedna kropla czarnej i jedna kropla pomarańczowej. A potem perłowy brokat."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Перлина росте повільно: на велику перлину молюск витрачає кілька років.",
          "en": "A pearl grows slowly: a big one takes the animal several years.",
          "pl": "Perła rośnie powoli: na dużą perłę mięczak potrzebuje kilku lat."
        }
      }
    ]
  },
  {
    "id": "T0259",
    "key": "mix:fuchsine",
    "level": 44,
    "category": "purples",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби фуксин.",
      "en": "Mix fuchsine paint.",
      "pl": "Zrób kolor fuksynowy."
    },
    "payload": {
      "target": {
        "color": "fuchsine",
        "name": {
          "uk": "Фуксин",
          "en": "fuchsine",
          "pl": "fuksynowy"
        },
        "hex": "#C11978",
        "glitter": null,
        "emoji": "🧪"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "violet",
        "brown",
        "magenta"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "black": 1,
        "magenta": 5
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок яскравий і соковитий. Порівняй його зі своєю чашею.",
          "en": "The sample is bright and bold. Compare it with your bowl.",
          "pl": "Wzór jest jaskrawy i soczysty. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:magenta,black",
        "text": {
          "uk": "Тобі знадобляться пурпурова і чорна фарби.",
          "en": "You’ll need magenta and black paint.",
          "pl": "Przydadzą ci się farby: purpurowa i czarna."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "П’ять крапель пурпурової і одна крапля чорної.",
          "en": "Five drops of magenta and one drop of black.",
          "pl": "Pięć kropli purpurowej i jedna kropla czarnej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Фуксин — фарба, яку вигадали хіміки й назвали на честь квітки фуксії.",
          "en": "Fuchsine is a dye invented by chemists and named after the fuchsia flower.",
          "pl": "Fuksyna to barwnik wymyślony przez chemików i nazwany od kwiatu fuksji."
        }
      }
    ]
  },
  {
    "id": "T0260",
    "key": "mix:lilac+rainbow",
    "level": 44,
    "category": "shiny",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби бузковий колір з райдужним блиском.",
      "en": "Mix lilac paint with rainbow glitter.",
      "pl": "Zrób kolor liliowy z tęczowym brokatem."
    },
    "payload": {
      "target": {
        "color": "lilac",
        "name": {
          "uk": "Бузковий з райдужним блиском",
          "en": "lilac with rainbow glitter",
          "pl": "liliowy z tęczowym brokatem"
        },
        "hex": "#C19EC7",
        "glitter": "rainbow",
        "emoji": "🪨"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "orange",
        "violet",
        "cyan"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "white": 2,
        "black": 1,
        "violet": 2
      },
      "glitter": "rainbow",
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею. І він блищить!",
          "en": "The sample is calm, not too bright. Compare it with your bowl. And it sparkles!",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską. I błyszczy!"
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,violet,black,glitter:rainbow",
        "text": {
          "uk": "Тобі знадобляться біла, фіолетова і чорна фарби. І ще райдужний блиск.",
          "en": "You’ll need white, purple and black paint. And rainbow glitter too.",
          "pl": "Przydadzą ci się farby: biała, fioletowa i czarna. I jeszcze tęczowy brokat."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Дві краплі білої, дві краплі фіолетової і одна крапля чорної. А потім — райдужний блиск.",
          "en": "Two drops of white, two drops of purple and one drop of black. Then add rainbow glitter.",
          "pl": "Dwie krople białej, dwie krople fioletowej i jedna kropla czarnej. A potem tęczowy brokat."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Лабрадорит — камінь, у якому на світлі спалахують сині й фіолетові переливи.",
          "en": "Labradorite is a stone that flashes blue and violet when light hits it.",
          "pl": "Labradoryt to kamień, w którym w świetle błyskają niebieskie i fioletowe refleksy."
        }
      }
    ]
  },
  {
    "id": "T0261",
    "key": "mix:purpleBlue",
    "level": 44,
    "category": "purples",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби пурпурно-синій колір.",
      "en": "Mix purple blue paint.",
      "pl": "Zrób kolor purpurowoniebieski."
    },
    "payload": {
      "target": {
        "color": "purpleBlue",
        "name": {
          "uk": "Пурпурно-синій",
          "en": "purple blue",
          "pl": "purpurowoniebieski"
        },
        "hex": "#494CB0",
        "glitter": null,
        "emoji": "🌆"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "violet",
        "brown",
        "cyan"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "red": 1,
        "blue": 3,
        "white": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок яскравий і соковитий. Порівняй його зі своєю чашею.",
          "en": "The sample is bright and bold. Compare it with your bowl.",
          "pl": "Wzór jest jaskrawy i soczysty. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:blue,red,white",
        "text": {
          "uk": "Тобі знадобляться синя, червона і біла фарби.",
          "en": "You’ll need blue, red and white paint.",
          "pl": "Przydadzą ci się farby: niebieska, czerwona i biała."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Три краплі синьої, одна крапля червоної і одна крапля білої.",
          "en": "Three drops of blue, one drop of red and one drop of white.",
          "pl": "Trzy krople niebieskiej, jedna kropla czerwonej i jedna kropla białej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Після заходу сонця небо на кілька хвилин стає пурпурно-синім — це «синя година».",
          "en": "After sunset the sky turns purple blue for a few minutes — the “blue hour”.",
          "pl": "Po zachodzie słońca niebo na kilka minut staje się purpurowoniebieskie — to „niebieska godzina”."
        }
      }
    ]
  },
  {
    "id": "T0262",
    "key": "mix:wormwood",
    "level": 44,
    "category": "greens",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби полинний колір.",
      "en": "Mix wormwood green paint.",
      "pl": "Zrób kolor piołunowy."
    },
    "payload": {
      "target": {
        "color": "wormwood",
        "name": {
          "uk": "Полинний",
          "en": "wormwood green",
          "pl": "piołunowy"
        },
        "hex": "#9EA890",
        "glitter": null,
        "emoji": "🌿"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green",
        "orange",
        "cyan"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "white": 2,
        "black": 2,
        "green": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок сіруватий, зовсім не яскравий. Порівняй його зі своєю чашею.",
          "en": "The sample is grayish, not bright at all. Compare it with your bowl.",
          "pl": "Wzór jest szarawy, wcale nie jaskrawy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,black,green",
        "text": {
          "uk": "Тобі знадобляться біла, чорна і зелена фарби.",
          "en": "You’ll need white, black and green paint.",
          "pl": "Przydadzą ci się farby: biała, czarna i zielona."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Дві краплі білої, дві краплі чорної і одна крапля зеленої.",
          "en": "Two drops of white, two drops of black and one drop of green.",
          "pl": "Dwie krople białej, dwie krople czarnej i jedna kropla zielonej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Полин — сріблясто-зелена трава з дуже гірким смаком і сильним запахом.",
          "en": "Wormwood is a silvery green herb with a very bitter taste and a strong smell.",
          "pl": "Piołun to srebrzystozielone ziele o bardzo gorzkim smaku i mocnym zapachu."
        }
      }
    ]
  },
  {
    "id": "T0263",
    "key": "mix:oliveBrown",
    "level": 44,
    "category": "yellows",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби оливково-коричневий колір.",
      "en": "Mix olive brown paint.",
      "pl": "Zrób kolor oliwkowobrązowy."
    },
    "payload": {
      "target": {
        "color": "oliveBrown",
        "name": {
          "uk": "Оливково-коричневий",
          "en": "olive brown",
          "pl": "oliwkowobrązowy"
        },
        "hex": "#595C31",
        "glitter": null,
        "emoji": "🦎"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green",
        "violet",
        "brown"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "yellow": 2,
        "black": 5
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок темнуватий. Порівняй його зі своєю чашею.",
          "en": "The sample is rather dark. Compare it with your bowl.",
          "pl": "Wzór jest dość ciemny. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:black,yellow",
        "text": {
          "uk": "Тобі знадобляться чорна і жовта фарби.",
          "en": "You’ll need black and yellow paint.",
          "pl": "Przydadzą ci się farby: czarna i żółta."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "П’ять крапель чорної і дві краплі жовтої.",
          "en": "Five drops of black and two drops of yellow.",
          "pl": "Pięć kropli czarnej i dwie krople żółtej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Багато жаб і ящірок оливково-коричневі — так їх важко помітити серед листя.",
          "en": "Many frogs and lizards are olive brown, which makes them hard to spot among leaves.",
          "pl": "Wiele żab i jaszczurek jest oliwkowobrązowych — trudno je dostrzec wśród liści."
        }
      }
    ]
  }
]
```

## Рівень 45 — кіновар, лавандовий зі срібним блиском, тиціановий… (завдання T0264–T0269)

```json
[
  {
    "id": "T0264",
    "key": "mix:cinnabar",
    "level": 45,
    "category": "reds",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби кіновар.",
      "en": "Mix vermilion paint.",
      "pl": "Zrób kolor cynobrowy."
    },
    "payload": {
      "target": {
        "color": "cinnabar",
        "name": {
          "uk": "Кіновар",
          "en": "vermilion",
          "pl": "cynobrowy"
        },
        "hex": "#F74837",
        "glitter": null,
        "emoji": "🪨"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "orange",
        "violet",
        "magenta"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "red": 4,
        "yellow": 3
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок яскравий і соковитий. Порівняй його зі своєю чашею.",
          "en": "The sample is bright and bold. Compare it with your bowl.",
          "pl": "Wzór jest jaskrawy i soczysty. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:red,yellow",
        "text": {
          "uk": "Тобі знадобляться червона і жовта фарби.",
          "en": "You’ll need red and yellow paint.",
          "pl": "Przydadzą ci się farby: czerwona i żółta."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Чотири краплі червоної і три краплі жовтої.",
          "en": "Four drops of red and three drops of yellow.",
          "pl": "Cztery krople czerwonej i trzy krople żółtej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Кіновар — червоний мінерал, з якого в давнину робили яскраву фарбу для ікон і картин.",
          "en": "Cinnabar is a red mineral that was once ground into bright paint for pictures.",
          "pl": "Cynober to czerwony minerał, z którego dawniej robiono jaskrawą farbę do obrazów."
        }
      }
    ]
  },
  {
    "id": "T0265",
    "key": "mix:lavender+silver",
    "level": 45,
    "category": "shiny",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби лавандовий колір зі срібним блиском.",
      "en": "Mix lavender paint with silver glitter.",
      "pl": "Zrób kolor lawendowy ze srebrnym brokatem."
    },
    "payload": {
      "target": {
        "color": "lavender",
        "name": {
          "uk": "Лавандовий зі срібним блиском",
          "en": "lavender with silver glitter",
          "pl": "lawendowy ze srebrnym brokatem"
        },
        "hex": "#AB9EDB",
        "glitter": "silver",
        "emoji": "🪻"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "orange",
        "violet",
        "cyan"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "blue": 1,
        "white": 2,
        "violet": 2
      },
      "glitter": "silver",
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею. І він блищить!",
          "en": "The sample is calm, not too bright. Compare it with your bowl. And it sparkles!",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską. I błyszczy!"
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,violet,blue,glitter:silver",
        "text": {
          "uk": "Тобі знадобляться біла, фіолетова і синя фарби. І ще срібний блиск.",
          "en": "You’ll need white, purple and blue paint. And silver glitter too.",
          "pl": "Przydadzą ci się farby: biała, fioletowa i niebieska. I jeszcze srebrny brokat."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Дві краплі білої, дві краплі фіолетової і одна крапля синьої. А потім — срібний блиск.",
          "en": "Two drops of white, two drops of purple and one drop of blue. Then add silver glitter.",
          "pl": "Dwie krople białej, dwie krople fioletowej i jedna kropla niebieskiej. A potem srebrny brokat."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Листочки лаванди вкриті тонким сріблястим пушком.",
          "en": "Lavender leaves are covered in fine silvery fuzz.",
          "pl": "Listki lawendy pokrywa cienki srebrzysty meszek."
        }
      }
    ]
  },
  {
    "id": "T0266",
    "key": "mix:titian",
    "level": 45,
    "category": "reds",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби тиціановий колір.",
      "en": "Mix Titian red paint.",
      "pl": "Zrób kolor tycjanowski."
    },
    "payload": {
      "target": {
        "color": "titian",
        "name": {
          "uk": "Тиціановий",
          "en": "Titian red",
          "pl": "tycjanowski"
        },
        "hex": "#BD493E",
        "glitter": null,
        "emoji": "👩‍🦰"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "violet",
        "brown",
        "magenta"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "red": 3,
        "yellow": 2,
        "blue": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок яскравий і соковитий. Порівняй його зі своєю чашею.",
          "en": "The sample is bright and bold. Compare it with your bowl.",
          "pl": "Wzór jest jaskrawy i soczysty. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:red,yellow,blue",
        "text": {
          "uk": "Тобі знадобляться червона, жовта і синя фарби.",
          "en": "You’ll need red, yellow and blue paint.",
          "pl": "Przydadzą ci się farby: czerwona, żółta i niebieska."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Три краплі червоної, дві краплі жовтої і одна крапля синьої.",
          "en": "Three drops of red, two drops of yellow and one drop of blue.",
          "pl": "Trzy krople czerwonej, dwie krople żółtej i jedna kropla niebieskiej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Колір назвали на честь італійського художника Тиціана: він часто малював людей з мідно-рудим волоссям.",
          "en": "It is named after the Italian painter Titian, who often painted people with coppery red hair.",
          "pl": "Kolor nazwano od włoskiego malarza Tycjana, który często malował ludzi o miedzianorudych włosach."
        }
      }
    ]
  },
  {
    "id": "T0267",
    "key": "mix:marengo",
    "level": 45,
    "category": "grays",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби маренго.",
      "en": "Mix marengo paint.",
      "pl": "Zrób kolor marengo."
    },
    "payload": {
      "target": {
        "color": "marengo",
        "name": {
          "uk": "Маренго",
          "en": "marengo",
          "pl": "kolor marengo"
        },
        "hex": "#415563",
        "glitter": null,
        "emoji": "🧥"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "violet",
        "brown",
        "cyan"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "blue": 2,
        "white": 1,
        "black": 3
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок темнуватий. Порівняй його зі своєю чашею.",
          "en": "The sample is rather dark. Compare it with your bowl.",
          "pl": "Wzór jest dość ciemny. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:black,blue,white",
        "text": {
          "uk": "Тобі знадобляться чорна, синя і біла фарби.",
          "en": "You’ll need black, blue and white paint.",
          "pl": "Przydadzą ci się farby: czarna, niebieska i biała."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Три краплі чорної, дві краплі синьої і одна крапля білої.",
          "en": "Three drops of black, two drops of blue and one drop of white.",
          "pl": "Trzy krople czarnej, dwie krople niebieskiej i jedna kropla białej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Колір маренго назвали на честь італійського селища Маренго.",
          "en": "Marengo gray is named after Marengo, a village in Italy.",
          "pl": "Kolor marengo nazwano od włoskiej wioski Marengo."
        }
      }
    ]
  },
  {
    "id": "T0268",
    "key": "mix:quartz",
    "level": 45,
    "category": "grays",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби кварцовий колір.",
      "en": "Mix quartz paint.",
      "pl": "Zrób kolor kwarcowy."
    },
    "payload": {
      "target": {
        "color": "quartz",
        "name": {
          "uk": "Кварцовий",
          "en": "quartz",
          "pl": "kwarcowy"
        },
        "hex": "#CADAE5",
        "glitter": null,
        "emoji": "🔹"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green",
        "orange",
        "cyan"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "blue": 1,
        "white": 4,
        "black": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок світлий і ніжний. Порівняй його зі своєю чашею.",
          "en": "The sample is light and soft. Compare it with your bowl.",
          "pl": "Wzór jest jasny i delikatny. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,blue,black",
        "text": {
          "uk": "Тобі знадобляться біла, синя і чорна фарби.",
          "en": "You’ll need white, blue and black paint.",
          "pl": "Przydadzą ci się farby: biała, niebieska i czarna."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Чотири краплі білої, одна крапля синьої і одна крапля чорної.",
          "en": "Four drops of white, one drop of blue and one drop of black.",
          "pl": "Cztery krople białej, jedna kropla niebieskiej i jedna kropla czarnej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Більша частина піску на пляжах — це крихітні шматочки кварцу.",
          "en": "Most beach sand is made of tiny pieces of quartz.",
          "pl": "Większość piasku na plażach to malutkie kawałki kwarcu."
        }
      }
    ]
  },
  {
    "id": "T0269",
    "key": "mix:icelandic",
    "level": 45,
    "category": "greens",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби ісландський зелений колір.",
      "en": "Mix Icelandic green paint.",
      "pl": "Zrób islandzką zieleń."
    },
    "payload": {
      "target": {
        "color": "icelandic",
        "name": {
          "uk": "Ісландський зелений",
          "en": "Icelandic green",
          "pl": "islandzka zieleń"
        },
        "hex": "#509983",
        "glitter": null,
        "emoji": "🌋"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green",
        "brown",
        "cyan"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "yellow": 1,
        "blue": 3,
        "white": 2
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею.",
          "en": "The sample is calm, not too bright. Compare it with your bowl.",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:blue,white,yellow",
        "text": {
          "uk": "Тобі знадобляться синя, біла і жовта фарби.",
          "en": "You’ll need blue, white and yellow paint.",
          "pl": "Przydadzą ci się farby: niebieska, biała i żółta."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Три краплі синьої, дві краплі білої і одна крапля жовтої.",
          "en": "Three drops of blue, two drops of white and one drop of yellow.",
          "pl": "Trzy krople niebieskiej, dwie krople białej i jedna kropla żółtej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "В Ісландії мох укриває давні застиглі потоки лави, і ходити по ньому не можна, щоб не пошкодити.",
          "en": "In Iceland moss covers old lava fields, and walking on it is not allowed so it is not damaged.",
          "pl": "Na Islandii mech pokrywa stare pola lawy i nie wolno po nim chodzić, żeby go nie zniszczyć."
        }
      }
    ]
  }
]
```

## Рівень 46 — амарантово-пурпуровий, космічний пил, бірюзовий з райдужним блиском… (завдання T0270–T0275)

```json
[
  {
    "id": "T0270",
    "key": "mix:amaranthPurple",
    "level": 46,
    "category": "purples",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби амарантово-пурпуровий колір.",
      "en": "Mix amaranth purple paint.",
      "pl": "Zrób kolor amarantowopurpurowy."
    },
    "payload": {
      "target": {
        "color": "amaranthPurple",
        "name": {
          "uk": "Амарантово-пурпуровий",
          "en": "amaranth purple",
          "pl": "amarantowopurpurowy"
        },
        "hex": "#B3314F",
        "glitter": null,
        "emoji": "🌾"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "violet",
        "brown",
        "magenta"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "red": 4,
        "yellow": 1,
        "blue": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок яскравий і соковитий. Порівняй його зі своєю чашею.",
          "en": "The sample is bright and bold. Compare it with your bowl.",
          "pl": "Wzór jest jaskrawy i soczysty. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:red,yellow,blue",
        "text": {
          "uk": "Тобі знадобляться червона, жовта і синя фарби.",
          "en": "You’ll need red, yellow and blue paint.",
          "pl": "Przydadzą ci się farby: czerwona, żółta i niebieska."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Чотири краплі червоної, одна крапля жовтої і одна крапля синьої.",
          "en": "Four drops of red, one drop of yellow and one drop of blue.",
          "pl": "Cztery krople czerwonej, jedna kropla żółtej i jedna kropla niebieskiej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Молоде листя деяких амарантів додають у салати.",
          "en": "The young leaves of some amaranths are added to salads.",
          "pl": "Młode liście niektórych amarantusów dodaje się do sałatek."
        }
      }
    ]
  },
  {
    "id": "T0271",
    "key": "mix:cosmicDust",
    "level": 46,
    "category": "grays",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби колір космічного пилу.",
      "en": "Mix cosmic dust paint.",
      "pl": "Zrób kolor kosmicznego pyłu."
    },
    "payload": {
      "target": {
        "color": "cosmicDust",
        "name": {
          "uk": "Космічний пил",
          "en": "cosmic dust",
          "pl": "kosmiczny pył"
        },
        "hex": "#3D3652",
        "glitter": "rainbow",
        "emoji": "✨"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "violet",
        "brown",
        "cyan"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "red": 1,
        "black": 2,
        "cyan": 1
      },
      "glitter": "rainbow",
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок темнуватий. Порівняй його зі своєю чашею. І він блищить!",
          "en": "The sample is rather dark. Compare it with your bowl. And it sparkles!",
          "pl": "Wzór jest dość ciemny. Porównaj go ze swoją miską. I błyszczy!"
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:black,red,cyan,glitter:rainbow",
        "text": {
          "uk": "Тобі знадобляться чорна, червона і ціанова фарби. І ще райдужний блиск.",
          "en": "You’ll need black, red and cyan paint. And rainbow glitter too.",
          "pl": "Przydadzą ci się farby: czarna, czerwona i cyjanowa. I jeszcze tęczowy brokat."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Дві краплі чорної, одна крапля червоної і одна крапля ціанової. А потім — райдужний блиск.",
          "en": "Two drops of black, one drop of red and one drop of cyan. Then add rainbow glitter.",
          "pl": "Dwie krople czarnej, jedna kropla czerwonej i jedna kropla cyjanowej. A potem tęczowy brokat."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Щороку на Землю падають тисячі тонн крихітного космічного пилу.",
          "en": "Every year thousands of tonnes of tiny space dust fall onto the Earth.",
          "pl": "Co roku na Ziemię spadają tysiące ton malutkiego pyłu kosmicznego."
        }
      }
    ]
  },
  {
    "id": "T0272",
    "key": "mix:turquoise+rainbow",
    "level": 46,
    "category": "shiny",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби бірюзовий колір з райдужним блиском.",
      "en": "Mix turquoise paint with rainbow glitter.",
      "pl": "Zrób kolor turkusowy z tęczowym brokatem."
    },
    "payload": {
      "target": {
        "color": "turquoise",
        "name": {
          "uk": "Бірюзовий з райдужним блиском",
          "en": "turquoise with rainbow glitter",
          "pl": "turkusowy z tęczowym brokatem"
        },
        "hex": "#6FAAAD",
        "glitter": "rainbow",
        "emoji": "🐦"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green",
        "violet",
        "cyan"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "blue": 2,
        "white": 2,
        "green": 1
      },
      "glitter": "rainbow",
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею. І він блищить!",
          "en": "The sample is calm, not too bright. Compare it with your bowl. And it sparkles!",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską. I błyszczy!"
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:blue,white,green,glitter:rainbow",
        "text": {
          "uk": "Тобі знадобляться синя, біла і зелена фарби. І ще райдужний блиск.",
          "en": "You’ll need blue, white and green paint. And rainbow glitter too.",
          "pl": "Przydadzą ci się farby: niebieska, biała i zielona. I jeszcze tęczowy brokat."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Дві краплі синьої, дві краплі білої і одна крапля зеленої. А потім — райдужний блиск.",
          "en": "Two drops of blue, two drops of white and one drop of green. Then add rainbow glitter.",
          "pl": "Dwie krople niebieskiej, dwie krople białej i jedna kropla zielonej. A potem tęczowy brokat."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Пір’я колібрі переливається, і з різних боків воно різного кольору.",
          "en": "Hummingbird feathers shimmer and look a different color from each side.",
          "pl": "Pióra kolibra mienią się i z każdej strony mają inny kolor."
        }
      }
    ]
  },
  {
    "id": "T0273",
    "key": "mix:bristol",
    "level": 46,
    "category": "blues",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби бристольський синій колір.",
      "en": "Mix Bristol blue paint.",
      "pl": "Zrób kolor bristolski niebieski."
    },
    "payload": {
      "target": {
        "color": "bristol",
        "name": {
          "uk": "Бристольський синій",
          "en": "Bristol blue",
          "pl": "bristolski niebieski"
        },
        "hex": "#2857B5",
        "glitter": null,
        "emoji": "🍶"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "violet",
        "brown",
        "cyan"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "blue": 4,
        "white": 1,
        "black": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок яскравий і соковитий. Порівняй його зі своєю чашею.",
          "en": "The sample is bright and bold. Compare it with your bowl.",
          "pl": "Wzór jest jaskrawy i soczysty. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:blue,white,black",
        "text": {
          "uk": "Тобі знадобляться синя, біла і чорна фарби.",
          "en": "You’ll need blue, white and black paint.",
          "pl": "Przydadzą ci się farby: niebieska, biała i czarna."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Чотири краплі синьої, одна крапля білої і одна крапля чорної.",
          "en": "Four drops of blue, one drop of white and one drop of black.",
          "pl": "Cztery krople niebieskiej, jedna kropla białej i jedna kropla czarnej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "В англійському місті Бристоль робили славетне синє скло.",
          "en": "The English city of Bristol was famous for its deep blue glass.",
          "pl": "W angielskim mieście Bristol robiono słynne niebieskie szkło."
        }
      }
    ]
  },
  {
    "id": "T0274",
    "key": "mix:cypress",
    "level": 46,
    "category": "greens",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби кипарисовий колір.",
      "en": "Mix cypress green paint.",
      "pl": "Zrób kolor cyprysowy."
    },
    "payload": {
      "target": {
        "color": "cypress",
        "name": {
          "uk": "Кипарисовий",
          "en": "cypress green",
          "pl": "cyprysowy"
        },
        "hex": "#28594A",
        "glitter": null,
        "emoji": "🌲"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green",
        "violet",
        "brown"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "yellow": 1,
        "blue": 3,
        "black": 2
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок темнуватий. Порівняй його зі своєю чашею.",
          "en": "The sample is rather dark. Compare it with your bowl.",
          "pl": "Wzór jest dość ciemny. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:blue,black,yellow",
        "text": {
          "uk": "Тобі знадобляться синя, чорна і жовта фарби.",
          "en": "You’ll need blue, black and yellow paint.",
          "pl": "Przydadzą ci się farby: niebieska, czarna i żółta."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Три краплі синьої, дві краплі чорної і одна крапля жовтої.",
          "en": "Three drops of blue, two drops of black and one drop of yellow.",
          "pl": "Trzy krople niebieskiej, dwie krople czarnej i jedna kropla żółtej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Кипарис росте, як висока зелена свічка, і його видно здалеку.",
          "en": "A cypress grows like a tall green candle and can be seen from far away.",
          "pl": "Cyprys rośnie jak wysoka zielona świeca i widać go z daleka."
        }
      }
    ]
  },
  {
    "id": "T0275",
    "key": "mix:kumach",
    "level": 46,
    "category": "reds",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби кумачевий колір.",
      "en": "Mix turkey red paint.",
      "pl": "Zrób kolor kumaczowy."
    },
    "payload": {
      "target": {
        "color": "kumach",
        "name": {
          "uk": "Кумачевий",
          "en": "turkey red",
          "pl": "kumaczowy"
        },
        "hex": "#CE2C4C",
        "glitter": null,
        "emoji": "🚩"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "violet",
        "brown",
        "magenta"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "red": 4,
        "yellow": 1,
        "black": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок яскравий і соковитий. Порівняй його зі своєю чашею.",
          "en": "The sample is bright and bold. Compare it with your bowl.",
          "pl": "Wzór jest jaskrawy i soczysty. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:red,yellow,black",
        "text": {
          "uk": "Тобі знадобляться червона, жовта і чорна фарби.",
          "en": "You’ll need red, yellow and black paint.",
          "pl": "Przydadzą ci się farby: czerwona, żółta i czarna."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Чотири краплі червоної, одна крапля жовтої і одна крапля чорної.",
          "en": "Four drops of red, one drop of yellow and one drop of black.",
          "pl": "Cztery krople czerwonej, jedna kropla żółtej i jedna kropla czarnej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Кумач — яскраво-червона бавовняна тканина; з неї колись шили святкові хустки й прапорці.",
          "en": "Turkey red was a famous bright red dye for cotton cloth, used for scarves and flags.",
          "pl": "Kumacz to jaskrawoczerwona bawełniana tkanina; szyto z niej świąteczne chustki i chorągiewki."
        }
      }
    ]
  }
]
```

## Рівень 47 — хризопразовий, темно-зелений з райдужним блиском, бірюзовий зі срібним блиском… (завдання T0276–T0281)

```json
[
  {
    "id": "T0276",
    "key": "mix:chrysoprase",
    "level": 47,
    "category": "greens",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби хризопразовий колір.",
      "en": "Mix chrysoprase paint.",
      "pl": "Zrób kolor chryzoprazowy."
    },
    "payload": {
      "target": {
        "color": "chrysoprase",
        "name": {
          "uk": "Хризопразовий",
          "en": "chrysoprase",
          "pl": "chryzoprazowy"
        },
        "hex": "#91C697",
        "glitter": null,
        "emoji": "💚"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green",
        "orange",
        "cyan"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "yellow": 1,
        "blue": 2,
        "white": 3
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею.",
          "en": "The sample is calm, not too bright. Compare it with your bowl.",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,blue,yellow",
        "text": {
          "uk": "Тобі знадобляться біла, синя і жовта фарби.",
          "en": "You’ll need white, blue and yellow paint.",
          "pl": "Przydadzą ci się farby: biała, niebieska i żółta."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Три краплі білої, дві краплі синьої і одна крапля жовтої.",
          "en": "Three drops of white, two drops of blue and one drop of yellow.",
          "pl": "Trzy krople białej, dwie krople niebieskiej i jedna kropla żółtej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Хризопраз — яблучно-зелений камінь; «хризос» грецькою — «золото», а «прасон» — «порей».",
          "en": "Chrysoprase is an apple-green stone; in Greek “chrysos” means gold and “prason” means leek.",
          "pl": "Chryzopraz to jabłkowozielony kamień; po grecku „chrysos” to złoto, a „prason” — por."
        }
      }
    ]
  },
  {
    "id": "T0277",
    "key": "mix:darkGreen+rainbow",
    "level": 47,
    "category": "shiny",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби темно-зелений колір з райдужним блиском.",
      "en": "Mix dark green paint with rainbow glitter.",
      "pl": "Zrób kolor ciemnozielony z tęczowym brokatem."
    },
    "payload": {
      "target": {
        "color": "darkGreen",
        "name": {
          "uk": "Темно-зелений з райдужним блиском",
          "en": "dark green with rainbow glitter",
          "pl": "ciemnozielony z tęczowym brokatem"
        },
        "hex": "#2F784C",
        "glitter": "rainbow",
        "emoji": "🦆"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green",
        "brown",
        "cyan"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "yellow": 1,
        "blue": 2
      },
      "glitter": "rainbow",
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею. І він блищить!",
          "en": "The sample is calm, not too bright. Compare it with your bowl. And it sparkles!",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską. I błyszczy!"
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:blue,yellow,glitter:rainbow",
        "text": {
          "uk": "Тобі знадобляться синя і жовта фарби. І ще райдужний блиск.",
          "en": "You’ll need blue and yellow paint. And rainbow glitter too.",
          "pl": "Przydadzą ci się farby: niebieska i żółta. I jeszcze tęczowy brokat."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Дві краплі синьої і одна крапля жовтої. А потім — райдужний блиск.",
          "en": "Two drops of blue and one drop of yellow. Then add rainbow glitter.",
          "pl": "Dwie krople niebieskiej i jedna kropla żółtej. A potem tęczowy brokat."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Голова селезня крижня зелена й переливається на сонці.",
          "en": "A male mallard’s head is green and shimmers in the sun.",
          "pl": "Głowa kaczora krzyżówki jest zielona i mieni się w słońcu."
        }
      }
    ]
  },
  {
    "id": "T0278",
    "key": "mix:turquoise+silver",
    "level": 47,
    "category": "shiny",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби бірюзовий колір зі срібним блиском.",
      "en": "Mix turquoise paint with silver glitter.",
      "pl": "Zrób kolor turkusowy ze srebrnym brokatem."
    },
    "payload": {
      "target": {
        "color": "turquoise",
        "name": {
          "uk": "Бірюзовий зі срібним блиском",
          "en": "turquoise with silver glitter",
          "pl": "turkusowy ze srebrnym brokatem"
        },
        "hex": "#6FAAAD",
        "glitter": "silver",
        "emoji": "🐟"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green",
        "violet",
        "cyan"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "blue": 2,
        "white": 2,
        "green": 1
      },
      "glitter": "silver",
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею. І він блищить!",
          "en": "The sample is calm, not too bright. Compare it with your bowl. And it sparkles!",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską. I błyszczy!"
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:blue,white,green,glitter:silver",
        "text": {
          "uk": "Тобі знадобляться синя, біла і зелена фарби. І ще срібний блиск.",
          "en": "You’ll need blue, white and green paint. And silver glitter too.",
          "pl": "Przydadzą ci się farby: niebieska, biała i zielona. I jeszcze srebrny brokat."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Дві краплі синьої, дві краплі білої і одна крапля зеленої. А потім — срібний блиск.",
          "en": "Two drops of blue, two drops of white and one drop of green. Then add silver glitter.",
          "pl": "Dwie krople niebieskiej, dwie krople białej i jedna kropla zielonej. A potem srebrny brokat."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Скумбрія має зелено-блакитну спинку і срібне черевце.",
          "en": "A mackerel has a blue-green back and a silvery belly.",
          "pl": "Makrela ma niebiesko-zielony grzbiet i srebrzysty brzuch."
        }
      }
    ]
  },
  {
    "id": "T0279",
    "key": "mix:cosmic",
    "level": 47,
    "category": "blues",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби космічний синій колір.",
      "en": "Mix space blue paint.",
      "pl": "Zrób kolor kosmiczny niebieski."
    },
    "payload": {
      "target": {
        "color": "cosmic",
        "name": {
          "uk": "Космічний синій",
          "en": "space blue",
          "pl": "kosmiczny niebieski"
        },
        "hex": "#303566",
        "glitter": null,
        "emoji": "🚀"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "violet",
        "brown",
        "cyan"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "red": 1,
        "blue": 3,
        "black": 2
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок темнуватий. Порівняй його зі своєю чашею.",
          "en": "The sample is rather dark. Compare it with your bowl.",
          "pl": "Wzór jest dość ciemny. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:blue,black,red",
        "text": {
          "uk": "Тобі знадобляться синя, чорна і червона фарби.",
          "en": "You’ll need blue, black and red paint.",
          "pl": "Przydadzą ci się farby: niebieska, czarna i czerwona."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Три краплі синьої, дві краплі чорної і одна крапля червоної.",
          "en": "Three drops of blue, two drops of black and one drop of red.",
          "pl": "Trzy krople niebieskiej, dwie krople czarnej i jedna kropla czerwonej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "З космосу Земля виглядає блакитною, бо більшу її частину вкриває вода.",
          "en": "From space the Earth looks blue because most of it is covered by water.",
          "pl": "Z kosmosu Ziemia wygląda na niebieską, bo większość jej powierzchni pokrywa woda."
        }
      }
    ]
  },
  {
    "id": "T0280",
    "key": "mix:cameo",
    "level": 47,
    "category": "yellows",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби колір камеї.",
      "en": "Mix cameo pink paint.",
      "pl": "Zrób kolor kamei."
    },
    "payload": {
      "target": {
        "color": "cameo",
        "name": {
          "uk": "Камея",
          "en": "cameo pink",
          "pl": "kamea"
        },
        "hex": "#EDB9C8",
        "glitter": null,
        "emoji": "🐚"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green",
        "orange",
        "cyan"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "red": 1,
        "white": 4,
        "green": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок світлий і ніжний. Порівняй його зі своєю чашею.",
          "en": "The sample is light and soft. Compare it with your bowl.",
          "pl": "Wzór jest jasny i delikatny. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,red,green",
        "text": {
          "uk": "Тобі знадобляться біла, червона і зелена фарби.",
          "en": "You’ll need white, red and green paint.",
          "pl": "Przydadzą ci się farby: biała, czerwona i zielona."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Чотири краплі білої, одна крапля червоної і одна крапля зеленої.",
          "en": "Four drops of white, one drop of red and one drop of green.",
          "pl": "Cztery krople białej, jedna kropla czerwonej i jedna kropla zielonej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Камея — прикраса з вирізаним на мушлі чи камені портретом: світла фігурка на темнішому тлі.",
          "en": "A cameo is jewellery with a portrait carved into shell or stone: a light figure on a darker background.",
          "pl": "Kamea to ozdoba z portretem wyrzeźbionym w muszli lub kamieniu: jasna postać na ciemniejszym tle."
        }
      }
    ]
  },
  {
    "id": "T0281",
    "key": "mix:exoticGreen",
    "level": 47,
    "category": "greens",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби екзотичний зелений колір.",
      "en": "Mix exotic green paint.",
      "pl": "Zrób egzotyczną zieleń."
    },
    "payload": {
      "target": {
        "color": "exoticGreen",
        "name": {
          "uk": "Екзотичний зелений",
          "en": "exotic green",
          "pl": "egzotyczna zieleń"
        },
        "hex": "#22C189",
        "glitter": null,
        "emoji": "🦜"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green",
        "orange",
        "cyan"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "yellow": 1,
        "white": 2,
        "cyan": 3
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею.",
          "en": "The sample is calm, not too bright. Compare it with your bowl.",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:cyan,white,yellow",
        "text": {
          "uk": "Тобі знадобляться ціанова, біла і жовта фарби.",
          "en": "You’ll need cyan, white and yellow paint.",
          "pl": "Przydadzą ci się farby: cyjanowa, biała i żółta."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Три краплі ціанової, дві краплі білої і одна крапля жовтої.",
          "en": "Three drops of cyan, two drops of white and one drop of yellow.",
          "pl": "Trzy krople cyjanowej, dwie krople białej i jedna kropla żółtej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Багато папуг у тропічних лісах яскраво-зелені — серед листя їх майже не видно.",
          "en": "Many parrots in rainforests are bright green — among the leaves you can hardly see them.",
          "pl": "Wiele papug w lasach tropikalnych jest jaskrawozielonych — wśród liści prawie ich nie widać."
        }
      }
    ]
  }
]
```

## Рівень 48 — неаполітанський жовтий, лаймовий із золотим блиском, палевий… (завдання T0282–T0287)

```json
[
  {
    "id": "T0282",
    "key": "mix:naplesYellow",
    "level": 48,
    "category": "yellows",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби неаполітанський жовтий колір.",
      "en": "Mix Naples yellow paint.",
      "pl": "Zrób żółcień neapolitańską."
    },
    "payload": {
      "target": {
        "color": "naplesYellow",
        "name": {
          "uk": "Неаполітанський жовтий",
          "en": "Naples yellow",
          "pl": "żółcień neapolitańska"
        },
        "hex": "#FFDF58",
        "glitter": null,
        "emoji": "🎨"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green",
        "orange",
        "cyan"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "yellow": 2,
        "white": 3,
        "orange": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок світлий і ніжний. Порівняй його зі своєю чашею.",
          "en": "The sample is light and soft. Compare it with your bowl.",
          "pl": "Wzór jest jasny i delikatny. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,yellow,orange",
        "text": {
          "uk": "Тобі знадобляться біла, жовта і помаранчева фарби.",
          "en": "You’ll need white, yellow and orange paint.",
          "pl": "Przydadzą ci się farby: biała, żółta i pomarańczowa."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Три краплі білої, дві краплі жовтої і одна крапля помаранчевої.",
          "en": "Three drops of white, two drops of yellow and one drop of orange.",
          "pl": "Trzy krople białej, dwie krople żółtej i jedna kropla pomarańczowej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Фарбу назвали на честь італійського міста Неаполь; художники любили її для сонячного світла на картинах.",
          "en": "The paint is named after the Italian city of Naples; painters loved it for sunlight in pictures.",
          "pl": "Farbę nazwano od włoskiego miasta Neapol; malarze lubili nią malować słońce."
        }
      }
    ]
  },
  {
    "id": "T0283",
    "key": "mix:lime+gold",
    "level": 48,
    "category": "shiny",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби лаймовий колір із золотим блиском.",
      "en": "Mix lime paint with gold glitter.",
      "pl": "Zrób kolor limonkowy ze złotym brokatem."
    },
    "payload": {
      "target": {
        "color": "lime",
        "name": {
          "uk": "Лаймовий із золотим блиском",
          "en": "lime with gold glitter",
          "pl": "limonkowy ze złotym brokatem"
        },
        "hex": "#BBCA26",
        "glitter": "gold",
        "emoji": "🪲"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green",
        "orange",
        "cyan"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "yellow": 3,
        "blue": 1
      },
      "glitter": "gold",
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок світлий і ніжний. Порівняй його зі своєю чашею. І він блищить!",
          "en": "The sample is light and soft. Compare it with your bowl. And it sparkles!",
          "pl": "Wzór jest jasny i delikatny. Porównaj go ze swoją miską. I błyszczy!"
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:yellow,blue,glitter:gold",
        "text": {
          "uk": "Тобі знадобляться жовта і синя фарби. І ще золотий блиск.",
          "en": "You’ll need yellow and blue paint. And gold glitter too.",
          "pl": "Przydadzą ci się farby: żółta i niebieska. I jeszcze złoty brokat."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Три краплі жовтої і одна крапля синьої. А потім — золотий блиск.",
          "en": "Three drops of yellow and one drop of blue. Then add gold glitter.",
          "pl": "Trzy krople żółtej i jedna kropla niebieskiej. A potem złoty brokat."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Світлячки світяться жовто-зеленим світлом, щоб знайти одне одного.",
          "en": "Fireflies glow yellow-green to find each other.",
          "pl": "Świetliki świecą żółtozielonym światłem, żeby się odnaleźć."
        }
      }
    ]
  },
  {
    "id": "T0284",
    "key": "mix:fawn",
    "level": 48,
    "category": "yellows",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби палевий колір.",
      "en": "Mix fawn paint.",
      "pl": "Zrób kolor płowożółty."
    },
    "payload": {
      "target": {
        "color": "fawn",
        "name": {
          "uk": "Палевий",
          "en": "fawn",
          "pl": "płowożółty"
        },
        "hex": "#E4BF80",
        "glitter": null,
        "emoji": "🐶"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green",
        "orange",
        "cyan"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "white": 3,
        "black": 1,
        "orange": 2
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок світлий і ніжний. Порівняй його зі своєю чашею.",
          "en": "The sample is light and soft. Compare it with your bowl.",
          "pl": "Wzór jest jasny i delikatny. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,orange,black",
        "text": {
          "uk": "Тобі знадобляться біла, помаранчева і чорна фарби.",
          "en": "You’ll need white, orange and black paint.",
          "pl": "Przydadzą ci się farby: biała, pomarańczowa i czarna."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Три краплі білої, дві краплі помаранчевої і одна крапля чорної.",
          "en": "Three drops of white, two drops of orange and one drop of black.",
          "pl": "Trzy krople białej, dwie krople pomarańczowej i jedna kropla czarnej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Палевими звуть світлих мопсів і лабрадорів.",
          "en": "Light pugs and labradors are called fawn.",
          "pl": "Jasne mopsy i labradory mają płową sierść."
        }
      }
    ]
  },
  {
    "id": "T0285",
    "key": "mix:aviation",
    "level": 48,
    "category": "blues",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби авіаційний колір.",
      "en": "Mix air force blue paint.",
      "pl": "Zrób lotniczy błękit."
    },
    "payload": {
      "target": {
        "color": "aviation",
        "name": {
          "uk": "Авіаційний",
          "en": "air force blue",
          "pl": "lotniczy błękit"
        },
        "hex": "#5191AF",
        "glitter": null,
        "emoji": "✈️"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green",
        "violet",
        "cyan"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "blue": 3,
        "white": 2,
        "green": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею.",
          "en": "The sample is calm, not too bright. Compare it with your bowl.",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:blue,white,green",
        "text": {
          "uk": "Тобі знадобляться синя, біла і зелена фарби.",
          "en": "You’ll need blue, white and green paint.",
          "pl": "Przydadzą ci się farby: niebieska, biała i zielona."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Три краплі синьої, дві краплі білої і одна крапля зеленої.",
          "en": "Three drops of blue, two drops of white and one drop of green.",
          "pl": "Trzy krople niebieskiej, dwie krople białej i jedna kropla zielonej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Літаки знизу часто фарбують у сіро-блакитний, щоб на тлі неба їх було гірше видно.",
          "en": "Planes are often painted gray-blue underneath so they are harder to see against the sky.",
          "pl": "Samoloty od spodu maluje się często na szaroniebiesko, żeby słabiej było je widać na tle nieba."
        }
      }
    ]
  },
  {
    "id": "T0286",
    "key": "mix:myrtle",
    "level": 48,
    "category": "greens",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби миртовий колір.",
      "en": "Mix myrtle green paint.",
      "pl": "Zrób kolor mirtowy."
    },
    "payload": {
      "target": {
        "color": "myrtle",
        "name": {
          "uk": "Миртовий",
          "en": "myrtle green",
          "pl": "mirtowy"
        },
        "hex": "#354932",
        "glitter": null,
        "emoji": "🌿"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "violet",
        "brown",
        "cyan"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "yellow": 1,
        "black": 4,
        "cyan": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок темнуватий. Порівняй його зі своєю чашею.",
          "en": "The sample is rather dark. Compare it with your bowl.",
          "pl": "Wzór jest dość ciemny. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:black,yellow,cyan",
        "text": {
          "uk": "Тобі знадобляться чорна, жовта і ціанова фарби.",
          "en": "You’ll need black, yellow and cyan paint.",
          "pl": "Przydadzą ci się farby: czarna, żółta i cyjanowa."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Чотири краплі чорної, одна крапля жовтої і одна крапля ціанової.",
          "en": "Four drops of black, one drop of yellow and one drop of cyan.",
          "pl": "Cztery krople czarnej, jedna kropla żółtej i jedna kropla cyjanowej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Мирт — запашний кущ з блискучим листям; з його гілочок плели вінки.",
          "en": "Myrtle is a fragrant shrub with shiny leaves; its twigs were woven into wreaths.",
          "pl": "Mirt to pachnący krzew o lśniących liściach; z jego gałązek wito wianki."
        }
      }
    ]
  },
  {
    "id": "T0287",
    "key": "mix:tin",
    "level": 48,
    "category": "grays",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби олов’яний колір.",
      "en": "Mix pewter paint.",
      "pl": "Zrób kolor cynowy."
    },
    "payload": {
      "target": {
        "color": "tin",
        "name": {
          "uk": "Олов’яний",
          "en": "pewter",
          "pl": "cynowy"
        },
        "hex": "#939393",
        "glitter": "silver",
        "emoji": "🥫"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green",
        "violet",
        "cyan"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "white": 3,
        "black": 4
      },
      "glitter": "silver",
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок сіруватий, зовсім не яскравий. Порівняй його зі своєю чашею. І він блищить!",
          "en": "The sample is grayish, not bright at all. Compare it with your bowl. And it sparkles!",
          "pl": "Wzór jest szarawy, wcale nie jaskrawy. Porównaj go ze swoją miską. I błyszczy!"
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:black,white,glitter:silver",
        "text": {
          "uk": "Тобі знадобляться чорна і біла фарби. І ще срібний блиск.",
          "en": "You’ll need black and white paint. And silver glitter too.",
          "pl": "Przydadzą ci się farby: czarna i biała. I jeszcze srebrny brokat."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Чотири краплі чорної і три краплі білої. А потім — срібний блиск.",
          "en": "Four drops of black and three drops of white. Then add silver glitter.",
          "pl": "Cztery krople czarnej i trzy krople białej. A potem srebrny brokat."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Олово легко плавиться, тому ним паяють дроти.",
          "en": "Tin melts easily, so it is used to solder wires together.",
          "pl": "Cyna łatwo się topi, dlatego lutuje się nią przewody."
        }
      }
    ]
  }
]
```

## Рівень 49 — базальтовий, блідо-блакитний з кришталевим блиском, сепія… (завдання T0288–T0294)

```json
[
  {
    "id": "T0288",
    "key": "mix:basalt",
    "level": 49,
    "category": "grays",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби базальтовий колір.",
      "en": "Mix basalt paint.",
      "pl": "Zrób kolor bazaltowy."
    },
    "payload": {
      "target": {
        "color": "basalt",
        "name": {
          "uk": "Базальтовий",
          "en": "basalt",
          "pl": "bazaltowy"
        },
        "hex": "#505050",
        "glitter": null,
        "emoji": "🪨"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green",
        "violet",
        "brown"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "white": 2,
        "black": 7
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок темнуватий. Порівняй його зі своєю чашею.",
          "en": "The sample is rather dark. Compare it with your bowl.",
          "pl": "Wzór jest dość ciemny. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:black,white",
        "text": {
          "uk": "Тобі знадобляться чорна і біла фарби.",
          "en": "You’ll need black and white paint.",
          "pl": "Przydadzą ci się farby: czarna i biała."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Сім крапель чорної і дві краплі білої.",
          "en": "Seven drops of black and two drops of white.",
          "pl": "Siedem kropli czarnej i dwie krople białej."
        }
      }
    ],
    "facts": [
      {
        "own": true,
        "text": {
          "uk": "Базальт утворюється з лави вулканів; на Рівненщині є Базальтові стовпи.",
          "en": "Basalt forms from volcanic lava and can crack into tall stone columns.",
          "pl": "Bazalt powstaje z lawy wulkanów i potrafi pękać w wysokie kamienne słupy."
        }
      }
    ]
  },
  {
    "id": "T0289",
    "key": "mix:paleBlue+crystal",
    "level": 49,
    "category": "shiny",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби блідо-блакитний колір з кришталевим блиском.",
      "en": "Mix pale blue paint with crystal glitter.",
      "pl": "Zrób kolor bladoniebieski z kryształowym brokatem."
    },
    "payload": {
      "target": {
        "color": "paleBlue",
        "name": {
          "uk": "Блідо-блакитний з кришталевим блиском",
          "en": "pale blue with crystal glitter",
          "pl": "bladoniebieski z kryształowym brokatem"
        },
        "hex": "#CFE4FB",
        "glitter": "crystal",
        "emoji": "💡"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green",
        "orange",
        "cyan"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "blue": 1,
        "white": 4
      },
      "glitter": "crystal",
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок майже білий — лише ледь-ледь кольоровий. Порівняй його зі своєю чашею. І він блищить!",
          "en": "The sample is almost white, with just a touch of color. Compare it with your bowl. And it sparkles!",
          "pl": "Wzór jest prawie biały — tylko odrobinę kolorowy. Porównaj go ze swoją miską. I błyszczy!"
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,blue,glitter:crystal",
        "text": {
          "uk": "Тобі знадобляться біла і синя фарби. І ще кришталевий блиск.",
          "en": "You’ll need white and blue paint. And crystal glitter too.",
          "pl": "Przydadzą ci się farby: biała i niebieska. I jeszcze kryształowy brokat."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Чотири краплі білої і одна крапля синьої. А потім — кришталевий блиск.",
          "en": "Four drops of white and one drop of blue. Then add crystal glitter.",
          "pl": "Cztery krople białej i jedna kropla niebieskiej. A potem kryształowy brokat."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Кришталеві люстри блищать, бо скляні підвіски розкладають світло на веселку.",
          "en": "Crystal chandeliers sparkle because their glass drops split light into a rainbow.",
          "pl": "Kryształowe żyrandole lśnią, bo szklane wisiorki rozszczepiają światło na tęczę."
        }
      }
    ]
  },
  {
    "id": "T0290",
    "key": "mix:sepia",
    "level": 49,
    "category": "yellows",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби сепію.",
      "en": "Mix sepia paint.",
      "pl": "Zrób kolor sepiowy."
    },
    "payload": {
      "target": {
        "color": "sepia",
        "name": {
          "uk": "Сепія",
          "en": "sepia",
          "pl": "sepiowy"
        },
        "hex": "#715733",
        "glitter": null,
        "emoji": "🦑"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green",
        "violet",
        "brown"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "yellow": 1,
        "black": 2,
        "brown": 3
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею.",
          "en": "The sample is calm, not too bright. Compare it with your bowl.",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:brown,black,yellow",
        "text": {
          "uk": "Тобі знадобляться коричнева, чорна і жовта фарби.",
          "en": "You’ll need brown, black and yellow paint.",
          "pl": "Przydadzą ci się farby: brązowa, czarna i żółta."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Три краплі коричневої, дві краплі чорної і одна крапля жовтої.",
          "en": "Three drops of brown, two drops of black and one drop of yellow.",
          "pl": "Trzy krople brązowej, dwie krople czarnej i jedna kropla żółtej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Сепія — це каракатиця; колись коричневе чорнило для малюнків робили з її чорнила.",
          "en": "Sepia is the cuttlefish; brown drawing ink was once made from its ink.",
          "pl": "Sepia to mątwa; dawniej brązowy atrament do rysunków robiono z jej atramentu."
        }
      }
    ]
  },
  {
    "id": "T0291",
    "key": "mix:wildOrchid",
    "level": 49,
    "category": "purples",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби колір дикої орхідеї.",
      "en": "Mix wild orchid paint.",
      "pl": "Zrób kolor dzikiego storczyka."
    },
    "payload": {
      "target": {
        "color": "wildOrchid",
        "name": {
          "uk": "Дика орхідея",
          "en": "wild orchid",
          "pl": "dziki storczyk"
        },
        "hex": "#CF72AB",
        "glitter": null,
        "emoji": "🌺"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "orange",
        "violet",
        "magenta"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "red": 2,
        "white": 3,
        "black": 2
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею.",
          "en": "The sample is calm, not too bright. Compare it with your bowl.",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,red,black",
        "text": {
          "uk": "Тобі знадобляться біла, червона і чорна фарби.",
          "en": "You’ll need white, red and black paint.",
          "pl": "Przydadzą ci się farby: biała, czerwona i czarna."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Три краплі білої, дві краплі червоної і дві краплі чорної.",
          "en": "Three drops of white, two drops of red and two drops of black.",
          "pl": "Trzy krople białej, dwie krople czerwonej i dwie krople czarnej."
        }
      }
    ],
    "facts": [
      {
        "own": true,
        "text": {
          "uk": "Дикі орхідеї ростуть і в Україні, наприклад зозулині черевички в Карпатах.",
          "en": "Wild orchids grow in Europe too — such as the lady’s slipper in the mountains.",
          "pl": "Dzikie storczyki rosną też w Polsce, na przykład obuwik pospolity."
        }
      }
    ]
  },
  {
    "id": "T0292",
    "key": "mix:ficus",
    "level": 49,
    "category": "greens",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби колір фікуса.",
      "en": "Mix ficus green paint.",
      "pl": "Zrób kolor fikusa."
    },
    "payload": {
      "target": {
        "color": "ficus",
        "name": {
          "uk": "Фікус",
          "en": "ficus green",
          "pl": "kolor fikusa"
        },
        "hex": "#5B7539",
        "glitter": null,
        "emoji": "🪴"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green",
        "brown",
        "cyan"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "yellow": 2,
        "blue": 2,
        "black": 3
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею.",
          "en": "The sample is calm, not too bright. Compare it with your bowl.",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:black,yellow,blue",
        "text": {
          "uk": "Тобі знадобляться чорна, жовта і синя фарби.",
          "en": "You’ll need black, yellow and blue paint.",
          "pl": "Przydadzą ci się farby: czarna, żółta i niebieska."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Три краплі чорної, дві краплі жовтої і дві краплі синьої.",
          "en": "Three drops of black, two drops of yellow and two drops of blue.",
          "pl": "Trzy krople czarnej, dwie krople żółtej i dwie krople niebieskiej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Фікус — родич інжиру; у тропіках деякі фікуси виростають у велетенські дерева.",
          "en": "The ficus is a cousin of the fig; in the tropics some grow into giant trees.",
          "pl": "Fikus to krewny figi; w tropikach niektóre fikusy wyrastają na olbrzymie drzewa."
        }
      }
    ]
  },
  {
    "id": "T0293",
    "key": "mix:thistle",
    "level": 49,
    "category": "purples",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби колір чортополоху.",
      "en": "Mix thistle paint.",
      "pl": "Zrób kolor ostowy."
    },
    "payload": {
      "target": {
        "color": "thistle",
        "name": {
          "uk": "Чортополох",
          "en": "thistle",
          "pl": "ostowy"
        },
        "hex": "#D7ACC8",
        "glitter": null,
        "emoji": "🌸"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "orange",
        "violet",
        "cyan"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "red": 1,
        "white": 4,
        "black": 2
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею.",
          "en": "The sample is calm, not too bright. Compare it with your bowl.",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,black,red",
        "text": {
          "uk": "Тобі знадобляться біла, чорна і червона фарби.",
          "en": "You’ll need white, black and red paint.",
          "pl": "Przydadzą ci się farby: biała, czarna i czerwona."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Чотири краплі білої, дві краплі чорної і одна крапля червоної.",
          "en": "Four drops of white, two drops of black and one drop of red.",
          "pl": "Cztery krople białej, dwie krople czarnej i jedna kropla czerwonej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Чортополох — колючий будяк, і він став символом Шотландії.",
          "en": "The thistle is a prickly plant and the symbol of Scotland.",
          "pl": "Oset to kolczasta roślina i symbol Szkocji."
        }
      }
    ]
  },
  {
    "id": "T0294",
    "key": "mix:alizarin",
    "level": 49,
    "category": "reds",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби алізариновий колір.",
      "en": "Mix alizarin crimson paint.",
      "pl": "Zrób kolor alizarynowy."
    },
    "payload": {
      "target": {
        "color": "alizarin",
        "name": {
          "uk": "Алізариновий",
          "en": "alizarin crimson",
          "pl": "alizarynowy"
        },
        "hex": "#DA3B3F",
        "glitter": null,
        "emoji": "🌿"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "orange",
        "brown",
        "magenta"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "red": 4,
        "yellow": 2,
        "black": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок яскравий і соковитий. Порівняй його зі своєю чашею.",
          "en": "The sample is bright and bold. Compare it with your bowl.",
          "pl": "Wzór jest jaskrawy i soczysty. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:red,yellow,black",
        "text": {
          "uk": "Тобі знадобляться червона, жовта і чорна фарби.",
          "en": "You’ll need red, yellow and black paint.",
          "pl": "Przydadzą ci się farby: czerwona, żółta i czarna."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Чотири краплі червоної, дві краплі жовтої і одна крапля чорної.",
          "en": "Four drops of red, two drops of yellow and one drop of black.",
          "pl": "Cztery krople czerwonej, dwie krople żółtej i jedna kropla czarnej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Алізарин — червона фарба, яку спершу добували з коренів рослини марени.",
          "en": "Alizarin is a red dye that was first taken from the roots of the madder plant.",
          "pl": "Alizaryna to czerwony barwnik, który najpierw wydobywano z korzeni marzanny."
        }
      }
    ]
  }
]
```

## Рівень 50 — кедровий, шамуа, пастельно-рожевий з кришталевим блиском… (завдання T0295–T0300)

```json
[
  {
    "id": "T0295",
    "key": "mix:cedar",
    "level": 50,
    "category": "greens",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби кедровий колір.",
      "en": "Mix cedar green paint.",
      "pl": "Zrób kolor cedrowy."
    },
    "payload": {
      "target": {
        "color": "cedar",
        "name": {
          "uk": "Кедровий",
          "en": "cedar green",
          "pl": "cedrowy"
        },
        "hex": "#43684B",
        "glitter": null,
        "emoji": "🌲"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green",
        "violet",
        "brown"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "red": 1,
        "yellow": 2,
        "blue": 4
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею.",
          "en": "The sample is calm, not too bright. Compare it with your bowl.",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:blue,yellow,red",
        "text": {
          "uk": "Тобі знадобляться синя, жовта і червона фарби.",
          "en": "You’ll need blue, yellow and red paint.",
          "pl": "Przydadzą ci się farby: niebieska, żółta i czerwona."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Чотири краплі синьої, дві краплі жовтої і одна крапля червоної.",
          "en": "Four drops of blue, two drops of yellow and one drop of red.",
          "pl": "Cztery krople niebieskiej, dwie krople żółtej i jedna kropla czerwonej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Кедрові горішки — це насіння кедрової сосни, сховане в шишках.",
          "en": "Pine nuts are the seeds of the stone pine, hidden in its cones.",
          "pl": "Orzeszki piniowe to nasiona sosny, ukryte w jej szyszkach."
        }
      }
    ]
  },
  {
    "id": "T0296",
    "key": "mix:chamois",
    "level": 50,
    "category": "yellows",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби шамуа.",
      "en": "Mix chamois paint.",
      "pl": "Zrób kolor zamszowy."
    },
    "payload": {
      "target": {
        "color": "chamois",
        "name": {
          "uk": "Шамуа",
          "en": "chamois",
          "pl": "zamszowy"
        },
        "hex": "#EACC94",
        "glitter": null,
        "emoji": "🧽"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green",
        "orange",
        "cyan"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "white": 4,
        "black": 1,
        "orange": 2
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок світлий і ніжний. Порівняй його зі своєю чашею.",
          "en": "The sample is light and soft. Compare it with your bowl.",
          "pl": "Wzór jest jasny i delikatny. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,orange,black",
        "text": {
          "uk": "Тобі знадобляться біла, помаранчева і чорна фарби.",
          "en": "You’ll need white, orange and black paint.",
          "pl": "Przydadzą ci się farby: biała, pomarańczowa i czarna."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Чотири краплі білої, дві краплі помаранчевої і одна крапля чорної.",
          "en": "Four drops of white, two drops of orange and one drop of black.",
          "pl": "Cztery krople białej, dwie krople pomarańczowej i jedna kropla czarnej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Шамуа — так французи звуть козицю-сарну; з її м’якої шкіри робили серветки для протирання скла.",
          "en": "Chamois is a mountain goat; soft cloths for polishing glass were made from its leather.",
          "pl": "Kozica to górska antylopa; z jej miękkiej skóry robiono ściereczki do szkła."
        }
      }
    ]
  },
  {
    "id": "T0297",
    "key": "mix:pastelPink+crystal",
    "level": 50,
    "category": "shiny",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби пастельно-рожевий колір з кришталевим блиском.",
      "en": "Mix pastel pink paint with crystal glitter.",
      "pl": "Zrób pastelowy róż z kryształowym brokatem."
    },
    "payload": {
      "target": {
        "color": "pastelPink",
        "name": {
          "uk": "Пастельно-рожевий з кришталевим блиском",
          "en": "pastel pink with crystal glitter",
          "pl": "pastelowy róż z kryształowym brokatem"
        },
        "hex": "#F1C4D1",
        "glitter": "crystal",
        "emoji": "🍬"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green",
        "orange",
        "cyan"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "red": 1,
        "white": 5,
        "green": 1
      },
      "glitter": "crystal",
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок світлий і ніжний. Порівняй його зі своєю чашею. І він блищить!",
          "en": "The sample is light and soft. Compare it with your bowl. And it sparkles!",
          "pl": "Wzór jest jasny i delikatny. Porównaj go ze swoją miską. I błyszczy!"
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,red,green,glitter:crystal",
        "text": {
          "uk": "Тобі знадобляться біла, червона і зелена фарби. І ще кришталевий блиск.",
          "en": "You’ll need white, red and green paint. And crystal glitter too.",
          "pl": "Przydadzą ci się farby: biała, czerwona i zielona. I jeszcze kryształowy brokat."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "П’ять крапель білої, одна крапля червоної і одна крапля зеленої. А потім — кришталевий блиск.",
          "en": "Five drops of white, one drop of red and one drop of green. Then add crystal glitter.",
          "pl": "Pięć kropli białej, jedna kropla czerwonej i jedna kropla zielonej. A potem kryształowy brokat."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Цукор складається з крихітних кристаликів, тому блищить на світлі.",
          "en": "Sugar is made of tiny crystals, which is why it glitters in the light.",
          "pl": "Cukier składa się z malutkich kryształków, dlatego lśni w świetle."
        }
      }
    ]
  },
  {
    "id": "T0298",
    "key": "mix:heliotrope",
    "level": 50,
    "category": "purples",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби геліотроп.",
      "en": "Mix heliotrope paint.",
      "pl": "Zrób kolor heliotropowy."
    },
    "payload": {
      "target": {
        "color": "heliotrope",
        "name": {
          "uk": "Геліотроп",
          "en": "heliotrope",
          "pl": "heliotropowy"
        },
        "hex": "#AE5DC2",
        "glitter": null,
        "emoji": "🌸"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "violet",
        "magenta",
        "cyan"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "blue": 2,
        "white": 3,
        "magenta": 3
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок яскравий і соковитий. Порівняй його зі своєю чашею.",
          "en": "The sample is bright and bold. Compare it with your bowl.",
          "pl": "Wzór jest jaskrawy i soczysty. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,magenta,blue",
        "text": {
          "uk": "Тобі знадобляться біла, пурпурова і синя фарби.",
          "en": "You’ll need white, magenta and blue paint.",
          "pl": "Przydadzą ci się farby: biała, purpurowa i niebieska."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Три краплі білої, три краплі пурпурової і дві краплі синьої.",
          "en": "Three drops of white, three drops of magenta and two drops of blue.",
          "pl": "Trzy krople białej, trzy krople purpurowej i dwie krople niebieskiej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "Квітки геліотропа пахнуть ваніллю, а назва означає «той, що повертається до сонця».",
          "en": "Heliotrope flowers smell of vanilla, and the name means “turning to the sun”.",
          "pl": "Kwiaty heliotropu pachną wanilią, a nazwa znaczy „zwracający się do słońca”."
        }
      }
    ]
  },
  {
    "id": "T0299",
    "key": "mix:viridian",
    "level": 50,
    "category": "greens",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби вірідіан.",
      "en": "Mix viridian paint.",
      "pl": "Zrób wirydian."
    },
    "payload": {
      "target": {
        "color": "viridian",
        "name": {
          "uk": "Вірідіан",
          "en": "viridian",
          "pl": "wirydian"
        },
        "hex": "#398564",
        "glitter": null,
        "emoji": "🎨"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green",
        "brown",
        "cyan"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "yellow": 2,
        "blue": 5,
        "white": 2
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок спокійний, не надто яскравий. Порівняй його зі своєю чашею.",
          "en": "The sample is calm, not too bright. Compare it with your bowl.",
          "pl": "Wzór jest spokojny, niezbyt jaskrawy. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:blue,yellow,white",
        "text": {
          "uk": "Тобі знадобляться синя, жовта і біла фарби.",
          "en": "You’ll need blue, yellow and white paint.",
          "pl": "Przydadzą ci się farby: niebieska, żółta i biała."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "П’ять крапель синьої, дві краплі жовтої і дві краплі білої.",
          "en": "Five drops of blue, two drops of yellow and two drops of white.",
          "pl": "Pięć kropli niebieskiej, dwie krople żółtej i dwie krople białej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "«Вірідіан» походить від латинського «viridis» — «зелений».",
          "en": "“Viridian” comes from the Latin word “viridis”, meaning green.",
          "pl": "„Wirydian” pochodzi od łacińskiego słowa „viridis” — „zielony”."
        }
      }
    ]
  },
  {
    "id": "T0300",
    "key": "mix:ecru",
    "level": 50,
    "category": "yellows",
    "mechanic": "UI_COLOR_MIX",
    "own": false,
    "prompt": {
      "uk": "Зроби екрю.",
      "en": "Mix ecru paint.",
      "pl": "Zrób kolor ecru."
    },
    "payload": {
      "target": {
        "color": "ecru",
        "name": {
          "uk": "Екрю",
          "en": "ecru",
          "pl": "ecru"
        },
        "hex": "#DDDACA",
        "glitter": null,
        "emoji": "🧶"
      },
      "tubes": [
        "red",
        "yellow",
        "blue",
        "white",
        "black",
        "green",
        "orange",
        "cyan"
      ],
      "glitters": [
        "gold",
        "silver",
        "pearl",
        "crystal",
        "rainbow"
      ],
      "recipe": {
        "white": 6,
        "black": 2,
        "orange": 1
      },
      "glitter": null,
      "maxDrops": 12
    },
    "hints": [
      {
        "n": 1,
        "kind": "look",
        "board": "compare",
        "text": {
          "uk": "Зразок світлий і ніжний. Порівняй його зі своєю чашею.",
          "en": "The sample is light and soft. Compare it with your bowl.",
          "pl": "Wzór jest jasny i delikatny. Porównaj go ze swoją miską."
        }
      },
      {
        "n": 2,
        "kind": "tool",
        "board": "pulse:white,black,orange",
        "text": {
          "uk": "Тобі знадобляться біла, чорна і помаранчева фарби.",
          "en": "You’ll need white, black and orange paint.",
          "pl": "Przydadzą ci się farby: biała, czarna i pomarańczowa."
        }
      },
      {
        "n": 3,
        "kind": "ghost",
        "board": "ghost:answer",
        "text": {
          "uk": "Шість крапель білої, дві краплі чорної і одна крапля помаранчевої.",
          "en": "Six drops of white, two drops of black and one drop of orange.",
          "pl": "Sześć kropli białej, dwie krople czarnej i jedna kropla pomarańczowej."
        }
      }
    ],
    "facts": [
      {
        "own": false,
        "text": {
          "uk": "«Екрю» французькою означає «сирий»: так звуть колір невибіленого льону й бавовни.",
          "en": "“Ecru” is French for “raw”: the color of unbleached linen and cotton.",
          "pl": "„Ecru” po francusku znaczy „surowy”: to kolor niebielonego lnu i bawełny."
        }
      }
    ]
  }
]
```

## Перевірка

- завдань: 300 / 300; унікальних key: 300
- на рівень: рівень 1 — 10, далі 5–6; мінімум на рівень — 5 ✔
- підказок: 900 (по 3 на кожне, усі з дією на дошці) ✔; фактів: 300 (по 1, без повторів) ✔
- мови: uk, en, pl — у кожному тексті всі три ✔
- рецепти: 257 різних на 257 кольорів ✔; тюбиків у рецепті: 1 — 7, 2 — 106, 3 — 144; крапель у рецепті 1–10 (чаша — 12) ✔
- кожен колір завдання змішується з тюбиків на столі цього завдання, блиск — з полиці ✔
- найближчі два кольори без блиску: fern/ficus (0.024 OKLab) > порогу прийняття ×2 ✔
- як близько колір у грі до еталона назви: медіана 0.024, 90 % ≤ 0.053 OKLab; найдалі — неоново-зелений (фарбами неонового не змішати, у грі він найяскравіший зелений, який дають тюбики)
- найдовші тексти (слів): завдання 7, підказка 19, факт 20 ✔
- кожен факт — про свій колір або свій блискучий предмет ✔
