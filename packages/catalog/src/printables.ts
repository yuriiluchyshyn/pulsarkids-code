/**
 * What the sheet maker of the site prints (`/worksheets/`), written by the game (`src/core/printables/data.ts`) into
 * `printables.json`: the ages of the five difficulties, the arithmetic games' own sums by operation and difficulty
 * (`12 5|17` — the numbers and the answer, the sign is the operation's), and the flag game's countries, most familiar
 * first. Types only, so the site's browser code can name them (`@pulsar/catalog/printables`); the build reads the
 * file with `loadPrintables()` of the package's entry.
 */
export type PrintableLang = 'uk' | 'en' | 'pl';
/** An operation of the sheet maker's maths. */
export type PrintableOp = 'add' | 'sub' | 'mul' | 'div';
/** One of the five ages a sheet is for: 1 (5–6) … 5 (9–10). */
export type PrintableDifficulty = 1 | 2 | 3 | 4 | 5;

export interface CatalogPrintables {
  ages: Record<PrintableDifficulty, string>;
  math: Record<PrintableOp, Record<PrintableDifficulty, string[]>>;
  flags: { id: string; flag: string; names: Record<PrintableLang, string> }[];
}
