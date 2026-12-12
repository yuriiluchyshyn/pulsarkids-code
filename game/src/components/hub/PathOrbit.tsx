import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { usePathView } from '@/core/app/hub/usePathView';
import styles from './PathOrbit.module.css';

/**
 * A faint orbit on the sky of the path screen, with a little planet going round it (`orbit` of `pathConfig.ts`). It stands
 * still while the path scrolls. The planet runs along the ellipse by two compositor-only moves: a sine glide
 * across (rx) and one up and down (ry) a quarter turn later.
 */
export function PathOrbit() {
  const view = usePathView();
  const { show, centerX, centerY, diameter, squash, tiltDeg, lineOpacity, drift, planet } = view.orbit;
  const centre = useRef<HTMLDivElement>(null);
  const [screen, setScreen] = useState(() => ({ w: window.innerWidth, h: window.innerHeight }));
  useEffect(() => {
    const onResize = () => setScreen({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // The orbit follows the column of the page (a phone's width on a desktop; the whole screen on a phone on its side).
  const w = view.page.maxWidth ? Math.min(screen.w, view.page.maxWidth) : screen.w;
  const rx = (w * diameter) / 2;
  const ry = rx * squash;
  // How tall the tilted orbit is on screen, with its planet: it has left the screen once this far past the edge.
  const tilt = (tiltDeg * Math.PI) / 180;
  const span = 2 * Math.hypot(rx * Math.sin(tilt), ry * Math.cos(tilt)) + planet.size;

  // Parallax: the orbit slides up with the path, slowly; gone past the top, it comes back from under the bottom.
  useEffect(() => {
    if (!show || drift <= 0) return;
    let frame = 0;
    const move = () => {
      frame = 0;
      const el = centre.current;
      if (!el) return;
      const h = window.innerHeight;
      const loop = h + span;
      const from = centerY * h;
      // Where the centre would be, wrapped so the whole orbit leaves before it comes back.
      let y = (from - window.scrollY * drift) % loop;
      if (y < -span / 2) y += loop;
      el.style.transform = `translate3d(0, ${(y - from).toFixed(1)}px, 0)`;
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
  }, [show, drift, centerY, span]);

  if (!show) return null;

  const ellipse = `M ${-rx} 0 A ${rx} ${ry} 0 1 1 ${rx} 0 A ${rx} ${ry} 0 1 1 ${-rx} 0`;

  return (
    <div className={styles.sky} aria-hidden>
      <div
        ref={centre}
        className={styles.centre}
        style={{
          left: `calc(50% + ${(centerX - 0.5) * w}px)`,
          top: `${centerY * 100}%`,
          rotate: `${tiltDeg}deg`,
        }}
      >
        {lineOpacity > 0 && (
          <svg className={styles.line} width={rx * 2 + 4} height={ry * 2 + 4} viewBox={`${-rx - 2} ${-ry - 2} ${rx * 2 + 4} ${ry * 2 + 4}`} style={{ opacity: lineOpacity }}>
            <path d={ellipse} />
          </svg>
        )}
        {planet.show && (
          <span
            className={styles.across}
            style={{ '--rx': `${rx}px`, animationDuration: `${planet.secondsPerTurn / 2}s` } as CSSProperties}
          >
           <span
            className={styles.upDown}
            style={{ '--ry': `${ry}px`, animationDuration: `${planet.secondsPerTurn / 2}s`, animationDelay: `${-planet.secondsPerTurn / 4}s` } as CSSProperties}
           >
           <span
            className={styles.planet}
            style={{
              width: planet.size,
              height: planet.size,
              opacity: planet.opacity,
            }}
          >
            <svg viewBox="0 0 40 40" width="100%" height="100%">
              <defs>
                <radialGradient id="path-orbit-planet" cx="0.35" cy="0.3" r="0.8">
                  <stop offset="0" stopColor="#ffe9d6" />
                  <stop offset="0.5" stopColor="#f0a6c8" />
                  <stop offset="1" stopColor="#7c3aed" />
                </radialGradient>
              </defs>
              <circle cx="20" cy="20" r="19" fill="#c4b5fd" opacity="0.18" />
              <circle cx="20" cy="20" r="11" fill="url(#path-orbit-planet)" />
              <ellipse cx="20" cy="21" rx="18" ry="4.5" fill="none" stroke="#fde8b0" strokeWidth="1.6" opacity="0.8" transform="rotate(-18 20 21)" />
            </svg>
          </span>
           </span>
          </span>
        )}
      </div>
    </div>
  );
}
