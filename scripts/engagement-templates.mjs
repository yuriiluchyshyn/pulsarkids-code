#!/usr/bin/env node
// Writes the engagement programme's letters (days 0, 1, 3, 7, 14; from day 1 on in two wordings: `played` — the family
// plays, `new` — it has not begun) in three languages into pulsar-kids-mail-templates/resend/ from one layout: a plain
// letter — one column, one thought, one button; days 7 and 14 carry the two periods of Family.
// The fixed words are here; what changes from family to family comes from the API as {{{VARIABLES}}}
// (mail/service/EngagementService, texts mail.engagement.* in messages_<lang>.properties).
// Run after changing this file: node scripts/engagement-templates.mjs — then «Шаблони листів» in deploy.sh.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'pulsar-kids-mail-templates', 'resend');
const ICONS = 'https://pulsarkids.com/brand/mail/';
const C = { page: '#FFFFFF', box: '#F8F7FC', line: '#E9E5F5', title: '#1E1B4B', text: '#374151', soft: '#6B7280', accent: '#7C3AED', link: '#6D28D9' };
const FONT = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

const WORDS = {
  uk: {
    open: 'Відкрити гру',
    go: 'Продовжити гру',
    see: 'Подивитися план',
    year: 'Обрати рік',
    month: 'Обрати місяць',
    welcome: 'Вітаємо у Pulsar Kids! Акаунт готовий, і сьогодні можна зіграти першу гру.',
    together: 'Найкраще почати разом: хай дитина сама вибере гру, а ви побудьте поруч 10 хвилин. Помилитися тут безпечно: гра дасть підказку.',
    bye: 'Коли час спливає, гра сама м’яко прощається.',
    help: 'Щось незрозуміло? Просто дайте відповідь на цей лист.',
    mistake: 'Можливо, ви помітили: після помилки гра показує підказку. Не вийшло ще раз, і підказка стає конкретнішою. Пропущене завдання повертається наприкінці рівня.',
    alt: 'Гра після помилки: підказки під прикладом',
    ask: 'Спробуйте сьогодні одне запитання після гри: <strong>«Як ти здогадався чи здогадалася?»</strong> Пояснюючи, дитина ще раз проходить свою думку.',
    ready: 'Ваш акаунт готовий, лишилося зіграти перший рівень.',
    steps: ['Відкрийте гру на телефоні, планшеті чи комп’ютері.', 'Додайте дитину, якщо її профілю ще немає.', 'Дайте їй самій вибрати гру.'],
    install: 'Встановлювати нічого не треба. Не виходить увійти? Напишіть у відповідь, допоможемо.',
    more: 'Ще в ньому:',
    weekly: 'щоп’ятниці лист про те, що дитина встигла за тиждень',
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
    together: 'It is best to start together: let your child pick a game and stay close for 10 minutes. Mistakes are safe here: the game gives a hint.',
    bye: 'When time is up, the game gently says goodbye by itself.',
    help: 'Something unclear? Just reply to this email.',
    mistake: 'You may have noticed: after a mistake the game shows a hint. If it still does not work out, the hint becomes more exact. A skipped task comes back at the end of the level.',
    alt: 'The game after a mistake: hints under the sum',
    ask: 'Try one question after the game today: <strong>“How did you figure it out?”</strong> Explaining it, a child walks through their own thought once more.',
    ready: 'Your account is ready; the first level is waiting.',
    steps: ['Open the game on a phone, a tablet or a computer.', 'Add your child if there is no profile yet.', 'Let them pick a game.'],
    install: 'There is nothing to install. Trouble signing in? Reply to this email and we will help.',
    more: 'It also has:',
    weekly: 'a letter every Friday about what your child did that week',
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
    together: 'Najlepiej zacząć razem: niech dziecko samo wybierze grę, a Państwo pobądźcie obok przez 10 minut. Pomyłka jest tu bezpieczna: gra daje podpowiedź.',
    bye: 'Gdy czas mija, gra sama łagodnie się żegna.',
    help: 'Coś jest niejasne? Wystarczy odpowiedzieć na ten list.',
    mistake: 'Może Państwo zauważyli: po błędzie gra pokazuje podpowiedź. Jeśli znów się nie uda, podpowiedź staje się dokładniejsza. Pominięte zadanie wraca pod koniec poziomu.',
    alt: 'Gra po błędzie: podpowiedzi pod działaniem',
    ask: 'Proszę spróbować dziś po grze jednego pytania: <strong>„Jak na to wpadłeś albo wpadłaś?”</strong> Wyjaśniając, dziecko jeszcze raz przechodzi własny tok myślenia.',
    ready: 'Konto jest gotowe, czeka pierwszy poziom.',
    steps: ['Proszę otworzyć grę na telefonie, tablecie lub komputerze.', 'Dodać dziecko, jeśli nie ma jeszcze profilu.', 'Pozwolić mu samemu wybrać grę.'],
    install: 'Niczego nie trzeba instalować. Nie udaje się zalogować? Proszę odpisać, pomożemy.',
    more: 'Ponadto:',
    weekly: 'w każdy piątek list o tym, co dziecko zrobiło w tym tygodniu',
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
// The blocks: tables and inline styles only.
// ---------------------------------------------------------------------------------------------------------------
const p = (text, style = '') => `<p style="margin:0 0 16px 0; font-family:${FONT}; font-size:16px; line-height:1.55; color:${C.text};${style}">${text}</p>`;
/** The game after a mistake (`scripts/mail-hint.mjs`): the only picture of the series. */
const picture = (lang, w) => `<p style="margin:0 0 18px 0;"><a href="{{{BUTTON_URL}}}" target="_blank"><img src="${ICONS}hint-${lang}.jpg" width="240" height="469" alt="${w.alt}" style="display:block; width:240px; height:auto; border-radius:18px;" /></a></p>`;
const list = (items, tag = 'ul') => `<${tag} style="margin:0 0 16px 0; padding:0 0 0 22px; font-family:${FONT}; font-size:16px; line-height:1.6; color:${C.text};">${items.map((one) => `<li style="margin:0 0 4px 0;">${one}</li>`).join('')}</${tag}>`;
const button = (url, text, margin = '6px 0 22px 0') => `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:${margin};"><tr><td>
<!--[if mso]><v:roundrect xmlns:v="urn:schemas-microsoft-com:vml" xmlns:w="urn:schemas-microsoft-com:office:word" href="{{{${url}}}}" style="height:46px;v-text-anchor:middle;width:230px;" arcsize="22%" stroke="f" fillcolor="${C.accent}"><w:anchorlock/><center style="color:#FFFFFF;font-family:sans-serif;font-size:16px;font-weight:bold;">${text}</center></v:roundrect><![endif]-->
<!--[if !mso]><!--><a href="{{{${url}}}}" target="_blank" class="cta" style="display:inline-block; background-color:${C.accent}; color:#FFFFFF; font-family:${FONT}; font-weight:700; font-size:16px; line-height:1.2; text-decoration:none; padding:14px 26px; border-radius:10px;">${text}</a><!--<![endif]-->
</td></tr></table>`;
const link = (url, text) => `<a href="{{{${url}}}}" target="_blank" style="color:${C.link}; text-decoration:underline;">${text}</a>`;

/** A period of Family: its name, the price, right under it the lowest price of 30 days (empty where it is not said), the price after. */
const period = (name, text) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 12px 0;"><tr><td bgcolor="${C.box}" style="background-color:${C.box}; border:1px solid ${C.line}; border-radius:12px; padding:16px 18px;">
<p style="margin:0 0 2px 0; font-family:${FONT}; font-size:16px; font-weight:700; line-height:1.4; color:${C.title};">{{{${name}_TITLE}}}</p>
<p style="margin:0; font-family:${FONT}; font-size:16px; line-height:1.45; color:${C.text};">{{{${name}_PRICE}}}</p>
<p style="margin:0; font-family:${FONT}; font-size:13px; line-height:1.45; color:${C.text};">{{{${name}_LOWEST}}}</p>
<p style="margin:0; font-family:${FONT}; font-size:13px; line-height:1.45; color:${C.soft};">{{{${name}_THEN}}}</p>
${button(`${name}_URL`, text, '12px 0 0 0')}
</td></tr></table>`;
const offer = (w) => [period('YEAR', w.year), period('MONTH', w.month), p('{{{NOTE}}}', ` margin-top:4px; font-size:13px; color:${C.soft};`)];

/** The question: an answer is a link to the page where it is sent — a scanner that opens links answers nothing. */
const question = (w, answers) => [
  p('<strong>{{{ASK}}}</strong>', ' margin-bottom:10px;'),
  `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 14px 0;">${answers
    .map((one) => `<tr><td style="padding:0 0 8px 0;"><a href="{{{ANSWER_${one}}}}" target="_blank" style="display:block; border:1px solid #C4B5FD; border-radius:10px; padding:12px 16px; font-family:${FONT}; font-size:16px; line-height:1.3; color:${C.link}; text-decoration:none;">${w.answers[one]}</a></td></tr>`)
    .join('')}</table>`,
];
const sign = (w) => p(w.sign, ` margin:0; color:${C.title};`);

const letter = (lang, w, body) => `<!DOCTYPE html>
<html lang="${lang}" xmlns="http://www.w3.org/1999/xhtml" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta http-equiv="X-UA-Compatible" content="IE=edge" />
  <meta name="x-apple-disable-message-reformatting" />
  <title>Pulsar Kids</title>
  <!--[if mso]><noscript><xml><o:OfficeDocumentSettings><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml></noscript><![endif]-->
  <style type="text/css">
    body, table, td, a { -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%; }
    table, td { mso-table-lspace: 0pt; mso-table-rspace: 0pt; }
    img { border: 0; outline: none; text-decoration: none; }
    body { margin: 0; padding: 0; width: 100% !important; background-color: ${C.page}; }
    @media only screen and (max-width: 480px) { .pad { padding: 18px 16px !important; } .cta { display: block !important; text-align: center !important; } }
  </style>
</head>
<body bgcolor="${C.page}" style="margin:0; padding:0; background-color:${C.page};">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${C.page}"><tr><td align="center">
    <!--[if mso]><table role="presentation" width="560" cellpadding="0" cellspacing="0" border="0" align="center"><tr><td><![endif]-->
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px; width:100%;">
      <tr><td class="pad" align="left" style="padding:24px 24px 28px 24px;">
        <a href="https://pulsarkids.com" target="_blank" style="text-decoration:none;"><table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 20px 0;"><tr>
          <td valign="middle" style="padding-right:8px;"><img src="${ICONS}planet.png" width="26" height="26" alt="" style="display:block; width:26px; height:26px;" /></td>
          <td valign="middle" style="font-family:${FONT}; font-size:17px; font-weight:800; line-height:1; color:${C.title};">Pulsar Kids</td>
        </tr></table></a>
${body.flat().join('\n')}
        <p style="margin:26px 0 0 0; padding:14px 0 0 0; border-top:1px solid ${C.line}; font-family:${FONT}; font-size:12px; line-height:1.5; color:${C.soft};">${w.why} <a href="{{{MANAGE_URL}}}" target="_blank" style="color:${C.link}; text-decoration:underline;">${w.manage}</a><br />Pulsar Kids, ul. Józefa Chełmońskiego 146/25, 31-348 Kraków, Poland · <a href="mailto:hello@pulsarkids.com" style="color:${C.soft};">hello@pulsarkids.com</a></p>
      </td></tr>
    </table>
    <!--[if mso]></td></tr></table><![endif]-->
  </td></tr></table>
</body>
</html>
`;

// ---------------------------------------------------------------------------------------------------------------
// The letters.
// ---------------------------------------------------------------------------------------------------------------
const LETTERS = {
  zero: (w) => [p(w.welcome), p(w.together), p(`{{{PLAN}}} ${w.bye}`), button('BUTTON_URL', w.open), p(w.help), sign(w)],
  'one-played': (w, lang) => [p('{{{INTRO}}}'), p(w.mistake), picture(lang, w), p(w.ask), button('BUTTON_URL', w.go), sign(w)],
  'one-new': (w) => [p(w.ready), list(w.steps, 'ol'), button('BUTTON_URL', w.open), p(w.install), sign(w)],
  'three-played': (w) => [p('{{{INTRO}}}'), p(w.more, ' margin-bottom:6px;'), list(['{{{GAMES}}}', '{{{CHILDREN}}}', w.weekly]), button('BUTTON_URL', w.see), sign(w)],
  'three-new': (w) => [p(w.late), question(w, ['NO_TIME', 'NO_SIGN_IN', 'NO_GAME', 'NOT_NOW', 'OTHER']), p(w.read), sign(w)],
  'seven-played': (w) => [p('{{{INTRO}}}'), offer(w), sign(w)],
  'seven-new': (w) => [p('{{{INTRO}}}'), offer(w), p(link('PLAY_URL', w.orFree)), sign(w)],
  'fourteen-played': (w) => [p(w.remind), offer(w), p(w.stays), question(w, ['FREE_ENOUGH', 'TOO_EXPENSIVE', 'STILL_LOOKING', 'MISSING']), p(w.last), sign(w)],
  'fourteen-new': (w) => [p('{{{PLAN}}}'), button('BUTTON_URL', w.open), p(w.all), offer(w), p(w.lastNew), sign(w)],
};

for (const file of fs.readdirSync(OUT)) if (/^engagement-day-.*\.html$/.test(file)) fs.unlinkSync(path.join(OUT, file));
let written = 0;
for (const [name, body] of Object.entries(LETTERS)) {
  for (const [lang, w] of Object.entries(WORDS)) {
    fs.writeFileSync(path.join(OUT, `engagement-day-${name}.${lang}.html`), letter(lang, w, body(w, lang)));
    written++;
  }
}
console.log(`${written} templates → pulsar-kids-mail-templates/resend/engagement-day-*.html`);
