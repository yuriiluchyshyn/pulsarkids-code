import { memo, useEffect, useRef, useState, type ComponentProps, type MutableRefObject, type ReactNode, type RefObject } from 'react';
import { ArtIcon } from '@/components/art/ArtIcon';
import type { ArtIconId } from '@/core/theme/theme.types';
import { gameFile } from '@/core/app/portal';
import { moonsOf, type Moon } from '@/core/child/world/moons';
import type { WorldPlanetId } from '@/core/child/world/world';
import { cn } from '@/core/utils/cn';
import { useGameLang } from '@/core/translator';
import { frameDue } from '@/core/app/motion';
import { useFrameGap } from '@/core/app/useFrameGap';
import { Globe, placedAt } from './Globe';
import styles from './LivingGlobe.module.css';

/** Radians a second the planet turns by itself: one turn in about a minute and a half. */
const SPIN = 0.07;
/** After a touch the planet holds still this long before it turns on by itself. */
export const QUIET_MS = 4000;

/** What flies round a planet. */
type Flyer = 'cloud' | 'wind' | 'ship' | 'ufo' | 'balloon' | 'bolt' | 'snow' | 'comet';

interface Orbiter {
  kind: Flyer;
  /** Its orbit, as a share of the planet's radius, and how flat it is. */
  orbit: number;
  flat: number;
  /** Radians a second (negative: the other way round) and where it starts. */
  speed: number;
  phase: number;
  /** Its size, as a share of the planet's radius; its colour where it has one. */
  size: number;
  color?: string;
}

/** Sizes below are relative; all of them are drawn at this share, small beside the planet as in the mock-up. */
const SCALE = 0.45;
const o = (kind: Flyer, orbit: number, speed: number, phase: number, size: number, color?: string, flat = 0.34): Orbiter => ({ kind, orbit, flat, speed, phase, size: size * SCALE, color });

/** Each planet's own sky: Neptune's winds, Uranus' snow, Jupiter's storms, Mars' dust, Earth's clouds… */
const SKY: Record<WorldPlanetId, Orbiter[]> = {
  neptune: [o('cloud', 1.28, 0.22, 0.4, 0.42, '#e6f0ff'), o('wind', 1.18, 0.34, 2.6, 0.5), o('cloud', 1.34, 0.18, 3.9, 0.32, '#cfe0ff'), o('ship', 1.5, -0.3, 1.5, 0.3)],
  uranus: [o('cloud', 1.26, 0.2, 0.8, 0.38, '#dff7ff'), o('snow', 1.2, 0.28, 2.2, 0.2), o('snow', 1.3, 0.25, 4.6, 0.16), o('wind', 1.16, 0.32, 3.4, 0.45), o('ufo', 1.5, -0.24, 5.3, 0.28)],
  saturn: [o('cloud', 1.3, 0.18, 1.1, 0.38, '#fff3d6'), o('balloon', 1.4, 0.14, 3.2, 0.3), o('ship', 1.55, -0.26, 5, 0.28)],
  jupiter: [o('cloud', 1.28, 0.2, 0.6, 0.46, '#e9b98a'), o('bolt', 1.22, 0.2, 2.1, 0.22), o('cloud', 1.36, 0.16, 3.7, 0.36, '#f3d2ad'), o('ufo', 1.55, -0.28, 5.2, 0.28)],
  mars: [o('cloud', 1.26, 0.2, 0.9, 0.4, '#e8a07a'), o('wind', 1.18, 0.3, 2.9, 0.45), o('ship', 1.5, -0.32, 4.4, 0.32)],
  earth: [o('cloud', 1.24, 0.22, 0.3, 0.42, '#ffffff'), o('cloud', 1.32, 0.17, 2.4, 0.34, '#f5f8ff'), o('balloon', 1.42, 0.13, 4.1, 0.28), o('ufo', 1.56, -0.26, 5.4, 0.26)],
  venus: [o('cloud', 1.24, 0.2, 0.5, 0.46, '#fde8a8'), o('cloud', 1.34, 0.15, 2.8, 0.4, '#fbd98a'), o('balloon', 1.45, 0.12, 4.6, 0.3)],
  mercury: [o('comet', 1.4, 0.3, 0.7, 0.32), o('ship', 1.52, -0.28, 3, 0.3), o('wind', 1.18, 0.3, 4.8, 0.4)],
};

/** The pictures of the 9×9 sheet (`public/icons/sky-*.webp`, facing right); a cloud takes its planet's colour. */
const CLOUD: Record<string, ArtIconId> = { '#e6f0ff': 'sky-cloud', '#cfe0ff': 'sky-cloud-ice', '#dff7ff': 'sky-cloud-ice', '#fff3d6': 'sky-cloud', '#e9b98a': 'sky-cloud-storm', '#f3d2ad': 'sky-cloud-dust', '#e8a07a': 'sky-cloud-dust', '#ffffff': 'sky-cloud', '#f5f8ff': 'sky-cloud', '#fde8a8': 'sky-cloud-gold', '#fbd98a': 'sky-cloud-gold' };
const PICTURE: Record<Exclude<Flyer, 'cloud'>, ArtIconId> = { wind: 'sky-wind', ship: 'sky-ship', ufo: 'sky-ufo', balloon: 'sky-balloon', bolt: 'sky-bolt', snow: 'sky-snow', comet: 'sky-comet' };
const pictureOf = (f: Orbiter): ArtIconId => (f.kind === 'cloud' ? (CLOUD[f.color ?? ''] ?? 'sky-cloud') : PICTURE[f.kind]);
/** How each kind lives on its way, besides flying round. */
const MOTION: Partial<Record<Flyer, string>> = { bolt: styles.flash, wind: styles.blow, ufo: styles.bob, balloon: styles.bob };

/**
 * A point of an orbit round the planet, seen the way the globe is turned: the orbit is a circle of
 * `orbit` planet radii in the planet's own frame, leaned by `lean` off its equator, turned by `yaw`
 * and tilted by `pitch` exactly as `places.ts › project` turns the things on the surface — so the sky
 * goes round with the planet when the child turns it, and its far half really is behind the ball.
 */
function orbitPoint(a: number, orbit: number, lean: number, yaw: number, pitch: number) {
  const x = orbit * Math.sin(a);
  const y = orbit * Math.cos(a) * Math.sin(lean);
  const z = orbit * Math.cos(a) * Math.cos(lean);
  const xt = x * Math.cos(yaw) + z * Math.sin(yaw);
  const zt = z * Math.cos(yaw) - x * Math.sin(yaw);
  return { x: xt, y: y * Math.cos(pitch) - zt * Math.sin(pitch), depth: y * Math.sin(pitch) + zt * Math.cos(pitch) };
}

/** Behind the ball and inside its outline (with a little of its glow): not drawn at all. */
const hidden = (p: { x: number; y: number; depth: number }, size: number) => p.depth < 0 && Math.hypot(p.x, p.y) < 1 + size * 0.35;

/** How a flyer or moon is layered: behind the ball beside it (paler), in front of it but over its face
 * (see-through, so the buildings stay visible), or in front beside it. */
function layerOf(p: { x: number; y: number; depth: number }) {
  if (p.depth < 0) return styles.far;
  return Math.hypot(p.x, p.y) < 1 ? cn(styles.near, styles.over) : styles.near;
}

type GlobeProps = ComponentProps<typeof Globe>;

/** The ball with everything on it is drawn again only when it has turned, not on every frame of the sky. */
const SameGlobe = memo(Globe);

interface LivingGlobeProps extends GlobeProps {
  planetId: WorldPlanetId;
  /** Turned by itself so far, in radians, on top of `yaw` — the parent folds it in when the child takes over. */
  spin: MutableRefObject<number>;
  /** Until when it holds still (a touch, a glide, something chosen). */
  quietUntil: MutableRefObject<number>;
  /** The box the planet is shown in: off the screen or under a window, nothing moves. */
  box: RefObject<Element | null>;
  /** Also drawn before and after the globe. */
  behind?: ReactNode;
  front?: ReactNode;
  /** A moon was tapped (names of moons are read out by the parent). */
  onMoon?: (moon: Moon) => void;
}

/**
 * The planet in the window, alive: it turns slowly by itself (stopping a while
 * after every touch) and its own sky goes round it — clouds, winds, a little
 * ship. Only this part is redrawn every frame, not the whole page.
 */
export function LivingGlobe({ spin, quietUntil, box, behind, front, onMoon, ...globe }: LivingGlobeProps) {
  const [time, setTime] = useState(0);
  const lang = useGameLang();
  const still = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  // 60 frames a second only under a finger; 30 or 15 otherwise, none when nobody watches (`motion.ts`).
  const gap = useFrameGap(box);
  const gapNow = useRef(gap);
  gapNow.current = gap;
  const asleep = gap === null;
  useEffect(() => {
    if (still || asleep) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (!frameDue(now, last, gapNow.current ?? 0)) return;
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      if (now > quietUntil.current) spin.current += SPIN * dt;
      setTime((t) => t + dt);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [still, asleep, spin, quietUntil]);

  const { cx, cy, radius, pitch } = globe;
  const yaw = globe.yaw + spin.current;
  return (
    <>
      {behind}
      {SKY[globe.planetId].map((f, i) => {
        const a = f.phase + f.speed * time;
        // Each flyer has its own lean, so the sky is not one flat ring.
        const lean = (i % 2 ? -1 : 1) * (0.3 + 0.35 * Math.abs(Math.sin(f.phase * 3)));
        const p = orbitPoint(a, f.orbit, lean, yaw, pitch);
        const ahead = orbitPoint(a + 0.02 * Math.sign(f.speed), f.orbit, lean, yaw, pitch);
        const size = f.size * radius * 2 * (0.8 + 0.2 * Math.max(-1, Math.min(1, p.depth / f.orbit)));
        if (hidden(p, size / radius)) return null;
        // It faces the way it flies on screen.
        const left = ahead.x < p.x;
        return (
          <span key={i} className={cn(styles.flyer, layerOf(p))} style={{ ...placedAt(cx + p.x * radius, cy - p.y * radius), width: size, height: size }} aria-hidden>
            <span className={cn(styles.flyerArt, left && styles.flip, MOTION[f.kind])} style={{ fontSize: size }}>
              <ArtIcon id={pictureOf(f)} />
            </span>
          </span>
        );
      })}
      {/* The planet's real moons: slower, further out, each one a button that tells about itself. */}
      {moonsOf(globe.planetId).map((m, i, all) => {
        const a = 0.9 + (i * 2 * Math.PI) / all.length + 0.06 * (1 + i * 0.35) * time;
        const orbit = 1.42 + i * 0.07;
        const p = orbitPoint(a, orbit, 0.22 + i * 0.12, yaw, pitch);
        const size = Math.max(14, radius * 0.24 * m.size * (0.8 + 0.2 * Math.max(-1, Math.min(1, p.depth / orbit))));
        if (hidden(p, size / radius)) return null;
        return (
          <button
            key={m.id}
            type="button"
            className={cn(styles.moon, layerOf(p))}
            style={{ ...placedAt(cx + p.x * radius, cy - p.y * radius), width: Math.max(44, size), height: Math.max(44, size) }}
            aria-label={m.words[lang].name}
            onClick={() => onMoon?.(m)}
          >
            <img src={gameFile(`world/moons/${m.id}.webp`)} alt="" draggable={false} style={{ width: size, height: size }} />
          </button>
        );
      })}
      <SameGlobe {...globe} yaw={yaw} sphere />
      {front}
    </>
  );
}
