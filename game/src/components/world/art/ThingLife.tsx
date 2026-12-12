import { useId, type ReactNode } from 'react';
import type { ArtShape } from '@/core/child/world/world';
import styles from './ThingLife.module.css';

/**
 * A little life over a thing's picture in «Мій світ»: smoke from a house and
 * its windows flickering, a lighthouse's beam, waves under a bridge, bubbles
 * in a dome, wind round a windmill, spray from a fountain… A layer of its own
 * over the picture (a raster from Kling or a drawn one), in the picture's box
 * of 100 × 100; only transform and opacity move. A flag, a tree or a kite
 * sways as a whole (`swayOf`).
 */
type Life = 'smoke' | 'windows' | 'beam' | 'waves' | 'bubbles' | 'wind' | 'spray' | 'sparkles' | 'snow' | 'bees' | 'signal' | 'exhaust' | 'lava' | 'glow';

const LIFE: Partial<Record<ArtShape, Life[]>> = {
  house: ['smoke', 'windows'],
  hut: ['smoke', 'windows'],
  ringhouse: ['smoke', 'windows'],
  barn: ['smoke'],
  factory: ['smoke', 'windows'],
  mine: ['smoke'],
  igloo: ['windows', 'snow'],
  cloudhouse: ['windows'],
  castle: ['windows', 'sparkles'],
  palace: ['windows', 'sparkles'],
  cloudpalace: ['windows', 'sparkles'],
  citydome: ['windows', 'sparkles'],
  clocktower: ['windows'],
  hangar: ['windows'],
  arena: ['sparkles'],
  crown: ['sparkles'],
  lighthouse: ['beam'],
  bridge: ['waves'],
  dome: ['bubbles'],
  greenhouse: ['bubbles'],
  observatory: ['sparkles'],
  tower: ['wind'],
  windmill: ['wind'],
  wheel: ['sparkles'],
  balloon: ['wind'],
  antenna: ['signal'],
  solar: ['sparkles'],
  spaceport: ['exhaust'],
  crystal: ['sparkles'],
  lamp: ['glow'],
  pinwheel: ['wind'],
  whirl: ['wind'],
  kite: ['wind'],
  geyser: ['spray'],
  fountain: ['spray'],
  snowman: ['snow'],
  fir: ['snow'],
  beehive: ['bees'],
  volcano: ['lava'],
  arch: ['sparkles'],
  statue: ['sparkles'],
  shell: ['sparkles'],
  panel: ['sparkles'],
  rock: ['sparkles'],
  rover: ['wind'],
  cloud: ['sparkles'],
  flower: ['sparkles'],
  mushroom: ['sparkles'],
};

/** Things that move as a whole: a flag or a tree sways on its foot, a cloud or a balloon floats. */
const SWAY: Partial<Record<ArtShape, 'sway' | 'float'>> = {
  flag: 'sway',
  kite: 'sway',
  tree: 'sway',
  fir: 'sway',
  flower: 'sway',
  wheat: 'sway',
  pinwheel: 'sway',
  balloon: 'float',
  cloud: 'float',
  cloudhouse: 'float',
  cloudpalace: 'float',
};

/** The class that moves the picture itself, if its shape moves as a whole. */
export const swayOf = (shape: ArtShape): string | undefined => {
  const how = SWAY[shape];
  return how && styles[how];
};

/** `-1.3s`: each copy starts at its own point of the loop, so a row of cards never moves in step. */
const at = (s: number) => ({ animationDelay: `${-s}s` });

const draw = (glow: string): Record<Life, ReactNode> => ({
  smoke: (
    <g className={styles.smoke}>
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={62} cy={18} r={5 + i} style={at(i * 0.9)} />
      ))}
    </g>
  ),
  windows: (
    <g className={styles.windows}>
      <circle cx={42} cy={58} r={10} fill={glow} style={at(0)} />
      <circle cx={60} cy={56} r={9} fill={glow} style={at(1.1)} />
    </g>
  ),
  beam: (
    <g className={styles.beam}>
      <path d="M50 22 L96 12 L96 30 Z" />
      <circle cx={50} cy={22} r={8} fill={glow} className={styles.lamp} />
    </g>
  ),
  waves: (
    <g className={styles.waves}>
      {[0, 1].map((i) => (
        <path key={i} d="M-20 86 q7.5 -5 15 0 t15 0 t15 0 t15 0 t15 0 t15 0 t15 0 t15 0 t15 0" style={{ ...at(i * 1.1), transform: `translateY(${i * 6}px)` }} />
      ))}
    </g>
  ),
  bubbles: (
    <g className={styles.bubbles}>
      {[30, 48, 64, 74].map((x, i) => (
        <circle key={x} cx={x} cy={64} r={1.8 + (i % 2)} style={at(i * 0.8)} />
      ))}
    </g>
  ),
  wind: (
    <g className={styles.wind}>
      <path d="M6 34 q14 -6 28 0 t26 -2" style={at(0)} />
      <path d="M60 58 q12 -5 24 0 t14 -2" style={at(1.2)} />
      <path d="M14 72 q10 -4 20 0" style={at(2.1)} />
    </g>
  ),
  spray: (
    <g className={styles.spray}>
      {[-10, -4, 3, 9].map((dx, i) => (
        <circle key={dx} cx={50 + dx} cy={30} r={2} style={at(i * 0.35)} />
      ))}
    </g>
  ),
  sparkles: (
    <g className={styles.sparkles}>
      {[
        [20, 24, 4],
        [80, 34, 3],
        [70, 12, 2.6],
        [26, 70, 2.4],
      ].map(([x, y, s], i) => (
        <path key={i} d={`M${x} ${y - s}L${x + s * 0.25} ${y - s * 0.25}L${x + s} ${y}L${x + s * 0.25} ${y + s * 0.25}L${x} ${y + s}L${x - s * 0.25} ${y + s * 0.25}L${x - s} ${y}L${x - s * 0.25} ${y - s * 0.25}Z`} style={at(i * 0.7)} />
      ))}
    </g>
  ),
  snow: (
    <g className={styles.snow}>
      {[16, 34, 58, 82].map((x, i) => (
        <circle key={x} cx={x} cy={4} r={1.6} style={at(i * 0.9)} />
      ))}
    </g>
  ),
  bees: (
    <g className={styles.bees}>
      {[0, 1].map((i) => (
        <g key={i} className={styles.bee} style={at(i * 1.4)}>
          <circle cx={78} cy={40} r={2.4} />
        </g>
      ))}
    </g>
  ),
  signal: (
    <g className={styles.signal}>
      <circle cx={50} cy={14} r={2.6} className={styles.blink} />
      {[0, 1].map((i) => (
        <circle key={i} cx={50} cy={14} r={8} className={styles.ring} style={at(i * 0.9)} />
      ))}
    </g>
  ),
  exhaust: (
    <g className={styles.exhaust}>
      <ellipse cx={50} cy={80} rx={8} ry={11} fill={glow} />
    </g>
  ),
  lava: (
    <g className={styles.smoke}>
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={50} cy={20} r={5 + i} style={at(i * 0.9)} className={styles.ash} />
      ))}
    </g>
  ),
  glow: (
    <g className={styles.windows}>
      <circle cx={50} cy={30} r={16} fill={glow} style={at(0)} />
    </g>
  ),
});

/** The life of a thing of shape `shape`, laid over its picture (the parent is `position: relative`). */
export function ThingLife({ shape }: { shape: ArtShape }) {
  const id = `life${useId().replace(/:/g, '')}`;
  const life = LIFE[shape];
  if (!life) return null;
  const parts = draw(`url(#${id})`);
  return (
    <svg className={styles.life} viewBox="0 0 100 100" aria-hidden focusable={false}>
      {/* A soft warm light that fades to nothing at its edge (no blur filter: it would be redone every frame). */}
      <defs>
        <radialGradient id={id}>
          <stop offset="0" stopColor="#fff1b8" stopOpacity="1" />
          <stop offset="0.45" stopColor="#ffd56b" stopOpacity="0.6" />
          <stop offset="1" stopColor="#ffb347" stopOpacity="0" />
        </radialGradient>
      </defs>
      {life.map((kind) => (
        <g key={kind}>{parts[kind]}</g>
      ))}
    </svg>
  );
}
