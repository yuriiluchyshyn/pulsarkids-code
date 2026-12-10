/**
 * The first game of a new child (`docs/specs/features/first-child-wizard.feature`): the wizard's «Почати першу гру
 * зараз» and the letter's `/play?…&autoLaunch=first-recommended` open it. Short, with no reading needed for the
 * youngest, and in every language — the first of its age's list that is open here and in the family's plan.
 */
export interface StarterGame {
  module: string;
  sub: string;
}

const game = (id: string): StarterGame => {
  const [module, sub] = id.split(':');
  return { module, sub };
};

/** By age, the likeliest first; the lists overlap so a closed game still leaves one to start with. */
const BY_AGE: { upTo: number; games: readonly string[] }[] = [
  { upTo: 5, games: ['logic:shadows', 'art:colors', 'astronomy:planets', 'math:compare', 'logic:patterns'] },
  { upTo: 7, games: ['math:compare', 'logic:shadows', 'geography:flags', 'math:add', 'art:colors'] },
  { upTo: Infinity, games: ['geography:flags', 'math:balance', 'logic:mirror', 'math:mixed', 'math:compare'] },
];

/**
 * The game a child of `age` starts with; `open` says whether a game (`module:sub`) is there and open for the family.
 * Null when none of the list is — the hub then.
 */
export function starterGame(age: number | null, open: (id: string) => boolean = () => true): StarterGame | null {
  const list = BY_AGE.find((band) => (age ?? 6) <= band.upTo)?.games ?? BY_AGE[1].games;
  const id = list.find(open);
  return id ? game(id) : null;
}

/** The game's address in the child's portal. */
/** The game's id of a starter's path (`/play/math/add` → `math:add`), for counting; the hub — none. */
export const gameOfPath = (path: string): string | undefined => {
  const parts = /^\/play\/([^/]+)\/([^/]+)/.exec(path);
  return parts ? `${parts[1]}:${parts[2]}` : undefined;
};

export const starterPath = (start: StarterGame | null): string => (start ? `/play/${start.module}/${start.sub}` : '/');
