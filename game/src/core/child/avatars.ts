import { gameFile } from '@/core/app/portal';
import type { Gender } from '@/core/child/store/useGameStore';

/**
 * The child's avatar: one of six cartoon children of the child's gender (as the parent set it; the trial game mixes
 * three girls and three boys), drawn in Kling and cut
 * by `docs/games/implemented/аватари/slice.py` into `public/assets/avatars/<id>.webp`. The choice is a key
 * `avatar:<id>` in the child's `treasures` — it syncs with the save, no schema change.
 */
export const AVATAR_PREFIX = 'avatar:';

export const AVATARS: Record<Gender, readonly string[]> = {
  boy: ['boy_01', 'boy_02', 'boy_03', 'boy_04', 'boy_05', 'boy_06'],
  girl: ['girl_01', 'girl_02', 'girl_03', 'girl_04', 'girl_05', 'girl_06'],
};

/** The trial game has no parent to set a gender: three girls and three boys (a row of each in the picker). */
export const TRIAL_AVATARS: readonly string[] = [...AVATARS.girl.slice(0, 3), ...AVATARS.boy.slice(0, 3)];

/** The heroes the child may pick: six of the child's gender, or the mixed six in the trial game. */
export const avatarChoices = (gender: Gender, trial = false): readonly string[] =>
  trial ? TRIAL_AVATARS : AVATARS[gender];

/** The avatar shown: the one chosen, when it is among the child's choices; else the first of them. */
export function avatarOf(treasures: readonly string[], gender: Gender, trial = false): string {
  const choices = avatarChoices(gender, trial);
  const chosen = treasures.find((t) => t.startsWith(AVATAR_PREFIX))?.slice(AVATAR_PREFIX.length);
  return chosen && choices.includes(chosen) ? chosen : choices[0];
}

/** The hero's picture, with the game's version like every file of `public/` (`gameFile`). */
export const avatarUrl = (id: string) => gameFile(`assets/avatars/${id}.webp`);
