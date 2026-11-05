import { agesOf, gameSlug, loadObservationArt, loadObservations, loadSheets, type CatalogObservation, type CatalogSheet } from '@pulsar/catalog';
import { createTranslator, type Dict, type Params } from '@pulsar/i18n';
import { CONTACT_EMAIL, GAME_PARAM, TRIAL_PATH, VIA_PARAM, type PublicUrls, type VisitVia } from '@pulsar/platform';
import qrcode from 'qrcode-generator';
import { DEFAULT_LANG, SITE_LANGS, sitePath, type SiteLang } from '../src/languages.ts';
import { OPERATOR } from '../src/operator.ts';
import { changedOn, firstOn, later, PAGES_REWRITTEN } from './dates.ts';
import { clockSvg, datesLd, esc, gamesPages, MAX_DESCRIPTION, MAX_TITLE, questionsHtml, questionsLd, questionsMd, trialOfGame, updatedHtml, type GamesPage, type Question } from './games.ts';
import type { Dictionaries } from './pages.ts';

/**
 * The pages beside the games, stood in the same template (`games.html`) and listed like them in `sitemap.xml` and `llms.txt`:
 *
 *   /about/                 who makes Pulsar Kids
 *   /guides/<id>/           an answer to what parents ask an assistant, leading to real games
 *   /worksheets/            the sheets to print
 *   /worksheets/<topic>/    one sheet: rows of sums, the answers, a QR code into the game
 *   /observations/          the observations: not games — the child notes what they see each morning
 *   /observations/<id>/     one observation: its steps, an example morning and what the game says about it
 *

 * The words are `src/locales/pages/<lang>.json`. Numbers of games are `{games}`; a price is never said here, so nothing on
 * these pages changes with the paid mode. Every claim must be something the game does: the same rule as the main page.
 */
const PAGES_SOURCE = (lang: SiteLang): string => `site/src/locales/pages/${lang}.json`;

/** The games a guide leads to, by language: a language's own Language pack goes first in that language. */
const LETTERS: Record<SiteLang, string> = { uk: 'language:alphabet', en: 'language:en_alphabet', pl: 'language:pl_alphabet' };
const GUIDES: { id: string; games: (lang: SiteLang) => string[] }[] = [
  { id: 'no-ads-no-install', games: (lang) => [LETTERS[lang], 'math:add', 'logic:clock', 'geography:flags'] },
  { id: 'three-languages', games: () => ['language:alphabet', 'language:pl_alphabet', 'language:en_alphabet', 'language:wordsearch'] },
  { id: 'harder-math', games: () => ['math:fractions', 'math:mul', 'math:balance', 'math:geometry', 'math:maze', 'math:word_problems'] },
];

const SHEETS = loadSheets();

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
  const updated = updatedHtml(say('qa.updated'), lang, stamp.modified);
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
      body: [trail.html, `<h1>${esc(say('aboutPage.title'))}</h1>`, `<p class="lead">${esc(say('aboutPage.lead'))}</p>`, sectionsHtml(sections), `<p class="sheet-link"><a href="${at('privacy/')}">${esc(translate(lang, 'footer.privacy'))}</a> · <a href="${at('terms/')}">${esc(translate(lang, 'footer.terms'))}</a> · <a href="mailto:${esc(CONTACT_EMAIL)}">${esc(CONTACT_EMAIL)}</a></p>`, updated].join('\n'),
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
        tryButton(ids(lang)[0]),
        sectionsHtml(sections),
        `<section><h2>${esc(say('guides.gamesTitle'))}</h2><div class="grid">${picked.map((page) => page.card).join('')}</div></section>`,
        `<p class="sheet-link"><a href="${at('games/')}">${esc(translate(lang, 'catalog.all'))}</a></p>`,
        updated,
      ].join('\n'),
      markdown: [`# ${say(`${key}.title`)}`, '', say(`${key}.lead`), '', ...sectionsMd(sections), `## ${say('guides.gamesTitle')}`, '', ...picked.map((page) => `- [${page.name}](${absolute(page.slug)}): ${page.line}`), ''].join('\n'),
      ld: [
        { '@type': 'Article', '@id': `${absolute(slug)}#article`, headline: say(`${key}.title`), description: say(`${key}.description`), url: absolute(slug), inLanguage: lang, isPartOf: website, author: organization, publisher: organization, ...datesLd(stamp) },
        trail.ld,
        ...(questions.length ? [questionsLd(absolute(slug), questions)] : []),
      ],
    };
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
        tryButton(topic.game),
        questionsHtml(say('sheets.qaTitle'), questions),
        `<p class="sheet-link"><a href="${at('worksheets/')}">${esc(say('sheets.all'))}</a></p>`,
        updated,
      ].join('\n'),
      markdown: [`# ${sheetTitle(topic)}`, '', lead, '', ...first.map((row, i) => `${i + 1}. ${row.q}`), '', ...questionsMd(say('sheets.qaTitle'), questions)].join('\n'),
      ld: [
        { '@type': 'LearningResource', '@id': `${absolute(slug)}#sheet`, name: sheetTitle(topic), description: say(`${key}.description`), url: absolute(slug), inLanguage: lang, learningResourceType: 'Worksheet', typicalAgeRange: `${from}-${to}`, isFamilyFriendly: true, isPartOf: website, provider: organization, ...datesLd(stamp) },
        trail.ld,
        questionsLd(absolute(slug), questions),
      ],
    };
  };

  const sheets = (): GamesPage => {
    const slug = 'worksheets/';
    const trail = crumbs([[say('sheets.all'), null]]);
    const list = SHEETS.map((topic) => `<article class="card card-game"><div class="icon emoji" aria-hidden="true">📝</div><div class="card-body"><h3><a href="${at(`worksheets/${topic.id}/`)}">${esc(sheetTitle(topic))}</a></h3><p>${esc(say(`sheets.topics.${topic.id}.description`))}</p><span class="tag">${esc(translate(lang, 'catalog.agesValue', { from: topic.ages[0], to: topic.ages[1] }))}</span></div></article>`);
    return {
      ...base,
      ...stamp,
      kind: 'sheets',
      slug,
      title: say('sheets.metaTitle'),
      description: say('sheets.description'),
      name: say('sheets.all'),
      line: say('sheets.description'),
      body: [trail.html, `<h1>${esc(say('sheets.title'))}</h1>`, `<p class="lead">${esc(say('sheets.lead'))}</p>`, `<section><div class="grid">${list.join('')}</div></section>`, updated].join('\n'),
      markdown: [`# ${say('sheets.title')}`, '', say('sheets.lead'), '', ...SHEETS.map((topic) => `- [${sheetTitle(topic)}](${absolute(`worksheets/${topic.id}/`)}): ${say(`sheets.topics.${topic.id}.description`)}`), ''].join('\n'),
      ld: [{ '@type': 'CollectionPage', '@id': `${absolute(slug)}#webpage`, name: say('sheets.title'), url: absolute(slug), inLanguage: lang, isPartOf: website, ...datesLd(stamp), mainEntity: { '@type': 'ItemList', itemListElement: SHEETS.map((topic, i) => ({ '@type': 'ListItem', position: i + 1, name: sheetTitle(topic), url: absolute(`worksheets/${topic.id}/`) })) } }, trail.ld],
    };
  };

  // ---- Observations: not games — a section of their own (`observations.*`, `@pulsar/catalog` → `observations.json`) ----
  const observations = loadObservations(lang);
  const obsStamp = {
    published: firstOn(OBSERVATIONS_SOURCE, PAGES_SOURCE(lang)) ?? PAGES_REWRITTEN,
    modified: later(changedOn(OBSERVATIONS_SOURCE, PAGES_SOURCE(lang)), PAGES_REWRITTEN),
  };
  const obsUpdated = updatedHtml(say('qa.updated'), lang, obsStamp.modified);
  const obsSlug = (o: CatalogObservation): string => `${OBSERVATIONS_SLUG}${gameSlug(o.sub)}/`;
  const number = (n: number): string => `${n < 0 ? '−' : ''}${new Intl.NumberFormat(lang, { maximumFractionDigits: 1 }).format(Math.abs(n))}`;
  /** A description cut at a pause so that it fits (`MAX_DESCRIPTION`). */
  const fit = (make: (blurb: string) => string, blurb: string): string => {
    const whole = make(blurb);
    if (whole.length <= MAX_DESCRIPTION) return whole;
    const room = MAX_DESCRIPTION - make('').length - 1;
    const cut = blurb.slice(0, room);
    const pause = Math.max(cut.lastIndexOf(','), cut.lastIndexOf(' —'), cut.lastIndexOf(':'));
    return make(`${(pause > room / 2 ? cut.slice(0, pause) : cut.slice(0, cut.lastIndexOf(' '))).trim()}…`);
  };
  const obsCard = (o: CatalogObservation): string => {
    const [from, to] = agesOf(o);
    return `<article class="card card-game"><div class="icon emoji" aria-hidden="true">${esc(o.icon)}</div><div class="card-body"><h3><a href="${at(obsSlug(o))}">${esc(o.title)}</a></h3><p>${esc(o.blurb)}</p><span class="tag">${esc(translate(lang, 'catalog.agesValue', { from, to }))}</span></div></article>`;
  };

  const observationsIndex = (): GamesPage => {
    const slug = OBSERVATIONS_SLUG;
    const sections = sectionsOf('observations.sections');
    const trail = crumbs([[say('observations.all'), null]]);
    const questions: Question[] = sections.filter(({ title }) => title.endsWith('?')).map(({ title, text }) => ({ q: title, a: text }));
    return {
      ...base,
      ...obsStamp,
      kind: 'observations',
      slug,
      title: say('observations.metaTitle'),
      description: say('observations.description'),
      name: say('observations.all'),
      line: say('observations.description'),
      body: [
        trail.html,
        `<h1>${esc(say('observations.title'))}</h1>`,
        `<p class="lead">${esc(say('observations.lead'))}</p>`,
        `<section><h2>${esc(say('observations.listTitle'))}</h2><div class="grid">${observations.map(obsCard).join('')}</div></section>`,
        sectionsHtml(sections),
        `<p class="sheet-link"><a href="${at('games/')}">${esc(translate(lang, 'catalog.all'))}</a></p>`,
        obsUpdated,
      ].join('\n'),
      markdown: [
        `# ${say('observations.title')}`,
        '',
        say('observations.lead'),
        '',
        `## ${say('observations.listTitle')}`,
        '',
        ...observations.map((o) => `- [${o.title}](${absolute(obsSlug(o))}): ${o.blurb}`),
        '',
        ...sectionsMd(sections),
      ].join('\n'),
      ld: [
        { '@type': 'CollectionPage', '@id': `${absolute(slug)}#webpage`, name: say('observations.title'), url: absolute(slug), inLanguage: lang, isPartOf: website, ...datesLd(obsStamp), mainEntity: { '@type': 'ItemList', itemListElement: observations.map((o, i) => ({ '@type': 'ListItem', position: i + 1, name: o.title, url: absolute(obsSlug(o)) })) } },
        trail.ld,
        ...(questions.length ? [questionsLd(absolute(slug), questions)] : []),
      ],
    };
  };

  const observationPage = (o: CatalogObservation): GamesPage => {
    const slug = obsSlug(o);
    const [from, to] = agesOf(o);
    const trail = crumbs([[say('observations.all'), OBSERVATIONS_SLUG], [o.title, null]]);
    const hour = o.opensUntil ?? 0;
    const questions: Question[] = [
      { q: say('observations.gameQ', { name: o.title }), a: say('observations.gameA', { name: o.title }) },
      ...(o.opensUntil !== null ? [{ q: say('observations.hourQ', { hour }), a: say('observations.hourA') }] : []),
      { q: say('observations.placeQ'), a: say('observations.placeA') },
      { q: say('observations.wearQ'), a: say('observations.wearA') },
    ];
    const facts: [string, string][] = [
      [say('observations.factAges'), translate(lang, 'catalog.agesValue', { from, to })],
      [say('observations.factWhen'), o.opensUntil !== null ? say('observations.whenValue', { hour }) : say('observations.whenAny')],
      [say('observations.factReward'), say('observations.rewardValue')],
      [say('observations.factPlace'), say('observations.placeValue')],
      [say('observations.factHistory'), say('observations.historyValue')],
    ];
    const ex = o.example;
    const stepNote = (step: CatalogObservation['steps'][number]): string =>
      step.kind === 'clock'
        ? say('observations.clockStep')
        : step.kind === 'number'
          ? say('observations.numberStep', { min: number(step.min ?? 0), max: number(step.max ?? 0), unit: step.unit ?? '', step: number(step.step ?? 1) })
          : (step.note ?? '');
    const stepsHtml = o.steps
      .map(
        (step) =>
          `<li><h3>${esc(step.ask)}</h3><p>${esc(stepNote(step))}</p>${
            step.options ? `<div class="obs-options">${step.options.map((opt) => `<figure>${picture(opt.icon)}<figcaption>${esc(opt.label)}</figcaption></figure>`).join('')}</div>` : step.kind === 'clock' ? `<div class="obs-clock">${clockSvg(ex.time)}</div>` : ''
          }</li>`,
      )
      .join('');
    const exampleHtml = [
      `<div class="obs-day"><span class="obs-clock-small">${clockSvg(ex.time)}</span>${ex.icons.map((icon) => picture(icon)).join('')}${ex.value ? `<span class="obs-temp" style="background:${esc(ex.value.color ?? '#e2e8f0')}">${esc(ex.value.text)}</span>` : ''}<span class="obs-time">${esc(ex.timeText)}</span></div>`,
      `<p class="obs-headline">${esc(ex.headline)}</p>`,
      `<h3>${esc(ex.title)}</h3>`,
      `<ul class="obs-wear">${ex.lines.map((line) => `<li>${picture(line.icon)}<span><b>${esc(line.text)}</b>${line.why ? `<small>${esc(line.why)}</small>` : ''}</span></li>`).join('')}</ul>`,
      ex.notes.length ? `<ul class="obs-notes">${ex.notes.map((note) => `<li>${picture(note.icon)}<span>${esc(note.text)}</span></li>`).join('')}</ul>` : '',
    ].join('');
    const title = [say('observations.metaPage', { name: o.title }), say('observations.metaShort', { name: o.title })].find((t) => t.length <= MAX_TITLE) ?? o.title;
    const description = fit((blurb) => say('observations.pageDescription', { name: o.title, from, to, blurb }), o.blurb.charAt(0).toLocaleLowerCase(lang) + o.blurb.slice(1));
    return {
      ...base,
      ...obsStamp,
      kind: 'observation',
      slug,
      id: o.id,
      title,
      description,
      name: o.title,
      line: o.blurb,
      body: [
        trail.html,
        `<h1><small class="eyebrow">${esc(say('observations.eyebrow', { from, to }))}</small> <span class="emoji" aria-hidden="true">${esc(o.icon)}</span> ${esc(o.title)}</h1>`,
        `<p class="lead">${esc(o.blurb)}</p>`,
        tryButton(o.id),
        `<section><h2>${esc(say('observations.stepsTitle'))}</h2><p class="sub">${esc(say('observations.stepsLead'))}</p><ol class="obs-steps">${stepsHtml}</ol></section>`,
        `<section><h2>${esc(say('observations.exampleTitle'))}</h2><div class="obs-example">${exampleHtml}</div></section>`,
        o.intro ? `<section><h2>${esc(say('observations.tells'))}</h2><blockquote class="tells">${esc(o.intro)}</blockquote></section>` : '',
        `<section><h2>${esc(say('observations.facts'))}</h2><dl class="facts">${facts.map(([name, value]) => `<div><dt>${esc(name)}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl></section>`,
        questionsHtml(say('observations.qaTitle'), questions),
        `<p class="sheet-link"><a href="${at(OBSERVATIONS_SLUG)}">${esc(say('observations.all'))}</a> · <a href="${at('games/')}">${esc(translate(lang, 'catalog.all'))}</a></p>`,
        obsUpdated,
      ].join('\n'),
      markdown: [
        `# ${o.title}`,
        '',
        `> ${say('observations.eyebrow', { from, to })}`,
        '',
        o.blurb,
        ...(o.intro ? ['', o.intro] : []),
        '',
        `## ${say('observations.stepsTitle')}`,
        '',
        ...o.steps.map((step, i) => `${i + 1}. ${step.ask}${step.options ? ` (${step.options.map((opt) => opt.label).join(', ')})` : ''}`),
        '',
        `## ${say('observations.exampleTitle')}`,
        '',
        `${ex.timeText}${ex.value ? `, ${ex.value.text}` : ''}. ${ex.headline}`,
        '',
        `### ${ex.title}`,
        '',
        ...ex.lines.map((line) => `- ${line.text}${line.why ? ` — ${line.why}` : ''}`),
        ...ex.notes.map((note) => `- ${note.text}`),
        '',
        `## ${say('observations.facts')}`,
        '',
        ...facts.map(([name, value]) => `- **${name}**: ${value}`),
        '',
        ...questionsMd(say('observations.qaTitle'), questions),
        `[${translate(lang, 'catalog.try')}](${trialOfGame(urls.play, o.id)}) — ${translate(lang, 'catalog.tryNote')}`,
        '',
      ].join('\n'),
      ld: [
        {
          '@type': 'LearningResource',
          '@id': `${absolute(slug)}#observation`,
          name: o.title,
          description: o.blurb,
          url: absolute(slug),
          inLanguage: lang,
          learningResourceType: 'Observation',
          typicalAgeRange: `${from}-${to}`,
          isFamilyFriendly: true,
          isPartOf: website,
          provider: organization,
          ...datesLd(obsStamp),
        },
        trail.ld,
        questionsLd(absolute(slug), questions),
      ],
    };
  };

  return [about(), ...GUIDES.map(guide), sheets(), ...SHEETS.map(sheet), ...(observations.length ? [observationsIndex(), ...observations.map(observationPage)] : [])];
}

/** The section of the observations — not games, so not under `/games/`. */
export const OBSERVATIONS_SLUG = 'observations/';
const OBSERVATIONS_SOURCE = 'packages/catalog/src/observations.json';
const OBSERVATION_ART = loadObservationArt();

/** A picture of an observation: a drawing of its own (`art:<id>`), or an emoji. */
function picture(icon: string, className = 'obs-pic'): string {
  const svg = icon.startsWith('art:') ? OBSERVATION_ART[icon.slice(4)] : undefined;
  return svg ? svg.replace('<svg', `<svg class="${className}"`) : `<span class="${className} emoji" aria-hidden="true">${esc(icon)}</span>`;
}
