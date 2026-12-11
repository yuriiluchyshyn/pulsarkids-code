import { gameFile } from '@/core/app/portal';
import type { ArtIconId } from '@/core/theme/theme.types';
import styles from './ArtIcon.module.css';

/** Drawn icons in the card-art style (`public/icons/<id>.webp`, skill `card-art`) that replace emoji. */
const FILES: Record<ArtIconId, string> = {
  ufo: 'icons/ufo.webp',
  key: 'icons/key.webp',
  star: 'icons/star.webp',
  resident: 'icons/resident.webp',
};

/** Icons with a breathing glow behind them. */
const GLOWS: ReadonlySet<ArtIconId> = new Set<ArtIconId>(['star']);

/** One drawn icon, sized by the text around it (1em) unless `size` says otherwise; decorative. */
export function ArtIcon({ id, className, size }: { id: ArtIconId; className?: string; size?: string }) {
  const img = (
    <img
      src={gameFile(FILES[id])}
      alt=""
      aria-hidden
      draggable={false}
      className={className ? `${styles.icon} ${className}` : styles.icon}
      style={size ? { width: size, height: size } : undefined}
    />
  );
  // The star's glow is CSS, not part of the picture: it breathes.
  return GLOWS.has(id) ? <span className={styles.glow}>{img}</span> : img;
}

/** The theme's artifact: its drawn picture when the theme has one, else its emoji. */
export function ArtifactIcon({ artifact, className }: { artifact: { emoji: string; icon?: ArtIconId }; className?: string }) {
  return artifact.icon ? <ArtIcon id={artifact.icon} className={className} /> : <>{artifact.emoji}</>;
}
