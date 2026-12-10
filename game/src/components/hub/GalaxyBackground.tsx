import { Fragment, useEffect, useRef, type ReactNode } from 'react';
import styles from './GalaxyBackground.module.css';

/** How fast each depth slides with the page (×`drift`): far stars, mid, near, golden, sparkles. */
const DEPTHS = [0.5, 1, 1.7, 1.2, 1.4];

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
export function GalaxyBackground({ drift = 0 }: { /** Parallax: how far the stars move per px of page scroll (0 — they stand still). */ drift?: number }) {
  const layers = useRef<(HTMLDivElement | null)[]>([]);

  // Each depth slides at its own pace (far ones slowest) and wraps round: a second copy of it waits a screen lower.
  useEffect(() => {
    if (drift <= 0) return;
    let frame = 0;
    const move = () => {
      frame = 0;
      const h = window.innerHeight;
      layers.current.forEach((el, i) => {
        if (!el) return;
        const shift = (window.scrollY * drift * DEPTHS[i]) % h;
        el.style.transform = `translate3d(0, ${(-shift).toFixed(1)}px, 0)`;
      });
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(move);
    };
    move();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [drift]);

  const sparkles = SPARKLES.map((s, i) => (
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
  ));
  const depths: ReactNode[] = [
    <div className={styles.starsFar} style={{ boxShadow: FAR_STARS }} />,
    <div className={styles.starsMid} style={{ boxShadow: MID_STARS }} />,
    <div className={styles.starsNear} style={{ boxShadow: NEAR_STARS }} />,
    <div className={styles.starsGold} style={{ boxShadow: GOLD_STARS }} />,
    <>{sparkles}</>,
  ];

  return (
    <div className={styles.sky} aria-hidden>
      <div className={styles.nebula} />

      {drift > 0
        ? depths.map((layer, i) => (
            <div
              key={i}
              className={styles.drift}
              ref={(el) => {
                layers.current[i] = el;
              }}
            >
              {layer}
              <div className={styles.below}>{layer}</div>
            </div>
          ))
        : depths.map((layer, i) => <Fragment key={i}>{layer}</Fragment>)}

      <span className={styles.shooting} />
      <span className={`${styles.shooting} ${styles.shooting2}`} />
    </div>
  );
}
