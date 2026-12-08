import type { MailMock } from './mailPreview';

/**
 * The example values of every letter's template — `pulsar-kids-mail-templates/email-templates/mocks/<kind>.json`, put into the admin's bundle when
 * it is built (they are ours; the templates themselves are read from Brevo). `<kind>` is the template's alias without
 * its language: `engagement-day-zero` for `engagement-day-zero-uk`.
 */
const FILES = import.meta.glob<MailMock>('@mail-templates/mocks/*.json', { eager: true, import: 'default' });

const BY_KIND: Record<string, MailMock> = Object.fromEntries(
  Object.entries(FILES).map(([path, mock]) => [path.slice(path.lastIndexOf('/') + 1, -'.json'.length), mock]),
);

/** The examples of a kind of template, or undefined — none written yet. */
export function mockOf(kind: string | null): MailMock | undefined {
  return kind ? BY_KIND[kind] : undefined;
}
