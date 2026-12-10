import { gameState, useAvailability } from '@/core/app/availability';
import { wantedGame } from '@/core/app/wantedGame';
import { isClosed, useLimits } from '@/core/account/billing/useLimits';
import { computeAge } from '@/core/utils/age';
import { starterGame, starterPath } from './starterGame';

/**
 * Where a new child's first game is, in the child's portal: the game the family came for from the site
 * (`core/app/wantedGame.ts`), else the starter game of the child's age (`starterGame.ts`) that is open here and in the plan.
 */
export function firstGamePath(birthYear: number | null, birthMonth: number | null): string {
  const wanted = wantedGame();
  if (wanted) return starterPath(wanted);
  const age = birthYear ? computeAge(birthYear, birthMonth ?? 1) : null;
  const availability = useAvailability.getState();
  const limits = useLimits.getState().limits;
  const open = (id: string) => {
    const [module, sub] = id.split(':');
    return gameState(availability, module, sub) === 'on' && !isClosed(limits, id);
  };
  return starterPath(starterGame(age, open));
}
