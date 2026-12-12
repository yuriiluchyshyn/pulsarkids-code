/** One planet of the hub (a galaxy of games, `core/game/galaxies.ts`), as a scene draws it. */
export interface HubPlanet {
  id: string;
  /** Its name in the screen's language. */
  name: string;
  /** Its emoji, for a planet with no drawing yet. */
  icon: string;
  /** Its picture in the child's theme (`core/app/hub/planets/<id>.json`), or none — the scene draws the icon. */
  image: string | null;
  /** Its size against the others (1 — the same). */
  scale: number;
  /** Announced, not open yet. */
  soon: boolean;
}

/**
 * What every hub scene gets (`docs/architecture/hub-scene.md`). A theme's own scene takes the same props, so the hub
 * never knows which scene it is showing. A scene fills the box the hub gives it.
 */
export interface HubSceneProps {
  planets: HubPlanet[];
  selectedId: string;
  /** The child brought this planet to the front (a swipe or a tap). */
  onSelect: (id: string) => void;
}
