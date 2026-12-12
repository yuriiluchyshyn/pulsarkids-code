import type { WorldPlanetId } from '@/core/child/world/world';
import type { SphereLook } from './sphereGL';

/**
 * Each planet's air glow and its own rings: Saturn's, and Uranus's upright ones. Neptune's and Jupiter's real
 * rings are too faint to show.
 */
export const SPHERE_LOOKS: Record<WorldPlanetId, SphereLook> = {
  neptune: { rim: [0.55, 0.75, 1] },
  uranus: { rim: [0.7, 0.95, 0.97], ring: { inner: 1.14, outer: 1.3, flat: 0.2, lean: -8, upright: true, color: [0.85, 0.97, 0.98], alpha: 0.55 } },
  saturn: { rim: [1, 0.9, 0.65], ring: { inner: 1.2, outer: 1.62, flat: 0.24, lean: -18, color: [0.9, 0.8, 0.58], alpha: 0.9, banded: true } },
  jupiter: { rim: [1, 0.85, 0.65] },
  mars: { rim: [1, 0.62, 0.45] },
  earth: { rim: [0.5, 0.75, 1] },
  venus: { rim: [1, 0.92, 0.7] },
  mercury: { rim: [0.85, 0.8, 0.72] },
};
