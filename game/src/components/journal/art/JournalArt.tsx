import type { ReactNode } from 'react';

/**
 * The drawings of the journal games (`art:<id>` in a game's data): the weather — the Sun,
 * the Moon, clouds, rain, snow, hail — and the things to wear that have no emoji (a hat
 * with a pompom, rubber boots, a light-reflector). One 64 × 64 box each, flat colours that
 * read on every theme. A new drawing is a new entry here; a game names it by its id.
 */

const SUN = '#facc15';
const SUN_EDGE = '#f59e0b';
const CLOUD = '#f1f5f9';
const CLOUD_EDGE = '#94a3b8';
const DARK_CLOUD = '#cbd5e1';
const RAIN = '#3b82f6';
const MOON = '#fde68a';
const MOON_EDGE = '#eab308';

const rays = (cx: number, cy: number, r1: number, r2: number, n = 8) =>
  Array.from({ length: n }, (_, i) => {
    const a = (i * 2 * Math.PI) / n;
    return <line key={i} x1={cx + Math.cos(a) * r1} y1={cy + Math.sin(a) * r1} x2={cx + Math.cos(a) * r2} y2={cy + Math.sin(a) * r2} stroke={SUN_EDGE} strokeWidth="3.5" strokeLinecap="round" />;
  });

const cloud = (dx = 0, dy = 0, fill = CLOUD) => (
  <path
    transform={`translate(${dx} ${dy})`}
    d="M18 48h30a10 10 0 0 0 0-20 14 14 0 0 0-26-4 11 11 0 0 0-4 24z"
    fill={fill}
    stroke={CLOUD_EDGE}
    strokeWidth="2.5"
    strokeLinejoin="round"
  />
);

const moon = (dx = 0, dy = 0, s = 1) => (
  <path transform={`translate(${dx} ${dy}) scale(${s})`} d="M40 10a22 22 0 1 0 14 34A18 18 0 0 1 40 10z" fill={MOON} stroke={MOON_EDGE} strokeWidth="2.5" strokeLinejoin="round" />
);

const star = (x: number, y: number, r = 2.2) => <path d={`M${x} ${y - r * 2}l${r * 0.6} ${r * 1.4} ${r * 1.4} ${r * 0.6}-${r * 1.4} ${r * 0.6}-${r * 0.6} ${r * 1.4}-${r * 0.6}-${r * 1.4}-${r * 1.4}-${r * 0.6} ${r * 1.4}-${r * 0.6}z`} fill="#fef9c3" />;

const drops = (color: string) =>
  [16, 28, 40].map((x, i) => <path key={x} d={`M${x + 2} ${50 + (i % 2) * 3}l-3 7`} stroke={color} strokeWidth="3.5" strokeLinecap="round" />);

const flake = (x: number, y: number) => (
  <g stroke="#60a5fa" strokeWidth="2" strokeLinecap="round">
    <line x1={x - 4} y1={y} x2={x + 4} y2={y} />
    <line x1={x - 2} y1={y - 3.5} x2={x + 2} y2={y + 3.5} />
    <line x1={x + 2} y1={y - 3.5} x2={x - 2} y2={y + 3.5} />
  </g>
);

const ART: Record<string, ReactNode> = {
  sun: (
    <>
      {rays(32, 32, 19, 27)}
      <circle cx="32" cy="32" r="14" fill={SUN} stroke={SUN_EDGE} strokeWidth="2.5" />
    </>
  ),
  sunrise: (
    <>
      {rays(32, 42, 17, 24, 10).filter((_, i) => i >= 5 || i === 0)}
      <path d="M16 42a16 16 0 0 1 32 0z" fill={SUN} stroke={SUN_EDGE} strokeWidth="2.5" strokeLinejoin="round" />
      <line x1="6" y1="43" x2="58" y2="43" stroke="#f97316" strokeWidth="3" strokeLinecap="round" />
      <path d="M32 58v-9m-4 4 4-4 4 4" stroke="#f97316" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </>
  ),
  moon: (
    <>
      {moon(-4, 4)}
      {star(50, 14)}
      {star(54, 34, 1.6)}
    </>
  ),
  cloud: (
    <>
      {cloud(-6, -10, DARK_CLOUD)}
      {cloud(2, 2)}
    </>
  ),
  sunCloud: (
    <>
      {rays(24, 22, 13, 19)}
      <circle cx="24" cy="22" r="10" fill={SUN} stroke={SUN_EDGE} strokeWidth="2.5" />
      {cloud(4, 4)}
    </>
  ),
  moonCloud: (
    <>
      {moon(-10, -4, 0.8)}
      {star(48, 10, 1.8)}
      {cloud(4, 4)}
    </>
  ),
  rain: (
    <>
      {cloud(0, -10, DARK_CLOUD)}
      {drops(RAIN)}
    </>
  ),
  snow: (
    <>
      {cloud(0, -10)}
      {flake(18, 52)}
      {flake(32, 57)}
      {flake(46, 52)}
    </>
  ),
  hail: (
    <>
      {cloud(0, -10, DARK_CLOUD)}
      {[
        [17, 52],
        [31, 57],
        [45, 51],
        [24, 60],
      ].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="3.6" fill="#e0f2fe" stroke="#38bdf8" strokeWidth="2" />
      ))}
    </>
  ),
  noFall: (
    <>
      {cloud(0, -8)}
      <circle cx="46" cy="48" r="11" fill="#22c55e" />
      <path d="M40.5 48l4 4 7-8" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </>
  ),
  thermometer: (
    <>
      <rect x="26" y="6" width="12" height="40" rx="6" fill="#fff" stroke="#64748b" strokeWidth="2.5" />
      <rect x="29.5" y="22" width="5" height="26" rx="2.5" fill="#ef4444" />
      <circle cx="32" cy="50" r="9" fill="#ef4444" stroke="#64748b" strokeWidth="2.5" />
    </>
  ),

  // ---- What to wear ----
  thermal: (
    <>
      <path d="M22 10h20l12 8-5 9-5-3v30H20V24l-5 3-5-9z" fill="#fca5a5" stroke="#b91c1c" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M20 30h24M20 38h24M20 46h24" stroke="#fecaca" strokeWidth="3" />
    </>
  ),
  sweater: (
    <>
      <path d="M22 10h20l14 9-4 12-8-4v27H20V27l-8 4-4-12z" fill="#a78bfa" stroke="#6d28d9" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M20 34l6 5 6-5 6 5 6-5" stroke="#ede9fe" strokeWidth="2.5" fill="none" strokeLinejoin="round" />
      <path d="M26 10a6 5 0 0 0 12 0" fill="none" stroke="#6d28d9" strokeWidth="2.5" />
    </>
  ),
  longSleeve: (
    <path d="M23 10h18l13 9-4 26-6-1-2-17v27H22V27l-2 17-6 1-4-26z" fill="#5eead4" stroke="#0f766e" strokeWidth="2.5" strokeLinejoin="round" />
  ),
  hoodie: (
    <>
      <path d="M22 14c0-8 20-8 20 0l12 7-4 12-6-3v24H20V30l-6 3-4-12z" fill="#93c5fd" stroke="#1d4ed8" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M26 14c2 6 10 6 12 0" fill="none" stroke="#1d4ed8" strokeWidth="2.5" />
      <rect x="25" y="40" width="14" height="7" rx="2" fill="#bfdbfe" stroke="#1d4ed8" strokeWidth="2" />
    </>
  ),
  raincoat: (
    <>
      <path d="M32 6c-9 0-12 7-12 13l-8 33h40l-8-33c0-6-3-13-12-13z" fill="#facc15" stroke="#a16207" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M25 18a7 7 0 0 1 14 0" fill="#fef08a" stroke="#a16207" strokeWidth="2" />
      <line x1="32" y1="26" x2="32" y2="52" stroke="#a16207" strokeWidth="2" />
      {[32, 40].map((y) => (
        <circle key={y} cx="35" cy={y} r="1.6" fill="#a16207" />
      ))}
    </>
  ),
  snowPants: (
    <>
      <path d="M18 8h28l4 46H36l-4-26-4 26H14z" fill="#38bdf8" stroke="#0369a1" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M20 8l-2-4M44 8l2-4" stroke="#0369a1" strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  warmHat: (
    <>
      <circle cx="32" cy="12" r="6" fill="#fff" stroke="#be185d" strokeWidth="2.5" />
      <path d="M12 44c0-16 9-26 20-26s20 10 20 26z" fill="#f472b6" stroke="#be185d" strokeWidth="2.5" strokeLinejoin="round" />
      <rect x="10" y="42" width="44" height="12" rx="5" fill="#fbcfe8" stroke="#be185d" strokeWidth="2.5" />
      <path d="M16 54v6M48 54v6" stroke="#be185d" strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  hat: (
    <>
      <path d="M12 44c0-16 9-26 20-26s20 10 20 26z" fill="#fb923c" stroke="#c2410c" strokeWidth="2.5" strokeLinejoin="round" />
      <rect x="10" y="42" width="44" height="11" rx="5" fill="#fed7aa" stroke="#c2410c" strokeWidth="2.5" />
    </>
  ),
  lightHat: (
    <>
      <path d="M14 44c0-14 8-22 18-22s18 8 18 22z" fill="#a5b4fc" stroke="#4338ca" strokeWidth="2.5" strokeLinejoin="round" />
      <rect x="13" y="42" width="38" height="7" rx="3.5" fill="#c7d2fe" stroke="#4338ca" strokeWidth="2.5" />
    </>
  ),
  balaclava: (
    <>
      <path d="M32 6c-13 0-20 10-20 24v20c0 6 9 10 20 10s20-4 20-10V30c0-14-7-24-20-24z" fill="#64748b" stroke="#334155" strokeWidth="2.5" />
      <rect x="18" y="24" width="28" height="13" rx="6.5" fill="#fde7d6" stroke="#334155" strokeWidth="2" />
      <circle cx="26" cy="30.5" r="2" fill="#334155" />
      <circle cx="38" cy="30.5" r="2" fill="#334155" />
    </>
  ),
  rainBoots: (
    <>
      <path d="M10 10h14v34h14c4 0 6 3 6 6v4H10z" fill="#facc15" stroke="#a16207" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M34 14h14v30h6c2 0 4 2 4 5v5H34z" fill="#fde047" stroke="#a16207" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M10 50h34M34 50h24" stroke="#a16207" strokeWidth="2.5" />
    </>
  ),
  reflector: (
    <>
      <path d="M32 4v12" stroke="#64748b" strokeWidth="2.5" />
      <circle cx="32" cy="38" r="20" fill="#fef08a" stroke="#ca8a04" strokeWidth="2.5" />
      <path d="M18 30h28M15 38h34M18 46h28" stroke="#fde047" strokeWidth="4" />
      <path d="M44 14l6-6M52 22l7-2M46 6l1-5" stroke="#facc15" strokeWidth="2.5" strokeLinecap="round" />
    </>
  ),
};

/** Is there a drawing of this id? */
export const hasJournalArt = (id: string): boolean => id in ART;

/**
 * A drawing of the set, in its 64 × 64 box; sized by `className` — or, inside another
 * drawing, placed in the box `at` gives (that drawing's units).
 */
export function JournalArt({ id, className, at }: { id: string; className?: string; at?: { x: number; y: number; size: number } }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden {...(at ? { x: at.x, y: at.y, width: at.size, height: at.size } : {})}>
      {ART[id]}
    </svg>
  );
}
