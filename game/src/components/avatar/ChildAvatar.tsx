import type { CSSProperties } from 'react';
import { useGameStore } from '@/core/child/store/useGameStore';
import { avatarOf, avatarUrl } from '@/core/child/avatars';
import { useDemo } from '@/core/app/demo';
import { cn } from '@/core/utils/cn';
import styles from './ChildAvatar.module.css';

/** Each hero's ring colour: the six of a gender in six colours, by the hero's number (`boy_01` … `girl_06`). */
const RINGS = ['#35d6e8', '#a78bfa', '#f472b6', '#4ade80', '#fbbf24', '#60a5fa'];
const ringOf = (id: string) => RINGS[(Math.max(1, Number.parseInt(id.slice(-2), 10) || 1) - 1) % RINGS.length];

/** The child's drawn avatar in a round window into space (`id` — another one, e.g. in the gallery). */
export function ChildAvatar({ id, size = 48, className }: { id?: string; size?: number; className?: string }) {
  const treasures = useGameStore((s) => s.treasures);
  const gender = useGameStore((s) => s.profile.gender);
  const demo = useDemo((s) => s.active);
  const shown = id ?? avatarOf(treasures, gender, demo);
  return (
    <span className={cn(styles.plate, className)} style={{ width: size, height: size, '--hero-ring': ringOf(shown) } as CSSProperties} aria-hidden>
      <img className={styles.img} src={avatarUrl(shown)} alt="" draggable={false} />
    </span>
  );
}
