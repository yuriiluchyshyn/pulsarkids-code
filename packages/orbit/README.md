# @pulsar/orbit

Things on an orbit seen from the side in perspective, turned by a swipe. A React scene (`OrbitScene`) and its pure
layout (`layout.ts`, no React, no DOM), configured by the app that plugs it in. The game's hub uses it for the
planets (`game/src/components/hub/scene/GalaxyOrbitScene.tsx`, config `game/src/core/app/hub/orbitConfig.ts`);
the decision is described in `docs/architecture/hub-scene.md`.

## Plugging it in

```tsx
import { OrbitScene, type OrbitConfig } from '@pulsar/orbit';

const config: Partial<OrbitConfig> = { pitchDeg: 20, width: 'fit', depth: 1.4 };

<div style={{ height: 420 }}>  {/* the scene fills its box */}
  <OrbitScene
    items={planets}                      // { id, label, scale? } + anything of your own
    selectedId={selected}
    onSelect={setSelected}
    renderItem={(p, { selected, still }) => <img src={p.picture} alt="" />}
    config={config}                      // the app picks one per screen (phone upright, sideways, desktop)
  />
</div>
```

The line's colour is the CSS variable `--orbit-line`, the keyboard focus ring `--orbit-focus` (set them on
`className`). Needs `react` and `framer-motion` from the app.

## Config (`OrbitConfig`)

The front thing is the anchor: `width`, `depth` and `pitchDeg` stretch and tilt the orbit behind it; `cameraDistance`
brings the whole orbit, the front thing too, nearer or farther.

| Field | What | Default |
|---|---|---|
| `frontSize` | the front thing's size, share of the scene's width; `'auto'` — as big as fits well | `'auto'` |
| `frontY` | the front thing's centre, share of the scene's height from its top; `'auto'` — low, just above the bottom | `'auto'` |
| `width` | how far across the screen the orbit's line reaches from the middle, share of the scene's width (0.5 — edge to edge, more — out past the edges and back far behind); `'fit'` — as wide as the scene with the side things inside | `'fit'` |
| `depth` | how far back the orbit goes (half-depth), in scene widths, apart from `width` | 0.6 |
| `pitchDeg` | the camera's tilt down at the orbit's middle: 0 — exactly from the side, more — a taller ellipse | 20 |
| `cameraDistance` | how far the camera stands from the whole orbit: 0.5 — `frontSize` and `width` as set; less — everything nearer and bigger (stronger perspective); more — farther and smaller | 0.5 |
| `backScale` | how big the farthest thing is against the front one (0.05 — a dot); sizes fall with the same perspective as the places (`cameraDistance`), steeper or gentler so the farthest one comes out that big; `'perspective'` — exactly as the camera sees them | `'perspective'` |
| `backOpacity` | how visible the farthest thing is (0 … 1); rises evenly to 1 at the front | 0.5 |
| `evenSpacing` | how the things are spaced: 0 — by their size (the far ones closer together), 1 — at even angles; between — a mix (on a wide orbit 0 leaves the front one's neighbours almost as near as it) | 0.5 |
| `planetScale` | every thing bigger (1.2 — by a fifth) or smaller | 1 |
| `frontScale` | the front thing bigger (1.4 — by 40 %); it grows while turning to the front and shrinks back as it leaves | 1 |
| `frontLift` | px the front thing stands above its place on the orbit; less than 0 — lower (the whole orbit moves with `frontY`) | 0 |
| `sideShift` | how far the front thing's two neighbours move toward it along the orbit: 0.3 — 30 % of the step between things; less than 0 — away | 0 |

Each thing is smaller than the front one by how much farther it is (`D / z`). The things stand along the orbit by
their size, not at even angles, so the far ones never crowd together; of a few spacings the one that hides them
least is picked.

## Tests

`npm test -w @pulsar/orbit` (`tests/layout.test.ts`).
