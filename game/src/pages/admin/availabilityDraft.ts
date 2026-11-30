import type { AvailabilityRules } from '../../core/account/api/client.ts';

export type Item = AvailabilityRules['items'][string];
type Items = AvailabilityRules['items'];

/** What is offered everywhere with no rule of its own. */
export const ON: Item = { status: 'on', scope: 'all', where: [] };

export const galaxyItem = (id: string) => `galaxy:${id}`;
export const gameItem = (id: string) => `game:${id}`;
export const isSet = (item: Item) => item.status !== 'on' || item.scope !== 'all' || item.opens !== undefined;
export const isOff = (items: Items, key: string) => items[key]?.status === 'hidden';

/**
 * The switch of «Доступність»: off puts it away, on brings back the state that is kept, if it was open by it. The places
 * stay as they are — they have a column of their own.
 */
export function switched(on: boolean, now: Item, kept: Item | undefined): Item {
  const places = { scope: now.scope, where: now.where };
  if (!on) return { status: 'hidden', ...places };
  return kept && kept.status !== 'hidden' ? { ...kept, ...places } : { status: 'on', ...places };
}

/** «Only in» or «except» with no place chosen means everywhere. */
export const placesDone = (item: Item): Item => (item.scope !== 'all' && item.where.length === 0 ? { ...item, scope: 'all' } : item);

/** The places of a rule in a few words: «Усюди», «Лише: PL, US», «Крім: UA, Європа +2». */
export function placesText(item: Item, regions: AvailabilityRules['regions']): string {
  if (item.scope === 'all' || item.where.length === 0) return 'Усюди';
  const names = item.where.map((place) => (place.startsWith('@') ? (regions.find(({ id }) => id === place.slice(1))?.name ?? place) : place));
  const more = names.length > 3 ? ` +${names.length - 3}` : '';
  return `${item.scope === 'only' ? 'Лише' : 'Крім'}: ${names.slice(0, 3).join(', ')}${more}`;
}

/** How many rules differ from what is kept: each game and galaxy, the regions, the languages. */
export function rulesChanged(kept: AvailabilityRules, now: AvailabilityRules): number {
  const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
  // An item's fields in one order, so that only its meaning counts.
  const fields = ({ status, scope, where, opens, before }: Item = ON) => [status, scope, where, opens, opens === undefined ? undefined : before];
  const keys = new Set([...Object.keys(kept.items), ...Object.keys(now.items)]);
  const items = [...keys].filter((key) => !same(fields(kept.items[key]), fields(now.items[key]))).length;
  return items + (same(kept.regions, now.regions) ? 0 : 1) + (same(kept.langRules, now.langRules) ? 0 : 1);
}

/** Is there a rule that would be dropped on saving: with no place, no language or no day? */
export function unfinished(rules: AvailabilityRules): boolean {
  return (
    rules.langRules.some((rule) => rule.where.length === 0 || (rule.site.length === 0 && rule.game.length === 0)) ||
    Object.values(rules.items).some((item) => (item.status !== 'hidden' && item.scope !== 'all' && item.where.length === 0) || item.opens === '')
  );
}
