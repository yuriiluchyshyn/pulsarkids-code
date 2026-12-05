/**
 * A star that flies into the main button (`[data-cue-target]`): every 5–7 seconds one small star leaves the sky on a
 * curve, touches the button's edge, breaks into a few golden sparks, and the button glows once. Motion the eye
 * follows by itself, so the button is found without a word pointing at it.
 *
 * It never gets in the way: nothing to tap (the layer takes no pointer), only `transform` and `opacity` move
 * (`docs/architecture/game-code-implementation/browser-support.md`), and it rests while the button is off the screen,
 * while the tab is hidden, while a field has the focus, and always for a visitor who asked for less motion.
 */

const SPARKS = 8;
const FLIGHT_MS = 1100;
const SPARK_MS = 450;

export function wireCue(): void {
  const target = document.querySelector<HTMLElement>('[data-cue-target]');
  if (!target || typeof target.animate !== 'function') return;
  const still = window.matchMedia('(prefers-reduced-motion: reduce)');

  let seen = false;
  new IntersectionObserver(([entry]) => (seen = entry.isIntersecting), { threshold: 0.6 }).observe(target);

  const layer = document.createElement('div');
  layer.className = 'cue-layer';
  layer.setAttribute('aria-hidden', 'true');
  document.body.append(layer);

  const resting = (): boolean => still.matches || document.hidden || !seen || document.activeElement instanceof HTMLInputElement;

  const next = (): void => {
    window.setTimeout(() => {
      if (!resting()) fly(layer, target);
      next();
    }, 5000 + Math.random() * 2000);
  };
  next();
}

/** One flight: from a point of the sky above and to the side, along a curve, to the nearest edge of the button. */
function fly(layer: HTMLElement, target: HTMLElement): void {
  const box = target.getBoundingClientRect();
  const fromRight = Math.random() < 0.6;
  const start = {
    x: fromRight ? Math.min(window.innerWidth - 24, box.right + 80 + Math.random() * 160) : Math.max(24, box.left - 60 - Math.random() * 120),
    y: Math.max(16, box.top - 160 - Math.random() * 140),
  };
  // Where it lands: the button's upper edge, a little off its middle towards where it came from.
  const end = { x: box.left + box.width * (fromRight ? 0.7 : 0.3), y: box.top + 4 };
  // The curve's handle: above the straight line, so the star arcs down onto the button.
  const handle = { x: (start.x + end.x) / 2 + (fromRight ? 40 : -40), y: Math.min(start.y, end.y) - 60 };

  const star = document.createElement('i');
  star.className = 'cue-star';
  layer.append(star);
  const steps = 14;
  const frames: Keyframe[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = (1 - t) ** 2 * start.x + 2 * (1 - t) * t * handle.x + t ** 2 * end.x;
    const y = (1 - t) ** 2 * start.y + 2 * (1 - t) * t * handle.y + t ** 2 * end.y;
    frames.push({ transform: `translate(${x}px, ${y}px) scale(${0.6 + 0.5 * t}) rotate(${t * 180}deg)`, opacity: Math.min(1, t * 4) });
  }
  star.animate(frames, { duration: FLIGHT_MS, easing: 'cubic-bezier(0.45, 0, 0.75, 1)' }).finished.then(
    () => {
      star.remove();
      burst(layer, end);
      target.classList.remove('cue-hit');
      void target.offsetWidth; // the glow runs again even when the class was just there
      target.classList.add('cue-hit');
    },
    () => star.remove(),
  );
}

/** The star breaks into sparks that fly apart and fade. */
function burst(layer: HTMLElement, at: { x: number; y: number }): void {
  for (let i = 0; i < SPARKS; i++) {
    const spark = document.createElement('i');
    spark.className = 'cue-spark';
    layer.append(spark);
    const angle = (Math.PI * 2 * i) / SPARKS + Math.random() * 0.4;
    const reach = 18 + Math.random() * 16;
    const from = `translate(${at.x}px, ${at.y}px) scale(1)`;
    const to = `translate(${at.x + Math.cos(angle) * reach}px, ${at.y + Math.sin(angle) * reach}px) scale(0.3)`;
    spark.animate([{ transform: from, opacity: 1 }, { transform: to, opacity: 0 }], { duration: SPARK_MS, easing: 'ease-out' }).finished.then(
      () => spark.remove(),
      () => spark.remove(),
    );
  }
}
