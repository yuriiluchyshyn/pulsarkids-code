import type { CSSProperties } from 'react';
import { motion } from 'framer-motion';
import type { PathNodeLayout } from '@/core/child/progress/pathLayout';
import { pathArt } from './pathArt';
import styles from './StarPathMap.module.css';

/** A five-pointed star with rounded points (viewBox 0 0 100 100). */
export const STAR_D =
  'M50 5c3.2 0 5.3 2 6.7 5l10.1 20.5 22.6 3.3c6.6 1 9.2 9 4.4 13.6L77.4 63.3l3.9 22.5c1.1 6.6-5.8 11.5-11.7 8.4L50 83.6 29.8 94.2c-5.9 3.1-12.8-1.8-11.7-8.4l3.9-22.5L5.2 47.4C.4 42.8 3 34.8 9.6 33.8l22.6-3.3L42.3 10c1.4-3 3.5-5 7.7-5z';

/** Two arrows going round a checkpoint star (every fifth level): «we come back to what we learned». */
function CheckpointRing() {
  return (
    <svg viewBox="0 0 100 100" className={styles.ring} aria-hidden focusable="false">
      <path d="M50 5a45 45 0 0 1 42 29" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="0.1 6" strokeLinecap="round" />
      <path d="M50 95A45 45 0 0 1 8 66" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="0.1 6" strokeLinecap="round" />
      <path d="M94 27l-1.8 7.4-6.8-3.2" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M6 73l1.8-7.4 6.8 3.2" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * One step of the path: a glossy star with its number. Passed — gold; the one the child is on — bigger, in a halo;
 * ahead — pale silver. Every fifth (a checkpoint) is a star of its own in a ring of arrows. Glow and shine are
 * painted inside the star — no shadows or filters, so a long path scrolls smoothly on a weak phone.
 */
export function PathNode({
  node,
  boxRef,
  gradients,
  selected,
  label,
  onSelect,
}: {
  node: PathNodeLayout;
  /** Where the map keeps the box it moves and sizes on every scroll frame (`StarPathMap`). */
  boxRef: (el: HTMLElement | null) => void;
  /** Prefix of the gradients `StarPathMap` defines once. */
  gradients: string;
  selected: boolean;
  label: string;
  onSelect: (step: number) => void;
}) {
  const open = node.state !== 'future';
  // Every fifth star is its own one, also ahead (then paler, like every star ahead).
  const look = node.isCheckpoint ? 'special' : !open ? 'future' : 'gold';
  const src = pathArt(node.isCheckpoint ? 'star-special' : !open ? 'star-future' : 'star');
  return (
    <div className={styles.at} ref={boxRef}>
      <motion.button
        type="button"
        className={[
          styles.star,
          styles[node.state],
          node.isCheckpoint ? styles.special : '',
          selected ? styles.selected : '',
        ].join(' ')}
        disabled={!open}
        data-checkpoint={node.isCheckpoint ? 'true' : undefined}
        data-step={node.step}
        whileTap={open ? { scale: 0.86, transition: { duration: 0.1 } } : undefined}
        onClick={() => onSelect(node.step)}
        aria-label={label}
        aria-current={node.state === 'current' ? 'step' : undefined}
      >
        {node.state === 'current' && <span className={styles.halo} aria-hidden />}
        {node.isCheckpoint && <CheckpointRing />}
        {src ? (
          <img className={styles.starImg} style={{ '--beat': node.step } as CSSProperties} src={src} alt="" draggable={false} />
        ) : (
          <svg viewBox="0 0 100 100" className={styles.starImg} style={{ '--beat': node.step } as CSSProperties} aria-hidden focusable="false">
            <path d={STAR_D} fill={`url(#${gradients}-${look})`} stroke={`url(#${gradients}-${look}-rim)`} strokeWidth="3.5" />
            <path d={STAR_D} fill={`url(#${gradients}-shade)`} />
            <ellipse cx="38" cy="33" rx="12" ry="6.5" fill="#fff" opacity="0.55" transform="rotate(-28 38 33)" />
            <circle cx="62" cy="27" r="2.6" fill="#fff" opacity="0.6" />
          </svg>
        )}
        <span className={styles.number}>{node.step}</span>
      </motion.button>
    </div>
  );
}
