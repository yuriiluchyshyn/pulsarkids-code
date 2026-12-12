import { ArtIcon } from '@/components/art/ArtIcon';
import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import Globe, { type GlobeMethods } from 'react-globe.gl';
import { AmbientLight, CanvasTexture, Color, DirectionalLight, MeshPhongMaterial, SRGBColorSpace, Vector3, type PerspectiveCamera, type WebGLRenderer } from 'three';
import { loadGlobeArt, type GlobeArt } from '@/core/game/templates/globeArt';
import { EARTH_KM, project, viewOn, waterAt, type GlobeView, type LonLat } from '@/core/game/templates/globeMath';
import { paintEarth, textureWidth } from './earthTexture';
import { LAKE } from './palette';
import { createStarfield } from './starfield';
import type { EarthGlobeProps, GlobePen } from './types';
import styles from './EarthGlobe.module.css';
import { CANVAS_PIXEL_RATIO, pixelRatio } from '@/core/app/platform';
import { frameDue } from '@/core/app/motion';
import { useFrameGap } from '@/core/app/useFrameGap';

const RAD = Math.PI / 180;
/** The camera's height over the surface, in Earth radii, when the whole globe is in sight (zoom 1): the globe then
 * fills about nine tenths of its box, as big as version 1's disc; the stars show in the corners of the box. */
const ALT_WHOLE = 1.6;
/** Close enough for a lake of one country (Svitiaz, Morskie Oko) to be seen — as in version 1. */
const MAX_ZOOM = 12;
/** From this zoom on a finger may also move the view up and down; below it the globe only spins about its own axis
 *. */
const PAN_ZOOM = 1.5;
/** How far towards a pole the view may be tipped once zoomed in (as version 1: ±80°). */
const POLAR_MIN = 10 * RAD;
const POLAR_MAX = 170 * RAD;
/** Pixels from a river or a lake's dot that still count as touching it. */
const TAP_REACH = 16;
/** The smallest a lake's dot is drawn, in pixels. */
const DOT_MIN = 4;
/** A finger that moved less than this between down and up tapped; more — it turned the globe. */
const TAP_SLOP = 8;
/** How long a finger may stay down and still count as a tap. */
const TAP_MS = 600;
/** How long a globe waits for the browser to give WebGL back before it draws version 1 instead. */
const LOST_WAIT_MS = 3000;
/** How long a flight to a place takes. */
const FLIGHT_MS = 900;

const altOf = (zoom: number) => ALT_WHOLE / zoom;
const zoomOf = (altitude: number) => ALT_WHOLE / altitude;

/** Everything the frame loop reads, refreshed on every render. */
type Latest = Required<Pick<EarthGlobeProps, 'layer' | 'names' | 'labels' | 'lit' | 'glows' | 'markers' | 'animate'>> & Pick<EarthGlobeProps, 'overlay'>;

/**
 * **Version 2 of the globe** (`EarthGlobe` chooses it or version 1 — `version.ts`): a real 3D Earth on
 * react-globe.gl (three.js), with an atmosphere and small stars flying behind it (`starfield.ts`). It takes exactly
 * the props of version 1 and keeps its rules:
 *
 * - **The skin** — our own Earth (`globeArt`: relief, ice, seas, lakes) painted into a picture (`earthTexture.ts`),
 *   repainted when the layer or the lit waters change.
 * - **Lines and names over it** — rivers, the borders of the layer, glows, lake dots, markers, names and a page's
 *   `overlay` are drawn every frame on a canvas laid over the globe, each point put where the 3D camera sees it
 *   and hidden behind the horizon — so they stay sharp at any zoom, exactly as version 1 draws them.
 * - **Turning** — one finger spins the globe about its own axis only; up and down only from `PAN_ZOOM` on (the
 *   orbit's polar angle is locked while zoomed out). Two fingers (or the wheel) zoom 1–12×. A flight unlocks the
 *   tilt while it lasts.
 * - **A tap** answers `onTap` with the water under the finger (`waterAt`, looked up around the point tapped).
 * - **WebGL lost** (the browser took it away and did not give it back within `LOST_WAIT_MS`) → `onFail`, and `EarthGlobe` draws version 1 instead. The renderer
 *   is disposed of when the globe goes away: a level mounts a new board for every task, and a browser keeps only a
 *   handful of WebGL contexts.
 */
export function EarthGlobeV2({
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
  onFail,
}: EarthGlobeProps & { onFail: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const starsCanvas = useRef<HTMLCanvasElement>(null);
  const top = useRef<HTMLCanvasElement>(null);
  const globe = useRef<GlobeMethods>();
  const [size, setSize] = useState(0);
  const [art, setArt] = useState<GlobeArt | null>(null);
  const [ready, setReady] = useState(false);
  const flying = useRef(false);
  const dirty = useRef(true);
  const latest = useRef<Latest>({ layer, names, labels, lit, glows, markers, animate, overlay });
  latest.current = { layer, names, labels, lit, glows, markers, animate, overlay };
  dirty.current = true;
  const failed = useRef(onFail);
  failed.current = onFail;

  const material = useMemo(() => new MeshPhongMaterial({ color: 0xffffff, shininess: 7, specular: new Color(0x1e293b) }), []);
  const skin = useRef<{ canvas: HTMLCanvasElement; texture: CanvasTexture } | null>(null);

  useEffect(() => {
    let alive = true;
    void loadGlobeArt().then((a) => alive && setArt(a));
    return () => {
      alive = false;
    };
  }, []);

  // The globe is square and as big as its box (the box is sized by CSS, as version 1's canvas).
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const measure = () => setSize(Math.round(el.clientWidth));
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    return () => watch.disconnect();
  }, []);

  /** Locks the tilt while zoomed out: one finger then only spins the globe about its axis. */
  const lockTilt = () => {
    const g = globe.current;
    if (!g) return;
    const controls = g.controls();
    if (flying.current || zoomOf(g.pointOfView().altitude) >= PAN_ZOOM) {
      controls.minPolarAngle = POLAR_MIN;
      controls.maxPolarAngle = POLAR_MAX;
      return;
    }
    // The angle the camera stands at now: OrbitControls refresh `getPolarAngle` only in `update()`, so right after
    // `pointOfView` it still told the angle before it — and the lock pulled every opening tilt back to the equator.
    const polar = Math.acos(Math.max(-1, Math.min(1, g.camera().position.clone().normalize().y)));
    controls.minPolarAngle = polar;
    controls.maxPolarAngle = polar;
  };

  // Once the globe is there: where it opens, how close it may come, the light, and what to do when WebGL is lost.
  useEffect(() => {
    const g = globe.current;
    if (!size || !g || ready) return;
    const opening: GlobeView = !start ? { lon: 20, lat: 15 } : 'view' in start ? start.view : viewOn(start.focus);
    g.pointOfView({ lat: opening.lat, lng: opening.lon, altitude: altOf(start?.zoom ?? 1) }, 0);
    const radius = g.getGlobeRadius();
    const controls = g.controls();
    controls.minDistance = radius * (1 + altOf(MAX_ZOOM));
    controls.maxDistance = radius * (1 + ALT_WHOLE);
    controls.enablePan = false;
    g.lights([new AmbientLight(0xffffff, 0.75 * Math.PI), new DirectionalLight(0xffffff, 0.55 * Math.PI)]);
    const renderer = g.renderer() as WebGLRenderer;
    // The browser may take WebGL away for a moment (another tab, the phone asleep) and give it back: wait for it,
    // and only when it does not come back draw version 1 instead.
    let giveUp = 0;
    const lost = (e: Event) => {
      e.preventDefault();
      window.clearTimeout(giveUp);
      giveUp = window.setTimeout(() => {
        console.warn('[globe] WebGL was taken away and not given back — drawing version 1');
        failed.current();
      }, LOST_WAIT_MS);
    };
    const back = () => window.clearTimeout(giveUp);
    renderer.domElement.addEventListener('webglcontextlost', lost);
    renderer.domElement.addEventListener('webglcontextrestored', back);
    lockTilt();
    setReady(true);
    return () => {
      window.clearTimeout(giveUp);
      renderer.domElement.removeEventListener('webglcontextlost', lost);
      renderer.domElement.removeEventListener('webglcontextrestored', back);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, when the globe first has a size
  }, [size]);

  // Nobody watching (under a window, off the screen, long untouched): the globe's own loop and ours rest.
  const gap = useFrameGap(box);
  const gapNow = useRef(gap);
  gapNow.current = gap;
  const asleep = gap === null;
  const wakeLoop = useRef(() => {});
  useEffect(() => {
    const g = globe.current;
    if (!g || !ready) return;
    if (asleep) g.pauseAnimation();
    else {
      g.resumeAnimation();
      wakeLoop.current();
    }
  }, [asleep, ready]);

  // Let the WebGL context go with the globe — a moment later, so React's trial unmount in development (StrictMode
  // mounts, unmounts and mounts again) does not kill a globe that stays.
  const disposal = useRef(0);
  useEffect(() => {
    window.clearTimeout(disposal.current);
    return () => {
      const g = globe.current;
      disposal.current = window.setTimeout(() => {
        if (!g) return;
        try {
          const renderer = g.renderer() as WebGLRenderer;
          g.pauseAnimation();
          skin.current?.texture.dispose();
          material.dispose();
          renderer.dispose();
          renderer.forceContextLoss();
        } catch {
          // Already gone with its component.
        }
      }, 0);
    };
  }, [material]);

  // The skin: painted once the drawing is loaded, and again when the layer or the lit waters change.
  const litKey = lit.join('|');
  useEffect(() => {
    const g = globe.current;
    if (!art || !ready || !g) return;
    if (!skin.current) {
      const canvas = document.createElement('canvas');
      const width = textureWidth((g.renderer() as WebGLRenderer).capabilities.maxTextureSize);
      canvas.width = width;
      canvas.height = width / 2;
      const texture = new CanvasTexture(canvas);
      texture.colorSpace = SRGBColorSpace;
      texture.anisotropy = (g.renderer() as WebGLRenderer).capabilities.getMaxAnisotropy();
      skin.current = { canvas, texture };
      material.map = texture;
      material.needsUpdate = true;
    }
    paintEarth(skin.current.canvas, art, layer, lit);
    skin.current.texture.needsUpdate = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `lit` by its contents
  }, [art, ready, layer, litKey, material]);

  // A flight: turn to the place and zoom in (never out); the tilt is free while it flies.
  useEffect(() => {
    const g = globe.current;
    if (!flight || !g || !ready) return;
    const to = viewOn(flight.focus);
    const zoom = Math.min(MAX_ZOOM, Math.max(zoomOf(g.pointOfView().altitude), flight.zoom));
    flying.current = true;
    lockTilt();
    g.pointOfView({ lat: to.lat, lng: to.lon, altitude: altOf(zoom) }, FLIGHT_MS);
    const done = window.setTimeout(() => {
      flying.current = false;
      lockTilt();
    }, FLIGHT_MS + 80);
    return () => window.clearTimeout(done);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- a new flight only
  }, [flight?.key, ready]);

  // Every frame: the stars, the light kept up and to the left of the eye, and — when the camera moved or something
  // breathes — the lines and names over the globe.
  useEffect(() => {
    const g = globe.current;
    const canvas = top.current;
    if (!ready || !art || !g || !canvas) return;
    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const stars = starsCanvas.current ? createStarfield(starsCanvas.current, still) : null;
    const camera = g.camera() as PerspectiveCamera;
    const sun = g.lights().find((l): l is DirectionalLight => l instanceof DirectionalLight);
    const radius = g.getGlobeRadius();
    const cache = new WeakMap<LonLat, Vector3>();
    const cart = (p: LonLat) => {
      let c = cache.get(p);
      if (!c) {
        const q = g.getCoords(p[1], p[0], 0);
        c = new Vector3(q.x, q.y, q.z);
        cache.set(p, c);
      }
      return c;
    };
    const v = new Vector3();
    const right = new Vector3();
    const up = new Vector3();
    let seen = '';
    let id = 0;

    const draw = (time: number) => {
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const L = latest.current;
      const s = canvas.clientWidth;
      const dpr = pixelRatio(CANVAS_PIXEL_RATIO);
      if (canvas.width !== Math.round(s * dpr)) {
        canvas.width = Math.round(s * dpr);
        canvas.height = Math.round(s * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, s, s);
      camera.updateMatrixWorld();
      const eye = camera.position;
      const horizon = radius * radius;
      const at = (p: LonLat) => {
        const c = cart(p);
        v.copy(c).project(camera);
        return [((v.x + 1) / 2) * s, ((1 - v.y) / 2) * s, c.dot(eye) > horizon] as const;
      };
      // Pixels per radian of the Earth in the middle of the view — version 1's «radius of the disc».
      const pov = g.pointOfView();
      const middle: GlobeView = { lon: pov.lng, lat: pov.lat };
      const [mx, my] = at([pov.lng, pov.lat]);
      const [nx, ny] = at([pov.lng, pov.lat > 0 ? pov.lat - 1 : pov.lat + 1]);
      const r = Math.hypot(nx - mx, ny - my) / RAD;
      const dotRadius = (km: number) => Math.max(DOT_MIN, (km / EARTH_KM) * r);
      const lines = (list: readonly LonLat[][], colour: string, width: number) => {
        ctx.strokeStyle = colour;
        ctx.lineWidth = width;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        for (const line of list) {
          ctx.beginPath();
          let open = false;
          let prevLon = 0;
          for (const p of line) {
            const [x, y, near] = at(p);
            // Behind the horizon, or a jump along the map's seam at ±180°: the line is lifted.
            if (!near || (open && Math.abs(p[0] - prevLon) > 180)) {
              open = near;
              if (near) ctx.moveTo(x, y);
              prevLon = p[0];
              continue;
            }
            if (!open) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
            open = true;
            prevLon = p[0];
          }
          ctx.stroke();
        }
      };
      const closed = (rings: readonly LonLat[][]) => rings.map((ring) => [...ring, ring[0]]);
      const fill = (rings: readonly LonLat[][], colour: string, stroke?: string, width = 1) => {
        ctx.beginPath();
        for (const ring of rings) {
          let any = false;
          for (const p of ring) {
            const [x, y, near] = at(p);
            if (!near) continue;
            if (!any) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
            any = true;
          }
          if (any) ctx.closePath();
        }
        ctx.fillStyle = colour;
        ctx.fill('evenodd');
        if (stroke) {
          ctx.strokeStyle = stroke;
          ctx.lineWidth = width;
          ctx.stroke();
        }
      };
      const dot = (p: LonLat, radiusPx: number, colour: string | null, edge: string, width: number) => {
        const [x, y, near] = at(p);
        if (!near) return;
        ctx.beginPath();
        ctx.arc(x, y, radiusPx, 0, Math.PI * 2);
        if (colour) {
          ctx.fillStyle = colour;
          ctx.fill();
        }
        ctx.strokeStyle = edge;
        ctx.lineWidth = width;
        ctx.stroke();
      };

      const shining = new Set(L.lit);
      const waters = Object.entries(art.waters);
      // The borders of what the question is about (the fills are on the skin).
      if (L.layer === 'oceans') {
        for (const [, w] of waters) if (w.kind === 'ocean' && w.edges) lines(w.edges, 'rgba(255, 255, 255, 0.85)', 1.6);
      } else if (L.layer === 'seas') {
        for (const [, w] of waters) if (w.rings && w.kind !== 'ocean' && w.kind !== 'lake') lines(closed(w.rings), 'rgba(255, 255, 255, 0.7)', 1);
      }
      // The lakes: their outlines when the question is about lakes, and the small ones as dots.
      for (const [id, w] of waters) {
        if (w.kind !== 'lake') continue;
        const edge = L.layer === 'lakes' ? 'rgba(255, 255, 255, 0.9)' : 'rgba(3, 105, 161, 0.8)';
        if (w.rings && L.layer === 'lakes') lines(closed(w.rings), edge, 1.4);
        else if (w.dot && w.at) dot(w.at, dotRadius(w.dot), shining.has(id) ? '#fde68a' : LAKE, edge, 1.2);
      }
      // The rivers — bolder when the question is about rivers.
      for (const [id, w] of waters) {
        if (!w.lines) continue;
        lines(w.lines, shining.has(id) ? '#facc15' : '#1d4ed8', shining.has(id) ? 3 : L.layer === 'rivers' ? 2.2 : 1.4);
      }
      // The glows: a found water, a slip, a hint.
      for (const glow of L.glows) {
        const w = art.waters[glow.id];
        if (!w) continue;
        const colour = glow.pulse ? glow.colour.replace(/[\d.]+\)$/, `${(0.45 + 0.45 * Math.sin(time / 260)).toFixed(2)})`) : glow.colour;
        if (w.edges) lines(w.edges, colour, glow.width);
        else if (w.rings) lines(closed(w.rings), colour, glow.width);
        if (w.lines) lines(w.lines, colour, glow.width);
        if (w.dot && w.at) dot(w.at, dotRadius(w.dot) + glow.width, null, colour, glow.width);
      }
      // What the page draws of its own.
      const pen: GlobePen = { ctx, at, lines, fill, radius: r, size: s, time };
      L.overlay?.(pen);
      // Names: only of what is on the near side, never one over another, kept whole inside the box.
      const placed: { x0: number; y0: number; x1: number; y1: number }[] = [];
      ctx.font = '700 12px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const write = (name: string, x0: number, y: number) => {
        const half = ctx.measureText(name).width / 2 + 3;
        const x = Math.max(half, Math.min(s - half, x0));
        if (y < 9 || y > s - 9) return;
        const b = { x0: x - half, y0: y - 9, x1: x + half, y1: y + 9 };
        if (placed.some((o) => o.x0 < b.x1 && b.x0 < o.x1 && o.y0 < b.y1 && b.y0 < o.y1)) return;
        placed.push(b);
        ctx.lineWidth = 3.5;
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.85)';
        ctx.strokeText(name, x, y);
        ctx.fillStyle = '#fff';
        ctx.fillText(name, x, y);
      };
      for (const m of L.markers) {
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
      for (const wid of new Set([...L.glows.map((gl) => gl.id), ...L.lit, ...L.labels])) {
        const w = art.waters[wid];
        const name = L.names[wid];
        if (!name || !w) continue;
        // An ocean's name at whichever of its places is nearest the middle of the view.
        const spots = (w.marks?.length ? w.marks : [w.at ?? w.lines?.[0]?.[Math.floor((w.lines[0].length - 1) / 2)]]).filter((q): q is LonLat => !!q);
        const best = spots
          .map((q) => ({ q, d: project(q, middle) }))
          .filter((o) => o.d.near && at(o.q)[2])
          .sort((a, b) => Math.hypot(a.d.x, a.d.y) - Math.hypot(b.d.x, b.d.y))[0];
        if (!best) continue;
        const [x0, y0] = at(best.q);
        write(name, x0, w.dot ? y0 - dotRadius(w.dot) - 9 : y0);
      }
    };

    let drawn = 0;
    const frame = (time: number) => {
      if (!frameDue(time, drawn, gapNow.current ?? 0)) {
        id = requestAnimationFrame(frame);
        return;
      }
      drawn = time;
      stars?.draw(time);
      // The light stays up and to the left of the eye, as on version 1's disc.
      if (sun) {
        right.setFromMatrixColumn(camera.matrixWorld, 0);
        up.setFromMatrixColumn(camera.matrixWorld, 1);
        const d = camera.position.length();
        sun.position.copy(camera.position).addScaledVector(right, -0.6 * d).addScaledVector(up, 0.7 * d);
      }
      const L = latest.current;
      const p = camera.position;
      const key = `${p.x.toFixed(3)},${p.y.toFixed(3)},${p.z.toFixed(3)},${canvas.clientWidth}`;
      if (key !== seen || dirty.current || L.animate || L.glows.some((gl) => gl.pulse)) {
        seen = key;
        dirty.current = false;
        draw(time);
      }
      id = gapNow.current === null ? 0 : requestAnimationFrame(frame);
    };
    wakeLoop.current = () => {
      if (!id) id = requestAnimationFrame(frame);
    };
    id = requestAnimationFrame(frame);
    return () => {
      wakeLoop.current = () => {};
      cancelAnimationFrame(id);
    };
  }, [ready, art]);

  // A tap is caught here, not by react-globe.gl's `onGlobeClick`: that one answers only for the spot the mouse last
  // hovered, so a finger that touches without moving first (a phone) was often not heard at all.
  const fingers = useRef(new Map<number, { x: number; y: number; t: number }>());
  const pinched = useRef(false);
  const down = (e: ReactPointerEvent) => {
    fingers.current.set(e.pointerId, { x: e.clientX, y: e.clientY, t: e.timeStamp });
    if (fingers.current.size > 1) pinched.current = true;
  };
  const up = (e: ReactPointerEvent) => {
    const from = fingers.current.get(e.pointerId);
    fingers.current.delete(e.pointerId);
    const wasPinch = pinched.current;
    if (fingers.current.size === 0) pinched.current = false;
    if (!from || wasPinch || e.button > 0) return;
    if (Math.hypot(e.clientX - from.x, e.clientY - from.y) > TAP_SLOP || e.timeStamp - from.t > TAP_MS) return;
    const g = globe.current;
    const el = box.current;
    if (!g || !el) return;
    const where = el.getBoundingClientRect();
    const coords = g.toGlobeCoords(e.clientX - where.left, e.clientY - where.top);
    if (coords) tap(coords, e.nativeEvent);
  };
  const cancel = (e: ReactPointerEvent) => {
    fingers.current.delete(e.pointerId);
    if (fingers.current.size === 0) pinched.current = false;
  };

  const tap = (coords: { lat: number; lng: number }, event: MouseEvent) => {
    const g = globe.current;
    const el = box.current;
    if (!g || !el || !art || !onTap) return;
    // How many pixels one radian of the Earth takes where the finger is — so `TAP_REACH` stays pixels.
    const a = g.getScreenCoords(coords.lat, coords.lng);
    const b = g.getScreenCoords(coords.lat > 0 ? coords.lat - 1 : coords.lat + 1, coords.lng);
    const perRadian = Math.max(1, Math.hypot(b.x - a.x, b.y - a.y) / RAD);
    const hit = waterAt(0, 0, { lon: coords.lng, lat: coords.lat }, art.waters, TAP_REACH / perRadian, oceansOnly, tappable);
    const where = el.getBoundingClientRect();
    onTap(hit, { x: event.clientX - where.left, y: event.clientY - where.top });
  };

  return (
    <div ref={box} className={className ? `${styles.globe} ${styles.v2} ${className}` : `${styles.globe} ${styles.v2}`} role="img" aria-label={label} onPointerDown={down} onPointerUp={up} onPointerCancel={cancel}>
      <canvas ref={starsCanvas} className={styles.stars} aria-hidden />
      {size > 0 && (
        <div className={styles.scene}>
          <Globe
            ref={globe}
            width={size}
            height={size}
            backgroundColor="rgba(0,0,0,0)"
            rendererConfig={{ antialias: true, alpha: true, powerPreference: 'default' }}
            animateIn={false}
            globeMaterial={material}
            showAtmosphere
            atmosphereColor="#7dd3fc"
            atmosphereAltitude={0.16}
            onZoom={lockTilt}
            showPointerCursor={false}
          />
        </div>
      )}
      <canvas ref={top} className={styles.lines} aria-hidden />
      {!art && <span className={styles.loading}><ArtIcon id="earth" /></span>}
    </div>
  );
}
