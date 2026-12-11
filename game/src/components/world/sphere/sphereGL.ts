/**
 * A planet as a real ball in WebGL: one quad whose fragment shader finds the
 * sphere under every pixel (orthographic view), reads the planet's flat surface
 * map (equirectangular, `public/world/planets/<id>-map.webp`) at that point and
 * lights it from the upper left, with a glowing rim. The turn (`yaw`) and the
 * tilt (`pitch`) are the very ones `places.ts › project` puts the buildings at,
 * so the things stand on the surface and go round with it. Rings are a tilted
 * plane in the same shader: the near half in front of the ball, the far half
 * hidden behind it.
 */

export interface RingLook {
  /** Inner and outer radius, in planet radii. */
  inner: number;
  outer: number;
  /** How flat the ring looks (its height / width on screen) and how it leans on screen, in degrees. */
  flat: number;
  lean: number;
  /** Lying on its side (Uranus): the ring stands upright. */
  upright?: boolean;
  color: [number, number, number];
  /** 0…1: how solid it is. */
  alpha: number;
  /** Bands with gaps, like Saturn's. */
  banded?: boolean;
}

export interface SphereLook {
  /** The rim glow of its air. */
  rim: [number, number, number];
  ring?: RingLook;
}

/** How far the canvas reaches around the ball, in planet radii (half its side). */
export const SPHERE_REACH = 1.7;

const VERT = `
attribute vec2 a;
varying vec2 p;
uniform float reach;
void main() { p = a * reach; gl_Position = vec4(a, 0.0, 1.0); }`;

const FRAG = `
precision highp float;
varying vec2 p;
uniform sampler2D map;
uniform float yaw, pitch, dim, hasRing, ringIn, ringOut, ringAlpha, banded;
uniform vec3 rim, ringColor, ringN;
const float PI = 3.14159265;

vec4 ringAt(float z) {
  vec3 q = vec3(p, z);
  float r = length(q);
  if (r < ringIn || r > ringOut) return vec4(0.0);
  float t = (r - ringIn) / (ringOut - ringIn);
  // Soft edges, so a thin ring seen nearly edge-on does not break into dots.
  float a = ringAlpha * smoothstep(0.0, 0.22, t) * smoothstep(1.0, 0.78, t);
  // Saturn: a few broad bands and the dark Cassini gap two thirds out.
  if (banded > 0.5) a *= (0.78 + 0.22 * sin(t * 12.0)) * (1.0 - 0.8 * smoothstep(0.58, 0.63, t) * smoothstep(0.73, 0.68, t));
  vec3 c = ringColor * (0.9 + 0.12 * sin(t * 9.0));
  return vec4(c * a, a);
}

void main() {
  float d2 = dot(p, p);
  vec4 col = vec4(0.0);
  // The ring meets the line of sight where ringN . (p, z) = 0.
  float zr = hasRing > 0.5 && abs(ringN.z) > 1e-3 ? -(ringN.x * p.x + ringN.y * p.y) / ringN.z : -9.0;
  vec4 ring = hasRing > 0.5 ? ringAt(zr) : vec4(0.0);
  // A soft halo of air round the ball (under it too, so ball and halo meet without a seam).
  float h = smoothstep(1.09, 0.99, sqrt(d2)) * 0.55 * (1.0 - dim * 0.6);
  vec4 halo = vec4(rim * h, h);
  col = halo;
  if (d2 < 1.0) {
    float zs = sqrt(1.0 - d2);
    vec3 n = vec3(p, zs);
    // Undo the tilt, then the turn: back to the planet's own latitude and longitude.
    float y = p.y * cos(pitch) + zs * sin(pitch);
    float z = -p.y * sin(pitch) + zs * cos(pitch);
    float lat = asin(clamp(y, -1.0, 1.0));
    float lon = atan(p.x, z) - yaw;
    // No fract(): the texture repeats by itself, and a jump in u would make the GPU pick the blurriest
    // mipmap along the seam (a thin line down the ball). atan's own jump is on the far side.
    vec2 uv = vec2(lon / (2.0 * PI) + 0.5, 0.5 - lat / PI);
    vec3 base = texture2D(map, uv).rgb;
    vec3 light = normalize(vec3(-0.45, 0.55, 0.75));
    float diff = max(dot(n, light), 0.0);
    vec3 c = base * (0.32 + 0.85 * diff);
    c += vec3(1.0) * pow(max(dot(reflect(-light, n), vec3(0.0, 0.0, 1.0)), 0.0), 24.0) * 0.18;
    float fres = pow(1.0 - zs, 2.6);
    c = mix(c, rim, fres * 0.7);
    c = mix(c, vec3(0.28, 0.33, 0.41), dim * 0.6);
    float edge = smoothstep(1.0, 0.985, sqrt(d2));
    col = vec4(c * edge, edge) + halo * (1.0 - edge);
    // The near half of the ring passes in front of the ball; the far half is hidden behind it.
    if (zr > zs) col = ring + col * (1.0 - ring.a);
  } else {
    col = ring + col * (1.0 - ring.a);
  }
  gl_FragColor = col;
}`;

export class SphereGL {
  private gl: WebGLRenderingContext;
  private prog: WebGLProgram;
  private tex: WebGLTexture | null = null;
  private loc: Record<string, WebGLUniformLocation | null> = {};
  ready = false;
  private disposed = false;

  constructor(
    private canvas: HTMLCanvasElement,
    private look: SphereLook,
    mapUrl: string,
    private onReady: () => void,
  ) {
    const gl = canvas.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false });
    if (!gl) throw new Error('no WebGL');
    this.gl = gl;
    const shader = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'shader');
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, shader(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) ?? 'program');
    this.prog = prog;
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(prog, 'a');
    gl.enableVertexAttribArray(a);
    gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    for (const name of ['map', 'yaw', 'pitch', 'dim', 'reach', 'hasRing', 'ringIn', 'ringOut', 'ringAlpha', 'banded', 'rim', 'ringColor', 'ringN'])
      this.loc[name] = gl.getUniformLocation(prog, name);
    this.setLook();

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (this.disposed || gl.isContextLost()) return;
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
      // The map is 2048 × 1024 (powers of two): it may repeat round the ball and have mipmaps.
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.generateMipmap(gl.TEXTURE_2D);
      this.tex = tex;
      this.ready = true;
      this.onReady();
    };
    img.src = mapUrl;
  }

  private setLook() {
    const { gl, loc, look } = this;
    gl.uniform1f(loc.reach, SPHERE_REACH);
    gl.uniform3fv(loc.rim, look.rim);
    const ring = look.ring;
    gl.uniform1f(loc.hasRing, ring ? 1 : 0);
    if (!ring) return;
    // The ring's normal: seen `flat` from its edge, then leaned on screen.
    const nz = ring.flat;
    const side = Math.sqrt(1 - nz * nz);
    const lean = (ring.lean * Math.PI) / 180;
    const [nx0, ny0] = ring.upright ? [side, 0] : [0, side];
    gl.uniform3f(loc.ringN, nx0 * Math.cos(lean) - ny0 * Math.sin(lean), nx0 * Math.sin(lean) + ny0 * Math.cos(lean), nz);
    gl.uniform1f(loc.ringIn, ring.inner);
    gl.uniform1f(loc.ringOut, ring.outer);
    gl.uniform1f(loc.ringAlpha, ring.alpha);
    gl.uniform1f(loc.banded, ring.banded ? 1 : 0);
    gl.uniform3fv(loc.ringColor, ring.color);
  }

  /** Sizes the drawing buffer to `side` CSS pixels at this device's density (at most 2×). */
  resize(side: number, maxDpr: number) {
    const px = Math.max(1, Math.round(side * Math.min(window.devicePixelRatio || 1, maxDpr)));
    if (this.canvas.width !== px) {
      this.canvas.width = px;
      this.canvas.height = px;
      this.gl.viewport(0, 0, px, px);
    }
  }

  draw(yaw: number, pitch: number, dim: boolean) {
    const { gl, loc } = this;
    if (!this.ready || gl.isContextLost()) return;
    gl.useProgram(this.prog);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.tex);
    gl.uniform1i(loc.map, 0);
    // Kept small: the turn grows all session long, and the texture repeats every full turn anyway.
    gl.uniform1f(loc.yaw, yaw % (2 * Math.PI));
    gl.uniform1f(loc.pitch, pitch);
    gl.uniform1f(loc.dim, dim ? 1 : 0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  /**
   * Frees what this ball made, but leaves the context alive: React may set the same canvas up again
   * at once (Strict Mode does, in development), and a lost context cannot be got back. The context
   * itself goes with the canvas.
   */
  dispose() {
    const { gl } = this;
    this.ready = false;
    this.disposed = true;
    if (gl.isContextLost()) return;
    if (this.tex) gl.deleteTexture(this.tex);
    gl.deleteProgram(this.prog);
  }
}
