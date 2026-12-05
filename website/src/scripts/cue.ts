/**
 * A falling star that hits what to tap (`[data-cue-target]`): every 5–7 seconds a shooting star — drawn like the
 * comets of the background sky (sky.css), at their angle, falling from the right to the left — flies straight
 * into the main button, or, when no main button is in sight, into a galaxy card. On the hit it breaks into small
 * shards that fly off away from the target, sparks fly off every side of it, and the target flares up brighter than its own pulse.
 *
 * It never gets in the way: nothing to tap (the layer takes no pointer), only `transform` and `opacity` move
 * (`docs/architecture/game-code-implementation/browser-support.md`), and it rests while no target is in sight, while
 * the tab is hidden, while a field has the focus, and always for a visitor who asked for less motion.
 */
import { DEMO_OPEN } from './demo.ts';

/** The angle of the background comets (sky.css, `.comets b`), down and to the left. */
const ANGLE = (28 * Math.PI) / 180;
const SHARDS = 22;
const SPARKS = 18;
const FLIGHT_MS = 900;
const SHARD_MS = 650;

export function wireCue(): void {
  const targets = Array.from(document.querySelectorAll<HTMLElement>('[data-cue-target]'));
  if (!targets.length || typeof targets[0].animate !== 'function') return;
  const still = window.matchMedia('(prefers-reduced-motion: reduce)');

  const inSight = new Set<HTMLElement>();
  const watch = new IntersectionObserver(
    (entries) => entries.forEach((entry) => (entry.isIntersecting ? inSight.add(entry.target as HTMLElement) : inSight.delete(entry.target as HTMLElement))),
    { threshold: 0.6 },
  );
  targets.forEach((target) => watch.observe(target));

  const layer = document.createElement('div');
  layer.className = 'cue-layer';
  layer.setAttribute('aria-hidden', 'true');
  document.body.append(layer);

  // …and while the demo's email field is open (`demo.ts`).
  const resting = (): boolean => still.matches || document.hidden || document.activeElement instanceof HTMLInputElement || document.documentElement.classList.contains(DEMO_OPEN);
  // A main button in sight is always the one; otherwise any card in sight.
  const pick = (): HTMLElement | undefined => {
    const seen = targets.filter((target) => inSight.has(target));
    const buttons = seen.filter((target) => target.classList.contains('btn'));
    const from = buttons.length ? buttons : seen;
    return from[Math.floor(Math.random() * from.length)];
  };

  const next = (): void => {
    window.setTimeout(() => {
      const target = resting() ? undefined : pick();
      if (target) fly(layer, target);
      next();
    }, 5000 + Math.random() * 2000);
  };
  next();
}

/** One flight: a straight fall at the comets' angle onto the upper edge of the target. */
function fly(layer: HTMLElement, target: HTMLElement): void {
  const box = target.getBoundingClientRect();
  const end = { x: box.left + box.width * (0.3 + Math.random() * 0.4), y: box.top + 2 };
  const reach = Math.min(420, Math.max(220, end.y / Math.sin(ANGLE)));
  const start = { x: end.x + Math.cos(ANGLE) * reach, y: end.y - Math.sin(ANGLE) * reach };
  const at = (p: { x: number; y: number }) => `translate(${p.x}px, ${p.y}px) rotate(152deg)`;

  const star = document.createElement('i');
  star.className = 'cue-star';
  layer.append(star);
  star
    .animate(
      [
        { transform: at(start), opacity: 0 },
        { opacity: 1, offset: 0.15 },
        { transform: at(end), opacity: 1 },
      ],
      { duration: FLIGHT_MS, easing: 'cubic-bezier(0.5, 0, 0.9, 0.6)' },
    )
    .finished.then(
      () => {
        star.remove();
        shatter(layer, end);
        sparkle(layer, target.getBoundingClientRect());
        target.classList.remove('cue-hit');
        void target.offsetWidth; // the flare runs again even when the class was just there
        target.classList.add('cue-hit');
        // Taken off again, so the button goes back to its own breathing.
        window.setTimeout(() => target.classList.remove('cue-hit'), 1100);
      },
      () => star.remove(),
    );
}

/** The star breaks into shards that fly off upwards and to the sides — away from the target — and fade. */
function shatter(layer: HTMLElement, at: { x: number; y: number }): void {
  for (let i = 0; i < SHARDS; i++) {
    const shard = document.createElement('i');
    shard.className = 'cue-shard';
    layer.append(shard);
    // Spread over the upper half, leaning the way the star was going (to the left).
    const angle = Math.PI + (Math.PI * (i + 0.5)) / SHARDS + (Math.random() - 0.5) * 0.3;
    const reach = 50 + Math.random() * 70;
    const dx = Math.cos(angle) * reach - 10;
    const dy = Math.sin(angle) * reach;
    const spin = (Math.random() - 0.5) * 540;
    shard
      .animate(
        [
          { transform: `translate(${at.x}px, ${at.y}px) rotate(0deg) scale(1)`, opacity: 1 },
          { transform: `translate(${at.x + dx}px, ${at.y + dy}px) rotate(${spin * 0.7}deg) scale(0.8)`, opacity: 0.9, offset: 0.6 },
          { transform: `translate(${at.x + dx * 1.15}px, ${at.y + dy + 14}px) rotate(${spin}deg) scale(0.3)`, opacity: 0 },
        ],
        { duration: SHARD_MS + Math.random() * 200, easing: 'cubic-bezier(0.2, 0.7, 0.4, 1)' },
      )
      .finished.then(
        () => shard.remove(),
        () => shard.remove(),
      );
  }
}

/** A ring of small sparks off every side of the target: each leaves a point of its edge and flies straight out. */
function sparkle(layer: HTMLElement, box: DOMRect): void {
  const cx = box.left + box.width / 2;
  const cy = box.top + box.height / 2;
  for (let i = 0; i < SPARKS; i++) {
    const spark = document.createElement('i');
    spark.className = 'cue-spark';
    layer.append(spark);
    const angle = (Math.PI * 2 * i) / SPARKS + (Math.random() - 0.5) * 0.25;
    const ux = Math.cos(angle);
    const uy = Math.sin(angle);
    // Where the ray from the middle meets the edge (the button is a wide pill: an ellipse is close enough).
    const from = { x: cx + ux * (box.width / 2), y: cy + uy * (box.height / 2) };
    const reach = 28 + Math.random() * 34;
    const to = { x: from.x + ux * reach, y: from.y + uy * reach };
    spark
      .animate(
        [
          { transform: `translate(${from.x}px, ${from.y}px) scale(1)`, opacity: 0 },
          { opacity: 1, offset: 0.2 },
          { transform: `translate(${to.x}px, ${to.y}px) scale(0.2)`, opacity: 0 },
        ],
        { duration: 800 + Math.random() * 300, delay: Math.random() * 120, easing: 'cubic-bezier(0.2, 0.7, 0.4, 1)' },
      )
      .finished.then(
        () => spark.remove(),
        () => spark.remove(),
      );
  }
}
