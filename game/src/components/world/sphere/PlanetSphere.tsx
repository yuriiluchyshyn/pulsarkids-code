import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { gameFile } from '@/core/app/portal';
import { GL_PIXEL_RATIO } from '@/core/app/platform';
import type { WorldPlanetId } from '@/core/child/world/world';
import { SphereGL, SPHERE_REACH } from './sphereGL';
import { SPHERE_LOOKS } from './looks';

/**
 * Whether this device can draw planets as WebGL balls. Weak (`perf.lite`) devices too: it is one small
 * canvas, drawn at a lower density there; only a browser without WebGL keeps the drawn planet.
 */
export const sphereWanted = (): boolean => {
  if (typeof document === 'undefined') return false;
  const probe = document.createElement('canvas').getContext('webgl');
  probe?.getExtension('WEBGL_lose_context')?.loseContext();
  return !!probe;
};

interface PlanetSphereProps {
  planetId: WorldPlanetId;
  /** The ball's radius on screen, CSS pixels. */
  radius: number;
  yaw: number;
  pitch: number;
  dim?: boolean;
  className?: string;
  style?: CSSProperties;
  /** Told when WebGL fails, so the caller can draw the planet another way. */
  onFail: () => void;
}

/**
 * A planet as a 3D ball with its own surface map, turned by `yaw` and tilted by
 * `pitch` exactly as the things on it are (`places.ts › project`). Hidden until
 * its map has loaded, so a slow network shows nothing rather than an empty ball.
 */
export function PlanetSphere({ planetId, radius, yaw, pitch, dim = false, className, style, onFail }: PlanetSphereProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const gl = useRef<SphereGL | null>(null);
  const [ready, setReady] = useState(false);
  const side = radius * SPHERE_REACH * 2;
  const latest = useRef({ yaw, pitch, dim, side });
  latest.current = { yaw, pitch, dim, side };

  useEffect(() => {
    if (!canvas.current) return;
    setReady(false);
    let made: SphereGL;
    try {
      made = new SphereGL(canvas.current, SPHERE_LOOKS[planetId], gameFile(`world/planets/${planetId}-map.webp`), () => {
        const { yaw: y, pitch: p, dim: d } = latest.current;
        made.draw(y, p, d);
        setReady(true);
      });
    } catch {
      onFail();
      return;
    }
    made.resize(latest.current.side, GL_PIXEL_RATIO);
    gl.current = made;
    const lost = (e: Event) => {
      e.preventDefault();
      onFail();
    };
    const c = canvas.current;
    c.addEventListener('webglcontextlost', lost);
    return () => {
      c.removeEventListener('webglcontextlost', lost);
      made.dispose();
      gl.current = null;
    };
    // A new planet is a new map and a new look; `onFail` is only read on failure.
  }, [planetId]);

  useLayoutEffect(() => {
    const g = gl.current;
    if (!g) return;
    g.resize(side, GL_PIXEL_RATIO);
    g.draw(yaw, pitch, dim);
  }, [side, yaw, pitch, dim]);

  return (
    <canvas
      ref={canvas}
      className={className}
      aria-hidden
      style={{ ...style, width: side, height: side, opacity: ready ? style?.opacity : 0 }}
    />
  );
}
