import { ArtIcon } from '@/components/art/ArtIcon';
import { useT } from '@/core/translator';
import { motion } from 'framer-motion';
import { useState } from 'react';
import { useSound } from '@/core/audio/useSound';
import type { PiePaintPayload } from '@/core/game/templates/types';
import { cn } from '@/core/utils/cn';
import { Button } from '@/components/ui/Button';
import { Glyphs, SHAKE, SHAKE_TRANSITION, Stimulus, type LayoutProps } from './parts';
import { PIE_SIZE, sliceMiddle, wedge } from './PieFood';
import styles from './PiePaint.module.css';

/**
 * «Colour 3 of 8» (fractions, the other way round): a food cut into equal slices, the child taps slices to colour
 * them and confirms. Which slices does not matter — only how many. The ladder of hints works on the pie itself:
 * the first rung numbers the slices (how many there are), the second counts the coloured ones as a fraction, the
 * third lays a faint trace over the slices to colour.
 */
export function PiePaintLayout({ payload, callbacks, hintRung = -1 }: LayoutProps<PiePaintPayload>) {
  const t = useT();
  const { chime } = useSound();
  const { denom, target, food } = payload;
  const [painted, setPainted] = useState<Set<number>>(new Set());
  const [solved, setSolved] = useState(false);
  const [shake, setShake] = useState(false);

  const toggle = (index: number) => {
    if (solved) return;
    setPainted((prev) => {
      const next = new Set(prev);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      chime(next.size);
      return next;
    });
  };
  const check = () => {
    if (solved) return;
    if (painted.size === target) {
      setSolved(true);
      callbacks.onSuccess();
    } else {
      setShake(true);
      callbacks.onMistake();
    }
  };

  const numbered = hintRung >= 0;
  const counted = hintRung >= 1;
  const traced = hintRung >= 2;

  return (
    <div className="stack">
      <Stimulus payload={payload} onSpeak={callbacks.speakPrompt} />
      <motion.div className={styles.wrap} animate={shake ? SHAKE : { x: 0 }} transition={SHAKE_TRANSITION} onAnimationComplete={() => setShake(false)}>
        <svg viewBox={`0 0 ${PIE_SIZE} ${PIE_SIZE}`} className={styles.pie} role="group" aria-label={t('tpl.piePaint', { total: denom })}>
          {Array.from({ length: denom }, (_, i) => {
            const on = painted.has(i);
            const trace = traced && !on && !solved && i < target;
            const middle = sliceMiddle(i, denom);
            return (
              <g key={i}>
                <path
                  d={wedge(i, denom)}
                  className={cn(styles.slice, on ? styles.on : trace ? styles.trace : styles.off, solved && styles.done)}
                  role="button"
                  tabIndex={solved ? -1 : 0}
                  aria-pressed={on}
                  aria-label={t('tpl.slice', { n: i + 1 })}
                  onClick={() => toggle(i)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      toggle(i);
                    }
                  }}
                />
                {numbered && !solved && (
                  <text x={middle.x} y={middle.y} className={styles.number} textAnchor="middle" dominantBaseline="central" aria-hidden>
                    {i + 1}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
        <span className={`${styles.food} emoji`} aria-hidden>
          {food}
        </span>
      </motion.div>
      {counted && !solved && (
        <p className={styles.counter} aria-live="polite">
          <Glyphs glyphs={[{ n: painted.size, d: denom }]} />
        </p>
      )}
      <Button size="lg" icon={<ArtIcon id="check" />} block onClick={check} ariaLabel={t('tpl.checkPie')}>
        {t('common.done')}
      </Button>
    </div>
  );
}
