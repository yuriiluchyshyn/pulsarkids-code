import { useT } from '@/core/translator';
import { motion } from 'framer-motion';
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { loadGlobeArt, type GlobeArt } from '@/core/game/templates/globeArt';
import { EARTH_KM, clipRing, project, viewOn, waterAt, type GlobeView, type LonLat } from '@/core/game/templates/globeMath';
import type { GlobeExplorerPayload } from '@/core/game/templates/types';
import { SHAKE, SHAKE_TRANSITION, type LayoutProps } from './parts';
import styles from './Globe.module.css';

const MIN_ZOOM = 1;
/** Close enough for a lake of one country (Svitiaz, Morskie Oko) to be seen. */
const MAX_ZOOM = 12;
/** Pixels a finger may move and still tap. */
const TAP_SLOP = 8;
/** Pixels from a river or a lake's dot that still count as touching it. */
const TAP_REACH = 16;
/** The smallest a lake's dot is drawn, in pixels. */
const DOT_MIN = 4;

/** The relief (the owner, 2026-11-20: the map shows relief, not climate zones): lowlands, plateaus, mountains. */
const LOWLAND = '#7fbf69';
const PLATEAU = '#d2bd85';
const MOUNTAIN = '#a5774b';
const MOUNTAIN_EDGE = 'rgba(92, 58, 28, 0.55)';
const LAKE = '#38bdf8';

/**
 * UI_GLOBE_EXPLORER — «Водойми»: the Earth as a globe in the middle of the board, as big as it fits, its land painted
 * by relief. One finger turns it, two zoom in; a tap on a water — or close to a river or a small lake — answers. The
 * globe shows what the question is about: the borders and names of the oceans for a question about oceans, of the
 * great seas around for one about seas, the rivers or the lakes around (opening close up on them) for one about
 * rivers or lakes. A right answer glows gold, another shakes the board and shows its name. The hints are pictures on
 * the globe: it turns to the place (rung 1), zooms in and lights the waters around it (rung 2), the target glows
 * (rung 3). Shapes are cut at the horizon (`clipRing`), names stand only on the near side.
 */
export function GlobeExplorerLayout({ payload, callbacks, hintRung = -1 }: LayoutProps<GlobeExplorerPayload>) {
  const t = useT();
  const canvas = useRef<HTMLCanvasElement>(null);
  const [art, setArt] = useState<GlobeArt | null>(null);
  const view = useRef<GlobeView>(payload.start ? viewOn(payload.start.focus) : { lon: payload.focus[0] + 70, lat: 15 });
  const zoom = useRef(payload.start?.zoom ?? 1);
  const [solved, setSolved] = useState(false);
  const [missed, setMissed] = useState<string | null>(null);
  const [shake, setShake] = useState(false);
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
        const pts = clipRing(ring, v);
        if (!pts) continue;
        any = true;
        pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(cx + x * r, cy - y * r) : ctx.lineTo(cx + x * r, cy - y * r)));
        ctx.closePath();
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
    const lit = new Set(hintRung >= 1 ? payload.near : []);
    const waters = Object.entries(art.waters);
    // The seas, a lighter turquoise; the lit ones brighter. On a question about oceans a sea is part of its ocean.
    for (const [id, w] of waters) {
      if (!w.rings || w.kind === 'ocean' || w.kind === 'lake') continue;
      if (payload.layer === 'oceans' && !lit.has(id)) continue;
      fillShape(w.rings, lit.has(id) ? 'rgba(254, 240, 138, 0.55)' : 'rgba(125, 211, 252, 0.45)');
    }
    // The land and its relief.
    fillShape(art.land, LOWLAND);
    fillShape(art.relief.plateaus, PLATEAU);
    fillShape(art.relief.mountains, MOUNTAIN, MOUNTAIN_EDGE, 0.8);
    // The borders of what the question is about.
    if (payload.layer === 'oceans') {
      for (const [, w] of waters) if (w.kind === 'ocean' && w.edges) strokeLines(w.edges, 'rgba(255, 255, 255, 0.85)', 1.6);
    } else if (payload.layer === 'seas') {
      for (const [, w] of waters) if (w.rings && w.kind !== 'ocean' && w.kind !== 'lake') strokeShape(w.rings, 'rgba(255, 255, 255, 0.7)', 1);
    }
    // The lakes, and the small ones as dots.
    for (const [id, w] of waters) {
      if (w.kind !== 'lake') continue;
      const colour = lit.has(id) ? '#fde68a' : LAKE;
      const edge = payload.layer === 'lakes' ? 'rgba(255, 255, 255, 0.9)' : 'rgba(3, 105, 161, 0.8)';
      if (w.rings) fillShape(w.rings, colour, edge, payload.layer === 'lakes' ? 1.4 : 0.8);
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
      strokeLines(w.lines, lit.has(id) ? '#facc15' : '#1d4ed8', lit.has(id) ? 3 : payload.layer === 'rivers' ? 2.2 : 1.4);
    }
    // The target: glowing with the last hint, gold once found; a missed water, red for a moment.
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
    if (solved) glow(payload.targetId, '#facc15', 4);
    else if (hintRung >= 2) glow(payload.targetId, `rgba(250, 204, 21, ${0.45 + 0.45 * Math.sin(time / 260)})`, 5);
    if (missed) glow(missed, '#f87171', 3);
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
    const order = [...(missed ? [missed] : []), ...(solved ? [payload.targetId] : []), ...(hintRung >= 1 ? payload.near : []), ...payload.labels];
    const placed: { x0: number; y0: number; x1: number; y1: number }[] = [];
    ctx.font = '700 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const id of new Set(order)) {
      const w = art.waters[id];
      const name = payload.names[id];
      if (!name || !w) continue;
      // An ocean's name at whichever of its places is nearest the middle of the view.
      const spots = (w.marks?.length ? w.marks : [w.at ?? w.lines?.[0]?.[Math.floor((w.lines[0].length - 1) / 2)]]).filter((q): q is LonLat => !!q);
      const best = spots.map((q) => ({ q, d: project(q, v) })).filter((s) => s.d.near).sort((a, b) => Math.hypot(a.d.x, a.d.y) - Math.hypot(b.d.x, b.d.y))[0];
      if (!best) continue;
      const [x0, y0] = at(best.q);
      // A small lake's name stands beside its dot, not on it.
      const y = w.dot ? y0 - dotRadius(w.dot) - 9 : y0;
      const half = ctx.measureText(name).width / 2 + 3;
      // Kept whole inside the disc and the canvas: slid in from the rim rather than cut by it.
      const edge = Math.min(r, size / 2) - 4;
      const dx = x0 - cx;
      const reachX = Math.sqrt(Math.max(0, edge * edge - (y - cy) * (y - cy))) - half;
      if (reachX <= 0) continue;
      const x = cx + Math.max(-reachX, Math.min(reachX, dx));
      if (x - half < 0 || x + half > size) continue;
      const box = { x0: x - half, y0: y - 9, x1: x + half, y1: y + 9 };
      if (placed.some((b) => b.x0 < box.x1 && box.x0 < b.x1 && b.y0 < box.y1 && box.y0 < b.y1)) continue;
      placed.push(box);
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.strokeText(name, x, y);
      ctx.fillStyle = '#fff';
      ctx.fillText(name, x, y);
    }
  };

  // Redraw on every change; keep animating while the target glows.
  useEffect(() => {
    draw();
    if (hintRung < 2 || solved) return;
    const tick = (now: number) => {
      draw(now);
      frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame.current);
  });

  // The hints turn the globe to the place and zoom in.
  useEffect(() => {
    if (hintRung < 0) return;
    const from = { ...view.current };
    const to = viewOn(payload.focus);
    const fromZoom = zoom.current;
    const toZoom = hintRung >= 1 ? Math.max(zoom.current, payload.zoom) : Math.max(zoom.current, 1);
    let dLon = to.lon - from.lon;
    if (dLon > 180) dLon -= 360;
    if (dLon < -180) dLon += 360;
    const start = performance.now();
    let id = 0;
    const step = (now: number) => {
      const k = Math.min(1, (now - start) / 700);
      const e = k * k * (3 - 2 * k);
      view.current = { lon: from.lon + dLon * e, lat: from.lat + (to.lat - from.lat) * e };
      zoom.current = fromZoom + (toZoom - fromZoom) * e;
      draw(now);
      if (k < 1) id = requestAnimationFrame(step);
    };
    id = requestAnimationFrame(step);
    return () => cancelAnimationFrame(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- a new rung only
  }, [hintRung]);

  const local = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - box.left, y: e.clientY - box.top, size: box.width };
  };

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
    view.current = { lon: v.lon - ((e.clientX - prev.x) / r) * (180 / Math.PI), lat: Math.max(-80, Math.min(80, v.lat + ((e.clientY - prev.y) / r) * (180 / Math.PI))) };
    draw();
  };
  const onUp = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    pointers.current.delete(e.pointerId);
    const g = gesture.current;
    if (pointers.current.size > 0) return;
    gesture.current = null;
    if (!g || g.moved || solved || !art) return;
    const { x, y, size } = local(e);
    const r = (size / 2 - 6) * zoom.current;
    const hit = waterAt((x - size / 2) / r, (size / 2 - y) / r, view.current, art.waters, TAP_REACH / r, payload.layer === 'oceans');
    if (!hit) return;
    if (hit === payload.targetId) {
      setSolved(true);
      callbacks.onSuccess();
      return;
    }
    setMissed(hit);
    setShake(true);
    window.setTimeout(() => setMissed(null), 1400);
    callbacks.onMistake();
  };

  return (
    <div className="stack">
      <motion.div className={styles.globe} animate={shake ? SHAKE : { x: 0 }} transition={SHAKE_TRANSITION} onAnimationComplete={() => setShake(false)}>
        <canvas
          ref={canvas}
          className={styles.canvas}
          role="img"
          aria-label={t('tpl.globe')}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={(e) => {
            pointers.current.delete(e.pointerId);
            gesture.current = null;
          }}
        />
        {!art && <span className={styles.loading}>🌍</span>}
      </motion.div>
    </div>
  );
}
