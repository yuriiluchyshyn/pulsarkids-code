import { useT } from '@/core/translator';
import { motion } from 'framer-motion';
import { blinkProps, useHintFocus } from '@/components/hints/HintStage';
import { cn } from '@/core/utils/cn';
import styles from './PieFood.module.css';

interface PieFoodProps {
  food: string;
  denom: number;
  filled: number;
  /** A small picture on an answer card: no food on top of it, and the slices never blink to a hint. */
  compact?: boolean;
}

export const PIE_SIZE = 220;
export const PIE_R = 100;
export const PIE_CENTER = PIE_SIZE / 2;

/** Builds an SVG wedge path for one slice. */
export function wedge(index: number, denom: number): string {
  const slice = (Math.PI * 2) / denom;
  const start = -Math.PI / 2 + index * slice;
  const end = start + slice;
  const x1 = PIE_CENTER + PIE_R * Math.cos(start);
  const y1 = PIE_CENTER + PIE_R * Math.sin(start);
  const x2 = PIE_CENTER + PIE_R * Math.cos(end);
  const y2 = PIE_CENTER + PIE_R * Math.sin(end);
  const large = slice > Math.PI ? 1 : 0;
  return `M ${PIE_CENTER} ${PIE_CENTER} L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${PIE_R} ${PIE_R} 0 ${large} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z`;
}

/** Where the middle of a slice is, at `radius` of the way out (0…1) — for a number written on it. */
export function sliceMiddle(index: number, denom: number, radius = 0.62): { x: number; y: number } {
  const angle = -Math.PI / 2 + ((index + 0.5) * Math.PI * 2) / denom;
  return { x: PIE_CENTER + PIE_R * radius * Math.cos(angle), y: PIE_CENTER + PIE_R * radius * Math.sin(angle) };
}

/**
 * One slice; it blinks while a hint's beat names it (`slice:<i>`), in the order the beat counts them — and its number
 * comes out on it at the same moment, so a hint that names every slice numbers them round the pie, 1, 2, 3… (TRS 2.5).
 */
function Slice({ index, denom, filled, quiet }: { index: number; denom: number; filled: boolean; quiet: boolean }) {
  const order = useHintFocus(quiet ? undefined : `slice:${index}`);
  const lit = blinkProps(order);
  const at = sliceMiddle(index, denom);
  return (
    <>
      <motion.path
        d={wedge(index, denom)}
        className={cn(filled ? styles.filled : styles.empty, lit.className)}
        initial={{ opacity: 0, scale: 0.6 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: quiet ? 0 : index * 0.05, type: 'spring', stiffness: 300, damping: 20 }}
        style={{ transformOrigin: `${PIE_CENTER}px ${PIE_CENTER}px`, ...lit.style }}
      />
      {order !== null && (
        <text x={at.x} y={at.y} className={styles.sliceNumber} style={{ animationDelay: `${order * 0.22}s` }} textAnchor="middle" dominantBaseline="central">
          {index + 1}
        </text>
      )}
    </>
  );
}

/**
 * Sensory fraction plate: a food split into equal slices with `filled` of them
 * highlighted. Pure presentation — the child answers via fraction tiles, or
 * (as a small `compact` picture on a card) is the answer to choose.
 */
export function PieFood({ food, denom, filled, compact = false }: PieFoodProps) {
  const t = useT();
  return (
    <div className={cn(styles.wrap, compact && styles.compact)}>
      <svg viewBox={`0 0 ${PIE_SIZE} ${PIE_SIZE}`} className={styles.pie} role="img" aria-label={t('tpl.pie', { filled, total: denom })}>
        {Array.from({ length: denom }, (_, i) => (
          <Slice key={i} index={i} denom={denom} filled={i < filled} quiet={compact} />
        ))}
      </svg>
      {!compact && (
        <span className={`${styles.food} emoji`} aria-hidden>
          {food}
        </span>
      )}
    </div>
  );
}
