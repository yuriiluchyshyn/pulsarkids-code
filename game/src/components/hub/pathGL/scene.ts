import {
  BufferAttribute,
  BufferGeometry,
  Camera,
  CanvasTexture,
  CustomBlending,
  DoubleSide,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  LinearFilter,
  LinearMipmapLinearFilter,
  MaxEquation,
  Mesh,
  NearestFilter,
  OneFactor,
  OneMinusSrcAlphaFactor,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector3,
  Vector4,
  WebGLRenderer,
  WebGLRenderTarget,
  type IUniform,
} from 'three';
import type { PathLayoutModel } from '@/core/child/progress/pathLayout';
import type { PathViewConfig } from '@/core/app/hub/pathConfig';
import type { SpriteBuffers } from './sprites';

/**
 * The star path drawn by the GPU (`docs/architecture/star-path.md`, «WebGL»). Nothing here is worked out per frame
 * on the CPU: the road and the pictures are uploaded once in the coordinates of the flat path, and on every frame
 * only a few numbers change (where the path is on screen, the time). The vertex shaders project every point with
 * the same perspective as `project()` of `pathLayout.ts`; the road's soft glowing edges are worked out per pixel
 * from its distance to the middle — no blur filter, so a frame costs next to nothing even on a weak phone.
 *
 * The road is drawn as short straight pieces, each a rectangle round its piece; a pixel of it works out its real
 * distance to the piece and from that how much of each band of light covers it. Those coverages go into two
 * off-screen pictures with MAX blending — so where pieces overlap (every joint, tight bends, two turns side by side)
 * a band covers a pixel if ANY part of the road covers it: the union of filled bands the browser drew. One pass over
 * the screen then paints the bands' colours, one over another, from those coverages.
 */

/** The bands of light, widest first: three hazes round the tube, the tube, its core and a sheen. */
const LAYERS = [
  { width: 2.6, seed: 1, haze: true },
  { width: 2, seed: 2, haze: true },
  { width: 1.5, seed: 3, haze: true },
  { width: 1, seed: 4, haze: false },
  { width: 0.66, seed: 5, haze: false },
  { width: 0.3, seed: 6, haze: false },
] as const;

/** A layer's colour as `color-mix(in srgb, C p%, transparent)`: the colour at alpha p. */
const LAYER_COLOURS = (brandLight: string) =>
  [
    [brandLight, 0.09],
    [brandLight, 0.13],
    ['#b79cff', 0.18],
    ['#6a45d8', 0.38],
    ['#8d6bf5', 0.3],
    ['#d6c8ff', 0.16],
  ] as const;

/** The road is drawn in pieces of this many of its points (`layoutPath` keeps one every ~5 px): ~15 px a piece. */
const PIECE = 3;

/** How far apart the dots along the road are, px of the flat path. */
const DOT_GAP = 12;

const PROJECT = /* glsl */ `
uniform vec4 uView;   // left and top of the path's box on screen, the screen's width and height (css px)
uniform vec3 uFar;    // the line where the distance starts (px from the top), its depth D, on (1) / off (0)
uniform float uCx;    // the middle of the path, px of the flat path

// Where a point of the flat path is on screen, and its size there (\`project\` of pathLayout.ts).
vec3 project(vec2 p) {
  float ly = uView.y + p.y;
  float s = 1.0;
  float y = ly;
  if (uFar.z > 0.5 && ly < uFar.x) {
    float d = uFar.x - ly;
    s = 1.0 / (1.0 + d / uFar.y);
    y = uFar.x - d * s;
  }
  return vec3(uView.x + uCx + (p.x - uCx) * s, y, s);
}

vec2 clipOf(vec2 screen) {
  return vec2(screen.x / uView.z * 2.0 - 1.0, 1.0 - screen.y / uView.w * 2.0);
}
`;

const ROAD_VERTEX = /* glsl */ `
${PROJECT}
uniform float uPhase;      // the road's breath, radians
uniform vec4 uRoad;        // width of the tube, wobble, breath, length of the road
uniform float uLayerW[6];  // each band's width against the tube (0 — the band is off)
uniform float uSeed[6];
uniform vec2 uReach;       // how far the band reaches: × half the tube, + px

attribute vec2 aP0;        // the piece of the road: its start and end on the flat path
attribute vec2 aP1;
attribute vec2 aPrev;      // the points before and after it (to close the joints)
attribute vec2 aNext;
attribute vec2 aAlong;     // along the road at its start and end, px

varying vec2 vPos;
varying vec2 vS0;
varying vec2 vS1;
varying vec2 vAl;
varying vec2 vSc;
varying vec3 vH0;
varying vec3 vT0;
varying vec3 vH1;
varying vec3 vT1;

float edgeNoise(float a, float seed) {
  float p = seed * 2.399;
  return 0.5 * sin(a / 61.0 + p) + 0.3 * sin(a / 23.0 + p * 1.7) + 0.2 * sin(a / 137.0 + p * 0.6);
}

float breath(float a, float phase, float seed) {
  return 0.6 * sin(a / 95.0 - phase + seed * 1.9) + 0.4 * sin(a / 41.0 + phase * 1.6 + seed * 3.1);
}

float endFade(float d) {
  float k = clamp(d / 80.0, 0.0, 1.0);
  return k * k * (3.0 - 2.0 * k);
}

float halfOf(int i, float base, float a) {
  return base * uLayerW[i] * (1.0 + uRoad.y * edgeNoise(a, uSeed[i]) + uRoad.z * breath(a, uPhase, uSeed[i]));
}

// How far past its end a piece reaches so the next one meets it on the outer side of a bend: reach · tan(θ/2).
float joint(vec2 inDir, vec2 outDir, float reach) {
  float c = clamp(dot(inDir, outDir), -1.0, 1.0);
  return min(reach * sqrt(max(1.0 - c * c, 0.0)) / (1.0 + c + 0.0001) + 2.0, reach);
}

void main() {
  vec3 S0 = project(aP0);
  vec3 S1 = project(aP1);
  vec2 seg = S1.xy - S0.xy;
  float len = length(seg);
  vec2 dir = len > 0.0001 ? seg / len : vec2(0.0, 1.0);
  vec2 n = vec2(-dir.y, dir.x);

  float base0 = 0.5 * uRoad.x * S0.z * endFade(aAlong.x) * endFade(uRoad.w - aAlong.x);
  float base1 = 0.5 * uRoad.x * S1.z * endFade(aAlong.y) * endFade(uRoad.w - aAlong.y);
  vH0 = vec3(halfOf(0, base0, aAlong.x), halfOf(1, base0, aAlong.x), halfOf(2, base0, aAlong.x));
  vT0 = vec3(halfOf(3, base0, aAlong.x), halfOf(4, base0, aAlong.x), halfOf(5, base0, aAlong.x));
  vH1 = vec3(halfOf(0, base1, aAlong.y), halfOf(1, base1, aAlong.y), halfOf(2, base1, aAlong.y));
  vT1 = vec3(halfOf(3, base1, aAlong.y), halfOf(4, base1, aAlong.y), halfOf(5, base1, aAlong.y));

  float reach = max(max(base0, base1) * uReach.x + uReach.y, 6.0);
  vec2 inDir = S0.xy - project(aPrev).xy;
  vec2 outDir = project(aNext).xy - S1.xy;
  float ext0 = length(inDir) > 0.0001 ? joint(normalize(inDir), dir, reach) : reach;
  float ext1 = length(outDir) > 0.0001 ? joint(dir, normalize(outDir), reach) : reach;

  vec2 at = position.x < 0.5 ? S0.xy - dir * ext0 : S1.xy + dir * ext1;
  vPos = at + n * position.y * reach;
  vS0 = S0.xy;
  vS1 = S1.xy;
  vAl = aAlong;
  vSc = vec2(S0.z, S1.z);
  gl_Position = vec4(clipOf(vPos), 0.0, 1.0);
}
`;

/** How much of each band, and of the dots, covers a pixel of a piece: part A — the three hazes and the tube; B — the core, the sheen, a dot, a walked dot. */
const ROAD_COVER = /* glsl */ `
uniform float uSoft[6];    // half the soft edge of each band, px
uniform vec4 uDots;        // gap, the walked part's end, radius of a dot, of a walked dot
uniform float uEnd;

varying vec2 vPos;
varying vec2 vS0;
varying vec2 vS1;
varying vec2 vAl;
varying vec2 vSc;
varying vec3 vH0;
varying vec3 vT0;
varying vec3 vH1;
varying vec3 vT1;

float cover(float hw, float soft, float d) {
  return hw <= 0.0 ? 0.0 : 1.0 - smoothstep(hw - soft, hw + soft, d);
}

void main() {
  vec2 seg = vS1 - vS0;
  float len = max(length(seg), 0.0001);
  vec2 dir = seg / len;
  float u = dot(vPos - vS0, dir);
  float t = clamp(u / len, 0.0, 1.0);
  float d = length(vPos - (vS0 + seg * t));
  vec3 haze = mix(vH0, vH1, t);
  vec3 tube = mix(vT0, vT1, t);
#ifdef PART_A
  gl_FragColor = vec4(cover(haze.x, uSoft[0], d), cover(haze.y, uSoft[1], d), cover(haze.z, uSoft[2], d), cover(tube.x, uSoft[3], d));
#else
  // Dots along the middle, a gap of the flat path apart (closer together far away); each piece draws its own.
  float spot = 0.0;
  float walked = 0.0;
  float k = len / max(vAl.y - vAl.x, 0.0001);
  float along = vAl.x + u / k;
  if (u >= -0.5 && u <= len + 0.5 && along >= 0.0 && along <= uEnd) {
    walked = along <= uDots.y ? 1.0 : 0.0;
    float r = mix(uDots.z, uDots.w, walked) * max(mix(vSc.x, vSc.y, t), 0.55);
    float dx = (fract(along / uDots.x) - 0.5) * uDots.x * k;
    float dist = length(vec2(dx, dot(vPos - vS0, vec2(-dir.y, dir.x))));
    spot = 1.0 - smoothstep(r - 0.7, r + 0.7, dist);
  }
  gl_FragColor = vec4(cover(tube.y, uSoft[4], d), cover(tube.z, uSoft[5], d), spot * (1.0 - walked), spot * walked);
#endif
}
`;

/** The road's colours over the screen, from the coverages of `ROAD_COVER`. */
const COMPOSITE_VERTEX = /* glsl */ `
void main() {
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

const COMPOSITE_FRAGMENT = /* glsl */ `
uniform sampler2D uA;
uniform sampler2D uB;
uniform vec3 uRes;         // the drawing's size in device px, device px per css px
uniform vec4 uColor[6];    // rgb, alpha
uniform vec2 uMask;        // the far line (css px from the top), alpha at the top of the screen
uniform vec4 uDotColor;
uniform vec4 uWalkColor;

vec4 over(vec4 acc, vec4 c, float k) {
  float a = c.a * k;
  return vec4(c.rgb * a + acc.rgb * (1.0 - a), a + acc.a * (1.0 - a));
}

void main() {
  vec2 uv = gl_FragCoord.xy / uRes.xy;
  vec4 a = texture2D(uA, uv);
  vec4 b = texture2D(uB, uv);
  vec4 acc = vec4(0.0);
  acc = over(acc, uColor[0], a.r);
  acc = over(acc, uColor[1], a.g);
  acc = over(acc, uColor[2], a.b);
  acc = over(acc, uColor[3], a.a);
  acc = over(acc, uColor[4], b.r);
  acc = over(acc, uColor[5], b.g);
  acc = over(acc, uDotColor, b.b);
  acc = over(acc, uWalkColor, b.a);
  // Up the screen the road fades as it goes away.
  float y = (uRes.y - gl_FragCoord.y) / uRes.z;
  gl_FragColor = acc * mix(uMask.y, 1.0, clamp(y / max(uMask.x, 1.0), 0.0, 1.0));
}
`;

const SPRITE_VERTEX = /* glsl */ `
${PROJECT}
uniform float uTime;     // s
uniform vec4 uArt;       // pulse, its period (s), a turn of the arrows (s), the size at the top of the screen
uniform float uFarFade;  // how visible the farthest things are
uniform float uPressed;  // the step whose star is pressed

attribute vec2 aCenter;
attribute vec2 aSize;
attribute vec2 aOffset;
attribute vec4 aUv;
attribute vec4 aLook;    // alpha, paler far away, animation, beat
attribute float aStep;

varying vec2 vUv;
varying float vAlpha;

const float TAU = 6.2831853;

float wave(float t, float period) {
  return 0.5 - 0.5 * cos(TAU * t / period);
}

void main() {
  vec3 P = project(aCenter);
  float scale = 1.0;
  float alpha = aLook.x;
  float angle = 0.0;
  float anim = aLook.z;
  if (anim > 0.5 && anim < 1.5 && uArt.y > 0.0) {
    scale = 1.0 + uArt.x * wave(uTime + aLook.w * 0.37, uArt.y);
  } else if (anim > 1.5 && anim < 2.5) {
    float k = wave(uTime, 2.2);
    scale = mix(0.9, 1.08, k);
    alpha *= mix(0.75, 1.0, k);
  } else if (anim > 2.5 && anim < 3.5 && uArt.z > 0.0) {
    angle = TAU * fract(uTime / uArt.z);
  } else if (anim > 3.5) {
    alpha *= mix(0.25, 0.95, wave(max(uTime - aLook.w, 0.0), 2.8));
  }

  float near = uArt.w >= 1.0 ? 1.0 : clamp((P.z - uArt.w) / (1.0 - uArt.w), 0.0, 1.0);
  alpha *= mix(1.0, uFarFade + (1.0 - uFarFade) * near, aLook.y);

  float press = aStep >= 0.0 && aStep == uPressed ? 0.86 : 1.0;
  vec2 corner = position.xy * aSize * scale;
  float c = cos(angle);
  float s = sin(angle);
  corner = vec2(c * corner.x - s * corner.y, s * corner.x + c * corner.y);
  vec2 screen = P.xy + (aOffset + corner) * press * P.z;

  vUv = vec2(mix(aUv.x, aUv.z, position.x + 0.5), mix(aUv.y, aUv.w, position.y + 0.5));
  vAlpha = alpha;
  gl_Position = vec4(clipOf(screen), 0.0, 1.0);
}
`;

const SPRITE_FRAGMENT = /* glsl */ `
uniform sampler2D uAtlas;
varying vec2 vUv;
varying float vAlpha;
void main() {
  gl_FragColor = texture2D(uAtlas, vUv) * vAlpha;
}
`;

/** Any CSS colour → its sRGB 0…1 (through a 2D canvas, which understands every CSS colour). */
function rgbOf(css: string): [number, number, number] {
  const ctx = document.createElement('canvas').getContext('2d');
  if (!ctx) return [1, 1, 1];
  ctx.fillStyle = '#fff';
  ctx.fillStyle = css;
  const v = ctx.fillStyle;
  if (v.startsWith('#')) {
    const n = parseInt(v.slice(1), 16);
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  }
  const m = v.match(/[\d.]+/g)?.map(Number) ?? [255, 255, 255];
  return [m[0] / 255, m[1] / 255, m[2] / 255];
}

const premultiplied = () => ({
  blending: CustomBlending,
  blendSrc: OneFactor,
  blendDst: OneMinusSrcAlphaFactor,
  blendSrcAlpha: OneFactor,
  blendDstAlpha: OneMinusSrcAlphaFactor,
  premultipliedAlpha: true,
});

/** Where the path is on screen, for one frame. */
export interface PathFrame {
  left: number;
  top: number;
  width: number;
  height: number;
}

const maxBlend = () => ({
  blending: CustomBlending,
  blendEquation: MaxEquation,
  blendEquationAlpha: MaxEquation,
  blendSrc: OneFactor,
  blendDst: OneFactor,
  blendSrcAlpha: OneFactor,
  blendDstAlpha: OneFactor,
});

const coverTarget = () =>
  new WebGLRenderTarget(1, 1, { depthBuffer: false, stencilBuffer: false, minFilter: NearestFilter, magFilter: NearestFilter, generateMipmaps: false });

export class PathScene {
  readonly renderer: WebGLRenderer;
  private readonly scene = new Scene();
  private readonly roadA = new Scene();
  private readonly roadB = new Scene();
  private readonly camera = new Camera();
  private readonly targetA = coverTarget();
  private readonly targetB = coverTarget();
  private readonly shared: Record<string, IUniform>;
  private readonly roadUniforms: Record<string, IUniform>;
  private readonly compositeUniforms: Record<string, IUniform>;
  private readonly spriteUniforms: Record<string, IUniform>;
  private readonly road = new BufferGeometry();
  private readonly composite: Mesh;
  private readonly sprites: Mesh;
  private readonly roadMeshes: Mesh[];
  private texture: CanvasTexture | null = null;
  private size = { w: 0, h: 0, dpr: 0 };
  private view: PathViewConfig | null = null;

  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new WebGLRenderer({
      canvas,
      alpha: true,
      antialias: false,
      premultipliedAlpha: true,
      depth: false,
      stencil: false,
      powerPreference: 'default',
    });
    this.renderer.setClearColor(0x000000, 0);

    this.shared = {
      uView: { value: new Vector4() },
      uFar: { value: new Vector3() },
      uCx: { value: 0 },
    };
    this.roadUniforms = {
      ...this.shared,
      uPhase: { value: 0 },
      uRoad: { value: new Vector4() },
      uLayerW: { value: LAYERS.map((l) => l.width) },
      uSeed: { value: LAYERS.map((l) => l.seed) },
      uReach: { value: new Vector2() },
      uSoft: { value: LAYERS.map(() => 1) },
      uDots: { value: new Vector4(DOT_GAP, -1, 1.6, 2.2) },
      uEnd: { value: 0 },
    };
    this.compositeUniforms = {
      uA: { value: this.targetA.texture },
      uB: { value: this.targetB.texture },
      uRes: { value: new Vector3(1, 1, 1) },
      uColor: { value: LAYERS.map(() => new Vector4()) },
      uMask: { value: new Vector2(1, 1) },
      uDotColor: { value: new Vector4(0xef / 255, 0xe6 / 255, 1, 0.7) },
      uWalkColor: { value: new Vector4(1, 0xe2 / 255, 0x8a / 255, 1) },
    };
    this.spriteUniforms = {
      ...this.shared,
      uTime: { value: 0 },
      uArt: { value: new Vector4() },
      uFarFade: { value: 1 },
      uPressed: { value: -1 },
      uAtlas: { value: null },
    };

    const coverOf = (part: 'A' | 'B') =>
      new Mesh(
        this.road,
        new ShaderMaterial({
          vertexShader: ROAD_VERTEX,
          fragmentShader: ROAD_COVER,
          defines: part === 'A' ? { PART_A: '' } : {},
          uniforms: this.roadUniforms,
          transparent: true,
          depthWrite: false,
          depthTest: false,
          side: DoubleSide,
          ...maxBlend(),
        }),
      );
    this.roadMeshes = [coverOf('A'), coverOf('B')];
    this.roadA.add(this.roadMeshes[0]);
    this.roadB.add(this.roadMeshes[1]);

    const screen = new BufferGeometry();
    screen.setAttribute('position', new BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
    this.composite = new Mesh(
      screen,
      new ShaderMaterial({
        vertexShader: COMPOSITE_VERTEX,
        fragmentShader: COMPOSITE_FRAGMENT,
        uniforms: this.compositeUniforms,
        transparent: true,
        depthWrite: false,
        depthTest: false,
        ...premultiplied(),
      }),
    );
    this.sprites = new Mesh(
      new InstancedBufferGeometry(),
      new ShaderMaterial({
        vertexShader: SPRITE_VERTEX,
        fragmentShader: SPRITE_FRAGMENT,
        uniforms: this.spriteUniforms,
        transparent: true,
        depthWrite: false,
        depthTest: false,
        side: DoubleSide,
        ...premultiplied(),
      }),
    );
    this.composite.renderOrder = 0;
    this.sprites.renderOrder = 1;
    this.scene.add(this.composite, this.sprites);
    for (const m of [...this.roadMeshes, this.composite, this.sprites]) {
      // Positions are worked out in the shaders: three.js must not cull by the flat path's bounds.
      m.frustumCulled = false;
      m.visible = false;
    }
  }

  /** The canvas's size in css px, and how many device pixels a css px gets. */
  setSize(w: number, h: number, dpr: number) {
    if (w === this.size.w && h === this.size.h && dpr === this.size.dpr) return;
    this.size = { w, h, dpr };
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(w, h, false);
    const pw = Math.max(1, Math.floor(w * dpr));
    const ph = Math.max(1, Math.floor(h * dpr));
    this.targetA.setSize(pw, ph);
    this.targetB.setSize(pw, ph);
    (this.compositeUniforms.uRes.value as Vector3).set(pw, ph, dpr);
  }

  /** The road of a path: uploaded once, in the flat path's coordinates, as pieces of ~`PIECE` px. */
  setRoad(model: Pick<PathLayoutModel, 'road' | 'width'>) {
    const all = model.road;
    const pts = all.filter((_, i) => i % PIECE === 0 || i === all.length - 1);
    const m = Math.max(0, pts.length - 1);
    const position = new Float32Array(m * 4 * 3);
    const p0 = new Float32Array(m * 4 * 2);
    const p1 = new Float32Array(m * 4 * 2);
    const prev = new Float32Array(m * 4 * 2);
    const next = new Float32Array(m * 4 * 2);
    const along = new Float32Array(m * 4 * 2);
    const index: number[] = [];
    const corners = [
      [0, -1],
      [0, 1],
      [1, -1],
      [1, 1],
    ];
    for (let i = 0; i < m; i += 1) {
      const a = pts[i];
      const b = pts[i + 1];
      const before = pts[Math.max(0, i - 1)];
      const after = pts[Math.min(pts.length - 1, i + 2)];
      corners.forEach(([end, side], c) => {
        const v = i * 4 + c;
        position.set([end, side, 0], v * 3);
        p0.set([a.x, a.y], v * 2);
        p1.set([b.x, b.y], v * 2);
        prev.set(i === 0 ? [2 * a.x - b.x, 2 * a.y - b.y] : [before.x, before.y], v * 2);
        next.set(i === m - 1 ? [2 * b.x - a.x, 2 * b.y - a.y] : [after.x, after.y], v * 2);
        along.set([a.along, b.along], v * 2);
      });
      const v = i * 4;
      index.push(v, v + 1, v + 2, v + 1, v + 3, v + 2);
    }
    const geometry = this.road;
    geometry.setAttribute('position', new BufferAttribute(position, 3));
    geometry.setAttribute('aP0', new BufferAttribute(p0, 2));
    geometry.setAttribute('aP1', new BufferAttribute(p1, 2));
    geometry.setAttribute('aPrev', new BufferAttribute(prev, 2));
    geometry.setAttribute('aNext', new BufferAttribute(next, 2));
    geometry.setAttribute('aAlong', new BufferAttribute(along, 2));
    geometry.setIndex(index);
    const end = all[all.length - 1]?.along ?? 0;
    this.roadUniforms.uEnd.value = end;
    (this.roadUniforms.uRoad.value as Vector4).setW(end);
    this.shared.uCx.value = model.width / 2;
    for (const mesh of [...this.roadMeshes, this.composite]) mesh.visible = m > 0;
  }

  /** The look of the road and of the pictures, from the screen's settings (`pathConfig.ts`). */
  setLooks(view: PathViewConfig, brandLight: string) {
    this.view = view;
    const { road, art } = view;
    const reach = (w: number) => 1 + (w - 1) * road.glowWidth;
    const hazes = Math.max(0, Math.min(3, road.haze));
    const widths = LAYERS.map((l, i) => (l.haze ? (i >= 3 - hazes ? reach(l.width) : 0) : l.width));
    this.roadUniforms.uLayerW.value = widths;
    // A Gaussian blur of σ px spreads an edge over about ±1.6σ; at least ~1 px, so an edge never looks jagged.
    const soft = LAYERS.map((l) => 1.6 * (l.haze ? road.glowBlur : road.edgeBlur) + 0.75);
    this.roadUniforms.uSoft.value = soft;
    const k = 1 + Math.max(0, road.wobble) + Math.max(0, road.pulse);
    (this.roadUniforms.uReach.value as Vector2).set(Math.max(...widths) * k, 2 * Math.max(...soft) + 2);
    (this.roadUniforms.uRoad.value as Vector4).setX(road.width).setY(road.wobble).setZ(road.pulse);
    (this.compositeUniforms.uColor.value as Vector4[]).forEach((c, i) => {
      const [css, alpha] = LAYER_COLOURS(brandLight)[i];
      const [r, g, b] = rgbOf(css);
      c.set(r, g, b, alpha);
    });
    (this.spriteUniforms.uArt.value as Vector4).set(art.pulse, art.pulseSeconds, art.ringSeconds, view.distance.scale);
    this.spriteUniforms.uFarFade.value = view.distance.fade;
  }

  /** The atlas of pictures (`atlas.ts`). */
  setAtlas(canvas: HTMLCanvasElement) {
    this.texture?.dispose();
    const texture = new CanvasTexture(canvas);
    texture.flipY = false;
    texture.premultiplyAlpha = true;
    texture.generateMipmaps = true;
    texture.minFilter = LinearMipmapLinearFilter;
    texture.magFilter = LinearFilter;
    texture.anisotropy = 1;
    this.texture = texture;
    this.spriteUniforms.uAtlas.value = texture;
  }

  /** Every picture of the path (`sprites.ts`). */
  setSprites(b: SpriteBuffers) {
    const old = this.sprites.geometry;
    const g = new InstancedBufferGeometry();
    g.setAttribute('position', new BufferAttribute(new Float32Array([-0.5, -0.5, 0, 0.5, -0.5, 0, -0.5, 0.5, 0, 0.5, 0.5, 0]), 3));
    g.setIndex([0, 2, 1, 1, 2, 3]);
    g.setAttribute('aCenter', new InstancedBufferAttribute(b.center, 2));
    g.setAttribute('aSize', new InstancedBufferAttribute(b.size, 2));
    g.setAttribute('aOffset', new InstancedBufferAttribute(b.offset, 2));
    g.setAttribute('aUv', new InstancedBufferAttribute(b.uv, 4));
    g.setAttribute('aLook', new InstancedBufferAttribute(b.look, 4));
    g.setAttribute('aStep', new InstancedBufferAttribute(b.step, 1));
    g.instanceCount = b.count;
    this.sprites.geometry = g;
    old.dispose();
    this.sprites.visible = b.count > 0 && !!this.texture;
  }

  /** The walked part of the road ends here (its dots gold). */
  setWalked(along: number) {
    (this.roadUniforms.uDots.value as Vector4).setY(along);
  }

  /** The star the finger is on (it shrinks a little), −1 — none. */
  setPressed(step: number) {
    this.spriteUniforms.uPressed.value = step;
  }

  /** One frame: where the path is, the time (ms; 0 — everything stands still), and draw. */
  render(frame: PathFrame, now: number) {
    const view = this.view;
    if (!view) return;
    (this.shared.uView.value as Vector4).set(frame.left, frame.top, frame.width, frame.height);
    const { from, scale, fade } = view.distance;
    const y0 = frame.height * (1 - from);
    const on = from < 1 && scale < 1 && frame.height > 0;
    (this.shared.uFar.value as Vector3).set(y0, on ? y0 / (1 - scale) : 1, on ? 1 : 0);
    (this.compositeUniforms.uMask.value as Vector2).set(y0, fade);
    const { pulse, pulseSeconds } = view.road;
    this.roadUniforms.uPhase.value = pulse > 0 && pulseSeconds > 0 ? ((now / 1000) * 2 * Math.PI) / pulseSeconds : 0;
    this.spriteUniforms.uTime.value = now / 1000;
    const r = this.renderer;
    if (this.composite.visible) {
      r.setRenderTarget(this.targetA);
      r.render(this.roadA, this.camera);
      r.setRenderTarget(this.targetB);
      r.render(this.roadB, this.camera);
      r.setRenderTarget(null);
    }
    r.render(this.scene, this.camera);
  }

  dispose() {
    this.texture?.dispose();
    this.road.dispose();
    this.composite.geometry.dispose();
    this.targetA.dispose();
    this.targetB.dispose();
    this.sprites.geometry.dispose();
    for (const m of [...this.roadMeshes, this.composite, this.sprites]) (m.material as ShaderMaterial).dispose();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
  }
}
