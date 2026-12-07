import type { ComponentType } from 'react';
import type { ThemeId } from '@/core/theme/theme.types';
import { GalaxyOrbitScene } from './GalaxyOrbitScene';
import type { HubSceneProps } from './types';

/**
 * The hub's scene for each theme (`docs/architecture/hub-scene.md`). A theme not listed shows the galaxy orbit in
 * its own colours. A new theme's scene: a component taking `HubSceneProps`, and one line here.
 */
const SCENES: Partial<Record<ThemeId, ComponentType<HubSceneProps>>> = {
  galaxy: GalaxyOrbitScene,
};

export const sceneFor = (themeId: ThemeId): ComponentType<HubSceneProps> => SCENES[themeId] ?? GalaxyOrbitScene;
