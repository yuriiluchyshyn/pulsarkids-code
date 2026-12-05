import { talk, type GameTalk, type TalkLang, type TalkSet } from '../shared/talk';

/**
 * What parents can talk about after a week of a Language game (`../shared/talk.ts`). The games of the three
 * languages a child learns (`alphabet`, `en_alphabet`, `pl_alphabet`…) share their sentences: only the language
 * learned changes, in the forms each sentence needs.
 */
interface Tongue {
  /** Ukrainian: «української» (абетки), «українські» (літери, слова), «українською» (мовою). */
  ukGen: string;
  ukPl: string;
  ukIns: string;
  /** English: «Ukrainian». */
  en: string;
  /** Polish: «ukraińskiego» (alfabetu, języka), «ukraińskie» (słowa, litery), «po ukraińsku». */
  plGen: string;
  plPl: string;
  plAdv: string;
}

const UK: Tongue = { ukGen: 'української', ukPl: 'українські', ukIns: 'українською', en: 'Ukrainian', plGen: 'ukraińskiego', plPl: 'ukraińskie', plAdv: 'po ukraińsku' };
const EN: Tongue = { ukGen: 'англійської', ukPl: 'англійські', ukIns: 'англійською', en: 'English', plGen: 'angielskiego', plPl: 'angielskie', plAdv: 'po angielsku' };
const PL: Tongue = { ukGen: 'польської', ukPl: 'польські', ukIns: 'польською', en: 'Polish', plGen: 'polskiego', plPl: 'polskie', plAdv: 'po polsku' };

type Sets = (t: Tongue) => Record<TalkLang, readonly TalkSet[]>;

const alphabet: Sets = (t) => ({
  uk: [
    [`На рівнях {from}–{to} {name} [ставив|ставила] літери ${t.ukGen} абетки на їхні місця.`, 'Запитайте: «Яка літера стоїть після твоєї першої літери імені?»', 'Запитайте: «Які літери тобі найлегше запам’ятати, а які — найважче?»', `Зробіть разом: заспівайте разом пісеньку-абетку ${t.ukIns} мовою.`, 'Тема для розмови: навіщо потрібен порядок літер — словники, списки, телефонна книжка.'],
    [`{name} [вчився|вчилася] порядку літер ${t.ukGen} абетки.`, 'Запитайте: «Яка літера в абетці перша, а яка остання?»', 'Запитайте: «Які слова починаються на твою улюблену літеру?»', 'Зробіть разом: розкладіть магнітні літери чи картки по порядку на холодильнику.', 'Тема для розмови: чим абетки різних мов схожі, а чим відрізняються.'],
    [`Цього тижня {name} [шукав|шукала] місце кожної літери ${t.ukGen} абетки на рівнях {from}–{to}.`, 'Запитайте: «Як ти знаходиш, яка літера пропущена?»', 'Запитайте: «Скільки літер в абетці, як думаєш?»', 'Зробіть разом: на прогулянці шукайте літери на вивісках і називайте їх по черзі.', 'Тема для розмови: як давно люди придумали літери й чим писали раніше.'],
    [`{name} уже впевнено знає ${t.ukGen} абетку: літери стають на свої місця.`, 'Запитайте: «Можеш назвати абетку від кінця до початку?»', 'Запитайте: «Які літери схожі одна на одну?»', 'Зробіть разом: пограйте в «пропущену літеру» — ви кажете три літери з пропуском, дитина називає пропущену.', 'Тема для розмови: як пишуть своє ім’я різними мовами.'],
    [`На рівнях {from}–{to} {name} [тренувався|тренувалася] швидко знаходити літери ${t.ukGen} абетки.`, 'Запитайте: «Що було найцікавіше в «Абетці» цього тижня?»', 'Запитайте: «Яку літеру ти [хотів би|хотіла б] намалювати найкрасивіше?»', 'Зробіть разом: виліпіть чи викладіть із ґудзиків першу літеру імені кожного в родині.', 'Тема для розмови: чому в абетці саме такий порядок, а не інший.'],
  ],
  en: [
    [`At levels {from}–{to}, {name} put the letters of the ${t.en} alphabet in their places.`, 'Ask: “Which letter comes after the first letter of your name?”', 'Ask: “Which letters are easiest to remember, and which are hardest?”', `Do it together: sing an alphabet song in ${t.en} together.`, 'A topic to talk about: why letter order matters — dictionaries, lists, contact books.'],
    [`{name} learned the order of the ${t.en} alphabet.`, 'Ask: “Which letter is first in the alphabet, and which is last?”', 'Ask: “Which words begin with your favourite letter?”', 'Do it together: put magnetic letters or cards in order on the fridge.', 'A topic to talk about: how the alphabets of different languages are alike and different.'],
    [`This week {name} found the place of every letter of the ${t.en} alphabet at levels {from}–{to}.`, 'Ask: “How do you find out which letter is missing?”', 'Ask: “How many letters are in the alphabet, do you think?”', 'Do it together: on a walk, look for letters on signs and name them in turn.', 'A topic to talk about: how long ago people invented letters and what they wrote with before.'],
    [`{name} knows the ${t.en} alphabet with confidence: the letters fall into place.`, 'Ask: “Can you say the alphabet from the end to the beginning?”', 'Ask: “Which letters look alike?”', 'Do it together: play Missing Letter — you say three letters with a gap, your child names the missing one.', 'A topic to talk about: how names are written in different languages.'],
    [`At levels {from}–{to}, {name} practised finding the letters of the ${t.en} alphabet quickly.`, 'Ask: “What was the most interesting part of Alphabet this week?”', 'Ask: “Which letter would you like to draw most beautifully?”', 'Do it together: mould or lay out in buttons the first letter of everyone’s name in the family.', 'A topic to talk about: why the alphabet has this order and not another.'],
  ],
  pl: [
    [`Na poziomach {from}–{to} {name} [ustawiał|ustawiała] litery alfabetu ${t.plGen} na swoich miejscach.`, 'Proszę zapytać: „Jaka litera stoi po pierwszej literze twojego imienia?”', 'Proszę zapytać: „Które litery najłatwiej zapamiętać, a które najtrudniej?”', `Razem: zaśpiewajcie piosenkę-alfabet ${t.plAdv}.`, 'Temat do rozmowy: po co jest kolejność liter — słowniki, listy, książka telefoniczna.'],
    [`{name} [uczył|uczyła] się kolejności liter alfabetu ${t.plGen}.`, 'Proszę zapytać: „Która litera jest pierwsza w alfabecie, a która ostatnia?”', 'Proszę zapytać: „Jakie słowa zaczynają się na twoją ulubioną literę?”', 'Razem: ułóżcie magnetyczne litery albo karty po kolei na lodówce.', 'Temat do rozmowy: czym alfabety różnych języków są podobne, a czym się różnią.'],
    [`W tym tygodniu {name} [szukał|szukała] miejsca każdej litery alfabetu ${t.plGen} na poziomach {from}–{to}.`, 'Proszę zapytać: „Jak znajdujesz, której litery brakuje?”', 'Proszę zapytać: „Ile liter ma alfabet, jak myślisz?”', 'Razem: na spacerze szukajcie liter na szyldach i nazywajcie je po kolei.', 'Temat do rozmowy: jak dawno ludzie wymyślili litery i czym pisali wcześniej.'],
    [`{name} zna już pewnie alfabet ${t.plGen}: litery trafiają na swoje miejsca.`, 'Proszę zapytać: „Powiesz alfabet od końca do początku?”', 'Proszę zapytać: „Które litery są do siebie podobne?”', 'Razem: zabawa w „brakującą literę” — rodzic mówi trzy litery z luką, dziecko nazywa brakującą.', 'Temat do rozmowy: jak zapisuje się imię w różnych językach.'],
    [`Na poziomach {from}–{to} {name} [ćwiczył|ćwiczyła] szybkie znajdowanie liter alfabetu ${t.plGen}.`, 'Proszę zapytać: „Co było najciekawsze w „Alfabecie” w tym tygodniu?”', 'Proszę zapytać: „Którą literę [chciałbyś|chciałabyś] narysować najpiękniej?”', 'Razem: ulepcie albo ułóżcie z guzików pierwszą literę imienia każdego w rodzinie.', 'Temat do rozmowy: dlaczego alfabet ma taką kolejność, a nie inną.'],
  ],
});

const bubbles: Sets = (t) => ({
  uk: [
    [`На рівнях {from}–{to} {name} [лопав|лопала] бульбашки з літерами й [складав|складала] ${t.ukPl} слова зі складів і літер.`, 'Запитайте: «Яке слово ти [склав|склала] першим?»', 'Запитайте: «Із яких складів складається твоє ім’я?»', 'Зробіть разом: поплескайте в долоні на кожен склад імен усіх членів родини.', 'Тема для розмови: що таке склад і чому слова «стрибають» складами.'],
    [`{name} [збирав|збирала] літери й склади в слова.`, 'Запитайте: «Яке найдовше слово ти знаєш?»', 'Запитайте: «Що буде, якщо в слові поміняти склади місцями?»', 'Зробіть разом: напишіть склади на папірцях і складайте з них смішні слова.', 'Тема для розмови: як діти вчаться читати — від літер до складів і слів.'],
    [`Цього тижня {name} [вправлявся|вправлялася] з літерами ${t.ukGen} мови на рівнях {from}–{to}.`, 'Запитайте: «Яке слово з гри ти [склав|склала] найшвидше?»', 'Запитайте: «Які літери найчастіше трапляються в словах?»', 'Зробіть разом: надуйте повітряну кульку, напишіть на ній літеру й назвіть слова на неї.', 'Тема для розмови: які слова звучать смішно, а які — лагідно.'],
    [`{name} уже складає ${t.ukPl} слова з літер і складів.`, 'Запитайте: «Можеш розібрати слово «молоко» на склади?»', 'Запитайте: «Яке слово з гри тобі сподобалося найбільше?»', 'Зробіть разом: пограйте в «слово по складах» — ви кажете склад, дитина добирає наступний.', 'Тема для розмови: які слова прийшли в нашу мову з інших мов.'],
    [`На рівнях {from}–{to} {name} [тренував|тренувала] увагу й знання літер.`, 'Запитайте: «Що було найцікавіше в «Лопни бульбашку» цього тижня?»', 'Запитайте: «Яку літеру ти [ловив|ловила] найшвидше?»', 'Зробіть разом: під час купання пускайте мильні бульбашки й називайте на кожну слово.', 'Тема для розмови: які звуки ми чуємо в слові й скільки їх.'],
  ],
  en: [
    [`At levels {from}–{to}, {name} popped letter bubbles and built ${t.en} words from syllables and letters.`, 'Ask: “Which word did you build first?”', 'Ask: “What syllables is your name made of?”', 'Do it together: clap once for every syllable of every family member’s name.', 'A topic to talk about: what a syllable is and why words “hop” in syllables.'],
    [`{name} put letters and syllables together into words.`, 'Ask: “What is the longest word you know?”', 'Ask: “What happens if we swap the syllables in a word?”', 'Do it together: write syllables on slips of paper and build funny words from them.', 'A topic to talk about: how children learn to read — from letters to syllables and words.'],
    [`This week {name} practised the letters of ${t.en} at levels {from}–{to}.`, 'Ask: “Which word from the game did you build fastest?”', 'Ask: “Which letters turn up most often in words?”', 'Do it together: blow up a balloon, write a letter on it and name words that start with it.', 'A topic to talk about: which words sound funny and which sound gentle.'],
    [`{name} builds ${t.en} words from letters and syllables now.`, 'Ask: “Can you split the word “banana” into syllables?”', 'Ask: “Which word from the game did you like best?”', 'Do it together: play Syllable Chain — you say a syllable, your child adds the next.', 'A topic to talk about: which words came into our language from other languages.'],
    [`At levels {from}–{to}, {name} trained attention and knowledge of letters.`, 'Ask: “What was the most interesting part of Bubble Pop this week?”', 'Ask: “Which letter did you catch fastest?”', 'Do it together: at bath time, blow soap bubbles and name a word for each one.', 'A topic to talk about: which sounds we hear in a word and how many there are.'],
  ],
  pl: [
    [`Na poziomach {from}–{to} {name} [przebijał|przebijała] bańki z literami i [układał|układała] ${t.plPl} słowa z sylab i liter.`, 'Proszę zapytać: „Jakie słowo [ułożyłeś|ułożyłaś] najpierw?”', 'Proszę zapytać: „Z jakich sylab składa się twoje imię?”', 'Razem: klaśnijcie na każdą sylabę imion wszystkich członków rodziny.', 'Temat do rozmowy: co to jest sylaba i dlaczego słowa „skaczą” sylabami.'],
    [`{name} [składał|składała] litery i sylaby w słowa.`, 'Proszę zapytać: „Jakie najdłuższe słowo znasz?”', 'Proszę zapytać: „Co się stanie, jeśli zamienimy sylaby w słowie miejscami?”', 'Razem: napiszcie sylaby na karteczkach i układajcie z nich śmieszne słowa.', 'Temat do rozmowy: jak dzieci uczą się czytać — od liter do sylab i słów.'],
    [`W tym tygodniu {name} [ćwiczył|ćwiczyła] litery języka ${t.plGen} na poziomach {from}–{to}.`, 'Proszę zapytać: „Które słowo z gry [ułożyłeś|ułożyłaś] najszybciej?”', 'Proszę zapytać: „Które litery najczęściej pojawiają się w słowach?”', 'Razem: nadmuchajcie balonik, napiszcie na nim literę i wymieńcie słowa na tę literę.', 'Temat do rozmowy: które słowa brzmią śmiesznie, a które czule.'],
    [`{name} układa już ${t.plPl} słowa z liter i sylab.`, 'Proszę zapytać: „Podzielisz słowo „mleko” na sylaby?”', 'Proszę zapytać: „Które słowo z gry podobało ci się najbardziej?”', 'Razem: zabawa w „słowo po sylabie” — rodzic mówi sylabę, dziecko dodaje następną.', 'Temat do rozmowy: jakie słowa przyszły do naszego języka z innych języków.'],
    [`Na poziomach {from}–{to} {name} [ćwiczył|ćwiczyła] uwagę i znajomość liter.`, 'Proszę zapytać: „Co było najciekawsze w „Bańkach mydlanych” w tym tygodniu?”', 'Proszę zapytać: „Którą literę [złapałeś|złapałaś] najszybciej?”', 'Razem: podczas kąpieli puszczajcie bańki mydlane i na każdą mówcie słowo.', 'Temat do rozmowy: jakie głoski słyszymy w słowie i ile ich jest.'],
  ],
});

const chain: Sets = (t) => ({
  uk: [
    [`На рівнях {from}–{to} {name} [поєднував|поєднувала] ${t.ukPl} слова з їхніми першими літерами й закінченнями.`, 'Запитайте: «На яку літеру починається твоє ім’я? А моє?»', 'Запитайте: «Яке слово з гри тобі запам’яталося?»', 'Зробіть разом: пограйте в «ланцюжок слів» — кожне нове слово починається на останню літеру попереднього.', 'Тема для розмови: які слова починаються однаково, а значать різне.'],
    [`{name} [будував|будувала] ланцюжки ${t.ukGen} мови.`, 'Запитайте: «Скільки слів на літеру «М» ти можеш назвати?»', 'Запитайте: «Як ти здогадуєшся, яке закінчення підходить слову?»', 'Зробіть разом: у дорозі називайте по черзі слова на одну літеру — хто більше пригадає.', 'Тема для розмови: як слова «дружать» — мама, мамин, мамуся.'],
    [`Цього тижня {name} [тренувався|тренувалася] на рівнях {from}–{to}: перша літера, кінець слова, ціле слово.`, 'Запитайте: «Яке слово найважче було скласти?»', 'Запитайте: «Що спільного в словах «кіт», «кит» і «кут»?»', 'Зробіть разом: розріжте картки зі словами навпіл і складіть їх знову.', 'Тема для розмови: як одна літера змінює слово й його значення.'],
    [`{name} уже вільніше [почувався|почувалася], складаючи ${t.ukPl} слова в ланцюжки.`, 'Запитайте: «Яке слово ти [хотів би|хотіла б] вивчити наступним?»', 'Запитайте: «На яку літеру найбільше слів, як думаєш?»', 'Зробіть разом: на кухні назвіть усе, що починається на одну літеру: каструля, капуста, кава…', 'Тема для розмови: що таке рима й чим вона відрізняється від ланцюжка.'],
    [`На рівнях {from}–{to} {name} [вчився|вчилася] бачити, як побудоване слово.`, 'Запитайте: «Що було найцікавіше в «Ланцюжку слів» цього тижня?»', 'Запитайте: «Можеш придумати слово, яке я не знаю?»', 'Зробіть разом: складіть разом ланцюжок із десяти слів і запишіть його.', 'Тема для розмови: які слова ми щодня кажемо найчастіше.'],
  ],
  en: [
    [`At levels {from}–{to}, {name} matched ${t.en} words with their first letters and endings.`, 'Ask: “What letter does your name start with? And mine?”', 'Ask: “Which word from the game do you remember?”', 'Do it together: play Word Chain — each new word starts with the last letter of the one before.', 'A topic to talk about: which words start the same but mean different things.'],
    [`{name} built chains of ${t.en} words.`, 'Ask: “How many words starting with M can you name?”', 'Ask: “How do you guess which ending fits a word?”', 'Do it together: on a trip, take turns naming words with one letter — who remembers more?', 'A topic to talk about: how words are “friends” — mum, mummy, mum’s.'],
    [`This week {name} practised at levels {from}–{to}: the first letter, the end of a word, the whole word.`, 'Ask: “Which word was the hardest to build?”', 'Ask: “What do “cat”, “cap” and “cup” have in common?”', 'Do it together: cut word cards in half and put them back together.', 'A topic to talk about: how one letter changes a word and its meaning.'],
    [`{name} feels more at home in ${t.en}: words join into chains.`, 'Ask: “Which word would you like to learn next?”', 'Ask: “Which letter starts the most words, do you think?”', 'Do it together: in the kitchen, name everything that starts with one letter: pan, pepper, pasta…', 'A topic to talk about: what a rhyme is and how it differs from a chain.'],
    [`At levels {from}–{to}, {name} learned to see how a word is built.`, 'Ask: “What was the most interesting part of Word Chain this week?”', 'Ask: “Can you think of a word I do not know?”', 'Do it together: make a chain of ten words together and write it down.', 'A topic to talk about: which words we say most often every day.'],
  ],
  pl: [
    [`Na poziomach {from}–{to} {name} [łączył|łączyła] ${t.plPl} słowa z ich pierwszymi literami i końcówkami.`, 'Proszę zapytać: „Na jaką literę zaczyna się twoje imię? A moje?”', 'Proszę zapytać: „Które słowo z gry [zapamiętałeś|zapamiętałaś]?”', 'Razem: zagrajcie w „łańcuszek słów” — każde nowe słowo zaczyna się na ostatnią literę poprzedniego.', 'Temat do rozmowy: które słowa zaczynają się tak samo, a znaczą co innego.'],
    [`{name} [budował|budowała] łańcuszki słów języka ${t.plGen}.`, 'Proszę zapytać: „Ile słów na literę „M” potrafisz wymienić?”', 'Proszę zapytać: „Jak zgadujesz, która końcówka pasuje do słowa?”', 'Razem: w podróży wymieniajcie na zmianę słowa na jedną literę — kto więcej przypomni?', 'Temat do rozmowy: jak słowa się „przyjaźnią” — mama, mamusia, mamin.'],
    [`W tym tygodniu {name} [ćwiczył|ćwiczyła] na poziomach {from}–{to}: pierwsza litera, koniec słowa, całe słowo.`, 'Proszę zapytać: „Które słowo najtrudniej było ułożyć?”', 'Proszę zapytać: „Co mają wspólnego słowa „kot”, „kat” i „kit”?”', 'Razem: przetnijcie karty ze słowami na pół i złóżcie je z powrotem.', 'Temat do rozmowy: jak jedna litera zmienia słowo i jego znaczenie.'],
    [`{name} [czuł|czuła] się już swobodniej ${t.plAdv}: słowa układają się w łańcuszki.`, 'Proszę zapytać: „Jakiego słowa [chciałbyś|chciałabyś] nauczyć się następnego?”', 'Proszę zapytać: „Na którą literę zaczyna się najwięcej słów, jak myślisz?”', 'Razem: w kuchni nazwijcie wszystko na jedną literę: patelnia, papryka, pomidor…', 'Temat do rozmowy: co to jest rym i czym różni się od łańcuszka.'],
    [`Na poziomach {from}–{to} {name} [uczył|uczyła] się widzieć, jak zbudowane jest słowo.`, 'Proszę zapytać: „Co było najciekawsze w „Łańcuszku słów” w tym tygodniu?”', 'Proszę zapytać: „Wymyślisz słowo, którego ja nie znam?”', 'Razem: ułóżcie razem łańcuszek z dziesięciu słów i zapiszcie go.', 'Temat do rozmowy: jakie słowa mówimy codziennie najczęściej.'],
  ],
});

const rhymes: Sets = (t) => ({
  uk: [
    [`На рівнях {from}–{to} {name} [шукав|шукала] пари ${t.ukPl} слів, які римуються.`, 'Запитайте: «Яка рима до слова «кіт»? А до слова «мак»?»', 'Запитайте: «Як ти чуєш, що слова римуються?»', 'Зробіть разом: прочитайте разом улюблений віршик і знайдіть у ньому всі рими.', 'Тема для розмови: навіщо в піснях і віршах рими — їх легше запам’ятати.'],
    [`{name} [вчився|вчилася] чути, як звучать кінці слів ${t.ukGen} мови.`, 'Запитайте: «Можеш придумати риму до свого імені?»', 'Запитайте: «Яка рима з гри була найсмішніша?»', 'Зробіть разом: складіть разом короткий віршик про вашого кота, собаку чи улюблену іграшку.', 'Тема для розмови: хто такі поети й як вони пишуть вірші.'],
    [`Цього тижня {name} [римував|римувала] слова на рівнях {from}–{to}.`, 'Запитайте: «Скільки рим до слова «сир» ти можеш назвати?»', 'Запитайте: «Чи римуються «дім» і «дом»? А «лис» і «ліс»?»', 'Зробіть разом: пограйте в «риму-м’ячик» — кидаєте м’яч і кажете слово, дитина ловить і відповідає римою.', 'Тема для розмови: які дитячі пісні й колискові ви пам’ятаєте з дитинства.'],
    [`{name} уже добре чує рими: слова складаються в пари.`, 'Запитайте: «Що легше: знайти риму чи придумати свою?»', 'Запитайте: «Який віршик ти [хотів би|хотіла б] вивчити напам’ять?»', 'Зробіть разом: вивчіть разом коротку лічилку й розкажіть її бабусі чи дідусеві.', 'Тема для розмови: як рими допомагають запам’ятовувати правила й лічилки.'],
    [`На рівнях {from}–{to} {name} [тренував|тренувала] слух на звучання слів.`, 'Запитайте: «Що було найцікавіше в «Шукачі рим» цього тижня?»', 'Запитайте: «Яке слово найважче зарифмувати?»', 'Зробіть разом: перед сном почергово складайте риму до кожного слова, яке скаже інший.', 'Тема для розмови: як звучать рими в піснях, які ви разом слухаєте.'],
  ],
  en: [
    [`At levels {from}–{to}, {name} looked for pairs of ${t.en} words that rhyme.`, 'Ask: “What rhymes with “cat”? And with “sun”?”', 'Ask: “How do you hear that words rhyme?”', 'Do it together: read a favourite poem and find all the rhymes in it.', 'A topic to talk about: why songs and poems rhyme — they are easier to remember.'],
    [`{name} learned to hear how the ends of ${t.en} words sound.`, 'Ask: “Can you make up a rhyme for your name?”', 'Ask: “Which rhyme from the game was the funniest?”', 'Do it together: write a short poem about your cat, dog or favourite toy.', 'A topic to talk about: who poets are and how they write poems.'],
    [`This week {name} rhymed words at levels {from}–{to}.`, 'Ask: “How many rhymes for “bee” can you name?”', 'Ask: “Do “house” and “mouse” rhyme? And “cat” and “cot”?”', 'Do it together: play Rhyme Ball — throw a ball and say a word, your child catches it and answers with a rhyme.', 'A topic to talk about: which children’s songs and lullabies you remember from childhood.'],
    [`{name} hears rhymes well now: words fall into pairs.`, 'Ask: “What is easier: finding a rhyme or making your own?”', 'Ask: “Which poem would you like to learn by heart?”', 'Do it together: learn a short counting rhyme and say it to a grandparent.', 'A topic to talk about: how rhymes help us remember rules and counting games.'],
    [`At levels {from}–{to}, {name} trained the ear for the sound of words.`, 'Ask: “What was the most interesting part of Rhyme Matcher this week?”', 'Ask: “Which word is the hardest to rhyme?”', 'Do it together: before bed, take turns rhyming each word the other says.', 'A topic to talk about: how rhymes sound in the songs you listen to together.'],
  ],
  pl: [
    [`Na poziomach {from}–{to} {name} [szukał|szukała] par słów, które się rymują (${t.plAdv}).`, 'Proszę zapytać: „Jaki jest rym do słowa „kot”? A do słowa „mak”?”', 'Proszę zapytać: „Jak słyszysz, że słowa się rymują?”', 'Razem: przeczytajcie ulubiony wierszyk i znajdźcie w nim wszystkie rymy.', 'Temat do rozmowy: po co w piosenkach i wierszach są rymy — łatwiej je zapamiętać.'],
    [`{name} [uczył|uczyła] się słyszeć, jak brzmią końcówki słów języka ${t.plGen}.`, 'Proszę zapytać: „Wymyślisz rym do swojego imienia?”', 'Proszę zapytać: „Który rym z gry był najzabawniejszy?”', 'Razem: ułóżcie krótki wierszyk o waszym kocie, psie albo ulubionej zabawce.', 'Temat do rozmowy: kim są poeci i jak piszą wiersze.'],
    [`W tym tygodniu {name} [rymował|rymowała] słowa na poziomach {from}–{to}.`, 'Proszę zapytać: „Ile rymów do słowa „ser” potrafisz wymienić?”', 'Proszę zapytać: „Czy „dom” i „tom” się rymują? A „las” i „lis”?”', 'Razem: zabawa w „rym-piłkę” — rzucacie piłkę i mówicie słowo, dziecko łapie i odpowiada rymem.', 'Temat do rozmowy: jakie dziecięce piosenki i kołysanki pamiętacie z dzieciństwa.'],
    [`{name} dobrze już słyszy rymy: słowa układają się w pary.`, 'Proszę zapytać: „Co łatwiejsze: znaleźć rym czy wymyślić własny?”', 'Proszę zapytać: „Którego wierszyka [chciałbyś|chciałabyś] nauczyć się na pamięć?”', 'Razem: nauczcie się krótkiej wyliczanki i powiedzcie ją babci albo dziadkowi.', 'Temat do rozmowy: jak rymy pomagają zapamiętać zasady i wyliczanki.'],
    [`Na poziomach {from}–{to} {name} [ćwiczył|ćwiczyła] słuch na brzmienie słów.`, 'Proszę zapytać: „Co było najciekawsze w „Szukamy rymów” w tym tygodniu?”', 'Proszę zapytać: „Do którego słowa najtrudniej znaleźć rym?”', 'Razem: przed snem na zmianę rymujcie każde słowo, które powie druga osoba.', 'Temat do rozmowy: jak brzmią rymy w piosenkach, których słuchacie razem.'],
  ],
});

const sentences: Sets = (t) => ({
  uk: [
    [`На рівнях {from}–{to} {name} [складав|складала] ${t.ukPl} речення зі слів.`, 'Запитайте: «Яке речення з гри тобі запам’яталося?»', 'Запитайте: «Що буде, якщо в реченні переставити слова?»', 'Зробіть разом: напишіть на картках слова й складайте з них речення — смішні й серйозні.', 'Тема для розмови: чому в кінці речення ставлять крапку, знак питання чи знак оклику.'],
    [`{name} [вчився|вчилася] ставити слова ${t.ukGen} мови в правильному порядку.`, 'Запитайте: «Можеш скласти речення про те, що ти сьогодні [робив|робила]?»', 'Запитайте: «З якого слова найчастіше починається речення?»', 'Зробіть разом: увечері розкажіть по черзі одне речення про найкращу мить дня.', 'Тема для розмови: як із речень складається історія чи казка.'],
    [`Цього тижня {name} [будував|будувала] речення на рівнях {from}–{to}.`, 'Запитайте: «Яке речення було найдовшим?»', 'Запитайте: «Як ти знаєш, яке слово має стояти першим?»', 'Зробіть разом: складіть разом казку — кожен додає по одному реченню.', 'Тема для розмови: чим запитання відрізняється від розповіді.'],
    [`{name} уже впевнено [складав|складала] речення ${t.ukIns} мовою.`, 'Запитайте: «Можеш сказати одне й те саме двома різними реченнями?»', 'Запитайте: «Яке слово найважче поставити на місце?»', 'Зробіть разом: напишіть разом листівку чи записку для когось із родини.', 'Тема для розмови: як пишуть листи й чому в них важливі добрі слова.'],
    [`На рівнях {from}–{to} {name} [тренувався|тренувалася] думати цілими реченнями.`, 'Запитайте: «Що було найцікавіше в «Будівельнику речень» цього тижня?»', 'Запитайте: «Яке речення ти [хотів би|хотіла б] сказати другові?»', 'Зробіть разом: опишіть разом картинку з книжки трьома реченнями.', 'Тема для розмови: як говорять казкові персонажі й чому їхні слова запам’ятовуються.'],
  ],
  en: [
    [`At levels {from}–{to}, {name} built ${t.en} sentences from words.`, 'Ask: “Which sentence from the game do you remember?”', 'Ask: “What happens if we move the words around in a sentence?”', 'Do it together: write words on cards and build sentences from them — funny and serious ones.', 'A topic to talk about: why a sentence ends with a full stop, a question mark or an exclamation mark.'],
    [`{name} learned to put ${t.en} words in the right order.`, 'Ask: “Can you make a sentence about what you did today?”', 'Ask: “Which word most often starts a sentence?”', 'Do it together: in the evening, take turns saying one sentence about the best moment of the day.', 'A topic to talk about: how sentences make a story or a fairy tale.'],
    [`This week {name} built sentences at levels {from}–{to}.`, 'Ask: “Which sentence was the longest?”', 'Ask: “How do you know which word goes first?”', 'Do it together: make up a fairy tale together — each adds one sentence.', 'A topic to talk about: how a question is different from telling something.'],
    [`{name} builds sentences in ${t.en} with confidence.`, 'Ask: “Can you say the same thing in two different sentences?”', 'Ask: “Which word is hardest to put in its place?”', 'Do it together: write a card or a note for someone in the family.', 'A topic to talk about: how letters are written and why kind words matter in them.'],
    [`At levels {from}–{to}, {name} practised thinking in whole sentences.`, 'Ask: “What was the most interesting part of Sentence Builder this week?”', 'Ask: “Which sentence would you like to say to a friend?”', 'Do it together: describe a picture from a book in three sentences.', 'A topic to talk about: how fairy-tale characters speak and why their words are remembered.'],
  ],
  pl: [
    [`Na poziomach {from}–{to} {name} [układał|układała] ${t.plPl} zdania ze słów.`, 'Proszę zapytać: „Które zdanie z gry [zapamiętałeś|zapamiętałaś]?”', 'Proszę zapytać: „Co się stanie, jeśli w zdaniu przestawimy słowa?”', 'Razem: napiszcie słowa na kartkach i układajcie z nich zdania — śmieszne i poważne.', 'Temat do rozmowy: dlaczego na końcu zdania stawiamy kropkę, znak zapytania albo wykrzyknik.'],
    [`{name} [uczył|uczyła] się ustawiać słowa języka ${t.plGen} we właściwej kolejności.`, 'Proszę zapytać: „Ułożysz zdanie o tym, co dziś [robiłeś|robiłaś]?”', 'Proszę zapytać: „Od jakiego słowa najczęściej zaczyna się zdanie?”', 'Razem: wieczorem powiedzcie na zmianę jedno zdanie o najlepszej chwili dnia.', 'Temat do rozmowy: jak ze zdań powstaje historia albo bajka.'],
    [`W tym tygodniu {name} [budował|budowała] zdania na poziomach {from}–{to}.`, 'Proszę zapytać: „Które zdanie było najdłuższe?”', 'Proszę zapytać: „Skąd wiesz, które słowo ma stać pierwsze?”', 'Razem: ułóżcie razem bajkę — każdy dodaje po jednym zdaniu.', 'Temat do rozmowy: czym pytanie różni się od opowiadania.'],
    [`{name} pewnie już układa zdania ${t.plAdv}.`, 'Proszę zapytać: „Powiesz to samo dwoma różnymi zdaniami?”', 'Proszę zapytać: „Które słowo najtrudniej postawić na miejscu?”', 'Razem: napiszcie razem kartkę albo liścik dla kogoś z rodziny.', 'Temat do rozmowy: jak pisze się listy i dlaczego ważne są w nich dobre słowa.'],
    [`Na poziomach {from}–{to} {name} [ćwiczył|ćwiczyła] myślenie całymi zdaniami.`, 'Proszę zapytać: „Co było najciekawsze w „Budujemy zdania” w tym tygodniu?”', 'Proszę zapytać: „Jakie zdanie [chciałbyś|chciałabyś] powiedzieć koledze?”', 'Razem: opiszcie razem obrazek z książki trzema zdaniami.', 'Temat do rozmowy: jak mówią bajkowi bohaterowie i dlaczego ich słowa się pamięta.'],
  ],
});

const wordsearch: Sets = (t) => ({
  uk: [
    [`На рівнях {from}–{to} {name} [шукав|шукала] ${t.ukPl} слова в таблиці з літер.`, 'Запитайте: «Яке слово було заховане найхитріше?»', 'Запитайте: «Як ти шукаєш слово: по першій літері чи по всьому рядку?»', 'Зробіть разом: складіть на папері власну табличку з літер і сховайте в ній імена родини.', 'Тема для розмови: як уважність допомагає в навчанні й у житті.'],
    [`{name} [тренував|тренувала] уважність і знання слів ${t.ukGen} мови.`, 'Запитайте: «Які слова з гри ти можеш написати [сам|сама]?»', 'Запитайте: «Чи бувають слова, заховані знизу вгору?»', 'Зробіть разом: у книжці чи газеті шукайте разом задане слово — хто перший знайде.', 'Тема для розмови: як працюють кросворди й головоломки зі словами.'],
    [`Цього тижня {name} [знаходив|знаходила] заховані слова на рівнях {from}–{to}.`, 'Запитайте: «Яке слово ти [знайшов|знайшла] першим?»', 'Запитайте: «Що допомагає не пропустити слово?»', 'Зробіть разом: пограйте в «Я бачу слово» — шукайте слова на вивісках і упаковках.', 'Тема для розмови: як детективи шукають підказки — так само уважно, як слова в таблиці.'],
    [`{name} уже швидко помічає слова серед літер.`, 'Запитайте: «Можеш сховати слово так, щоб його було важко знайти?»', 'Запитайте: «Яке слово з таблиці тобі найбільше сподобалось?»', 'Зробіть разом: розв’яжіть разом дитячий кросворд чи філворд.', 'Тема для розмови: які слова з гри можна побачити вдома.'],
    [`На рівнях {from}–{to} {name} [вчився|вчилася] уважно читати рядки й стовпці.`, 'Запитайте: «Що було найцікавіше в «Пошуку слів» цього тижня?»', 'Запитайте: «Скільки слів ти [знайшов|знайшла] за один раз?»', 'Зробіть разом: викладіть із магнітних літер «таблицю» на холодильнику й сховайте в ній слово.', 'Тема для розмови: чому зручно читати зліва направо й згори вниз.'],
  ],
  en: [
    [`At levels {from}–{to}, {name} looked for ${t.en} words in a grid of letters.`, 'Ask: “Which word was hidden most cleverly?”', 'Ask: “How do you look for a word: by its first letter or along the whole row?”', 'Do it together: draw your own letter grid on paper and hide the family’s names in it.', 'A topic to talk about: how attention helps in learning and in life.'],
    [`{name} trained attention and knowledge of ${t.en} words.`, 'Ask: “Which words from the game can you write by yourself?”', 'Ask: “Can a word be hidden from the bottom up?”', 'Do it together: look for a given word in a book or a newspaper — who finds it first?', 'A topic to talk about: how crosswords and word puzzles work.'],
    [`This week {name} found hidden words at levels {from}–{to}.`, 'Ask: “Which word did you find first?”', 'Ask: “What helps you not to miss a word?”', 'Do it together: play I Spy a Word — look for words on signs and packaging.', 'A topic to talk about: how detectives look for clues — as carefully as for words in a grid.'],
    [`{name} spots words among letters quickly now.`, 'Ask: “Can you hide a word so that I do not find it at once?”', 'Ask: “Which word from the grid did you like best?”', 'Do it together: solve a children’s crossword or word search together.', 'A topic to talk about: which words from the game can be seen at home.'],
    [`At levels {from}–{to}, {name} learned to read rows and columns with care.`, 'Ask: “What was the most interesting part of Word Search this week?”', 'Ask: “How many words did you find in one go?”', 'Do it together: lay out a grid of magnetic letters on the fridge and hide a word in it.', 'A topic to talk about: why we read from left to right and from top to bottom.'],
  ],
  pl: [
    [`Na poziomach {from}–{to} {name} [szukał|szukała] słów (${t.plAdv}) w tabeli z liter.`, 'Proszę zapytać: „Które słowo było schowane najsprytniej?”', 'Proszę zapytać: „Jak szukasz słowa: po pierwszej literze czy po całym rzędzie?”', 'Razem: narysujcie na kartce własną tabelkę z liter i schowajcie w niej imiona rodziny.', 'Temat do rozmowy: jak uważność pomaga w nauce i w życiu.'],
    [`{name} [ćwiczył|ćwiczyła] uważność i znajomość słów języka ${t.plGen}.`, 'Proszę zapytać: „Które słowa z gry umiesz napisać [sam|sama]?”', 'Proszę zapytać: „Czy słowa bywają schowane od dołu do góry?”', 'Razem: szukajcie w książce albo gazecie zadanego słowa — kto pierwszy znajdzie.', 'Temat do rozmowy: jak działają krzyżówki i łamigłówki ze słowami.'],
    [`W tym tygodniu {name} [znajdował|znajdowała] ukryte słowa na poziomach {from}–{to}.`, 'Proszę zapytać: „Które słowo [znalazłeś|znalazłaś] najpierw?”', 'Proszę zapytać: „Co pomaga nie przeoczyć słowa?”', 'Razem: zabawa „Widzę słowo” — szukajcie słów na szyldach i opakowaniach.', 'Temat do rozmowy: jak detektywi szukają wskazówek — tak uważnie jak słów w tabeli.'],
    [`{name} szybko już zauważa słowa wśród liter.`, 'Proszę zapytać: „Schowasz słowo tak, żeby trudno było je znaleźć?”', 'Proszę zapytać: „Które słowo z tabeli podobało ci się najbardziej?”', 'Razem: rozwiążcie razem dziecięcą krzyżówkę albo wykreślankę.', 'Temat do rozmowy: jakie słowa z gry można zobaczyć w domu.'],
    [`Na poziomach {from}–{to} {name} [uczył|uczyła] się uważnie czytać rzędy i kolumny.`, 'Proszę zapytać: „Co było najciekawsze w „Szukaniu słów” w tym tygodniu?”', 'Proszę zapytać: „Ile słów [znalazłeś|znalazłaś] za jednym razem?”', 'Razem: ułóżcie z magnetycznych liter „tabelę” na lodówce i schowajcie w niej słowo.', 'Temat do rozmowy: dlaczego czytamy od lewej do prawej i z góry na dół.'],
  ],
});

const reading: Sets = (t) => ({
  uk: [
    [`На рівнях {from}–{to} {name} [читав|читала] вголос ${t.ukIns} мовою — звуки, склади, слова.`, 'Запитайте: «Що тобі найбільше подобається читати вголос?»', 'Запитайте: «Які звуки найважче вимовляти?»', 'Зробіть разом: прочитайте разом коротку книжечку — по черзі по рядку.', 'Тема для розмови: навіщо читати вголос і чому це схоже на маленький виступ.'],
    [`{name} [вчився|вчилася] читати ${t.ukIns} мовою дедалі впевненіше.`, 'Запитайте: «Яке слово ти [прочитав|прочитала] найкраще?»', 'Запитайте: «Що ти робиш, коли слово довге й незнайоме?»', 'Зробіть разом: читайте разом назви на упаковках у магазині чи вивіски на вулиці.', 'Тема для розмови: які книжки ви любили в дитинстві й про що вони були.'],
    [`Цього тижня {name} [тренувався|тренувалася] читати вголос на рівнях {from}–{to}.`, 'Запитайте: «Що легше читати: склади чи цілі слова?»', 'Запитайте: «Про що ти [хотів би|хотіла б] прочитати книжку?»', 'Зробіть разом: запишіть на телефон, як дитина читає, і послухайте разом — з похвалою.', 'Тема для розмови: як працює бібліотека і що там можна знайти.'],
    [`{name} уже читає слова й короткі речення: у грі треба було прочитати вголос.`, 'Запитайте: «Яку літеру чи звук ти раніше [плутав|плутала], а тепер знаєш?»', 'Запитайте: «Кому б ти [хотів|хотіла] прочитати щось уголос?»', 'Зробіть разом: влаштуйте вечір читання — дитина читає іграшкам чи молодшим.', 'Тема для розмови: як із читання починаються всі інші науки.'],
    [`На рівнях {from}–{to} {name} [крокував|крокувала] від звуків до слів.`, 'Запитайте: «Що було найцікавіше в «Читайку» цього тижня?»', 'Запитайте: «Яке слово з гри тобі сподобалось найбільше?»', 'Зробіть разом: сходіть разом до бібліотеки чи книгарні й виберіть книжку на тиждень.', 'Тема для розмови: що таке улюблений герой книжки й чому його люблять.'],
  ],
  en: [
    [`At levels {from}–{to}, {name} read aloud in ${t.en} — sounds, syllables, words.`, 'Ask: “What do you like reading aloud most?”', 'Ask: “Which sounds are the hardest to say?”', 'Do it together: read a short book together — a line each in turn.', 'A topic to talk about: why we read aloud and why it is like a little performance.'],
    [`{name} learned to read ${t.en} more and more confidently.`, 'Ask: “Which word did you read best?”', 'Ask: “What do you do when a word is long and new?”', 'Do it together: read the names on packages in a shop or the signs in the street together.', 'A topic to talk about: which books you loved as a child and what they were about.'],
    [`This week {name} practised reading aloud at levels {from}–{to}.`, 'Ask: “What is easier to read: syllables or whole words?”', 'Ask: “What would you like to read a book about?”', 'Do it together: record your child reading on a phone and listen together — with praise.', 'A topic to talk about: how a library works and what can be found there.'],
    [`{name} reads words and short sentences now: the game asks to read aloud.`, 'Ask: “Which letter or sound used to be tricky for you and is easy now?”', 'Ask: “Who would you like to read something aloud to?”', 'Do it together: hold a reading evening — your child reads to toys or to younger children.', 'A topic to talk about: how every other subject begins with reading.'],
    [`At levels {from}–{to}, {name} stepped from sounds to words.`, 'Ask: “What was the most interesting part of Reading this week?”', 'Ask: “Which word from the game did you like best?”', 'Do it together: go to a library or a bookshop together and choose a book for the week.', 'A topic to talk about: what a favourite book character is and why we love them.'],
  ],
  pl: [
    [`Na poziomach {from}–{to} {name} [czytał|czytała] na głos ${t.plAdv} — głoski, sylaby, słowa.`, 'Proszę zapytać: „Co najbardziej lubisz czytać na głos?”', 'Proszę zapytać: „Które głoski najtrudniej wymówić?”', 'Razem: przeczytajcie razem krótką książeczkę — na zmianę po linijce.', 'Temat do rozmowy: po co czytać na głos i dlaczego to jak mały występ.'],
    [`{name} [uczył|uczyła] się czytać ${t.plAdv} coraz pewniej.`, 'Proszę zapytać: „Które słowo [przeczytałeś|przeczytałaś] najlepiej?”', 'Proszę zapytać: „Co robisz, kiedy słowo jest długie i nowe?”', 'Razem: czytajcie razem nazwy na opakowaniach w sklepie albo szyldy na ulicy.', 'Temat do rozmowy: jakie książki lubiliście w dzieciństwie i o czym były.'],
    [`W tym tygodniu {name} [ćwiczył|ćwiczyła] czytanie na głos na poziomach {from}–{to}.`, 'Proszę zapytać: „Co łatwiej czytać: sylaby czy całe słowa?”', 'Proszę zapytać: „O czym [chciałbyś|chciałabyś] przeczytać książkę?”', 'Razem: nagrajcie telefonem, jak dziecko czyta, i posłuchajcie razem — z pochwałą.', 'Temat do rozmowy: jak działa biblioteka i co można tam znaleźć.'],
    [`{name} czyta już słowa i krótkie zdania: w grze trzeba czytać na głos.`, 'Proszę zapytać: „Którą literę albo głoskę kiedyś [myliłeś|myliłaś], a teraz znasz?”', 'Proszę zapytać: „Komu [chciałbyś|chciałabyś] coś przeczytać na głos?”', 'Razem: urządźcie wieczór czytania — dziecko czyta zabawkom albo młodszym.', 'Temat do rozmowy: jak od czytania zaczynają się wszystkie inne nauki.'],
    [`Na poziomach {from}–{to} {name} [szedł|szła] od głosek do słów.`, 'Proszę zapytać: „Co było najciekawsze w „Czytajku” w tym tygodniu?”', 'Proszę zapytać: „Które słowo z gry podobało ci się najbardziej?”', 'Razem: wybierzcie się do biblioteki albo księgarni i wybierzcie książkę na tydzień.', 'Temat do rozmowy: kim jest ulubiony bohater książki i dlaczego go lubimy.'],
  ],
});

const KINDS: [kind: string, sets: Sets, examples: boolean][] = [
  ['alphabet', alphabet, false],
  ['bubbles', bubbles, false],
  ['chain', chain, false],
  ['rhymes', rhymes, false],
  ['sentences', sentences, false],
  ['wordsearch', wordsearch, false],
];

export const TALK: Record<string, GameTalk> = {
  ...Object.fromEntries(
    [
      ['', UK],
      ['en_', EN],
      ['pl_', PL],
    ].flatMap(([prefix, tongue]) => KINDS.map(([kind, sets, examples]) => [`${prefix}${kind}`, talk(sets(tongue as Tongue), examples)])),
  ),
  reading: talk(reading(UK)),
  pl_reading: talk(reading(PL)),
};
