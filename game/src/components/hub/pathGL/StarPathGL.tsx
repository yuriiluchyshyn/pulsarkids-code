import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';
import { useT } from '@/core/translator';
import { layoutPath, sparklesOf, visibleSteps, type PathNodeLayout } from '@/core/child/progress/pathLayout';
import { GROWN_FROM_STEP } from '@/core/child/world/world';
import type { PathViewConfig } from '@/core/app/hub/pathConfig';
import { usePathView } from '@/core/app/hub/usePathView';
import { ResidentArt } from '@/components/world/art/ResidentArt';
import { ChildAvatar } from '@/components/avatar/ChildAvatar';
import { GL_PIXEL_RATIO, perf, pixelRatio } from '@/core/app/platform';
import { frameDue } from '@/core/app/motion';
import { useFrameGap } from '@/core/app/useFrameGap';
import { useScreenBottom } from '../useScreenBottom';
import { bottomOf, cornerOf, type StarPathMapProps } from '../pathShared';
import { pathAtlas, type PathAtlas } from './atlas';
import { buildSprites } from './sprites';
import { PathScene } from './scene';
import styles from '../StarPathMap.module.css';

/** What of the screen's settings the HTML over the canvas needs: sizes for the CSS, the haze over the far part. */
function looksOf(view: PathViewConfig) {
  const { art, distance } = view;
  const farLine = `${((1 - distance.from) * 100).toFixed(1)}%`;
  return {
    artLook: {
      '--star-k': art.starSize,
      '--thing-k': art.rewardSize,
      '--art-pulse': 1 + art.pulse,
      '--art-beat': `${art.pulseSeconds}s`,
    } as CSSProperties,
    mist:
      distance.mist > 0 && distance.from < 1
        ? { height: farLine, background: `linear-gradient(to bottom, rgb(205 190 255 / ${distance.mist}) 0%, transparent 100%)` }
        : null,
  };
}

/** Canvases whose WebGL was given back on purpose: never drawn on again. */
const SPENT = new WeakSet<HTMLCanvasElement>();

const brandLight = () => getComputedStyle(document.documentElement).getPropertyValue('--pulsar-brand-light').trim() || '#a79bff';

/**
 * The star path drawn by the GPU (`scene.ts`; `docs/architecture/star-path.md`). The page keeps an empty box as tall
 * as the path, so it scrolls as usual; the path is drawn on a canvas fixed to the screen. On a scroll frame only a
 * few numbers go to the GPU. Over the canvas stay a few HTML things: an invisible button on every star on screen
 * (taps and the screen reader), the residents in their capsules, the haze over the far part and the child's avatar.
 *
 * `onBack` — WebGL was taken away and is back: the parent draws the path anew on a new canvas.
 */
export function StarPathGL({ input, residentAt, selected, onSelect, labelOf, onBack }: StarPathMapProps & { onBack: () => void }) {
  const t = useT();
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  /** The layer's height: the screen with the browser's bars hidden — the same while they come and go on a scroll. */
  const screenH = useRef(0);
  const scene = useRef<PathScene | null>(null);
  const [width, setWidth] = useState(0);
  const screenBottom = useScreenBottom();
  const view = usePathView();
  const looks = useMemo(() => looksOf(view), [view]);
  const [atlas, setAtlas] = useState<PathAtlas | null>(null);
  const [ready, setReady] = useState(false);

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
  const current = model?.nodes[model.avatarAnchor.step - 1];

  useEffect(() => {
    let live = true;
    pathAtlas()
      .then((a) => live && setAtlas(a))
      .catch((e) => console.error('[path] the pictures of the path were not made', e));
    return () => {
      live = false;
    };
  }, []);

  // The GPU side: made once, let go with the page. WebGL back after being lost is told to the parent.
  const backRef = useRef(onBack);
  backRef.current = onBack;
  // A canvas whose scene was let go has lost its WebGL for good (`dispose` → `forceContextLoss`): a new scene
  // (React's dev double run, or the same page again) gets a fresh canvas instead.
  const [canvasKey, setCanvasKey] = useState(0);
  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    if (SPENT.has(el)) {
      setCanvasKey((k) => k + 1);
      return;
    }
    let made: PathScene;
    try {
      made = new PathScene(el);
    } catch (e) {
      // No WebGL 2 (below the browsers we support): the play button of the page still starts the game.
      console.error('[path] WebGL did not start — the path is not drawn', e);
      return;
    }
    scene.current = made;
    setReady(true);
    const lost = (e: Event) => {
      // Asks the browser to give WebGL back (it does once the tab is in front again).
      e.preventDefault();
      console.warn('[path] WebGL was taken away — waiting for it to come back');
    };
    const back = () => backRef.current();
    el.addEventListener('webglcontextlost', lost);
    el.addEventListener('webglcontextrestored', back);
    return () => {
      el.removeEventListener('webglcontextlost', lost);
      el.removeEventListener('webglcontextrestored', back);
      scene.current = null;
      setReady(false);
      SPENT.add(el);
      made.dispose();
    };
  }, [canvasKey]);

  // What the GPU keeps: the road, the looks, the pictures — sent again only when they change.
  useEffect(() => {
    const s = scene.current;
    if (!s || !model) return;
    s.setLooks(view, brandLight());
    s.setRoad(model);
  }, [ready, model, view]);
  useEffect(() => {
    if (ready && atlas) scene.current?.setAtlas(atlas.canvas);
  }, [ready, atlas]);
  useEffect(() => {
    const s = scene.current;
    if (!s || !model || !atlas) return;
    s.setSprites(buildSprites(model, sparkles, atlas, { starSize: view.art.starSize, rewardSize: view.art.rewardSize, selected }));
    s.setWalked(current ? current.along : -1);
  }, [ready, model, sparkles, atlas, view, selected, current]);

  // The HTML over the canvas that follows the path, by key: its point on the flat path.
  const placed = useRef(new Map<string, { el: HTMLElement; x: number; y: number }>());
  const place = useCallback(
    (key: string, x: number, y: number) => (el: HTMLElement | null) => {
      if (el) placed.current.set(key, { el, x, y });
      else placed.current.delete(key);
    },
    [],
  );

  // Animation: the pictures breathe, sparkles twinkle, the road breathes — not on a weak device, not for reduced motion.
  const animate = useMemo(() => !perf.lite && !window.matchMedia('(prefers-reduced-motion: reduce)').matches, []);

  /** One frame: the HTML over the canvas placed, the window of steps and the «back to me» button, and the GPU draws. */
  const paint = useCallback(
    (now: number) => {
      const box = root.current;
      const s = scene.current;
      if (!model || !box) return;
      const rect = box.getBoundingClientRect();
      const vw = window.innerWidth;
      const vh = screenH.current || window.innerHeight;
      const { from: farFrom, scale: farScale, fade: farFade } = view.distance;
      const cx = model.width / 2;
      const y0 = vh * (1 - farFrom);
      const depth = farScale < 1 ? y0 / (1 - farScale) : Infinity;
      const at = (x: number, y: number) => {
        const ly = rect.top + y;
        if (farFrom >= 1 || farScale >= 1 || ly >= y0) return { x: rect.left + x, y: ly, s: 1 };
        const d = y0 - ly;
        const k = 1 / (1 + d / depth);
        return { x: rect.left + cx + (x - cx) * k, y: y0 - d * k, s: k };
      };
      const nearness = (k: number) => (farScale >= 1 ? 1 : Math.min(1, Math.max(0, (k - farScale) / (1 - farScale))));
      for (const { el, x, y } of placed.current.values()) {
        const p = at(x, y);
        el.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px) scale(${p.s.toFixed(3)})`;
        el.style.setProperty('--near', (farFade + (1 - farFade) * nearness(p.s)).toFixed(3));
      }

      if (s) {
        s.setSize(vw, vh, pixelRatio(GL_PIXEL_RATIO));
        s.render({ left: rect.left, top: rect.top, width: vw, height: vh }, animate ? now : 0);
      }

      const next = visibleSteps(model, rect.top, vh, farFrom, farScale);
      setRange((r) => (r.fromStep === next.fromStep && r.toStep === next.toStep ? r : next));
      const me = rect.top + model.avatarAnchor.y;
      setAway(me < vh * (1 - farFrom) - 40 ? 'up' : me > vh + 10 ? 'down' : null);
    },
    [model, view, animate],
  );

  // After every render (a new window of steps, new pictures) — before the frame is shown.
  useLayoutEffect(() => paint(performance.now()));

  // A frame on every scroll and resize; while things move, ~30 frames a second besides — 15 once the
  // child has not touched the screen for a while, none under a window or long untouched (`motion.ts`).
  const gap = useFrameGap(layer);
  const running = animate && gap !== null;
  const gapNow = useRef(gap);
  gapNow.current = gap;
  const kick = useRef(() => {});
  useEffect(() => {
    let frame = 0;
    let last = 0;
    let dirty = true;
    const tick = (now: number) => {
      frame = 0;
      if (dirty || frameDue(now, last, Math.max(32, gapNow.current ?? 0))) {
        dirty = false;
        last = now;
        paint(now);
      }
      if (running) frame = requestAnimationFrame(tick);
    };
    const wake = () => {
      dirty = true;
      if (!frame) frame = requestAnimationFrame(tick);
    };
    // The height is read only when the layer itself changes (a turn of the phone), never on a scroll frame.
    const measure = () => {
      screenH.current = layer.current?.clientHeight ?? 0;
      wake();
    };
    const seen = new ResizeObserver(measure);
    if (layer.current) seen.observe(layer.current);
    kick.current = wake;
    measure();
    window.addEventListener('scroll', wake, { passive: true });
    window.addEventListener('resize', wake);
    return () => {
      seen.disconnect();
      window.removeEventListener('scroll', wake);
      window.removeEventListener('resize', wake);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [paint, running]);

  const press = (step: number) => {
    scene.current?.setPressed(step);
    kick.current();
  };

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

  return (
    <div ref={root} className={styles.map} style={{ height: model?.totalHeight ?? '100dvh' }}>
      {createPortal(
        <div ref={layer} className={styles.layer} style={looks.artLook}>
          <canvas key={canvasKey} ref={canvas} className={styles.canvas} aria-hidden />

          {/* Residents in their capsules: drawn in HTML (`ResidentArt`), over the canvas. */}
          {residentAt &&
            nodes.map((n) => {
              if (n.reward?.kind !== 'resident') return null;
              const resident = residentAt(n.step);
              if (!resident) return null;
              return (
                <div
                  key={`thing-${n.step}`}
                  ref={place(`thing-${n.step}`, n.aside.x, n.aside.y)}
                  className={[styles.at, styles.thing, n.reward.collected ? styles.collected : ''].join(' ')}
                  aria-hidden
                >
                  <span className={styles.thingBox}>
                    <span className={styles.capsule} style={{ '--beat': n.step } as CSSProperties}>
                      <ResidentArt resident={resident} big={n.step >= GROWN_FROM_STEP} />
                    </span>
                  </span>
                </div>
              );
            })}

          {looks.mist && <div className={styles.mist} style={looks.mist} aria-hidden />}

          {model && current && (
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

          {/* An invisible button on every star on screen: taps and the screen reader (the star itself is on the canvas). */}
          {nodes.map((n) => (
            <StarHit key={n.step} node={n} boxRef={place(`star-${n.step}`, n.x, n.y)} label={labelOf(n)} onSelect={onSelect} onPress={press} />
          ))}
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
            style={{ top: bottomOf(view, screenBottom, 56), left: cornerOf(view) }}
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

/** The tap target of a star, as big as the star; while pressed the star on the canvas shrinks a little. */
function StarHit({
  node,
  boxRef,
  label,
  onSelect,
  onPress,
}: {
  node: PathNodeLayout;
  boxRef: (el: HTMLElement | null) => void;
  label: string;
  onSelect: (step: number) => void;
  onPress: (step: number) => void;
}) {
  const open = node.state !== 'future';
  const release = () => onPress(-1);
  return (
    <div className={styles.at} ref={boxRef}>
      <button
        type="button"
        className={[styles.hit, node.state === 'done' ? '' : styles[node.state], node.isCheckpoint ? styles.special : ''].filter(Boolean).join(' ')}
        disabled={!open}
        data-checkpoint={node.isCheckpoint ? 'true' : undefined}
        data-step={node.step}
        onPointerDown={open ? () => onPress(node.step) : undefined}
        onPointerUp={release}
        onPointerCancel={release}
        onPointerLeave={release}
        onClick={() => onSelect(node.step)}
        aria-label={label}
        aria-current={node.state === 'current' ? 'step' : undefined}
      />
    </div>
  );
}
