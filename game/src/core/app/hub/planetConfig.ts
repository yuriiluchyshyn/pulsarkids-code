/** A text in each of the app's languages. */
export type Texts = Record<'uk' | 'en' | 'pl', string>;

/** What tapping the planet does: `'adventures'` — shows its adventures under the orbit; `'/…'` — opens that page. */
export type PlanetAction = 'adventures' | `/${string}`;

/** One planet of the hub's orbit, as its file in `planets/<galaxy>.json` sets it (`planets/README.md`). */
export interface PlanetConfig {
  /** Its name (the screen reader's label, the title). */
  name: Texts;
  /** What the voice says when the planet comes to the front. */
  say: Texts;
  /** What choosing it does. */
  onSelect: PlanetAction;
  /** The galaxy (`core/game/galaxies.ts`) whose adventures it opens; the file is named after it. */
  galaxy: string;
  /** Its place on the orbit: less — earlier. */
  order: number;
  /** Its picture for each theme (`themeId` → a path in `public/`). */
  images: Record<string, string>;
  /** Its size against the others (1 — the same). */
  scale: number;
  /** `false` — kept off the orbit. */
  visible: boolean;
}

/** Problems of the planets' files — the test runs it; empty when all is well. */
export function planetProblems(files: Record<string, unknown>, galaxyIds: readonly string[]): string[] {
  const problems: string[] = [];
  const orders = new Map<number, string>();
  for (const [name, raw] of Object.entries(files)) {
    const p = raw as Partial<PlanetConfig>;
    const say = (what: string) => problems.push(`${name}: ${what}`);
    if (typeof p.galaxy !== 'string' || !galaxyIds.includes(p.galaxy)) say(`no galaxy «${p.galaxy}» in galaxies.ts`);
    if (name !== `${p.galaxy}.json`) say('the file is named after its galaxy');
    if (typeof p.order !== 'number') say('order is a number');
    else if (orders.has(p.order)) say(`order ${p.order} is taken by ${orders.get(p.order)}`);
    else orders.set(p.order, name);
    if (typeof p.scale !== 'number' || p.scale <= 0) say('scale is a number above 0');
    if (typeof p.visible !== 'boolean') say('visible is true or false');
    if (!p.images || typeof p.images !== 'object') say('images is an object');
    for (const field of ['name', 'say'] as const) {
      for (const lang of ['uk', 'en', 'pl'] as const) {
        if (typeof p[field]?.[lang] !== 'string' || !p[field]![lang].trim()) say(`${field}.${lang} is a text`);
      }
    }
    if (p.onSelect !== 'adventures' && !(typeof p.onSelect === 'string' && p.onSelect.startsWith('/'))) say("onSelect is 'adventures' or a page '/…'");
  }
  return problems;
}
