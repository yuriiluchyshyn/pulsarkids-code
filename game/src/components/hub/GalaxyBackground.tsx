import styles from './GalaxyBackground.module.css';

/** Small deterministic PRNG so the sky is identical on every render. */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

/**
 * A layer of stars as one element: every star is a box-shadow. `glow` (px) is
 * a halo drawn as a second, blurred shadow of the same star — in the picture
 * itself, where a `filter: drop-shadow` on the layer would be worked out again
 * on every frame the layer twinkles.
 */
function starField(count: number, seed: number, glow = 0): string {
  const rnd = seeded(seed);
  return Array.from({ length: count }, () => {
    const at = `${(rnd() * 100).toFixed(2)}vw ${(rnd() * 100).toFixed(2)}vh`;
    return glow ? `${at} 0 0 currentColor, ${at} ${glow}px 1px currentColor` : `${at} 0 0 currentColor`;
  }).join(', ');
}

const FAR_STARS = starField(110, 7);
const MID_STARS = starField(55, 23);
const NEAR_STARS = starField(18, 41, 4);
/** A few warm golden stars here and there among the white ones. */
const GOLD_STARS = starField(12, 67, 5);

/** Where the four-pointed sparkles sit (they twinkle out of step); some are golden. */
const SPARKLES: { top: string; left: string; size: number; d: number; gold?: boolean }[] = [
  { top: '9%', left: '18%', size: 14, d: 0, gold: true },
  { top: '22%', left: '88%', size: 10, d: 1.1 },
  { top: '38%', left: '6%', size: 9, d: 2.3 },
  { top: '47%', left: '64%', size: 12, d: 0.6, gold: true },
  { top: '63%', left: '92%', size: 14, d: 1.7 },
  { top: '74%', left: '12%', size: 11, d: 2.9 },
  { top: '88%', left: '52%', size: 9, d: 0.3 },
  { top: '93%', left: '84%', size: 13, d: 2, gold: true },
];

const SPARKLE_PATH = 'M12 0C12.9 7.6 16.4 11.1 24 12 16.4 12.9 12.9 16.4 12 24 11.1 16.4 7.6 12.9 0 12 7.6 11.1 11.1 7.6 12 0Z';

/**
 * The hub's sky: a deep violet night with a soft lilac glow, three depths of
 * twinkling stars (a few of them golden), four-pointed sparkles and the odd shooting star.
 * Colours come from the CHILD'S active theme, so every world keeps its palette.
 */
export function GalaxyBackground() {
  return (
    <div className={styles.sky} aria-hidden>
      <div className={styles.nebula} />

      <div className={styles.starsFar} style={{ boxShadow: FAR_STARS }} />
      <div className={styles.starsMid} style={{ boxShadow: MID_STARS }} />
      <div className={styles.starsNear} style={{ boxShadow: NEAR_STARS }} />
      <div className={styles.starsGold} style={{ boxShadow: GOLD_STARS }} />

      {SPARKLES.map((s, i) => (
        <svg
          key={i}
          className={s.gold ? `${styles.sparkle} ${styles.gold}` : styles.sparkle}
          viewBox="0 0 24 24"
          width={s.size}
          height={s.size}
          style={{ top: s.top, left: s.left, animationDelay: `${s.d}s` }}
        >
          <path d={SPARKLE_PATH} />
        </svg>
      ))}

      <span className={styles.shooting} />
      <span className={`${styles.shooting} ${styles.shooting2}`} />
    </div>
  );
}
