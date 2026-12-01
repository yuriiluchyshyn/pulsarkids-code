#!/usr/bin/env node
// Writes the engagement programme's four letters (days 0, 1, 3, 7) in three languages into pulsar-kids-mail-templates/resend/
// (engagement-day-<n>.<lang>.html) from one layout: the site's night sky, its fonts, its pill button and its drawn icons
// (PNG from website/public/brand/mail/, made by scripts/mail-icons.mjs — mail clients show no SVG).
// The fixed words are here; what changes from family to family comes from the API as {{{VARIABLES}}}
// (mail/service/EngagementService, texts mail.engagement.* in messages_<lang>.properties).
// Run after changing this file: node scripts/engagement-templates.mjs — then «Шаблони листів» in deploy.sh.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PULSAR } from '../pulsar-kids-ui/src/colors.ts';

const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'pulsar-kids-mail-templates', 'resend');
const ICONS = 'https://pulsarkids.com/brand/mail/';

/** The site's colours: the shared ones from `pulsar-kids-ui` (`src/colors.ts`), the letters' own shades of the sky (website/src/styles/tokens.css, pricing.css). */
const up = (hex) => hex.toUpperCase();
const C = {
  sky1: up(PULSAR.sky1), sky2: up(PULSAR.sky2), card: '#2A1464', deep: '#24105C', line: '#3D2580', box: '#33196F',
  ink: up(PULSAR.ink), soft: up(PULSAR.soft), faint: '#8C93BF', accent: up(PULSAR.accent), sun: up(PULSAR.sun), sun2: '#FFB347',
};
const HEAD = "'Baloo 2', 'Fredoka', 'Trebuchet MS', system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif";
const TEXT = "'Fredoka', system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

// ---------------------------------------------------------------------------------------------------------------
// The words that never change, by language.
// ---------------------------------------------------------------------------------------------------------------
const WORDS = {
  uk: {
    time: ['Час гри задаєте ви', 'Коли він спливає, гра сама прощається, спокійно й без суперечок.'],
    report: ['Щоп’ятниці лист про прогрес', 'Що дитина встигла за тиждень: завдання, нагороди, нові ігри.'],
    children: 'У кожної дитини свій шлях, свій прогрес і свої нагороди.',
    games: 'Повний доступ, без реклами й програшів.',
    hint: ['Помилка відкриває підказку', 'Дитина сама доходить до відповіді, без програшів і докорів.'],
    steps: ['Нове чергується з повторенням', 'Тож знайоме не забувається, а нове не лякає.'],
    rest: ['Спокійне завершення', 'Коли час спливає, гра прощається сама.'],
    lead0: 'У плані «Сімейний» відкривається:',
    intro1: 'У плані «Сімейний» ви самі задаєте час гри, щотижня бачите, що дитина пройшла, а всі ігри плану відкриті для ваших дітей.',
    intro3: 'Батьки часто питають, чи дитині не стане нецікаво за кілька днів. Ось як влаштована гра:',
    lead7: 'Якщо захочете більше, у плані «Сімейний»:',
    last: 'Це останній лист серії. Дякуємо, що ви з Pulsar Kids!',
    cancel: 'Скасувати можна будь-коли в кабінеті батьків.',
    pre: {
      0: 'Що відкриває план «Сімейний»: час гри задаєте ви, щоп’ятниці лист про прогрес, профілі для дітей і всі ігри без реклами.',
      1: 'Особиста знижка на перший рік плану «Сімейний» для вашої родини.',
      3: 'Як гра тримає цікавість дитини: підказка замість програшу, нове з повторенням і спокійне завершення.',
      7: 'План «Безкоштовний» лишається з вами. Що додає «Сімейний», якщо захочете більше.',
    },
    why: 'Ви отримуєте цей лист, бо в «Розсилці» увімкнено поради та спеціальні пропозиції.',
    manage: 'Керувати листами або відписатися',
  },
  en: {
    time: ['You set the play time', 'When it runs out, the game says goodbye by itself, calmly and without arguments.'],
    report: ['A progress letter every Friday', 'What your child did this week: tasks, rewards, new games.'],
    children: 'Each child has their own path, progress and rewards.',
    games: 'Full access, no ads and no losing.',
    hint: ['A mistake opens a hint', 'The child reaches the answer on their own, with no losing and no telling-off.'],
    steps: ['New tasks alternate with review', 'So what is learned stays, and what is new is never scary.'],
    rest: ['A calm ending', 'When time is up, the game says goodbye by itself.'],
    lead0: 'The Family plan opens:',
    intro1: 'With Family you set the play time, see every week what your child has done, and every game of the plan is open to your children.',
    intro3: 'Parents often ask whether a child will lose interest in a few days. Here is how the game works:',
    lead7: 'If you would like more, the Family plan has:',
    last: 'This is the last letter of the series. Thank you for being with Pulsar Kids!',
    cancel: 'You can cancel any time in the parents’ cabinet.',
    pre: {
      0: 'What Family opens: you set the play time, a progress letter every Friday, child profiles and every game with no ads.',
      1: 'A personal discount on your first year of the Family plan.',
      3: 'How the game keeps a child curious: a hint instead of losing, new tasks with review and a calm ending.',
      7: 'Your Free plan stays with you. Here is what Family adds if you would like more.',
    },
    why: 'You get this letter because tips and special offers are on in your email settings.',
    manage: 'Manage emails or unsubscribe',
  },
  pl: {
    time: ['Czas gry ustalają Państwo', 'Gdy się kończy, gra sama spokojnie się żegna, bez sporów.'],
    report: ['W każdy piątek list o postępach', 'Co dziecko zrobiło w tym tygodniu: zadania, nagrody, nowe gry.'],
    children: 'Każde dziecko ma własną drogę, postępy i nagrody.',
    games: 'Pełny dostęp, bez reklam i przegranych.',
    hint: ['Błąd otwiera podpowiedź', 'Dziecko samo dochodzi do odpowiedzi, bez przegranych i wyrzutów.'],
    steps: ['Nowe przeplata się z powtórką', 'Dzięki temu wiedza zostaje, a nowe nie onieśmiela.'],
    rest: ['Spokojne zakończenie', 'Gdy czas mija, gra sama się żegna.'],
    lead0: 'Plan Rodzinny otwiera:',
    intro1: 'W planie Rodzinnym sami Państwo ustalają czas gry, co tydzień widzą, co dziecko zrobiło, a wszystkie gry planu są otwarte dla Państwa dzieci.',
    intro3: 'Rodzice często pytają, czy dziecko nie znudzi się po kilku dniach. Oto jak działa gra:',
    lead7: 'Jeśli zechcą Państwo więcej, plan Rodzinny daje:',
    last: 'To ostatni list z serii. Dziękujemy, że są Państwo z Pulsar Kids!',
    cancel: 'Zrezygnować można w każdej chwili w panelu rodzica.',
    pre: {
      0: 'Co otwiera plan Rodzinny: czas gry ustalają Państwo, list o postępach w każdy piątek, profile dzieci i wszystkie gry bez reklam.',
      1: 'Osobista zniżka na pierwszy rok planu Rodzinnego dla Państwa rodziny.',
      3: 'Jak gra podtrzymuje ciekawość dziecka: podpowiedź zamiast przegranej, nowe z powtórką i spokojne zakończenie.',
      7: 'Plan Darmowy zostaje z Państwem. Oto co dodaje plan Rodzinny, jeśli zechcą Państwo więcej.',
    },
    why: 'Otrzymują Państwo ten list, bo w ustawieniach wysyłki włączone są porady i oferty specjalne.',
    manage: 'Zarządzaj listami lub zrezygnuj',
  },
};

// ---------------------------------------------------------------------------------------------------------------
// The blocks: tables and inline styles only.
// ---------------------------------------------------------------------------------------------------------------
const p = (text, style = '') =>
  `              <p style="margin:0 0 18px 0; font-family:${TEXT}; font-size:16px; line-height:1.6; color:${C.ink};${style}">${text}</p>`;

const lead = (text) =>
  `              <p style="margin:26px 0 6px 0; font-family:${HEAD}; font-size:18px; font-weight:700; line-height:1.3; color:${C.ink};">${text}</p>`;

const note = (text, icon) => `              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 8px 0;">
                <tr>
                  <td bgcolor="${C.box}" style="background-color:${C.box}; border:1px solid ${C.line}; border-radius:16px; padding:14px 16px;">
                    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
${icon ? `                      <td width="52" valign="middle" style="padding-right:12px;"><img src="${ICONS}${icon}.png" width="40" height="40" alt="" style="display:block; width:40px; height:40px;" /></td>\n` : ''}                      <td valign="middle" style="font-family:${TEXT}; font-size:15px; line-height:1.55; color:${C.soft};">${text}</td>
                    </tr></table>
                  </td>
                </tr>
              </table>`;

const rows = (items) => `              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
${items.map(([icon, title, text], i) => `                <tr>
                  <td style="padding:14px 0;${i < items.length - 1 ? ` border-bottom:1px solid ${C.line};` : ''}">
                    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
                      <td width="58" valign="top" style="padding-right:14px;"><img src="${ICONS}${icon}.png" width="44" height="44" alt="" style="display:block; width:44px; height:44px;" /></td>
                      <td valign="top" style="font-family:${TEXT}; font-size:16px; line-height:1.55; color:${C.soft};"><strong style="font-family:${HEAD}; font-size:17px; color:${C.ink};">${title}</strong><br />${text}</td>
                    </tr></table>
                  </td>
                </tr>`).join('\n')}
              </table>`;

const code = () => `              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:4px 0 8px 0;">
                <tr>
                  <td align="center" bgcolor="${C.box}" style="background-color:${C.box}; border:2px dashed ${C.sun}; border-radius:18px; padding:20px 16px;">
                    <p style="margin:0 0 6px 0; font-family:${TEXT}; font-size:13px; letter-spacing:0.06em; text-transform:uppercase; color:${C.soft};">{{{CODE_LABEL}}}</p>
                    <p style="margin:0 0 8px 0; font-family:${HEAD}; font-size:32px; font-weight:800; letter-spacing:0.08em; line-height:1.1; color:${C.sun};">{{{CODE}}}</p>
                    <p style="margin:0; font-family:${TEXT}; font-size:15px; line-height:1.5; color:${C.ink};">{{{CODE_LINE}}}</p>
                    <p style="margin:6px 0 0 0; font-family:${TEXT}; font-size:13px; line-height:1.45; color:${C.soft};">{{{CODE_NOTE}}}</p>
                  </td>
                </tr>
              </table>`;

/** The offer, like the Family card on the prices page: a turquoise frame, a sun badge and the pill button (VML for Outlook). */
const offer = (w) => `              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:28px 0 0 0;">
                <tr>
                  <td class="offer-pad" bgcolor="#2D2378" style="background-color:#2D2378; background-image:linear-gradient(135deg, rgba(124, 108, 255, 0.32), rgba(53, 214, 232, 0.14)); border:2px solid #2FB3CC; border-radius:22px; padding:22px 24px;">
                    <span style="display:inline-block; background-color:${C.sun}; background-image:linear-gradient(135deg, ${C.sun}, ${C.sun2}); color:${C.sky1}; font-family:${HEAD}; font-size:13px; font-weight:800; padding:5px 12px; border-radius:999px;">{{{OFFER_BADGE}}}</span>
                    <p style="margin:12px 0 0 0; font-family:${TEXT}; font-size:16px; line-height:1.55; color:${C.ink};">{{{OFFER}}}</p>
                    <div style="margin-top:20px;">
                      <!--[if mso]>
                      <v:roundrect xmlns:v="urn:schemas-microsoft-com:vml" xmlns:w="urn:schemas-microsoft-com:office:word" href="{{{BUTTON_URL}}}" style="height:52px;v-text-anchor:middle;width:300px;" arcsize="50%" stroke="f" fillcolor="${C.sun}">
                        <w:anchorlock/>
                        <center style="color:${C.sky1};font-family:sans-serif;font-size:17px;font-weight:bold;">{{{BUTTON}}}</center>
                      </v:roundrect>
                      <![endif]-->
                      <!--[if !mso]><!-->
                      <a href="{{{BUTTON_URL}}}" target="_blank" class="cta-btn" style="display:inline-block; background-color:${C.sun}; background-image:linear-gradient(135deg, ${C.sun}, ${C.sun2}); color:${C.sky1}; font-family:${HEAD}; font-weight:800; font-size:17px; line-height:1.2; text-decoration:none; padding:15px 30px; border-radius:999px; box-shadow:0 0 24px rgba(253, 224, 71, 0.35);">{{{BUTTON}}}</a>
                      <!--<![endif]-->
                    </div>
                    <p style="margin:12px 0 0 0; font-family:${TEXT}; font-size:13px; line-height:1.45; color:${C.soft};">${w.cancel}</p>
                  </td>
                </tr>
              </table>`;

const letter = (lang, w, preheader, body) => `<!DOCTYPE html>
<html lang="${lang}" xmlns="http://www.w3.org/1999/xhtml" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta http-equiv="X-UA-Compatible" content="IE=edge" />
  <meta name="x-apple-disable-message-reformatting" />
  <meta name="color-scheme" content="dark" />
  <meta name="supported-color-schemes" content="dark" />
  <title>{{{TITLE}}}</title>
  <!--[if mso]>
  <noscript><xml><o:OfficeDocumentSettings><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml></noscript>
  <![endif]-->
  <style type="text/css">
    :root { color-scheme: dark; supported-color-schemes: dark; }
    body, table, td, a { -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%; }
    table, td { mso-table-lspace: 0pt; mso-table-rspace: 0pt; }
    img { -ms-interpolation-mode: bicubic; border: 0; outline: none; text-decoration: none; }
    body { margin: 0; padding: 0; width: 100% !important; background-color: ${C.sky1}; }
    @media only screen and (max-width: 480px) {
      .outer-pad { padding: 14px 8px !important; }
      .header-pad { padding: 20px !important; }
      .body-pad { padding: 26px 20px 22px 20px !important; }
      .footer-pad { padding: 18px 20px 24px 20px !important; }
      .offer-pad { padding: 18px 16px !important; }
      .h1-title { font-size: 24px !important; }
      .cta-btn { display: block !important; text-align: center !important; padding: 15px 16px !important; }
    }
  </style>
</head>
<body bgcolor="${C.sky1}" style="margin:0; padding:0; background-color:${C.sky1}; font-family:${TEXT}; color:${C.ink};">
  <div style="display:none; max-height:0; overflow:hidden; mso-hide:all; font-size:1px; line-height:1px; color:${C.sky1};">${preheader}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${C.sky1}" style="background-color:${C.sky1}; background-image:radial-gradient(60% 40% at 85% 0%, rgba(168, 85, 247, 0.35), transparent 70%), linear-gradient(170deg, ${C.sky1} 0%, ${C.sky2} 55%, ${C.sky1} 100%); width:100%;">
    <tr>
      <td align="center" class="outer-pad" style="padding:32px 16px;">
        <!--[if mso]><table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" align="center"><tr><td><![endif]-->
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${C.card}" style="max-width:600px; width:100%; background-color:${C.card}; border:1px solid ${C.line}; border-radius:26px; overflow:hidden; box-shadow:0 20px 60px rgba(0, 0, 0, 0.45);">
          <tr>
            <td class="header-pad" bgcolor="${C.sky1}" style="background-color:${C.sky1}; background-image:radial-gradient(circle at 84% 30%, rgba(255, 255, 255, 0.9) 0, rgba(255, 255, 255, 0.9) 1.4px, transparent 2px), radial-gradient(circle at 93% 70%, rgba(253, 224, 71, 0.9) 0, rgba(253, 224, 71, 0.9) 1.6px, transparent 2.2px), radial-gradient(circle at 70% 76%, rgba(255, 255, 255, 0.55) 0, rgba(255, 255, 255, 0.55) 1px, transparent 1.6px), radial-gradient(circle at 60% 22%, rgba(255, 255, 255, 0.45) 0, rgba(255, 255, 255, 0.45) 1px, transparent 1.5px), radial-gradient(70% 140% at 90% 0%, rgba(236, 72, 153, 0.25), transparent 70%), linear-gradient(135deg, ${C.sky1} 0%, ${C.sky2} 100%); padding:22px 32px;">
              <a href="https://pulsarkids.com" target="_blank" style="text-decoration:none;">
                <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
                  <td valign="middle" style="padding-right:10px;"><img src="${ICONS}logo.png" width="38" height="38" alt="" style="display:block; width:38px; height:38px; border-radius:10px;" /></td>
                  <td valign="middle" style="font-family:${HEAD}; font-size:23px; font-weight:800; line-height:1; color:${C.ink};">Pulsar Kids</td>
                </tr></table>
              </a>
            </td>
          </tr>
          <tr>
            <td class="body-pad" style="padding:34px 32px 30px 32px;">
              <h1 class="h1-title" style="margin:0 0 16px 0; font-family:${HEAD}; font-size:28px; font-weight:800; line-height:1.15; color:${C.ink};">{{{TITLE}}}</h1>
${body.join('\n')}
            </td>
          </tr>
          <tr>
            <td class="footer-pad" bgcolor="${C.deep}" style="background-color:${C.deep}; border-top:1px solid ${C.line}; padding:20px 32px 28px 32px;">
              <p style="margin:0 0 10px 0; font-family:${TEXT}; font-size:12px; line-height:1.55; color:${C.soft};">${w.why} <a href="{{{MANAGE_URL}}}" target="_blank" style="color:${C.accent}; text-decoration:underline;">${w.manage}</a></p>
              <p style="margin:0; font-family:${TEXT}; font-size:12px; line-height:1.5; color:${C.faint};">Pulsar Kids, ul. Józefa Chełmońskiego 146/25, 31-348 Kraków, Poland · <a href="mailto:hello@pulsarkids.com" style="color:${C.faint}; text-decoration:none;">hello@pulsarkids.com</a></p>
            </td>
          </tr>
        </table>
        <!--[if mso]></td></tr></table><![endif]-->
      </td>
    </tr>
  </table>
</body>
</html>
`;

// ---------------------------------------------------------------------------------------------------------------
// The four letters.
// ---------------------------------------------------------------------------------------------------------------
const DAYS = {
  zero: (w) => [
    p('{{{INTRO}}}'),
    note('{{{PLAN}}}'),
    lead(w.lead0),
    rows([['time', ...w.time], ['chart', ...w.report], ['children', '{{{CHILDREN}}}', w.children], ['play', '{{{GAMES}}}', w.games]]),
    offer(w),
  ],
  one: (w) => [
    p(w.intro1),
    code(),
    rows([['time', ...w.time], ['chart', ...w.report], ['children', '{{{CHILDREN}}}', w.children], ['play', '{{{GAMES}}}', w.games]]),
    offer(w),
  ],
  three: (w) => [
    p(w.intro3),
    rows([['hint', ...w.hint], ['steps', ...w.steps], ['rest', ...w.rest]]),
    offer(w),
  ],
  seven: (w) => [
    p('{{{INTRO}}}'),
    note('{{{PLAN}}}', 'sprout'),
    lead(w.lead7),
    rows([['time', ...w.time], ['chart', ...w.report], ['children', '{{{CHILDREN}}}', w.children]]),
    offer(w),
    p(w.last, ` margin:24px 0 0 0; color:${C.soft};`),
  ],
};
const NUMBER = { zero: 0, one: 1, three: 3, seven: 7 };

let written = 0;
for (const [day, body] of Object.entries(DAYS)) {
  for (const [lang, w] of Object.entries(WORDS)) {
    fs.writeFileSync(path.join(OUT, `engagement-day-${day}.${lang}.html`), letter(lang, w, w.pre[NUMBER[day]], body(w)));
    written++;
  }
}
console.log(`${written} templates → pulsar-kids-mail-templates/resend/engagement-day-*.html`);
