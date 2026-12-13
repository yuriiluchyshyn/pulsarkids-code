import { loadPrintables, loadSheets, type CatalogSheet } from '@pulsar/catalog';
import { createTranslator, type Dict, type Params } from '@pulsar/i18n';
import { CONTACT_EMAIL, GAME_PARAM, queryOfSource, SIGNUP_PARAM, TRIAL_PATH, VIA_PARAM, type PublicUrls, type VisitVia } from '@pulsar/platform';
import qrcode from 'qrcode-generator';
import { DEFAULT_LANG, SITE_LANGS, sitePath, type SiteLang } from '../src/languages.ts';
import { OPERATOR } from '../src/operator.ts';
import { changedOn, firstOn, later, PAGES_REWRITTEN } from './dates.ts';
import { catalogNumbers, datesLd, esc, gamesPages, questionsHtml, questionsLd, questionsMd, trialOfGame, type GamesPage, type Question } from './games.ts';
import type { Dictionaries } from './pages.ts';

/**
 * The pages beside the games, stood in the same template (`games.html`) and listed like them in `sitemap.xml` and `llms.txt`:
 *
 *   /about/                 who makes Pulsar Kids
 *   /contacts/              how to reach Pulsar Kids: the letter form (letter.html), the address, the questions
 *   /guides/<id>/           an answer to what parents ask an assistant, leading to real games
 *   /worksheets/            the sheets to print
 *   /worksheets/<topic>/    one sheet: rows of sums, the answers, a QR code into the game
 *

 * The words are `src/locales/pages/<lang>.json`. Numbers of games are `{games}`; a price is never said here, so nothing on
 * these pages changes with the paid mode. Every claim must be something the game does: the same rule as the main page.
 */
const PAGES_SOURCE = (lang: SiteLang): string => `website/src/locales/pages/${lang}.json`;

/** The games a guide leads to, by language: a language's own Language pack goes first in that language. */
const LETTERS: Record<SiteLang, string> = { uk: 'language:alphabet', en: 'language:en_alphabet', pl: 'language:pl_alphabet' };
const GUIDES: { id: string; games: (lang: SiteLang) => string[] }[] = [
  { id: 'no-ads-no-install', games: (lang) => [LETTERS[lang], 'math:add', 'logic:clock', 'geography:flags'] },
  { id: 'three-languages', games: () => ['language:alphabet', 'language:pl_alphabet', 'language:en_alphabet', 'language:wordsearch'] },
  { id: 'harder-math', games: () => ['math:fractions', 'math:mul', 'math:balance', 'math:geometry', 'math:maze', 'math:word_problems'] },
];

const SHEETS = loadSheets();
const PRINTABLES = loadPrintables();
/** JSON inside a `<script>`: nothing in it may close the tag. */
const scriptJson = (value: unknown): string => JSON.stringify(value).replace(/</g, '\\u003c');

/** The print-out's way back: a QR code of the game of the sheet, drawn at build time as plain SVG. */
const qrSvg = (url: string): string => {
  const code = qrcode(0, 'M');
  code.addData(url);
  code.make();
  return code.createSvgTag({ cellSize: 2, margin: 0, scalable: true });
};

const sheetRows = (rows: CatalogSheet['variants'][number], key: 'q' | 'a'): string => rows.map((row) => `<li>${key === 'q' ? `${esc(row.q)} <span class="blank"></span>` : `${esc(row.q.replace(/\s*=$/, '').replace('◯', '?'))} → <b>${esc(row.a)}</b>`}</li>`).join('');

export function extraPages(lang: SiteLang, urls: PublicUrls, dictionaries: Dictionaries): GamesPage[] {
  const translate = createTranslator<string, SiteLang>(dictionaries, DEFAULT_LANG);
  const games = gamesPages(lang, urls, dictionaries).filter((page) => page.kind === 'game');
  const count = games.length;
  const home = `/${sitePath(lang)}`;
  const at = (slug: string): string => `${home}${slug}`;
  const absolute = (slug: string): string => `${urls.site}${at(slug)}`;
  const website = { '@id': `${urls.site}/#website` };
  const organization = { '@id': `${urls.site}/#organization` };
  const say = (key: string, params?: Params): string => translate(lang, key, { games: translate(lang, 'catalog.gamesCount', { count }), email: CONTACT_EMAIL, operator: OPERATOR.name, ...params });
  /** The sections of a page: each a `title` and a `text`, in the order they are written. */
  const sectionsOf = (key: string): { title: string; text: string }[] => {
    const group = key.split('.').reduce<Dict>((dict, part) => dict[part] as Dict, dictionaries[lang]);
    return Object.keys(group).map((name) => ({ title: say(`${key}.${name}.title`), text: say(`${key}.${name}.text`) }));
  };
  const sectionsHtml = (list: { title: string; text: string }[]): string => list.map(({ title, text }) => `<section class="prose"><h2>${esc(title)}</h2><p>${esc(text)}</p></section>`).join('\n');
  const sectionsMd = (list: { title: string; text: string }[]): string[] => list.flatMap(({ title, text }) => [`## ${title}`, '', text, '']);
  const crumbs = (trail: [string, string | null][]): { html: string; ld: object } => {
    const steps: [string, string | null][] = [[translate(lang, 'catalog.home'), ''], ...trail];
    return {
      html: `<nav class="crumbs" aria-label="${esc(translate(lang, 'header.navLabel'))}">${steps.map(([name, slug]) => (slug === null ? `<span aria-current="page">${esc(name)}</span>` : `<a href="${at(slug)}"${slug === '' ? ' data-home' : ''}>${esc(name)}</a>`)).join(' › ')}</nav>`,
      ld: { '@type': 'BreadcrumbList', itemListElement: steps.map(([name, slug], i) => ({ '@type': 'ListItem', position: i + 1, name, ...(slug === null ? {} : { item: absolute(slug) }) })) },
    };
  };
  const base = { langs: [...SITE_LANGS], index: true, alike: 0 };
  const madeOn = changedOn(PAGES_SOURCE(lang));
  const stamp = { published: firstOn(PAGES_SOURCE(lang)) ?? PAGES_REWRITTEN, modified: later(madeOn, PAGES_REWRITTEN) };
  const tryButton = (id: string): string => `<div class="try"><a class="btn btn-try" data-portal="play" data-trial href="${esc(trialOfGame(urls.play, id))}"><span class="emoji" aria-hidden="true">🚀</span> ${esc(translate(lang, 'catalog.try'))}</a><p class="try-note"><span class="emoji" aria-hidden="true">✅</span> ${esc(translate(lang, 'catalog.tryNote'))}</p></div>`;

  const about = (): GamesPage => {
    const slug = 'about/';
    const sections = sectionsOf('aboutPage.sections');
    const trail = crumbs([[say('aboutPage.link'), null]]);
    return {
      ...base,
      ...stamp,
      kind: 'about',
      slug,
      title: say('aboutPage.metaTitle'),
      description: say('aboutPage.description'),
      name: say('aboutPage.link'),
      line: say('aboutPage.description'),
      body: [trail.html, `<h1>${esc(say('aboutPage.title'))}</h1>`, `<p class="lead">${esc(say('aboutPage.lead'))}</p>`, sectionsHtml(sections), `<p class="sheet-link"><a href="${at('privacy/')}">${esc(translate(lang, 'footer.privacy'))}</a> · <a href="${at('terms/')}">${esc(translate(lang, 'footer.terms'))}</a> · <a href="mailto:${esc(CONTACT_EMAIL)}">${esc(CONTACT_EMAIL)}</a></p>`].join('\n'),
      markdown: [`# ${say('aboutPage.title')}`, '', say('aboutPage.lead'), '', ...sectionsMd(sections)].join('\n'),
      ld: [
        { '@type': 'AboutPage', '@id': `${absolute(slug)}#webpage`, name: say('aboutPage.title'), url: absolute(slug), inLanguage: lang, isPartOf: website, about: organization, ...datesLd(stamp) },
        { '@type': 'Organization', ...organization, founder: { '@type': 'Person', name: OPERATOR.name } },
        trail.ld,
      ],
    };
  };

  const guide = ({ id, games: ids }: (typeof GUIDES)[number]): GamesPage => {
    const slug = `guides/${id}/`;
    const key = `guides.${id}`;
    const sections = sectionsOf(`${key}.sections`);
    const picked = ids(lang).map((game) => games.find((page) => page.id === game)).filter((page): page is GamesPage => !!page);
    const trail = crumbs([[say(`${key}.title`), null]]);
    const questions: Question[] = sections.filter(({ title }) => title.endsWith('?')).map(({ title, text }) => ({ q: title, a: text }));
    return {
      ...base,
      ...stamp,
      kind: 'guide',
      slug,
      title: say(`${key}.metaTitle`),
      description: say(`${key}.description`),
      name: say(`${key}.title`),
      line: say(`${key}.description`),
      body: [
        trail.html,
        `<h1>${esc(say(`${key}.title`))}</h1>`,
        `<p class="lead">${esc(say(`${key}.lead`))}</p>`,
        // The first of its games the site shows now — a game put away has no page and its trial opens nothing.
        tryButton(picked[0]?.id ?? ids(lang)[0]),
        sectionsHtml(sections),
        `<section><h2>${esc(say('guides.gamesTitle'))}</h2><div class="grid">${picked.map((page) => page.card).join('')}</div></section>`,
        `<p class="sheet-link"><a href="${at('games/')}">${esc(translate(lang, 'catalog.all'))}</a></p>`,
      ].join('\n'),
      markdown: [`# ${say(`${key}.title`)}`, '', say(`${key}.lead`), '', ...sectionsMd(sections), `## ${say('guides.gamesTitle')}`, '', ...picked.map((page) => `- [${page.name}](${absolute(page.slug)}): ${page.line}`), ''].join('\n'),
      ld: [
        { '@type': 'Article', '@id': `${absolute(slug)}#article`, headline: say(`${key}.title`), description: say(`${key}.description`), url: absolute(slug), inLanguage: lang, isPartOf: website, author: organization, publisher: organization, ...datesLd(stamp) },
        trail.ld,
        ...(questions.length ? [questionsLd(absolute(slug), questions)] : []),
      ],
    };
  };

  /**
   * The window that asks for an address before a sheet is printed or saved (`src/scripts/sheet-gate.ts`): only the
   * address, or the way to an account and the game. Shown once a device; until then a print-out carries only `.sheet-locked-note`.
   */
  const gate = (): string => {
    const g = (key: string): string => say(`sheets.gate.${key}`);
    const signup = `${urls.parents}/parent-login${queryOfSource({ source: 'worksheets', medium: 'gate' })}&${SIGNUP_PARAM}=1`;
    return [
      `<dialog class="modal sheet-gate" data-sheet-gate aria-labelledby="sheet-gate-title">`,
      `<form method="dialog" class="sheet-gate-box" novalidate>`,
      `<button class="modal-close" type="button" data-modal-close aria-label="${esc(g('close'))}"><svg viewBox="0 0 24 24" width="46%" height="46%" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="3" stroke-linecap="round" fill="none"/></svg></button>`,
      `<h2 id="sheet-gate-title">${esc(g('title'))}</h2>`,
      `<p>${esc(g('lead'))}</p>`,
      `<label class="sheet-gate-label" for="sheet-gate-email">${esc(g('email'))}</label>`,
      `<input id="sheet-gate-email" class="sheet-gate-input" type="email" name="email" autocomplete="email" inputmode="email" required placeholder="${esc(g('placeholder'))}" />`,
      `<input class="sheet-gate-trap" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true" />`,
      `<label class="sheet-gate-news"><input type="checkbox" name="noNews" data-gate-no-news /> <span>${esc(g('noNews'))}</span></label>`,
      `<p class="sheet-gate-error" data-gate-error role="alert" hidden></p>`,
      `<button class="btn btn-try" type="submit" data-gate-submit>${esc(g('submit'))}</button>`,
      `<p class="sheet-gate-note">${esc(g('note'))}</p>`,
      `<p class="sheet-gate-or"><span>${esc(g('or'))}</span></p>`,
      `<a class="btn btn-parent" href="${esc(signup)}" data-gate-signup>${esc(g('signup'))}</a>`,
      `</form>`,
      `</dialog>`,
      `<p class="sheet-locked-note">${esc(g('printLocked'))} ${esc(urls.site.replace(/^https?:\/\//, ''))}</p>`,
      `<script type="application/json" id="sheet-gate-words">${scriptJson({ invalid: g('invalid'), failed: g('failed'), sending: g('sending') })}</script>`,
    ].join('');
  };

  const sheetTitle = (topic: CatalogSheet): string => say(`sheets.topics.${topic.id}.title`);

  const sheet = (topic: CatalogSheet): GamesPage => {
    const slug = `worksheets/${topic.id}/`;
    const key = `sheets.topics.${topic.id}`;
    const [from, to] = topic.ages;
    const trail = crumbs([[say('sheets.all'), 'worksheets/'], [sheetTitle(topic), null]]);
    const first = topic.variants[0];
    const lead = say(`${key}.lead`, { tasks: first.length });
    const via: VisitVia = 'sheet';
    const onPaper = `${urls.play}${TRIAL_PATH}?${GAME_PARAM}=${encodeURIComponent(topic.game)}&${VIA_PARAM}=${via}`;
    const questions: Question[] = [
      { q: say('sheets.printQ'), a: say('sheets.printA', { tasks: first.length }) },
      { q: say('sheets.ageQ', { sheet: sheetTitle(topic) }), a: say('sheets.ageA', { from, to }) },
      { q: say('sheets.newQ'), a: say('sheets.newA', { variants: topic.variants.length }) },
    ];
    return {
      ...base,
      ...stamp,
      kind: 'sheet',
      slug,
      title: say(`${key}.metaTitle`),
      description: say(`${key}.description`),
      name: sheetTitle(topic),
      line: say(`${key}.description`),
      body: [
        trail.html,
        `<h1>${esc(sheetTitle(topic))}</h1>`,
        `<p class="lead">${esc(lead)}</p>`,
        `<div class="sheet-tools"><button class="btn btn-try" type="button" data-sheet-print>${esc(say('sheets.print'))}</button><button class="btn btn-parent" type="button" data-sheet-new>${esc(say('sheets.new'))}</button></div>`,
        `<div class="paper" data-sheet="${esc(topic.game)}"><section class="paper-page"><h2>${esc(sheetTitle(topic))}</h2><p class="paper-name">${esc(say('sheets.name'))}: <span class="blank long"></span></p><ol class="rows" data-sheet-rows>${sheetRows(first, 'q')}</ol><footer class="paper-foot"><div>${qrSvg(onPaper)}</div><p><b>Pulsar Kids</b><br>${esc(say('sheets.qr'))}<br>${esc(urls.site.replace(/^https?:\/\//, ''))}</p></footer></section><section class="paper-page paper-answers"><h2>${esc(say('sheets.answers'))}: ${esc(sheetTitle(topic))}</h2><ol class="rows" data-sheet-answers>${sheetRows(first, 'a')}</ol></section></div>`,
        `<script type="application/json" id="sheet-variants">${JSON.stringify(topic.variants).replace(/</g, '\\u003c')}</script>`,
        gate(),
        tryButton(topic.game),
        questionsHtml(say('sheets.qaTitle'), questions),
        `<p class="sheet-link"><a href="${at('worksheets/')}">${esc(say('sheets.all'))}</a></p>`,
      ].join('\n'),
      markdown: [`# ${sheetTitle(topic)}`, '', lead, '', ...first.map((row, i) => `${i + 1}. ${row.q}`), '', ...questionsMd(say('sheets.qaTitle'), questions)].join('\n'),
      ld: [
        { '@type': 'LearningResource', '@id': `${absolute(slug)}#sheet`, name: sheetTitle(topic), description: say(`${key}.description`), url: absolute(slug), inLanguage: lang, learningResourceType: 'Worksheet', typicalAgeRange: `${from}-${to}`, isFamilyFriendly: true, isPartOf: website, provider: organization, ...datesLd(stamp) },
        trail.ld,
        questionsLd(absolute(slug), questions),
      ],
    };
  };

  /**
   * The sheet maker (PRD v4.1 §6): maths or flags, an age, 1–10 pages — drawn by `src/scripts/printables/page.ts`
   * from the game's own sums and flags; every page carries the logo, the parents' portal and a QR code to sign up.
   * The sheets of one topic each follow it, as before.
   */
  const maker = (): string => {
    const m = (key: string, params?: Params): string => say(`sheets.maker.${key}`, params);
    const ages = PRINTABLES.ages;
    const signup = `${urls.parents}/parent-login${queryOfSource({ source: 'printable', medium: 'print' })}&${SIGNUP_PARAM}=1`;
    const words = {
      age: m('age'),
      title: { math: m('mathTitle'), flags: m('flagsTitle') },
      flagsAsk: m('flagsAsk'),
      answers: say('sheets.answers'),
      name: `${say('sheets.name')}:`,
      date: m('date'),
      time: m('time'),
      again: { math: say('sheets.new'), flags: m('againFlags') },
    };
    const label = (text: string): string => `<h2 class="pm-label">${esc(text)}</h2>`;
    const subjects = (['math', 'flags'] as const).map((id) => `<button type="button" class="pm-chip" data-pm-subject="${id}" aria-pressed="${id === 'math'}"><span class="emoji" aria-hidden="true">${id === 'math' ? '➕' : '🏳️'}</span> ${esc(m(`subjects.${id}`))}</button>`).join('');
    const ops = (['add', 'sub', 'mul', 'div'] as const).map((op, i) => `<label class="pm-check"><input type="checkbox" data-pm-op="${op}"${i < 2 ? ' checked' : ''} /> ${esc(m(`op.${op}`))}</label>`).join('');
    const ticks = ([1, 2, 3, 4, 5] as const).map((d) => `<button type="button" class="pm-tick${d === 2 ? ' on' : ''}" data-pm-age="${d}" tabindex="-1">${esc(ages[d])}</button>`).join('');
    return [
      `<div class="pm" data-printables data-host="${esc(urls.parents.replace(/^https?:\/\//, ''))}">`,
      `<aside class="pm-config">`,
      label(m('subject')),
      `<div class="pm-chips">${subjects}</div>`,
      `<div data-pm-only="math">${label(m('operations'))}<div class="pm-checks">${ops}</div></div>`,
      label(m('difficulty')),
      `<input class="pm-slider" type="range" min="1" max="5" step="1" value="2" data-pm-difficulty aria-label="${esc(m('difficulty'))}" />`,
      `<div class="pm-ticks" aria-hidden="true">${ticks}</div>`,
      label(m('pages')),
      `<div class="pm-stepper"><input type="number" inputmode="numeric" min="1" max="10" step="1" value="1" data-pm-pages aria-label="${esc(m('pages'))}" /><div class="pm-arrows"><button type="button" data-pm-step="1" aria-label="+1">▲</button><button type="button" data-pm-step="-1" aria-label="−1" disabled>▼</button></div></div>`,
      `<p class="pm-hint">${esc(m('pagesHint', { max: 10 }))}</p>`,
      `<label class="pm-check"><input type="checkbox" data-pm-answers checked /> ${esc(m('withAnswers'))}</label>`,
      `<label class="pm-check"><input type="checkbox" data-pm-fields checked /> ${esc(m('fields'))}</label>`,
      `<div class="pm-actions"><button class="btn btn-try" type="button" data-pm-print><span class="emoji" aria-hidden="true">🖨</span> ${esc(say('sheets.print'))}</button><button class="btn btn-parent" type="button" data-pm-print><span class="emoji" aria-hidden="true">📄</span> ${esc(m('pdf'))}</button><button class="btn btn-parent" type="button" data-pm-again><span class="emoji" aria-hidden="true">🔄</span> <span>${esc(say('sheets.new'))}</span></button></div>`,
      `<p class="pm-hint">${esc(m('pdfHint'))}</p>`,
      `</aside>`,
      `<div class="pm-preview"><div id="printable-sheet-area" class="pm-sheets"></div></div>`,
      `</div>`,
      `<template id="printables-qr">${qrSvg(signup)}</template>`,
      `<script type="application/json" id="printables-data">${scriptJson(PRINTABLES)}</script>`,
      `<script type="application/json" id="printables-words">${scriptJson(words)}</script>`,
    ].join('');
  };

  const sheets = (): GamesPage => {
    const slug = 'worksheets/';
    const trail = crumbs([[say('sheets.all'), null]]);
    return {
      ...base,
      ...stamp,
      kind: 'sheets',
      slug,
      title: say('sheets.metaTitle'),
      description: say('sheets.description'),
      name: say('sheets.all'),
      line: say('sheets.description'),
      body: [
        trail.html,
        `<h1>${esc(say('sheets.title'))}</h1>`,
        maker(),
        gate(),
      ].join('\n'),
      markdown: [`# ${say('sheets.title')}`, '', say('sheets.maker.lead'), '', ...SHEETS.map((topic) => `- [${sheetTitle(topic)}](${absolute(`worksheets/${topic.id}/`)}): ${say(`sheets.topics.${topic.id}.description`)}`), ''].join('\n'),
      ld: [{ '@type': 'CollectionPage', '@id': `${absolute(slug)}#webpage`, name: say('sheets.title'), url: absolute(slug), inLanguage: lang, isPartOf: website, ...datesLd(stamp), mainEntity: { '@type': 'ItemList', itemListElement: SHEETS.map((topic, i) => ({ '@type': 'ListItem', position: i + 1, name: sheetTitle(topic), url: absolute(`worksheets/${topic.id}/`) })) } }, trail.ld],
    };
  };

  /** The topics the questions page sorts its questions into (PRD v4.1 §4.2): payment, safety, screen time, method. */
  const FAQ_TOPICS = ['all', 'payment', 'safety', 'screen', 'method'] as const;
  const FAQ_TOPIC: Record<string, (typeof FAQ_TOPICS)[number]> = {
    what: 'method',
    school: 'method',
    age: 'method',
    langs: 'method',
    install: 'method',
    mistake: 'method',
    try: 'method',
    time: 'screen',
    habit: 'screen',
    ads: 'safety',
    privacy: 'safety',
    cost: 'payment',
  };

  /**
   * All the parents' questions about Pulsar Kids (`faq.*` of the site's dictionary), on a page of their own: the main
   * page shows only the first few and leads here. Each is a question that opens to its answer, all in one style.
   */
  const faqPage = (): GamesPage => {
    const slug = FAQ_SLUG;
    const numbers = catalogNumbers(lang);
    const filled = (key: string): string => translate(lang, key, { games: numbers.games, levels: numbers.steps, galaxies: numbers.galaxies });
    const ids = Object.entries(dictionaries[lang].faq as Dict).filter(([, pair]) => typeof pair !== 'string').map(([id]) => id);
    const questions: Question[] = ids.map((id) => ({ q: filled(`faq.${id}.title`), a: filled(`faq.${id}.text`) }));
    const stamp = { published: firstOn(MAIN_SOURCE(lang)) ?? PAGES_REWRITTEN, modified: later(changedOn(MAIN_SOURCE(lang)), PAGES_REWRITTEN) };
    const trail = crumbs([[say('faqPage.link'), null]]);
    const extra = (id: string): string => (id === 'privacy' ? ` <a href="${at('privacy/')}">${esc(translate(lang, 'footer.privacy'))}</a>` : '');
    return {
      ...base,
      ...stamp,
      kind: 'faq',
      slug,
      title: say('faqPage.metaTitle'),
      description: say('faqPage.description'),
      name: say('faqPage.link'),
      line: say('faqPage.description'),
      body: [
        trail.html,
        `<h1>${esc(filled('faq.title'))}</h1>`,
        `<p class="lead">${esc(say('faqPage.lead'))}</p>`,
        // Topics and a search box over the questions (PRD v4.1 §4.2) — `src/scripts/faq.ts`.
        `<div class="faq-tools" data-faq-tools><input class="faq-search" type="search" placeholder="${esc(say('faqPage.search'))}" aria-label="${esc(say('faqPage.search'))}" /><div class="faq-topics">${FAQ_TOPICS.map((topic) => `<button type="button" data-topic-chip="${topic}" aria-pressed="${topic === 'all'}">${esc(say(`faqPage.topics.${topic}`))}</button>`).join('')}</div></div>`,
        `<div class="faq-list">${ids.map((id, i) => `<details class="faq-item" data-topic="${FAQ_TOPIC[id] ?? 'method'}"${i === 0 ? ' open' : ''}><summary>${esc(questions[i].q)}</summary><p>${esc(questions[i].a)}${extra(id)}</p></details>`).join('')}</div>`,
        `<p class="faq-empty" data-faq-empty hidden>${esc(say('faqPage.empty'))}</p>`,
        tryButton(LETTERS[lang]),
      ].join('\n'),
      markdown: [`# ${filled('faq.title')}`, '', say('faqPage.lead'), '', ...questions.flatMap(({ q, a }) => [`## ${q}`, '', a, ''])].join('\n'),
      ld: [{ '@type': 'WebPage', '@id': `${absolute(slug)}#webpage`, name: filled('faq.title'), url: absolute(slug), inLanguage: lang, isPartOf: website, ...datesLd(stamp) }, trail.ld, questionsLd(absolute(slug), questions)],
    };
  };

  /**
   * The page of contacts (the owner, 2026-11-25): the letter form moved here from the main page — its window is
   * `letter.html`, put in by `renderGamesPage` for this kind of page alone —, beside it the address and the questions.
   */
  const contacts = (): GamesPage => {
    const slug = 'contacts/';
    const trail = crumbs([[say('contactsPage.link'), null]]);
    const card = (icon: string, title: string, text: string, action: string): string =>
      `<article class="card contact-card"><div class="icon" aria-hidden="true"><span class="emoji">${icon}</span></div><h2>${esc(title)}</h2><p>${esc(text)}</p>${action}</article>`;
    return {
      ...base,
      ...stamp,
      kind: 'contacts',
      slug,
      title: say('contactsPage.metaTitle'),
      description: say('contactsPage.description'),
      name: say('contactsPage.link'),
      line: say('contactsPage.description'),
      body: [
        trail.html,
        `<h1>${esc(say('contactsPage.title'))}</h1>`,
        `<p class="lead">${esc(say('contactsPage.lead'))}</p>`,
        `<div class="contacts">`,
        card('✉️', translate(lang, 'feedback.title'), translate(lang, 'feedback.sub'), `<button class="btn btn-play letter-open" type="button" data-letter-open><span class="emoji" aria-hidden="true">✉️</span> ${esc(translate(lang, 'nav.write'))}</button>`),
        card('📮', say('contactsPage.mail.title'), say('contactsPage.mail.text'), `<a class="contact-mail" href="mailto:${esc(CONTACT_EMAIL)}">${esc(CONTACT_EMAIL)}</a>`),
        card('💬', say('contactsPage.faq.title'), say('contactsPage.faq.text'), `<a class="btn btn-parent" href="${at('faq/')}">${esc(translate(lang, 'faqPage.all'))} →</a>`),
        `</div>`,
      ].join('\n'),
      markdown: [`# ${say('contactsPage.title')}`, '', say('contactsPage.lead'), '', `## ${translate(lang, 'feedback.title')}`, '', translate(lang, 'feedback.sub'), '', `## ${say('contactsPage.mail.title')}`, '', `${say('contactsPage.mail.text')} ${CONTACT_EMAIL}`, '', `## ${say('contactsPage.faq.title')}`, '', say('contactsPage.faq.text'), ''].join('\n'),
      ld: [
        { '@type': 'ContactPage', '@id': `${absolute(slug)}#webpage`, name: say('contactsPage.title'), url: absolute(slug), inLanguage: lang, isPartOf: website, about: organization, ...datesLd(stamp) },
        trail.ld,
      ],
    };
  };

  return [about(), contacts(), faqPage(), ...GUIDES.map(guide), sheets(), ...SHEETS.map(sheet)];
}

/** The parents' questions, all of them. */
export const FAQ_SLUG = 'faq/';
/** Where the questions are written: the main page's dictionary. */
const MAIN_SOURCE = (lang: SiteLang): string => `website/src/locales/${lang}.json`;

