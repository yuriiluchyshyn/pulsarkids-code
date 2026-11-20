import { useT } from '@/core/translator';
import { motion } from 'framer-motion';
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { loadGlobeArt, type GlobeArt } from '@/core/game/templates/globeArt';
import { project, viewOn, waterAt, type GlobeView, type LonLat } from '@/core/game/templates/globeMath';
import type { GlobeExplorerPayload } from '@/core/game/templates/types';
import { SHAKE, SHAKE_TRANSITION, type LayoutProps } from './parts';
import styles from './Globe.module.css';

const MIN_ZOOM = 1;
const MAX_ZOOM = 3.2;
/** Pixels a finger may move and still tap. */
const TAP_SLOP = 8;

/** The land's colours by latitude (CR v5.6 §1.4): ice at the poles, green forests, sandy deserts, emerald tropics. */
const CLIMATE: { from: number; to: number; colour: string }[] = [
  { from: 60, to: 90, colour: '#e0f2fe' },
  { from: 40, to: 60, colour: '#4ade80' },
  { from: 15, to: 40, colour: '#fcd34d' },
  { from: -15, to: 15, colour: '#10b981' },
  { from: -40, to: -15, colour: '#fdba74' },
  { from: -60, to: -40, colour: '#86efac' },
  { from: -90, to: -60, colour: '#e0f2fe' },
];

/**
 * UI_GLOBE_EXPLORER — «Моря та океани»: the Earth as a globe in the middle of the board, as big as it fits. One
 * finger turns it, two zoom in (1×–3.2×); a tap on a water — or close to a river — answers. A right one glows gold,
 * another shakes the board and shows its name if it is a water the task knows. The hints are pictures on the globe:
 * it turns to the place (rung 1), zooms in and lights the waters around it with their names (rung 2), and the
 * target itself glows (rung 3). Names are drawn on top, only on the near side of the globe.
 */
export function GlobeExplorerLayout({ payload, callbacks, hintRung = -1 }: LayoutProps<GlobeExplorerPayload>) {
  const t = useT();
  const canvas = useRef<HTMLCanvasElement>(null);
  const [art, setArt] = useState<GlobeArt | null>(null);
  const view = useRef<GlobeView>({ lon: payload.focus[0] + 70, lat: 15 });
  const zoom = useRef(1);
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
    const path = (ring: LonLat[]) => {
      ctx.beginPath();
      ring.forEach((p, i) => {
        const [x, y] = at(p);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.closePath();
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
    // The seas, a lighter turquoise; the lit ones brighter.
    const lit = new Set(hintRung >= 1 ? payload.near : []);
    for (const [id, w] of Object.entries(art.waters)) {
      if (!w.rings || w.kind === 'ocean') continue;
      ctx.fillStyle = lit.has(id) ? 'rgba(254, 240, 138, 0.55)' : 'rgba(125, 211, 252, 0.45)';
      for (const ring of w.rings) {
        path(ring);
        ctx.fill();
      }
    }
    // The land, painted by its climate.
    ctx.save();
    ctx.beginPath();
    for (const ring of art.land) {
      ring.forEach((p, i) => {
        const [x, y] = at(p);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.closePath();
    }
    ctx.fillStyle = '#4ade80';
    ctx.fill();
    ctx.clip();
    // Each band in small cells of 5° × 5°, only those wholly on the near side: a band reaching round the back of the
    // globe, pushed to its rim, would smear its colour over the wrong lands.
    for (const band of CLIMATE) {
      ctx.fillStyle = band.colour;
      ctx.beginPath();
      for (let lat = band.from; lat < band.to; lat += 5) {
        for (let lon = -180; lon < 180; lon += 5) {
          const cell: LonLat[] = [[lon, lat], [lon + 5, lat], [lon + 5, lat + 5], [lon, lat + 5]];
          const pts = cell.map(at);
          if (pts.some((q) => !q[2])) continue;
          ctx.moveTo(pts[0][0], pts[0][1]);
          for (let i = 1; i < 4; i += 1) ctx.lineTo(pts[i][0], pts[i][1]);
          ctx.closePath();
        }
      }
      ctx.fill();
    }
    ctx.restore();
    // The rivers.
    for (const [id, w] of Object.entries(art.waters)) {
      if (!w.lines) continue;
      ctx.strokeStyle = lit.has(id) ? '#facc15' : '#1d4ed8';
      ctx.lineWidth = lit.has(id) ? 3 : 1.6;
      for (const line of w.lines) {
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
    }
    // The target: glowing with the last hint, gold once found; a missed water, red for a moment.
    const glow = (id: string, colour: string, width: number) => {
      const w = art.waters[id];
      if (!w) return;
      ctx.strokeStyle = colour;
      ctx.lineWidth = width;
      for (const ring of w.rings ?? []) {
        path(ring);
        ctx.stroke();
      }
      for (const line of w.lines ?? []) {
        ctx.beginPath();
        line.forEach((p, i) => {
          const [x, y] = at(p);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
        ctx.stroke();
      }
    };
    if (solved) glow(payload.targetId, '#facc15', 4);
    else if (hintRung >= 2) glow(payload.targetId, `rgba(250, 204, 21, ${0.45 + 0.45 * Math.sin(time / 260)})`, 5);
    if (missed) glow(missed, '#f87171', 3);
    ctx.restore();
    // The rim, and the names on top of everything — only of what is on the near side.
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, Math.min(r, size / 2 - 2), 0, Math.PI * 2);
    ctx.stroke();
    const labels = [...(hintRung >= 1 ? payload.near : []), ...(solved ? [payload.targetId] : []), ...(missed ? [missed] : [])];
    ctx.font = '700 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    for (const id of labels) {
      const w = art.waters[id];
      const name = payload.names[id];
      const p = w?.at ?? w?.lines?.[0]?.[Math.floor((w.lines[0].length - 1) / 2)];
      if (!name || !p) continue;
      const [x, y, near] = at(p);
      if (!near) continue;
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
    const hit = waterAt((x - size / 2) / r, (size / 2 - y) / r, view.current, art.waters);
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
      <button
        type="button"
        className={styles.reset}
        onClick={() => {
          zoom.current = 1;
          draw();
        }}
      >
        {t('tpl.globeReset')}
      </button>
    </div>
  );
}
