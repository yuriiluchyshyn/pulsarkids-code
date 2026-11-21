import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { loadGlobeArt, type GlobeArt } from '@/core/game/templates/globeArt';
import { EARTH_KM, clipRing, project, viewOn, waterAt, type GlobeView, type GlobeWater, type LonLat } from '@/core/game/templates/globeMath';
import styles from './EarthGlobe.module.css';

const MIN_ZOOM = 1;
/** Close enough for a lake of one country (Svitiaz, Morskie Oko) to be seen. */
const MAX_ZOOM = 12;
/** Pixels a finger may move and still tap. */
const TAP_SLOP = 8;
/** Pixels from a river or a lake's dot that still count as touching it. */
const TAP_REACH = 16;
/** The smallest a lake's dot is drawn, in pixels. */
const DOT_MIN = 4;
/** How long a flight to a place takes. */
const FLIGHT_MS = 700;
/** From this zoom on, a finger may also move the view up and down; below it the globe only spins about its own axis
 * (the owner, 2026-11-21: a globe tumbling every way got lost). */
const PAN_ZOOM = 1.5;

/** The relief (the owner, 2026-11-20: the map shows relief, not climate zones): lowlands, plateaus, mountains; the cold
 * lands (Antarctica, Greenland) white with ice (the owner, 2026-11-21). */
const LOWLAND = '#7fbf69';
const PLATEAU = '#d2bd85';
const MOUNTAIN = '#a5774b';
const MOUNTAIN_EDGE = 'rgba(92, 58, 28, 0.55)';
const LAKE = '#38bdf8';
/** Ice caps: white, with no outline — Antarctica's ring runs to the pole along 180°, and an outline would draw that seam. */
const ICE = '#f8fafc';

/** What the globe outlines and names by itself: the borders of the oceans, the seas, the rivers bolder, the lakes — or nothing. */
export type GlobeLayer = 'oceans' | 'seas' | 'rivers' | 'lakes' | 'none';

/** A water drawn over with a line: the answer found (gold), a slip (red), a hint (`pulse`). */
export interface GlobeGlow {
  id: string;
  colour: string;
  width: number;
  /** Breathes in and out (the globe keeps drawing while one does). */
  pulse?: boolean;
}

/** A point of its own on the globe — a city, a ship, a volcano: a dot and, if given, a name. */
export interface GlobeMarker {
  at: LonLat;
  label?: string;
  colour?: string;
  /** In pixels. */
  radius?: number;
}

/** Where to look: the globe flies there whenever `key` changes. */
export interface GlobeFlight {
  key: string | number;
  focus: LonLat;
  /** At least this close; the globe never zooms out by itself. */
  zoom: number;
}

/** The pen of one frame, handed to `overlay` — so a page draws routes, areas or pictures of its own on the same Earth. */
export interface GlobePen {
  ctx: CanvasRenderingContext2D;
  /** Screen position of a point and whether it is on the near side. */
  at: (p: LonLat) => readonly [number, number, boolean];
  /** Lines along the surface (cut where they go behind the horizon). */
  lines: (lines: readonly LonLat[][], colour: string, width: number) => void;
  /** Areas (rings cut at the horizon). */
  fill: (rings: readonly LonLat[][], fill: string, stroke?: string, width?: number) => void;
  /** The radius of the disc in pixels (grows with zoom), the size of the canvas, the time of the frame. */
  radius: number;
  size: number;
  time: number;
}

export interface EarthGlobeProps {
  layer?: GlobeLayer;
  /** The names of the waters, by id (`globe.names` of a language). */
  names?: Record<string, string>;
  /** The waters named by themselves. */
  labels?: readonly string[];
  /** Waters lit up (filled light gold, named). */
  lit?: readonly string[];
  glows?: readonly GlobeGlow[];
  markers?: readonly GlobeMarker[];
  /** Where the globe opens. */
  start?: { focus: LonLat; zoom: number } | { view: GlobeView; zoom: number };
  /** A place to fly to (and zoom in on) — a hint, a story, a tap on a list. */
  flight?: GlobeFlight | null;
  /** A tap on the Earth: the water under the finger (`null` — land or nothing) and where it was. */
  onTap?: (water: string | null, at: { x: number; y: number }) => void;
  /** A tap on a sea counts as its ocean (a question about oceans). */
  oceansOnly?: boolean;
  /** The only waters a tap can mean (others are passed over); all when not given. */
  tappable?: readonly GlobeWater['kind'][];
  /** Draws on top of the Earth, under the names: whatever a page needs. */
  overlay?: (pen: GlobePen) => void;
  /** Keep drawing every frame (an overlay that moves). */
  animate?: boolean;
  label: string;
  className?: string;
}

/**
 * **The Earth as a globe — one module for every place that shows it** (the owner, 2026-11-21: «глобус має бути
 * глобальним модулем, бо ми його будемо багато де підключати і на ньому багато що малювати»). Real coastlines and
 * relief (`core/game/templates/globeArt`, loaded lazily), the waters with their borders and names by `layer`, one
 * finger turns it, two zoom in, a tap answers `onTap` with the water under the finger. What a user draws on it:
 * `lit` waters, `glows`, `markers`, and anything at all through `overlay` (a `GlobePen` per frame). `flight` turns
 * and zooms it to a place. Plain maths (`globeMath.ts`) — no 3D library. «Водойми» (`GlobeExplorerLayout`) is one
 * user of it; a new one never copies the drawing — it passes props.
 */
export function EarthGlobe({
  layer = 'none',
  names = {},
  labels = [],
  lit = [],
  glows = [],
  markers = [],
  start,
  flight,
  onTap,
  oceansOnly = false,
  tappable,
  overlay,
  animate = false,
  label,
  className,
}: EarthGlobeProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [art, setArt] = useState<GlobeArt | null>(null);
  const view = useRef<GlobeView>(!start ? { lon: 20, lat: 15 } : 'view' in start ? start.view : viewOn(start.focus));
  const zoom = useRef(start?.zoom ?? 1);
  const frame = useRef(0);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef<{ x: number; y: number; moved: boolean; pinch?: number } | null>(null);

  useEffect(() => {
    let alive = true;
    void loadGlobeArt().then((a) => alive && setArt(a));
    return () => {
      alive = false;
    };
  }, []);

  const draw = (time = performance.now()) => {
    const c = canvas.current;
    if (!c || !art) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    const dpr = window.devicePixelRatio || 1;
    const size = c.clientWidth;
    if (c.width !== Math.round(size * dpr)) {
      c.width = Math.round(size * dpr);
      c.height = Math.round(size * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size, size);
    const r = (size / 2 - 6) * zoom.current;
    const cx = size / 2;
    const cy = size / 2;
    const v = view.current;
    const at = (p: LonLat) => {
      const q = project(p, v);
      return [cx + q.x * r, cy - q.y * r, q.near] as const;
    };
    /** Adds the near-side part of each ring to the current path; false when none of them shows. */
    const shape = (rings: readonly LonLat[][]) => {
      let any = false;
      for (const ring of rings) {
        for (const pts of clipRing(ring, v) ?? []) {
          any = true;
          pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(cx + x * r, cy - y * r) : ctx.lineTo(cx + x * r, cy - y * r)));
          ctx.closePath();
        }
      }
      return any;
    };
    const fillShape = (rings: readonly LonLat[][], fill: string, stroke?: string, width = 1) => {
      ctx.beginPath();
      if (!shape(rings)) return;
      ctx.fillStyle = fill;
      ctx.fill('evenodd');
      if (stroke) {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = width;
        ctx.stroke();
      }
    };
    const strokeShape = (rings: readonly LonLat[][], colour: string, width: number) => {
      ctx.beginPath();
      if (!shape(rings)) return;
      ctx.strokeStyle = colour;
      ctx.lineWidth = width;
      ctx.stroke();
    };
    const dotRadius = (km: number) => Math.max(DOT_MIN, (km / EARTH_KM) * r);
    const strokeLines = (lines: readonly LonLat[][], colour: string, width: number) => {
      ctx.strokeStyle = colour;
      ctx.lineWidth = width;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      for (const line of lines) {
        ctx.beginPath();
        let open = false;
        for (const p of line) {
          const [x, y, near] = at(p);
          if (!near) {
            open = false;
            continue;
          }
          if (!open) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
          open = true;
        }
        ctx.stroke();
      }
    };

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.clip();
    // The deep ocean, lighter towards the light.
    const sea = ctx.createRadialGradient(cx - r * 0.35, cy - r * 0.35, r * 0.1, cx, cy, r);
    sea.addColorStop(0, '#38bdf8');
    sea.addColorStop(1, '#0369a1');
    ctx.fillStyle = sea;
    ctx.fillRect(0, 0, size, size);
    const shining = new Set(lit);
    const waters = Object.entries(art.waters);
    // The seas, a lighter turquoise; the lit ones brighter. On a question about oceans a sea is part of its ocean.
    for (const [id, w] of waters) {
      if (!w.rings || w.kind === 'ocean' || w.kind === 'lake') continue;
      if (layer === 'oceans' && !shining.has(id)) continue;
      fillShape(w.rings, shining.has(id) ? 'rgba(254, 240, 138, 0.55)' : 'rgba(125, 211, 252, 0.45)');
    }
    // The land and its relief.
    fillShape(art.land, LOWLAND);
    fillShape(art.ice, ICE);
    fillShape(art.relief.plateaus, PLATEAU);
    fillShape(art.relief.mountains, MOUNTAIN, MOUNTAIN_EDGE, 0.8);
    // The borders of what the question is about.
    if (layer === 'oceans') {
      for (const [, w] of waters) if (w.kind === 'ocean' && w.edges) strokeLines(w.edges, 'rgba(255, 255, 255, 0.85)', 1.6);
    } else if (layer === 'seas') {
      for (const [, w] of waters) if (w.rings && w.kind !== 'ocean' && w.kind !== 'lake') strokeShape(w.rings, 'rgba(255, 255, 255, 0.7)', 1);
    }
    // The lakes, and the small ones as dots.
    for (const [id, w] of waters) {
      if (w.kind !== 'lake') continue;
      const colour = shining.has(id) ? '#fde68a' : LAKE;
      const edge = layer === 'lakes' ? 'rgba(255, 255, 255, 0.9)' : 'rgba(3, 105, 161, 0.8)';
      if (w.rings) fillShape(w.rings, colour, edge, layer === 'lakes' ? 1.4 : 0.8);
      else if (w.dot && w.at) {
        const [x, y, near] = at(w.at);
        if (!near) continue;
        ctx.beginPath();
        ctx.arc(x, y, dotRadius(w.dot), 0, Math.PI * 2);
        ctx.fillStyle = colour;
        ctx.fill();
        ctx.strokeStyle = edge;
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }
    }
    // The rivers — bolder when the question is about rivers.
    for (const [id, w] of waters) {
      if (!w.lines) continue;
      strokeLines(w.lines, shining.has(id) ? '#facc15' : '#1d4ed8', shining.has(id) ? 3 : layer === 'rivers' ? 2.2 : 1.4);
    }
    // The glows: a found water, a slip, a hint.
    const glow = (id: string, colour: string, width: number) => {
      const w = art.waters[id];
      if (!w) return;
      if (w.edges) strokeLines(w.edges, colour, width);
      else if (w.rings) strokeShape(w.rings, colour, width);
      if (w.lines) strokeLines(w.lines, colour, width);
      if (w.dot && w.at) {
        const [x, y, near] = at(w.at);
        if (!near) return;
        ctx.beginPath();
        ctx.arc(x, y, dotRadius(w.dot) + width, 0, Math.PI * 2);
        ctx.strokeStyle = colour;
        ctx.lineWidth = width;
        ctx.stroke();
      }
    };
    for (const g of glows) {
      const colour = g.pulse ? g.colour.replace(/[\d.]+\)$/, `${(0.45 + 0.45 * Math.sin(time / 260)).toFixed(2)})`) : g.colour;
      glow(g.id, colour, g.width);
    }
    // What the page draws of its own.
    overlay?.({ ctx, at, lines: strokeLines, fill: fillShape, radius: r, size, time });
    // The light on a round Earth: brighter up left, darker towards the rim — the relief reads as a globe.
    const light = ctx.createRadialGradient(cx - r * 0.4, cy - r * 0.45, r * 0.05, cx, cy, r);
    light.addColorStop(0, 'rgba(255, 255, 255, 0.16)');
    light.addColorStop(0.6, 'rgba(255, 255, 255, 0)');
    light.addColorStop(1, 'rgba(2, 6, 23, 0.28)');
    ctx.fillStyle = light;
    ctx.fillRect(0, 0, size, size);
    ctx.restore();
    // The rim, and the names on top of everything — only of what is on the near side, never one over another.
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, Math.min(r, size / 2 - 2), 0, Math.PI * 2);
    ctx.stroke();
    const placed: { x0: number; y0: number; x1: number; y1: number }[] = [];
    ctx.font = '700 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const write = (name: string, x0: number, y: number) => {
      const half = ctx.measureText(name).width / 2 + 3;
      // Kept whole inside the disc and the canvas: slid in from the rim rather than cut by it.
      const edge = Math.min(r, size / 2) - 4;
      const reachX = Math.sqrt(Math.max(0, edge * edge - (y - cy) * (y - cy))) - half;
      if (reachX <= 0) return;
      const x = cx + Math.max(-reachX, Math.min(reachX, x0 - cx));
      if (x - half < 0 || x + half > size) return;
      const box = { x0: x - half, y0: y - 9, x1: x + half, y1: y + 9 };
      if (placed.some((b) => b.x0 < box.x1 && box.x0 < b.x1 && b.y0 < box.y1 && box.y0 < b.y1)) return;
      placed.push(box);
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.strokeText(name, x, y);
      ctx.fillStyle = '#fff';
      ctx.fillText(name, x, y);
    };
    // Markers: a dot each, their names first.
    for (const m of markers) {
      const [x, y, near] = at(m.at);
      if (!near) continue;
      ctx.beginPath();
      ctx.arc(x, y, m.radius ?? 5, 0, Math.PI * 2);
      ctx.fillStyle = m.colour ?? '#f97316';
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = '#fff';
      ctx.stroke();
      if (m.label) write(m.label, x, y - (m.radius ?? 5) - 9);
    }
    const order = [...glows.map((g) => g.id), ...lit, ...labels];
    for (const id of new Set(order)) {
      const w = art.waters[id];
      const name = names[id];
      if (!name || !w) continue;
      // An ocean's name at whichever of its places is nearest the middle of the view.
      const spots = (w.marks?.length ? w.marks : [w.at ?? w.lines?.[0]?.[Math.floor((w.lines[0].length - 1) / 2)]]).filter((q): q is LonLat => !!q);
      const best = spots.map((q) => ({ q, d: project(q, v) })).filter((s) => s.d.near).sort((a, b) => Math.hypot(a.d.x, a.d.y) - Math.hypot(b.d.x, b.d.y))[0];
      if (!best) continue;
      const [x0, y0] = at(best.q);
      // A small lake's name stands beside its dot, not on it.
      write(name, x0, w.dot ? y0 - dotRadius(w.dot) - 9 : y0);
    }
  };

  // Redraw on every change; keep drawing while something breathes or moves.
  const moving = animate || glows.some((g) => g.pulse);
  useEffect(() => {
    draw();
    if (!moving) return;
    const tick = (now: number) => {
      draw(now);
      frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame.current);
  });

  // A flight: turn to the place and zoom in (never out).
  useEffect(() => {
    if (!flight) return;
    const from = { ...view.current };
    const to = viewOn(flight.focus);
    const fromZoom = zoom.current;
    const toZoom = Math.min(MAX_ZOOM, Math.max(zoom.current, flight.zoom));
    let dLon = to.lon - from.lon;
    if (dLon > 180) dLon -= 360;
    if (dLon < -180) dLon += 360;
    const begun = performance.now();
    let id = 0;
    const step = (now: number) => {
      const k = Math.min(1, (now - begun) / FLIGHT_MS);
      const e = k * k * (3 - 2 * k);
      view.current = { lon: from.lon + dLon * e, lat: from.lat + (to.lat - from.lat) * e };
      zoom.current = fromZoom + (toZoom - fromZoom) * e;
      draw(now);
      if (k < 1) id = requestAnimationFrame(step);
    };
    id = requestAnimationFrame(step);
    return () => cancelAnimationFrame(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- a new flight only
  }, [flight?.key]);

  const onDown = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const pts = [...pointers.current.values()];
    gesture.current = { x: e.clientX, y: e.clientY, moved: pts.length > 1, pinch: pts.length === 2 ? Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) : undefined };
  };
  const onMove = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const prev = pointers.current.get(e.pointerId);
    const g = gesture.current;
    if (!prev || !g) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const pts = [...pointers.current.values()];
    if (pts.length === 2 && g.pinch) {
      const d = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      zoom.current = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, zoom.current * (d / g.pinch)));
      g.pinch = d;
      g.moved = true;
      draw();
      return;
    }
    if (Math.hypot(e.clientX - g.x, e.clientY - g.y) > TAP_SLOP) g.moved = true;
    if (!g.moved) return;
    const size = e.currentTarget.clientWidth;
    const r = (size / 2 - 6) * zoom.current;
    const v = view.current;
    // Sideways the globe spins about its axis; up and down only once zoomed in, to reach a place near the edge.
    const lat = zoom.current >= PAN_ZOOM ? Math.max(-80, Math.min(80, v.lat + ((e.clientY - prev.y) / r) * (180 / Math.PI))) : v.lat;
    view.current = { lon: v.lon - ((e.clientX - prev.x) / r) * (180 / Math.PI), lat };
    draw();
  };
  const onUp = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    pointers.current.delete(e.pointerId);
    const g = gesture.current;
    if (pointers.current.size > 0) return;
    gesture.current = null;
    if (!g || g.moved || !art || !onTap) return;
    const box = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - box.left;
    const y = e.clientY - box.top;
    const size = box.width;
    const r = (size / 2 - 6) * zoom.current;
    onTap(waterAt((x - size / 2) / r, (size / 2 - y) / r, view.current, art.waters, TAP_REACH / r, oceansOnly, tappable), { x, y });
  };

  return (
    <div className={className ? `${styles.globe} ${className}` : styles.globe}>
      <canvas
        ref={canvas}
        className={styles.canvas}
        role="img"
        aria-label={label}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={(e) => {
          pointers.current.delete(e.pointerId);
          gesture.current = null;
        }}
      />
      {!art && <span className={styles.loading}>🌍</span>}
    </div>
  );
}
