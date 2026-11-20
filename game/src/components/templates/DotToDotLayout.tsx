import { useT } from '@/core/translator';
import { motion } from 'framer-motion';
import { useRef, useState, type PointerEvent } from 'react';
import { useSound } from '@/core/audio/useSound';
import type { DotToDotPayload } from '@/core/game/templates/types';
import { cn } from '@/core/utils/cn';
import { SHAKE, SHAKE_TRANSITION, Stimulus, type LayoutProps } from './parts';
import styles from './Templates.module.css';

/** How close (in canvas units) a finger must come to a star to touch it. */
const REACH = 6;
/** The same for a labelled star: they stand further apart, so the target is bigger. */
const LABEL_REACH = 7;
/** Sizes of a star of the sky that is not part of the figure, and of a labelled one. */
const DECOY_R = 1.25;
const STAR_R = 2.1;

/**
 * Dot-to-dot — the child "draws" a constellation.
 *  - By labels: join the stars in the order of their labels (numbers, letters,
 *    counting by twos or tens) — by tapping them one after another, or by
 *    drawing: a finger put down on the sky pulls a line from the last star
 *    joined, and the line catches on the next star when the finger reaches it.
 *    Passing over another star on the way is not a mistake; tapping one is.
 *    Helper: the next star pulses.
 *  - «Знайди сузір’я» (`payload.find`): no labels, and the figure is lost
 *    among other stars — only a little bigger than they are. The child finds
 *    its stars and joins them with a finger, sliding from one to the next or
 *    tapping them: the first may be any star of the figure, every next one
 *    must continue the line from one of its two ends, and the line is drawn
 *    to it at once. A tapped star that does not continue the line (or is not
 *    of the figure at all) is not lit: it shakes, and the mistake is heard.
 *    Helper: the stars that would continue the line pulse.
 * The finished line reveals what the constellation is.
 */
export function DotToDotLayout({ payload, callbacks, hintActive }: LayoutProps<DotToDotPayload>) {
  const t = useT();
  const { stars, figure, find } = payload;
  const { chime } = useSound();
  const [joined, setJoined] = useState(0);
  const [found, setFound] = useState<ReadonlySet<number>>(() => new Set());
  const [miss, setMiss] = useState<number | null>(null);
  // A star of the figure tapped out of turn: it shakes and stays dark.
  const [missStar, setMissStar] = useState<number | null>(null);
  const [shake, setShake] = useState(false);
  const svg = useRef<SVGSVGElement>(null);
  const pressed = useRef(false);
  // Drawing by labels: how many stars are joined (fresh inside a fast drag),
  // the star the finger went down on, whether this stroke joined anything,
  // and where the finger is now — the loose end of the line.
  const joinedNow = useRef(0);
  const downStar = useRef(-1);
  const drew = useRef(false);
  const [finger, setFinger] = useState<{ x: number; y: number } | null>(null);

  const done = find ? found.size === stars.length : joined === stars.length;
  // The sky of the search: smaller, dimmer, pulsing stars, nebulae (Bugfix & Game Spec v2.0 §4).
  const look = find?.look;
  const scale = look?.scale ?? 1;
  const dim = scale < 1;

  const join = () => {
    const at = joinedNow.current;
    chime(at);
    joinedNow.current = at + 1;
    drew.current = true;
    setJoined(at + 1);
    if (at + 1 === stars.length) {
      setFinger(null);
      callbacks.onSuccess();
    }
  };

  // ---- «Знайди сузір’я»: touch the stars, sliding or tapping ----
  const pointOf = (e: PointerEvent) => {
    const box = svg.current?.getBoundingClientRect();
    return box ? { x: ((e.clientX - box.left) / box.width) * 100, y: ((e.clientY - box.top) / box.height) * 100 } : null;
  };
  const nearest = (points: readonly { x: number; y: number }[], e: PointerEvent, reach = REACH): number => {
    const at = pointOf(e);
    if (!at) return -1;
    const { x, y } = at;
    let best = -1;
    let bestGap = reach;
    points.forEach((p, i) => {
      const gap = Math.hypot(p.x - x, p.y - y);
      if (gap < bestGap) {
        best = i;
        bestGap = gap;
      }
    });
    return best;
  };
  // The found stars are always one unbroken piece of the figure's line; these continue it.
  const nextOf = (have: ReadonlySet<number>): number[] => {
    if (have.size === 0) return stars.map((_, i) => i);
    const lo = Math.min(...have);
    const hi = Math.max(...have);
    return [lo - 1, hi + 1].filter((i) => i >= 0 && i < stars.length);
  };
  const light = (index: number, pressedNow: boolean) => {
    if (found.has(index)) return;
    if (!nextOf(found).includes(index)) {
      // A finger sliding along may pass over a star of the figure; only a tap on one out of turn is a mistake.
      if (pressedNow) slip(index);
      return;
    }
    const next = new Set(found).add(index);
    chime(found.size);
    setFound(next);
    if (next.size === stars.length) callbacks.onSuccess();
  };
  const slip = (figureStar: number | null, decoy: number | null = null) => {
    setMissStar(figureStar);
    setMiss(decoy);
    setShake(true);
    callbacks.onMistake();
  };
  const touch = (e: PointerEvent, pressedNow: boolean) => {
    if (!find || done) return;
    const star = nearest(stars, e);
    if (star >= 0) {
      light(star, pressedNow);
      return;
    }
    // A star that is not of the figure counts only when it is tapped — a
    // finger sliding from one star to the next may pass over others.
    if (!pressedNow) return;
    const decoy = nearest(find.decoys, e);
    if (decoy < 0) return;
    slip(null, decoy);
  };

  // ---- By labels: tap the next star, or draw the line to it ----
  const draw = (e: PointerEvent, down: boolean) => {
    if (find || joinedNow.current >= stars.length) return;
    const star = nearest(stars, e, LABEL_REACH);
    if (down) {
      downStar.current = star;
      drew.current = false;
    }
    if (star === joinedNow.current) join();
    if (joinedNow.current > 0 && joinedNow.current < stars.length) setFinger(pointOf(e));
  };
  const lift = (e?: PointerEvent) => {
    pressed.current = false;
    setFinger(null);
    if (find || !e || drew.current || joinedNow.current >= stars.length) return;
    // A plain tap on a star that is not the next one (and not one already joined).
    const star = nearest(stars, e, LABEL_REACH);
    if (star > joinedNow.current && star === downStar.current) {
      setShake(true);
      callbacks.onMistake();
    }
  };
  const tail = !find && finger && joined > 0 && joined < stars.length ? stars[joined - 1] : null;

  const line = stars
    .slice(0, joined)
    .map((s) => `${s.x},${s.y}`)
    .join(' ');

  return (
    <div className="stack">
      <Stimulus payload={payload} onSpeak={callbacks.speakPrompt} />
      <motion.div
        className={styles.sky}
        // In «find the constellation» the star itself shakes, not the sky.
        animate={shake && !find ? SHAKE : { x: 0 }}
        transition={SHAKE_TRANSITION}
        onAnimationComplete={() => {
          if (find) return;
          setShake(false);
          setMiss(null);
        }}
      >
        <svg
          ref={svg}
          viewBox="0 0 100 100"
          className={cn(styles.skySvg, styles.skyFind)}
          role="group"
          aria-label={t('tpl.sky')}
          onPointerDown={(e) => {
            pressed.current = true;
            touch(e, true);
            draw(e, true);
          }}
          onPointerMove={(e) => {
            if (!pressed.current) return;
            touch(e, false);
            draw(e, false);
          }}
          onPointerUp={(e) => lift(e)}
          onPointerLeave={() => lift()}
          onPointerCancel={() => lift()}
        >
          {done && (
            <text x="50" y="56" className={cn(styles.skyFigure, 'emoji')} textAnchor="middle" dominantBaseline="middle" aria-hidden>
              {figure.emoji}
            </text>
          )}
          {find ? (
            <>
              {find.decoys.map((d, i) => (
                <circle
                  key={`d${i}`}
                  cx={d.x}
                  cy={d.y}
                  r={DECOY_R * scale}
                  className={cn(styles.skyDecoy, look?.pulse && styles.skyPulse, dim && styles.skyDim, miss === i && styles.skyMiss, miss === i && shake && styles.skyStarShake)}
                  style={look?.pulse ? { animationDelay: `${-((i * 0.37) % 2.1)}s` } : undefined}
                  onAnimationEnd={() => {
                    setShake(false);
                    setMiss(null);
                  }}
                />
              ))}
              {/* A line between two neighbours of the figure, once both are found. */}
              {stars.slice(1).map((s, i) =>
                found.has(i) && found.has(i + 1) ? <line key={`l${i}`} x1={stars[i].x} y1={stars[i].y} x2={s.x} y2={s.y} className={cn(styles.skyLine, done && styles.skyLineDone)} /> : null,
              )}
              {stars.map((star, i) => (
                <circle
                  key={i}
                  cx={star.x}
                  cy={star.y}
                  r={DECOY_R * find.ratio * scale}
                  style={look?.pulse ? { animationDelay: `${-((i * 0.53) % 2.1)}s` } : undefined}
                  className={cn(
                    styles.skyDot,
                    // The help's blinking star stops pulsing, so the blink is seen.
                    look?.pulse && !(hintActive && !found.has(i) && nextOf(found).includes(i)) && styles.skyPulseBright,
                    dim && !found.has(i) && styles.skyDim,
                    found.has(i) && styles.skyDotOn,
                    hintActive && !found.has(i) && nextOf(found).includes(i) && styles.skyDotNext,
                    missStar === i && styles.skyMiss,
                    missStar === i && shake && styles.skyStarShake,
                  )}
                  onAnimationEnd={(e) => {
                    if (e.animationName.includes('skyStarShake')) {
                      setShake(false);
                      setMissStar(null);
                    }
                  }}
                />
              ))}
              {/* Nebulae drift over the stars and hide them; a finger still finds a star under one. */}
              {Array.from({ length: look?.clouds ?? 0 }, (_, c) => (
                <ellipse key={`n${c}`} cx={0} cy={c === 0 ? 38 : 68} rx={c === 0 ? 30 : 22} ry={c === 0 ? 20 : 15} className={cn(styles.nebula, c === 1 && styles.nebulaSecond)} fill="url(#pk-nebula)" />
              ))}
              {(look?.clouds ?? 0) > 0 && (
                <>
                  <defs>
                    <radialGradient id="pk-nebula">
                      <stop offset="0%" stopColor="#3b2a6b" stopOpacity="0.94" />
                      <stop offset="60%" stopColor="#2b2357" stopOpacity="0.82" />
                      <stop offset="100%" stopColor="#1e1b4b" stopOpacity="0" />
                    </radialGradient>
                  </defs>
                  {/* What is found shines through the cloud: the joined line and its stars stay the child's. */}
                  {stars.slice(1).map((s, i) =>
                    found.has(i) && found.has(i + 1) ? <line key={`L${i}`} x1={stars[i].x} y1={stars[i].y} x2={s.x} y2={s.y} className={cn(styles.skyLine, done && styles.skyLineDone)} /> : null,
                  )}
                  {stars.map((star, i) => (found.has(i) ? <circle key={`F${i}`} cx={star.x} cy={star.y} r={DECOY_R * find.ratio * scale} className={cn(styles.skyDot, styles.skyDotOn)} /> : null))}
                </>
              )}
            </>
          ) : (
            <>
              <polyline points={line} className={cn(styles.skyLine, done && styles.skyLineDone)} />
              {/* The loose end of the line, following the finger. */}
              {tail && finger && <line x1={tail.x} y1={tail.y} x2={finger.x} y2={finger.y} className={cn(styles.skyLine, styles.skyLineLoose)} />}
              {stars.map((star, i) => {
                const on = i < joined;
                const next = hintActive && i === joined;
                return (
                  <g key={i} className={styles.skyStar} role="button" aria-label={t('tpl.star', { label: star.label ?? '' })}>
                    {/* A generous invisible target for small fingers. */}
                    <circle cx={star.x} cy={star.y} r="7" fill="transparent" />
                    <circle cx={star.x} cy={star.y} r={on ? 2.6 : STAR_R} className={cn(styles.skyDot, on && styles.skyDotOn, next && styles.skyDotNext)} />
                    <text x={star.x} y={star.y < 14 ? star.y + 8.5 : star.y - 4.5} textAnchor="middle" className={cn(styles.skyLabel, on && styles.skyLabelOn)}>
                      {star.label}
                    </text>
                  </g>
                );
              })}
            </>
          )}
        </svg>
      </motion.div>
      {done && (
        <p className={styles.counter} aria-live="polite">
          <span className="emoji" aria-hidden>
            {figure.emoji}
          </span>{' '}
          {figure.name}
        </p>
      )}
    </div>
  );
}
