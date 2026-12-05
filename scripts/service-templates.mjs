#!/usr/bin/env node
// Writes the letters that are not of the engagement programme — the weekly report, locked games, a begun demo, an inactive account, a
// change of the terms, a withdrawal — in three languages into pulsar-kids-mail-templates/resend/, in the look of
// mail-layout.mjs. Run after changing this file or the layout: node scripts/service-templates.mjs
import fs from 'node:fs';
import path from 'node:path';
import { C, OUT, button, card, h1, inCard, lines, manage, p, page, small } from './mail-layout.mjs';

const SUN = { edge: '#F59E0B', ground: '#FFFBEB' };
const SEA = { edge: '#0E9F8E', ground: '#ECFDF8' };

const WORDS = {
  uk: {
    cabinet: 'Відкрити кабінет батьків',
    digest: { title: 'Тиждень у Pulsar Kids', talk: 'Ідея для розмови з дитиною', why: 'Ви отримуєте цей лист, бо в кабінеті батьків Pulsar Kids увімкнено щотижневі звіти.' },
    locked: { title: 'Ігри, які цікавлять вашу дитину', intro: 'За останні дні дитина кілька разів відкривала ігри, яких немає у вашому плані:', after: 'Які ігри й можливості є в кожному плані, видно в кабінеті батьків.', button: 'Переглянути плани', why: 'Ви отримуєте цей лист, бо в «Розсилці» увімкнено повідомлення про закриті ігри.' },
    demo: { title: 'Демо Pulsar Kids уже відкрите', intro: 'Ви (або хтось із вашою адресою) почали демо Pulsar Kids. Гра вже чекає на дитину.', what: 'Що є в демо', free: 'Безкоштовний план: 15 хвилин гри на день, один профіль дитини. Прогрес зберігається.', next: 'Перейдіть у кабінет батьків, створіть профіль своєї дитини — і продовжуйте разом.', button: 'Перейти в кабінет батьків', family: 'Більше часу й до трьох дітей — у плані «Сімейний»: час гри задаєте ви, а щотижня приходить звіт про успіхи дитини.', foot: 'Це були не ви? Просто проігноруйте лист — без підтвердження акаунт видалиться за 30 днів.' },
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
    demo: { title: 'Your Pulsar Kids demo is open', intro: 'You (or someone with your address) started a Pulsar Kids demo. The game is already waiting for your child.', what: 'What the demo has', free: 'The free plan: 15 minutes of play a day, one child profile. Progress is saved.', next: 'Go to the parents’ area, create your child’s profile — and carry on together.', button: 'Go to the parents’ area', family: 'More time and up to three children come with the Family plan: you set the play time, and a report on your child’s progress arrives every week.', foot: 'Wasn’t you? Just ignore this email — without confirmation the account is deleted in 30 days.' },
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
    demo: { title: 'Demo Pulsar Kids jest już otwarte', intro: 'Ty (lub ktoś z Twoim adresem) rozpoczął demo Pulsar Kids. Gra już czeka na dziecko.', what: 'Co jest w demo', free: 'Darmowy plan: 15 minut gry dziennie, jeden profil dziecka. Postępy są zapisywane.', next: 'Przejdź do panelu rodzica, utwórz profil swojego dziecka — i grajcie dalej razem.', button: 'Przejdź do panelu rodzica', family: 'Więcej czasu i do trojga dzieci — w planie „Rodzinny”: to Ty ustalasz czas gry, a co tydzień przychodzi raport o postępach dziecka.', foot: 'To nie Ty? Po prostu zignoruj tę wiadomość — bez potwierdzenia konto zostanie usunięte za 30 dni.' },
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
  'demo-started': (w) => ({ body: [h1(w.demo.title), p(w.demo.intro), card(w.demo.what, inCard(w.demo.free)), p(w.demo.next), button('CABINET_URL', w.demo.button), small(w.demo.family)], foot: w.demo.foot }),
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
