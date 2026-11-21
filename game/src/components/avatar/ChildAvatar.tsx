import { useGameStore } from '@/core/child/store/useGameStore';
import { avatarOf, avatarUrl } from '@/core/child/avatars';
import { useDemo } from '@/core/app/demo';
import { cn } from '@/core/utils/cn';
import styles from './ChildAvatar.module.css';

/** The child's drawn avatar on a round plate of the theme's colour (`id` — another one, e.g. in the gallery). */
export function ChildAvatar({ id, size = 48, className }: { id?: string; size?: number; className?: string }) {
  const treasures = useGameStore((s) => s.treasures);
  const gender = useGameStore((s) => s.profile.gender);
  const demo = useDemo((s) => s.active);
  const shown = id ?? avatarOf(treasures, gender, demo);
  return (
    <span className={cn(styles.plate, className)} style={{ width: size, height: size }} aria-hidden>
      <img className={styles.img} src={avatarUrl(shown)} alt="" draggable={false} />
    </span>
  );
}
