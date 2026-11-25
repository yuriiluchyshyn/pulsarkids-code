// «Видатні Постаті Світу» — вміст паку (game-task-pack v1), складений із даних про постаті нижче.
//
//   node docs/games/implemented/історія/build/world_figures.mjs
//
// Пише `../pack/pack_world_figures.md`: паспорт і завдання T0001–T0005 з оригіналу пака
// (`docs/archive/2026-11-25/[PK] GAME_history_world_figures_v1.md`) і далі — завдання, зібрані з `PEOPLE` за `STEPS`.
// Потім: `node game/scripts/pack.mjs import <файл> --partial --subject history --game pack_world_figures`.
// Тексти постатей написані вручну (uk, en, pl); підказки — без «не/ні/not/nie».
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { MORE_PEOPLE, MORE_PORTRAITS, MORE_STEPS } from './world_figures_more.mjs';
import { STAGE2_PEOPLE, STAGE2_PORTRAITS, STAGE2_STEPS } from './world_figures_stage2.mjs';
import { STAGE3_PEOPLE, STAGE3_STEPS } from './world_figures_stage3.mjs';
import { STAGE4_PEOPLE, STAGE4_STEPS } from './world_figures_stage4.mjs';
import { canonize } from './originals.mjs';
import { FAMOUS, depthOf, extrasOf, layExtras } from './depth.mjs';
import { RETIRED, kept } from './retired.mjs';

const HERE = new URL('.', import.meta.url);
const ORIGINAL = new URL('../../../../archive/2026-11-25/[PK] GAME_history_world_figures_v1.md', HERE);
const OUT = new URL('../pack/pack_world_figures.md', HERE);

/** Портрети, що вже є в `game/public/people/` (ліцензії — `CREDITS.md` там). */
const PORTRAITS = new Set([...MORE_PORTRAITS, ...STAGE2_PORTRAITS, 'davinci', 'einstein', 'newton', 'mozart', 'armstrong', 'columbus', 'cleopatra', 'shakespeare', 'curie', 'galileo', 'beethoven', 'vangogh', 'darwin', 'marcopolo', 'magellan', 'alexander', 'andersen', 'tesla', 'edison', 'picasso', 'michelangelo', 'archimedes']);

const t = (uk, en, pl) => ({ uk, en, pl });
const clue = (emoji, uk, en, pl) => ({ emoji, label: t(uk, en, pl) });

/** field: science | art | explore | rule; year — рік народження (до н. е. — від’ємний). */
const PEOPLE = {
  davinci: { emoji: '🎨', field: 'art', year: 1452, name: t('Леонардо да Вінчі', 'Leonardo da Vinci', 'Leonardo da Vinci'), known: t('«Мона Ліза» і креслення літальних машин', 'the Mona Lisa and drawings of flying machines', 'Mona Lisa i rysunki maszyn latających'),
    clues: [clue('🖼️', 'Портрет усміхненої жінки', 'Portrait of a smiling woman', 'Portret uśmiechniętej kobiety'), clue('🪽', 'Креслення крил для польоту', 'Sketch of wings for flying', 'Szkic skrzydeł do latania'), clue('✍️', 'Записи дзеркальним письмом', 'Notes in mirror writing', 'Notatki pismem lustrzanym')],
    h1: t('Цей італійський майстер жив у добу Відродження.', 'This Italian master lived in the Renaissance.', 'Ten włoski mistrz żył w epoce renesansu.'),
    h2: t('Він намалював «Мону Лізу» і мріяв про політ людини.', 'He painted the Mona Lisa and dreamed of human flight.', 'Namalował Monę Lisę i marzył o lataniu człowieka.') },
  einstein: { emoji: '🧠', field: 'science', year: 1879, name: t('Альберт Ейнштейн', 'Albert Einstein', 'Albert Einstein'), known: t('теорія відносності', 'the theory of relativity', 'teoria względności'),
    clues: [clue('⚡', 'Формула E = mc²', 'The formula E = mc²', 'Wzór E = mc²'), clue('🕰️', 'Годинник, що вимірює час', 'A clock that measures time', 'Zegar mierzący czas'), clue('🎻', 'Улюблена скрипка', 'A favourite violin', 'Ulubione skrzypce')],
    h1: t('Цей фізик досліджував світло, час і простір.', 'This physicist studied light, time and space.', 'Ten fizyk badał światło, czas i przestrzeń.'),
    h2: t('Він вивів знамениту формулу E = mc².', 'He came up with the famous formula E = mc².', 'Wyprowadził słynny wzór E = mc².') },
  newton: { emoji: '🍎', field: 'science', year: 1643, name: t('Ісаак Ньютон', 'Isaac Newton', 'Isaac Newton'), known: t('закон всесвітнього тяжіння', 'the law of universal gravitation', 'prawo powszechnego ciążenia'),
    clues: [clue('🍎', 'Стигле яблуко', 'Ripe apple', 'Dojrzałe jabłko'), clue('🔺', 'Скляна призма', 'Glass prism', 'Szklany pryzmat'), clue('🔭', 'Дзеркальний телескоп', 'Reflecting telescope', 'Teleskop zwierciadlany')],
    h1: t('Цей англійський учений пояснив, чому предмети падають на землю.', 'This English scientist explained why things fall to the ground.', 'Ten angielski uczony wyjaśnił, dlaczego przedmioty spadają na ziemię.'),
    h2: t('Призмою він розклав світло на кольори веселки.', 'With a prism he split light into the colours of the rainbow.', 'Pryzmatem rozszczepił światło na barwy tęczy.') },
  mozart: { emoji: '🎼', field: 'art', year: 1756, name: t('Вольфганг Амадей Моцарт', 'Wolfgang Amadeus Mozart', 'Wolfgang Amadeusz Mozart'), known: t('симфонії та опери', 'symphonies and operas', 'symfonie i opery'),
    clues: [clue('🎹', 'Клавесин', 'A harpsichord', 'Klawesyn'), clue('📜', 'Ноти опери «Чарівна флейта»', 'Score of the opera The Magic Flute', 'Nuty opery „Czarodziejski flet”'), clue('🎩', 'Перука з косичкою', 'A wig with a ponytail', 'Peruka z warkoczykiem')],
    h1: t('Цей австрійський композитор складав музику вже в п’ять років.', 'This Austrian composer was writing music at the age of five.', 'Ten austriacki kompozytor pisał muzykę już w wieku pięciu lat.'),
    h2: t('Він написав оперу «Чарівна флейта».', 'He wrote the opera The Magic Flute.', 'Napisał operę „Czarodziejski flet”.') },
  armstrong: { emoji: '🚀', field: 'explore', year: 1930, name: t('Ніл Армстронг', 'Neil Armstrong', 'Neil Armstrong'), known: t('перші кроки на Місяці', 'the first steps on the Moon', 'pierwsze kroki na Księżycu'),
    clues: [clue('🧑‍🚀', 'Білий скафандр', 'A white spacesuit', 'Biały skafander'), clue('🌕', 'Слід черевика на місячному пилу', 'A boot print in Moon dust', 'Ślad buta w księżycowym pyle'), clue('🚀', 'Ракета «Сатурн-5»', 'The Saturn V rocket', 'Rakieta Saturn V')],
    h1: t('Цей американський астронавт полетів у космос на кораблі «Аполлон-11».', 'This American astronaut flew into space on Apollo 11.', 'Ten amerykański astronauta poleciał w kosmos statkiem Apollo 11.'),
    h2: t('У 1969 році він першим ступив на Місяць.', 'In 1969 he was the first to step onto the Moon.', 'W 1969 roku jako pierwszy stanął na Księżycu.') },
  columbus: { emoji: '⛵', field: 'explore', year: 1451, name: t('Христофор Колумб', 'Christopher Columbus', 'Krzysztof Kolumb'), known: t('плавання через Атлантику до Америки', 'sailing across the Atlantic to America', 'rejs przez Atlantyk do Ameryki'),
    clues: [clue('⛵', 'Каравела «Санта-Марія»', 'The caravel Santa María', 'Karawela Santa María'), clue('🧭', 'Морський компас', 'A ship’s compass', 'Kompas okrętowy'), clue('🗺️', 'Карта океану на захід від Європи', 'A map of the ocean west of Europe', 'Mapa oceanu na zachód od Europy')],
    h1: t('Цей мореплавець вирушив у плавання з Іспанії в 1492 році.', 'This sailor set off from Spain in 1492.', 'Ten żeglarz wyruszył z Hiszpanii w 1492 roku.'),
    h2: t('Він переплив Атлантичний океан і доплив до Америки.', 'He crossed the Atlantic Ocean and reached America.', 'Przepłynął Ocean Atlantycki i dotarł do Ameryki.') },
  caesar: { emoji: '🏛️', field: 'rule', year: -100, name: t('Юлій Цезар', 'Julius Caesar', 'Juliusz Cezar'), known: t('правитель Стародавнього Риму', 'a ruler of Ancient Rome', 'władca starożytnego Rzymu'),
    clues: [clue('🌿', 'Лавровий вінок', 'A laurel wreath', 'Wieniec laurowy'), clue('📅', 'Календар із 365 днів', 'A calendar of 365 days', 'Kalendarz z 365 dniami'), clue('🏛️', 'Римський сенат', 'The Roman Senate', 'Rzymski senat')],
    h1: t('Цей правитель жив у Стародавньому Римі понад дві тисячі років тому.', 'This ruler lived in Ancient Rome more than two thousand years ago.', 'Ten władca żył w starożytnym Rzymie ponad dwa tysiące lat temu.'),
    h2: t('Його ім’ям назвали юліанський календар.', 'The Julian calendar is named after him.', 'Od jego imienia nazwano kalendarz juliański.') },
  cleopatra: { emoji: '👑', field: 'rule', year: -69, name: t('Клеопатра', 'Cleopatra', 'Kleopatra'), known: t('остання цариця Стародавнього Єгипту', 'the last queen of Ancient Egypt', 'ostatnia królowa starożytnego Egiptu'),
    clues: [clue('👑', 'Золота корона з коброю', 'A golden crown with a cobra', 'Złota korona z kobrą'), clue('📜', 'Сувої бібліотеки в Александрії', 'Scrolls of the library of Alexandria', 'Zwoje biblioteki w Aleksandrii'), clue('🛶', 'Човен на річці Ніл', 'A boat on the river Nile', 'Łódź na Nilu')],
    h1: t('Ця цариця правила Єгиптом понад дві тисячі років тому.', 'This queen ruled Egypt more than two thousand years ago.', 'Ta królowa rządziła Egiptem ponad dwa tysiące lat temu.'),
    h2: t('Вона знала багато мов і жила в Александрії.', 'She spoke many languages and lived in Alexandria.', 'Znała wiele języków i mieszkała w Aleksandrii.') },
  shakespeare: { emoji: '🎭', field: 'art', year: 1564, name: t('Вільям Шекспір', 'William Shakespeare', 'William Szekspir'), known: t('п’єси «Ромео і Джульєтта» та «Гамлет»', 'the plays Romeo and Juliet and Hamlet', 'sztuki „Romeo i Julia” i „Hamlet”'),
    clues: [clue('🪶', 'Гусяче перо', 'A quill pen', 'Gęsie pióro'), clue('🎭', 'Театральні маски', 'Theatre masks', 'Maski teatralne'), clue('🏟️', 'Театр «Глобус» у Лондоні', 'The Globe Theatre in London', 'Teatr Globe w Londynie')],
    h1: t('Цей англійський письменник писав п’єси для театру.', 'This English writer wrote plays for the theatre.', 'Ten angielski pisarz pisał sztuki dla teatru.'),
    h2: t('Він автор «Ромео і Джульєтти» та «Гамлета».', 'He wrote Romeo and Juliet and Hamlet.', 'Jest autorem „Romea i Julii” oraz „Hamleta”.') },
  curie: { emoji: '⚗️', field: 'science', year: 1867, name: t('Марія Склодовська-Кюрі', 'Marie Skłodowska-Curie', 'Maria Skłodowska-Curie'), known: t('відкриття полонію та радію', 'the discovery of polonium and radium', 'odkrycie polonu i radu'),
    clues: [clue('⚗️', 'Елементи полоній і радій', 'The elements polonium and radium', 'Pierwiastki polon i rad'), clue('🏅', 'Дві Нобелівські премії', 'Two Nobel Prizes', 'Dwie Nagrody Nobla'), clue('🩻', 'Пересувний рентгенівський апарат', 'A mobile X-ray machine', 'Przewoźny aparat rentgenowski')],
    h1: t('Ця вчена народилася у Варшаві й працювала в Парижі.', 'This scientist was born in Warsaw and worked in Paris.', 'Ta uczona urodziła się w Warszawie i pracowała w Paryżu.'),
    h2: t('Вона двічі отримала Нобелівську премію.', 'She won the Nobel Prize twice.', 'Dwukrotnie otrzymała Nagrodę Nobla.') },
  galileo: { emoji: '🔭', field: 'science', year: 1564, name: t('Галілео Галілей', 'Galileo Galilei', 'Galileusz'), known: t('спостереження неба в телескоп', 'watching the sky through a telescope', 'obserwacje nieba przez teleskop'),
    clues: [clue('🔭', 'Саморобний телескоп', 'A home-made telescope', 'Własnoręcznie zbudowany teleskop'), clue('🪐', 'Чотири супутники Юпітера', 'Four moons of Jupiter', 'Cztery księżyce Jowisza'), clue('🌙', 'Гори на Місяці', 'Mountains on the Moon', 'Góry na Księżycu')],
    h1: t('Цей італійський учений одним із перших дивився на небо в телескоп.', 'This Italian scientist was one of the first to look at the sky through a telescope.', 'Ten włoski uczony jako jeden z pierwszych patrzył na niebo przez teleskop.'),
    h2: t('Він відкрив чотири великі супутники Юпітера.', 'He discovered four large moons of Jupiter.', 'Odkrył cztery duże księżyce Jowisza.') },
  beethoven: { emoji: '🎹', field: 'art', year: 1770, name: t('Людвіг ван Бетховен', 'Ludwig van Beethoven', 'Ludwig van Beethoven'), known: t('Дев’ята симфонія та «Ода до радості»', 'the Ninth Symphony and the Ode to Joy', 'IX Symfonia i „Oda do radości”'),
    clues: [clue('🎹', 'Фортепіано', 'A piano', 'Fortepian'), clue('🎶', 'Мелодія «Оди до радості»', 'The tune of the Ode to Joy', 'Melodia „Ody do radości”'), clue('📯', 'Слуховий ріжок', 'An ear trumpet', 'Trąbka do słuchania')],
    h1: t('Цей німецький композитор творив музику навіть тоді, коли майже втратив слух.', 'This German composer kept writing music even when he had almost lost his hearing.', 'Ten niemiecki kompozytor tworzył muzykę nawet wtedy, gdy prawie stracił słuch.'),
    h2: t('Його «Ода до радості» сьогодні — гімн Європейського Союзу.', 'His Ode to Joy is today the anthem of the European Union.', 'Jego „Oda do radości” jest dziś hymnem Unii Europejskiej.') },
  vangogh: { emoji: '🌻', field: 'art', year: 1853, name: t('Вінсент ван Гог', 'Vincent van Gogh', 'Vincent van Gogh'), known: t('картини «Соняшники» та «Зоряна ніч»', 'the paintings Sunflowers and The Starry Night', 'obrazy „Słoneczniki” i „Gwiaździsta noc”'),
    clues: [clue('🌻', 'Ваза із соняшниками', 'A vase of sunflowers', 'Wazon ze słonecznikami'), clue('🌌', 'Небо з вихорами зірок', 'A sky of swirling stars', 'Niebo z wirującymi gwiazdami'), clue('🖌️', 'Пензлі з яскравими фарбами', 'Brushes with bright paints', 'Pędzle z jaskrawymi farbami')],
    h1: t('Цей нідерландський художник малював яскравими густими мазками.', 'This Dutch painter used bright, thick brushstrokes.', 'Ten holenderski malarz malował jaskrawymi, grubymi pociągnięciami pędzla.'),
    h2: t('Він намалював «Соняшники» і «Зоряну ніч».', 'He painted Sunflowers and The Starry Night.', 'Namalował „Słoneczniki” i „Gwiaździstą noc”.') },
  darwin: { emoji: '🐢', field: 'science', year: 1809, name: t('Чарлз Дарвін', 'Charles Darwin', 'Karol Darwin'), known: t('дослідження того, як змінюються живі істоти', 'the study of how living things change over time', 'badania nad tym, jak zmieniają się żywe istoty'),
    clues: [clue('🚢', 'Корабель «Бігль»', 'The ship Beagle', 'Statek Beagle'), clue('🐢', 'Велетенська черепаха з Галапагоських островів', 'A giant tortoise from the Galápagos', 'Żółw olbrzymi z Galapagos'), clue('🐦', 'Зяблики з різними дзьобами', 'Finches with different beaks', 'Zięby o różnych dziobach')],
    h1: t('Цей англійський природознавець проплив навколо світу на кораблі «Бігль».', 'This English naturalist sailed around the world on the Beagle.', 'Ten angielski przyrodnik opłynął świat na statku Beagle.'),
    h2: t('Він вивчав черепах і птахів Галапагоських островів.', 'He studied the tortoises and birds of the Galápagos Islands.', 'Badał żółwie i ptaki z Wysp Galapagos.') },
  marcopolo: { emoji: '🐫', field: 'explore', year: 1254, name: t('Марко Поло', 'Marco Polo', 'Marco Polo'), known: t('подорож Шовковим шляхом до Китаю', 'a journey along the Silk Road to China', 'podróż Jedwabnym Szlakiem do Chin'),
    clues: [clue('🐫', 'Караван верблюдів', 'A camel caravan', 'Karawana wielbłądów'), clue('🧵', 'Шовкова тканина', 'Silk cloth', 'Jedwabna tkanina'), clue('📖', 'Книга про його мандри', 'The book of his travels', 'Księga jego podróży')],
    h1: t('Цей купець із Венеції вирушив на схід ще юнаком.', 'This merchant from Venice set off east as a young man.', 'Ten kupiec z Wenecji wyruszył na wschód jako młodzieniec.'),
    h2: t('Він дістався до Китаю й розповів про нього в книзі.', 'He reached China and told about it in a book.', 'Dotarł do Chin i opisał je w księdze.') },
  magellan: { emoji: '🌍', field: 'explore', year: 1480, name: t('Фернан Магеллан', 'Ferdinand Magellan', 'Ferdynand Magellan'), known: t('перша подорож навколо світу', 'the first voyage around the world', 'pierwsza podróż dookoła świata'),
    clues: [clue('⛵', 'П’ять кораблів експедиції', 'Five ships of the expedition', 'Pięć statków wyprawy'), clue('🌊', 'Тихий океан, названий за спокійну воду', 'The Pacific Ocean, named for its calm water', 'Ocean Spokojny, nazwany od spokojnej wody'), clue('🧭', 'Протока на півдні Америки', 'A strait in the south of America', 'Cieśnina na południu Ameryki')],
    h1: t('Цей португальський мореплавець очолив експедицію з п’яти кораблів.', 'This Portuguese navigator led an expedition of five ships.', 'Ten portugalski żeglarz dowodził wyprawą pięciu statków.'),
    h2: t('Його експедиція першою обійшла всю Землю.', 'His expedition was the first to sail all the way around the Earth.', 'Jego wyprawa jako pierwsza opłynęła całą Ziemię.') },
  alexander: { emoji: '🗺️', field: 'rule', year: -356, name: t('Олександр Македонський', 'Alexander the Great', 'Aleksander Wielki'), known: t('величезна держава від Греції до Індії', 'a huge empire from Greece to India', 'ogromne państwo od Grecji po Indie'),
    clues: [clue('🐎', 'Кінь Буцефал', 'The horse Bucephalus', 'Koń Bucefał'), clue('🏛️', 'Місто Александрія', 'The city of Alexandria', 'Miasto Aleksandria'), clue('📚', 'Учитель Аристотель', 'His teacher Aristotle', 'Nauczyciel Arystoteles')],
    h1: t('Цей правитель із Македонії жив понад дві тисячі років тому.', 'This ruler from Macedonia lived more than two thousand years ago.', 'Ten władca z Macedonii żył ponad dwa tysiące lat temu.'),
    h2: t('Він заснував місто Александрію в Єгипті.', 'He founded the city of Alexandria in Egypt.', 'Założył miasto Aleksandrię w Egipcie.') },
  socrates: { emoji: '🤔', field: 'rule', year: -470, name: t('Сократ', 'Socrates', 'Sokrates'), known: t('мудрі запитання і філософія', 'wise questions and philosophy', 'mądre pytania i filozofia'),
    clues: [clue('❓', 'Багато запитань', 'Many questions', 'Wiele pytań'), clue('🏛️', 'Площа в Афінах', 'A square in Athens', 'Plac w Atenach'), clue('🧑‍🎓', 'Учень Платон', 'His pupil Plato', 'Uczeń Platon')],
    h1: t('Цей мислитель жив у Стародавніх Афінах.', 'This thinker lived in Ancient Athens.', 'Ten myśliciel żył w starożytnych Atenach.'),
    h2: t('Він навчав людей міркувати, ставлячи їм запитання.', 'He taught people to think by asking them questions.', 'Uczył ludzi myśleć, zadając im pytania.') },
  andersen: { emoji: '🧜‍♀️', field: 'art', year: 1805, name: t('Ганс Крістіан Андерсен', 'Hans Christian Andersen', 'Hans Christian Andersen'), known: t('казки «Русалонька» та «Снігова королева»', 'the fairy tales The Little Mermaid and The Snow Queen', 'baśnie „Mała syrenka” i „Królowa Śniegu”'),
    clues: [clue('🧜‍♀️', 'Маленька русалка', 'A little mermaid', 'Mała syrenka'), clue('❄️', 'Снігова королева', 'The Snow Queen', 'Królowa Śniegu'), clue('🦢', 'Каченя, що стало лебедем', 'A duckling that became a swan', 'Kaczątko, które stało się łabędziem')],
    h1: t('Цей казкар жив у Данії.', 'This storyteller lived in Denmark.', 'Ten baśniopisarz żył w Danii.'),
    h2: t('Він написав «Русалоньку» і «Снігову королеву».', 'He wrote The Little Mermaid and The Snow Queen.', 'Napisał „Małą syrenkę” i „Królową Śniegu”.') },
  lindgren: { emoji: '📚', field: 'art', year: 1907, name: t('Астрід Ліндгрен', 'Astrid Lindgren', 'Astrid Lindgren'), known: t('книжки про Пеппі Довгапанчоху і Карлсона', 'the books about Pippi Longstocking and Karlsson', 'książki o Pippi Pończoszance i Karlssonie'),
    clues: [clue('🧦', 'Довгі різнокольорові панчохи', 'Long odd-coloured stockings', 'Długie kolorowe pończochy'), clue('🐴', 'Білий кінь у цятки', 'A white horse with spots', 'Biały koń w cętki'), clue('🚁', 'Пропелер на спині', 'A propeller on the back', 'Śmigło na plecach')],
    h1: t('Ця шведська письменниця писала веселі книжки для дітей.', 'This Swedish writer wrote funny books for children.', 'Ta szwedzka pisarka pisała wesołe książki dla dzieci.'),
    h2: t('Вона вигадала Пеппі Довгапанчоху і Карлсона, що живе на даху.', 'She created Pippi Longstocking and Karlsson-on-the-Roof.', 'Wymyśliła Pippi Pończoszankę i Karlssona z Dachu.') },
  tesla: { emoji: '⚡', field: 'science', year: 1856, name: t('Нікола Тесла', 'Nikola Tesla', 'Nikola Tesla'), known: t('змінний струм та електродвигуни', 'alternating current and electric motors', 'prąd przemienny i silniki elektryczne'),
    clues: [clue('⚡', 'Іскри котушки Тесли', 'Sparks from a Tesla coil', 'Iskry cewki Tesli'), clue('💡', 'Лампа, що світить без проводів', 'A lamp lit without wires', 'Lampa świecąca bez przewodów'), clue('🔌', 'Змінний струм у розетці', 'Alternating current in a socket', 'Prąd przemienny w gniazdku')],
    h1: t('Цей винахідник народився на землях сучасної Хорватії.', 'This inventor was born in what is now Croatia.', 'Ten wynalazca urodził się na terenie dzisiejszej Chorwacji.'),
    h2: t('Завдяки йому в будинках є змінний струм.', 'Thanks to him, homes have alternating current.', 'Dzięki niemu w domach płynie prąd przemienny.') },
  edison: { emoji: '💡', field: 'science', year: 1847, name: t('Томас Едісон', 'Thomas Edison', 'Thomas Edison'), known: t('електрична лампочка й фонограф', 'the light bulb and the phonograph', 'żarówka i fonograf'),
    clues: [clue('💡', 'Лампочка, що довго світить', 'A long-lasting light bulb', 'Długo świecąca żarówka'), clue('📀', 'Фонограф, що записує звук', 'A phonograph that records sound', 'Fonograf nagrywający dźwięk'), clue('🔧', 'Майстерня в Менло-Парку', 'A workshop in Menlo Park', 'Pracownia w Menlo Park')],
    h1: t('Цей американський винахідник мав понад тисячу патентів.', 'This American inventor held more than a thousand patents.', 'Ten amerykański wynalazca miał ponad tysiąc patentów.'),
    h2: t('Він створив лампочку, яка світила багато годин.', 'He made a light bulb that shone for many hours.', 'Stworzył żarówkę, która świeciła przez wiele godzin.') },
  pasteur: { emoji: '🧫', field: 'science', year: 1822, name: t('Луї Пастер', 'Louis Pasteur', 'Ludwik Pasteur'), known: t('щеплення і пастеризація молока', 'vaccines and pasteurising milk', 'szczepionki i pasteryzacja mleka'),
    clues: [clue('🔬', 'Мікроскоп', 'A microscope', 'Mikroskop'), clue('🥛', 'Нагріте молоко, що довше зберігається', 'Heated milk that keeps longer', 'Podgrzane mleko, które dłużej się przechowuje'), clue('💉', 'Щеплення від сказу', 'A rabies vaccine', 'Szczepionka przeciw wściekliźnie')],
    h1: t('Цей французький учений вивчав крихітні мікроби.', 'This French scientist studied tiny microbes.', 'Ten francuski uczony badał maleńkie drobnoustroje.'),
    h2: t('Його ім’ям назвали спосіб зберігати молоко свіжим.', 'A way of keeping milk fresh is named after him.', 'Od jego nazwiska nazwano sposób przechowywania świeżego mleka.') },
  picasso: { emoji: '🔷', field: 'art', year: 1881, name: t('Пабло Пікассо', 'Pablo Picasso', 'Pablo Picasso'), known: t('картини з кубиків і геометричних фігур', 'paintings made of cubes and shapes', 'obrazy z kostek i figur geometrycznych'),
    clues: [clue('🔷', 'Обличчя з геометричних фігур', 'A face made of shapes', 'Twarz z figur geometrycznych'), clue('🕊️', 'Голуб миру', 'The dove of peace', 'Gołąb pokoju'), clue('🎨', 'Палітра блакитних фарб', 'A palette of blue paints', 'Paleta niebieskich farb')],
    h1: t('Цей іспанський художник малював предмети ніби з кількох боків одразу.', 'This Spanish painter showed things as if seen from several sides at once.', 'Ten hiszpański malarz przedstawiał rzeczy jakby z kilku stron naraz.'),
    h2: t('Він намалював знаменитого «Голуба миру».', 'He drew the famous Dove of Peace.', 'Narysował słynnego „Gołębia pokoju”.') },
  bach: { emoji: '🎶', field: 'art', year: 1685, name: t('Йоганн Себастьян Бах', 'Johann Sebastian Bach', 'Jan Sebastian Bach'), known: t('музика для органа', 'music for the organ', 'muzyka organowa'),
    clues: [clue('🎹', 'Великий церковний орган', 'A big church organ', 'Duże organy kościelne'), clue('🎼', 'Ноти «Бранденбурзьких концертів»', 'Score of the Brandenburg Concertos', 'Nuty „Koncertów brandenburskich”'), clue('🏙️', 'Місто Лейпциг', 'The city of Leipzig', 'Miasto Lipsk')],
    h1: t('Цей німецький композитор грав на органі в церкві.', 'This German composer played the organ in church.', 'Ten niemiecki kompozytor grał na organach w kościele.'),
    h2: t('Він написав «Бранденбурзькі концерти».', 'He wrote the Brandenburg Concertos.', 'Napisał „Koncerty brandenburskie”.') },
  michelangelo: { emoji: '🗿', field: 'art', year: 1475, name: t('Мікеланджело Буонарроті', 'Michelangelo Buonarroti', 'Michał Anioł'), known: t('статуя Давида і розпис Сікстинської капели', 'the statue of David and the Sistine Chapel ceiling', 'posąg Dawida i fresk w Kaplicy Sykstyńskiej'),
    clues: [clue('🗿', 'Мармурова статуя Давида', 'The marble statue of David', 'Marmurowy posąg Dawida'), clue('🖌️', 'Розписана стеля капели', 'A painted chapel ceiling', 'Malowany sufit kaplicy'), clue('🔨', 'Різець скульптора', 'A sculptor’s chisel', 'Dłuto rzeźbiarza')],
    h1: t('Цей італійський скульптор і художник жив у добу Відродження.', 'This Italian sculptor and painter lived in the Renaissance.', 'Ten włoski rzeźbiarz i malarz żył w epoce renesansu.'),
    h2: t('Він вирізьбив із мармуру статую Давида.', 'He carved the statue of David from marble.', 'Wyrzeźbił z marmuru posąg Dawida.') },
  aristotle: { emoji: '📜', field: 'rule', year: -384, name: t('Аристотель', 'Aristotle', 'Arystoteles'), known: t('книги про природу, логіку й науки', 'books about nature, logic and science', 'księgi o przyrodzie, logice i nauce'),
    clues: [clue('📜', 'Сувої з нотатками про тварин', 'Scrolls of notes about animals', 'Zwoje z notatkami o zwierzętach'), clue('🧑‍🏫', 'Школа Лікей в Афінах', 'The Lyceum school in Athens', 'Szkoła Likejon w Atenach'), clue('👑', 'Учень Олександр', 'His pupil Alexander', 'Uczeń Aleksander')],
    h1: t('Цей грецький мислитель був учнем Платона.', 'This Greek thinker was a pupil of Plato.', 'Ten grecki myśliciel był uczniem Platona.'),
    h2: t('Він навчав юного Олександра Македонського.', 'He taught the young Alexander the Great.', 'Uczył młodego Aleksandra Wielkiego.') },
  archimedes: { emoji: '🛁', field: 'science', year: -287, name: t('Архімед', 'Archimedes', 'Archimedes'), known: t('закон про те, як вода виштовхує предмети', 'the law of how water pushes things up', 'prawo o tym, jak woda wypycha przedmioty'),
    clues: [clue('🛁', 'Ванна, з якої вилилась вода', 'A bath that overflowed', 'Wanna, z której wylała się woda'), clue('🔩', 'Гвинт, що піднімає воду', 'A screw that lifts water', 'Śruba podnosząca wodę'), clue('⚖️', 'Важіль', 'A lever', 'Dźwignia')],
    h1: t('Цей учений жив на острові Сицилія понад дві тисячі років тому.', 'This scientist lived on the island of Sicily more than two thousand years ago.', 'Ten uczony żył na Sycylii ponad dwa tysiące lat temu.'),
    h2: t('Він вигукнув «Еврика!», коли зрозумів, як вода виштовхує тіла.', 'He shouted “Eureka!” when he understood how water pushes things up.', 'Zawołał „Eureka!”, gdy zrozumiał, jak woda wypycha ciała.') },
};

for (const id of Object.keys(STAGE3_PEOPLE)) if (PEOPLE[id] || MORE_PEOPLE[id] || STAGE2_PEOPLE[id]) throw new Error(`stage 3 repeats ${id}`);
for (const id of Object.keys(STAGE4_PEOPLE)) if (PEOPLE[id] || MORE_PEOPLE[id] || STAGE2_PEOPLE[id] || STAGE3_PEOPLE[id]) throw new Error(`stage 4 repeats ${id}`);
Object.assign(PEOPLE, MORE_PEOPLE, STAGE2_PEOPLE, STAGE3_PEOPLE, STAGE4_PEOPLE);
// Two people never share what the match slot says.
const seenKnown = new Map();
for (const [id, p] of Object.entries(PEOPLE)) {
  if (seenKnown.has(p.known.uk)) throw new Error(`${id} and ${seenKnown.get(p.known.uk)} share «${p.known.uk}»`);
  seenKnown.set(p.known.uk, id);
}

/** Хто стає новим на якому навчальному кроці (крок 1 — десятка з паспорта, кроки 2–10 — по двоє, далі по одному). */
const STEPS = {
  1: ['davinci', 'einstein', 'newton', 'mozart', 'armstrong', 'columbus', 'caesar', 'cleopatra', 'shakespeare', 'curie'],
  2: ['galileo', 'beethoven'],
  3: ['vangogh', 'darwin'],
  4: ['marcopolo', 'magellan'],
  5: ['alexander', 'socrates'],
  6: ['andersen', 'lindgren'],
  7: ['tesla', 'edison'],
  8: ['pasteur', 'picasso'],
  9: ['bach', 'michelangelo'],
  10: ['aristotle', 'archimedes'],
  ...Object.fromEntries(kept([...MORE_STEPS, ...STAGE2_STEPS, ...STAGE3_STEPS, ...STAGE4_STEPS], RETIRED.world_figures).map((id, i) => [11 + i, [id]])),
};
const LAST_STEP = Math.max(...Object.keys(STEPS).map(Number));
/** Назви кроків (секції `## Рівень N — …`). */
const STEP_TITLES = {
  2: 'Небо й музика', 3: 'Фарби й природа', 4: 'Шляхи через світ', 5: 'Мудрість давнини', 6: 'Казки для дітей',
  7: 'Світло й електрика', 8: 'Мікроби й фігури', 9: 'Орган і мармур', 10: 'Мислителі й винахідники давнини',
};

const BINS = [
  { id: 'science', emoji: '🔬', label: t('Учені й винахідники', 'Scientists and inventors', 'Uczeni i wynalazcy') },
  { id: 'art', emoji: '🎨', label: t('Митці, музиканти й письменники', 'Artists, musicians and writers', 'Artyści, muzycy i pisarze') },
  { id: 'explore', emoji: '🧭', label: t('Мандрівники й дослідники', 'Explorers and travellers', 'Podróżnicy i odkrywcy') },
  { id: 'rule', emoji: '🏛️', label: t('Правителі й мислителі', 'Rulers and thinkers', 'Władcy i myśliciele') },
];
const CATEGORY = { science: 'science_discoveries', art: 'art_music_lit', explore: 'explorers_space', rule: 'rulers_thinkers' };

// ---------------------------------------------------------------- спільні слова завдань

const MYSTERY_ASK = {
  lab: t('Відкрий валізу дослідника: кому належать ці три предмети?', 'Open the explorer’s case: who do these three items belong to?', 'Otwórz walizkę badacza: do kogo należą te trzy przedmioty?'),
  suitcase: t('Відкрий валізу мандрівника: кому належать ці три речі?', 'Open the traveller’s case: whose are these three things?', 'Otwórz walizkę podróżnika: do kogo należą te trzy rzeczy?'),
};
const fill = (tpl, map) => Object.fromEntries(Object.entries(tpl).map(([l, s]) => [l, s.replace(/\{(\w+)\}/g, (_, k) => map[k][l])]));
const NARROW = t('Залишилося чотири картки — серед них {name}.', 'Four cards are left — {name} is among them.', 'Zostały cztery karty — jest wśród nich {name}.');
const MATCH_ASK = t('З’єднай кожну видатну постать із тим, чим вона прославилася', 'Match each great figure with what they are famous for', 'Połącz każdą wybitną postać z tym, z czego zasłynęła');
const MATCH_H1 = t('Згадай, чим займалася кожна постать: наукою, мистецтвом, подорожами чи правлінням.', 'Think what each person did: science, art, travel or ruling.', 'Pomyśl, czym zajmowała się każda postać: nauką, sztuką, podróżami czy rządzeniem.');
const MATCH_H3 = t('Перша пара світиться: {name} — {known}.', 'The first pair is glowing: {name} — {known}.', 'Pierwsza para świeci: {name} — {known}.');
const CHRONO_ASK = t('Розстав цих видатних людей на часовій лінії: від найдавнішого до найближчого до нас', 'Place these great people on the timeline from earliest to closest to our time', 'Ułóż te wybitne postaci na osi czasu: od najdawniejszej do najbliższej naszym czasom');
const CHRONO_ENDS = { uk: ['Найдавніше', 'Найновіше'], en: ['Earliest', 'Latest'], pl: ['Najdawniej', 'Najnowsze'] };
const CHRONO_H1 = t('Подумай, хто з них жив найдавніше, а хто — найближче до нас.', 'Think who lived longest ago and who lived closest to our time.', 'Pomyśl, kto z nich żył najdawniej, a kto najbliżej naszych czasów.');
const CHRONO_H2 = t('Роки народження: {years}.', 'Years of birth: {years}.', 'Lata urodzenia: {years}.');
const CHRONO_H3 = t('Перша картка на осі — {name}.', 'The first card on the timeline is {name}.', 'Pierwsza karta na osi to {name}.');
const SORT_ASK = t('У яку скриньку покласти картку «{name}»?', 'Which box does the card “{name}” go in?', 'Do którego pudełka włożyć kartę „{name}”?');
const SORT_H3 = t('Ця постать — у скриньці «{bin}».', 'This person goes in the box “{bin}”.', 'Ta postać trafia do pudełka „{bin}”.');
const yearOf = (y) => (y < 0 ? t(`${-y} р. до н. е.`, `${-y} BC`, `${-y} p.n.e.`) : t(`${y}`, `${y}`, `${y}`));
/** Рік народження, «бл.» — коли відомий лише приблизно. */
const year = (id) => {
  const y = yearOf(PEOPLE[id].year);
  return PEOPLE[id].approx ? t(`бл. ${y.uk}`, `c. ${y.en}`, `ok. ${y.pl}`) : y;
};
const WHO_ASK = t('Про кого це: {known}?', 'Who is this about: {known}?', 'O kim to jest: {known}?');

// ---------------------------------------------------------------- завдання

/** Сталий псевдовипадковий порядок: той самий пак щоразу. */
let seed = 20261125;
const random = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
const shuffle = (list) => {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
};
const knownBy = (step) => Object.entries(STEPS).filter(([s]) => Number(s) <= step).flatMap(([, ids]) => ids);
const card = (id) => ({ id, ...(PORTRAITS.has(id) ? { img: `people/${id}` } : {}), emoji: PEOPLE[id].emoji, label: PEOPLE[id].name });

function mystery(id, step) {
  const p = PEOPLE[id];
  // Пастки — постаті цього й попередніх кроків, найближчі кроки першими.
  const others = shuffle(knownBy(step).filter((x) => x !== id)).sort((a, b) => stepOf(b) - stepOf(a)).slice(0, 8);
  const theme = p.field === 'science' ? 'lab' : 'suitcase';
  return {
    key: `world_fig:mystery_${id}`, level: step, category: CATEGORY[p.field], mechanic: 'UI_MYSTERY_CASE', caseTheme: theme, prompt: MYSTERY_ASK[theme],
    clues: p.clues.map((c, i) => ({ id: `clue_${i + 1}`, ...c })),
    options: shuffle([id, ...others]).map(card), correctId: id,
    hints: [
      { n: 1, kind: 'clue', board: 'pulse:clue_1', text: p.h1 },
      { n: 2, kind: 'strategy', board: 'pulse:clue_2,clue_3', text: p.h2 },
      { n: 3, kind: 'almost', board: 'narrow:4', text: fill(NARROW, { name: p.name }) },
    ],
  };
}

function match(ids, step) {
  const [lead] = ids;
  return {
    key: `world_fig:match_${[...ids].sort().join('_')}`, level: step, category: CATEGORY[PEOPLE[lead].field], mechanic: 'UI_DRAG_MATCH', prompt: MATCH_ASK,
    items: ids.map((id) => ({ id, emoji: PEOPLE[id].emoji, label: PEOPLE[id].name })),
    slots: shuffle(ids).map((id) => ({ id: `slot_${id}`, emoji: PEOPLE[id].clues[0].emoji, label: PEOPLE[id].known })),
    pairs: Object.fromEntries(ids.map((id) => [id, `slot_${id}`])),
    hints: [
      { n: 1, kind: 'clue', board: null, text: MATCH_H1 },
      { n: 2, kind: 'strategy', board: null, text: PEOPLE[lead].h1 },
      { n: 3, kind: 'almost', board: `pulse:${lead},slot_${lead}`, text: fill(MATCH_H3, { name: PEOPLE[lead].name, known: PEOPLE[lead].known }) },
    ],
  };
}

function chrono(ids, step) {
  const cards = [...ids].sort((a, b) => PEOPLE[a].year - PEOPLE[b].year);
  let initial = shuffle(cards);
  if (initial.every((c, i) => c === cards[i])) initial = [...cards].reverse();
  const years = Object.fromEntries(['uk', 'en', 'pl'].map((l) => [l, initial.map((id) => `${PEOPLE[id].name[l]} — ${year(id)[l]}`).join(', ')]));
  return {
    key: `world_fig:chrono_${cards.join('_')}`, level: step, category: 'rulers_thinkers', mechanic: 'UI_CHRONO_SEQUENCE', prompt: CHRONO_ASK, timelineTheme: 'history_portal', ends: CHRONO_ENDS,
    cards: cards.map((id) => ({ id, emoji: PEOPLE[id].emoji, label: PEOPLE[id].name })), initial,
    hints: [
      { n: 1, kind: 'clue', board: null, text: CHRONO_H1 },
      { n: 2, kind: 'strategy', board: null, text: fill(CHRONO_H2, { years }) },
      { n: 3, kind: 'almost', board: `pulse:slot_1,${cards[0]}`, text: fill(CHRONO_H3, { name: PEOPLE[cards[0]].name }) },
    ],
  };
}

function sorter(id, step) {
  const p = PEOPLE[id];
  const bin = BINS.find((b) => b.id === p.field);
  return {
    key: `world_fig:sort_${id}`, level: step, category: CATEGORY[p.field], mechanic: 'UI_SORTER_BINS', prompt: fill(SORT_ASK, { name: p.name }),
    item: { id, emoji: p.emoji, label: p.name }, bins: BINS, correctBinId: p.field,
    hints: [
      { n: 1, kind: 'clue', board: null, text: p.h1 },
      { n: 2, kind: 'strategy', board: null, text: p.h2 },
      { n: 3, kind: 'almost', board: null, text: fill(SORT_H3, { bin: bin.label }) },
    ],
  };
}

/** «Про кого це: …?» — що зробила постать, і дев’ять імен (UI_GRID_CHOICE). */
function who(id, step) {
  const p = PEOPLE[id];
  const others = shuffle(knownBy(step).filter((x) => x !== id)).sort((a, b) => stepOf(b) - stepOf(a)).slice(0, 8);
  return {
    key: `world_fig:who_${id}`, level: step, category: CATEGORY[p.field], mechanic: 'UI_GRID_CHOICE', prompt: fill(WHO_ASK, { known: p.known }),
    options: shuffle([id, ...others]).map(card), correctId: id,
    hints: [
      { n: 1, kind: 'clue', board: null, text: p.h1 },
      { n: 2, kind: 'strategy', board: null, text: p.h2 },
      { n: 3, kind: 'almost', board: 'narrow:4', text: fill(NARROW, { name: p.name }) },
    ],
  };
}

const stepOf = (id) => Number(Object.entries(STEPS).find(([, ids]) => ids.includes(id))[0]);

/** Троє з кроків до `step` (серед них `withId`), народжені щонайменше за 80 років одне від одного. */
function trioAround(withId, step, used) {
  const pool = shuffle(knownBy(step).filter((x) => x !== withId));
  for (let a = 0; a < pool.length; a += 1)
    for (let b = a + 1; b < pool.length; b += 1) {
      const ids = [withId, pool[a], pool[b]];
      const ys = ids.map((id) => PEOPLE[id].year).sort((x, y) => x - y);
      const key = [...ids].sort((x, y) => PEOPLE[x].year - PEOPLE[y].year).join('_');
      if (ys[1] - ys[0] >= 80 && ys[2] - ys[1] >= 80 && !used.has(key)) {
        used.add(key);
        return ids;
      }
    }
  throw new Error(`no timeline around ${withId}`);
}

const used = new Set(['caesar_davinci_armstrong']);
const tasks = { 1: [mystery('einstein', 1), mystery('columbus', 1), match(['shakespeare', 'curie', 'cleopatra'], 1), sorter('mozart', 1), chrono(trioAround('cleopatra', 1, used), 1)] };
for (let step = 2; step <= 10; step += 1) {
  const [a, b] = STEPS[step];
  const earlier = shuffle(knownBy(step - 1))[0];
  tasks[step] = [mystery(a, step), mystery(b, step), match([b, a, earlier], step), chrono(trioAround(a, step, used), step), sorter(b, step)];
}
// Кроки 11–40: одна нова постать — її валіза, «про кого це», сортування, з’єднання з двома знайомими й часова лінія.
// Глибина за відомістю (`depth.mjs`): про найвідоміших — до 10 різних питань, про менш відомих — основні 5.
const ORDER = Object.keys(STEPS).map(Number).sort((a, b) => a - b).flatMap((s) => STEPS[s]);
const RANK = new Map(ORDER.map((id, i) => [id, i]));
const depth = (id) => depthOf(RANK.get(id), ORDER.length, PEOPLE[id].depth ?? (FAMOUS.has(id) ? 10 : undefined));
const baseCount = (id) => (stepOf(id) === 1 ? 1 : stepOf(id) <= 10 ? 2 : 5);
for (let step = 11; step <= LAST_STEP; step += 1) {
  const [a] = STEPS[step];
  const [e1, e2] = shuffle(knownBy(step - 1));
  tasks[step] = baseCount(a) === 5 ? [mystery(a, step), who(a, step), match([a, e1, e2], step), chrono(trioAround(a, step, used), step), sorter(a, step)] : [mystery(a, step), who(a, step), sorter(a, step)];
}
const DEPTH_CTX = { P: PEOPLE, kind: 'person', shuffle, card, peers: (id, step) => knownBy(step).filter((x) => x !== id), base: (kind, id, step) => ({ key: `world_fig:${kind}_${id}`, level: step, category: CATEGORY[PEOPLE[id].field] }) };
for (const [s, list] of Object.entries(layExtras({ order: ORDER, stepOf, baseCount, depth, make: (id, at) => extrasOf(DEPTH_CTX, id, at) }))) tasks[s] = [...(tasks[s] ?? []), ...list];
const PATH_LAST = Math.max(...Object.keys(tasks).map(Number));

// ---------------------------------------------------------------- файл

const original = readFileSync(ORIGINAL, 'utf8');
const head = original.slice(0, original.indexOf('## Рівень 1'));
const level1 = original.slice(original.indexOf('## Рівень 1'));
const first = canonize(JSON.parse(level1.slice(level1.indexOf('['), level1.lastIndexOf(']') + 1)), () => PEOPLE, { alias: { leonardo: 'davinci' } });
let n = first.length;
const number = (task) => ({ id: `T${String(++n).padStart(4, '0')}`, ...task });
const block = (list) => '```json\n' + JSON.stringify(list, null, 2) + '\n```\n';

let out = head;
out += '## Рівень 1 — Перші великі імена світу\n' + block([...first, ...tasks[1].map(number)]) + '\n';
for (let step = 2; step <= PATH_LAST; step += 1) if (tasks[step]?.length) out += `## Рівень ${step} — ${STEP_TITLES[step] ?? (STEPS[step] ? PEOPLE[STEPS[step][0]].name.uk : 'глибші питання')}\n` + block(tasks[step].map(number)) + '\n';
mkdirSync(new URL('.', OUT), { recursive: true });
writeFileSync(OUT, out);
console.log(`wrote ${decodeURIComponent(OUT.pathname)}: ${n} tasks, steps 1–${LAST_STEP}`);
