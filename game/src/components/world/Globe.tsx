import { motion } from 'framer-motion';
import { useState, type CSSProperties } from 'react';
import { useT } from '@/core/translator';
import { PlanetArt } from '@/components/templates/PlanetArt';
import { cn } from '@/core/utils/cn';
import type { FolkState, ItemState, WorldPlanetId } from '@/core/child/world/world';
import { ThingArt } from './art/WorldArt';
import { ResidentArt } from './art/ResidentArt';
import { RESIDENTS_SHOWN, itemPlace, project, residentPlace, type Place } from './places';
import styles from './Globe.module.css';
import { PlanetSphere, sphereWanted } from './sphere/PlanetSphere';

/**
 * Stands a thing at (x, y) of the surrounding box, `shift` being which point of
 * it is there. A transform, not `left` / `top`: a turning globe and the solar
 * system move everything on every frame, and a transform needs no layout.
 */
export const placedAt = (x: number, y: number, shift = '-50%, -50%'): CSSProperties => ({
  transform: `translate(${x}px, ${y}px) translate(${shift})`,
});

/** How big things stand, as a share of the planet's radius — so zooming in makes them bigger too. */
const BUILDING_SIZE = 0.34;
const DECOR_SIZE = 0.2;
const RESIDENT_SIZE = 0.15;

interface GlobeProps {
  planetId: WorldPlanetId;
  /** Centre and radius of the disc, in pixels of the surrounding box. */
  cx: number;
  cy: number;
  radius: number;
  yaw: number;
  pitch: number;
  /** Everything that can stand here; what is not built yet is drawn dimmed. */
  items: readonly ItemState[];
  /** Who lives here: the newest faces walk about (never more than fit), hopping, spinning and waving. */
  residents?: FolkState;
  /** The planet's number on the way to the Sun: the level of its buildings. */
  level: number;
  /** The child cannot build here yet. */
  locked?: boolean;
  /** Draw the things standing on it (off for a planet seen from afar). */
  detail?: boolean;
  selectedId?: string | null;
  /** The item that was built a moment ago: it drops in. */
  justBuilt?: string | null;
  onTap?: (state: ItemState) => void;
  /** Drawn as a 3D ball with its surface map (one planet at a time: each ball is a WebGL canvas). */
  sphere?: boolean;
}

/**
 * A planet as a globe: the real planet (`PlanetArt`) turned by `yaw`, with
 * everything built on it standing at its own place. What is on the far side is
 * not drawn; what is not built yet is a dim outline. Everything can be tapped
 * (`onTap`) — the planet view then tells what it is and offers to build it.
 * Without `onTap` the things are only a picture: a tap falls through to
 * whatever lies under the planet.
 */
export function Globe({ planetId, cx, cy, radius, yaw, pitch, items, residents, level, locked, detail = true, selectedId, justBuilt, onTap, sphere }: GlobeProps) {
  const t = useT();
  const [ball] = useState(() => !!sphere && sphereWanted());
  const [failed, setFailed] = useState(false);
  /** Things on the far side are hidden; near the edge they shrink away. */
  const seen = (place: Place) => {
    const p = project(place, yaw, pitch);
    return { left: cx + p.x * radius, top: cy - p.y * radius, scale: 0.55 + 0.45 * Math.max(0, p.depth), depth: p.depth, visible: p.depth > 0.08 };
  };

  return (
    <>
      {ball && !failed ? (
        <PlanetSphere
          planetId={planetId}
          radius={radius}
          yaw={yaw}
          pitch={pitch}
          dim={locked}
          className={cn(styles.art, locked && styles.artLocked)}
          style={placedAt(cx, cy)}
          onFail={() => setFailed(true)}
        />
      ) : (
        <PlanetArt id={planetId} turned={yaw / (2 * Math.PI)} dim={locked} className={cn(styles.art, locked && styles.artLocked)} style={{ ...placedAt(cx, cy), width: radius * 3.36 }} />
      )}

      {detail &&
        residents?.here.slice(-RESIDENTS_SHOWN).map(({ resident, big }, i) => {
          const p = seen(residentPlace(i));
          if (!p.visible) return null;
          return (
            <span
              key={resident.id}
              className={styles.walker}
              style={{ ...placedAt(p.left, p.top, '-50%, -85%'), fontSize: radius * RESIDENT_SIZE * (big ? 1.35 : 1) * p.scale, zIndex: Math.round(p.depth * 100) }}
              aria-hidden
            >
              <ResidentArt resident={resident} big={big} lively seed={resident.order} />
            </span>
          );
        })}

      {detail &&
        items.map((state, index) => {
          const { item, status } = state;
          const p = seen(itemPlace(index, items.length));
          if (!p.visible) return null;
          const built = status === 'owned';
          return (
            <button
              key={item.id}
              type="button"
              className={cn(styles.pin, !onTap && styles.inert, !built && styles.ghost, selectedId === item.id && styles.selected, built && level > 1 && styles.upgraded)}
              style={{
                ...placedAt(p.left, p.top, '-50%, -88%'),
                fontSize: radius * (item.kind === 'building' ? BUILDING_SIZE : DECOR_SIZE) * p.scale,
                zIndex: 100 + Math.round(p.depth * 100),
              }}
              tabIndex={onTap ? undefined : -1}
              onClick={() => onTap?.(state)}
              aria-label={t(built ? 'world.item.ariaBuilt' : 'world.item.ariaNotBuilt', { name: item.name })}
            >
              <motion.span
                className={styles.thing}
                initial={justBuilt === item.id ? { scale: 0, y: -70, rotate: -25 } : false}
                animate={{ scale: 1, y: 0, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 170, damping: 9 }}
              >
                <ThingArt id={item.id} shape={item.shape} planet={item.planet} />
                {built && level > 1 && <span className={styles.level}>{level}</span>}
              </motion.span>
            </button>
          );
        })}

    </>
  );
}
