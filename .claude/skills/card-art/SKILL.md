---
name: card-art
description: Як у Pulsar Kids робляться картинки для карток ігор (пригод) у хабі й інші картинки-іконки гри в тому самому стилі — гладкий глянцевий 3D у бузковій гамі, нейтральний для хлопчиків і дівчаток. Аркуш 3×3 одним запитом у Kling (модель GPT-Image-2.5 зі зразком стилю) на зеленому тлі → вирізання тла й нарізка скриптом → WebP у game/public/cards/ → id у cardArt.ts. Використовувати, коли просять «картинки для карток», «згенеруй картинки для ігор», «зроби іконки в такому стилі», «перегенеруй картинку гри», або коли додається нова гра без картинки.
---

# Картинки карток ігор

Затверджено власником 2026-12-07 після чотирьох спроб. Картка гри в хабі: **назва зверху, картинка під нею**,
без зірок складності й без динаміка; натиск на назву лише озвучує її, натиск деінде — озвучує й відкриває гру
(`game/src/components/hub/TaskCard.tsx`).

## Правило перед генерацією

Генерація платна. Спершу — **текстовий опис аркуша** власнику (модель, ціна, що в кожній клітинці), і лише після
його «так» — запит. Без пробних запусків.

## Стиль (що сподобалось)

- Гладкий глянцевий 3D, м'які градієнти, округлі чисті форми, м'яке студійне світло, легкі відблиски — як ваги
  й каса на `reference/style-ref.png`.
- Гама **нейтральна**: основа бузковий і фіолетовий (кольори застосунку), акценти небесно-блакитний, синій,
  теплий помаранчевий, м'яке золото, трохи кремового. **Жодного рожевого** («занадто дівчаче»), жодного
  зеленого чи м'ятного (зникне разом із тлом).
- Одна проста композиція на клітинку: предмет + знак дії, якщо він є (`+ − × ÷`). Без тексту.
- Готовий результат — `reference/approved-sheet-math.jpg` (дев'ять ігор «Математики»).

Відкинуто: Kling Image 4.0 — і яскравий насичений пластик (вибивається з гами), і матовий фактурний «пластилін».

## Як згенерувати

1. **Модель**: `gpt-image-2.5` через Kling `image_to_image`, `quality: high`, `aspect_ratio: 1:1`,
   `img_resolution: 4k` (приходить ~2880 px), `imageCount: 1`. ~25 кредитів за аркуш.
2. **Зразок стилю**: завантаж `reference/style-ref.png` через `file_upload` (POST multipart: `ticket` +
   `file`; у curl — `--form-string` для ticket) і передай URL як `image_1`. Можна додати
   `reference/approved-sheet-math.jpg` як `image_2`, щоб новий аркуш вийшов в одному ряду з наявними.
3. **Запит** (англійською), каркас:

   > Use the attached image ONLY as a style reference: copy exactly the 3D rendering style of the balance scale
   > and the cash register — smooth glossy 3D icons with soft gradients, rounded clean shapes, soft studio light,
   > gentle highlights. Do not copy the cards, the dark background, the text or the stars. Color palette:
   > gender-neutral, base of lilac and violet, accents of sky blue, royal blue, warm orange, soft gold and a
   > little cream. Absolutely NO pink, NO magenta, NO green and NO mint anywhere on the objects. Create a NEW
   > image: a sprite sheet of nine separate icons in that exact style, arranged in a strict 3 columns x 3 rows
   > grid, each icon centered in its own equal square cell with wide empty gaps. Background: solid flat pure
   > chroma green (#00FF00) everywhere, completely uniform, no panels, no divider lines, no floor, no cast
   > shadows, no gradients, no frames, no text, no letters, no labels. Row 1: (1) … (2) … (3) … Row 2: … Row 3: …
   > Every object fully inside its cell, nothing touching the cell edges.

   Кожну клітинку опиши конкретно: предмет, його кольори з гами, знак дії. Якщо гра на зелень (природа) —
   зелене не можна: дерево дай бузково-блакитним або обери інший символ.
4. Опитуй `query_tasks` (через ~1 хв), завантаж `urlWithoutWatermark` — посилання живе 24 години.

## Як нарізати

У тимчасовій папці: `npm i sharp`, скопіюй туди обидва скрипти (`scripts/card-art/*.mjs` → `tools/`; ESM шукає
sharp біля скрипта, а не в поточній папці), створи `out/` (сам скрипт її не робить), потім

```bash
NO_GREEN=1 COLS=3 ROWS=3 node tools/cut-sheet.mjs sheet.png out <id1> … <id9>
node tools/contact-sheet.mjs out <id1> … <id9>    # out/contact.jpg
```

- Імена — `<module>-<sub>` (як `math-add`), у порядку клітинок зліва направо, згори вниз.
- `NO_GREEN=1` — коли в предметах немає зеленого (наша гама): вирізає будь-який зелений відтінок, і сяйво
  лампочки стає м'яким білим. Без нього скрипт обережний (м'ятні предмети, листочки на піці лишаються), але
  сяйво на зеленому може лишити пляму.
- Скрипт відкидає 1,5 % краю кожної клітинки (тонкі лінії між клітинками), обрізає порожнє, лишає форму
  предмета (широке — широким) і зменшує до 640 px. Перший прогін, що різав до квадрата, губив половину знаків.
- Перевір `out/contact.jpg` через `scripts/img-preview.sh` (великі картинки напряму не відкривати).

## Планети хабу

- Той самий стиль: глянцева куля з одним нахиленим кільцем світлішого тону й великим білим чи золотим символом
  предмета. Зелень тут потрібна (Екологія, Природа), тож тло **пурпурне `#FF00FF`** (у запиті: «NO pink and NO
  magenta on the objects»), нарізка з `KEY=magenta` замість `NO_GREEN=1`.
- Планету можна дати й клітинкою аркуша карток на зеленому тлі, якщо в ній нема зеленого (Спостереження й Музика,
  2026-12-11).
- Готовий аркуш — `reference/approved-sheet-planets.jpg`; файли → `game/public/scenes/<тема>/planets/<galaxyId>.webp`,
  шлях → поле `images` у файлі планети `game/src/core/app/hub/planets/<galaxyId>.json` (`{ "galaxy": "scenes/galaxy/planets/<galaxyId>.webp" }`).

## Куди класти

- Файли → `game/public/cards/<module>-<sub>.webp` (~30–100 КБ кожен).
- id гри (`math:add`) → набір `ART` у `game/src/components/hub/cardArt.ts`. Гра без картинки показує свою
  іконку.
- `npx tsc -b` у `game/`.

## Значки замість емодзі

- Ті самі аркуші дають і значки інтерфейсу: `game/public/icons/<id>.webp` (до 256 px). 2026-12-11 — `ufo`
  (вхід у «Мій світ», екрани входу), `key` (ключі знань), `star` (артефакт теми «Галактика»), `resident`
  (лічильник мешканців у хабі).
- Ключ `icons/key.webp` — не з аркуша: простий золотий ключ (кільце з дірою, стрижень, два зубці), намальований
  вручну в `scripts/card-art/key.svg` (власник забракував «замковий» ключ з аркуша, 2026-12-11). Змінити →
  правиш SVG, потім `rsvg-convert -w 256 -h 256 key.svg -o key.png && cwebp -q 92 key.png -o game/public/icons/key.webp`.
- Показує їх `game/src/components/art/ArtIcon.tsx`: `<ArtIcon id="key" />` (розмір = 1em тексту) і
  `<ArtifactIcon artifact={theme.artifact} />` — картинка, якщо в темі є `artifact.icon`, інакше емодзі. Новий
  значок = файл + id у `ArtIconId` (`core/theme/theme.types.ts`) + рядок у `FILES`.
- Емодзі всередині перекладених рядків (`t(…, { artifact })`, листи) лишаються емодзі — картинку в текст не вставиш.
- Аркуш не обов'язково 3×3: `COLS=3 ROWS=2` з `aspect_ratio: 3:2` — шість клітинок.
- **Перевір колір тла до нарізки.** Аркуш 5 (3:2, 2026-12-11) модель намалювала на **чорному**, хоч просили
  зелене: `cut-sheet.mjs` прибрав чорне, але сяйво (промінь тарілки, сяйво зірки) лишилося з чорною плямою.
  Таку клітинку вирізай `scripts/card-art/unmix-black.mjs <аркуш> <вихід> <cols> <rows> <col> <row> <px>`:
  сяйво стає напівпрозорим. Шматок сусідньої клітинки біля краю обрізай окремо. Тарілка `icons/ufo.webp` — без променя, з домальованим днищем і нахилом 12°: `scripts/card-art/ufo-bottom.mjs <клітинка 1024 px з unmix-black> <вихід>`. Предмет із проміжками (Візерунки
  2×2) так не обрізати.
- Зірка `icons/star.webp` — без власного сяйва (`scripts/card-art/star-body.mjs`: тіло за кольором, сяйво геть);
  сяйво — CSS у `ArtIcon` (`GLOWS`, клас `.glow`), повільно пульсує лише `opacity`/`transform`.

## Будівлі «Мого світу»

- Картинки будівель, космопортів і прикрас: `game/public/world/<планета>-<id>.webp` (палац `gr`, космопорт `sp`, прикраси `d*`);
  подарунки `gift<слот-1>`, станції `k*` (емблема намальована на картинці); список — `DRAWN` у
  `game/src/components/world/art/thingPictures.ts`; `ThingArt` з `id` і `GiftArt` зі `slot` показують картинку, без неї — SVG.
- Аркуш 6×6 (9×9 замалий: будівля ~250 px), 4K, тло пурпурне `#FF00FF` (на Землі зелень; Венера без рожевого —
  перлове, персикове, золото). Зразок стилю — `reference/buildings-style-ref.png` (макет власника), кожна планета
  у своїй гамі (`planetStyles.ts`), палац останнім у групі планети, порожні клітинки в кінці.
- Модель кладе рядки не точно по сітці (будівлі вилазять у сусідній рядок), тож ріж **за проміжками**, а не за
  сіткою: `node tools/cut-boxes.mjs аркуш.png out <імена в порядку читання>` (поруч `bands.mjs`; кількість знайдених
  предметів має збігтися з кількістю імен).
- Аркуш 1 (Нептун, Уран, Сатурн, Юпітер) затверджено 2026-12-11 — `reference/approved-sheet-buildings-1.jpg`; аркуш 2
  (Марс, Земля, Венера, Меркурій; зразки — макет + аркуш 1) — `reference/approved-sheet-buildings-2.jpg`. Модель
  може пропустити клітинку й намалювати палац удвічі ширшим — `cut-boxes` це витримує, якщо число предметів збіглося.
- 8×8 (2026-12-11, прикраси + подарунки + станції): клітинка ~360 px, досить для простих речей. Але модель
  **пропускає предмети** й розкладає решту щільніше (64 → 59, сім рядів). Тому після аркуша дивись превʼю,
  звір вміст рядів із планом і передай `cut-boxes` лише наявні імена; пропущене — окремим малим аркушем.
- Великі планети «Мого світу» (2026-12-11): аркуш 3×3 (8 + порожня), зразок — синя планета власника, лише планета
  без будиночків і хмар (їх домальовують самі), кожна як справжня. Нарізка `MAX=1400 FORMAT=png cut-boxes.mjs`,
  потім `despill.mjs` (світний обідок Землі лишав пурпурну облямівку). PNG → `pulsar-team/design/assets/planets/`,
  WebP 1024 → `game/public/world/planets/` (у код ще не підключені). Аркуш — `reference/approved-sheet-world-planets.jpg`.
- Розгортки поверхні для 3D-кулі (2026-12-11): аркуш 2×4 на квадраті 4K, тонкі чорні лінії між картами, зразки — макет
  власника + аркуш планет; плоско, без світла й кілець, краї сходяться. Нарізка й зведення шва —
  `scripts/card-art/textures.mjs аркуш.png out <8 імен>` → `game/public/world/planets/<id>-map.webp` (2048×1024).
