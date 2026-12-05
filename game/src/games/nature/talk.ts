import { talk, type GameTalk } from '../shared/talk';

/** What parents can talk about after a week of a Nature game (`../shared/talk.ts`). */
export const TALK: Record<string, GameTalk> = {
  seasons: talk(
    {
      uk: [
        ['На рівнях {from}–{to} {name} [вивчав|вивчала] пори року й місяці, наприклад: {ex1}', 'Запитайте: «Яка пора року зараз і як ти це знаєш?»', 'Запитайте: «Яка пора року тобі найбільше до вподоби й чому?»', 'Зробіть разом: на прогулянці пошукайте прикмети пори року — листя, сніг, бруньки, птахів.', 'Тема для розмови: чому взимку холодно, а влітку тепло.'],
        ['{name} [розставляв|розставляла] місяці по порядку й [шукав|шукала] прикмети сезонів, серед завдань було: {ex2}', 'Запитайте: «У якому місяці твій день народження? Яка це пора року?»', 'Запитайте: «Що змінюється в природі навесні?»', 'Зробіть разом: зробіть календар родини — позначте дні народження й свята за місяцями.', 'Тема для розмови: які свята святкують у різні пори року.'],
        ['Цього тижня {name} [мандрував|мандрувала] порами року на рівнях {from}–{to}.', 'Запитайте: «Розкажи про завдання з гри: {ex1}»', 'Запитайте: «Що ми одягаємо взимку, а що — влітку?»', 'Зробіть разом: намалюйте одне дерево чотири рази — взимку, навесні, влітку й восени.', 'Тема для розмови: що роблять тварини взимку — сплять, змінюють хутро, відлітають.'],
        ['{name} уже знає порядок місяців: у грі були завдання на кшталт {ex1}', 'Запитайте: «Який місяць іде після березня? А перед вереснем?»', 'Запитайте: «Скільки місяців у році й скільки в кожній порі?»', 'Зробіть разом: вивчіть разом віршик чи лічилку про місяці.', 'Тема для розмови: які фрукти й овочі достигають у різні пори року.'],
        ['На рівнях {from}–{to} {name} [вчився|вчилася] бачити, як змінюється рік.', 'Запитайте: «Що було найцікавіше в «Порах року й місяцях» цього тижня?»', 'Запитайте: «Що ти [хотів би|хотіла б] зробити наступного літа?»', 'Зробіть разом: посадіть цибулину чи насінину й записуйте, як вона росте за місяцями.', 'Тема для розмови: чому в деяких країнах немає зими.'],
      ],
      en: [
        ['At levels {from}–{to}, {name} learned the seasons and months, for example: {ex1}', 'Ask: “What season is it now, and how do you know?”', 'Ask: “Which season do you like best, and why?”', 'Do it together: on a walk, look for signs of the season — leaves, snow, buds, birds.', 'A topic to talk about: why it is cold in winter and warm in summer.'],
        ['{name} put the months in order and looked for signs of the seasons; one task was {ex2}', 'Ask: “Which month is your birthday in? Which season is that?”', 'Ask: “What changes in nature in spring?”', 'Do it together: make a family calendar — mark birthdays and holidays by month.', 'A topic to talk about: which holidays are celebrated in different seasons.'],
        ['This week {name} travelled through the seasons at levels {from}–{to}.', 'Ask: “Tell me about this task from the game: {ex1}”', 'Ask: “What do we wear in winter, and what in summer?”', 'Do it together: draw one tree four times — in winter, spring, summer and autumn.', 'A topic to talk about: what animals do in winter — sleep, change their fur, fly away.'],
        ['{name} knows the order of the months: the game had tasks like {ex1}', 'Ask: “Which month comes after March? And before September?”', 'Ask: “How many months are there in a year, and in each season?”', 'Do it together: learn a rhyme or a song about the months together.', 'A topic to talk about: which fruit and vegetables ripen in different seasons.'],
        ['At levels {from}–{to}, {name} learned to see how the year changes.', 'Ask: “What was the most interesting part of Seasons and Months this week?”', 'Ask: “What would you like to do next summer?”', 'Do it together: plant a bulb or a seed and note how it grows month by month.', 'A topic to talk about: why some countries have no winter.'],
      ],
      pl: [
        ['Na poziomach {from}–{to} {name} [poznawał|poznawała] pory roku i miesiące, na przykład: {ex1}', 'Proszę zapytać: „Jaka jest teraz pora roku i skąd to wiesz?”', 'Proszę zapytać: „Którą porę roku lubisz najbardziej i dlaczego?”', 'Razem: na spacerze poszukajcie oznak pory roku — liści, śniegu, pąków, ptaków.', 'Temat do rozmowy: dlaczego zimą jest zimno, a latem ciepło.'],
        ['{name} [układał|układała] miesiące po kolei i [szukał|szukała] oznak pór roku, jednym z zadań było: {ex2}', 'Proszę zapytać: „W którym miesiącu masz urodziny? Jaka to pora roku?”', 'Proszę zapytać: „Co zmienia się w przyrodzie wiosną?”', 'Razem: zróbcie kalendarz rodziny — zaznaczcie urodziny i święta według miesięcy.', 'Temat do rozmowy: jakie święta obchodzi się w różnych porach roku.'],
        ['W tym tygodniu {name} [wędrował|wędrowała] przez pory roku na poziomach {from}–{to}.', 'Proszę zapytać: „Opowiedz o zadaniu z gry: {ex1}”', 'Proszę zapytać: „Co zakładamy zimą, a co latem?”', 'Razem: narysujcie jedno drzewo cztery razy — zimą, wiosną, latem i jesienią.', 'Temat do rozmowy: co robią zwierzęta zimą — śpią, zmieniają futro, odlatują.'],
        ['{name} zna już kolejność miesięcy: w grze były zadania takie jak {ex1}', 'Proszę zapytać: „Jaki miesiąc jest po marcu? A przed wrześniem?”', 'Proszę zapytać: „Ile miesięcy ma rok i ile przypada na każdą porę?”', 'Razem: nauczcie się razem wierszyka albo piosenki o miesiącach.', 'Temat do rozmowy: jakie owoce i warzywa dojrzewają w różnych porach roku.'],
        ['Na poziomach {from}–{to} {name} [uczył|uczyła] się widzieć, jak zmienia się rok.', 'Proszę zapytać: „Co było najciekawsze w „Porach roku i miesiącach” w tym tygodniu?”', 'Proszę zapytać: „Co [chciałbyś|chciałabyś] zrobić następnego lata?”', 'Razem: posadźcie cebulkę albo nasionko i zapisujcie, jak rośnie z miesiąca na miesiąc.', 'Temat do rozmowy: dlaczego w niektórych krajach nie ma zimy.'],
      ],
    },
    true,
  ),
};
