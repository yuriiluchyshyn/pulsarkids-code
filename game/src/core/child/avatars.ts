import type { Gender } from '@/core/child/store/useGameStore';

/**
 * The child's avatar: one of six cartoon children of the child's gender (as the parent set it), drawn in Kling and cut
 * by `Docs/games/implemented/аватари/slice.py` into `public/assets/avatars/<id>.webp`. The choice is a key
 * `avatar:<id>` in the child's `treasures` — it syncs with the save, no schema change.
 */
export const AVATAR_PREFIX = 'avatar:';

export const AVATARS: Record<Gender, readonly string[]> = {
  boy: ['boy_01', 'boy_02', 'boy_03', 'boy_04', 'boy_05', 'boy_06'],
  girl: ['girl_01', 'girl_02', 'girl_03', 'girl_04', 'girl_05', 'girl_06'],
};

/** The avatar shown: the one chosen, when it is of the child's gender; else the first of that gender. */
export function avatarOf(treasures: readonly string[], gender: Gender): string {
  const chosen = treasures.find((t) => t.startsWith(AVATAR_PREFIX))?.slice(AVATAR_PREFIX.length);
  return chosen && AVATARS[gender].includes(chosen) ? chosen : AVATARS[gender][0];
}

export const avatarUrl = (id: string) => `${import.meta.env?.BASE_URL ?? "/"}assets/avatars/${id}.webp`;
