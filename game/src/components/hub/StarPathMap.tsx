import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';
import { useT } from '@/core/translator';
import {
  edgeNoise,
  layoutPath,
  project,
  ribbonPath,
  sparklesOf,
  visibleSteps,
  type PathLayoutInput,
  type PathNodeLayout,
  type PathReward,
} from '@/core/child/progress/pathLayout';
import { GROWN_FROM_STEP, type ResidentDef } from '@/core/child/world/world';
import type { PathViewConfig } from '@/core/app/hub/pathConfig';
import { usePathView } from '@/core/app/hub/usePathView';
import { CreatureArt } from '@/components/world/art/WorldArt';
import { ChildAvatar } from '@/components/avatar/ChildAvatar';
import { KEY } from '@/core/child/world/stations';
import { pathArt, type PathArtId } from './pathArt';
import { PathNode } from './PathNode';
import { useScreenBottom } from './useScreenBottom';
import { perf } from '@/core/app/platform';
import styles from './StarPathMap.module.css';

const SPARKLE_D = 'M12 0C12.9 7.6 16.4 11.1 24 12 16.4 12.9 12.9 16.4 12 24 11.1 16.4 7.6 12.9 0 12 7.6 11.1 11.1 7.6 12 0Z';

/**
 * The layers of the road, widest first: a haze around it, the glassy tube, its core and a sheen. Each has its own
 * wave of width (`edgeNoise`), so together the edges are soft and uneven, like a cloud of light.
 */
const HAZE = [
  { cls: 'haze3', width: 2.6, seed: 1 },
  { cls: 'haze2', width: 2, seed: 2 },
  { cls: 'haze1', width: 1.5, seed: 3 },
] as const;
const TUBE = [
  { cls: 'tube', width: 1, seed: 4 },
  { cls: 'core', width: 0.66, seed: 5 },
  { cls: 'sheen', width: 0.3, seed: 6 },
] as const;

/**
 * How the road breathes at a place and a moment, −1…1: two waves running along it in opposite directions, each
 * layer with its own, so in places the road swells while its core narrows (it looks brighter there), and back.
 */
function breath(along: number, phase: number, seed: number): number {
  return 0.6 * Math.sin(along / 95 - phase + seed * 1.9) + 0.4 * Math.sin(along / 41 + phase * 1.6 + seed * 3.1);
}

/** A drawn picture of the path, or — until its sheet is cut — the emoji in its place. */
function Art({ id, emoji, className, beat }: { id: PathArtId; emoji: string; className?: string; beat: number }) {
  const src = pathArt(id);
  const style = { '--beat': beat } as CSSProperties;
  return src ? (
    <img className={className} style={style} src={src} alt="" draggable={false} />
  ) : (
    <span className={`emoji ${className ?? ''}`} style={style}>
      {emoji}
    </span>
  );
}

function rewardArt(reward: PathReward): { id: PathArtId; emoji: string } {
  if (reward.kind === 'key') return { id: 'key', emoji: KEY };
  if (reward.kind === 'chest') return { id: 'crystals', emoji: '💎' };
  if (reward.tier === 'biggest') return { id: 'trophy', emoji: '🏆' };
  if (reward.tier === 'big') return { id: 'gift-big', emoji: '🎁' };
  return { id: 'gift', emoji: '🎁' };
}

/** The gradients of the code-drawn stars: once per map. */
function Gradients({ id }: { id: string }) {
  const pair = (name: string, top: string, bottom: string, rimTop: string, rimBottom: string) => (
    <>
      <linearGradient id={`${id}-${name}`} x1="0.3" y1="0" x2="0.6" y2="1">
        <stop offset="0" stopColor={top} />
        <stop offset="1" stopColor={bottom} />
      </linearGradient>
      <linearGradient id={`${id}-${name}-rim`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={rimTop} />
        <stop offset="1" stopColor={rimBottom} />
      </linearGradient>
    </>
  );
  return (
    <svg width="0" height="0" className={styles.defs} aria-hidden focusable="false">
      <defs>
        {pair('gold', '#fff1a8', '#f59e0b', '#fff7cc', '#c2410c')}
        {pair('special', '#ffd6f0', '#c026d3', '#fff0fa', '#86198f')}
        {pair('future', '#e2e8f0', '#94a3b8', '#f8fafc', '#64748b')}
        {/* The lower half of a star a shade darker: it reads as round. */}
        <radialGradient id={`${id}-shade`} cx="0.45" cy="0.3" r="0.75">
          <stop offset="0.55" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#3b0764" stopOpacity="0.28" />
        </radialGradient>
      </defs>
    </svg>
  );
}

interface StarPathMapProps {
  input: Omit<PathLayoutInput, 'viewportWidth'>;
  /** The resident this game brings (of its kind, from the child's planet). */
  resident?: ResidentDef;
  selected: number;
  onSelect: (step: number) => void;
  /** The words for a star, read by a screen reader. */
  labelOf: (node: PathNodeLayout) => string;
}

/** The left edge of the screen's column, where the corner buttons on the left stand (a full-width page: the screen's corner). */
export const cornerOf = (view: PathViewConfig) =>
  view.page.maxWidth ? `max(14px, calc((100vw - ${view.page.maxWidth}px) / 2 + 14px))` : 'max(14px, env(safe-area-inset-left))';

/** What the settings of the screen (`usePathView`) make of the road and the layer, worked out once per setting. */
function looksOf(view: PathViewConfig) {
  const { road, art, distance } = view;
  // The hazes reach out from the tube's edge by `glowWidth` times their own reach.
  const reach = (width: number) => 1 + (width - 1) * road.glowWidth;
  const hazes = HAZE.slice(HAZE.length - Math.max(0, Math.min(3, road.haze))).map((h) => ({ ...h, width: reach(h.width) }));
  // Where the far part of the screen ends (the line of `distance.from`), % from the top.
  const farLine = `${((1 - distance.from) * 100).toFixed(1)}%`;
  const roadMask = `linear-gradient(to bottom, rgb(0 0 0 / ${distance.fade}) 0%, #000 ${farLine})`;
  return {
    layers: [...hazes, ...TUBE] as { cls: string; width: number; seed: number }[],
    // Sizes and pulse of the drawn pictures, handed to the CSS.
    artLook: {
      '--star-k': art.starSize,
      '--thing-k': art.rewardSize,
      '--art-pulse': 1 + art.pulse,
      '--art-beat': `${art.pulseSeconds}s`,
      // A turn of the arrows round every fifth star; 0 — they stand still.
      '--ring-turn': art.ringSeconds > 0 ? `${art.ringSeconds}s` : '0s',
    } as CSSProperties,
    // The road fades up the screen as it goes away: full below the line, `fade` at the top.
    roadFade: { maskImage: roadMask, WebkitMaskImage: roadMask },
    // A light haze over the far part: what is far away looks paler, as through air.
    mist:
      distance.mist > 0 && distance.from < 1
        ? { height: farLine, background: `linear-gradient(to bottom, rgb(205 190 255 / ${distance.mist}) 0%, transparent 100%)` }
        : null,
    // How soft the edges of the road are: blur of the haze and of the tube, px (none on a weak device).
    hazeBlur: road.glowBlur,
    tubeBlur: road.edgeBlur,
  };
}

/**
 * The star path of a game (`docs/architecture/star-path.md`): a glowing road winding up, a star on every step, what
 * waits on a step beside its star, the child's avatar beside the star it is on.
 *
 * The page keeps an empty box as tall as the path, so it scrolls as usual; the path itself is drawn on a layer fixed
 * to the screen (on `<body>`). On every scroll frame each thing on it is placed by `project` — a true perspective:
 * up the screen the road goes away, things get smaller and closer together, and come nearer while the page scrolls
 * (`distance` of `pathConfig.ts`). Only the steps on screen are drawn; React renders only when that window changes.
 */
export function StarPathMap({ input, resident, selected, onSelect, labelOf }: StarPathMapProps) {
  const t = useT();
  const gradients = useId().replace(/:/g, '');
  const root = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const screenBottom = useScreenBottom();
  const view = usePathView();
  const looks = useMemo(() => looksOf(view), [view]);

  useLayoutEffect(() => {
    const box = root.current;
    if (!box) return;
    setWidth(box.clientWidth);
    const seen = new ResizeObserver(() => setWidth(box.clientWidth));
    seen.observe(box);
    return () => seen.disconnect();
  }, []);

  const model = useMemo(() => (width ? layoutPath({ ...input, viewportWidth: width, rewardGap: view.art.rewardGap }) : null), [input, width, view]);
  const sparkles = useMemo(() => (model ? sparklesOf(model, input.gameId) : []), [model, input.gameId]);

  const [range, setRange] = useState({ fromStep: 1, toStep: 24 });
  const [away, setAway] = useState<'up' | 'down' | null>(null);

  const nodes = model ? model.nodes.slice(range.fromStep - 1, range.toStep) : [];
  const from = nodes[0]?.along ?? 0;
  const to = nodes[nodes.length - 1]?.along ?? 0;
  // The road runs on past the first and the last star: drawn to its ends when they are in the window.
  const roadFrom = range.fromStep === 1 ? 0 : from - 100;
  const roadTo = model && range.toStep === model.nodes.length ? Infinity : to + 100;
  const current = model?.nodes[model.avatarAnchor.step - 1];

  // Everything on the path that is placed on every frame, by key: its point on the flat path.
  const placed = useRef(new Map<string, { el: HTMLElement | SVGElement; x: number; y: number }>());
  const place = useCallback(
    (key: string, x: number, y: number) => (el: HTMLElement | SVGElement | null) => {
      if (el) placed.current.set(key, { el, x, y });
      else placed.current.delete(key);
    },
    [],
  );
  const layerRefs = useRef<(SVGPathElement | null)[]>([]);
  const dotsRef = useRef<SVGPathElement>(null);
  const walkedRef = useRef<SVGPathElement>(null);

  // The road on screen as `paint` placed it last, and its bands drawn from it — again on every frame while it breathes.
  const road = useRef<{ x: number; y: number; w: number; along: number }[]>([]);
  const drawRoad = useCallback((now: number) => {
    const { width: roadWidth, wobble, pulse, pulseSeconds } = view.road;
    const phase = pulse > 0 && pulseSeconds > 0 ? ((now / 1000) * 2 * Math.PI) / pulseSeconds : 0;
    looks.layers.forEach((layer, i) => {
      const el = layerRefs.current[i];
      if (!el) return;
      el.setAttribute(
        'd',
        ribbonPath(
          road.current.map((p) => ({
            x: p.x,
            y: p.y,
            w: roadWidth * layer.width * p.w * (1 + wobble * edgeNoise(p.along, layer.seed) + pulse * breath(p.along, phase, layer.seed)),
          })),
        ),
      );
    });
  }, [view, looks]);

  // While the road breathes, its bands are drawn anew ~30 times a second (not on a weak device, not for reduced motion).
  useEffect(() => {
    const { pulse, pulseSeconds } = view.road;
    if (!model || pulse <= 0 || pulseSeconds <= 0 || perf.lite || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let frame = 0;
    let last = 0;
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      if (now - last < 32) return;
      last = now;
      drawRoad(now);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [model, drawRoad, view]);

  // One frame: what is on screen, and every thing on the path placed and sized for how far away it is.
  const paint = useCallback(() => {
    const box = root.current;
    if (!model || !box) return;
    const rect = box.getBoundingClientRect();
    const top = rect.top;
    const left = rect.left;
    const vh = window.innerHeight;
    const cx = model.width / 2;
    const { from: farFrom, scale: farScale } = view.distance;
    const at = (x: number, y: number) => {
      const p = project(top + y, vh, farFrom, farScale);
      return { x: left + cx + (x - cx) * p.s, y: p.y, s: p.s };
    };

    // Far things are paler, near ones full: visibility from `fade` (at the top's size) up to 1 (full size).
    const { fade: farFade } = view.distance;
    const nearness = (s: number) => (farScale >= 1 ? 1 : Math.min(1, Math.max(0, (s - farScale) / (1 - farScale))));
    for (const { el, x, y } of placed.current.values()) {
      const p = at(x, y);
      el.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px) scale(${p.s.toFixed(3)})`;
      el.style.setProperty('--near', (farFade + (1 - farFade) * nearness(p.s)).toFixed(3));
    }

    // The road fades out to nothing at its two ends, as a trail of light would.
    const end = model.road[model.road.length - 1]?.along ?? 0;
    const fade = (d: number) => {
      const k = Math.min(1, Math.max(0, d / 80));
      return k * k * (3 - 2 * k);
    };
    const pts: { x: number; y: number; w: number; along: number }[] = [];
    for (const r of model.road) {
      if (r.along < roadFrom - 5 || r.along > roadTo + 5) continue;
      const p = at(r.x, r.y);
      if (p.y < -150 || p.y > vh + 150) continue;
      pts.push({ x: p.x, y: p.y, w: p.s * fade(r.along) * fade(end - r.along), along: r.along });
    }
    road.current = pts;
    drawRoad(performance.now());
    const line = (until: number) => {
      let d = '';
      for (const p of pts) if (p.along <= until) d += `${d ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
      return d;
    };
    dotsRef.current?.setAttribute('d', line(Infinity));
    walkedRef.current?.setAttribute('d', current ? line(current.along) : '');

    const next = visibleSteps(model, top, vh, farFrom, farScale);
    setRange((r) => (r.fromStep === next.fromStep && r.toStep === next.toStep ? r : next));
    const me = top + model.avatarAnchor.y;
    setAway(me < vh * (1 - farFrom) - 40 ? 'up' : me > vh + 10 ? 'down' : null);
  }, [model, roadFrom, roadTo, current, drawRoad, view]);

  // After every render (a new window of steps, a new size) — before the frame is shown.
  useLayoutEffect(() => paint());

  useEffect(() => {
    let frame = 0;
    const onScroll = () => {
      if (!frame)
        frame = requestAnimationFrame(() => {
          frame = 0;
          paint();
        });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [paint]);

  // The path opens with the child's avatar in the lower part of the screen: the steps ahead are above it.
  const scrollToMe = useCallback(
    (behavior: ScrollBehavior) => {
      const box = root.current;
      if (!model || !box) return;
      const top = box.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top: Math.max(0, top + model.avatarAnchor.y - window.innerHeight * 0.66), behavior });
    },
    [model],
  );
  const opened = useRef(false);
  useLayoutEffect(() => {
    if (!model || opened.current) return;
    opened.current = true;
    scrollToMe('instant' as ScrollBehavior);
  }, [model, scrollToMe]);

  const lit = sparkles.filter((s) => s.along >= roadFrom - 40 && s.along <= roadTo + 40);

  const thingOf = (n: PathNodeLayout): ReactNode => {
    const r = n.reward;
    if (!r) return null;
    if (r.kind === 'resident') {
      if (!resident) return null;
      return (
        <span className={styles.capsule} style={{ '--beat': n.step } as CSSProperties}>
          <CreatureArt look={resident.look} big={n.step >= GROWN_FROM_STEP} />
        </span>
      );
    }
    const art = rewardArt(r);
    return <Art id={art.id} emoji={art.emoji} beat={n.step} className={r.tier === 'biggest' || r.tier === 'big' ? styles.thingBigArt : styles.thingArt} />;
  };

  const blur = (id: string, px: number) => (
    <filter id={id} x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation={px} />
    </filter>
  );

  return (
    <div ref={root} className={styles.map} style={{ height: model?.totalHeight ?? '100dvh' }}>
      {model &&
        createPortal(
          <div className={styles.layer} style={looks.artLook}>
            <Gradients id={gradients} />
            <svg className={styles.road} style={looks.roadFade} aria-hidden focusable="false">
              <defs>
                {blur(`${gradients}-haze`, looks.hazeBlur)}
                {blur(`${gradients}-tube`, looks.tubeBlur)}
              </defs>
              <g className={styles.soft} filter={looks.hazeBlur > 0 ? `url(#${gradients}-haze)` : undefined}>
                {looks.layers.slice(0, looks.layers.length - TUBE.length).map((layer, i) => (
                  <path
                    key={layer.cls}
                    className={styles[layer.cls]}
                    ref={(el) => {
                      layerRefs.current[i] = el;
                    }}
                  />
                ))}
              </g>
              <g className={styles.soft} filter={looks.tubeBlur > 0 ? `url(#${gradients}-tube)` : undefined}>
                {TUBE.map((layer, i) => (
                  <path
                    key={layer.cls}
                    className={styles[layer.cls]}
                    ref={(el) => {
                      layerRefs.current[looks.layers.length - TUBE.length + i] = el;
                    }}
                  />
                ))}
              </g>
              <path ref={dotsRef} className={styles.dots} />
              <path ref={walkedRef} className={styles.walked} />
            </svg>

            {lit.map((s, i) => (
              <svg
                key={`${s.along}-${i}`}
                ref={place(`sparkle-${s.along}-${i}`, s.x, s.y)}
                className={styles.sparkle}
                viewBox="0 0 24 24"
                width={s.size}
                height={s.size}
                style={{ animationDelay: `${s.delay}s` }}
                aria-hidden
              >
                <path d={SPARKLE_D} />
              </svg>
            ))}

            {/* Far steps first, near ones over them. */}
            {[...nodes].reverse().map((n) => (
              <PathNode
                key={n.step}
                node={n}
                boxRef={place(`star-${n.step}`, n.x, n.y)}
                gradients={gradients}
                selected={n.step === selected && n.state !== 'current'}
                label={labelOf(n)}
                onSelect={onSelect}
              />
            ))}

            {/* Rewards and residents over the stars (taps pass through them to the stars). */}
            {nodes.map((n) => {
              const thing = thingOf(n);
              return (
                thing && (
                  <div
                    key={`thing-${n.step}`}
                    ref={place(`thing-${n.step}`, n.aside.x, n.aside.y)}
                    className={[styles.at, styles.thing, n.reward?.collected ? styles.collected : ''].join(' ')}
                    aria-hidden
                  >
                    <span className={styles.thingBox}>{thing}</span>
                  </div>
                )
              );
            })}

            {looks.mist && <div className={styles.mist} style={looks.mist} aria-hidden />}

            {current && (
              <div ref={place('avatar', model.avatarAnchor.x, model.avatarAnchor.y)} className={styles.at} aria-hidden>
                <span className={`${styles.avatar} loop-bob`}>
                  <span
                    className={styles.pointer}
                    style={{ rotate: `${Math.atan2(current.y - model.avatarAnchor.y, current.x - model.avatarAnchor.x)}rad` }}
                  />
                  <ChildAvatar size={46} className={styles.avatarImg} />
                </span>
              </div>
            )}
          </div>,
          document.body,
        )}

      {/* On <body>: `position: fixed` stays on the screen whatever the page around it does. */}
      {model &&
        away &&
        createPortal(
          <motion.button
            type="button"
            className={styles.backToMe}
            style={{ top: screenBottom - 56 - view.play.bottom, left: cornerOf(view) }}
            whileTap={{ scale: 0.9 }}
            onClick={() => scrollToMe('smooth')}
            aria-label={t('path.toMe', { n: model.avatarAnchor.step })}
          >
            <ChildAvatar size={40} />
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden focusable="false" className={away === 'down' ? styles.down : undefined}>
              <path d="M12 19V6M6 11l6-6 6 6" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </motion.button>,
          document.body,
        )}
    </div>
  );
}
