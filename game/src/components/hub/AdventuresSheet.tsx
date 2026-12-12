import { animate, motion, useMotionValue, useReducedMotion, type PanInfo } from 'framer-motion';
import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { useT } from '@/core/translator';
import { useSound } from '@/core/audio/useSound';
import styles from './AdventuresSheet.module.css';
import { HUB_SHEET } from '@/core/app/hub/sheetConfig';
import { HUB_EDGE_BORDER, HUB_EDGE_RUN } from '@/core/app/hub/edgeRunConfig';
import { useScreenMode } from '@/core/app/hub/screenMode';
import { frameDue } from '@/core/app/motion';
import { useFrameGap } from '@/core/app/useFrameGap';

interface Props {
  /** How many adventures the chosen planet has (for the screen reader). */
  count: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: ReactNode;
}

/**
 * The chosen planet's adventures under the orbit (`docs/architecture/hub-scene.md`). Folded, its body is
 * `HUB_SHEET.peekBody` of the screen tall, with a tab on its top edge — a bump with a golden double arrow, no words, the panel's golden
 * edge running over it (`GoldEdge`); the tab (or a swipe up on it) unfolds the
 * panel over the planets, and only then the adventures scroll. The mouse wheel and a finger over the adventures
 * pull it too: the panel follows them slowly, and only past `PULL_TO_FLIP` it unfolds or folds by itself. Moves by `transform` only.
 */
/** How far (px) the wheel or a finger must pull the panel before it unfolds or folds by itself. */
const PULL_TO_FLIP = 70;
/** How much the panel moves for each pixel of the wheel and of a finger: it lags, so the pull is felt. */
const WHEEL_RESIST = 0.35;
const TOUCH_RESIST = 0.6;
/** The thin strip over the panel's top edge that holds the tab. */
const GRIP = 12;

export function AdventuresSheet({ count, open, onOpenChange, children }: Props) {
  const t = useT();
  const { play } = useSound();
  const body = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);

  // The panel is never taller than its adventures: with few of them it unfolds only as far as they reach (or does
  // not unfold at all), so no empty band is left under the last row.
  const [size, setSize] = useState({ peek: 240, open: 520 });
  // The panel's settings for this screen (`HUB_SHEET`: phone upright, sideways, desktop).
  const mode = useScreenMode();
  const { peekBody, openMax } = HUB_SHEET[mode];
  useLayoutEffect(() => {
    const list = body.current;
    const inner = content.current;
    if (!list || !inner) return;
    const measure = () => {
      const screen = window.innerHeight;
      const need = inner.offsetHeight + parseFloat(getComputedStyle(list).paddingBottom || '0') + GRIP;
      const unfolded = Math.round(Math.min(screen * openMax, need));
      // Folded: the body as tall as `HUB_SHEET.peekBody` of the screen, the same on every planet.
      // Never lower than that, even with few adventures — so it does not jump between planets.
      const peek = Math.round(GRIP + peekBody * screen);
      setSize({ peek, open: Math.max(peek, unfolded) });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(inner);
    window.addEventListener('resize', measure);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [peekBody, openMax]);
  const canOpen = size.open > size.peek + 4;
  const canOpenRef = useRef(canOpen);
  canOpenRef.current = canOpen;
  useEffect(() => {
    if (open && !canOpen) onOpenChange(false);
  }, [open, canOpen, onOpenChange]);

  // Folded again: back to the first row.
  useEffect(() => {
    if (!open) body.current?.scrollTo({ top: 0 });
  }, [open]);

  // Where the panel stands: `y` is its shift down; 0 — unfolded, `size.open − size.peek` — folded. Between the
  // two it follows the wheel or the finger with some resistance, and only past `PULL_TO_FLIP` it goes the rest of
  // the way by itself; let go before that, and it springs back.
  const reduce = useReducedMotion();
  const y = useMotionValue(open ? 0 : size.open - size.peek);
  const restOf = (isOpen: boolean) => (isOpen ? 0 : size.open - size.peek);
  const pulling = useRef(false);
  // While the panel folds or unfolds, a new size (the filter showing up as it opens) only changes where it heads.
  const moving = useRef(false);
  const settle = (isOpen: boolean) => {
    moving.current = true;
    const run = animate(y, restOf(isOpen), reduce ? { duration: 0.15 } : { type: 'spring', stiffness: 260, damping: 30 });
    run.then(() => (moving.current = false));
    return run;
  };
  // Folding and unfolding move the panel smoothly. A new size alone (another planet, with more or fewer
  // adventures) puts it in place in the same frame as its new height — a spring there would show as a jump.
  const wasOpen = useRef(open);
  useLayoutEffect(() => {
    if (pulling.current) return;
    if (wasOpen.current !== open || moving.current) {
      wasOpen.current = open;
      settle(open);
    } else {
      y.stop();
      y.set(restOf(open));
    }
  }, [open, size.open, size.peek]); // eslint-disable-line react-hooks/exhaustive-deps

  const set = (next: boolean) => {
    if (next === open) {
      settle(open);
      return;
    }
    play('tap');
    onOpenChange(next);
  };

  // The wheel and a finger over the adventures. Folded: scrolling on pulls the panel up. Unfolded: the adventures
  // scroll, and scrolling back past their top pulls the panel down.
  const sheet = useRef<HTMLElement>(null);
  const tab = useRef<HTMLButtonElement>(null);
  const live = useRef({ open, canOpen, size, set });
  live.current = { open, canOpen, size, set };
  useEffect(() => {
    const el = sheet.current;
    const list = body.current;
    if (!el || !list) return;
    let pull = 0;
    let quietUntil = 0;
    let idle = 0;
    // A trackpad goes on sending wheel events for about a second after the fingers are lifted, each one smaller
    // than the last. Once they start to fade, the pull is over: the panel settles at once, and the fading tail
    // is swallowed until the wheel falls silent.
    let lastDelta = 0;
    let fading = 0;
    let coasting = false;
    let silence = 0;
    const restNow = () => (live.current.open ? 0 : live.current.size.open - live.current.size.peek);
    const show = () => y.set(restNow() + (live.current.open ? pull : -pull));
    const release = () => {
      pulling.current = false;
      pull = 0;
      animate(y, restNow(), { type: 'spring', stiffness: 420, damping: 34 });
    };
    const commit = () => {
      pulling.current = false;
      pull = 0;
      quietUntil = Date.now() + 600;
      live.current.set(!live.current.open);
    };
    const onWheel = (e: WheelEvent) => {
      const { open: isOpen, canOpen: may } = live.current;
      window.clearTimeout(silence);
      silence = window.setTimeout(() => {
        coasting = false;
        lastDelta = 0;
        fading = 0;
      }, 120);
      if (coasting || Date.now() < quietUntil) {
        if (!isOpen || list.scrollTop <= 0) e.preventDefault();
        return;
      }
      const size = Math.abs(e.deltaY);
      fading = lastDelta > 0 && size < lastDelta * 0.92 ? fading + 1 : 0;
      lastDelta = size;
      if (pulling.current && fading >= 2) {
        e.preventDefault();
        coasting = true;
        window.clearTimeout(idle);
        if (pull >= PULL_TO_FLIP * 0.6) commit();
        else release();
        return;
      }
      // Folded: down pulls up. Unfolded at the top of the list: up pulls down.
      const toward = isOpen ? -e.deltaY : e.deltaY;
      const eligible = isOpen ? list.scrollTop <= 0 && (pull > 0 || e.deltaY < 0) : may;
      if (!eligible) return;
      e.preventDefault();
      pull = Math.max(0, pull + toward * WHEEL_RESIST);
      pulling.current = pull > 0;
      show();
      window.clearTimeout(idle);
      if (pull >= PULL_TO_FLIP) commit();
      else idle = window.setTimeout(release, 90);
    };
    let startY = 0;
    let startTop = 0;
    const onTouchStart = (e: TouchEvent) => {
      startY = e.touches[0].clientY;
      startTop = list.scrollTop;
      pull = 0;
    };
    const onTouchMove = (e: TouchEvent) => {
      const { open: isOpen, canOpen: may } = live.current;
      const dy = e.touches[0].clientY - startY;
      const toward = isOpen ? dy : -dy;
      const eligible = isOpen ? startTop <= 0 && list.scrollTop <= 0 : may;
      if (!eligible || (toward <= 0 && pull === 0)) return;
      if (e.cancelable) e.preventDefault();
      pull = Math.max(0, toward * TOUCH_RESIST);
      pulling.current = pull > 0;
      show();
    };
    const onTouchEnd = () => {
      if (!pulling.current) return;
      if (pull >= PULL_TO_FLIP * 0.8) commit();
      else release();
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    el.addEventListener('touchstart', onTouchStart, { passive: true });
    el.addEventListener('touchmove', onTouchMove, { passive: false });
    el.addEventListener('touchend', onTouchEnd);
    el.addEventListener('touchcancel', onTouchEnd);
    return () => {
      window.clearTimeout(idle);
      window.clearTimeout(silence);
      el.removeEventListener('wheel', onWheel);
      el.removeEventListener('touchstart', onTouchStart);
      el.removeEventListener('touchmove', onTouchMove);
      el.removeEventListener('touchend', onTouchEnd);
      el.removeEventListener('touchcancel', onTouchEnd);
    };
  }, [y]);

  // The tab follows a drag the same way.
  const onPan = (_: PointerEvent, info: PanInfo) => {
    if (!open && !canOpen) return;
    const toward = open ? info.offset.y : -info.offset.y;
    pulling.current = true;
    y.set(restOf(open) + (open ? 1 : -1) * Math.max(0, toward) * TOUCH_RESIST);
  };
  const onPanEnd = (_: PointerEvent, info: PanInfo) => {
    const toward = open ? info.offset.y : -info.offset.y;
    const fling = open ? info.velocity.y > 400 : info.velocity.y < -400;
    pulling.current = false;
    if (toward * TOUCH_RESIST >= PULL_TO_FLIP * 0.6 || fling) set(!open);
    else settle(open);
  };

  return (
    <>
      {/* Room in the hub for the folded panel, which lies over the hub's bottom. */}
      <div style={{ flex: 'none', height: Math.max(0, size.peek - 30) }} aria-hidden />
      <div className={`${styles.shade} ${open ? styles.shadeOn : ''}`} aria-hidden />
      <motion.section
        ref={sheet}
        className={`${styles.sheet} ${open ? styles.open : ''}`}
        style={{ height: size.open, y, ['--edge-width' as string]: `${HUB_EDGE_BORDER.width}px` }}
        aria-label={t('hub.sheet.open')}
      >
        {/* The bump is part of the panel's shape: it stays even when every adventure already fits. */}
        <GoldEdge bump arrow={tab} />
        <motion.div className={styles.grip} onPan={onPan} onPanEnd={onPanEnd}>
          {/* The arrow stays even when every adventure fits: the bump is never empty; a tap then does nothing. */}
          <button
            type="button"
            ref={tab}
            className={styles.tab}
            onClick={() => canOpen && set(!open)}
            aria-expanded={open}
            aria-label={open ? t('hub.sheet.closeLabel') : t('hub.sheet.openLabel', { count })}
          >
            <span className={styles.arrowGlow} aria-hidden />
            <svg className={styles.chevron} viewBox="0 0 24 20" aria-hidden>
              <path d="M4 9l8-6 8 6M4 17l8-6 8 6" />
              <path className={styles.chevronHot} d="M4 9l8-6 8 6M4 17l8-6 8 6" />
            </svg>
          </button>
        </motion.div>
        <div ref={body} className={styles.body} data-adventures-list>
          <div ref={content} className={styles.content}>
            {children}
          </div>
        </div>
      </motion.section>
    </>
  );
}

/** The tab's bump over the panel's top edge (px): its height; half its flat top grows with the panel's width. */
const BUMP_H = 34;
const bumpTopOf = (width: number) => Math.min(110, Math.max(44, width * 0.09));
/** How far (px) the bump's slope reaches out past its flat top. */
const BUMP_SLOPE = 62;
/** The panel's top corners, as in the CSS. */
const CORNER = 28;
/** Room for the runner's glow above the bump. */
const PAD = 6;
/** The runner's warm gold and the pale gold of its very centre (`--sheet-gold`, `--sheet-gold-hot` of `.sheet`; as CSS: an SVG attribute does not take `var()`). */
const SUN = 'var(--sheet-gold)';
const HOT = 'var(--sheet-gold-hot)';
/** How the runner's light falls off from its centre (0) to its end (1): a bell, like a candle's light in the dark. */
const FALLOFF = Array.from({ length: 13 }, (_, i) => {
  const t = i / 12;
  return { offset: t, opacity: Math.exp(-4.5 * t * t) * (1 - t) };
});

/**
 * The panel's top edge: the same line as its sides (`HUB_EDGE_BORDER`), rising over the tab in a smooth bump; a
 * golden runner moves along it from the middle to both corners and back (`HUB_EDGE_RUN`). The runner is the line
 * stroked again with a gradient that is brightest at its centre and fades evenly into the line on both sides; a
 * soft copy of it under it makes the middle glow. The gradients move (a `translate` per frame), the paths stay.
 * Drawn from the panel's width.
 */
function GoldEdge({ bump, arrow }: { bump: boolean; arrow: RefObject<HTMLButtonElement | null> }) {
  const ref = useRef<SVGSVGElement>(null);
  const [width, setWidth] = useState(0);
  const uid = useId().replace(/:/g, '');
  useLayoutEffect(() => {
    const el = ref.current?.parentElement;
    if (!el) return;
    const measure = () => setWidth(el.clientWidth);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const border = HUB_EDGE_BORDER.width;
  const run = HUB_EDGE_RUN;
  const w = width;
  const c = w / 2;
  // The line's centre sits half a border inside the panel, so it lines up with the CSS side borders.
  const edgeIn = border / 2;
  const base = PAD + BUMP_H + edgeIn;
  const top = bump ? PAD + edgeIn : base;
  const bumpTop = bumpTopOf(w);
  const bumpBase = bumpTop + BUMP_SLOPE;
  // From the middle out to one corner; the other half is its mirror.
  const half = (dir: 1 | -1) => {
    const x = (dx: number) => c + dir * dx;
    const side = dir < 0 ? edgeIn : w - edgeIn;
    return [
      `M${c} ${top}`,
      `L${x(bumpTop)} ${top}`,
      `C${x(bumpTop + 30)} ${top} ${x(bumpBase - 30)} ${base} ${x(bumpBase)} ${base}`,
      `L${side - dir * CORNER} ${base}`,
      `Q${side} ${base} ${side} ${base + CORNER}`,
    ].join(' ');
  };
  const halves = [half(-1), half(1)];
  const fill = `M${c - bumpBase} ${base + border} L${c - bumpBase} ${base} C${c - bumpBase + 30} ${base} ${c - bumpTop - 30} ${top} ${c - bumpTop} ${top} L${c + bumpTop} ${top} C${c + bumpTop + 30} ${top} ${c + bumpBase - 30} ${base} ${c + bumpBase} ${base} L${c + bumpBase} ${base + border} Z`;

  // The runner's half-length (px) and how far its centre travels from the middle.
  const reachX = Math.max(0, c - CORNER);
  const spread = Math.max(8, c * run.length);
  const travel = reachX * run.reach;
  const leftGrad = useRef<SVGLinearGradientElement>(null);
  const rightGrad = useRef<SVGLinearGradientElement>(null);
  const leftGlow = useRef<SVGLinearGradientElement>(null);
  const rightGlow = useRef<SVGLinearGradientElement>(null);
  const still = useReducedMotion();
  const flare = useRef<SVGEllipseElement>(null);
  // Runs only while someone may be watching it, and less often once the screen has not been touched a while.
  const gap = useFrameGap(ref);
  const gapNow = useRef(gap);
  gapNow.current = gap;
  const asleep = gap === null;
  useEffect(() => {
    const place = (p: number) => {
      // How close the lights are to the middle: 1 when they meet there, fading as they part.
      const near = Math.exp(-((p / spread) ** 2) * 3);
      flare.current?.setAttribute('opacity', String(run.flash * near));
      arrow.current?.style.setProperty('--near', (run.arrowGlow * near).toFixed(3));
      arrow.current?.style.setProperty('--glow-r', `${run.arrowGlowRadius}px`);
      const l = `translate(${-p} 0)`;
      const r = `translate(${p} 0)`;
      leftGrad.current?.setAttribute('gradientTransform', l);
      leftGlow.current?.setAttribute('gradientTransform', l);
      rightGrad.current?.setAttribute('gradientTransform', r);
      rightGlow.current?.setAttribute('gradientTransform', r);
    };
    const lite = document.documentElement.dataset.perf === 'lite';
    if (still || lite || travel <= 0) {
      place(0);
      return;
    }
    if (asleep) return;
    let frame = 0;
    let last = 0;
    const start = performance.now();
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      if (!frameDue(now, last, gapNow.current ?? 0)) return;
      last = now;
      // Out and back in 2 × seconds: slowing to a stop at the far end, but meeting in the middle at full
      // speed and bouncing off each other there.
      const cycle = ((now - start) / 1000 / (2 * run.seconds)) % 1;
      place(travel * Math.sin(Math.PI * cycle));
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [still, asleep, travel, spread, arrow, run.seconds, run.flash, run.arrowGlow, run.arrowGlowRadius]);

  // A gradient centred on the middle of the panel, reaching `spread` to each side; moved by its transform.
  const gradient = (id: string, ref: typeof leftGrad, hot: boolean) => (
    <linearGradient ref={ref} id={id} gradientUnits="userSpaceOnUse" x1={c - spread} y1="0" x2={c + spread} y2="0">
      {[...FALLOFF].reverse().map(({ offset, opacity }) => (
        <stop key={`a${offset}`} offset={(1 - offset) / 2} style={{ stopColor: SUN, stopOpacity: opacity }} />
      ))}
      <stop offset={0.5} style={{ stopColor: hot ? HOT : SUN, stopOpacity: 1 }} />
      {FALLOFF.slice(1).map(({ offset, opacity }) => (
        <stop key={`b${offset}`} offset={(1 + offset) / 2} style={{ stopColor: SUN, stopOpacity: opacity }} />
      ))}
    </linearGradient>
  );
  const ids = { l: `run-l-${uid}`, r: `run-r-${uid}`, gl: `glow-l-${uid}`, gr: `glow-r-${uid}`, blur: `glow-blur-${uid}` };

  return (
    <svg ref={ref} className={styles.edge} style={{ top: -base + edgeIn, height: base + CORNER + PAD }} width={w} aria-hidden>
      {w > 0 && (
        <>
          {bump && <path className={styles.edgeFill} d={fill} />}
          {halves.map((d, i) => (
            <path key={`line${i}`} className={styles.edgeLine} d={d} style={{ strokeWidth: border }} />
          ))}
          <defs>
            {gradient(ids.l, leftGrad, true)}
            {gradient(ids.r, rightGrad, true)}
            {gradient(ids.gl, leftGlow, false)}
            {gradient(ids.gr, rightGlow, false)}
            <radialGradient id={`flare-${uid}`}>
              {FALLOFF.map(({ offset, opacity }) => (
                <stop key={offset} offset={offset} style={{ stopColor: offset === 0 ? HOT : SUN, stopOpacity: opacity }} />
              ))}
            </radialGradient>
            {run.glow > 0 && (
              <filter id={ids.blur} x="-10%" y="-300%" width="120%" height="700%">
                <feGaussianBlur stdDeviation={run.glow / 2} />
              </filter>
            )}
          </defs>
          <g opacity={run.brightness}>
            {run.glow > 0 && (
              <g filter={`url(#${ids.blur})`} opacity={0.8}>
                <path className={styles.edgeRun} d={halves[0]} stroke={`url(#${ids.gl})`} strokeWidth={run.width + run.glow} />
                <path className={styles.edgeRun} d={halves[1]} stroke={`url(#${ids.gr})`} strokeWidth={run.width + run.glow} />
              </g>
            )}
            <path className={styles.edgeRun} d={halves[0]} stroke={`url(#${ids.l})`} strokeWidth={run.width} />
            <path className={styles.edgeRun} d={halves[1]} stroke={`url(#${ids.r})`} strokeWidth={run.width} />
            {/* The flash where the two lights meet and bounce apart. */}
            <ellipse ref={flare} cx={c} cy={top} rx={Math.min(spread, bumpTop * 1.4)} ry={14} fill={`url(#flare-${uid})`} opacity={0} />
          </g>
        </>
      )}
    </svg>
  );
}
