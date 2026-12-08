#!/usr/bin/env node
// Writes the letters that are not of the engagement programme — the weekly report, locked games, a begun demo, a plan bought, an inactive account, a
// change of the terms, a withdrawal, the owner's answer, a letter of the site's form — in three languages into pulsar-kids-mail-templates/email-templates/, in the look of
// mail-layout.mjs. Run after changing this file or the layout: node scripts/service-templates.mjs
import fs from 'node:fs';
import path from 'node:path';
import { C, FONT, OUT, PAY, button, card, gallery, h1, inCard, lines, manage, p, page, payCard, payLine, point, small } from './mail-layout.mjs';

const SUN = { edge: '#F59E0B', ground: '#FFFBEB' };
const SEA = { edge: '#0E9F8E', ground: '#ECFDF8' };

const WORDS = {
  uk: {
    cabinet: 'Відкрити кабінет батьків',
    digest: { title: 'Тиждень у Pulsar Kids', talk: 'Ідея для розмови з дитиною', why: 'Ви отримуєте цей лист, бо в кабінеті батьків Pulsar Kids увімкнено щотижневі звіти.' },
    locked: { title: 'Ігри, які цікавлять вашу дитину', intro: 'За останні дні дитина кілька разів відкривала ігри, яких немає у вашому плані:', after: 'Які ігри й можливості є в кожному плані, видно в кабінеті батьків.', button: 'Переглянути плани', why: 'Ви отримуєте цей лист, бо в «Розсилці» увімкнено повідомлення про закриті ігри.' },
    demo: {
      title: 'Демо відкрито — усі ігри на 7 днів',
      intro: 'Демо-доступ для <strong>{{{USER_EMAIL}}}</strong> вже працює. На перші 7 днів відкриті всі ігри, а далі безкоштовно залишаться базові ігри (15 хв/день) — без картки і без пароля.',
      open: 'Відкрити кабінет і&nbsp;гру&nbsp;→',
      how: 'Як влаштовано ваше демо',
      week: ['Дні 1–7:', 'відкриті всі ігри в усіх галактиках, 15 хв гри на день, прогрес дитини зберігається.'],
      after: ['З 8-го дня:', 'безкоштовно залишаються базові ігри без обмеження по днях.'],
      try: 'Спробуйте ці інтерактивні завдання вже сьогодні:',
      tasks: {
        oceans: ['Водойми на глобусі', 'Знайти океан, море, річку чи озеро на справжньому глобусі.'],
        maze: ['Числовий лабіринт', 'Пробігти лабіринтом лише по прикладах, у яких виходить потрібне число.'],
        mul: ['Множення', 'Множити числа й крок за кроком підкорити таблицю множення.'],
      },
      taskAlt: 'Екран гри',
      points: [
        ['time', 'Комфортний час гри задаєте ви', 'Ви самі обираєте денний ліміт для кожної дитини, а пісочний годинник м’яко завершує гру без сліз.'],
        ['children', 'До 3 дітей + сімейні цілі', 'У кожної дитини свій профіль, стартовий рівень, прогрес і справжні домашні нагороди за зібрані ключі.'],
        ['calendar', 'П’ятничний звіт прогресу та всі ігри завжди', 'Щоп’ятниці на пошту приходить детальний підсумок: що дитина засвоїла, а що варто повторити.'],
      ],
      plan: 'План «Сімейний» Pulsar Kids',
      planText: 'Збережіть повний доступ до всіх ігор і налаштувань контролю часу після демо-тижня. Перед оплатою підтвердимо пошту 6-значним кодом — увесь прогрес дитини залишиться з нею. Скасувати можна в 2 кліки.',
      stays: 'Безкоштовний базовий набір ігор лишається з вами без оплати.',
      team: 'Команда Pulsar Kids',
      foot: 'Це були не ви? Просто проігноруйте лист — без підтвердження акаунт видалиться автоматично за 30 днів без активності.',
    },
    planWelcome: { what: 'Що тепер відкрито вашій родині', receipts: 'Рахунки й квитанції про оплату надсилає Stripe окремими листами.', team: 'Команда Pulsar Kids' },
    manage: 'Керувати листами або відписатися',
    account: 'Це повідомлення про ваш акаунт; воно надходить незалежно від увімкнених розсилок.',
    open: 'Відкрити кабінет',
    read: 'Прочитати повний текст',
    withdrawal: ['Ми отримали вашу відмову від договору', 'Підтверджуємо: <b>{{{RECEIVED_AT}}}</b> ми отримали вашу заяву про відмову від договору — {{{CONTRACT}}}, акаунт {{{USER_EMAIL}}}.', 'Заява: «Я відмовляюся від договору: {{{CONTRACT}}}».', 'Підписку припинено одразу. Акаунт, профілі дітей і весь їхній прогрес видалено.', 'Якщо ви цього не робили або маєте питання, відповідайте на цей лист чи пишіть на hello@pulsarkids.com.'],
  },
  en: {
    cabinet: 'Open the parents’ area',
    digest: { title: 'A week in Pulsar Kids', talk: 'Something to talk about', why: 'You are receiving this email because weekly reports are switched on in the Pulsar Kids parents’ area.' },
    locked: { title: 'Games your child is interested in', intro: 'Over the last days your child has opened games that are not in your plan several times:', after: 'The parents’ area shows which games and features each plan has.', button: 'See the plans', why: 'You get this email because notices about locked games are on in “Emails”.' },
    demo: {
      title: 'Your demo is open — every game for 7 days',
      intro: 'Demo access for <strong>{{{USER_EMAIL}}}</strong> already works. For the first 7 days every game is open, and after that the basic games stay free (15 min a day) — no card and no password.',
      open: 'Open the parents’ area and the&nbsp;game&nbsp;→',
      how: 'How your demo works',
      week: ['Days 1–7:', 'every game in every galaxy is open, 15 minutes of play a day, your child’s progress is saved.'],
      after: ['From day 8:', 'the basic games stay free, with no limit on the number of days.'],
      try: 'Try these interactive tasks today:',
      tasks: {
        oceans: ['Waters on the globe', 'Find an ocean, a sea, a river or a lake on a real globe.'],
        maze: ['Number maze', 'Run through the maze only on the problems that make the number asked for.'],
        mul: ['Multiplication', 'Multiply numbers and conquer the times table step by step.'],
      },
      taskAlt: 'A screen of the game',
      points: [
        ['time', 'You set a comfortable play time', 'You choose the daily limit for each child, and the hourglass ends the game gently, with no tears.'],
        ['children', 'Up to 3 children + family goals', 'Each child has their own profile, starting level, progress and real home rewards for the keys they collect.'],
        ['calendar', 'The Friday progress report and every game, always', 'Every Friday a detailed summary comes by email: what your child has learnt and what is worth repeating.'],
      ],
      plan: 'The Pulsar Kids Family plan',
      planText: 'Keep full access to every game and to the play-time settings after the demo week. Before paying we confirm your email with a 6-digit code — all your child’s progress stays with it. You can cancel in 2 clicks.',
      stays: 'The free set of basic games stays with you, no payment needed.',
      team: 'The Pulsar Kids team',
      foot: 'Wasn’t you? Just ignore this email — without confirmation the account is deleted automatically after 30 days of no activity.',
    },
    planWelcome: { what: 'What your family has now', receipts: 'Invoices and payment receipts come from Stripe in separate emails.', team: 'The Pulsar Kids team' },
    manage: 'Manage emails or unsubscribe',
    account: 'This is a message about your account, sent whatever mailings are switched on.',
    open: 'Open the parents’ area',
    read: 'Read the full text',
    withdrawal: ['We have received your withdrawal from the contract', 'We confirm that on <b>{{{RECEIVED_AT}}}</b> we received your notice of withdrawal from the contract — {{{CONTRACT}}}, account {{{USER_EMAIL}}}.', 'Notice: “I withdraw from the contract: {{{CONTRACT}}}.”', 'The subscription has ended at once. The account, the children’s profiles and all their progress have been deleted.', 'If you did not do this, or have a question, reply to this email or write to hello@pulsarkids.com.'],
  },
  pl: {
    cabinet: 'Otwórz panel rodzica',
    digest: { title: 'Tydzień w Pulsar Kids', talk: 'Pomysł na rozmowę z dzieckiem', why: 'Otrzymujesz tę wiadomość, ponieważ w panelu rodzica Pulsar Kids włączone są cotygodniowe raporty.' },
    locked: { title: 'Gry, które interesują Twoje dziecko', intro: 'W ostatnich dniach dziecko kilka razy otwierało gry, których nie ma w Twoim planie:', after: 'W panelu rodzica widać, jakie gry i możliwości ma każdy plan.', button: 'Zobacz plany', why: 'Otrzymujesz tę wiadomość, bo w powiadomieniach włączone są wiadomości o zamkniętych grach.' },
    demo: {
      title: 'Demo otwarte — wszystkie gry przez 7 dni',
      intro: 'Dostęp demo dla <strong>{{{USER_EMAIL}}}</strong> już działa. Przez pierwsze 7 dni otwarte są wszystkie gry, a potem za darmo zostaną gry podstawowe (15 min dziennie) — bez karty i bez hasła.',
      open: 'Otwórz panel rodzica i&nbsp;grę&nbsp;→',
      how: 'Jak działa Państwa demo',
      week: ['Dni 1–7:', 'otwarte są wszystkie gry we wszystkich galaktykach, 15 minut gry dziennie, postępy dziecka są zapisywane.'],
      after: ['Od 8. dnia:', 'za darmo zostają gry podstawowe, bez limitu dni.'],
      try: 'Wypróbujcie te interaktywne zadania już dziś:',
      tasks: {
        oceans: ['Wody na globusie', 'Odnaleźć ocean, morze, rzekę czy jezioro na prawdziwym globusie.'],
        maze: ['Liczbowy labirynt', 'Przebiec labirynt tylko po przykładach, w których wychodzi podana liczba.'],
        mul: ['Mnożenie', 'Mnożyć liczby i krok po kroku podbić tabliczkę mnożenia.'],
      },
      taskAlt: 'Ekran gry',
      points: [
        ['time', 'Wygodny czas gry ustalają Państwo', 'Sami wybierają Państwo dzienny limit dla każdego dziecka, a klepsydra łagodnie kończy grę, bez łez.'],
        ['children', 'Do 3 dzieci + rodzinne cele', 'Każde dziecko ma własny profil, poziom początkowy, postępy i prawdziwe domowe nagrody za zebrane klucze.'],
        ['calendar', 'Piątkowy raport postępów i wszystkie gry zawsze', 'W każdy piątek na e-mail przychodzi szczegółowe podsumowanie: czego dziecko się nauczyło, a co warto powtórzyć.'],
      ],
      plan: 'Plan Rodzinny Pulsar Kids',
      planText: 'Zachowajcie pełny dostęp do wszystkich gier i ustawień czasu gry po tygodniu demo. Przed płatnością potwierdzimy adres e-mail 6-cyfrowym kodem — wszystkie postępy dziecka zostaną przy nim. Anulować można w 2 kliknięciach.',
      stays: 'Darmowy zestaw gier podstawowych zostaje z Państwem bez płatności.',
      team: 'Zespół Pulsar Kids',
      foot: 'To nie Państwo? Wystarczy zignorować tę wiadomość — bez potwierdzenia konto zostanie usunięte automatycznie po 30 dniach bez aktywności.',
    },
    planWelcome: { what: 'Co jest teraz otwarte dla Państwa rodziny', receipts: 'Faktury i potwierdzenia płatności Stripe wysyła w osobnych wiadomościach.', team: 'Zespół Pulsar Kids' },
    manage: 'Zarządzaj wiadomościami lub wypisz się',
    account: 'To wiadomość o Państwa koncie; wysyłamy ją niezależnie od włączonych powiadomień.',
    open: 'Otwórz panel rodzica',
    read: 'Przeczytaj pełny tekst',
    withdrawal: ['Otrzymaliśmy Twoje odstąpienie od umowy', 'Potwierdzamy: <b>{{{RECEIVED_AT}}}</b> otrzymaliśmy Twoje oświadczenie o odstąpieniu od umowy — {{{CONTRACT}}}, konto {{{USER_EMAIL}}}.', 'Oświadczenie: „Odstępuję od umowy: {{{CONTRACT}}}”.', 'Subskrypcja zakończyła się od razu. Konto, profile dzieci i wszystkie ich postępy zostały usunięte.', 'Jeśli to nie Ty lub masz pytanie, odpowiedz na ten e-mail albo napisz na hello@pulsarkids.com.'],
  },
};

const LETTERS = {
  'WEEKLY_REPORT-digest': (w) => ({
    body: [h1(w.digest.title), lines('INTRO'), card('', inCard('{{{STORY}}}')), card('{{{FOCUS_TITLE}}}', inCard('{{{FOCUS}}}'), SUN), card(w.digest.talk, inCard('{{{TALK}}}'), SEA), button('CABINET_URL', w.cabinet), p('{{{NUMBERS}}}', ` margin:0; font-size:14px; line-height:1.7; white-space:pre-line; color:${C.soft};`)],
    foot: manage(w.digest.why, w.manage),
  }),
  'LOCKED_GAMES-evening': (w) => ({ body: [h1(w.locked.title), p(w.locked.intro), card('', inCard('{{{GAMES}}}')), p(w.locked.after), button('PLANS_URL', w.locked.button)], foot: manage(w.locked.why, w.manage) }),
  // The demo: the way in first, how the demo goes (every game for a week, then the free plan's), three tasks, Family with its own button.
  // Family's badge and button are variables: its free days come from Stripe (none — no word of a trial).
  'DEMO-started': (w, lang, d = w.demo) => ({
    body: [
      h1(d.title),
      p(d.intro),
      button('CABINET_URL', d.open),
      card(d.how, inCard(`<strong>${d.week[0]}</strong> ${d.week[1]}\n<strong>${d.after[0]}</strong> ${d.after[1]}`)),
      p(`<strong>${d.try}</strong>`, ' margin:8px 0 12px 0;'),
      gallery(Object.entries(d.tasks).map(([name, [title, text]]) => ({ title, text, picture: `${name}-${lang}`, alt: `${d.taskAlt}: ${title}` })), 'CABINET_URL'),
      ...d.points.map(([icon, title, text]) => point(icon, title, text)),
      payCard(`<p style="margin:0 0 10px 0;"><span style="display:inline-block; background-color:${PAY.pill}; color:${PAY.onGold}; font-family:${FONT}; font-size:13px; font-weight:800; line-height:1.3; padding:4px 12px; border-radius:999px;">{{{TRIAL_BADGE}}}</span></p>
<p style="margin:0 0 6px 0; font-family:${FONT}; font-size:19px; font-weight:800; line-height:1.3; color:${PAY.ink};">${d.plan}</p>
${payLine(d.planText)}
${button('UPGRADE_URL', '{{{UPGRADE_BUTTON}}}&nbsp;→', '14px 0 0 0')}`),
      small(d.stays),
      p(d.team, ` margin:18px 0 0 0; font-weight:700; color:${C.title};`),
    ],
    foot: manage(d.foot, w.manage),
  }),
  // A plan bought or changed: what it opens, as the plan's card of the prices page says it (Stripe's catalogue, FEATURES),
  // its trial if it has one (TRIAL, else empty). Invoices and receipts are Stripe's own letters.
  'PLAN_WELCOME-new-plan': (w) => ({
    body: [h1('{{{TITLE}}}'), lines('INTRO'), card(w.planWelcome.what, inCard('{{{FEATURES}}}')), lines('TRIAL'), button('CABINET_URL', w.open), small(w.planWelcome.receipts), p(w.planWelcome.team, ` margin:18px 0 0 0; font-weight:700; color:${C.title};`)],
    foot: manage(w.account, w.manage),
  }),
  'INACTIVE-account-deletion': (w) => ({ body: [h1('{{{TITLE}}}'), lines('BODY'), card('', inCard('{{{KEEP}}}')), button('CABINET_URL', w.open)], foot: manage(w.account, w.manage) }),
  'NOTICE-terms-change': (w) => ({ body: [h1('{{{TITLE}}}'), lines('TEXT'), lines('FROM'), card('', inCard('{{{RIGHT}}}')), button('PAGE_URL', w.read)], foot: manage(w.account, w.manage) }),
  // The owner's own answer from the admin's «Пошта»: their words (TEXT) in our look; a reply, not a mailing.
  'OWNER_ANSWER-reply': (w) => ({ body: [lines('TEXT'), p(w.planWelcome.team, ` margin:18px 0 0 0; font-weight:700; color:${C.title};`)], foot: '' }),
  // A letter of the site's form «Написати нам», to the owner's mailbox: the message, then who wrote and how (DETAILS).
  'SITE_LETTER-to-owner': () => ({ body: [h1('{{{TITLE}}}'), card('', inCard('{{{TEXT}}}')), lines('DETAILS', ` font-size:13px; line-height:1.5; color:${C.soft};`)], foot: '' }),
  'WITHDRAWAL-receipt': ({ withdrawal: [title, received, notice, ended, ask] }) => ({ body: [h1(title), p(received), card('', inCard(notice)), p(ended), p('{{{REFUND}}}'), small(ask)], foot: '' }),
};

for (const [name, letter] of Object.entries(LETTERS)) {
  for (const [lang, w] of Object.entries(WORDS)) {
    const { body, foot } = letter(w, lang);
    fs.writeFileSync(path.join(OUT, lang, `${name}.html`), page(lang, body, foot));
  }
}
console.log(`${Object.keys(LETTERS).length * Object.keys(WORDS).length} templates → pulsar-kids-mail-templates/email-templates/<lang>/`);
