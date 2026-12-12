import { animate, motion, useMotionValue, useReducedMotion, useTransform, type MotionValue, type PanInfo } from 'framer-motion';
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { DEFAULT_ORBIT_CONFIG, type OrbitConfig } from './config.ts';
import { angleFor, frontIndex, orbitGeometry, orbitPath, planetAt, snapAngle, swipeAngle, type OrbitGeometry } from './layout.ts';
import styles from './OrbitScene.module.css';

/** One thing on the orbit. */
export interface OrbitItem {
  id: string;
  /** What a screen reader says for it. */
  label: string;
  /** Its own size against the others (1 — the same). */
  scale?: number;
}

/** What `renderItem` knows about the thing it draws. */
export interface OrbitItemState {
  index: number;
  /** In front. */
  selected: boolean;
  /** Motion is off (the device asks for less, or the app says so): draw it standing still. */
  still: boolean;
}

export interface OrbitSceneProps<T extends OrbitItem> {
  items: T[];
  selectedId: string;
  /** A thing was brought to the front by a swipe, a tap or the arrow keys. */
  onSelect: (id: string) => void;
  /** Draws one thing; it fills a square box as big as the front thing. */
  renderItem: (item: T, state: OrbitItemState) => ReactNode;
  /** The orbit's shape and camera; a field left out takes the default (`DEFAULT_ORBIT_CONFIG`). */
  config?: Partial<OrbitConfig>;
  /** Less motion than the device asks for (a weak phone). */
  reduceMotion?: boolean;
  className?: string;
}

/** The stack level of the front half of the orbit's line: above the back things, under the front ones. */
const FRONT_LINE_Z = 505;
/** How far a flick carries the orbit on (seconds of its speed) before it settles on a thing. */
const FLICK_CARRY = 0.22;

/**
 * Things on one dashed orbit seen from the side, in perspective (`layout.ts`), filling the box it is put in. A swipe
 * turns the orbit (it carries on a little, then settles with a thing in front), a tap on a far thing turns it to
 * the front the short way, ←/→ step it. One motion value — the orbit's angle — moves everything; only `transform`
 * and `opacity` change, so weak phones keep up. The line's colour is `--orbit-line`.
 */
export function OrbitScene<T extends OrbitItem>({ items, selectedId, onSelect, renderItem, config, reduceMotion, className }: OrbitSceneProps<T>) {
  const n = items.length;
  const wrap = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 360, height: 420 });
  useLayoutEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const measure = () => setSize({ width: el.clientWidth, height: el.clientHeight });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const full: OrbitConfig = { ...DEFAULT_ORBIT_CONFIG, ...config };
  const configKey = JSON.stringify(full);
  const geo = useMemo(
    () => orbitGeometry(n, size.width, Math.max(200, size.height), full),
    [n, size.width, size.height, configKey], // eslint-disable-line react-hooks/exhaustive-deps
  );

  const selectedIndex = Math.max(0, items.findIndex((p) => p.id === selectedId));
  const angle = useMotionValue(angleFor(selectedIndex, n));
  const reduce = !!useReducedMotion() || !!reduceMotion;
  // A swipe is not a tap: the tap that ends a swipe must not also pick the thing under the finger.
  const moved = useRef(false);
  // The thing the orbit is on its way to — so the echo of our own `onSelect` does not turn it again.
  const heading = useRef(selectedIndex);

  const settle = (target: number, velocity = 0) => {
    heading.current = frontIndex(target, n);
    if (reduce) animate(angle, target, { duration: 0.18, ease: 'easeOut' });
    else animate(angle, target, { type: 'spring', stiffness: 140, damping: 22, velocity });
  };

  const choose = (index: number, target: number, velocity = 0) => {
    settle(target, velocity);
    const item = items[index];
    if (item && item.id !== selectedId) onSelect(item.id);
  };

  // Chosen elsewhere (a remembered one, one put away): turn to it.
  useEffect(() => {
    if (heading.current === selectedIndex) return;
    settle(angleFor(selectedIndex, n, angle.get()));
  }, [selectedIndex, n]); // eslint-disable-line react-hooks/exhaustive-deps

  const onPanStart = () => {
    moved.current = true;
    angle.stop();
  };
  const onPan = (_: PointerEvent, info: PanInfo) => {
    angle.set(angle.get() + swipeAngle(geo, info.delta.x));
  };
  const onPanEnd = (_: PointerEvent, info: PanInfo) => {
    const speed = reduce ? 0 : swipeAngle(geo, info.velocity.x);
    const target = snapAngle(angle.get() + speed * FLICK_CARRY, n);
    choose(frontIndex(target, n), target, speed);
    // The click that follows the pointer going up is still the swipe's.
    window.setTimeout(() => (moved.current = false), 0);
  };

  const tap = (index: number) => {
    if (moved.current) return;
    choose(index, angleFor(index, n, angle.get()));
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    const next = (selectedIndex + (e.key === 'ArrowRight' ? 1 : n - 1)) % n;
    choose(next, angleFor(next, n, angle.get()));
  };

  return (
    <div ref={wrap} className={`${styles.wrap} ${className ?? ''}`}>
      <motion.div
        className={styles.scene}
        style={{ height: geo.height }}
        onPanStart={onPanStart}
        onPan={onPan}
        onPanEnd={onPanEnd}
        onPointerDown={() => (moved.current = false)}
        onKeyDown={onKeyDown}
        role="listbox"
        aria-orientation="horizontal"
        tabIndex={0}
      >
        {/* The orbit in two halves: the back one under every thing, the front one over the back things. */}
        <svg className={styles.line} width={geo.width} height={geo.height} style={{ zIndex: 1, opacity: geo.lineOpacity }} aria-hidden>
          <path d={orbitPath(geo, 'back')} />
        </svg>
        <svg className={styles.line} width={geo.width} height={geo.height} style={{ zIndex: FRONT_LINE_Z, opacity: geo.lineOpacity }} aria-hidden>
          <path d={orbitPath(geo, 'front')} />
        </svg>

        {items.map((item, i) => (
          <OrbitThing
            // A new size of the scene starts the things afresh with the new geometry.
            key={`${item.id}:${Math.round(geo.width)}:${Math.round(geo.height)}`}
            label={item.label}
            ownScale={item.scale ?? 1}
            index={i}
            geo={geo}
            angle={angle}
            selected={i === selectedIndex}
            onTap={() => tap(i)}
          >
            {renderItem(item, { index: i, selected: i === selectedIndex, still: reduce })}
          </OrbitThing>
        ))}
      </motion.div>
    </div>
  );
}

interface OrbitThingProps {
  label: string;
  ownScale: number;
  index: number;
  geo: OrbitGeometry;
  angle: MotionValue<number>;
  selected: boolean;
  onTap: () => void;
  children: ReactNode;
}

/** One thing on the orbit: a button that takes its place, size, brightness and stacking from the orbit's angle. */
function OrbitThing({ label, ownScale, index, geo, angle, selected, onTap, children }: OrbitThingProps) {
  const size = geo.frontSize;
  const place = useTransform(angle, (a) => planetAt(geo, index, a));
  const x = useTransform(place, (p) => p.x - size / 2);
  const y = useTransform(place, (p) => p.y - size / 2);
  const scale = useTransform(place, (p) => p.scale * ownScale);
  const zIndex = useTransform(place, (p) => p.z);
  // Far is dimmer (`backOpacity`): the sky shows through — opacity only, a filter is redrawn on every frame.
  const opacity = useTransform(place, (p) => p.opacity);

  return (
    <motion.button
      type="button"
      className={styles.thing}
      style={{ width: size, height: size, x, y, scale, zIndex, opacity }}
      onClick={onTap}
      role="option"
      aria-selected={selected}
      aria-label={label}
    >
      {children}
    </motion.button>
  );
}
