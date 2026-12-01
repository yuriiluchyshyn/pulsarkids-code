import { common, written } from '../../language/marks.ts';

/**
 * The name of a fact told to a child: a hash (cyrb53) of its text as it is written, own pieces of the language cut out.
 * The server knows only the facts of its own list (`facts.tsv`, made by `scripts/facts.mjs` with this very function).
 */
export function factId(fact: string): string {
  const text = factText(fact);
  let a = 0xdeadbeef;
  let b = 0x41c6ce57;
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i);
    a = Math.imul(a ^ c, 2654435761);
    b = Math.imul(b ^ c, 1597334677);
  }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36);
}

/** A fact as its id and the server's list take it. */
export const factText = (fact: string): string => written(common(fact)).replace(/\s+/g, ' ').trim();
