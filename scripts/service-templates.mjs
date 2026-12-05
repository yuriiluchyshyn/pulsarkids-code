#!/usr/bin/env node
// Writes the letters that are not of the engagement programme — the weekly report, locked games, a begun demo, an inactive account, a
// change of the terms, a withdrawal — in three languages into pulsar-kids-mail-templates/resend/, in the look of
// mail-layout.mjs. Run after changing this file or the layout: node scripts/service-templates.mjs
import fs from 'node:fs';
import path from 'node:path';
import { C, OUT, button, card, h1, inCard, lines, manage, p, page, point, small } from './mail-layout.mjs';

const SUN = { edge: '#F59E0B', ground: '#FFFBEB' };
const SEA = { edge: '#0E9F8E', ground: '#ECFDF8' };

const WORDS = {
  uk: {
    cabinet: 'Відкрити кабінет батьків',
    digest: { title: 'Тиждень у Pulsar Kids', talk: 'Ідея для розмови з дитиною', why: 'Ви отримуєте цей лист, бо в кабінеті батьків Pulsar Kids увімкнено щотижневі звіти.' },
    locked: { title: 'Ігри, які цікавлять вашу дитину', intro: 'За останні дні дитина кілька разів відкривала ігри, яких немає у вашому плані:', after: 'Які ігри й можливості є в кожному плані, видно в кабінеті батьків.', button: 'Переглянути плани', why: 'Ви отримуєте цей лист, бо в «Розсилці» увімкнено повідомлення про закриті ігри.' },
    demo: {
      title: 'Ви обрали демо Pulsar Kids',
      intro: 'Ви (або хтось із вашою адресою) обрали демо Pulsar Kids. Гра вже відкрита: дитина може грати просто зараз.',
      what: 'Що є в демо',
      free: 'Безкоштовний план: 15 хвилин гри на день, один профіль дитини. Прогрес зберігається.',
      adds: 'Ось що додає платний план «Сімейний»:',
      points: [
        ['time', 'Час гри задаєте ви', 'Скільки грати щодня, вирішуєте ви в кабінеті батьків, а не ліміт демо.'],
        ['children', 'Для кожної дитини', 'Кілька дітей в одному акаунті, у кожної свій профіль і свій прогрес.'],
        ['goals', 'Сімейні цілі', 'Домовтеся про справжню нагороду, наприклад спекти печиво разом, і дитина збиратиме на неї у грі.'],
        ['steps', 'Початковий рівень', 'Дитина вже знає перші кроки? Оберіть у кожній грі сходинку, з якої їй почати.'],
        ['calendar', 'П’ятничний звіт', 'Щоп’ятниці приходить лист про те, що дитина встигла за тиждень.'],
      ],
      plans: 'Плани й ціни для вашої країни видно в кабінеті батьків. Перед оплатою ми попросимо підтвердити пошту, і прогрес дитини залишиться з нею.',
      button: 'Перейти в кабінет батьків',
      stays: 'Безкоштовний план лишається з вами: грати можна вже зараз.',
      foot: 'Це були не ви? Просто проігноруйте лист — без підтвердження акаунт видалиться за 30 днів.',
    },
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
      title: 'You chose the Pulsar Kids demo',
      intro: 'You (or someone with your address) chose the Pulsar Kids demo. The game is already open: your child can play right now.',
      what: 'What the demo has',
      free: 'The free plan: 15 minutes of play a day, one child profile. Progress is saved.',
      adds: 'Here is what the paid Family plan adds:',
      points: [
        ['time', 'You set the play time', 'How long to play each day is up to you in the parents’ area, not the demo’s limit.'],
        ['children', 'For every child', 'Several children in one account, each with their own profile and progress.'],
        ['goals', 'Family goals', 'Agree on a real-life reward, such as baking cookies together, and your child collects towards it in the game.'],
        ['steps', 'The starting level', 'Your child already knows the first steps? Choose in each game the step to start from.'],
        ['calendar', 'The Friday report', 'Every Friday a letter tells what your child did that week.'],
      ],
      plans: 'The plans and prices for your country are in the parents’ area. Before paying we will ask you to confirm your email, and your child’s progress stays with it.',
      button: 'Go to the parents’ area',
      stays: 'The free plan stays with you: your child can play right now.',
      foot: 'Wasn’t you? Just ignore this email — without confirmation the account is deleted in 30 days.',
    },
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
      title: 'Wybrali Państwo demo Pulsar Kids',
      intro: 'Państwo (lub ktoś z Państwa adresem) wybrali demo Pulsar Kids. Gra jest już otwarta: dziecko może grać od razu.',
      what: 'Co jest w demo',
      free: 'Darmowy plan: 15 minut gry dziennie, jeden profil dziecka. Postępy są zapisywane.',
      adds: 'Oto co daje płatny plan Rodzinny:',
      points: [
        ['time', 'Czas gry ustalają Państwo', 'Ile grać każdego dnia, decydują Państwo w panelu rodzica, a nie limit demo.'],
        ['children', 'Dla każdego dziecka', 'Kilkoro dzieci na jednym koncie, każde z własnym profilem i postępami.'],
        ['goals', 'Rodzinne cele', 'Umówcie się na prawdziwą nagrodę, na przykład wspólne pieczenie ciastek, a dziecko będzie na nią zbierać w grze.'],
        ['steps', 'Poziom początkowy', 'Dziecko zna już pierwsze kroki? W każdej grze można wybrać stopień, od którego zacznie.'],
        ['calendar', 'Piątkowy raport', 'W każdy piątek przychodzi list o tym, co dziecko zrobiło w tym tygodniu.'],
      ],
      plans: 'Plany i ceny dla Państwa kraju są w panelu rodzica. Przed płatnością poprosimy o potwierdzenie adresu e-mail, a postępy dziecka zostaną przy nim.',
      button: 'Przejdź do panelu rodzica',
      stays: 'Plan Darmowy zostaje z Państwem: grać można już teraz.',
      foot: 'To nie Państwo? Wystarczy zignorować tę wiadomość — bez potwierdzenia konto zostanie usunięte za 30 dni.',
    },
    manage: 'Zarządzaj wiadomościami lub wypisz się',
    account: 'To wiadomość o Państwa koncie; wysyłamy ją niezależnie od włączonych powiadomień.',
    open: 'Otwórz panel rodzica',
    read: 'Przeczytaj pełny tekst',
    withdrawal: ['Otrzymaliśmy Twoje odstąpienie od umowy', 'Potwierdzamy: <b>{{{RECEIVED_AT}}}</b> otrzymaliśmy Twoje oświadczenie o odstąpieniu od umowy — {{{CONTRACT}}}, konto {{{USER_EMAIL}}}.', 'Oświadczenie: „Odstępuję od umowy: {{{CONTRACT}}}”.', 'Subskrypcja zakończyła się od razu. Konto, profile dzieci i wszystkie ich postępy zostały usunięte.', 'Jeśli to nie Ty lub masz pytanie, odpowiedz na ten e-mail albo napisz na hello@pulsarkids.com.'],
  },
};

const LETTERS = {
  digest: (w) => ({
    body: [h1(w.digest.title), lines('INTRO'), card('', inCard('{{{STORY}}}')), card('{{{FOCUS_TITLE}}}', inCard('{{{FOCUS}}}'), SUN), card(w.digest.talk, inCard('{{{TALK}}}'), SEA), button('CABINET_URL', w.cabinet), p('{{{NUMBERS}}}', ` margin:0; font-size:14px; line-height:1.7; white-space:pre-line; color:${C.soft};`)],
    foot: manage(w.digest.why, w.manage),
  }),
  'locked-games': (w) => ({ body: [h1(w.locked.title), p(w.locked.intro), card('', inCard('{{{GAMES}}}')), p(w.locked.after), button('PLANS_URL', w.locked.button)], foot: manage(w.locked.why, w.manage) }),
  // The demo: what the free plan gives now, then what the paid one adds (the Family plan's points of the engagement letters, no numbers that differ by country).
  'demo-started': ({ demo: d }) => ({
    body: [h1(d.title), p(d.intro), card(d.what, inCard(d.free)), p(`<strong>${d.adds}</strong>`, ' margin-bottom:12px;'), ...d.points.map(([icon, title, text]) => point(icon, title, text)), p(d.plans, ' margin-top:16px;'), button('CABINET_URL', d.button), small(d.stays)],
    foot: d.foot,
  }),
  inactive: (w) => ({ body: [h1('{{{TITLE}}}'), lines('BODY'), card('', inCard('{{{KEEP}}}')), button('CABINET_URL', w.open)], foot: w.account }),
  notice: (w) => ({ body: [h1('{{{TITLE}}}'), lines('TEXT'), lines('FROM'), card('', inCard('{{{RIGHT}}}')), button('PAGE_URL', w.read)], foot: w.account }),
  withdrawal: ({ withdrawal: [title, received, notice, ended, ask] }) => ({ body: [h1(title), p(received), card('', inCard(notice)), p(ended), p('{{{REFUND}}}'), small(ask)], foot: '' }),
};

for (const [name, letter] of Object.entries(LETTERS)) {
  for (const [lang, w] of Object.entries(WORDS)) {
    const { body, foot } = letter(w);
    fs.writeFileSync(path.join(OUT, `${name}.${lang}.html`), page(lang, body, foot));
  }
}
console.log(`${Object.keys(LETTERS).length * Object.keys(WORDS).length} templates → pulsar-kids-mail-templates/resend/`);
