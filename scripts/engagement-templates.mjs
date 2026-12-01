#!/usr/bin/env node
// Writes the engagement programme's letters (days 0, 1, 3, 7, 14; from day 1 on in two wordings: `played` — the family
// plays, `new` — it has not begun) in three languages into pulsar-kids-mail-templates/resend/, in the look of
// mail-layout.mjs: one thought, its points as cards, one button; days 7 and 14 carry the two periods of Family, day 1
// three tasks of the real game (scripts/mail-tasks.mjs).
// The fixed words are here; what changes from family to family comes from the API as {{{VARIABLES}}}
// (mail/service/EngagementService, texts mail.engagement.* in messages_<lang>.properties).
// Run after changing this file: node scripts/engagement-templates.mjs — then «Шаблони листів» in deploy.sh.
import fs from 'node:fs';
import path from 'node:path';
import { C, FONT, OUT, button, card, gallery, inCard, link, manage, p, page, period, point, small } from './mail-layout.mjs';

const WORDS = {
  uk: {
    open: 'Відкрити гру',
    go: 'Продовжити гру',
    see: 'Подивитися план',
    year: 'Обрати рік',
    month: 'Обрати місяць',
    welcome: 'Вітаємо у Pulsar Kids! Акаунт готовий, і сьогодні можна зіграти першу гру.',
    together: 'Найкраще почати разом: хай дитина сама вибере гру, а ви побудьте поруч 10 хвилин.',
    bye: 'Коли час спливає, гра сама м’яко прощається.',
    help: 'Щось незрозуміло? Просто дайте відповідь на цей лист.',
    mistake: 'Можливо, ви помітили: після помилки гра показує підказку. Не вийшло ще раз, і підказка стає конкретнішою. Пропущене завдання повертається наприкінці рівня.',
    points: { hint: ['Помилка = підказка', 'Помилитися тут безпечно: гра підказує, а пропущене завдання повертається наприкінці рівня.'], time: ['Власний ліміт часу'], games: ['Більше ігор'], children: ['Для кожної дитини'], weekly: ['П’ятничний звіт', 'Щоп’ятниці приходить лист про те, що дитина встигла за тиждень.'] },
    tasksTitle: 'Ось три завдання зі справжньої гри:',
    tasks: {
      shop: ['Магазин', 'Скласти на тацю рівно стільки, скільки коштує річ. Підказка — скарбничка, яку треба наповнити рівно до риски.'],
      mixer: ['Змішувач Кольорів', 'Змішати фарби, щоб вийшов потрібний колір. Підказка показує, які фарби знадобляться.'],
      mystery: ['Видатні Постаті', 'Відкрити валізу мандрівника й за трьома речами здогадатися, чия вона. Підказка додає ще одну ознаку.'],
    },
    taskAlt: 'Екран гри',
    choose: 'Відкрити гру та обрати план →',
    freeStays: 'План «Безкоштовний» лишається з вами, грати можна вже зараз.',
    ask: 'Спробуйте сьогодні одне запитання після гри: <strong>«Як ти здогадався чи здогадалася?»</strong> Пояснюючи, дитина ще раз проходить свою думку.',
    ready: 'Ваш акаунт готовий, лишилося зіграти перший рівень.',
    steps: ['Відкрийте гру на телефоні, планшеті чи комп’ютері.', 'Додайте дитину, якщо її профілю ще немає.', 'Дайте їй самій вибрати гру.'],
    install: 'Встановлювати нічого не треба. Не виходить увійти? Напишіть у відповідь, допоможемо.',
    late: 'Минуло кілька днів, а першої гри ще не було.',
    read: 'Ми читаємо кожну відповідь.',
    orFree: 'Або відкрийте гру безкоштовно',
    remind: 'Нагадуємо про план «Сімейний»:',
    stays: 'Якщо «Безкоштовного» вам досить, він лишається з вами.',
    last: 'Це останній лист серії. Дякуємо, що ви з нами!',
    lastNew: 'Це останній лист серії. Акаунт лишається з вами.',
    all: 'Хочете одразу все? Ось план «Сімейний»:',
    sign: 'Команда Pulsar Kids',
    answers: { NO_TIME: 'Не було часу', NO_SIGN_IN: 'Не вдалося увійти', NO_GAME: 'Не знайшли гру для свого віку', NOT_NOW: 'Поки неактуально', OTHER: 'Інше', FREE_ENOUGH: 'Вистачає безкоштовного', TOO_EXPENSIVE: 'Задорого', STILL_LOOKING: 'Ще придивляємося', MISSING: 'Бракує чогось' },
    why: 'Ви отримуєте цей лист, бо в «Розсилці» увімкнено поради та спеціальні пропозиції.',
    manage: 'Керувати листами або відписатися',
  },
  en: {
    open: 'Open the game',
    go: 'Keep playing',
    see: 'See the plan',
    year: 'Choose a year',
    month: 'Choose a month',
    welcome: 'Welcome to Pulsar Kids! Your account is ready, and the first game can be played today.',
    together: 'It is best to start together: let your child pick a game and stay close for 10 minutes.',
    bye: 'When time is up, the game gently says goodbye by itself.',
    help: 'Something unclear? Just reply to this email.',
    mistake: 'You may have noticed: after a mistake the game shows a hint. If it still does not work out, the hint becomes more exact. A skipped task comes back at the end of the level.',
    points: { hint: ['A mistake = a hint', 'Mistakes are safe here: the game gives a hint, and a skipped task comes back at the end of the level.'], time: ['Your own time limit'], games: ['More games'], children: ['For every child'], weekly: ['The Friday report', 'Every Friday a letter tells what your child did that week.'] },
    tasksTitle: 'Here are three tasks from the real game:',
    tasks: {
      shop: ['The Shop', 'Put exactly what the thing costs on the tray. The hint is a money box to fill exactly up to its line.'],
      mixer: ['Color Mixer', 'Mix paints to get the colour asked for. The hint shows which paints are needed.'],
      mystery: ['Great People', 'Open the traveller’s case and work out from three things whose it is. The hint adds one more sign.'],
    },
    taskAlt: 'A screen of the game',
    choose: 'Open the game & choose a plan →',
    freeStays: 'The Free plan stays with you, you can play right now.',
    ask: 'Try one question after the game today: <strong>“How did you figure it out?”</strong> Explaining it, a child walks through their own thought once more.',
    ready: 'Your account is ready; the first level is waiting.',
    steps: ['Open the game on a phone, a tablet or a computer.', 'Add your child if there is no profile yet.', 'Let them pick a game.'],
    install: 'There is nothing to install. Trouble signing in? Reply to this email and we will help.',
    late: 'A few days have passed, and the first game has not been played yet.',
    read: 'We read every answer.',
    orFree: 'Or open the game for free',
    remind: 'A reminder about the Family plan:',
    stays: 'If Free is enough for you, it stays with you.',
    last: 'This is the last letter of the series. Thank you for being with us!',
    lastNew: 'This is the last letter of the series. Your account stays with you.',
    all: 'Would you like everything at once? Here is the Family plan:',
    sign: 'The Pulsar Kids team',
    answers: { NO_TIME: 'No time yet', NO_SIGN_IN: 'Could not sign in', NO_GAME: 'No game for our age', NOT_NOW: 'Not relevant now', OTHER: 'Something else', FREE_ENOUGH: 'Free is enough', TOO_EXPENSIVE: 'Too expensive', STILL_LOOKING: 'Still looking', MISSING: 'Something is missing' },
    why: 'You get this letter because tips and special offers are on in your email settings.',
    manage: 'Manage emails or unsubscribe',
  },
  pl: {
    open: 'Otwórz grę',
    go: 'Graj dalej',
    see: 'Zobacz plan',
    year: 'Wybieram rok',
    month: 'Wybieram miesiąc',
    welcome: 'Witamy w Pulsar Kids! Konto jest gotowe i już dziś można zagrać w pierwszą grę.',
    together: 'Najlepiej zacząć razem: niech dziecko samo wybierze grę, a Państwo pobądźcie obok przez 10 minut.',
    bye: 'Gdy czas mija, gra sama łagodnie się żegna.',
    help: 'Coś jest niejasne? Wystarczy odpowiedzieć na ten list.',
    mistake: 'Może Państwo zauważyli: po błędzie gra pokazuje podpowiedź. Jeśli znów się nie uda, podpowiedź staje się dokładniejsza. Pominięte zadanie wraca pod koniec poziomu.',
    points: { hint: ['Błąd = podpowiedź', 'Pomyłka jest tu bezpieczna: gra podpowiada, a pominięte zadanie wraca pod koniec poziomu.'], time: ['Własny limit czasu'], games: ['Więcej gier'], children: ['Dla każdego dziecka'], weekly: ['Piątkowy raport', 'W każdy piątek przychodzi list o tym, co dziecko zrobiło w tym tygodniu.'] },
    tasksTitle: 'Oto trzy zadania z prawdziwej gry:',
    tasks: {
      shop: ['Sklep', 'Położyć na tacy dokładnie tyle, ile kosztuje rzecz. Podpowiedź to skarbonka, którą trzeba napełnić dokładnie do kreski.'],
      mixer: ['Mieszalnik Kolorów', 'Zmieszać farby, żeby wyszedł potrzebny kolor. Podpowiedź pokazuje, które farby będą potrzebne.'],
      mystery: ['Wybitne postaci', 'Otworzyć walizkę podróżnika i po trzech rzeczach odgadnąć, czyja jest. Podpowiedź dodaje jeszcze jedną cechę.'],
    },
    taskAlt: 'Ekran gry',
    choose: 'Otwórz grę i wybierz plan →',
    freeStays: 'Plan Darmowy zostaje z Państwem, grać można już teraz.',
    ask: 'Proszę spróbować dziś po grze jednego pytania: <strong>„Jak na to wpadłeś albo wpadłaś?”</strong> Wyjaśniając, dziecko jeszcze raz przechodzi własny tok myślenia.',
    ready: 'Konto jest gotowe, czeka pierwszy poziom.',
    steps: ['Proszę otworzyć grę na telefonie, tablecie lub komputerze.', 'Dodać dziecko, jeśli nie ma jeszcze profilu.', 'Pozwolić mu samemu wybrać grę.'],
    install: 'Niczego nie trzeba instalować. Nie udaje się zalogować? Proszę odpisać, pomożemy.',
    late: 'Minęło kilka dni, a pierwszej gry jeszcze nie było.',
    read: 'Czytamy każdą odpowiedź.',
    orFree: 'Albo otwórz grę za darmo',
    remind: 'Przypominamy o planie Rodzinnym:',
    stays: 'Jeśli plan Darmowy wystarcza, zostaje z Państwem.',
    last: 'To ostatni list z serii. Dziękujemy, że są Państwo z nami!',
    lastNew: 'To ostatni list z serii. Konto zostaje z Państwem.',
    all: 'A może wszystko od razu? Oto plan Rodzinny:',
    sign: 'Zespół Pulsar Kids',
    answers: { NO_TIME: 'Nie było czasu', NO_SIGN_IN: 'Nie udało się zalogować', NO_GAME: 'Brak gry dla naszego wieku', NOT_NOW: 'Na razie nieaktualne', OTHER: 'Inne', FREE_ENOUGH: 'Darmowy wystarcza', TOO_EXPENSIVE: 'Za drogo', STILL_LOOKING: 'Jeszcze się rozglądamy', MISSING: 'Czegoś brakuje' },
    why: 'Otrzymują Państwo ten list, bo w ustawieniach wysyłki włączone są porady i oferty specjalne.',
    manage: 'Zarządzaj listami lub zrezygnuj',
  },
};

// ---------------------------------------------------------------------------------------------------------------
// The blocks of the programme.
// ---------------------------------------------------------------------------------------------------------------
const steps = (items) => card('', `<ol style="margin:0; padding:0 0 0 22px; font-family:${FONT}; font-size:16px; line-height:1.6; color:${C.text};">${items.map((one) => `<li style="margin:0 0 4px 0;">${one}</li>`).join('')}</ol>`);
const says = (w, name, icon, text = w.points[name][1]) => point(icon, w.points[name][0], text);
const offer = (w) => [period('YEAR', w.year), period('MONTH', w.month), small('{{{NOTE}}}')];
const tasks = (w, lang) => gallery(Object.entries(w.tasks).map(([name, [title, text]]) => ({ title, text, picture: `${name}-${lang}`, alt: `${w.taskAlt}: ${title}` })));

/** The question: an answer is a link to the page where it is sent — a scanner that opens links answers nothing. */
const question = (w, answers) => [
  p('<strong>{{{ASK}}}</strong>', ' margin-bottom:10px;'),
  `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 14px 0;">${answers
    .map((one) => `<tr><td style="padding:0 0 8px 0;"><a href="{{{ANSWER_${one}}}}" target="_blank" style="display:block; border:1px solid #C4B5FD; border-radius:12px; padding:13px 16px; font-family:${FONT}; font-size:16px; line-height:1.3; color:${C.link}; text-decoration:none;">${w.answers[one]}</a></td></tr>`)
    .join('')}</table>`,
];
/** Under the question, apart from it: the way to the game and the plans. */
const onward = (w) => card('', `${button('BUTTON_URL', w.choose, '0 0 10px 0')}\n${p(w.freeStays, ` margin:0; font-size:13px; line-height:1.5; color:${C.soft};`)}`, { edge: C.sun, ground: C.box });
const sign = (w) => p(w.sign, ` margin:0; color:${C.title};`);

// ---------------------------------------------------------------------------------------------------------------
// The letters.
// ---------------------------------------------------------------------------------------------------------------
const LETTERS = {
  zero: (w) => [p(w.welcome), p(w.together), says(w, 'hint', 'hint'), point('time', '{{{PLAN}}}', w.bye), button('BUTTON_URL', w.open, '18px 0 22px 0'), p(w.help), sign(w)],
  'one-played': (w, lang) => [p('{{{INTRO}}}'), p(w.mistake), p(`<strong>${w.tasksTitle}</strong>`, ' margin-bottom:12px;'), tasks(w, lang), card('', inCard(w.ask)), button('BUTTON_URL', w.go), sign(w)],
  'one-new': (w) => [p(w.ready), steps(w.steps), button('BUTTON_URL', w.open), p(w.install), sign(w)],
  'three-played': (w) => [says(w, 'time', 'time', '{{{INTRO}}}'), says(w, 'games', 'play', '{{{GAMES}}}'), says(w, 'children', 'children', '{{{CHILDREN}}}'), says(w, 'weekly', 'calendar'), button('BUTTON_URL', w.see, '18px 0 22px 0'), sign(w)],
  'three-new': (w) => [p(w.late), question(w, ['NO_TIME', 'NO_SIGN_IN', 'NO_GAME', 'NOT_NOW', 'OTHER']), onward(w), p(w.read), sign(w)],
  'seven-played': (w) => [p('{{{INTRO}}}'), offer(w), sign(w)],
  'seven-new': (w) => [p('{{{INTRO}}}'), offer(w), p(link('PLAY_URL', w.orFree)), sign(w)],
  'fourteen-played': (w) => [p(w.remind), offer(w), p(w.stays), question(w, ['FREE_ENOUGH', 'TOO_EXPENSIVE', 'STILL_LOOKING', 'MISSING']), p(w.last), sign(w)],
  'fourteen-new': (w) => [p('{{{PLAN}}}'), button('BUTTON_URL', w.open), p(w.all), offer(w), p(w.lastNew), sign(w)],
};

for (const file of fs.readdirSync(OUT)) if (/^engagement-day-.*\.html$/.test(file)) fs.unlinkSync(path.join(OUT, file));
let written = 0;
for (const [name, body] of Object.entries(LETTERS)) {
  for (const [lang, w] of Object.entries(WORDS)) {
    fs.writeFileSync(path.join(OUT, `engagement-day-${name}.${lang}.html`), page(lang, body(w, lang), manage(w.why, w.manage)));
    written++;
  }
}
console.log(`${written} templates → pulsar-kids-mail-templates/resend/engagement-day-*.html`);
