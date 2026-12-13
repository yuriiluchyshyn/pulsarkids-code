/**
 * The demo's window breaking into stars (`demo.ts`, `docs/architecture/demo-access.md`).
 *
 * `burst(dialog)` lays a mosaic of the window over it, in the window's own colours (the button gold, the title white,
 * the field pale, the ground violet), closes the real window, and the pieces fly apart from the button, turning into
 * twinkling stars, while the dark behind becomes the game's night sky — the very sky of the game's boot screen
 * (`game/index.html`, `#boot`). The stars then hang there while the API makes the account:
 *  - `warp()` — the account is ready: every star streaks away from the middle, the sky is left empty, and the page
 *    leaves for the game, whose first frame is that same sky;
 *  - `gather()` — something went wrong: the stars fly back into the window's shape, and the window is shown again.
 * The Solar System of every wait (`@pulsar/ui/space-loader`) rises in the middle as the stars fly apart and turns
 * there while they hang, through the warp, to the game's boot screen, which shows it in the same place.
 * With `prefers-reduced-motion` there are no pieces: the sky only fades in and out.
 */

import { spaceLoaderHtml } from '@pulsar/ui/space-loader';

/** The game's boot sky (`game/index.html`, `#boot`): the last frame here is the first frame there. */
const SKY =
  'radial-gradient(42% 36% at 84% 12%, rgba(53, 214, 232, 0.2), transparent 70%), radial-gradient(46% 40% at 8% 80%, rgba(124, 108, 255, 0.28), transparent 72%), linear-gradient(170deg, #0b1026 0%, #2b1a52 55%, #0b1026 100%)';

/** How long the pieces fly apart, and the least the stars are seen before the warp. */
const SCATTER_MS = 1100;
const WARP_MS = 700;
const GATHER_MS = 650;

const GOLD = ['#fde047', '#ffb347', '#fecb4a', '#fff3a3'];
const WHITE = ['#ffffff', '#f4f0ff', '#e9e2ff'];
const PALE = ['#cfc6f5', '#b9addf', '#ddd6fe'];
const GROUND = ['#2a1464', '#3a1f80', '#4c2a9a', '#33197a'];
/** What a piece of the ground becomes in the sky: stars of the game's sky (`#boot::before`). */
const STAR = ['#ffffff', '#dfe6ff', '#c9c2ff', '#9fefff', '#fff7c2'];

interface Piece {
  /** Where it was in the window, and where it rests in the sky. */
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  /** Where it is now (the warp and the gathering start from here). */
  x: number;
  y: number;
  from: string;
  to: string;
  /** The star it becomes, and when it leaves (from the button outward). */
  radius: number;
  delay: number;
  spin: number;
  phase: number;
}

export interface Burst {
  /** Resolves when the pieces have become stars (at least `SCATTER_MS` after the burst). */
  settled: Promise<void>;
  /** The stars streak away; resolves on the empty sky — the moment to leave. */
  warp(): Promise<void>;
  /** The stars fly back into the window's shape and the layer goes; resolves when it is time to show the window again. */
  gather(): Promise<void>;
  /** Takes the layer away at once (a page come back from the back/forward cache). */
  dispose(): void;
}

const easeOut = (t: number): number => 1 - (1 - t) ** 3;
const easeInOut = (t: number): number => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const easeIn = (t: number): number => t * t * t;
const clamp01 = (t: number): number => Math.min(1, Math.max(0, t));
const pick = <T>(list: T[]): T => list[Math.floor(Math.random() * list.length)];
const wait = (ms: number): Promise<void> => new Promise((done) => window.setTimeout(done, ms));

/** `#rrggbb` → [r, g, b]. */
function rgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function mix(a: string, b: string, t: number): string {
  const [r1, g1, b1] = rgb(a);
  const [r2, g2, b2] = rgb(b);
  return `rgb(${Math.round(r1 + (r2 - r1) * t)}, ${Math.round(g1 + (g2 - g1) * t)}, ${Math.round(b1 + (b2 - b1) * t)})`;
}

/** A four-pointed sparkle around (x, y). */
function sparkle(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, turn: number): void {
  const inner = r * 0.28;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = turn + (i * Math.PI) / 4;
    const d = i % 2 === 0 ? r : inner;
    const px = x + Math.cos(a) * d;
    const py = y + Math.sin(a) * d;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

/** The layer over the page: the window's own backdrop first, the game's sky fading in over it, the canvas on top. */
function layer(label: string): { root: HTMLElement; sky: HTMLElement; loader: HTMLElement; canvas: HTMLCanvasElement } {
  const root = document.createElement('div');
  root.className = 'demo-burst';
  root.setAttribute('role', 'status');
  root.setAttribute('aria-label', label);
  const sky = document.createElement('div');
  sky.className = 'demo-burst-sky';
  sky.style.background = SKY;
  // The root already says what is happening; the scene is only seen.
  const loader = document.createElement('div');
  loader.className = 'demo-burst-loader';
  loader.setAttribute('aria-hidden', 'true');
  loader.innerHTML = spaceLoaderHtml(undefined, 'big');
  loader.firstElementChild?.removeAttribute('role');
  loader.firstElementChild?.removeAttribute('aria-live');
  const canvas = document.createElement('canvas');
  root.append(sky, loader, canvas);
  document.body.append(root);
  return { root, sky, loader, canvas };
}

/** The colours of the window's parts, by where a piece of it lies. */
function painter(dialog: HTMLElement): (x: number, y: number) => string[] {
  const parts: Array<[DOMRect, string[]]> = [];
  const add = (selector: string, colours: string[]): void => {
    dialog.querySelectorAll<HTMLElement>(selector).forEach((el) => {
      if (!el.hidden && el.offsetParent !== null) parts.push([el.getBoundingClientRect(), colours]);
    });
  };
  add('[data-demo-submit]', GOLD);
  add('h2', WHITE);
  add('input', PALE);
  add('.demo-consent, .sheet-gate-error', PALE);
  return (x, y) => parts.find(([r]) => x >= r.left && x <= r.right && y >= r.top && y <= r.bottom)?.[1] ?? GROUND;
}

export function burst(dialog: HTMLDialogElement, label: string): Burst {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const box = dialog.getBoundingClientRect();
  const colours = painter(dialog);
  const button = dialog.querySelector<HTMLElement>('[data-demo-submit]')?.getBoundingClientRect() ?? box;
  const { root, sky, loader, canvas } = layer(label);
  dialog.close();

  if (reduced) {
    sky.style.transition = 'opacity 0.4s ease';
    loader.style.transition = 'opacity 0.4s ease';
    requestAnimationFrame(() => {
      sky.style.opacity = '1';
      loader.style.opacity = '1';
    });
    return {
      settled: wait(400),
      warp: () => wait(150),
      gather: () => {
        sky.style.opacity = '0';
        loader.style.opacity = '0';
        return wait(300).then(() => root.remove());
      },
      dispose: () => root.remove(),
    };
  }

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const W = window.innerWidth;
  const H = window.innerHeight;
  canvas.width = Math.round(W * dpr);
  canvas.height = Math.round(H * dpr);
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    root.remove();
    return { settled: Promise.resolve(), warp: () => Promise.resolve(), gather: () => Promise.resolve(), dispose: () => undefined };
  }
  ctx.scale(dpr, dpr);

  // The mosaic: square pieces over the window (its rounded corners left out), ~7 px each: some 2 000 on a phone —
  // a whole sky of stars out of one window.
  const cell = Math.max(6, Math.round(box.width / 50));
  const corner = 18;
  const bx = button.left + button.width / 2;
  const by = button.top + button.height / 2;
  const cx = box.left + box.width / 2;
  const cy = box.top + box.height / 2;
  const reach = Math.hypot(W, H) / 2;
  const pieces: Piece[] = [];
  for (let y = box.top + cell / 2; y < box.bottom; y += cell) {
    for (let x = box.left + cell / 2; x < box.right; x += cell) {
      const dx = Math.max(box.left + corner - x, 0, x - (box.right - corner));
      const dy = Math.max(box.top + corner - y, 0, y - (box.bottom - corner));
      if (dx * dx + dy * dy > corner * corner) continue;
      const from = pick(colours(x, y));
      // Out from the window's middle, spread over the whole sky: some stay near and hang there, the far ones fly on
      // past the screen's edge — nothing is held at the edge.
      const angle = Math.atan2(y - cy, x - cx) + (Math.random() - 0.5) * 1.6;
      const far = reach * (0.15 + Math.random() ** 0.7 * 1.7);
      const x1 = x + Math.cos(angle) * far;
      const y1 = y + Math.sin(angle) * far;
      const gold = GOLD.includes(from);
      pieces.push({
        x0: x,
        y0: y,
        x1,
        y1,
        x,
        y,
        from,
        to: gold ? pick(['#fde047', '#fff3a3']) : pick(STAR),
        radius: gold ? 1.8 + Math.random() * 2.2 : 0.9 + Math.random() * 1.8,
        // The window breaks from its button outward.
        delay: (Math.hypot(x - bx, y - by) / Math.max(box.width, box.height)) * 260,
        spin: (Math.random() - 0.5) * 3,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  type Mode = { kind: 'scatter' | 'warp' | 'gather'; start: number; done?: () => void };
  let mode: Mode = { kind: 'scatter', start: performance.now() };
  let frame = 0;
  let alive = true;

  const draw = (now: number): void => {
    if (!alive) return;
    ctx.clearRect(0, 0, W, H);
    const t = now - mode.start;

    for (const piece of pieces) {
      const twinkle = 0.65 + 0.35 * Math.sin(now / 380 + piece.phase);
      if (mode.kind === 'scatter') {
        // 0 → 1: a square of the window becomes a star in its place in the sky.
        const p = easeOut(clamp01((t - piece.delay) / (SCATTER_MS - 260)));
        const x = piece.x0 + (piece.x1 - piece.x0) * p;
        // A little lift on the way, as if blown up and out.
        const y = piece.y0 + (piece.y1 - piece.y0) * p - Math.sin(p * Math.PI) * 18;
        piece.x = x;
        piece.y = y;
        const square = 1 - clamp01(p * 2.4);
        if (square > 0) {
          ctx.globalAlpha = square;
          ctx.fillStyle = piece.from;
          const s = cell * (0.55 + 0.45 * square) + 0.6;
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(piece.spin * p);
          ctx.fillRect(-s / 2, -s / 2, s, s);
          ctx.restore();
        }
        ctx.globalAlpha = clamp01(p * 1.8) * (p >= 1 ? twinkle : 1);
        ctx.fillStyle = mix(piece.from, piece.to, clamp01(p * 1.5));
        sparkle(ctx, x, y, piece.radius * (0.4 + 0.6 * p) * (p >= 1 ? 0.85 + 0.3 * twinkle : 1), piece.spin * p + now / 2400);
      } else if (mode.kind === 'warp') {
        // Away from the middle of the screen, faster and faster, as streaks: the sky is left empty.
        const p = easeIn(clamp01(t / WARP_MS));
        const ax = piece.x - W / 2;
        const ay = piece.y - H / 2;
        const grow = 1 + p * 9;
        const x = W / 2 + ax * grow;
        const y = H / 2 + ay * grow;
        const tail = 1 + p * 6.5;
        const tx = W / 2 + ax * Math.max(1, grow - tail * 0.35 * p);
        const ty = H / 2 + ay * Math.max(1, grow - tail * 0.35 * p);
        ctx.globalAlpha = 1 - clamp01((p - 0.7) / 0.3);
        ctx.strokeStyle = piece.to;
        ctx.lineCap = 'round';
        ctx.lineWidth = piece.radius * (0.7 + p);
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(x, y);
        ctx.stroke();
      } else {
        // Back into the window: the star flies home and becomes its square again.
        const p = easeInOut(clamp01((t - (260 - piece.delay) * 0.6) / (GATHER_MS - 160)));
        const x = piece.x + (piece.x0 - piece.x) * p;
        const y = piece.y + (piece.y0 - piece.y) * p;
        ctx.globalAlpha = 1 - clamp01((p - 0.5) * 2);
        ctx.fillStyle = mix(piece.to, piece.from, p);
        sparkle(ctx, x, y, piece.radius * (1 - p * 0.6), piece.spin * (1 - p));
        ctx.globalAlpha = clamp01((p - 0.35) / 0.65);
        ctx.fillStyle = piece.from;
        const s = cell * clamp01((p - 0.35) / 0.65) + 0.6;
        ctx.fillRect(x - s / 2, y - s / 2, s, s);
      }
    }
    ctx.globalAlpha = 1;

    const length = mode.kind === 'warp' ? WARP_MS : mode.kind === 'gather' ? GATHER_MS : Infinity;
    if (t >= length && mode.done) {
      const done = mode.done;
      mode.done = undefined;
      done();
      if (mode.kind === 'warp') return; // the empty sky stays until the page leaves
    }
    frame = requestAnimationFrame(draw);
  };
  frame = requestAnimationFrame(draw);

  // The dark of the window's backdrop turns into the game's sky while the window breaks.
  sky.style.transition = `opacity ${SCATTER_MS}ms ease`;
  // The loader rises among the flying pieces and is whole by the time they are stars.
  loader.classList.add('demo-burst-loader-rise');
  requestAnimationFrame(() => (sky.style.opacity = '1'));

  const dispose = (): void => {
    alive = false;
    cancelAnimationFrame(frame);
    root.remove();
  };

  return {
    settled: wait(SCATTER_MS),
    warp: () => new Promise<void>((done) => (mode = { kind: 'warp', start: performance.now(), done })),
    gather: () =>
      new Promise<void>((done) => {
        sky.style.transition = `opacity ${GATHER_MS}ms ease`;
        sky.style.opacity = '0';
        // Off the rise's held last frame first, so the fade can take it.
        loader.classList.remove('demo-burst-loader-rise');
        loader.style.opacity = '1';
        void loader.offsetWidth;
        loader.style.transition = `opacity ${GATHER_MS / 2}ms ease`;
        loader.style.opacity = '0';
        mode = {
          kind: 'gather',
          start: performance.now(),
          done: () => {
            done();
            // The real window is shown under the last frame of the mosaic; then the layer goes.
            requestAnimationFrame(dispose);
          },
        };
      }),
    dispose,
  };
}
