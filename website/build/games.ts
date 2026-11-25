import { galaxyIconOf, galaxyIconSvg } from '@pulsar/brand/galaxies';
import { fullCatalog, siteCatalog } from './visibility.ts';
import { agesOf, gameSlug, loadArt, type CatalogFace, type CatalogGalaxy, type CatalogGame, type CatalogGlyph, type CatalogPicture, type CatalogSample } from '@pulsar/catalog';
import { createTranslator, type Params } from '@pulsar/i18n';
import { GAME_PARAM, TRIAL_PATH, VIA_PARAM, type PublicUrls, type VisitVia } from '@pulsar/platform';
import { DEFAULT_LANG, SITE_LANGS, sitePath, type SiteLang } from '../src/languages.ts';
import { PAGES_REWRITTEN, gameDates, later, publicHas } from './dates.ts';
import { siteImage } from './images.ts';
import type { Dictionaries } from './pages.ts';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

/** A galaxy's drawn planet (`@pulsar/brand/galaxies`, as in the game), or its emoji when it has no drawing. */
function galaxyMark(galaxy: { id: string; icon: string }): string {
  const drawn = galaxyIconOf(galaxy.id);
  return drawn ? galaxyIconSvg(drawn) : `<span class="emoji" aria-hidden="true">${esc(galaxy.icon)}</span>`;
}

/**
 * A page for every game — and for every galaxy, and one that lists them all.
 *
 * A parent does not search for «learning games»: they search for «multiplication
 * game», «flags of the world for kids», «gry matematyczne klasa 1». Each game
 * gets an address of its own that answers such a search and opens THAT game
 * with no sign-up (`play.…/try?game=<id>&via=page`):
 *
 *   /games/                 every galaxy and its games
 *   /games/math/            the games of one galaxy
 *   /games/math/add/        one game
 *
 * and the same under `/uk/` and `/pl/`. Nothing here is written by hand: the
 * games come from `@pulsar/catalog` — the game's own catalogue, with three
 * real tasks of every game (from the first, the middle and the last step), which is
 * what makes one page unlike another — and the words around them from the
 * site's dictionary (`catalog.*`). A game whose card says little may have a
 * paragraph of its own there, `catalog.about.<module>.<sub>`: what it teaches
 * and how it grows, told to a parent — every number in it must be the game's. `pages.ts` stands each page in the template
 * `games.html`; `seo.ts` lists them in `sitemap.xml` and `llms.txt`.
 *
 * A page exists in a language only when the game is written in it, and names
 * as its other languages only those that have it too.
 */
/** The age a first grade subtracts: a child of 6 is in the first grade here, of 7 in Poland. */
const GRADE_ONE_AGE: Record<SiteLang, number> = { uk: 5, en: 5, pl: 6 };

export const GAMES_SLUG = 'games/';

const BRAND = ' — Pulsar Kids';
const TITLE_ROOM = 64;
/** The sheet to print that a game's page leads to: where a game has several, the one its youngest players start with. */
const SHEET_OF_GAME: Record<string, string> = { 'math:add': 'add-10', 'math:sub': 'sub-10', 'math:mul': 'mul', 'math:div': 'div', 'math:compare': 'compare' };
/** How many other games of its galaxy a game's page leads to. */
const NEIGHBOURS = 4;
/** A card's word longer than this is a sentence: such cards stand one to a row, as the game lists them. */
const MAX_TILE_LABEL = 24;

export type GamesPageKind = 'index' | 'galaxy' | 'game' | 'about' | 'contacts' | 'guide' | 'sheets' | 'sheet' | 'faq';

export interface GamesPage {
  kind: GamesPageKind;
  /** Its address under a language's main page: `'games/math/add/'`. */
  slug: string;
  /** The languages this page exists in. */
  langs: SiteLang[];
  title: string;
  description: string;
  /** The page's own content, as HTML. */
  body: string;
  /** Its structured data: the nodes of a JSON-LD `@graph`. */
  ld: object[];
  /** The same content as Markdown, served beside the page as `index.md`. */
  markdown: string;
  /** What `llms.txt` says of it: a name and a line. */
  name: string;
  line: string;
  /**
   * Whether search engines are asked to list it. A game's page that says
   * mostly what the next one says too (`alike` above `ALIKE_LIMIT`) is built
   * and linked to, but marked `noindex` and kept out of `sitemap.xml`: a
   * search engine that meets look-alike pages thinks less of the whole site.
   * It comes back by itself once the game has more of its own to show — a
   * longer blurb, an intro, tasks that differ.
   */
  index: boolean;
  /** The share of what the page says that the next game's page says too: 0…1. */
  alike: number;
  /** When the page was published and last changed (`dates.ts`). Unknown ones are not said. */
  published?: string | null;
  modified?: string | null;
  /** The picture a link to it shows: its own where one was made (`scripts/og-images.ts`), or the site's. */
  ogImage?: string;
  /** A game's id, its card for other pages, and its first board for its picture. */
  id?: string;
  card?: string;
  board?: string;
}

/** A description a search result shows whole. */
export const MAX_DESCRIPTION = 158;
/** A title a search result shows whole. */
export const MAX_TITLE = 64;

/** A question of parents on a page, with an answer that stands on its own. */
export interface Question {
  q: string;
  a: string;
}
export const questionsHtml = (title: string, list: Question[]): string =>
  `<section class="qa"><h2>${esc(title)}</h2>${list.map(({ q, a }) => `<div><h3>${esc(q)}</h3><p>${esc(a)}</p></div>`).join('')}</section>`;
export const questionsLd = (id: string, list: Question[]): object => ({ '@type': 'FAQPage', '@id': `${id}#questions`, mainEntity: list.map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });
export const questionsMd = (title: string, list: Question[]): string[] => [`## ${title}`, '', ...list.flatMap(({ q, a }) => [`### ${q}`, '', a, ''])];
/** The dates of a page, as the structured data says them. */
export const datesLd = ({ published, modified }: Pick<GamesPage, 'published' | 'modified'>): object => ({ ...(published ? { datePublished: published } : {}), ...(modified ? { dateModified: modified } : {}) });

/** A game's page must be its own for more than this share of its text. */
export const ALIKE_LIMIT = 0.6;

/** What a reader reads on a page of games, piece by piece — without the ways on to other games, which are not what the page says. */
const said = (body: string): string[] =>
  body
    .replace(/<section class="more">[\s\S]*?<\/section>/g, '')
    .replace(/<[^>]+>/g, '\n')
    .split('\n')
    .map((piece) => piece.trim())
    .filter(Boolean);

/** The share of `page`'s text that `other` has too. */
export function alikeness(page: string, other: string): number {
  const theirs = new Set(said(other));
  const own = said(page);
  const length = (pieces: string[]): number => pieces.reduce((sum, piece) => sum + piece.length, 0);
  return length(own.filter((piece) => theirs.has(piece))) / Math.max(1, length(own));
}

export const galaxySlug = (galaxy: string): string => `${GAMES_SLUG}${gameSlug(galaxy)}/`;
export const gamePageSlug = (galaxy: string, sub: string): string => `${galaxySlug(galaxy)}${gameSlug(sub)}/`;

export const esc = (text: string): string => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/** A card's line ends like a sentence. */
const sentence = (text: string): string => (/[.!?…]$/.test(text.trim()) ? text.trim() : `${text.trim()}.`);

/** Where the trial game opens in one game: the link a page's button carries (a visitor without scripts gets there too). */
export const trialOfGame = (play: string, id: string): string => `${play}${TRIAL_PATH}?${GAME_PARAM}=${encodeURIComponent(id)}&${VIA_PARAM}=${'page' satisfies VisitVia}`;

/**
 * A task drawn as the game draws it — its picture and its cards — from what the catalogue kept of
 * the board (`CatalogPicture`, `CatalogFace`): a pictogram, a portrait, a math line, a clock, a pie,
 * a figure, a table of letters, a sky of stars, the world map. Plain HTML and SVG, no script; the
 * colours are the game's own (`games.css`, `.board`), on a light board as in the game.
 */
const ART = loadArt();

/** One drawing of `art.json`, by name: written once per page as a `<symbol>` (`artSymbols`) and used where a task shows it. */
const artId = (name: string): string => `art-${name.replace(/[^a-z0-9]+/gi, '-')}`;
const viewBoxOf = (svg: string): string => /viewBox="([^"]+)"/.exec(svg)?.[1] ?? '0 0 100 100';
const artUse = (name: string): string => `<svg class="art" viewBox="${viewBoxOf(ART[name])}" aria-hidden="true"><use href="#${artId(name)}"/></svg>`;
/** The drawings a page's tasks name, once each — hidden, for the tasks to `<use>`. */
export const artSymbols = (names: Iterable<string>): string => {
  const symbols = [...new Set(names)].filter((name) => ART[name]).map((name) => `<symbol id="${artId(name)}" viewBox="${viewBoxOf(ART[name])}">${ART[name].replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '')}</symbol>`);
  return symbols.length > 0 ? `<svg class="art-defs" width="0" height="0" aria-hidden="true">${symbols.join('')}</svg>` : '';
};
/** Every drawing a task names. */
const artsOf = (task: CatalogSample): string[] => [task.picture, ...(task.cards ?? []), ...(task.targets ?? [])].flatMap((face) => (face?.art && ART[face.art] ? [face.art] : []));

const glyphsHtml = (glyphs: CatalogGlyph[]): string =>
  `<span class="glyphs">${glyphs
    .map((g) => (typeof g === 'string' ? `<span${g === '?' ? ' class="ask"' : ''}>${esc(g)}</span>` : 'text' in g ? `<span class="tone-${g.tone}">${esc(g.text)}</span>` : `<span class="frac"><span>${g.n}</span><span class="frac-bar"></span><span>${g.d}</span></span>`))
    .join('')}</span>`;

const round = (n: number): string => String(Math.round(n * 100) / 100);
const polar = (angle: number, length: number, at = 50): [string, string] => {
  const rad = ((angle - 90) * Math.PI) / 180;
  return [round(at + Math.cos(rad) * length), round(at + Math.sin(rad) * length)];
};

/** The game's analogue clock (`ClockFace`): twelve numbers, the short black hand and the long red one. */
export const clockSvg = ({ h, m }: { h: number; m: number }): string => {
  const ticks = Array.from({ length: 60 }, (_, i) => {
    const big = i % 5 === 0;
    const [x1, y1] = polar(i * 6, big ? 39.5 : 42);
    const [x2, y2] = polar(i * 6, 44);
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#64748b" stroke-width="${big ? 1.6 : 0.6}"/>`;
  }).join('');
  const numbers = Array.from({ length: 12 }, (_, i) => {
    const [x, y] = polar((i + 1) * 30, 33.5);
    return `<text x="${x}" y="${y}" font-size="10" font-weight="800" fill="#0f172a" text-anchor="middle" dominant-baseline="central">${i + 1}</text>`;
  }).join('');
  const [hx, hy] = polar((h % 12) * 30 + m * 0.5, 18);
  const [mx, my] = polar(m * 6, 26.5);
  return `<svg class="clock" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="47" fill="#fff" stroke="#334155" stroke-width="4"/>${ticks}${numbers}<line x1="50" y1="50" x2="${hx}" y2="${hy}" stroke="#0f172a" stroke-width="4.5" stroke-linecap="round"/><line x1="50" y1="50" x2="${mx}" y2="${my}" stroke="#ef4444" stroke-width="2.8" stroke-linecap="round"/><circle cx="50" cy="50" r="3.2" fill="#0f172a"/></svg>`;
};

/** A food cut into slices, some of them coloured (`PieFood`). */
const pieHtml = ({ food, denom, filled }: { food: string; denom: number; filled: number }): string => {
  const wedge = (i: number): string => {
    if (denom === 1) return `<circle cx="110" cy="110" r="100" class="${filled > 0 ? 'on' : 'off'}"/>`;
    const slice = (Math.PI * 2) / denom;
    const start = -Math.PI / 2 + i * slice;
    const end = start + slice;
    const at = (a: number): string => `${round(110 + 100 * Math.cos(a))} ${round(110 + 100 * Math.sin(a))}`;
    return `<path d="M 110 110 L ${at(start)} A 100 100 0 ${slice > Math.PI ? 1 : 0} 1 ${at(end)} Z" class="${i < filled ? 'on' : 'off'}"/>`;
  };
  return `<span class="pie"><svg viewBox="0 0 220 220" aria-hidden="true">${Array.from({ length: denom }, (_, i) => wedge(i)).join('')}</svg><span class="pie-food emoji" aria-hidden="true">${esc(food)}</span></span>`;
};

/** A figure on a small grid of cells (the mirror halves, the geometry answers). */
const shapeHtml = ({ cols, rows, cells }: { cols: number; rows: number; cells: number[] }): string =>
  `<span class="shape" style="grid-template-columns:repeat(${cols},1fr)" aria-hidden="true">${Array.from({ length: cols * rows }, (_, i) => `<span${cells.includes(i) ? ' class="on"' : ''}></span>`).join('')}</span>`;

/** A figure built of shapes (`PieceShape` on a 100×100 canvas). */
const piecesSvg = (pieces: NonNullable<CatalogPicture['pieces']>): string =>
  `<svg class="figure" viewBox="0 0 100 100" aria-hidden="true">${pieces
    .map((piece) => {
      const half = piece.size / 2;
      // The same shapes as the game's `PieceShape`.
      const regular = (n: number, start: number): string =>
        Array.from({ length: n }, (_, i) => {
          const a = ((start + (360 / n) * i) * Math.PI) / 180;
          return `${(half * Math.cos(a)).toFixed(1)},${(half * Math.sin(a)).toFixed(1)}`;
        }).join(' ');
      const shapes: Record<string, string> = {
        circle: `<circle r="${half}"/>`,
        triangle: `<polygon points="0,${-half} ${half},${half} ${-half},${half}"/>`,
        rect: `<rect x="${-half}" y="${-half / 2}" width="${piece.size}" height="${half}" rx="1"/>`,
        oval: `<ellipse rx="${half}" ry="${half * 0.62}"/>`,
        rhombus: `<polygon points="0,${-half} ${half * 0.7},0 0,${half} ${-half * 0.7},0"/>`,
        trapezoid: `<polygon points="${-half * 0.55},${-half / 2} ${half * 0.55},${-half / 2} ${half},${half / 2} ${-half},${half / 2}"/>`,
        pentagon: `<polygon points="${regular(5, -90)}"/>`,
        hexagon: `<polygon points="${regular(6, 0)}"/>`,
        semicircle: `<path d="M${-half} ${half / 2} A${half} ${half} 0 0 1 ${half} ${half / 2} Z"/>`,
      };
      const shape = shapes[piece.shape] ?? `<rect x="${-half}" y="${-half}" width="${piece.size}" height="${piece.size}" rx="1"/>`;
      return `<g transform="translate(${piece.x} ${piece.y}) rotate(${piece.rotate ?? 0})" fill="${esc(piece.color)}">${shape}</g>`;
    })
    .join('')}</svg>`;

/** A sky of stars to join; the numbered ones are joined in order, the others are only stars. */
const starsSvg = (stars: NonNullable<CatalogPicture['stars']>): string =>
  `<svg class="sky" viewBox="0 0 100 100" aria-hidden="true">${stars
    .map((star) => (star.label ? `<circle cx="${star.x}" cy="${star.y}" r="2.6" fill="#fde68a"/><text x="${star.x}" y="${star.y - 4.5}" font-size="6" font-weight="700" fill="#fff" text-anchor="middle">${esc(star.label)}</text>` : `<circle cx="${star.x}" cy="${star.y}" r="1.6" fill="#fef3c7"/>`))
    .join('')}</svg>`;

/** A table of letters or numbers, with its empty cells. */
const gridHtml = ({ cols, cells }: { cols: number; cells: string[] }): string =>
  `<span class="cells" style="grid-template-columns:repeat(${cols},1fr)" aria-hidden="true">${cells.map((cell) => `<span${cell ? '' : ' class="gap"'}>${esc(cell)}</span>`).join('')}</span>`;

const swatchHtml = (swatch: { color: string; shine?: boolean }, big = false): string => `<span class="swatch${big ? ' big' : ''}${swatch.shine ? ' shine' : ''}" style="background-color:${esc(swatch.color)}" aria-hidden="true"></span>`;

/** The languages a game — or a galaxy — is written in (and shown on the site in). */
const langsOf = (has: (galaxies: CatalogGalaxy[]) => boolean): SiteLang[] => SITE_LANGS.filter((lang) => has(siteCatalog(lang)));

/**
 * How many games a language has on the site — what every number the site says
 * is made of. Only what the owner offers counts (`visibility.ts`); a galaxy
 * that is off the site counts 0, so its card can still be asked for and is
 * then taken off the page (`pages.ts`).
 */
export const catalogNumbers = (lang: SiteLang): { games: number; galaxies: number; steps: number; perGalaxy: Record<string, number> } => {
  const galaxies = siteCatalog(lang);
  const games = galaxies.flatMap((galaxy) => galaxy.games);
  const perGalaxy = Object.fromEntries([...fullCatalog(lang).map((galaxy) => [galaxy.id, 0] as const), ...galaxies.map((galaxy) => [galaxy.id, galaxy.games.length] as const)]);
  return { games: games.length, galaxies: galaxies.length, steps: games.reduce((sum, game) => sum + game.steps, 0), perGalaxy };
};

/** The steps a game's page shows the game on: the first, the middle and the last of a path; a free game — its one. */
export const shotSteps = (game: CatalogGame): number[] => (game.kind === 'path' ? [...new Set([1, Math.ceil(game.steps / 2), game.steps])] : [1]);

/**
 * The real pictures of a game in `lang` (`scripts/game-shots.ts` → `public/shots/<lang>/<galaxy>-<game>-<n>.webp`):
 * the address of each one there is, with the step it shows. None — the page draws the tasks itself.
 */
export function shotsOf(lang: SiteLang, galaxy: string, game: CatalogGame): { src: string; step: number }[] {
  const name = `${galaxy}-${game.sub.replace(/_/g, '-')}`;
  return shotSteps(game)
    .map((step, i) => ({ step, file: `shots/${lang}/${name}-${i + 1}.webp` }))
    .filter(({ file }) => existsSync(fileURLToPath(new URL(`../public/${file}`, import.meta.url))))
    .map(({ step, file }) => ({ step, src: `/${file}` }));
}

/**
 * The games of a galaxy, each by its title and a link to its page — made from
 * the game's own catalogue, never written by hand, so a game put away
 * (`visibility.ts`) or a new one shows by itself; a galaxy whose games come in
 * sets (a language, a country) — one line per set. `llms.txt` lists them so.
 */
export function galaxyListLines(galaxy: CatalogGalaxy): { set?: string; games: { title: string; slug: string }[] }[] {
  const games = galaxy.games.map((game) => ({ title: game.title, slug: gamePageSlug(galaxy.id, game.sub), set: game.set }));
  const sets = [...new Set(games.map((game) => game.set).filter((set): set is string => !!set))];
  if (sets.length >= 2) return sets.map((set) => ({ set, games: games.filter((game) => game.set === set) }));
  return [{ games }];
}

/**
 * What a galaxy's card on the main page says (`{{@aboutMath}}` …): what the
 * galaxy is about and what kind of games it holds, in the card's language —
 * the galaxy's own `description` from the catalogue (`LearningModule.description`),
 * not a list of its games: those live on the galaxy's page, one click away.
 */
export function galaxyAboutHtml(galaxyId: string, lang: SiteLang): string {
  const galaxy = siteCatalog(lang).find((g) => g.id === galaxyId);
  return galaxy ? `<p>${esc(galaxy.description)}</p>` : '';
}

/** Every page of games in `lang`. */
export function gamesPages(lang: SiteLang, urls: PublicUrls, dictionaries: Dictionaries): GamesPage[] {
  const translate = createTranslator<string, SiteLang>(dictionaries, DEFAULT_LANG);
  const known = translate.keys();
  const t = (key: string, params?: Params): string => {
    if (!known.has(`catalog.${key}`)) throw new Error(`build/games.ts asks for «catalog.${key}», which the site's dictionary does not have`);
    return translate(lang, `catalog.${key}`, params);
  };
  /** The words of the questions of parents. */
  const ask = (key: string, params?: Params): string => translate(lang, `qa.${key}`, params);
  const dates = gameDates(lang);
  const galaxies = siteCatalog(lang);
  const home = `/${sitePath(lang)}`;
  const at = (slug: string): string => `${home}${slug}`;
  const absolute = (slug: string): string => `${urls.site}${at(slug)}`;
  const website = { '@id': `${urls.site}/#website` };
  const organization = { '@id': `${urls.site}/#organization` };

  /** The way back up, on the page and in the structured data. */
  const crumbs = (trail: [name: string, slug: string | null][]): { html: string; ld: object } => {
    const steps: [string, string | null][] = [[t('home'), ''], ...trail];
    return {
      html: `<nav class="crumbs" aria-label="${esc(translate(lang, 'header.navLabel'))}">${steps.map(([name, slug]) => (slug === null ? `<span aria-current="page">${esc(name)}</span>` : `<a href="${at(slug)}"${slug === '' ? ' data-home' : ''}>${esc(name)}</a>`)).join(' › ')}</nav>`,
      ld: { '@type': 'BreadcrumbList', itemListElement: steps.map(([name, slug], i) => ({ '@type': 'ListItem', position: i + 1, name, ...(slug === null ? {} : { item: absolute(slug) }) })) },
    };
  };

  const ages = (games: CatalogGame[]): [number, number] => [Math.min(...games.map((game) => agesOf(game)[0])), Math.max(...games.map((game) => agesOf(game)[1]))];
  /** How many different tasks a game has (`CatalogGame.uniqueTasks`): exact, or «more than» where it was counted by drawing tasks. */
  const unique = (game: CatalogGame): string | null => {
    if (!game.uniqueTasks) return null;
    const count = new Intl.NumberFormat(lang === 'en' ? 'en-GB' : lang).format(game.uniqueTasks);
    return t(game.uniqueAtLeast ? 'uniqueAtLeast' : 'uniqueValue', { count });
  };
  /** A search result shows about sixty characters of a title: the name closes it while it fits, and gives way when it does not. */
  /** What a parent types for a game, where it differs from the game's name (`catalog.seoTitle.<module>.<sub>`). */
  const searched = (game: CatalogGame): string | null => {
    const key = `seoTitle.${game.id.replace(':', '.')}`;
    return known.has(`catalog.${key}`) ? t(key) : null;
  };
  /** The grades an age suits: said as «suits», never as a promise about any school's programme. */
  const grades = (from: number, to: number): string => {
    const grade = (age: number): string => (age - GRADE_ONE_AGE[lang] < 1 ? t('gradeZero') : String(age - GRADE_ONE_AGE[lang]));
    return t('gradesValue', { from: grade(from), to: grade(to) });
  };
  const titled = (title: string): string => (title.length + BRAND.length <= TITLE_ROOM ? title + BRAND : title);
  /** A blurb cut at a pause, then at a word, so the whole description fits (`build` keeps the sentence around it). */
  const fitted = (make: (blurb: string) => string, blurb: string): string => {
    const room = MAX_DESCRIPTION - make('').length;
    if (blurb.length <= room) return make(blurb);
    const cut = blurb.slice(0, room);
    const pause = Math.max(cut.lastIndexOf(','), cut.lastIndexOf(';'), cut.lastIndexOf(':'), cut.lastIndexOf(' — '));
    return make((pause > room / 2 ? cut.slice(0, pause) : cut.slice(0, cut.lastIndexOf(' '))).trimEnd());
  };
  /** The picture of a game's page: its own, in the page's language, where it was made. */
  const pictureOf = (slug: string): string | undefined => {
    const file = `og/${lang}/games/${slug.replace(GAMES_SLUG, '').replace(/\/$/, '').replaceAll('/', '-')}.jpg`;
    return publicHas(file) ? `${urls.site}/${file}` : undefined;
  };

  /**
   * A game as a card: where it is listed — on its galaxy's page, on the page of all games, beside
   * another game. The pictogram stands beside the words, not above them (`games.css`, `.card-game`),
   * so the card is a row shorter and a phone shows more of the list at once.
   */
  const card = (galaxy: CatalogGalaxy, game: CatalogGame, hidden = false): string => {
    const [from, to] = agesOf(game);
    return `<article class="card card-game"${hidden ? ' hidden' : ''}><div class="icon emoji" aria-hidden="true">${esc(game.icon)}</div><div class="card-body"><h3><a href="${at(gamePageSlug(galaxy.id, game.sub))}">${esc(game.title)}</a></h3><p>${esc(sentence(game.blurb))}</p><span class="tag">${esc(t('agesValue', { from, to }))}</span></div></article>`;
  };

  const tryButton = (id: string): string =>
    `<div class="try"><a class="btn btn-try" data-portal="play" data-trial href="${esc(trialOfGame(urls.play, id))}"><span class="emoji" aria-hidden="true">🚀</span> ${esc(t('try'))}</a><p class="try-note"><span class="emoji" aria-hidden="true">✅</span> ${esc(t('tryNote'))}</p></div>`;

  /** A real picture of the game (a portrait, an invention): served by the child's portal, where the game keeps it. */
  const imageHtml = (src: string, big = false): string => `<img class="photo${big ? ' big' : ''}" src="${esc(`${urls.game}${src}`)}" alt="" loading="lazy" decoding="async" width="${big ? 128 : 72}" height="${big ? 128 : 72}">`;

  /** A card of the board as the game draws it (`CardFace`): its picture, then its word. */
  const faceHtml = (face: CatalogFace): string => {
    const picture = face.image
      ? imageHtml(face.image)
      : face.art && ART[face.art]
        ? artUse(face.art)
        : face.emoji
          ? `<span class="emoji${face.silhouette ? ' silhouette' : ''}" aria-hidden="true">${esc(face.emoji)}</span>`
          : '';
    const parts = [
      picture,
      face.glyphs ? glyphsHtml(face.glyphs) : '',
      face.pie ? pieHtml({ ...face.pie, food: '' }) : '',
      face.clock ? clockSvg(face.clock) : '',
      face.swatch ? swatchHtml(face.swatch) : '',
      face.shape ? shapeHtml(face.shape) : '',
      face.label ? `<span class="face-label">${esc(face.label)}</span>` : '',
    ].join('');
    const kind = [face.right ? 'right' : '', face.money ?? '', face.label && face.label.length > MAX_TILE_LABEL ? 'wide' : ''].filter(Boolean).join(' ');
    return `<li${kind ? ` class="${kind}"` : ''}>${parts}${face.right ? '<span class="tick" aria-hidden="true">✓</span>' : ''}</li>`;
  };

  /** The task's own picture, above its cards (`Stimulus`). */
  const pictureHtml = (picture: CatalogPicture): string => {
    const emoji = picture.emoji ? `<span class="emoji big${picture.silhouette ? ' silhouette' : ''}" aria-hidden="true">${esc(picture.emoji)}</span>` : '';
    // A drawing stands with its pictogram beside it: the map and the marker the child drags onto it.
    const main = picture.image ? imageHtml(picture.image, true) : picture.art && ART[picture.art] ? `${artUse(picture.art)}${emoji}` : emoji;
    const parts = [
      main,
      picture.pie ? pieHtml(picture.pie) : '',
      picture.clock ? clockSvg(picture.clock) : '',
      picture.swatch ? swatchHtml(picture.swatch, true) : '',
      picture.shape ? shapeHtml(picture.shape) : '',
      picture.pieces ? piecesSvg(picture.pieces) : '',
      picture.stars ? starsSvg(picture.stars) : '',
      picture.grid ? gridHtml(picture.grid) : '',
      picture.scene ? `<span class="scene">${picture.scene.map((chip) => `<span class="chip"><span class="emoji" aria-hidden="true">${esc(chip.emoji)}</span>${chip.label ? `<span>${esc(chip.label)}</span>` : ''}</span>`).join('')}</span>` : '',
      picture.glyphs ? glyphsHtml(picture.glyphs) : '',
      picture.label ? `<span class="face-label">${esc(picture.label)}</span>` : '',
      picture.caption ? `<span class="caption">${esc(picture.caption)}</span>` : '',
    ].join('');
    return parts ? `<div class="stimulus${picture.art?.startsWith('map:') ? ' map' : ''}">${parts}</div>` : '';
  };

  /** The board of a task: its picture, its cards, and on a board of pairs the places they go. */
  const boardHtml = (task: CatalogSample): string => {
    const picture = task.picture ? pictureHtml(task.picture) : '';
    const cards = task.cards?.length ? `<ul class="faces${task.cards.some((card) => card.label && card.label.length > MAX_TILE_LABEL) ? ' list' : ''}">${task.cards.map(faceHtml).join('')}</ul>` : '';
    const targets = task.targets?.length ? `<ul class="faces targets">${task.targets.map(faceHtml).join('')}</ul>` : '';
    return picture || cards ? `<div class="board">${picture}${cards}${targets}</div>` : '';
  };

  const sampleCard = (task: CatalogSample): string => {
    // A board the game draws is shown as it is drawn; the words of the answers are the way for a task the catalogue has no drawing of.
    const board = boardHtml(task);
    if (board) return `<article class="card task"><p class="task-text">${esc(task.prompt)}</p>${board}</article>`;
    const answers = task.answers
      ? `<p class="task-label">${esc(t('answers'))}</p><ul class="answers">${task.answers.map((answer) => `<li${answer === task.right ? ' class="right"' : ''}>${esc(answer)}${answer === task.right ? ' ✓' : ''}</li>`).join('')}</ul>`
      : task.right
        ? `<p class="task-label">${esc(t('right'))}</p><ul class="answers"><li class="right">${esc(task.right)} ✓</li></ul>`
        : task.board
          ? `<p class="task-label">${esc(t('board'))}</p><ul class="answers">${task.board.map((thing) => `<li>${esc(thing)}</li>`).join('')}</ul>`
          : '';
    // Which step of the path a task came from is the game's own business — the card shows the task itself.
    return `<article class="card task"><p class="task-text">${esc(task.prompt)}</p>${answers}</article>`;
  };

  const gamePage = (galaxy: CatalogGalaxy, game: CatalogGame): GamesPage => {
    const [from, to] = agesOf(game);
    const shots = shotsOf(lang, galaxy.id, game);
    // A journal (the Observation galaxy): questions about one morning, no levels and no right answers.
    const journal = game.mechanics.includes('UI_JOURNAL');
    const slug = gamePageSlug(galaxy.id, game.sub);
    const langs = langsOf((all) => all.some((other) => other.games.some((candidate) => candidate.id === game.id)));
    const trail = crumbs([[t('all'), GAMES_SLUG], [galaxy.title, galaxySlug(galaxy.id)], [game.title, null]]);
    const stars = game.stars[0] === game.stars[1] ? t('difficultyValue', { stars: game.stars[0] }) : t('difficultyRange', { from: game.stars[0], to: game.stars[1] });
    // On the page the stars themselves, as the game's cards draw them; in words for a screen reader and in the Markdown.
    const starsHtml = `<span class="stars" role="img" aria-label="${esc(stars)}">${[1, 2, 3].map((n) => `<span class="${n <= game.stars[0] ? 'on' : n <= game.stars[1] ? 'half' : 'off'}" aria-hidden="true">★</span>`).join('')}</span>`;
    const shownAs: Record<string, string> = { [t('difficulty')]: starsHtml };
    const facts: [string, string][] = [
      [t('ages'), t('agesValue', { from, to })],
      [t('difficulty'), stars],
      ...(unique(game) ? [[t('unique'), unique(game)] as [string, string]] : []),
      [t('how'), game.mechanics.map((id) => t(`mechanics.${id}`)).join('; ')],
      ...(game.set ? [[t('set'), game.set] as [string, string]] : []),
      [t('langs'), langs.map((code) => t(`langNames.${code}`)).join(', ')],
    ];
    // The games that follow it in its galaxy, round the ring: every page leads to others, and no two to the same four.
    const here = galaxy.games.indexOf(game);
    // Without a script these are the ones shown (no two pages lead to the same four); a script draws others at random.
    const others = Array.from({ length: galaxy.games.length - 1 }, (_, i) => galaxy.games[(here + 1 + i) % galaxy.games.length]);
    const blurb = game.blurb.replace(/[.!?…]$/, '');
    // What a parent is told about the game beyond its card — written for the site (`catalog.about.<module>.<sub>`), where a game has it.
    const aboutKey = `about.${game.id.replace(':', '.')}`;
    const about = known.has(`catalog.${aboutKey}`) ? t(aboutKey) : '';
    const description = fitted((part) => t('gameDescription', { game: game.title, galaxy: galaxy.title, from, to, blurb: part }), blurb.charAt(0).toLocaleLowerCase(lang) + blurb.slice(1));
    const level = t('levelValue', { count: game.tasksPerLevel });
    const questions: Question[] = journal
      ? [
          { q: ask('ageQ', { game: game.title }), a: ask('ageA', { game: game.title, from, to, grades: grades(from, to) }) },
          { q: ask('journalQ', { game: game.title }), a: ask('journalA', { game: game.title }) },
          { q: ask('placeQ'), a: ask('placeA') },
          { q: ask('wearQ'), a: ask('wearA') },
          { q: ask('tryQ', { game: game.title }), a: ask('tryA', { game: game.title }) },
        ]
      : [
      { q: ask('ageQ', { game: game.title }), a: ask('ageA', { game: game.title, from, to, grades: grades(from, to) }) },
      { q: ask('growQ', { game: game.title }), a: game.kind === 'path' ? ask('growPath', { steps: game.steps, level }) : ask('growFree', { game: game.title, level }) },
      { q: ask('mistakeQ', { game: game.title }), a: ask('mistakeA') },
      { q: ask('tryQ', { game: game.title }), a: ask('tryA', { game: game.title }) },
    ];
    const stamp = { published: dates[game.id]?.published ?? null, modified: later(dates[game.id]?.modified, PAGES_REWRITTEN) };
    const picture = pictureOf(slug);
    const sheet = SHEET_OF_GAME[game.id];
    const body = [
      trail.html,
      `<h1><small class="eyebrow">${esc(t('gameEyebrow', { galaxy: galaxy.title, from, to }))}</small> <span class="emoji" aria-hidden="true">${esc(game.icon)}</span> ${esc(game.title)}</h1>`,
      `<p class="lead">${esc(sentence(game.blurb))}</p>`,
      about ? `<p class="about">${esc(about)}</p>` : '',
      tryButton(game.id),
      // The game as it is on a phone — its real screens; where none were taken yet, its tasks drawn by the page.
      shots.length > 0
        ? `<section><h2>${esc(t('samples'))}</h2><p class="sub">${esc(t(shots.length > 1 ? 'shotsLead' : 'shotLead'))}</p><div class="shots">${shots
            .map((shot) => {
              const task = game.samples.find((sample) => sample.step === shot.step) ?? game.samples[0];
              const caption = game.kind === 'path' ? t('shotStep', { step: shot.step, steps: game.steps }) : t('shotFree');
              return `<figure class="shot"><img src="${shot.src}" width="393" height="852" decoding="async" alt="${esc(`${game.title}: ${task?.prompt ?? caption}`)}"><figcaption>${esc(caption)}</figcaption></figure>`;
            })
            .join('')}</div><ul class="shot-tasks">${[...new Set(game.samples.map((task) => task.prompt))].map((prompt) => `<li>${esc(prompt)}</li>`).join('')}</ul></section>`
        : `<section><h2>${esc(t('samples'))}</h2><p class="sub">${esc(t('samplesLead'))}</p>${artSymbols(game.samples.flatMap(artsOf))}<div class="grid">${game.samples.map((task) => sampleCard(task)).join('')}</div></section>`,
      game.intro ? `<section><h2>${esc(t('tells'))}</h2><blockquote class="tells">${esc(game.intro)}</blockquote></section>` : '',
      `<section><h2>${esc(t('facts'))}</h2><dl class="facts">${facts.map(([name, value]) => `<div><dt>${esc(name)}</dt><dd>${shownAs[name] ?? esc(value)}</dd></div>`).join('')}</dl></section>`,
      questionsHtml(ask('title'), questions),
      sheet ? `<p class="sheet-link"><a href="${at(`worksheets/${sheet}/`)}">${esc(ask('sheet'))}</a></p>` : '',
      // Every other game of the galaxy is built into the page; a visitor's script shows a few of them, drawn anew each visit (`inner.ts`).
      others.length > 0 ? `<section class="more"><h2>${esc(t('more', { galaxy: galaxy.title }))}</h2><div class="grid" data-shuffle="${NEIGHBOURS}">${others.map((other, i) => card(galaxy, other, i >= NEIGHBOURS)).join('')}</div></section>` : '',
    ].join('\n');
    const markdown = [
      `# ${game.title}`,
      '',
      `> ${t('gameEyebrow', { galaxy: galaxy.title, from, to })}`,
      '',
      sentence(game.blurb),
      ...(about ? ['', about] : []),
      ...(game.intro ? ['', game.intro] : []),
      '',
      `## ${t('facts')}`,
      '',
      ...facts.map(([name, value]) => `- **${name}**: ${value}`),
      '',
      `## ${t('samples')}`,
      '',
      ...game.samples.map((task) => `- ${task.prompt}${task.right ? ` — ${t('right')}: ${task.right}` : task.board ? ` — ${t('board')}: ${task.board.join(', ')}` : ''}`),
      '',
      ...questionsMd(ask('title'), questions),
      `[${t('try')}](${trialOfGame(urls.play, game.id)}) — ${t('tryNote')}`,
      '',
    ].join('\n');
    return {
      kind: 'game',
      slug,
      langs,
      title: titled(searched(game) ?? [t('gameMetaTitle', { game: game.title, galaxy: galaxy.title, from, to }), ask('gameMetaShort', { game: game.title, from, to })].find((title) => title.length <= MAX_TITLE) ?? game.title),
      description,
      body,
      markdown,
      name: game.title,
      line: sentence(game.blurb),
      index: true,
      alike: 0,
      ...stamp,
      ogImage: picture,
      id: game.id,
      card: card(galaxy, game),
      board: `${artSymbols(game.samples.flatMap(artsOf))}${game.samples.map(boardHtml).find(Boolean) ?? ''}`,
      ld: [
        {
          '@type': 'LearningResource',
          '@id': `${absolute(slug)}#game`,
          name: game.title,
          description: sentence(game.blurb),
          url: absolute(slug),
          inLanguage: lang,
          learningResourceType: 'Game',
          interactivityType: 'active',
          typicalAgeRange: `${from}-${to}`,
          about: { '@type': 'Thing', name: galaxy.title },
          teaches: sentence(game.blurb),
          educationalLevel: grades(from, to),
          isFamilyFriendly: true,
          audience: { '@type': 'EducationalAudience', educationalRole: 'student' },
          image: picture ?? siteImage(urls.site, lang),
          isPartOf: website,
          provider: organization,
          author: organization,
          ...datesLd(stamp),
        },
        trail.ld,
        questionsLd(absolute(slug), questions),
      ],
    };
  };

  const galaxyPage = (galaxy: CatalogGalaxy): GamesPage => {
    const [from, to] = ages(galaxy.games);
    const slug = galaxySlug(galaxy.id);
    const trail = crumbs([[t('all'), GAMES_SLUG], [galaxy.title, null]]);
    const others = galaxies.filter((other) => other.id !== galaxy.id);
    const lead = t('galaxyLead', { count: galaxy.games.length, galaxy: galaxy.title });
    // The words a parent searches for: this page is what answers «math for kids online».
    const focusKey = `focus.${galaxy.id}`;
    const focus = known.has(`catalog.${focusKey}`) ? t(focusKey, { from, to }) : '';
    const titles = [...new Set(galaxy.games.map((game) => game.title))];
    const questions: Question[] = [
      { q: ask('galaxyWhatQ', { galaxy: galaxy.title }), a: `${t('gamesCount', { count: galaxy.games.length })}: ${titles.slice(0, 8).join(', ')}.` },
      { q: ask('galaxyAgeQ', { galaxy: galaxy.title }), a: ask('galaxyAgeA', { from, to }) },
      { q: ask('startQ', { galaxy: galaxy.title }), a: ask('startA') },
    ];
    const modified = later(galaxy.games.map((game) => dates[game.id]?.modified ?? '').sort().at(-1), PAGES_REWRITTEN);
    const stamp = { published: galaxy.games.map((game) => dates[game.id]?.published ?? '').filter(Boolean).sort()[0] ?? null, modified };
    const body = [
      trail.html,
      `<h1>${galaxyMark(galaxy)} ${esc(t('galaxyTitle', { galaxy: galaxy.title, from, to }))}</h1>`,
      focus ? `<p class="lead">${esc(focus)}</p>` : '',
      `<p class="lead">${esc(lead)}</p>`,
      `<section><div class="grid">${galaxy.games.map((game) => card(galaxy, game)).join('')}</div></section>`,
      questionsHtml(ask('title'), questions),
      `<section class="more"><h2>${esc(t('otherGalaxies'))}</h2><p class="galaxies">${others.map((other) => `<a href="${at(galaxySlug(other.id))}">${galaxyMark(other)} ${esc(other.title)}</a>`).join(' ')}</p></section>`,
    ].join('\n');
    return {
      kind: 'galaxy',
      slug,
      langs: langsOf((all) => all.some((other) => other.id === galaxy.id)),
      title: titled(t('galaxyMetaTitle', { galaxy: galaxy.title, from, to })),
      description: t('galaxyDescription', { galaxy: galaxy.title, from, to, games: galaxy.games.slice(0, 4).map((game) => game.title).join(', ') }),
      body,
      markdown: [`# ${t('galaxyTitle', { galaxy: galaxy.title, from, to })}`, '', ...(focus ? [focus, ''] : []), lead, '', ...galaxy.games.map((game) => `- [${game.title}](${absolute(gamePageSlug(galaxy.id, game.sub))}): ${sentence(game.blurb)}`), '', ...questionsMd(ask('title'), questions)].join('\n'),
      name: galaxy.title,
      line: t('gamesCount', { count: galaxy.games.length }),
      index: true,
      alike: 0,
      ...stamp,
      ld: [
        {
          '@type': 'CollectionPage',
          '@id': `${absolute(slug)}#webpage`,
          name: t('galaxyTitle', { galaxy: galaxy.title, from, to }),
          url: absolute(slug),
          inLanguage: lang,
          isPartOf: website,
          ...datesLd(stamp),
          mainEntity: { '@type': 'ItemList', itemListElement: galaxy.games.map((game, i) => ({ '@type': 'ListItem', position: i + 1, name: game.title, url: absolute(gamePageSlug(galaxy.id, game.sub)) })) },
        },
        trail.ld,
        questionsLd(absolute(slug), questions),
      ],
    };
  };

  const indexPage = (): GamesPage => {
    const count = galaxies.reduce((sum, galaxy) => sum + galaxy.games.length, 0);
    const trail = crumbs([[t('all'), null]]);
    const lead = t('indexLead', { games: t('gamesCount', { count }) });
    const questions: Question[] = [{ q: ask('chooseQ'), a: ask('chooseA') }, { q: ask('indexStartQ'), a: ask('startA') }];
    const stamp = { published: Object.values(dates).map((date) => date.published).sort()[0] ?? null, modified: later(Object.values(dates).map((date) => date.modified).sort().at(-1), PAGES_REWRITTEN) };
    const body = [
      trail.html,
      `<h1>${esc(t('indexTitle'))}</h1>`,
      `<p class="lead">${esc(lead)}</p>`,
      // A galaxy at a time; its heading stays under the bar while its games scroll by (`games.css`, `.galaxy > h2`).
      ...galaxies.map((galaxy) => `<section class="galaxy"><h2>${galaxyMark(galaxy)} <a href="${at(galaxySlug(galaxy.id))}">${esc(galaxy.title)}</a> <small>${esc(t('gamesCount', { count: galaxy.games.length }))}</small></h2><div class="grid">${galaxy.games.map((game) => card(galaxy, game)).join('')}</div></section>`),
      questionsHtml(ask('title'), questions),
    ].join('\n');
    return {
      kind: 'index',
      slug: GAMES_SLUG,
      langs: [...SITE_LANGS],
      title: titled(t('indexMetaTitle')),
      description: t('indexDescription'),
      body,
      markdown: [`# ${t('indexTitle')}`, '', lead, ...galaxies.flatMap((galaxy) => ['', `## ${galaxy.title}`, '', ...galaxy.games.map((game) => `- [${game.title}](${absolute(gamePageSlug(galaxy.id, game.sub))}): ${sentence(game.blurb)}`)]), '', ...questionsMd(ask('title'), questions)].join('\n'),
      name: t('all'),
      line: t('gamesCount', { count }),
      index: true,
      alike: 0,
      ...stamp,
      ld: [
        {
          '@type': 'CollectionPage',
          '@id': `${absolute(GAMES_SLUG)}#webpage`,
          name: t('indexTitle'),
          url: absolute(GAMES_SLUG),
          inLanguage: lang,
          isPartOf: website,
          ...datesLd(stamp),
          mainEntity: { '@type': 'ItemList', itemListElement: galaxies.map((galaxy, i) => ({ '@type': 'ListItem', position: i + 1, name: galaxy.title, url: absolute(galaxySlug(galaxy.id)) })) },
        },
        trail.ld,
        questionsLd(absolute(GAMES_SLUG), questions),
      ],
    };
  };

  const pages = [indexPage(), ...galaxies.flatMap((galaxy) => [galaxyPage(galaxy), ...galaxy.games.map((game) => gamePage(galaxy, game))])];
  // Each game's page is measured against the next game's: what is mostly a copy is not offered to search engines.
  const games = pages.filter((page) => page.kind === 'game');
  for (const [at, page] of games.entries()) {
    page.alike = alikeness(page.body, games[(at + 1) % games.length].body);
    page.index = page.alike <= ALIKE_LIMIT;
  }
  return pages;
}
