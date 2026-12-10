/**
 * The engine of «Пошта» → «Шаблони»: a letter's template as Brevo keeps it, filled with example values the owner may
 * change. It knows nothing of any one letter — a template brings its `{{{VARIABLES}}}` (the API shows Brevo's `{{ params.X | safe }}` so), its examples
 * come from `pulsar-kids-mail-templates/email-templates/mocks/<kind>.json` (`MailMocks`); a new template needs a mock file and nothing here.
 * Plain TypeScript, no React: `tests/mail-preview.test.ts` runs it on Node. Docs: `docs/architecture/mail-templates.md`.
 */

/** `{{{NAME}}}`, `{{{ NAME }}}` and Resend's `{{{NAME|fallback}}}`. */
const VARIABLE = /\{\{\{\s*([A-Za-z0-9_]+)\s*(?:\|([^}]*))?\}\}\}/g;

/** The values of a letter by language: `all` for every language, then each language's own on top. */
export type MockValues = Partial<Record<'all' | string, Record<string, string>>>;

export interface MockExample {
  id: string;
  /** What the example shows, as the owner reads it. */
  name: string;
  values: MockValues;
}

/** One file of `pulsar-kids-mail-templates/email-templates/mocks/`: what the letter is, what each variable holds, and its examples. */
export interface MailMock {
  about?: string;
  hints?: Record<string, string>;
  examples: MockExample[];
}

/** What fills a template now, and how it differs from what the template asks for. */
export interface Filling {
  html: string;
  /** Variables of the template that have no value: they stay as `{{{NAME}}}` in the letter, marked. */
  missing: string[];
  /** Values of the example that the template does not use (an old mock, or a variable renamed). */
  unused: string[];
}

/** The names of the variables a template uses, in the order they first appear. */
export function variablesOf(html: string): string[] {
  const out: string[] = [];
  for (const m of html.matchAll(VARIABLE)) if (!out.includes(m[1])) out.push(m[1]);
  return out;
}

/** Brevo puts a `| safe` value in as it is; the API escapes words first (`MailHtml.escape`). */
export function escapeHtml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

/** An example's values in one language: `all`, then the language's own. */
export function valuesOf(example: MockExample | undefined, lang: string | null): Record<string, string> {
  if (!example) return {};
  return { ...(example.values.all ?? {}), ...(lang ? (example.values[lang] ?? {}) : {}) };
}

/** The example's values the template asks for; a variable the example has no value for is left out (and marked). */
export function startingValues(variables: string[], example: MockExample | undefined, lang: string | null): Record<string, string> {
  const given = valuesOf(example, lang);
  return Object.fromEntries(variables.filter((name) => name in given).map((name) => [name, given[name]]));
}

/** A placeholder left unfilled, so it is seen in the letter and not taken for a word. */
const mark = (name: string) => `<span style="background:#fde047;color:#1e0a45;border-radius:4px;padding:0 4px;font-family:monospace;">{{{${name}}}}</span>`;

/** Plain text (a subject) with the values put in as they are; a variable with no value stays `{{{NAME}}}`. */
export function fillText(text: string, values: Record<string, string>): string {
  return text.replace(VARIABLE, (all, name: string, fallback: string | undefined) => values[name] ?? fallback ?? all);
}

/**
 * The template with the values put in, as Brevo would send it: each value escaped; a variable with no value takes
 * Resend's fallback (`{{{NAME|…}}}`) if the template has one, else stays visible and marked.
 */
export function fill(html: string, values: Record<string, string>): Filling {
  const used = new Set<string>();
  const missing: string[] = [];
  const out = html.replace(VARIABLE, (_all, name: string, fallback: string | undefined) => {
    used.add(name);
    const value = values[name];
    if (value !== undefined && value !== '') return escapeHtml(value);
    if (fallback !== undefined) return escapeHtml(fallback);
    if (value === undefined && !missing.includes(name)) missing.push(name);
    return value === '' ? '' : mark(name);
  });
  return { html: out, missing, unused: Object.keys(values).filter((name) => !used.has(name)) };
}
