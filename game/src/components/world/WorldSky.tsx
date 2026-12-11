import { useMemo } from 'react';
import { cn } from '@/core/utils/cn';
import styles from './WorldSky.module.css';

/** The sky is drawn on a tall phone-shaped field and cut to the screen (`slice`). */
const W = 400;
const H = 800;
/** The Milky Way crosses the sky from the top right to the bottom left. */
const BAND_ANGLE = -62;

/** The same sky every time: a small seeded random. */
function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface Star {
  x: number;
  y: number;
  r: number;
  o: number;
  tint: string;
  twinkle?: number;
}

const TINTS = ['#ffffff', '#ffffff', '#ffffff', '#dbe4ff', '#e9d5ff', '#fff4d6'];

function makeSky() {
  const rnd = seeded(20261211);
  const gauss = () => Math.sqrt(-2 * Math.log(rnd() + 1e-9)) * Math.cos(2 * Math.PI * rnd());
  const tint = () => TINTS[Math.floor(rnd() * TINTS.length)];

  // Stars all over the sky, a few of them bright and a few that twinkle.
  const field: Star[] = Array.from({ length: 300 }, (_, i) => {
    const big = rnd() < 0.05;
    // About one star in three twinkles, each at its own pace — a touch bigger than the rest, so it is seen.
    const twinkle = i % 3 === 0 ? 1.6 + rnd() * 3.4 : undefined;
    return {
      x: rnd() * W,
      y: rnd() * H,
      r: big ? 0.42 + rnd() * 0.22 : twinkle ? 0.3 + rnd() * 0.18 : 0.14 + rnd() * 0.22,
      o: big || twinkle ? 0.75 : 0.3 + rnd() * 0.4,
      tint: tint(),
      twinkle,
    };
  });

  // The Milky Way's own stars: thick along its middle, thinning out to its edges.
  const band: Star[] = Array.from({ length: 700 }, () => ({
    x: (rnd() - 0.5) * 1100,
    y: gauss() * 34,
    r: 0.12 + rnd() ** 4 * 0.45,
    o: 0.2 + rnd() * 0.45,
    tint: tint(),
  }));

  // Glowing clouds along the band, and the dark dust lanes through them.
  const clouds = Array.from({ length: 22 }, (_, i) => ({
    x: -560 + i * 52 + (rnd() - 0.5) * 60,
    y: gauss() * 14,
    rx: 50 + rnd() * 80,
    ry: 14 + rnd() * 20,
    fill: ['#7c6bd6', '#8a7ad8', '#9d8fe0', '#b3a6e6', '#8f9bd9'][Math.floor(rnd() * 5)],
    o: 0.06 + rnd() * 0.1,
  }));
  const dust = Array.from({ length: 9 }, (_, i) => ({
    x: -480 + i * 120 + (rnd() - 0.5) * 50,
    y: (rnd() - 0.5) * 14,
    rx: 50 + rnd() * 70,
    ry: 3 + rnd() * 4,
    rot: (rnd() - 0.5) * 14,
  }));

  // A handful of four-point sparkles.
  const sparkles = Array.from({ length: 9 }, () => ({ x: rnd() * W, y: rnd() * H, s: 1.1 + rnd() * 1.3, o: 0.25 + rnd() * 0.3 }));
  return { field, band, clouds, dust, sparkles };
}

const sparkle = (s: number) => `M0 ${-s}L${s * 0.22} ${-s * 0.22}L${s} 0L${s * 0.22} ${s * 0.22}L0 ${s}L${-s * 0.22} ${s * 0.22}L${-s} 0L${-s * 0.22} ${-s * 0.22}Z`;

/**
 * The sky behind «Мій світ»: deep space, the Milky Way across it and stars,
 * some of them twinkling. A fixed layer of its own drawn once; only the
 * twinkles move, and only by opacity.
 */
export function WorldSky({ className }: { className?: string }) {
  const sky = useMemo(makeSky, []);
  return (
    <svg className={className ? `${styles.sky} ${className}` : styles.sky} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" aria-hidden>
      <defs>
        <linearGradient id="wk-sky-deep" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0c0b28" />
          <stop offset="0.45" stopColor="#15123b" />
          <stop offset="1" stopColor="#241a52" />
        </linearGradient>
        <linearGradient id="wk-sky-band" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6d4fd8" stopOpacity="0" />
          <stop offset="0.5" stopColor="#7d69d8" stopOpacity="0.16" />
          <stop offset="1" stopColor="#6d4fd8" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="wk-sky-core" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#efe9ff" stopOpacity="0.16" />
          <stop offset="0.4" stopColor="#d9ccff" stopOpacity="0.07" />
          <stop offset="1" stopColor="#c4b5fd" stopOpacity="0" />
        </radialGradient>
        <filter id="wk-sky-soft" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="18" />
        </filter>
        <filter id="wk-sky-dust" x="-50%" y="-200%" width="200%" height="500%">
          <feGaussianBlur stdDeviation="4" />
        </filter>
        <filter id="wk-sky-nebula" x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="34" />
        </filter>
        <filter id="wk-sky-glow" x="-200%" y="-200%" width="500%" height="500%">
          <feGaussianBlur stdDeviation="1" />
        </filter>
      </defs>

      <rect width={W} height={H} fill="url(#wk-sky-deep)" />

      {/* A light violet nebula: a few big soft clouds here and there. */}
      <g filter="url(#wk-sky-nebula)">
        <ellipse cx={330} cy={150} rx={120} ry={70} fill="#7c5cd6" opacity={0.22} />
        <ellipse cx={360} cy={230} rx={80} ry={50} fill="#a78bfa" opacity={0.14} />
        <ellipse cx={40} cy={330} rx={110} ry={80} fill="#6d4fc4" opacity={0.2} />
        <ellipse cx={80} cy={420} rx={70} ry={50} fill="#9b7be8" opacity={0.12} />
        <ellipse cx={300} cy={600} rx={130} ry={80} fill="#6a4cc0" opacity={0.18} />
        <ellipse cx={120} cy={720} rx={110} ry={60} fill="#8b6fe0" opacity={0.14} />
      </g>

      {/* The Milky Way. */}
      <g transform={`translate(${W / 2} ${H / 2}) rotate(${BAND_ANGLE})`}>
        <rect x={-600} y={-140} width={1200} height={280} fill="url(#wk-sky-band)" />
        <g filter="url(#wk-sky-soft)">
          {sky.clouds.map((c, i) => (
            <ellipse key={i} cx={c.x} cy={c.y} rx={c.rx} ry={c.ry} fill={c.fill} opacity={c.o} />
          ))}
          <ellipse cx={40} cy={0} rx={190} ry={34} fill="url(#wk-sky-core)" />
        </g>
        <g fill="#0b0a24" opacity="0.3" filter="url(#wk-sky-dust)">
          {sky.dust.map((d, i) => (
            <ellipse key={i} cx={d.x} cy={d.y} rx={d.rx} ry={d.ry} transform={`rotate(${d.rot} ${d.x} ${d.y})`} />
          ))}
        </g>
        {sky.band.map((s, i) => (
          <circle key={i} cx={s.x} cy={s.y} r={s.r} fill={s.tint} opacity={s.o} />
        ))}
      </g>

      {/* Stars all over; the bright ones with a soft halo. */}
      {sky.field.map((s, i) => (
        <g key={i} className={s.twinkle ? cn(styles.twinkle, i % 6 === 0 && styles.always) : undefined} style={s.twinkle ? { animationDuration: `${s.twinkle}s`, animationDelay: `${-s.twinkle * (i % 5) * 0.2}s` } : undefined}>
          {s.r > 0.42 && <circle cx={s.x} cy={s.y} r={s.r * 2.2} fill={s.tint} opacity={0.18} filter="url(#wk-sky-glow)" />}
          <circle cx={s.x} cy={s.y} r={s.r} fill={s.tint} opacity={s.o} />
        </g>
      ))}

      {sky.sparkles.map((p, i) => (
        <path key={i} d={sparkle(p.s)} transform={`translate(${p.x} ${p.y})`} fill="#e4dcff" opacity={p.o} className={styles.twinkle}
          style={{ animationDuration: `${3 + (i % 4)}s`, animationDelay: `${-i * 0.7}s` }} />
      ))}
    </svg>
  );
}
