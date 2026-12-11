import type { CSSProperties } from 'react';
import { cn } from '@/core/utils/cn';
import type { CreatureLook, FolkDef } from '@/core/child/world/world';
import { CreatureArt } from './WorldArt';
import { residentArt } from './residentLooks';
import styles from './ResidentArt.module.css';

/** What a lively resident does now and then. */
export type ResidentAct = 'hop' | 'spin' | 'wave';
const ACTS: readonly ResidentAct[] = ['hop', 'wave', 'spin'];

interface ResidentArtProps {
  resident: Pick<FolkDef, 'planet' | 'id'> & { look: CreatureLook };
  big?: boolean;
  /**
   * Makes it alive: every few seconds it hops, spins round or waves its arms,
   * each resident at its own moment (`seed` — its place in a row). Off for a
   * reduced-motion screen (the CSS stops it).
   */
  lively?: boolean;
  seed?: number;
  className?: string;
  style?: CSSProperties;
}

/** A resident: its drawn picture once it is cut from the sheet, else its look drawn in code. */
export function ResidentArt({ resident, big = false, lively = false, seed = 0, className, style }: ResidentArtProps) {
  const src = residentArt(resident);
  const act = ACTS[seed % ACTS.length];
  const timing = lively ? ({ '--delay': `${-((seed * 1.37) % 7).toFixed(2)}s`, '--period': `${6 + (seed % 4)}s` } as CSSProperties) : undefined;
  return (
    <span className={cn(styles.resident, lively && styles[act], className)} style={{ ...timing, ...style }}>
      <span className={styles.body}>
        {src ? <img src={src} alt="" draggable={false} className={styles.picture} /> : <CreatureArt look={resident.look} big={big} arms={lively} />}
        {src && big && <span className={styles.crown} aria-hidden />}
      </span>
    </span>
  );
}
