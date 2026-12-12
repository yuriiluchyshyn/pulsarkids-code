import {
  AdditiveBlending,
  AmbientLight,
  BufferGeometry,
  CanvasTexture,
  Color,
  DoubleSide,
  Float32BufferAttribute,
  Group,
  LineBasicMaterial,
  LineLoop,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  PointLight,
  Points,
  RingGeometry,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  SRGBColorSpace,
  Sprite,
  SpriteMaterial,
  TextureLoader,
  Vector3,
  WebGLRenderer,
  type Material,
  type Texture,
} from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import type { Moon } from '@/core/child/world/moons';
import type { WorldPlanetId } from '@/core/child/world/world';
import { SPHERE_LOOKS } from '../sphere/looks';
import { MOON_ORBITS, PLANET_ORBITS, SUN_RADIUS, SYSTEM_REACH, meanAnomalyAt, moonAt, orbitLine, planetAt, screenYear } from './orbits';
import { GL_PIXEL_RATIO, pixelRatio } from '@/core/app/platform';
import { frameDue } from '@/core/app/motion';

const DEG = Math.PI / 180;
const TAU = 2 * Math.PI;

export interface SolarPlanet {
  id: WorldPlanetId;
  /** The child can build here already; one not reached yet is drawn dimmer. */
  open: boolean;
  /** The planet the child is on now: its orbit is golden. */
  here: boolean;
  moons: readonly Moon[];
}

export type SolarPick = { kind: 'sun' } | { kind: 'planet'; id: WorldPlanetId } | { kind: 'moon'; moon: Moon };

interface SolarOptions {
  planets: readonly SolarPlanet[];
  /** Turns a file of `public/` into its address. */
  file: (path: string) => string;
  lite: boolean;
  /** Planets and moons stand still (the child asked the device for less motion). */
  still: boolean;
  onPick: (pick: SolarPick) => void;
  /** Told when the camera leaves the overview or comes back to it. */
  onZoomed: (zoomed: boolean) => void;
}

interface PlanetNode {
  id: WorldPlanetId;
  /** Stands at the planet's place and grows from afar; its moons go round inside it. */
  holder: Group;
  /** Tilted by the axis; the ball turns inside it. */
  tilt: Group;
  ball: Mesh;
  /** Where on its orbit the planet is: its mean anomaly, radians. */
  mean: number;
  moons: { moon: Moon; sprite: Sprite; plane: Group }[];
}

/** Looking at the system from this far above its plane. */
const OVERVIEW_ELEVATION = 32 * DEG;
/** From afar a planet is drawn up to this many times bigger, or the small ones would be dots. */
const BOOST_MAX = 2.4;
const BOOST_FROM = 90;
/** A tap that moved less than this is a tap, not a turn of the system. */
const TAP_PX = 10;
/** Every planet and moon can be tapped at least this far round its middle, CSS pixels. */
const TOUCH_PX = 26;
const FLIGHT_MS = 900;
const SKY_RADIUS = 1500;

/** A soft round glow, white in the middle — tinted by the sprite's colour. */
function glowTexture(): CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.25, 'rgba(255,255,255,0.55)');
  grad.addColorStop(0.6, 'rgba(255,255,255,0.12)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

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

const STAR_VERT = `
attribute float size;
attribute float phase;
attribute float rate;
attribute float alpha;
attribute vec3 tint;
uniform float time;
uniform float dpr;
varying vec3 vTint;
varying float vAlpha;
void main() {
  vTint = tint;
  float tw = rate > 0.0 ? 0.25 + 0.75 * (0.5 + 0.5 * sin(time * rate + phase)) : 1.0;
  vAlpha = alpha * tw;
  gl_PointSize = size * dpr * (rate > 0.0 ? 0.8 + 0.35 * tw : 1.0);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const STAR_FRAG = `
varying vec3 vTint;
varying float vAlpha;
void main() {
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.0, d);
  gl_FragColor = vec4(vTint, a * a * vAlpha);
}`;

/** A planet's air: a glow round its edge, brightest where the ball meets space. */
const RIM_VERT = `
varying vec3 vN;
varying vec3 vView;
void main() {
  vec4 world = modelMatrix * vec4(position, 1.0);
  vN = normalize(mat3(modelMatrix) * normal);
  vView = normalize(cameraPosition - world.xyz);
  gl_Position = projectionMatrix * viewMatrix * world;
}`;
const RIM_FRAG = `
uniform vec3 rim;
uniform float strength;
varying vec3 vN;
varying vec3 vView;
void main() {
  float f = pow(1.0 - max(dot(vN, vView), 0.0), 2.6);
  gl_FragColor = vec4(rim, f * strength);
}`;

/** The Sun's face: hot in the middle, a deeper gold to its edge, with slow boiling patches. */
const SUN_FRAG = `
uniform float time;
varying vec3 vN;
varying vec3 vView;
varying vec3 vP;
void main() {
  float mu = max(dot(vN, vView), 0.0);
  float boil = sin(vP.x * 2.3 + time * 0.7) * sin(vP.y * 2.9 - time * 0.5) * sin(vP.z * 2.1 + time * 0.6);
  vec3 c = mix(vec3(1.0, 0.55, 0.12), vec3(1.0, 0.93, 0.55), pow(mu, 0.6));
  c += boil * 0.07;
  gl_FragColor = vec4(c, 1.0);
}`;
const SUN_VERT = `
varying vec3 vN;
varying vec3 vView;
varying vec3 vP;
void main() {
  vec4 world = modelMatrix * vec4(position, 1.0);
  vP = position;
  vN = normalize(mat3(modelMatrix) * normal);
  vView = normalize(cameraPosition - world.xyz);
  gl_Position = projectionMatrix * viewMatrix * world;
}`;

/** A ring round a planet: bands, soft edges, and for Saturn the dark Cassini gap. */
const RING_VERT = `
varying vec2 vP;
void main() { vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const RING_FRAG = `
uniform float inner, outer, alpha, banded;
uniform vec3 color;
varying vec2 vP;
void main() {
  float t = (length(vP) - inner) / (outer - inner);
  float a = alpha * smoothstep(0.0, 0.08, t) * smoothstep(1.0, 0.92, t);
  if (banded > 0.5) a *= (0.7 + 0.3 * sin(t * 40.0)) * (0.75 + 0.25 * sin(t * 9.0)) * (1.0 - 0.85 * smoothstep(0.66, 0.69, t) * smoothstep(0.76, 0.73, t));
  gl_FragColor = vec4(color * (0.85 + 0.2 * sin(t * 13.0)), a);
}`;

/**
 * The whole solar system as one three.js scene: the Sun, the eight planets with their own surface maps
 * on their real orbits (`orbits.ts`), each one's moons going round it, all under a sky of twinkling stars
 * with the Milky Way across it. One finger turns the system round in 3D, two zoom; a tap on a planet
 * flies up to it and then follows it on its way.
 */
export class SolarGL {
  private renderer: WebGLRenderer;
  private scene = new Scene();
  private camera = new PerspectiveCamera(45, 1, 0.1, SKY_RADIUS * 3);
  private controls: OrbitControls;
  private sky = new Group();
  private starMats: ShaderMaterial[] = [];
  private sun: Mesh;
  private sunMat: ShaderMaterial;
  private nodes: PlanetNode[] = [];
  private textures: Texture[] = [];
  private raf = 0;
  private running = false;
  private gap: number | null = 0;
  private last = 0;
  private time = 0;
  private overviewDistance = 200;
  /** Half the narrower angle of view, radians. */
  private fitHalf = 0.4;
  private focus: PlanetNode | null = null;
  private lastFocusAt = new Vector3();
  private flight: { started: number; fromTarget: Vector3; fromOffset: Vector3; toOffset: Vector3 } | null = null;
  private zoomed = false;
  private down: { x: number; y: number } | null = null;
  private size = { w: 1, h: 1 };
  private disposed = false;

  constructor(
    private canvas: HTMLCanvasElement,
    private opts: SolarOptions,
  ) {
    this.renderer = new WebGLRenderer({ canvas, antialias: !opts.lite, alpha: false, powerPreference: 'high-performance' });
    this.renderer.setClearColor(new Color('#03050f'));
    this.renderer.outputColorSpace = SRGBColorSpace;

    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.enablePan = false;
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.rotateSpeed = 0.6;
    this.controls.zoomSpeed = 0.9;
    this.controls.addEventListener('start', () => (this.flight = null));

    this.buildSky();
    this.scene.add(this.sky);

    // The Sun lights the planets from the middle; a little light of the stars keeps their night side seen.
    this.scene.add(new AmbientLight(0xffffff, 1.1));
    this.scene.add(new PointLight(0xfff4e0, 3.1, 0, 0));
    this.sunMat = new ShaderMaterial({ vertexShader: SUN_VERT, fragmentShader: SUN_FRAG, uniforms: { time: { value: 0 } } });
    this.sun = new Mesh(new SphereGeometry(SUN_RADIUS, 48, 32), this.sunMat);
    this.scene.add(this.sun);
    const glow = this.glowTex();
    for (const [scale, opacity, color] of [[SUN_RADIUS * 4.2, 0.85, '#ffcf5a'], [SUN_RADIUS * 9, 0.35, '#ff9a3c']] as const) {
      const halo = new Sprite(new SpriteMaterial({ map: glow, color, opacity, blending: AdditiveBlending, depthWrite: false, transparent: true }));
      halo.scale.setScalar(scale);
      this.scene.add(halo);
    }

    const now = Date.now();
    const loader = new TextureLoader();
    const segments = opts.lite ? 40 : 64;
    for (const p of opts.planets) this.nodes.push(this.buildPlanet(p, now, loader, segments));

    canvas.addEventListener('pointerdown', this.onDown);
    canvas.addEventListener('pointerup', this.onUp);
    canvas.addEventListener('webglcontextlost', this.onLost);
  }

  private glowCache: CanvasTexture | null = null;
  private glowTex() {
    if (!this.glowCache) {
      this.glowCache = glowTexture();
      this.textures.push(this.glowCache);
    }
    return this.glowCache;
  }

  /** Stars all round, a few of them twinkling, and the Milky Way: a band of thick stars and glowing clouds. */
  private buildSky() {
    const rnd = seeded(20261212);
    const gauss = () => Math.sqrt(-2 * Math.log(rnd() + 1e-9)) * Math.cos(TAU * rnd());
    const lite = this.opts.lite;
    const pos: number[] = [], size: number[] = [], phase: number[] = [], rate: number[] = [], alpha: number[] = [], tint: number[] = [];
    const tints = [[1, 1, 1], [1, 1, 1], [0.86, 0.9, 1], [0.92, 0.84, 1], [1, 0.95, 0.84], [0.8, 0.88, 1]];
    const push = (v: Vector3, s: number, a: number, twinkles: boolean, t = tints[Math.floor(rnd() * tints.length)]) => {
      pos.push(v.x, v.y, v.z);
      size.push(s);
      alpha.push(a);
      phase.push(rnd() * TAU);
      rate.push(twinkles ? 0.8 + rnd() * 2.6 : 0);
      tint.push(t[0], t[1], t[2]);
    };

    // Stars all over the sky.
    for (let i = 0; i < (lite ? 1400 : 2600); i++) {
      const v = new Vector3(gauss(), gauss(), gauss()).normalize().multiplyScalar(SKY_RADIUS);
      const big = rnd() < 0.04;
      const twinkles = rnd() < 0.3;
      push(v, big ? 3.2 + rnd() * 1.6 : twinkles ? 2.2 + rnd() * 1.2 : 1 + rnd() * 1.3, big || twinkles ? 0.95 : 0.35 + rnd() * 0.45, twinkles || big);
    }

    // The Milky Way: a great circle leaned 60° to the planets' plane, thickest towards the galaxy's middle.
    const normal = new Vector3(0, Math.cos(60 * DEG), Math.sin(60 * DEG)).normalize();
    const u = new Vector3(1, 0, 0).cross(normal).normalize();
    const v = normal.clone().cross(u).normalize();
    const along = (theta: number, spread: number) =>
      u.clone().multiplyScalar(Math.cos(theta)).add(v.clone().multiplyScalar(Math.sin(theta))).add(normal.clone().multiplyScalar(spread)).normalize();
    const core = (theta: number) => Math.exp(-((Math.atan2(Math.sin(theta), Math.cos(theta)) / 0.9) ** 2));
    let placed = 0;
    while (placed < (lite ? 2600 : 5200)) {
      const theta = rnd() * TAU;
      if (rnd() > 0.35 + 0.65 * core(theta)) continue;
      const width = 0.05 + 0.05 * core(theta);
      push(along(theta, gauss() * width).multiplyScalar(SKY_RADIUS * 0.98), 0.9 + rnd() ** 3 * 2, 0.25 + rnd() * 0.5, rnd() < 0.12, [[0.9, 0.88, 1], [1, 0.95, 0.9], [0.82, 0.8, 1]][placed % 3]);
      placed++;
    }

    const geom = new BufferGeometry();
    geom.setAttribute('position', new Float32BufferAttribute(pos, 3));
    geom.setAttribute('size', new Float32BufferAttribute(size, 1));
    geom.setAttribute('phase', new Float32BufferAttribute(phase, 1));
    geom.setAttribute('rate', new Float32BufferAttribute(rate, 1));
    geom.setAttribute('alpha', new Float32BufferAttribute(alpha, 1));
    geom.setAttribute('tint', new Float32BufferAttribute(tint, 3));
    const mat = new ShaderMaterial({
      vertexShader: STAR_VERT,
      fragmentShader: STAR_FRAG,
      uniforms: { time: { value: 0 }, dpr: { value: 1 } },
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
    });
    this.starMats.push(mat);
    this.sky.add(new Points(geom, mat));

    // Glowing clouds along the band, lilac and blue, brightest round the galaxy's middle.
    const glow = this.glowTex();
    const hues = ['#7c6bd6', '#8a7ad8', '#9d8fe0', '#b3a6e6', '#8f9bd9', '#c8b8f0'];
    for (let i = 0; i < (lite ? 40 : 70); i++) {
      const theta = (i / (lite ? 40 : 70)) * TAU + (rnd() - 0.5) * 0.12;
      const c = core(theta);
      const cloud = new Sprite(new SpriteMaterial({ map: glow, color: hues[i % hues.length], opacity: 0.06 + 0.12 * c + rnd() * 0.05, blending: AdditiveBlending, depthWrite: false, transparent: true }));
      cloud.position.copy(along(theta, gauss() * 0.03).multiplyScalar(SKY_RADIUS * 0.96));
      const s = SKY_RADIUS * (0.12 + 0.14 * c + rnd() * 0.08);
      cloud.scale.set(s * (1.2 + rnd() * 0.6), s * 0.6, 1);
      this.sky.add(cloud);
    }
    // A warm glow in the galaxy's middle.
    const middle = new Sprite(new SpriteMaterial({ map: glow, color: '#e8c9a0', opacity: 0.22, blending: AdditiveBlending, depthWrite: false, transparent: true }));
    middle.position.copy(along(0, 0).multiplyScalar(SKY_RADIUS * 0.95));
    middle.scale.set(SKY_RADIUS * 0.5, SKY_RADIUS * 0.24, 1);
    this.sky.add(middle);
  }

  private buildPlanet(p: SolarPlanet, now: number, loader: TextureLoader, segments: number): PlanetNode {
    const orbit = PLANET_ORBITS[p.id];
    const look = SPHERE_LOOKS[p.id];
    const r = orbit.radius;

    // Its orbit: a thin line, golden for the planet the child is on.
    const line = new BufferGeometry().setFromPoints(orbitLine(orbit).map((q) => new Vector3(q.x, q.y, q.z)));
    this.scene.add(new LineLoop(line, new LineBasicMaterial({ color: p.here ? '#fde047' : '#ffffff', transparent: true, opacity: p.here ? 0.75 : 0.2, depthWrite: false })));

    const holder = new Group();
    const tilt = new Group();
    tilt.rotation.z = orbit.axialTilt * DEG;
    holder.add(tilt);

    const map = loader.load(this.opts.file(`world/planets/${p.id}-map.webp`));
    map.colorSpace = SRGBColorSpace;
    map.anisotropy = 4;
    this.textures.push(map);
    const ball = new Mesh(
      new SphereGeometry(r, segments, Math.round(segments * 0.66)),
      new MeshStandardMaterial({ map, roughness: 1, metalness: 0, color: p.open ? '#ffffff' : '#7a8090' }),
    );
    tilt.add(ball);

    const rim = new Mesh(
      new SphereGeometry(r * 1.08, segments, Math.round(segments * 0.66)),
      new ShaderMaterial({
        vertexShader: RIM_VERT,
        fragmentShader: RIM_FRAG,
        uniforms: { rim: { value: new Color(...look.rim) }, strength: { value: p.open ? 0.9 : 0.4 } },
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
      }),
    );
    tilt.add(rim);

    // Saturn's broad rings and Uranus's thin ones, over the equator (so Uranus's stand upright with its axis).
    if (look.ring) {
      const inner = p.id === 'saturn' ? 1.24 : 1.6;
      const outer = p.id === 'saturn' ? 2.27 : 2.0;
      const ring = new Mesh(
        new RingGeometry(r * inner, r * outer, 160, 1),
        new ShaderMaterial({
          vertexShader: RING_VERT,
          fragmentShader: RING_FRAG,
          uniforms: {
            inner: { value: r * inner },
            outer: { value: r * outer },
            alpha: { value: p.id === 'saturn' ? 0.85 : 0.4 },
            banded: { value: look.ring.banded ? 1 : 0 },
            color: { value: new Color(...look.ring.color) },
          },
          transparent: true,
          depthWrite: false,
          side: DoubleSide,
        }),
      );
      ring.rotation.x = -Math.PI / 2;
      tilt.add(ring);
    }

    // Its moons, each the painted picture of the real one, going round at its own pace.
    const moons = p.moons.map((moon) => {
      const o = MOON_ORBITS[moon.id];
      const tex = loader.load(this.opts.file(`world/moons/${moon.id}.webp`));
      tex.colorSpace = SRGBColorSpace;
      this.textures.push(tex);
      const sprite = new Sprite(new SpriteMaterial({ map: tex, transparent: true, color: p.open ? '#ffffff' : '#8a8f9c' }));
      sprite.scale.setScalar(Math.max(0.32, r * 0.26 * moon.size));
      // A moon goes round over its planet's equator (with the axis' tilt), Earth's Moon along the planet's path.
      const plane = new Group();
      if (!o.ecliptic) plane.rotation.z = orbit.axialTilt * DEG;
      plane.add(sprite);
      holder.add(plane);
      return { moon, sprite, plane };
    });

    this.scene.add(holder);
    return { id: p.id, holder, tilt, ball, mean: ((meanAnomalyAt(orbit, now) % TAU) + TAU) % TAU, moons };
  }

  /** Sizes the drawing to the canvas' box and fits the overview to it. */
  resize(w: number, h: number) {
    this.size = { w, h };
    this.renderer.setPixelRatio(pixelRatio(GL_PIXEL_RATIO));
    this.renderer.setSize(w, h, false);
    for (const m of this.starMats) m.uniforms.dpr.value = this.renderer.getPixelRatio();
    const aspect = w / Math.max(1, h);
    this.camera.aspect = aspect;
    this.camera.fov = aspect < 1 ? 55 : 45;
    this.camera.updateProjectionMatrix();
    const vHalf = (this.camera.fov / 2) * DEG;
    const hHalf = Math.atan(Math.tan(vHalf) * aspect);
    this.fitHalf = Math.min(vHalf, hHalf);
    this.overviewDistance = SYSTEM_REACH / Math.sin(Math.min(vHalf, hHalf * 1.05));
    this.controls.maxDistance = this.overviewDistance * 1.6;
    if (!this.camera.position.lengthSq()) {
      this.camera.position.copy(this.overviewOffset());
      this.controls.target.set(0, 0, 0);
      this.controls.update();
    } else if (!this.zoomed && !this.flight) {
      // A turned phone: the whole system is fitted again, seen from where it was.
      this.camera.position.setLength(this.overviewDistance);
    }
  }

  private overviewOffset() {
    return new Vector3(0, Math.sin(OVERVIEW_ELEVATION), Math.cos(OVERVIEW_ELEVATION)).multiplyScalar(this.overviewDistance);
  }

  start() {
    this.running = true;
    if (this.gap === null || this.raf) return;
    this.last = performance.now();
    const tick = (now: number) => {
      if (this.disposed) return;
      this.raf = requestAnimationFrame(tick);
      if (!frameDue(now, this.last, this.gap ?? 0)) return;
      const dt = Math.min(0.1, (now - this.last) / 1000);
      this.last = now;
      this.step(dt, now);
    };
    this.raf = requestAnimationFrame(tick);
  }

  /** How often to draw (ms between frames, `motion.ts`); `null` — not at all, until told again. */
  pace(gap: number | null) {
    this.gap = gap;
    if (gap === null) {
      cancelAnimationFrame(this.raf);
      this.raf = 0;
    } else if (this.running && !this.raf && !this.disposed) this.start();
  }

  private step(dt: number, now: number) {
    const moving = this.opts.still ? 0 : 1;
    this.time += dt * moving;
    this.sunMat.uniforms.time.value = this.time;
    for (const m of this.starMats) m.uniforms.time.value = this.opts.still ? 0 : now / 1000;

    for (const n of this.nodes) {
      const orbit = PLANET_ORBITS[n.id];
      n.mean = (n.mean + (TAU * dt * moving) / screenYear(orbit)) % TAU;
      const at = planetAt(orbit, n.mean);
      n.holder.position.set(at.x, at.y, at.z);
      n.ball.rotation.y += orbit.spin * dt * moving;
      // From afar a planet (and its moons with it) is drawn bigger, near to it its true size.
      n.holder.scale.setScalar(Math.min(BOOST_MAX, Math.max(1, this.camera.position.distanceTo(n.holder.position) / BOOST_FROM)));
      for (const m of n.moons) {
        const q = moonAt(MOON_ORBITS[m.moon.id], this.time);
        m.sprite.position.set(q.x * orbit.radius, 0, q.z * orbit.radius);
      }
    }

    this.follow(now);
    this.controls.update();
    // The sky is infinitely far: it goes wherever the camera goes, and only turns with it.
    this.sky.position.copy(this.camera.position);

    const zoomed = !!this.focus || this.camera.position.distanceTo(this.controls.target) < this.overviewDistance * 0.8 || this.controls.target.lengthSq() > 1;
    if (zoomed !== this.zoomed) {
      this.zoomed = zoomed;
      this.opts.onZoomed(zoomed);
    }
    this.renderer.render(this.scene, this.camera);
  }

  /** Keeps the camera with the planet it flew to; during a flight, glides there. */
  private follow(now: number) {
    const f = this.flight;
    const target = this.focus ? this.focus.holder.position : new Vector3();
    if (f) {
      const t = Math.min(1, (now - f.started) / FLIGHT_MS);
      const ease = t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
      this.controls.target.copy(f.fromTarget).lerp(target, ease);
      this.camera.position.copy(this.controls.target).add(f.fromOffset.clone().lerp(f.toOffset, ease));
      if (t >= 1) this.flight = null;
    } else if (this.focus) {
      const delta = target.clone().sub(this.lastFocusAt);
      this.controls.target.add(delta);
      this.camera.position.add(delta);
    }
    this.lastFocusAt.copy(target);
  }

  /** Flies up to a planet and stays with it. */
  flyTo(id: WorldPlanetId) {
    const node = this.nodes.find((n) => n.id === id);
    if (!node) return;
    const orbit = PLANET_ORBITS[id];
    const furthest = Math.max(1.6, ...node.moons.map((m) => MOON_ORBITS[m.moon.id].reach * (1 + MOON_ORBITS[m.moon.id].e)));
    // The furthest moon's whole path fits the narrower side of the screen.
    const distance = (orbit.radius * furthest * 1.15) / Math.tan(this.fitHalf);
    const offset = this.camera.position.clone().sub(this.controls.target);
    // Look a little down on it, from the side the camera is on.
    const dir = new Vector3(offset.x, 0, offset.z).normalize().multiplyScalar(Math.cos(22 * DEG)).setY(Math.sin(22 * DEG));
    this.focus = node;
    this.controls.minDistance = orbit.radius * 2.2;
    this.flight = { started: performance.now(), fromTarget: this.controls.target.clone(), fromOffset: offset, toOffset: dir.multiplyScalar(distance) };
  }

  /** Back to the whole system. */
  showAll() {
    this.focus = null;
    this.controls.minDistance = SUN_RADIUS * 2;
    this.flight = { started: performance.now(), fromTarget: this.controls.target.clone(), fromOffset: this.camera.position.clone().sub(this.controls.target), toOffset: this.overviewOffset() };
  }

  /** Nearer (`factor` < 1) or further, round what the camera looks at. */
  zoom(factor: number) {
    this.flight = null;
    const offset = this.camera.position.clone().sub(this.controls.target);
    const length = Math.max(this.controls.minDistance, Math.min(this.controls.maxDistance, offset.length() * factor));
    this.camera.position.copy(this.controls.target).add(offset.setLength(length));
  }

  private onDown = (e: PointerEvent) => {
    this.down = { x: e.clientX, y: e.clientY };
  };

  private onUp = (e: PointerEvent) => {
    const d = this.down;
    this.down = null;
    if (!d || Math.hypot(e.clientX - d.x, e.clientY - d.y) > TAP_PX) return;
    const box = this.canvas.getBoundingClientRect();
    const pick = this.pickAt(e.clientX - box.left, e.clientY - box.top);
    if (pick) this.opts.onPick(pick);
  };

  /** What is under a point of the screen: the nearest planet, moon or the Sun within reach of a finger. */
  private pickAt(x: number, y: number): SolarPick | null {
    const { w, h } = this.size;
    const pxPerUnit = (dist: number) => h / 2 / (dist * Math.tan((this.camera.fov / 2) * DEG));
    let best: { pick: SolarPick; score: number; depth: number } | null = null;
    const consider = (pick: SolarPick, at: Vector3, radius: number) => {
      const dist = this.camera.position.distanceTo(at);
      const p = at.clone().project(this.camera);
      if (p.z > 1) return;
      const sx = ((p.x + 1) / 2) * w;
      const sy = ((1 - p.y) / 2) * h;
      const reach = Math.max(TOUCH_PX, radius * pxPerUnit(dist) * 1.2);
      const off = Math.hypot(sx - x, sy - y);
      if (off > reach) return;
      const score = off / reach;
      // Of two under the finger, the nearer to the camera wins when both are hit squarely.
      if (!best || score < best.score - 0.25 || (score < best.score + 0.25 && dist < best.depth)) best = { pick, score, depth: dist };
    };
    consider({ kind: 'sun' }, new Vector3(), SUN_RADIUS);
    for (const n of this.nodes) {
      const scale = n.holder.scale.x;
      consider({ kind: 'planet', id: n.id }, n.holder.position.clone(), PLANET_ORBITS[n.id].radius * scale);
      for (const m of n.moons) consider({ kind: 'moon', moon: m.moon }, m.sprite.getWorldPosition(new Vector3()), m.sprite.scale.x * scale * 0.5);
    }
    return (best as { pick: SolarPick } | null)?.pick ?? null;
  }

  private onLost = (e: Event) => {
    e.preventDefault();
    cancelAnimationFrame(this.raf);
  };

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    this.canvas.removeEventListener('pointerdown', this.onDown);
    this.canvas.removeEventListener('pointerup', this.onUp);
    this.canvas.removeEventListener('webglcontextlost', this.onLost);
    this.controls.dispose();
    this.scene.traverse((o) => {
      const mesh = o as Mesh;
      mesh.geometry?.dispose();
      const mat = mesh.material as Material | Material[] | undefined;
      for (const m of Array.isArray(mat) ? mat : mat ? [mat] : []) m.dispose();
    });
    for (const t of this.textures) t.dispose();
    this.renderer.dispose();
  }
}
