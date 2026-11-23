import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

/**
 * When a page was published and last changed — read from git, never from the day of the build: a date that moves with
 * every deploy tells a search engine nothing, and an assistant weighs a page by it. The workflow checks out the whole
 * history for this (`deploy.yml`). Without git a date is simply not said: never a made-up one.
 */
const ROOT = new URL('../..', import.meta.url);
const git = (...args: string[]): string => execFileSync('git', args, { cwd: ROOT, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] }).trim();

/**
 * The last day the shape of the pages of games changed for every page at once (the questions of parents, the dates).
 * Moved by hand and only for a change of what a page SAYS: a refactoring of the build leaves it alone.
 */
export const PAGES_REWRITTEN = '2026-11-02';

export interface PageDates {
  published: string;
  modified: string;
}

/**
 * The site's folder was `site/` until 2026-11-23 and is `website/` since: a file's history is asked under both
 * names, so a page keeps the day it was first published.
 */
const withHistory = (paths: string[]): string[] => paths.flatMap((p) => (p.startsWith('website/') ? [p, `site/${p.slice('website/'.length)}`] : [p]));

/** The day the last of these files (from the repository's root) was committed; null where git cannot tell. */
export function changedOn(...paths: string[]): string | null {
  try {
    return git('log', '-1', '--format=%cs', '--', ...withHistory(paths)) || null;
  } catch {
    return null;
  }
}

/** The day the first of these files was committed. */
export function firstOn(...paths: string[]): string | null {
  try {
    return git('log', '--format=%cs', '--', ...withHistory(paths)).split('\n').pop() || null;
  } catch {
    return null;
  }
}

const kept = new Map<string, Record<string, PageDates>>();

/** Each game of a language: the commit that first had it, and the last commit that changed what the catalogue says of it. */
export function gameDates(lang: string): Record<string, PageDates> {
  const known = kept.get(lang);
  if (known) return known;
  const file = `packages/catalog/src/${lang}.json`;
  const dates: Record<string, PageDates> = {};
  try {
    const before = new Map<string, string>();
    for (const line of git('log', '--reverse', '--format=%H %cs', '--', file).split('\n').filter(Boolean)) {
      const [commit, day] = line.split(' ');
      let galaxies: { games: { id: string }[] }[];
      try {
        galaxies = JSON.parse(git('show', `${commit}:${file}`));
      } catch {
        continue; // A commit that removed or broke the file.
      }
      for (const game of galaxies.flatMap((galaxy) => galaxy.games)) {
        const said = JSON.stringify(game);
        if (before.get(game.id) === said) continue;
        before.set(game.id, said);
        dates[game.id] = { published: dates[game.id]?.published ?? day, modified: day };
      }
    }
  } catch {
    /* no git where this is built */
  }
  kept.set(lang, dates);
  return dates;
}

/** The later of two days; either may be missing. */
export const later = (a: string | null | undefined, b: string | null | undefined): string | null => ((a ?? '') > (b ?? '') ? (a ?? null) : (b ?? null));

/** Whether a file of `website/public` is there: a page names only a picture that exists. */
export const publicHas = (path: string): boolean => {
  try {
    readFileSync(new URL(`../public/${path}`, import.meta.url));
    return true;
  } catch {
    return false;
  }
};
