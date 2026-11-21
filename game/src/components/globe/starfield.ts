/**
 * Small stars flying behind the 3D globe (version 2; the owner, 2026-11-21: «на фоні глобуса летіли маленькі
 * зірки»). Plain canvas 2D: a few layers of stars drifting slowly at their own depth (nearer — bigger, brighter,
 * faster), twinkling, and now and then a shooting star. With «reduce motion» asked by the device the stars only
 * stand and twinkle softly — nothing crosses the sky.
 */

interface Star {
  x: number;
  y: number;
  /** 0.25 — far, 1 — near. */
  depth: number;
  phase: number;
  colour: string;
}

interface Shooting {
  x: number;
  y: number;
  dx: number;
  dy: number;
  born: number;
}

const COLOURS = ['#ffffff', '#ffffff', '#dbeafe', '#fef9c3', '#e0e7ff'];
/** Stars per 10 000 square pixels. */
const DENSITY = 6;
/** Pixels a second the nearest star moves. */
const SPEED = 14;
/** How long a shooting star lasts, and the pause between two (at random within it). */
const SHOT_MS = 900;
const SHOT_GAP = [4500, 9000] as const;

export interface Starfield {
  /** Draws one frame at `time` (ms, from `requestAnimationFrame`). */
  draw: (time: number) => void;
}

export function createStarfield(canvas: HTMLCanvasElement, still: boolean): Starfield {
  let stars: Star[] = [];
  let size = 0;
  let last = 0;
  let shot: Shooting | null = null;
  let nextShot = 0;

  const seed = (s: number) => {
    const count = Math.round(((s * s) / 10000) * DENSITY);
    stars = Array.from({ length: count }, () => ({
      x: Math.random() * s,
      y: Math.random() * s,
      depth: 0.25 + Math.random() * 0.75,
      phase: Math.random() * Math.PI * 2,
      colour: COLOURS[Math.floor(Math.random() * COLOURS.length)],
    }));
  };

  const draw = (time: number) => {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const s = canvas.clientWidth;
    if (!s) return;
    const dpr = window.devicePixelRatio || 1;
    if (s !== size) {
      size = s;
      canvas.width = Math.round(s * dpr);
      canvas.height = Math.round(s * dpr);
      seed(s);
    }
    const dt = last ? Math.min(0.1, (time - last) / 1000) : 0;
    last = time;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, s, s);
    for (const star of stars) {
      if (!still) {
        // Drifting left and a little down; what leaves one side comes back on the other.
        star.x -= SPEED * star.depth * dt;
        star.y += SPEED * 0.25 * star.depth * dt;
        if (star.x < -2) star.x += s + 4;
        if (star.y > s + 2) star.y -= s + 4;
      }
      const twinkle = 0.55 + 0.45 * Math.sin(time / (700 + 900 * (1 - star.depth)) + star.phase);
      ctx.globalAlpha = (0.5 + 0.5 * star.depth) * twinkle;
      ctx.fillStyle = star.colour;
      ctx.beginPath();
      ctx.arc(star.x, star.y, 0.45 + 1.25 * star.depth, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (still) return;
    if (!nextShot) nextShot = time + SHOT_GAP[0];
    if (!shot && time > nextShot) {
      const fromLeft = Math.random() < 0.5;
      shot = { x: fromLeft ? s * 0.1 : s * 0.9, y: s * (0.05 + Math.random() * 0.3), dx: (fromLeft ? 1 : -1) * s * 0.55, dy: s * 0.3, born: time };
    }
    if (shot) {
      const k = (time - shot.born) / SHOT_MS;
      if (k >= 1) {
        shot = null;
        nextShot = time + SHOT_GAP[0] + Math.random() * (SHOT_GAP[1] - SHOT_GAP[0]);
        return;
      }
      const hx = shot.x + shot.dx * k;
      const hy = shot.y + shot.dy * k;
      const tail = 0.18;
      const tx = hx - shot.dx * tail;
      const ty = hy - shot.dy * tail;
      const streak = ctx.createLinearGradient(tx, ty, hx, hy);
      const fade = Math.sin(Math.PI * k);
      streak.addColorStop(0, 'rgba(255,255,255,0)');
      streak.addColorStop(1, `rgba(255,255,255,${(0.85 * fade).toFixed(2)})`);
      ctx.strokeStyle = streak;
      ctx.lineWidth = 1.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.lineTo(hx, hy);
      ctx.stroke();
    }
  };

  return { draw };
}
