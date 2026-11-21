/**
 * **Which globe is drawn** — version 1 (`EarthGlobeV1`: a flat canvas, our own maths) or version 2 (`EarthGlobeV2`:
 * a real 3D globe on react-globe.gl / three.js, stars flying behind it). The owner, 2026-11-21: «стару імплементацію
 * не видаляй — залиш як версію 1, нова — версія 2, щоб ми могли без проблем переключитись».
 *
 * - For everyone: `DEFAULT_GLOBE_VERSION` below (one line, then a deploy).
 * - On one device: open any page of the game with `?globe=1` or `?globe=2` — the choice is kept on the device
 *   (`GLOBE_KEY` in `localStorage`); `?globe=default` forgets it.
 * - Version 2 needs WebGL: where there is none, or the browser takes it away, version 1 is drawn instead.
 *
 * Pure apart from `globeVersion()` / `hasWebGL()` — `chooseGlobeVersion` is tested on plain Node (`tests/globeVersion.test.ts`).
 */

export type GlobeVersion = 1 | 2;

/** The version everyone gets. */
export const DEFAULT_GLOBE_VERSION: GlobeVersion = 2;

/** The address parameter that chooses a version on one device. */
export const GLOBE_PARAM = 'globe';
/** The word of `GLOBE_PARAM` that forgets a device's choice. */
export const GLOBE_DEFAULT_WORD = 'default';
/** Where a device keeps its choice. */
export const GLOBE_KEY = 'pulsar-globe-version-v1';

/** A version written in an address or in storage, or null when it names none. */
export function parseGlobeVersion(text: string | null | undefined): GlobeVersion | null {
  return text === '1' ? 1 : text === '2' ? 2 : null;
}

/** The address's choice wins, then the device's, then the default; version 2 only where WebGL works. */
export function chooseGlobeVersion({ asked, kept, webgl }: { asked: GlobeVersion | null; kept: GlobeVersion | null; webgl: boolean }): GlobeVersion {
  const wanted = asked ?? kept ?? DEFAULT_GLOBE_VERSION;
  return wanted === 2 && !webgl ? 1 : wanted;
}

let webglCache: boolean | null = null;

/** Can this browser draw WebGL (asked once)? */
export function hasWebGL(): boolean {
  if (webglCache !== null) return webglCache;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') ?? canvas.getContext('webgl');
    webglCache = !!gl;
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
  } catch {
    webglCache = false;
  }
  return webglCache;
}

/** The version this device draws (reads, and keeps, an address's `?globe=`). */
export function globeVersion(): GlobeVersion {
  if (typeof window === 'undefined') return DEFAULT_GLOBE_VERSION;
  let kept: GlobeVersion | null = null;
  let asked: GlobeVersion | null = null;
  try {
    const word = new URLSearchParams(window.location.search).get(GLOBE_PARAM);
    asked = parseGlobeVersion(word);
    if (asked) window.localStorage.setItem(GLOBE_KEY, String(asked));
    else if (word === GLOBE_DEFAULT_WORD) window.localStorage.removeItem(GLOBE_KEY);
    kept = parseGlobeVersion(window.localStorage.getItem(GLOBE_KEY));
  } catch {
    // Storage refused (private mode): the address's choice still holds for this page.
  }
  return chooseGlobeVersion({ asked, kept, webgl: hasWebGL() });
}
