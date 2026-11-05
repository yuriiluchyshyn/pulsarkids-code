import type { JournalIcon } from '@/core/game/journal/types';
import { cn } from '@/core/utils/cn';
import { JournalArt, hasJournalArt } from './art/JournalArt';
import styles from './Journal.module.css';

/** The same picture inside another drawing (the clock's face), in the box `at` gives. */
export function JournalPictureIn({ icon, at }: { icon: JournalIcon; at: { x: number; y: number; size: number } }) {
  const art = icon.startsWith('art:') ? icon.slice(4) : null;
  if (art && hasJournalArt(art)) return <JournalArt id={art} at={at} />;
  return (
    <text x={at.x + at.size / 2} y={at.y + at.size / 2} fontSize={at.size * 0.8} textAnchor="middle" dominantBaseline="central" aria-hidden>
      {art ? '❔' : icon}
    </text>
  );
}

/** A picture of a journal game: `art:<id>` is drawn from the shared set, anything else is an emoji. */
export function JournalPicture({ icon, className }: { icon: JournalIcon; className?: string }) {
  const art = icon.startsWith('art:') ? icon.slice(4) : null;
  if (art && hasJournalArt(art)) return <JournalArt id={art} className={cn(styles.picture, className)} />;
  return (
    <span className={cn(styles.picture, styles.emojiPicture, 'emoji', className)} aria-hidden>
      {art ? '❔' : icon}
    </span>
  );
}
