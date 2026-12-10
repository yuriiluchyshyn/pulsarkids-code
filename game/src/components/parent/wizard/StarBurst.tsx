import { useLayoutEffect, useMemo, useRef, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { perf } from '@/core/app/platform';
import { SpaceLoader } from '@/components/ui/SpaceLoader';
import { LAUNCH_MOTION as M } from './launchMotion';
import styles from './StarBurst.module.css';
/** The four-pointed star of the mark (`@pulsar/ui` logo), at (0, 0). */
const STAR = 'M0-9l2.4 6 6 2.4-6 2.4-2.4 6-2.4-6-6-2.4 6-2.4Z';
const COLOURS = ['#fde047', '#35d6e8', '#a79bff', '#ffffff', '#f9a8d4', '#ffb347'];
/** What the sheet's grains are, by where they were: the gold button, its words, and the night of its ground. */
const GOLD = ['#fde047', '#ffd54a', '#ffb347', '#fff3a3'];
const WORDS = ['#ffffff', '#f4f0ff', '#e9e2ff'];
const GROUND = ['#c9c2ff', '#a79bff', '#9fb8ff', '#dfe6ff', '#ffffff', '#8b7cf6'];
const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
const pick = (list: string[]) => list[Math.floor(Math.random() * list.length)];
interface Grain {
  x: number;
  y: number;
  /** When the front reaches it (ms from the start), how long it lives then, where it ends up. */
  at: number;
  life: number;
  dx: number;
  dy: number;
  size: number;
  star: boolean;
  colour: string;
  twinkle: number;
}
/**
 * «Почати першу гру зараз»: the game's night sky covers the cabinet, and the wizard's sheet crumbles into star sand —
 * from the button outward a soft front eats the sheet (a CSS mask on the sheet itself), and where it passes the
 * sheet turns into thousands of tiny stars in its own colours that drift off and fade (one canvas), over
 * `LAUNCH_MOTION.shatterMs` — the time the game's page has to load. The layer stays until the page goes
 * (`ChildWizard.launch`), so nothing of the cabinet is seen. A weaker device gets fewer grains; with
 * `prefers-reduced-motion` there are none (the sky only fades in).
 */
export function StarBurst({ x, y, sheet, label }: { x: number; y: number; sheet: HTMLElement | null; label: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const copyHost = useRef<HTMLDivElement>(null);
  const stars = useMemo(() => {
    const count = perf.lite ? M.starsLite : M.stars;
    const reach = Math.hypot(window.innerWidth, window.innerHeight) * 0.6;
    return Array.from({ length: count }, (_, i) => {
      const angle = (i / count) * Math.PI * 2 + Math.random() * 0.4;
      const far = reach * (0.45 + Math.random() * 0.55);
      return {
        dx: Math.cos(angle) * far,
        dy: Math.sin(angle) * far,
        size: 6 + Math.random() * 10,
        spin: (Math.random() - 0.5) * 540,
        delay: Math.random() * 200,
        colour: COLOURS[i % COLOURS.length],
      };
    });
  }, []);
  useLayoutEffect(() => {
    const paper = canvas.current;
    if (!sheet || !paper || !copyHost.current) return;
    const box = sheet.getBoundingClientRect();
    if (reducedMotion()) {
      const visibility = sheet.style.visibility;
      sheet.style.visibility = 'hidden';
      return () => void (sheet.style.visibility = visibility);
    }
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    paper.width = Math.round(window.innerWidth * ratio);
    paper.height = Math.round(window.innerHeight * ratio);
    const pen = paper.getContext('2d');
    if (!pen) return;
    pen.scale(ratio, ratio);
    // What lies where on the sheet: its gold button and the boxes of its words.
    const rects = (selector: string) => Array.from(sheet.querySelectorAll(selector), (el) => el.getBoundingClientRect()).filter((r) => r.width > 0);
    const gold = rects('button[class*="play"], [class*="play"]');
    const words = rects('h1, h2, h3, p, span, label');
    const inside = (list: DOMRect[], px: number, py: number) => list.some((r) => px >= r.left && px <= r.right && py >= r.top && py <= r.bottom);
    const farthest = Math.hypot(Math.max(x - box.left, box.right - x), Math.max(y - box.top, box.bottom - y)) + M.edge;
    const sweepMs = M.shatterMs * M.sweep;
    const count = perf.lite ? M.dustLite : M.dust;
    const grains: Grain[] = [];
    for (let i = 0; i < count; i++) {
      const gx = box.left + Math.random() * box.width;
      const gy = box.top + Math.random() * box.height;
      const away = Math.hypot(gx - x, gy - y) || 1;
      const isGold = inside(gold, gx, gy);
      const isWord = !isGold && inside(words, gx, gy) && Math.random() < 0.5;
      const size = M.grainMin + Math.random() ** 2 * (M.grainMax - M.grainMin);
      const drift = M.driftMin + Math.random() * (M.driftMax - M.driftMin);
      const spread = (Math.random() - 0.5) * 1.2;
      const ux = (gx - x) / away;
      const uy = (gy - y) / away;
      const at = Math.min(1, (away + Math.random() * M.edge) / farthest) * sweepMs;
      grains.push({
        x: gx,
        y: gy,
        at,
        life: Math.min(M.lifeMin + Math.random() * (M.lifeMax - M.lifeMin), M.shatterMs - at),
        dx: (ux - uy * spread) * drift,
        dy: (uy + ux * spread) * drift - M.rise * Math.random(),
        size: isGold ? size * 1.2 : size,
        star: size >= M.starFrom && Math.random() < M.starShare * 2,
        colour: isGold ? pick(GOLD) : isWord ? pick(WORDS) : pick(GROUND),
        twinkle: Math.random() * Math.PI * 2,
      });
    }
    // A copy of the sheet over the sky (the real one is under the layer, hidden), eaten by the front: a radial mask
    // from the button whose clear middle grows with it.
    const host = copyHost.current!;
    const copy = sheet.cloneNode(true) as HTMLElement;
    copy.querySelectorAll('[id]').forEach((el) => el.removeAttribute('id'));
    copy.removeAttribute('role');
    copy.setAttribute('inert', '');
    Object.assign(host.style, { left: `${box.left}px`, top: `${box.top}px`, width: `${box.width}px`, height: `${box.height}px` });
    Object.assign(copy.style, { position: 'absolute', inset: '0', width: '100%', height: '100%', maxHeight: 'none', margin: '0', transform: 'none', opacity: '1', visibility: 'visible' });
    host.append(copy);
    copy.scrollTop = sheet.scrollTop;
    const visibility = sheet.style.visibility;
    sheet.style.visibility = 'hidden';
    const mask = (radius: number) => {
      const hole = `radial-gradient(circle at ${x - box.left}px ${y - box.top}px, transparent ${Math.max(0, radius - M.edge)}px, #000 ${radius}px)`;
      host.style.setProperty('mask-image', hole);
      host.style.setProperty('-webkit-mask-image', hole);
    };
    const star = (cx: number, cy: number, r: number) => {
      const w = r * 0.28;
      pen.beginPath();
      pen.moveTo(cx, cy - r);
      pen.lineTo(cx + w, cy - w);
      pen.lineTo(cx + r, cy);
      pen.lineTo(cx + w, cy + w);
      pen.lineTo(cx, cy + r);
      pen.lineTo(cx - w, cy + w);
      pen.lineTo(cx - r, cy);
      pen.lineTo(cx - w, cy - w);
      pen.closePath();
      pen.fill();
    };
    const start = performance.now();
    let frame = 0;
    const draw = (now: number) => {
      const t = now - start;
      mask((Math.min(1, t / sweepMs) ** 0.85) * farthest + M.edge * (t > sweepMs ? 1 : 0));
      pen.clearRect(0, 0, window.innerWidth, window.innerHeight);
      for (const g of grains) {
        if (t < g.at) continue;
        const k = (t - g.at) / g.life;
        if (k >= 1) continue;
        const ease = 1 - (1 - k) ** 2;
        const flare = k < 0.15 ? k / 0.15 : 1;
        pen.globalAlpha = flare * (1 - k) * (0.65 + 0.35 * Math.sin(g.twinkle + t / 90));
        pen.fillStyle = g.colour;
        const gx = g.x + g.dx * ease;
        const gy = g.y + g.dy * ease;
        const size = g.size * (1 - 0.5 * k) * (k < 0.15 ? 1 + (1 - flare) * 0.6 : 1);
        if (g.star) star(gx, gy, size * 1.6);
        else pen.fillRect(gx - size / 2, gy - size / 2, size, size);
      }
      pen.globalAlpha = 1;
      if (t < M.shatterMs) frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    mask(0);
    return () => {
      cancelAnimationFrame(frame);
      host.replaceChildren();
      sheet.style.visibility = visibility;
    };
  }, [sheet, x, y]);
  const timing = { '--shatter-ms': `${M.shatterMs}ms`, '--sky-in-ms': `${M.skyInMs}ms`, '--star-ms': `${M.shatterMs * M.starFlight}ms` } as CSSProperties;
  return createPortal(
    <div className={`${styles.layer} modal-layer`} style={timing} role="status" aria-live="polite">
      <span className={styles.sky} />
      <div ref={copyHost} className={styles.copy} aria-hidden />
      <canvas ref={canvas} className={styles.dust} aria-hidden />
      <span className={styles.flash} style={{ left: x, top: y }} />
      {stars.map((s, i) => (
        <svg
          key={i}
          className={styles.star}
          viewBox="-10 -10 20 20"
          width={s.size}
          height={s.size}
          style={{ left: x - s.size / 2, top: y - s.size / 2, '--dx': `${s.dx}px`, '--dy': `${s.dy}px`, '--spin': `${s.spin}deg`, animationDelay: `${s.delay}ms` } as CSSProperties}
          aria-hidden
        >
          <path d={STAR} fill={s.colour} />
        </svg>
      ))}
      <div className={styles.loader}>
        <SpaceLoader label={label} />
      </div>
    </div>,
    document.body,
  );
}
