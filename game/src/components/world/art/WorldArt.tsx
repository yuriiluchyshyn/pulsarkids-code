import type { CSSProperties, ReactNode } from 'react';
import type { ArtShape, CreatureLook, PlanetId } from '@/core/child/world/world';
import type { StationGlyph } from '@/core/child/world/stations';
import { PLANET_STYLES } from './planetStyles';
import { drawShape } from './shapes';
import { drawGift } from './giftShapes';
import type { GiftShape } from '@/core/child/world/friendGifts';
import { Glyph } from './glyphs';
import { worldArt } from './thingPictures';

interface ArtProps {
  className?: string;
  style?: CSSProperties;
  /** Its size; `1em` by default, so it follows the font size like the pictograms it replaced. */
  size?: number | string;
}

const svgProps = (size: number | string = '1em', className?: string, style?: CSSProperties) => ({
  viewBox: '0 0 100 100',
  width: size,
  height: size,
  className,
  style: { display: 'inline-block', verticalAlign: 'bottom', overflow: 'visible', ...style },
  'aria-hidden': true as const,
  focusable: false as const,
});

/**
 * A building, a decoration, the spaceport or a station of planet `planet`, drawn in that planet's style.
 * With `id` its drawn picture is shown when there is one (a station's picture carries its emblem).
 */
export function ThingArt({ shape, planet, glyph, id, size = '1em', className, style }: ArtProps & { shape: ArtShape; planet: PlanetId; glyph?: StationGlyph; id?: string }) {
  const picture = id ? worldArt(planet, id) : null;
  if (picture) return <ArtPicture src={picture} size={size} className={className} style={style} />;
  const look = PLANET_STYLES[planet];
  return (
    <svg {...svgProps(size, className, style)}>
      {drawShape(shape, look)}
      {glyph && <Glyph glyph={glyph} cx={58} cy={68} size={26} />}
    </svg>
  );
}

function ArtPicture({ src, size = '1em', className, style }: ArtProps & { src: string }) {
  return (
    <img
      src={src}
      alt=""
      aria-hidden
      draggable={false}
      className={className}
      style={{ display: 'inline-block', verticalAlign: 'bottom', width: size, height: size, objectFit: 'contain', ...style }}
    />
  );
}

const OUT = 'rgba(15, 23, 42, 0.6)';
const line = { stroke: OUT, strokeWidth: 2, strokeLinejoin: 'round' as const };

/** The outline of a resident's body (feet on y = 94). */
const BODY: Record<CreatureLook['body'], string> = {
  blob: 'M 22 88 C 14 66 22 36 50 36 C 78 36 86 66 78 88 Z',
  round: 'M 50 34 A 28 28 0 1 1 49.9 34 Z',
  tall: 'M 32 88 C 28 60 30 26 50 26 C 70 26 72 60 68 88 Z',
  bean: 'M 26 86 C 18 64 26 34 52 36 C 76 38 82 58 74 74 C 68 88 40 94 26 86 Z',
  drop: 'M 50 22 C 62 40 78 54 78 70 A 28 22 0 0 1 22 70 C 22 54 38 40 50 22 Z',
  star: 'M 50 26 L 58 46 L 80 48 L 64 62 L 70 86 L 50 74 L 30 86 L 36 62 L 20 48 L 42 46 Z',
};

/** What grows on a resident's head (its top at y ≈ 34). */
function top(look: CreatureLook): ReactNode {
  const c = look.color;
  switch (look.top) {
    case 'antenna':
      return (
        <g>
          <path d="M 42 38 Q 38 24 32 20 M 58 38 Q 62 24 68 20" stroke={OUT} strokeWidth={2} fill="none" strokeLinecap="round" />
          <circle cx={32} cy={20} r={4} fill={look.belly} {...line} />
          <circle cx={68} cy={20} r={4} fill={look.belly} {...line} />
        </g>
      );
    case 'horns':
      return <path d="M 36 40 L 32 22 L 44 36 Z M 64 40 L 68 22 L 56 36 Z" fill={look.belly} {...line} />;
    case 'ears':
      return (
        <g>
          <path d="M 30 46 C 22 30 30 20 40 38 Z M 70 46 C 78 30 70 20 60 38 Z" fill={c} {...line} />
          <path d="M 31 42 C 27 32 31 28 36 38 Z M 69 42 C 73 32 69 28 64 38 Z" fill={look.belly} />
        </g>
      );
    case 'fins':
      return <path d="M 50 22 C 58 30 60 36 58 40 L 42 40 C 40 34 44 28 50 22 Z M 20 64 L 8 58 L 18 74 Z M 80 64 L 92 58 L 82 74 Z" fill={look.belly} {...line} />;
    case 'crystal':
      return <path d="M 44 38 L 46 22 L 52 14 L 56 24 L 56 38 Z" fill="#a5f3fc" {...line} />;
    case 'leaf':
      return (
        <g>
          <path d="M 50 36 V 26" stroke="#15803d" strokeWidth={2.4} />
          <path d="M 50 28 C 52 16 64 14 68 16 C 66 24 58 30 50 28 Z" fill="#22c55e" {...line} />
        </g>
      );
    case 'flame':
      return <path d="M 50 40 C 38 36 40 24 46 16 C 48 24 52 22 52 14 C 62 22 64 36 50 40 Z" fill="#fb923c" {...line} />;
    case 'ring':
      return <ellipse cx={50} cy={30} rx={18} ry={5} fill="none" stroke="#fde047" strokeWidth={3} />;
    case 'petals':
      return (
        <g {...line}>
          {[-50, -25, 0, 25, 50].map((a) => (
            <ellipse key={a} cx={50} cy={22} rx={5} ry={10} fill="#fbcfe8" transform={`rotate(${a} 50 38)`} />
          ))}
        </g>
      );
    case 'none':
      return null;
  }
}

function mark(look: CreatureLook): ReactNode {
  switch (look.mark) {
    case 'spots':
      return (
        <g fill={look.belly} opacity={0.75}>
          <circle cx={30} cy={58} r={3.4} />
          <circle cx={70} cy={54} r={2.8} />
          <circle cx={72} cy={70} r={3.2} />
        </g>
      );
    case 'stripes':
      return <path d="M 26 56 Q 34 54 34 60 M 74 56 Q 66 54 66 60 M 24 68 Q 32 66 32 72 M 76 68 Q 68 66 68 72" stroke={OUT} strokeWidth={2} fill="none" opacity={0.45} strokeLinecap="round" />;
    case 'freckles':
      return (
        <g fill="#f97316" opacity={0.7}>
          <circle cx={36} cy={66} r={1.4} />
          <circle cx={39} cy={69} r={1.4} />
          <circle cx={64} cy={66} r={1.4} />
          <circle cx={61} cy={69} r={1.4} />
        </g>
      );
    case 'none':
      return null;
  }
}

function eyes(n: CreatureLook['eyes']): ReactNode {
  const at = n === 1 ? [50] : n === 2 ? [41, 59] : [37, 50, 63];
  const r = n === 1 ? 8 : 6;
  return (
    <g>
      {at.map((x) => (
        <g key={x}>
          <circle cx={x} cy={56} r={r} fill="#fff" {...line} strokeWidth={1.4} />
          <circle cx={x + 1} cy={57} r={r * 0.5} fill="#0f172a" />
          <circle cx={x + 2.2} cy={55} r={r * 0.18} fill="#fff" />
        </g>
      ))}
    </g>
  );
}

/**
 * A resident of the world: a little creature put together from its look —
 * body, belly, eyes, what grows on its head, a pattern. A grown one (from a
 * level high on a path) wears a crown.
 */
export function CreatureArt({ look, big = false, arms = false, size, className, style }: ArtProps & { look: CreatureLook; big?: boolean; arms?: boolean }) {
  return (
    <svg {...svgProps(size, className, style)}>
      <ellipse cx={50} cy={95} rx={22} ry={3} fill="rgba(0,0,0,0.25)" />
      {/* Little arms (`arms`): `data-arm` lets a lively resident wave them (`ResidentArt.module.css`). */}
      {arms && (
        <>
          <ellipse data-arm="left" cx={20} cy={68} rx={8} ry={5} transform="rotate(-25 28 70)" fill={look.color} {...line} />
          <ellipse data-arm="right" cx={80} cy={68} rx={8} ry={5} transform="rotate(25 72 70)" fill={look.color} {...line} />
        </>
      )}
      {look.tail && <path d="M 74 80 C 92 82 94 64 86 60 C 86 70 82 74 72 74 Z" fill={look.color} {...line} />}
      <ellipse cx={38} cy={90} rx={8} ry={5} fill={look.color} {...line} />
      <ellipse cx={62} cy={90} rx={8} ry={5} fill={look.color} {...line} />
      {top(look)}
      <path d={BODY[look.body]} fill={look.color} {...line} />
      <ellipse cx={50} cy={74} rx={14} ry={11} fill={look.belly} opacity={0.9} />
      {mark(look)}
      {eyes(look.eyes)}
      <path d="M 44 66 Q 50 71 56 66" stroke={OUT} strokeWidth={2} fill="none" strokeLinecap="round" />
      <circle cx={33} cy={64} r={3.4} fill="#f472b6" opacity={0.45} />
      <circle cx={67} cy={64} r={3.4} fill="#f472b6" opacity={0.45} />
      {big && (
        <path d="M 36 26 L 38 12 L 45 20 L 50 8 L 55 20 L 62 12 L 64 26 Z" fill="#facc15" stroke="#a16207" strokeWidth={1.6} strokeLinejoin="round" transform="translate(0 2)" />
      )}
    </svg>
  );
}

/** A gift of «Подарунки друзів» of planet `planet`, drawn in that planet's style (`giftShapes.tsx`). */
/** With `slot` the gift's drawn picture is shown when there is one. */
export function GiftArt({ shape, planet, slot, size, className, style }: ArtProps & { shape: GiftShape; planet: PlanetId; slot?: number }) {
  const picture = slot ? worldArt(planet, `gift${slot - 1}`) : null;
  if (picture) return <ArtPicture src={picture} size={size} className={className} style={style} />;
  return <svg {...svgProps(size, className, style)}>{drawGift(shape, PLANET_STYLES[planet])}</svg>;
}
