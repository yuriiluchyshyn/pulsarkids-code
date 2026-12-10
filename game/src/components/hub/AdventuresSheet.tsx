import { animate, motion, useMotionValue, useReducedMotion, type PanInfo } from 'framer-motion';
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { useT } from '@/core/translator';
import { useSound } from '@/core/audio/useSound';
import styles from './AdventuresSheet.module.css';
import { HUB_SHEET } from '@/core/app/hub/sheetConfig';
import { useScreenMode } from '@/core/app/hub/screenMode';

interface Props {
  /** How many adventures the chosen planet has (for the screen reader). */
  count: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: ReactNode;
}

/**
 * The chosen planet's adventures under the orbit (`docs/architecture/hub-scene.md`). Folded, its body is
 * `HUB_SHEET.peekBody` of the screen tall, with a tab on its top edge — a golden arrow over a golden bar, no words; the tab (or a swipe up on it) unfolds the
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
        style={{ height: size.open, y }}
        aria-label={t('hub.sheet.open')}
      >
        <motion.div className={styles.grip} onPan={onPan} onPanEnd={onPanEnd}>
          {canOpen && (
            <button
              type="button"
              className={styles.tab}
              onClick={() => set(!open)}
              aria-expanded={open}
              aria-label={open ? t('hub.sheet.closeLabel') : t('hub.sheet.openLabel', { count })}
            >
              <svg className={styles.chevron} viewBox="0 0 24 14" aria-hidden>
                <path d="M4 11l8-7 8 7" />
              </svg>
              <span className={styles.bar} aria-hidden />
            </button>
          )}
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
