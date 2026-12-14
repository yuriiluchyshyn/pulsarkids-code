#!/usr/bin/env node
// Writes the letters of the information programmes START_PROGRAM / RETURN_PROGRAM (docs/specs/features/info-programmes.feature)
// DISCOVER (discover-programme.feature; a letter with `planNote` shows {{{PLAN_NOTE}}} under its heading — the plan that has the thing)
// and PLAN_RHYTHM (plan-rhythm-programme.feature; a letter about one game: {{{HOOK}}} under its heading and {{ params.SUBJECT_HOOK }}
// before its subject come from the server, by how the family plays now)
// and NEWS (one letter of news to every family with «Новини» on, sent once by hand as a Brevo campaign: scripts/brevo-campaign.mjs;
// its button is a fixed «link», its only variable MANAGE_URL, read from the contact)
// from their words in pulsar-kids-mail-templates/programmes/{start,return,discover,rhythm,news}.json into email-templates/: <lang>/<NAME>.html
// in the look of mail-layout.mjs, mocks/<NAME>.json (the admin's examples) and their rows of templates.json (other rows kept).
// NAME is START_PROGRAM-<slug> / RETURN_PROGRAM-<slug>: the server sends every active template of Brevo with that prefix
// (`mail/service/ProgrammeLetters`), so a letter added here joins its programme after «Шаблони листів» carries it over.
// Run after changing the words or the layout: node scripts/programme-templates.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { C, FONT, OUT, PICTURES, button, card, h1, inCard, manage, p, page, point, small } from './mail-layout.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const WORDS = path.join(here, '..', 'pulsar-kids-mail-templates', 'programmes');
export const PROGRAMMES = [
  { file: 'start.json', prefix: 'START_PROGRAM-', what: 'START_PROGRAM: the children have not started yet — why to begin' },
  { file: 'return.json', prefix: 'RETURN_PROGRAM-', what: 'RETURN_PROGRAM: the children played and stopped — what the game and the cabinet can do' },
  { file: 'discover.json', prefix: 'DISCOVER-', what: 'DISCOVER: the children play — what the family has not tried yet (mail/service/DiscoverLetters)' },
  { file: 'rhythm.json', prefix: 'PLAN_RHYTHM-', hook: true, what: 'PLAN_RHYTHM: a paid family — a game its children have not played, by how they play now (mail/service/RhythmLetters)' },
  { file: 'news.json', prefix: 'NEWS-', news: true, what: 'NEWS: one letter of news to the families, sent once by hand as a Brevo campaign to the list «Новини» (scripts/brevo-campaign.mjs)' },
];
/** A game's slug as `Rhythm.slugOf` makes it: `math:star_path` → `math-star-path`. */
const slugOf = (game) => game.replace(':', '-').replaceAll('_', '-');
const HOOK_EXAMPLE = {
  uk: { HOOK: 'Давно вас не бачили в Pulsar Kids! Ось гра, у яку ваші діти ще не заглядали.', SUBJECT_HOOK: 'Давно вас не бачили' },
  en: { HOOK: 'We haven’t seen you at Pulsar Kids for a few days! Here is a game your children haven’t opened yet.', SUBJECT_HOOK: 'We haven’t seen you in a while' },
  pl: { HOOK: 'Dawno nie widzieliśmy Państwa w Pulsar Kids! Oto gra, do której dzieci jeszcze nie zajrzały.', SUBJECT_HOOK: 'Dawno się nie widzieliśmy' },
};
const LANGS = ['uk', 'en', 'pl'];
const ICONS = new Set(['calendar', 'chart', 'children', 'gift', 'goals', 'hint', 'planet', 'play', 'rest', 'sprout', 'steps', 'time']);
const SHOTS = new Set(['shop', 'flags', 'maze', 'mixer', 'mul', 'mystery', 'oceans']);
const WORKSHEETS = { uk: 'https://pulsarkids.com/uk/worksheets/', en: 'https://pulsarkids.com/worksheets/', pl: 'https://pulsarkids.com/pl/worksheets/' };
const COMMON = {
  uk: { team: 'Команда Pulsar Kids', why: 'Ви отримуєте цей лист, бо в «Розсилці» увімкнено «Поради та спеціальні пропозиції».', manage: 'Керувати листами або відписатися' },
  en: { team: 'The Pulsar Kids team', why: 'You are receiving this email because “Tips and special offers” are switched on in “Emails”.', manage: 'Manage emails or unsubscribe' },
  pl: { team: 'Zespół Pulsar Kids', why: 'Otrzymują Państwo ten e-mail, ponieważ w „Wiadomościach” włączone są „Porady i oferty specjalne”.', manage: 'Zarządzaj wiadomościami lub wypisz się' },
};
/** Why a letter of news came: the family's «Новини» switch (`MailSwitch.NEWS`, the cabinet's «Розсилка»). */
const NEWS_WHY = {
  uk: 'Ви отримуєте цей лист, бо в «Розсилці» увімкнено «Новини».',
  en: 'You are receiving this email because “News” is switched on in “Emails”.',
  pl: 'Otrzymują Państwo ten e-mail, ponieważ w „Wiadomościach” włączone są „Nowości”.',
};
const NOTE = { uk: 'Є в плані «Сімейний»', en: 'Included in the Family plan', pl: 'Dostępne w planie „Rodzinny”' };
const EXAMPLE = { BUTTON_URL: 'https://pulsarkids.com/parents/parent?utm_source=email&utm_medium=start_program&utm_campaign=example', MANAGE_URL: 'https://pulsarkids.com/parents/parent/mail?t=example' };

/** The words as they are, but HTML-safe: only <strong> stays a tag. */
const safe = (text) => String(text ?? '').replace(/&(?![a-z#0-9]+;)/gi, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/&lt;(\/?)strong&gt;/g, '<$1strong>');

/** The letters of one programme, checked. */
export function lettersOf({ file, prefix, hook, news }) {
  const letters = JSON.parse(fs.readFileSync(path.join(WORDS, file), 'utf8'));
  const seen = new Set();
  for (const one of letters) {
    const name = prefix + one.slug;
    if (!/^[a-z0-9-]{2,24}$/.test(one.slug) || seen.has(one.slug)) throw new Error(`${file}: a bad or repeated slug «${one.slug}»`);
    seen.add(one.slug);
    if (!one.description || !one.about) throw new Error(`${name}: no description or about`);
    if (one.button === 'link' && !/^https:\/\/pulsarkids\.com\/\S+$/.test(one.link ?? '')) throw new Error(`${name}: a «link» button needs its pulsarkids.com address in «link»`);
    if (news && one.button !== 'link') throw new Error(`${name}: a letter of news has no data of the family but its manage link: its button is a «link»`);
    if (hook && (!one.game || slugOf(one.game) !== one.slug)) throw new Error(`${name}: its game «${one.game}» gives another slug`);
    if (one.picture && one.picture !== 'hint' && !SHOTS.has(one.picture)) throw new Error(`${name}: unknown picture «${one.picture}»`);
    for (const lang of LANGS) {
      const w = one[lang];
      if (!w?.subject || !w.title || !w.intro || !w.button || !Array.isArray(w.points)) throw new Error(`${name}: ${lang} lacks a part`);
      for (const [icon] of w.points) if (!ICONS.has(icon)) throw new Error(`${name}: unknown icon «${icon}»`);
    }
  }
  return letters.map((one) => ({ ...one, name: prefix + one.slug, hook: Boolean(hook), news: Boolean(news) }));
}

const pictureOf = (one, lang) => {
  if (!one.picture) return [];
  const src = one.picture === 'hint' ? `${PICTURES}hint-${lang}.jpg` : `${PICTURES}tasks/${one.picture}-${lang}.png`;
  const caption = one[lang].pictureCaption;
  return [
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 18px 0;"><tr><td align="center"><img src="${src}" width="220" alt="${safe(caption ?? '')}" style="display:block; width:220px; max-width:100%; height:auto; margin:0 auto;" /></td></tr></table>`,
    ...(caption ? [small(`<span style="display:block; text-align:center;">${safe(caption)}</span>`)] : []),
  ];
};

/** One letter in one language. */
export function htmlOf(one, lang) {
  const w = one[lang];
  const common = COMMON[lang];
  const target = one.button === 'worksheets' ? 'WORKSHEETS_URL' : one.button === 'link' ? 'LINK_URL' : 'BUTTON_URL';
  const body = [
    h1(safe(w.title)),
    ...(one.hook ? [p('{{{HOOK}}}', ` font-weight:700; color:${C.title};`)] : []),
    ...(one.planNote ? [p('{{{PLAN_NOTE}}}', ` margin:-8px 0 14px 0; font-size:13px; font-weight:700; color:${C.soft};`)] : []),
    p(safe(w.intro)),
    ...pictureOf(one, lang),
    ...w.points.map(([icon, title, text]) => point(icon, safe(title), safe(text))),
    ...(w.card ? [card(safe(w.card.title), inCard(safe(w.card.text)))] : []),
    ...(w.outro ? [p(safe(w.outro))] : []),
    button(target, safe(w.button)),
    p(common.team, ` font-weight:700; color:${C.title};`),
  ];
  let html = page(lang, body, manage(one.news ? NEWS_WHY[lang] : common.why, common.manage)).replaceAll('{{{WORKSHEETS_URL}}}', WORKSHEETS[lang]).replaceAll('{{{LINK_URL}}}', one.link ?? '');
  if (w.preheader) {
    const hidden = `<div style="display:none; max-height:0; overflow:hidden; mso-hide:all; font-family:${FONT}; font-size:1px; line-height:1px; color:${C.page};">${safe(w.preheader)}</div>`;
    html = html.replace(/(<body[^>]*>)/, `$1\n  ${hidden}`);
  }
  return html;
}

const variablesOf = (one) => [...(one.hook ? ['HOOK', 'SUBJECT_HOOK'] : []), ...(one.planNote ? ['PLAN_NOTE'] : []), ...(one.button === 'worksheets' || one.button === 'link' ? ['MANAGE_URL'] : ['BUTTON_URL', 'MANAGE_URL'])];

function mockOf(one) {
  const hints = { HOOK: 'Перший рядок за станом родини (затихли, рідко, регулярно, перед продовженням); тема листа починається з SUBJECT_HOOK', SUBJECT_HOOK: 'Початок теми листа за тим самим станом родини', PLAN_NOTE: 'Примітка про план, у якому є ця можливість; порожня, коли план родини її має', BUTTON_URL: 'Кабінет батьків із міткою листа (utm)', MANAGE_URL: 'Сторінка «Розсилка» за токеном листа' };
  const all = Object.fromEntries(variablesOf(one).filter((v) => v in EXAMPLE).map((v) => [v, EXAMPLE[v]]));
  if (one.planNote) {
    const noted = Object.fromEntries(LANGS.map((lang) => [lang, { PLAN_NOTE: NOTE[lang] }]));
    const none = Object.fromEntries(LANGS.map((lang) => [lang, { PLAN_NOTE: '' }]));
    return { about: one.description, hints: Object.fromEntries(variablesOf(one).map((v) => [v, hints[v]])),
      examples: [{ id: 'note', name: 'Плану бракує', values: { all, ...noted } }, { id: 'in-plan', name: 'План уже має', values: { all, ...none } }] };
  }
  if (one.hook) {
    return { about: one.description, hints: Object.fromEntries(variablesOf(one).map((v) => [v, hints[v]])),
      examples: [{ id: 'quiet', name: 'Затихли', values: { all, ...HOOK_EXAMPLE } }] };
  }
  return { about: one.description, hints: Object.fromEntries(variablesOf(one).map((v) => [v, hints[v]])), examples: [{ id: 'default', name: 'Лист', values: { all } }] };
}

function main() {
  const listFile = path.join(OUT, 'templates.json');
  const rows = JSON.parse(fs.readFileSync(listFile, 'utf8'));
  const isOurs = (name) => PROGRAMMES.some((one) => name.startsWith(one.prefix));
  for (const lang of LANGS) for (const file of fs.readdirSync(path.join(OUT, lang))) if (isOurs(file)) fs.unlinkSync(path.join(OUT, lang, file));
  for (const file of fs.readdirSync(path.join(OUT, 'mocks'))) if (isOurs(file)) fs.unlinkSync(path.join(OUT, 'mocks', file));
  const kept = rows.filter((row) => !isOurs(row.name));
  const added = [];
  for (const programme of PROGRAMMES) {
    for (const one of lettersOf(programme)) {
      for (const lang of LANGS) fs.writeFileSync(path.join(OUT, lang, `${one.name}.html`), htmlOf(one, lang));
      fs.writeFileSync(path.join(OUT, 'mocks', `${one.name}.json`), JSON.stringify(mockOf(one), null, 2) + '\n');
      added.push({
        name: one.name,
        about: `${programme.what}: ${one.about}${one.news ? '' : ' (mail/service/ProgrammeLetters)'}`,
        description: one.description,
        subject: Object.fromEntries(LANGS.map((lang) => [lang, one.hook ? `{{ params.SUBJECT_HOOK }} · ${one[lang].subject}` : one[lang].subject])),
        variables: variablesOf(one),
      });
    }
  }
  fs.writeFileSync(listFile, JSON.stringify([...kept, ...added], null, 2) + '\n');
  console.log(`${added.length} letters written`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
